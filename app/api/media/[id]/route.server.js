import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { getDb } from '../../../../lib/db.js';
import { UPLOADS_DIR } from '../../../../lib/paths.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const mediaId = Number(id);
    if (!Number.isInteger(mediaId) || mediaId <= 0) return new Response('Not found', { status: 404 });
    const media = getDb().prepare('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL').get(mediaId);
    if (!media) return new Response('Not found', { status: 404 });
    if (media.source === 'external') return Response.redirect(media.external_url, 302);

    const url = new URL(request.url);
    const wantsThumb = url.searchParams.get('variant') === 'thumb';
    const wantsDownload = url.searchParams.get('download') === '1' || media.kind === 'file';
    let filename = wantsThumb && media.thumb_filename ? media.thumb_filename : media.filename;
    if (!filename) return new Response('Not found', { status: 404 });
    filename = path.basename(filename);
    const filePath = path.join(UPLOADS_DIR, filename);
    let stat;
    try { stat = await fsp.stat(filePath); } catch { return new Response('Not found', { status: 404 }); }
    const baseName = media.original_name || media.title || filename;
    const headers = new Headers();
    headers.set('Content-Type', wantsThumb ? 'image/jpeg' : (media.mime || 'application/octet-stream'));
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'private, max-age=3600');
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Content-Disposition', `${wantsDownload ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(baseName)}`);
    const range = request.headers.get('range');
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!match) return new Response('Range Not Satisfiable', { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } });
      let start = match[1] === '' ? null : Number(match[1]);
      let end = match[2] === '' ? null : Number(match[2]);
      if (start === null && end === null) return new Response('Range Not Satisfiable', { status: 416 });
      if (start === null) { start = Math.max(0, stat.size - end); end = stat.size - 1; }
      if (end === null || end >= stat.size) end = stat.size - 1;
      if (start > end || start >= stat.size) return new Response('Range Not Satisfiable', { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } });
      headers.set('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      headers.set('Content-Length', String(end - start + 1));
      const nodeStream = fs.createReadStream(filePath, { start, end });
      return new Response(Readable.toWeb(nodeStream), { status: 206, headers });
    }
    headers.set('Content-Length', String(stat.size));
    const nodeStream = fs.createReadStream(filePath);
    return new Response(Readable.toWeb(nodeStream), { status: 200, headers });
  } catch (error) {
    console.error('[media]', error);
    return new Response('Internal Server Error', { status: 500 });
  }
}
