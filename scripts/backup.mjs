import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { getDb } from '../lib/db.js';
import { BACKUP_DIR, DB_PATH, UPLOADS_DIR } from '../lib/paths.js';

// 备份策略：SQLite 在线备份到 backups/YYYYMMDD-HHmmss/app.db，并复制 uploads/。
// 建议每天运行一次；保留最近 BACKUP_KEEP 份（默认 14）。异地备份请将整个 backups 同步到对象存储。
const keep = Number(process.env.BACKUP_KEEP || 14);

function stamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

async function main() {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const dir = path.join(BACKUP_DIR, stamp());
  await fsp.mkdir(dir, { recursive: true });
  const db = getDb();
  await db.backup(path.join(dir, 'app.db'));
  if (fs.existsSync(UPLOADS_DIR)) {
    await fsp.cp(UPLOADS_DIR, path.join(dir, 'uploads'), { recursive: true });
  }
  const manifest = {
    createdAt: new Date().toISOString(),
    database: DB_PATH,
    uploads: UPLOADS_DIR,
    note: '包含数据库与上传文件的完整本地备份；请定期复制到异地/对象存储。',
  };
  await fsp.writeFile(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

  const entries = (await fsp.readdir(BACKUP_DIR, { withFileTypes: true }))
    .filter((e) => e.isDirectory() && /^\d{8}-\d{6}$/.test(e.name))
    .map((e) => e.name)
    .sort()
    .reverse();
  for (const old of entries.slice(keep)) {
    await fsp.rm(path.join(BACKUP_DIR, old), { recursive: true, force: true });
  }
  console.log(`备份完成：${dir}（当前保留 ${Math.min(entries.length, keep)} 份）`);
}

main().catch((error) => { console.error('备份失败：', error); process.exit(1); });
