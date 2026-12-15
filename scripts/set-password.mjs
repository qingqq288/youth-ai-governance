import { getDb } from '../lib/db.js';
import { hashPassword } from '../lib/password.js';

const username = process.argv[2] || 'admin';
const password = process.argv[3];
if (!password) {
  console.error('用法：node scripts/set-password.mjs <username> <new-password>');
  process.exit(1);
}
if (password.length < 8) {
  console.error('密码至少需要 8 位');
  process.exit(1);
}
const db = getDb();
const user = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
if (!user) {
  console.error(`未找到用户：${username}`);
  process.exit(1);
}
db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(password), user.id);
db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
console.log(`已更新 ${username} 的密码，并让该账号现有登录会话失效。`);
