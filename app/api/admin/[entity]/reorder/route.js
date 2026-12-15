import { NextResponse } from 'next/server';
import { apiError, requireAuth } from '../../../../../lib/api.js';
import { reorderEntity, ValidationError } from '../../../../../lib/entities-server.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request, { params }) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const { entity } = await params;
    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.ids)) throw new ValidationError('缺少排序列表');
    const rows = reorderEntity(entity, body.ids);
    return NextResponse.json({ rows });
  } catch (error) {
    return apiError(error);
  }
}
