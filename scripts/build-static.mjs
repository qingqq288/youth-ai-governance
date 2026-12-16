#!/usr/bin/env node
/**
 * 静态导出脚本：把站点构建成纯静态文件，用于 GitHub Pages 等免服务器托管。
 *
 * 用法：
 *   npm run build:static                                  # 默认 basePath = /youth-ai-governance
 *   STATIC_BASE_PATH="" npm run build:static              # 部署在域名根目录时使用
 *
 * 流程：
 *   1. 以 STATIC_EXPORT=1 运行 next build（output: 'export'），只构建 app/(site) 公开页面；
 *   2. 把 data/uploads 复制到 out/uploads；
 *   3. 把页面里的 /api/media/<id> 链接改写为 <basePath>/uploads/<文件名>（含 ?variant=thumb / ?download=1）；
 *   4. 生成 .nojekyll（让 GitHub Pages 保留 _next 目录）、/admin/ 提示页。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
const BASE = (process.env.STATIC_BASE_PATH ?? '/youth-ai-governance').replace(/\/+$/, '');

// 1. next build
console.log(`[static] next build (basePath="${BASE}") ...`);
const nextBin = path.join(ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const res = spawnSync(process.execPath, [nextBin, 'build'], {
  cwd: ROOT,
  stdio: 'inherit',
  env: { ...process.env, STATIC_EXPORT: '1', STATIC_BASE_PATH: BASE, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' },
});
if (res.status !== 0) {
  console.error('[static] next build 失败');
  process.exit(res.status || 1);
}

// 2. 复制上传目录
const uploadsSrc = path.join(DATA_DIR, 'uploads');
const uploadsDst = path.join(OUT, 'uploads');
fs.mkdirSync(uploadsDst, { recursive: true });
let copied = 0;
if (fs.existsSync(uploadsSrc)) {
  for (const name of fs.readdirSync(uploadsSrc)) {
    const src = path.join(uploadsSrc, name);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, path.join(uploadsDst, name));
      copied += 1;
    }
  }
}

// 3. 改写 /api/media/<id> 链接
const db = new Database(path.join(DATA_DIR, 'app.db'), { readonly: true });
const media = new Map();
for (const row of db.prepare('SELECT id, filename, thumb_filename FROM media WHERE deleted_at IS NULL').all()) {
  media.set(row.id, row);
}
db.close();

function rewrite(text) {
  let hits = 0;
  const replaced = text.replace(/\/api\/media\/(\d+)(?:\?variant=thumb|\?download=1)?/g, (match, idStr) => {
    const row = media.get(Number(idStr));
    if (!row || !row.filename) return match;
    const useThumb = match.includes('variant=thumb') && row.thumb_filename;
    const file = useThumb ? row.thumb_filename : row.filename;
    hits += 1;
    return `${BASE}/uploads/${encodeURIComponent(file)}`;
  });
  return { replaced, hits };
}

function walk(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, list);
    else list.push(p);
  }
  return list;
}

let rewrittenFiles = 0;
let rewrittenHits = 0;
for (const file of walk(OUT)) {
  const ext = path.extname(file).toLowerCase();
  if (!['.html', '.txt', '.rsc', '.js', '.json'].includes(ext)) continue;
  if (file.startsWith(path.join(OUT, '_next', 'static', 'chunks', 'polyfills'))) continue;
  const before = fs.readFileSync(file, 'utf8');
  if (!before.includes('/api/media/')) continue;
  const { replaced, hits } = rewrite(before);
  fs.writeFileSync(file, replaced);
  rewrittenFiles += 1;
  rewrittenHits += hits;
}

// 残留检查
let leftovers = 0;
for (const file of walk(OUT)) {
  const ext = path.extname(file).toLowerCase();
  if (!['.html', '.txt', '.rsc'].includes(ext)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const m = content.match(/\/api\/(?!media\/\d+)[a-z0-9_\-/]+/gi);
  if (m) leftovers += m.length;
}

// 4. .nojekyll 与 /admin/ 提示页
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

const homeHref = `${BASE}/`;
const adminHtml = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>管理后台说明 · 项目数字展厅</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #061528; color: #e8eef7;
    font-family: "Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", Georgia, serif; }
  .card { max-width: 560px; padding: 40px 36px; border: 1px solid rgba(201,164,92,.45); background: rgba(255,255,255,.04); }
  .eyebrow { font-family: system-ui, sans-serif; letter-spacing: .18em; font-size: 12px; color: #c9a45c; }
  h1 { margin: 14px 0 18px; font-size: 26px; font-weight: 600; line-height: 1.4; }
  p { margin: 0 0 14px; line-height: 1.9; font-size: 15px; color: #c7d3e3; }
  a.btn { display: inline-block; margin-top: 14px; padding: 10px 20px; border: 1px solid #c9a45c; color: #e8c987; text-decoration: none; font-size: 14px; }
  .rule { width: 48px; height: 1px; background: #c9a45c; margin: 22px 0; }
  small { color: #8fa2bb; font-family: system-ui, sans-serif; }
</style>
</head>
<body>
  <main class="card">
    <span class="eyebrow">PUBLIC STATIC EDITION</span>
    <h1>本站当前为静态公开展厅</h1>
    <div class="rule"></div>
    <p>公开展示版本部署在 GitHub Pages 上，不提供在线写后台；原版的管理员登录、数据库与文件上传功能需要服务器运行环境（Node.js + SQLite）。</p>
    <p>需要更新内容时，由维护者在本地完成修改后重新执行 <code>npm run build:static</code> 并发布静态产物即可。</p>
    <a class="btn" href="${homeHref}">← 返回展厅首页</a>
    <p style="margin-top:22px"><small>如需完整后台版本，可在自有服务器上按仓库 README 的部署说明运行完整版。</small></p>
  </main>
</body>
</html>
`;
fs.mkdirSync(path.join(OUT, 'admin'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'admin', 'index.html'), adminHtml);

// 统计
const files = walk(OUT);
const totalBytes = files.reduce((sum, f) => sum + fs.statSync(f).size, 0);
console.log(`[static] 完成：${files.length} 个文件，${(totalBytes / 1024 / 1024).toFixed(1)} MB`);
console.log(`[static] 上传文件 ${copied} 个；改写 ${rewrittenFiles} 个文件中的 ${rewrittenHits} 处媒体链接；残留 /api/ 引用 ${leftovers} 处`);
console.log(`[static] 产物目录：${OUT}`);
console.log(`[static] 预览：把 out 目录作为站点根目录，在 ${BASE || '/'} 下访问`);
