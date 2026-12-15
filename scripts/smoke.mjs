/**
 * 部署后冒烟检查（不依赖浏览器）：
 *   npm run smoke
 *   BASE_URL=https://example.com ADMIN_PASSWORD=... npm run smoke
 */
const BASE = (process.env.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const USER = process.env.ADMIN_USERNAME || 'admin';
const PASS = process.env.ADMIN_PASSWORD || 'Youth@2026!';

let failed = 0;
function check(name, ok, detail = '') {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${detail}]` : ''}`);
}

const pages = [
  ['/', '多主体协同'],
  ['/timeline', '项目历程'],
  ['/research', '研究体系'],
  ['/team', '团队风采'],
  ['/achievements', '项目成果'],
  ['/media', '媒体中心'],
  ['/about', '关于'],
  ['/admin/login', '管理员登录'],
];

for (const [path, marker] of pages) {
  try {
    const res = await fetch(BASE + path, { redirect: 'manual' });
    const text = await res.text();
    check(`页面 ${path} 可访问且含“${marker}”`, res.status === 200 && text.includes(marker), `HTTP ${res.status}`);
  } catch (error) {
    check(`页面 ${path} 可访问`, false, error.message);
  }
}

try {
  const me = await fetch(BASE + '/api/auth/me');
  check('未登录 /api/auth/me 返回 401', me.status === 401, me.status);
  const guard = await fetch(BASE + '/api/admin/achievements');
  check('未登录 /api/admin/* 返回 401', guard.status === 401, guard.status);
} catch (error) {
  check('未登录接口保护', false, error.message);
}

try {
  const bad = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: USER, password: 'definitely-wrong-password' }),
  });
  check('错误密码被拒绝', bad.status === 401, bad.status);
} catch (error) {
  check('错误密码被拒绝', false, error.message);
}

let cookie = '';
try {
  const login = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: USER, password: PASS }),
  });
  const setCookies = typeof login.headers.getSetCookie === 'function'
    ? login.headers.getSetCookie()
    : [login.headers.get('set-cookie') || ''];
  cookie = setCookies.map((value) => value.split(';')[0]).filter(Boolean).join('; ');
  const body = await login.json().catch(() => ({}));
  check('管理员登录成功', login.status === 200 && Boolean(cookie), `HTTP ${login.status} ${body?.error || ''}`.trim());
} catch (error) {
  check('管理员登录成功', false, error.message);
}

if (cookie) {
  try {
    const list = await fetch(BASE + '/api/admin/achievements', { headers: { cookie } });
    const data = await list.json().catch(() => ({}));
    check('登录后可读取管理 API', list.status === 200 && Array.isArray(data.rows), `HTTP ${list.status} rows=${data.rows?.length ?? '—'}`);
    const logout = await fetch(BASE + '/api/auth/logout', { method: 'POST', headers: { cookie } });
    check('退出登录成功', logout.status === 200, logout.status);
    const after = await fetch(BASE + '/api/auth/me', { headers: { cookie } });
    check('退出后会话失效', after.status === 401, after.status);
  } catch (error) {
    check('登录后管理 API 可用', false, error.message);
  }
}

console.log(failed === 0 ? '\nSMOKE OK' : `\nSMOKE FAILED (${failed})`);
process.exit(failed === 0 ? 0 : 1);
