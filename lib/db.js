import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { DATA_DIR, DB_PATH, UPLOADS_DIR } from './paths.js';
import { hashPassword } from './password.js';
import {
  DEFAULT_ADMIN, DEFAULT_SETTINGS, DEFAULT_HOME_SECTIONS, DEMO_IMAGES, DEFAULT_STATS,
  DEFAULT_QUESTIONS, DEFAULT_TIMELINE, DEFAULT_RESEARCH, DEFAULT_TEAM, DEFAULT_TEAM_GALLERY,
  DEFAULT_ACHIEVEMENTS, DEFAULT_UPDATES, DEFAULT_LETTERS,
} from './seed-data.js';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('image','video','file')),
  source TEXT NOT NULL DEFAULT 'upload' CHECK (source IN ('upload','external')),
  title TEXT NOT NULL DEFAULT '',
  alt TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  filename TEXT,
  thumb_filename TEXT,
  original_name TEXT,
  mime TEXT,
  size INTEGER NOT NULL DEFAULT 0,
  width INTEGER,
  height INTEGER,
  external_url TEXT,
  provider TEXT,
  poster_media_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  deleted_at TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS hero_slides (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  media_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  alt TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS stats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  value INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT '',
  label TEXT NOT NULL DEFAULT '',
  status_label TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS research_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS timeline_nodes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phase TEXT NOT NULL DEFAULT '',
  time_label TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  outcomes TEXT NOT NULL DEFAULT '[]',
  media_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  video_media_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  attachments TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS research_sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL DEFAULT 'contents',
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  items TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS team_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '核心成员',
  bio TEXT NOT NULL DEFAULT '',
  photo_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS team_gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  media_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL DEFAULT '其他',
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  date_label TEXT NOT NULL DEFAULT '',
  status_label TEXT NOT NULL DEFAULT '',
  status_type TEXT NOT NULL DEFAULT 'pending',
  verification_status TEXT NOT NULL DEFAULT 'unverified',
  cover_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  attachments TEXT NOT NULL DEFAULT '[]',
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '项目动态',
  date_label TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  writer_name TEXT NOT NULL DEFAULT '',
  writer_relation TEXT NOT NULL DEFAULT '',
  written_date_label TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  scan_id INTEGER REFERENCES media(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS home_sections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  visible INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);
`;

function now() {
  return new Date().toISOString();
}

function createSchema(db) {
  db.exec(SCHEMA);
}

function seedDatabase(db) {
  const initialized = db.prepare("SELECT value FROM settings WHERE key = 'initialized'").get();
  if (initialized) return;

  const seedAssetDir = path.join(process.cwd(), 'seed-assets');
  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  const insertMedia = db.prepare(`
    INSERT INTO media (kind, source, title, alt, category, filename, original_name, mime, size, width, height, sort_order, visible, created_at)
    VALUES ('image', 'upload', ?, ?, ?, ?, ?, 'image/jpeg', ?, 1920, 1080, ?, 1, ?)
  `);

  const run = db.transaction(() => {
    // 首次运行创建管理员；之后请在部署环境中修改 ADMIN_PASSWORD 并重新初始化数据。
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(DEFAULT_ADMIN.username);
    if (!existing) {
      db.prepare('INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)')
        .run(DEFAULT_ADMIN.username, hashPassword(DEFAULT_ADMIN.password), now());
    }

    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      insertSetting.run(key, String(value));
    }

    const mediaIdByFile = new Map();
    let order = 10;
    for (const image of DEMO_IMAGES) {
      const src = path.join(seedAssetDir, image.file);
      const filename = `demo-${image.file}`;
      const dest = path.join(UPLOADS_DIR, filename);
      if (fs.existsSync(src) && !fs.existsSync(dest)) {
        fs.copyFileSync(src, dest);
      }
      const size = fs.existsSync(dest) ? fs.statSync(dest).size : 0;
      const info = insertMedia.run(image.title, image.alt, image.category, filename, image.file, size, order, now());
      mediaIdByFile.set(image.file, Number(info.lastInsertRowid));
      order += 10;
    }

    const insertHero = db.prepare('INSERT INTO hero_slides (media_id, alt, sort_order, visible, created_at) VALUES (?, ?, ?, 1, ?)');
    for (let i = 1; i <= 4; i += 1) {
      const image = DEMO_IMAGES[i - 1];
      insertHero.run(mediaIdByFile.get(image.file) || null, image.alt, i * 10, now());
    }

    const insertStat = db.prepare('INSERT INTO stats (value, unit, label, status_label, note, sort_order, visible, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)');
    DEFAULT_STATS.forEach((s, i) => insertStat.run(s.value, s.unit, s.label, s.status_label, s.note, (i + 1) * 10, now()));

    const insertQuestion = db.prepare('INSERT INTO research_questions (question, description, sort_order, visible, created_at) VALUES (?, ?, ?, 1, ?)');
    DEFAULT_QUESTIONS.forEach((q, i) => insertQuestion.run(q.question, q.description, (i + 1) * 10, now()));

    const insertTimeline = db.prepare(`
      INSERT INTO timeline_nodes (phase, time_label, title, description, outcomes, media_id, video_media_id, attachments, sort_order, visible, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, '[]', ?, 1, ?)
    `);
    DEFAULT_TIMELINE.forEach((t, i) => {
      insertTimeline.run(
        t.phase, t.time_label, t.title, t.description, JSON.stringify(t.outcomes),
        t.mediaFile ? mediaIdByFile.get(t.mediaFile) || null : null,
        t.videoFile ? mediaIdByFile.get(t.videoFile) || null : null,
        (i + 1) * 10, now(),
      );
    });

    const insertResearch = db.prepare('INSERT INTO research_sections (kind, title, summary, body, items, sort_order, visible, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)');
    DEFAULT_RESEARCH.forEach((r, i) => insertResearch.run(r.kind, r.title, r.summary, r.body, JSON.stringify(r.items), (i + 1) * 10, now()));

    const insertMember = db.prepare('INSERT INTO team_members (name, role, category, bio, photo_id, sort_order, visible, created_at) VALUES (?, ?, ?, ?, NULL, ?, 1, ?)');
    DEFAULT_TEAM.forEach((m, i) => insertMember.run(m.name, m.role, m.category, m.bio, (i + 1) * 10, now()));

    const insertGallery = db.prepare('INSERT INTO team_gallery (media_id, caption, sort_order, visible, created_at) VALUES (?, ?, ?, 1, ?)');
    DEFAULT_TEAM_GALLERY.forEach((g, i) => insertGallery.run(mediaIdByFile.get(g.file) || null, g.caption, (i + 1) * 10, now()));

    const insertAchievement = db.prepare(`
      INSERT INTO achievements (category, title, summary, description, date_label, status_label, status_type, verification_status, cover_id, attachments, featured, sort_order, visible, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, '[]', ?, ?, 1, ?)
    `);
    DEFAULT_ACHIEVEMENTS.forEach((a, i) => insertAchievement.run(
      a.category, a.title, a.summary, a.description, a.date_label, a.status_label,
      a.status_type, a.verification_status, a.featured, (i + 1) * 10, now(),
    ));

    const insertUpdate = db.prepare('INSERT INTO updates (title, category, date_label, body, sort_order, visible, created_at) VALUES (?, ?, ?, ?, ?, 1, ?)');
    DEFAULT_UPDATES.forEach((u, i) => insertUpdate.run(u.title, u.category, u.date_label, u.body, (i + 1) * 10, now()));

    const insertLetter = db.prepare('INSERT INTO letters (title, writer_name, writer_relation, written_date_label, body, scan_id, sort_order, visible, created_at) VALUES (?, ?, ?, ?, ?, NULL, ?, 1, ?)');
    DEFAULT_LETTERS.forEach((l, i) => insertLetter.run(l.title, l.writer_name, l.writer_relation, l.written_date_label, l.body, (i + 1) * 10, now()));

    const insertHome = db.prepare('INSERT INTO home_sections (key, label, visible, sort_order) VALUES (?, ?, ?, ?)');
    DEFAULT_HOME_SECTIONS.forEach((s, i) => insertHome.run(s.key, s.label, s.visible, (i + 1) * 10));

    insertSetting.run('initialized', '1');
  });

  run();
}

export function getDb() {
  if (globalThis.__yagDb) return globalThis.__yagDb;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  createSchema(db);
  seedDatabase(db);
  globalThis.__yagDb = db;
  return db;
}

export function parseJson(value, fallback) {
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}
