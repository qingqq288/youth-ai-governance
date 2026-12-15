import { getDb, parseJson } from './db.js';
import { DEFAULT_SETTINGS } from './seed-data.js';
import { externalEmbedUrl } from './media.js';

export function getSettings() {
  const rows = getDb().prepare('SELECT key, value FROM settings').all();
  const out = { ...DEFAULT_SETTINGS };
  for (const row of rows) if (row.key !== 'initialized') out[row.key] = row.value;
  return out;
}

export function mediaSrc(m) {
  if (!m) return null;
  if (m.source === 'external') return m.external_url || null;
  return `/api/media/${m.id}`;
}

export function thumbSrc(m) {
  if (!m) return null;
  if (m.kind === 'image') return `/api/media/${m.id}?variant=thumb`;
  return null;
}

function posterInfo(db, posterId) {
  if (!posterId) return null;
  const poster = db.prepare('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL').get(posterId);
  if (!poster || poster.kind !== 'image') return null;
  return { id: poster.id, url: `/api/media/${poster.id}`, thumb: `/api/media/${poster.id}?variant=thumb` };
}

export function decorateMedia(db, m) {
  if (!m) return null;
  return {
    id: m.id,
    kind: m.kind,
    source: m.source,
    title: m.title,
    alt: m.alt,
    category: m.category,
    mime: m.mime,
    size: m.size,
    width: m.width,
    height: m.height,
    original_name: m.original_name,
    url: mediaSrc(m),
    thumb: thumbSrc(m),
    embed_url: m.kind === 'video' && m.source === 'external' ? externalEmbedUrl(m.external_url) : null,
    poster: posterInfo(db, m.poster_media_id),
    visible: m.visible,
  };
}

export function getMediaById(id) {
  if (!id) return null;
  const db = getDb();
  const row = db.prepare('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL').get(Number(id));
  return row ? decorateMedia(db, row) : null;
}

export function getHomeData() {
  const db = getDb();
  const settings = getSettings();
  const heroSlides = db.prepare(`
    SELECT h.id AS slide_id, h.media_id AS media_id, h.alt AS slide_alt, m.alt AS media_alt FROM hero_slides h
    JOIN media m ON m.id = h.media_id
    WHERE h.visible = 1 AND m.deleted_at IS NULL AND m.kind = 'image'
    ORDER BY h.sort_order, h.id
  `).all().map((row) => ({ id: row.media_id, alt: row.slide_alt || row.media_alt, url: `/api/media/${row.media_id}`, thumb: `/api/media/${row.media_id}?variant=thumb` }));
  const stats = db.prepare('SELECT * FROM stats WHERE visible = 1 ORDER BY sort_order, id').all();
  const questions = db.prepare('SELECT * FROM research_questions WHERE visible = 1 ORDER BY sort_order, id').all();
  const timeline = db.prepare('SELECT * FROM timeline_nodes WHERE visible = 1 ORDER BY sort_order, id').all().map((row) => ({
    id: row.id, phase: row.phase, time_label: row.time_label, title: row.title, description: row.description,
    outcomes: parseJson(row.outcomes, []),
  }));
  const team = db.prepare('SELECT * FROM team_members WHERE visible = 1 ORDER BY sort_order, id').all().map((row) => ({
    id: row.id, name: row.name, role: row.role, category: row.category, bio: row.bio, photo: getMediaById(row.photo_id),
  }));
  const teamGallery = db.prepare(`
    SELECT g.id AS gallery_id, g.media_id AS media_id, g.caption AS caption, m.alt AS media_alt FROM team_gallery g JOIN media m ON m.id = g.media_id
    WHERE g.visible = 1 AND m.deleted_at IS NULL ORDER BY g.sort_order, g.id
  `).all().map((row) => ({ id: row.gallery_id, caption: row.caption, image: { id: row.media_id, url: `/api/media/${row.media_id}`, thumb: `/api/media/${row.media_id}?variant=thumb`, alt: row.media_alt || row.caption } }));
  const achievements = db.prepare('SELECT * FROM achievements WHERE visible = 1 ORDER BY featured DESC, sort_order, id').all();
  const videos = db.prepare("SELECT * FROM media WHERE kind = 'video' AND visible = 1 AND deleted_at IS NULL ORDER BY sort_order DESC, id DESC").all().map((m) => decorateMedia(db, m));
  const updates = db.prepare('SELECT * FROM updates WHERE visible = 1 ORDER BY sort_order, id').all();
  const letters = db.prepare('SELECT * FROM letters WHERE visible = 1 ORDER BY sort_order, id').all().map((row) => ({
    id: row.id, title: row.title, writer_name: row.writer_name, writer_relation: row.writer_relation,
    written_date_label: row.written_date_label, body: row.body, scan: getMediaById(row.scan_id),
  }));
  const sections = db.prepare('SELECT * FROM home_sections WHERE visible = 1 ORDER BY sort_order, id').all();
  return { settings, heroSlides, stats, questions, timeline, team, teamGallery, achievements, videos, updates, letters, sections };
}

export function getTimelineData() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM timeline_nodes WHERE visible = 1 ORDER BY sort_order, id').all();
  return rows.map((row) => {
    const media = row.media_id ? db.prepare('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL').get(row.media_id) : null;
    return {
      ...row,
      outcomes: parseJson(row.outcomes, []),
      image: media && media.kind === 'image' ? decorateMedia(db, media) : null,
      video: row.video_media_id ? decorateMedia(db, db.prepare('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL').get(row.video_media_id)) : null,
      attachments: parseJson(row.attachments, []).map((id) => {
        const file = db.prepare('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL').get(id);
        return file ? decorateMedia(db, file) : null;
      }).filter(Boolean),
    };
  });
}

export function getResearchData(settings) {
  const db = getDb();
  const sections = db.prepare('SELECT * FROM research_sections WHERE visible = 1 ORDER BY sort_order, id').all().map((row) => ({
    ...row, items: parseJson(row.items, []),
  }));
  const questions = db.prepare('SELECT * FROM research_questions WHERE visible = 1 ORDER BY sort_order, id').all();
  return { settings: settings || getSettings(), sections, questions };
}

export function getTeamPageData() {
  const db = getDb();
  const members = db.prepare('SELECT * FROM team_members WHERE visible = 1 ORDER BY sort_order, id').all().map((row) => ({
    ...row, photo: getMediaById(row.photo_id),
  }));
  const gallery = db.prepare(`
    SELECT g.id AS gallery_id, g.media_id AS media_id, g.caption AS caption, m.alt AS media_alt FROM team_gallery g JOIN media m ON m.id = g.media_id
    WHERE g.visible = 1 AND m.deleted_at IS NULL ORDER BY g.sort_order, g.id
  `).all().map((row) => ({ id: row.gallery_id, caption: row.caption, image: { id: row.media_id, url: `/api/media/${row.media_id}`, alt: row.media_alt || row.caption } }));
  const videos = db.prepare("SELECT * FROM media WHERE kind = 'video' AND visible = 1 AND deleted_at IS NULL ORDER BY sort_order DESC, id DESC").all().map((m) => decorateMedia(db, m));
  return { settings: getSettings(), members, gallery, videos };
}

export function getAchievementsData() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM achievements WHERE visible = 1 ORDER BY sort_order, id').all();
  const achievements = rows.map((row) => ({
    ...row,
    cover: getMediaById(row.cover_id),
    attachments: parseJson(row.attachments, []).map((id) => getMediaById(id)).filter(Boolean),
    featured: !!row.featured,
  }));
  const categories = [...new Set(achievements.map((a) => a.category).filter(Boolean))];
  return { settings: getSettings(), achievements, categories };
}

export function getAchievementById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM achievements WHERE id = ? AND visible = 1').get(Number(id));
  if (!row) return null;
  return {
    ...row,
    cover: getMediaById(row.cover_id),
    attachments: parseJson(row.attachments, []).map((mid) => getMediaById(mid)).filter(Boolean),
    featured: !!row.featured,
  };
}

export function getMediaLibrary() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM media WHERE deleted_at IS NULL AND visible = 1 ORDER BY sort_order, id').all();
  const all = rows.map((m) => decorateMedia(db, m));
  return {
    settings: getSettings(),
    images: all.filter((m) => m.kind === 'image'),
    videos: all.filter((m) => m.kind === 'video'),
    files: all.filter((m) => m.kind === 'file'),
    categories: {
      image: [...new Set(all.filter((m) => m.kind === 'image').map((m) => m.category).filter(Boolean))],
      video: [...new Set(all.filter((m) => m.kind === 'video').map((m) => m.category).filter(Boolean))],
    },
  };
}

export function getUpdatesData() {
  const db = getDb();
  return { settings: getSettings(), updates: db.prepare('SELECT * FROM updates WHERE visible = 1 ORDER BY sort_order, id').all() };
}
