/**
 * 轻量安全回归检查（只读/预期被拒绝的请求，不修改数据）。
 * 用法：先启动站点，再 `npm run test:security`。
 * 可用 BASE_URL / ADMIN_USERNAME / ADMIN_PASSWORD 环境变量覆盖默认值。
 */
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000';
const USER = process.env.ADMIN_USERNAME || 'admin';
const PASS = process.env.ADMIN_PASSWORD || 'Youth@2026!';

let failed = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  [${detail}]` : ''}`);
  if (!ok) failed += 1;
}

const login = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: BASE },
  body: JSON.stringify({ username: USER, password: PASS })
});
const setCookie = login.headers.getSetCookie ? login.headers.getSetCookie() : [login.headers.get('set-cookie')];
const cookie = (setCookie[0] || '').split(';')[0];
check('安全台账号可登录（用于后续检查）', login.ok && cookie, `HTTP ${login.status}`);

const headers = { cookie, origin: BASE, 'content-type': 'application/json' };

// 1) 未登录访问管理接口
const anon = await fetch(`${BASE}/api/admin/achievements`);
check('未登录访问管理 API 返回 401', anon.status === 401, `HTTP ${anon.status}`);

// 2) 引用中的媒体不允许删除
const heroRes = await fetch(`${BASE}/api/admin/hero`, { headers: { cookie } });
const heroRows = heroRes.ok ? (await heroRes.json()).rows : [];
const referencedId = heroRows.find((r) => r.media_id)?.media_id;
if (referencedId) {
  const del = await fetch(`${BASE}/api/admin/media/${referencedId}`, { method: 'DELETE', headers });
  check('被首页轮播引用的媒体删除返回 409', del.status === 409, `HTTP ${del.status}`);
}

// 3) 非法枚举值
const badCategory = await fetch(`${BASE}/api/admin/achievements`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ category: '专利授权', title: 'should-not-exist', status_label: '待核实', summary: 'x' })
});
check('非法成果类别被拒绝（400）', badCategory.status === 400, `HTTP ${badCategory.status}`);

// 4) 跨站写请求（Origin 不一致）
const csrf = await fetch(`${BASE}/api/admin/achievements`, {
  method: 'POST',
  headers: { ...headers, origin: 'https://evil.example.com' },
  body: JSON.stringify({ category: '专利', title: 'should-not-exist', status_label: '待核实' })
});
check('跨站来源的写请求被拒绝（403）', csrf.status === 403, `HTTP ${csrf.status}`);

// 5) 外链视频白名单
const badExternal = await fetch(`${BASE}/api/media/external`, {
  method: 'POST',
  headers,
  body: JSON.stringify({ url: 'https://evil.example.com/embed/abc', title: 'should-not-exist' })
});
check('非白名单外链视频被拒绝（400）', badExternal.status === 400, `HTTP ${badExternal.status}`);

// 6) 伪装成图片的 SVG/脚本
const svg = await fetch(`${BASE}/api/media/upload?kind=image&title=should-not-exist`, {
  method: 'POST',
  headers: { cookie, origin: BASE, 'x-file-name': 'evil.svg', 'content-type': 'application/octet-stream' },
  body: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
});
check('SVG/HTML 伪装的图片上传被拒绝（400）', svg.status === 400, `HTTP ${svg.status}`);

// 7) 安全响应头
const home = await fetch(`${BASE}/`);
const csp = home.headers.get('content-security-policy') || '';
check('首页返回 CSP 安全响应头', home.ok && csp.includes("default-src 'self'"), `HTTP ${home.status}`);
check('首页返回 nosniff 响应头', (home.headers.get('x-content-type-options') || '') === 'nosniff');

// 退出登录
await fetch(`${BASE}/api/auth/logout`, { method: 'POST', headers });

console.log(failed === 0 ? '\nSECURITY OK' : `\nSECURITY FAILED (${failed})`);
process.exitCode = failed === 0 ? 0 : 1;
