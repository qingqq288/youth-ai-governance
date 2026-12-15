import { NextResponse } from 'next/server';
import { authenticate, attachSessionCookie, clientIp, createSession, sameOrigin } from '../../../../lib/auth.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 5;
const attempts = globalThis.__yagLoginAttempts || new Map();
globalThis.__yagLoginAttempts = attempts;

export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: '请求来源无效' }, { status: 403 });
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: '请求格式无效' }, { status: 400 }); }
  const username = String(body?.username || '').trim();
  const password = String(body?.password || '');
  const key = `${clientIp(request)}|${username.toLowerCase()}`;
  const now = Date.now();
  const record = attempts.get(key);
  if (record && record.resetAt > now && record.count >= MAX_FAILURES) {
    const minutes = Math.ceil((record.resetAt - now) / 60000);
    return NextResponse.json({ error: `尝试次数过多，请在约 ${minutes} 分钟后重试` }, { status: 429 });
  }
  if (!username || !password) return NextResponse.json({ error: '请输入账号和密码' }, { status: 400 });
  const user = authenticate(username, password);
  if (!user) {
    const active = record && record.resetAt > now ? record : { count: 0, resetAt: now + WINDOW_MS };
    active.count += 1;
    attempts.set(key, active);
    return NextResponse.json({ error: '账号或密码不正确' }, { status: 401 });
  }
  attempts.delete(key);
  const { token, expiresAt } = createSession(user.id);
  const response = NextResponse.json({ ok: true, user: { id: user.id, username: user.username } });
  attachSessionCookie(response, token, expiresAt);
  return response;
}
