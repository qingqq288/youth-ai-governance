import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { clearSessionCookie, destroySessionByToken, sameOrigin, SESSION_COOKIE } from '../../../../lib/auth.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: '请求来源无效' }, { status: 403 });
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  destroySessionByToken(token);
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
