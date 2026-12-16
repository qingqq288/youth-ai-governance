import { NextResponse } from 'next/server';
import { apiError, requireAuth } from '../../../../../lib/api.js';
import { deleteEntity, getEntityRow, updateEntity, ValidationError } from '../../../../../lib/entities-server.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const { entity, id } = await params;
    const row = getEntityRow(entity, id);
    if (!row) return NextResponse.json({ error: '内容不存在' }, { status: 404 });
    return NextResponse.json({ row });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request, { params }) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const { entity, id } = await params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ValidationError('请求格式无效');
    const row = updateEntity(entity, id, body);
    return NextResponse.json({ row });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request, { params }) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const { entity, id } = await params;
    const result = deleteEntity(entity, id);
    return NextResponse.json(result);
  } catch (error) {
    return apiError(error);
  }
}
