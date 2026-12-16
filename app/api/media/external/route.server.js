import { NextResponse } from 'next/server';
import { apiError, requireAuth } from '../../../../lib/api.js';
import { getDb } from '../../../../lib/db.js';
import { ValidationError } from '../../../../lib/entities-server.js';
import { allowedExternalVideo, insertExternalVideo } from '../../../../lib/media.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') throw new ValidationError('请求格式无效');
    const { url, provider } = allowedExternalVideo(body.url);
    const db = getDb();
    let posterId = null;
    if (body.poster_media_id) {
      posterId = Number(body.poster_media_id);
      const poster = db.prepare('SELECT id, kind FROM media WHERE id = ? AND deleted_at IS NULL').get(posterId);
      if (!poster || poster.kind !== 'image') throw new ValidationError('视频封面必须是已上传的图片素材');
    }
    const title = String(body.title || '').trim().slice(0, 160);
    if (!title) throw new ValidationError('请填写视频标题');
    const category = String(body.category || '').trim().slice(0, 40) || '项目介绍';
    const id = insertExternalVideo({
      title, alt: String(body.alt || '').trim().slice(0, 200), category, url, provider, poster_media_id: posterId,
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
