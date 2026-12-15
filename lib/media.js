import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { getDb } from './db.js';
import { TMP_DIR, UPLOADS_DIR } from './paths.js';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
export const MAX_FILE_BYTES = 50 * 1024 * 1024;

export class MediaError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const FILE_EXTENSIONS = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.zip': 'application/zip',
};

export function sniffMime(header) {
  if (!header || header.length < 4) return null;
  if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) return 'image/jpeg';
  if (header.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (header.subarray(0, 4).toString('ascii') === 'RIFF' && header.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (header.length >= 8 && header.subarray(4, 8).toString('ascii') === 'ftyp') return 'video/mp4';
  if (header.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return 'video/webm';
  if (header.subarray(0, 5).toString('ascii') === '%PDF-') return 'application/pdf';
  if (header.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) return 'application/zip';
  return null;
}

async function readHeader(file, length = 32) {
  const handle = await fsp.open(file, 'r');
  try {
    const buffer = Buffer.alloc(length);
    const { bytesRead } = await handle.read(buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

/**
 * 将请求体以流的方式落盘到临时文件，超过大小限制立即中止。
 */
export async function receiveToTemp(request, maxBytes) {
  if (!request.body) throw new MediaError('请求中没有文件内容');
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const tempPath = path.join(TMP_DIR, `upload-${crypto.randomUUID()}.part`);
  const out = fs.createWriteStream(tempPath, { flags: 'wx' });
  let size = 0;
  try {
    for await (const chunk of request.body) {
      size += chunk.length;
      if (size > maxBytes) throw new MediaError(`文件超过大小限制（最大 ${Math.round(maxBytes / 1024 / 1024)} MB）`, 413);
      if (!out.write(chunk)) await new Promise((resolve, reject) => { out.once('drain', resolve); out.once('error', reject); });
    }
    await new Promise((resolve, reject) => { out.end(resolve); out.once('error', reject); });
    if (size === 0) throw new MediaError('文件为空');
    return { tempPath, size };
  } catch (error) {
    out.destroy();
    await fsp.rm(tempPath, { force: true }).catch(() => {});
    throw error;
  }
}

export async function processImage(tempPath, originalName) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  let meta;
  try {
    meta = await sharp(tempPath, { limitInputPixels: 40_000_000, failOn: 'error' }).metadata();
  } catch {
    throw new MediaError('无法解析图片，请上传有效的 JPG、PNG 或 WebP 文件');
  }
  if (!meta || !meta.width || !meta.height) throw new MediaError('图片内容无效');
  if (meta.width > 12000 || meta.height > 12000) throw new MediaError('图片尺寸过大，长边请控制在 12000 像素以内');
  const base = `img-${crypto.randomUUID()}`;
  const filename = `${base}.jpg`;
  const thumbFilename = `${base}-thumb.jpg`;
  try {
    await sharp(tempPath, { limitInputPixels: 40_000_000, failOn: 'error' })
      .rotate()
      .flatten({ background: '#ffffff' })
      .resize(2560, 2560, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(path.join(UPLOADS_DIR, filename));
    await sharp(tempPath, { limitInputPixels: 40_000_000, failOn: 'error' })
      .rotate()
      .flatten({ background: '#ffffff' })
      .resize(640, 640, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(path.join(UPLOADS_DIR, thumbFilename));
  } catch {
    await Promise.all([
      fsp.rm(path.join(UPLOADS_DIR, filename), { force: true }).catch(() => {}),
      fsp.rm(path.join(UPLOADS_DIR, thumbFilename), { force: true }).catch(() => {}),
    ]);
    throw new MediaError('图片处理失败，请更换文件后重试');
  }
  const finalMeta = await sharp(path.join(UPLOADS_DIR, filename)).metadata();
  const size = (await fsp.stat(path.join(UPLOADS_DIR, filename))).size;
  return {
    kind: 'image', mime: 'image/jpeg', filename, thumbFilename, size,
    width: finalMeta.width || meta.width, height: finalMeta.height || meta.height,
    originalName: originalName || null,
  };
}

export async function processVideo(tempPath, header, originalName) {
  const mime = sniffMime(header);
  if (mime !== 'video/mp4' && mime !== 'video/webm') {
    throw new MediaError('视频仅支持 MP4（H.264/AAC）或 WebM 格式');
  }
  const ext = mime === 'video/mp4' ? '.mp4' : '.webm';
  const filename = `vid-${crypto.randomUUID()}${ext}`;
  await fsp.rename(tempPath, path.join(UPLOADS_DIR, filename));
  const size = (await fsp.stat(path.join(UPLOADS_DIR, filename))).size;
  return { kind: 'video', mime, filename, thumbFilename: null, size, width: null, height: null, originalName: originalName || null };
}

function cleanExt(originalName) {
  const ext = path.extname(String(originalName || '')).toLowerCase();
  return ext;
}

export async function processFile(tempPath, header, originalName) {
  const ext = cleanExt(originalName);
  if (!FILE_EXTENSIONS[ext]) throw new MediaError('附件仅支持 PDF、DOCX、XLSX、PPTX、ZIP 格式');
  const sniffed = sniffMime(header);
  const zipLike = ext === '.docx' || ext === '.xlsx' || ext === '.pptx' || ext === '.zip';
  if (zipLike && sniffed !== 'application/zip') throw new MediaError('文件内容与扩展名不匹配');
  if (ext === '.pdf' && sniffed !== 'application/pdf') throw new MediaError('文件内容与扩展名不匹配');
  const filename = `file-${crypto.randomUUID()}${ext}`;
  await fsp.rename(tempPath, path.join(UPLOADS_DIR, filename));
  const size = (await fsp.stat(path.join(UPLOADS_DIR, filename))).size;
  return { kind: 'file', mime: FILE_EXTENSIONS[ext], filename, thumbFilename: null, size, width: null, height: null, originalName: originalName || null };
}

export function insertMediaRecord(data) {
  const db = getDb();
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM media').get().m;
  const info = db.prepare(`
    INSERT INTO media (kind, source, title, alt, category, filename, thumb_filename, original_name, mime, size, width, height,
      external_url, provider, poster_media_id, sort_order, visible, created_at)
    VALUES (?, 'upload', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, 1, ?)
  `).run(
    data.kind, data.title || data.originalName || '未命名素材', data.alt || '', data.category || '',
    data.filename, data.thumbFilename || null, data.originalName || null, data.mime, data.size || 0,
    data.width ?? null, data.height ?? null, data.poster_media_id ?? null, maxOrder + 10, new Date().toISOString(),
  );
  return Number(info.lastInsertRowid);
}

export function allowedExternalVideo(url) {
  let parsed;
  try { parsed = new URL(String(url || '').trim()); } catch { throw new MediaError('视频链接格式不正确'); }
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new MediaError('视频链接必须使用 http 或 https');
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const allowed = new Set(['bilibili.com', 'youtube.com', 'youtu.be', 'vimeo.com', 'youku.com']);
  if (!allowed.has(host)) {
    throw new MediaError('外部视频仅支持 Bilibili、YouTube、Vimeo、优酷的白名单链接');
  }
  return { url: parsed.toString(), provider: host.includes('bilibili') ? 'bilibili' : host.includes('youtu') ? 'youtube' : host.includes('vimeo') ? 'vimeo' : 'youku' };
}

export function insertExternalVideo({ title, alt, category, url, provider, poster_media_id }) {
  const db = getDb();
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM media').get().m;
  const info = db.prepare(`
    INSERT INTO media (kind, source, title, alt, category, filename, thumb_filename, original_name, mime, size, width, height,
      external_url, provider, poster_media_id, sort_order, visible, created_at)
    VALUES ('video', 'external', ?, ?, ?, NULL, NULL, NULL, NULL, 0, NULL, NULL, ?, ?, ?, ?, 1, ?)
  `).run(title || '外部视频', alt || '', category || '项目介绍', url, provider, poster_media_id ?? null, maxOrder + 10, new Date().toISOString());
  return Number(info.lastInsertRowid);
}

/** 将白名单外部视频链接转换为可嵌入的播放器地址；不支持的链接返回 null。 */
export function externalEmbedUrl(url) {
  let parsed;
  try { parsed = new URL(String(url || '').trim()); } catch { return null; }
  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  if (host === 'bilibili.com') {
    const bv = parsed.pathname.match(/\/video\/(BV[0-9A-Za-z]+)/i)?.[1];
    if (bv) return `https://player.bilibili.com/player.html?bvid=${bv}&page=1&high_quality=1&danmaku=0`;
    const av = parsed.pathname.match(/\/video\/av(\d+)/i)?.[1];
    if (av) return `https://player.bilibili.com/player.html?aid=${av}&page=1&high_quality=1&danmaku=0`;
  }
  if (host === 'youtube.com' && parsed.pathname === '/watch') {
    const id = parsed.searchParams.get('v');
    if (id && /^[0-9A-Za-z_-]{6,20}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
  }
  if (host === 'youtube.com' && parsed.pathname.startsWith('/embed/')) {
    const id = parsed.pathname.split('/')[2];
    if (id && /^[0-9A-Za-z_-]{6,20}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
  }
  if (host === 'youtu.be') {
    const id = parsed.pathname.slice(1);
    if (id && /^[0-9A-Za-z_-]{6,20}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
  }
  if (host === 'vimeo.com') {
    const id = parsed.pathname.match(/^\/(\d+)/)?.[1];
    if (id) return `https://player.vimeo.com/video/${id}`;
  }
  if (host === 'youku.com') {
    const id = parsed.pathname.match(/id_([0-9A-Za-z=]+)/)?.[1];
    if (id) return `https://player.youku.com/embed/${id}`;
  }
  return null;
}

export async function cleanupTemp(tempPath) {
  if (tempPath) await fsp.rm(tempPath, { force: true }).catch(() => {});
}
