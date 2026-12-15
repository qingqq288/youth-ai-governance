import { NextResponse } from 'next/server';
import { getCurrentUser, sameOrigin } from './auth.js';
import { ValidationError } from './entities-server.js';
import { MediaError } from './media.js';

export async function requireAuth(request) {
  const user = await getCurrentUser();
  if (!user) return { response: NextResponse.json({ error: '请先登录' }, { status: 401 }) };
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) && !sameOrigin(request)) {
    return { response: NextResponse.json({ error: '请求来源无效' }, { status: 403 }) };
  }
  return { user };
}

export function apiError(error) {
  if (error instanceof ValidationError || error instanceof MediaError) {
    return NextResponse.json({ error: error.message }, { status: error.status || 400 });
  }
  console.error('[api]', error);
  return NextResponse.json({ error: '服务器处理失败，请稍后再试' }, { status: 500 });
}
