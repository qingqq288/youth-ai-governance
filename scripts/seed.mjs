import { getDb } from '../lib/db.js';
import { getSettings } from '../lib/content.js';
import { DEFAULT_ADMIN } from '../lib/seed-data.js';

const db = getDb();
getSettings();
const tables = ['users', 'media', 'hero_slides', 'stats', 'research_questions', 'timeline_nodes', 'research_sections', 'team_members', 'team_gallery', 'achievements', 'updates', 'letters', 'home_sections'];
console.log('数据库初始化完成：');
for (const table of tables) {
  console.log(`  ${table}: ${db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c}`);
}
const admin = db.prepare('SELECT username FROM users ORDER BY id LIMIT 1').get();
console.log(`管理员账号：${admin?.username || '(未知)'}（默认密码见 README，部署前请立即修改）`);
