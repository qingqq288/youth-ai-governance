import { NextResponse } from 'next/server';
import { apiError, requireAuth } from '../../../../lib/api.js';
import { createEntity, listEntityRows, reorderEntity } from '../../../../lib/entities-server.js';
import { ValidationError } from '../../../../lib/entities-server.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const { entity } = await params;
    return NextResponse.json({ rows: listEntityRows(entity) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request, { params }) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const { entity } = await params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') throw new ValidationError('请求格式无效');
    if (Array.isArray(body.ids)) {
      if (entity === 'media' || entity === 'home-sections') {
        // reorder 走单独的 /reorder 路由；这里防止误用
      }
      const rows = reorderEntity(entity, body.ids);
      return NextResponse.json({ rows });
    }
    const row = createEntity(entity, body);
    return NextResponse.json({ row }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
