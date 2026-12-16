import { NextResponse } from 'next/server';
import { requireAuth, apiError } from '../../../../lib/api.js';
import { getDb, parseJson } from '../../../../lib/db.js';
import { ValidationError } from '../../../../lib/entities-server.js';
import { MEDIA_CATEGORIES } from '../../../../lib/entities.js';
import {
  MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, MAX_FILE_BYTES, MediaError, cleanupTemp, insertMediaRecord,
  processFile, processImage, processVideo, receiveToTemp, sniffMime,
} from '../../../../lib/media.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST(request) {
  const { response } = await requireAuth(request);
  if (response) return response;
  let tempPath = null;
  try {
    const url = new URL(request.url);
    const kind = url.searchParams.get('kind') || 'image';
    if (!['image', 'video', 'file'].includes(kind)) throw new ValidationError('素材类型无效');
    const limits = { image: MAX_IMAGE_BYTES, video: MAX_VIDEO_BYTES, file: MAX_FILE_BYTES };
    const maxBytes = limits[kind];
    let originalName = '';
    try { originalName = decodeURIComponent(request.headers.get('x-file-name') || '').slice(0, 200); } catch { originalName = ''; }
    const received = await receiveToTemp(request, maxBytes);
    tempPath = received.tempPath;
    const header = Buffer.alloc(32);
    const fh = await import('node:fs/promises').then((m) => m.open(tempPath, 'r'));
    try { await fh.read(header, 0, 32, 0); } finally { await fh.close(); }
    const sniffed = sniffMime(header);
    if (kind === 'image' && !['image/jpeg', 'image/png', 'image/webp'].includes(sniffed)) {
      throw new MediaError('图片仅支持 JPG、PNG、WebP（文件内容需与格式一致）');
    }
    if (kind === 'video' && !['video/mp4', 'video/webm'].includes(sniffed)) {
      throw new MediaError('视频仅支持 MP4（H.264/AAC）或 WebM（文件内容需与格式一致）');
    }
    let processed;
    if (kind === 'image') processed = await processImage(tempPath, originalName);
    else if (kind === 'video') { processed = await processVideo(tempPath, header, originalName); tempPath = null; }
    else { processed = await processFile(tempPath, header, originalName); tempPath = null; }

    const db = getDb();
    const posterRaw = url.searchParams.get('poster_media_id');
    let posterId = null;
    if (posterRaw) {
      posterId = Number(posterRaw);
      const poster = db.prepare('SELECT id, kind FROM media WHERE id = ? AND deleted_at IS NULL').get(posterId);
      if (!poster || poster.kind !== 'image') throw new ValidationError('视频封面必须是已上传的图片素材');
    }
    const categoryInput = (url.searchParams.get('category') || '').trim().slice(0, 40);
    const allowedCategories = MEDIA_CATEGORIES[kind] || [];
    const category = allowedCategories.includes(categoryInput) ? categoryInput : (allowedCategories[0] || '');
    const titleInput = (url.searchParams.get('title') || '').trim().slice(0, 160);
    const fallbackTitle = originalName ? originalName.replace(/\.[^.]+$/, '') : '未命名素材';
    const id = insertMediaRecord({
      ...processed,
      kind,
      title: titleInput || fallbackTitle,
      alt: (url.searchParams.get('alt') || '').trim().slice(0, 200),
      category,
      poster_media_id: posterId,
    });
    const row = db.prepare('SELECT * FROM media WHERE id = ?').get(id);
    return NextResponse.json({ ok: true, id, media: { ...row, poster_media_id: row.poster_media_id } }, { status: 201 });
  } catch (error) {
    return apiError(error);
  } finally {
    if (tempPath) await cleanupTemp(tempPath);
  }
}
