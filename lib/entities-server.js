import fs from 'node:fs';
import path from 'node:path';
import { ADMIN_ENTITIES } from './entities.js';
import { getDb, parseJson } from './db.js';
import { UPLOADS_DIR } from './paths.js';

export class ValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export function getEntityConfig(entity) {
  const config = ADMIN_ENTITIES[entity];
  if (!config) throw new ValidationError('未知的内容类型', 404);
  return config;
}

function fieldStorageValue(field, value) {
  switch (field.type) {
    case 'lines':
      if (Array.isArray(value)) return JSON.stringify(value.map((v) => String(v ?? '').trim()).filter(Boolean));
      if (typeof value === 'string') return JSON.stringify(value.split(/\r?\n/).map((v) => v.trim()).filter(Boolean));
      return JSON.stringify(value == null ? [] : []);
    case 'pairs': {
      let arr = value;
      if (typeof arr === 'string') {
        arr = arr.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
          const [label, ...rest] = line.split(/[|｜]/);
          return { label: (label || '').trim(), text: rest.join('｜').trim() };
        });
      }
      if (!Array.isArray(arr)) arr = [];
      const clean = arr.map((item) => ({ label: String(item?.label ?? '').trim(), text: String(item?.text ?? '').trim() }))
        .filter((item) => item.label || item.text);
      return JSON.stringify(clean);
    }
    case 'media-multi': {
      const arr = Array.isArray(value) ? value : [];
      return JSON.stringify([...new Set(arr.map(Number).filter((n) => Number.isInteger(n) && n > 0))]);
    }
    default:
      return value;
  }
}

export function parseRow(entity, row) {
  if (!row) return row;
  const config = getEntityConfig(entity);
  const out = { ...row };
  for (const field of config.fields) {
    if (field.type === 'lines' || field.type === 'pairs' || field.type === 'media-multi') {
      out[field.name] = parseJson(row[field.name], []);
    }
  }
  if (entity === 'media') {
    out.url = row.source === 'external' ? row.external_url : (row.kind === 'external_video' ? row.external_url : `/api/media/${row.id}`);
    if (row.kind === 'video' && row.source === 'external') out.url = row.external_url || '';
    out.thumb = row.kind === 'image' && row.source !== 'external' ? `/api/media/${row.id}?variant=thumb` : null;
    out.file_url = row.source === 'external' ? row.external_url : `/api/media/${row.id}`;
  }
  return out;
}

function mediaExists(db, id, kind) {
  if (!id) return null;
  const row = db.prepare('SELECT id, kind, deleted_at FROM media WHERE id = ?').get(id);
  if (!row || row.deleted_at) throw new ValidationError('选择的媒体不存在或已删除');
  if (kind && row.kind !== kind) throw new ValidationError(`媒体类型不匹配：需要 ${kind}`);
  return row.id;
}

export function normalizePayload(entity, payload, existingRow = null) {
  const db = getDb();
  const config = getEntityConfig(entity);
  const existing = existingRow ? parseRow(entity, existingRow) : null;
  const result = {};

  for (const field of config.fields) {
    if (field.readOnly) {
      if (existing) result[field.name] = existing[field.name];
      else result[field.name] = field.default ?? '';
      continue;
    }
    const provided = payload && Object.prototype.hasOwnProperty.call(payload, field.name);
    let raw = provided ? payload[field.name] : (existing ? existing[field.name] : undefined);
    if (!provided && raw === undefined) raw = field.default;

    switch (field.type) {
      case 'text':
      case 'textarea': {
        let value = String(raw ?? '');
        if (field.type === 'text') value = value.replace(/\r?\n/g, ' ').trim();
        else value = value.replace(/\r\n/g, '\n').trim();
        if (field.max && value.length > field.max) throw new ValidationError(`“${field.label}”不能超过 ${field.max} 个字符`);
        if (field.required && !value) throw new ValidationError(`请填写“${field.label}”`);
        result[field.name] = value;
        break;
      }
      case 'number': {
        const value = Number(raw);
        if (!Number.isFinite(value) || !Number.isInteger(value)) throw new ValidationError(`“${field.label}”必须是整数`);
        const min = field.min ?? -Infinity;
        const max = field.max ?? Infinity;
        if (value < min || value > max) throw new ValidationError(`“${field.label}”需要在 ${min}–${max} 之间`);
        if (field.required && raw === '' ) throw new ValidationError(`请填写“${field.label}”`);
        result[field.name] = value;
        break;
      }
      case 'checkbox':
        result[field.name] = (raw === true || raw === 1 || raw === '1' || raw === 'true' || raw === 'on') ? 1 : 0;
        break;
      case 'select': {
        const options = (field.options || []).map((option) => (Array.isArray(option) ? option[0] : option));
        let value = String(raw ?? '');
        if (!value) value = field.default ?? options[0] ?? '';
        if (!options.includes(value)) throw new ValidationError(`“${field.label}”的取值无效`);
        result[field.name] = value;
        break;
      }
      case 'lines':
      case 'pairs':
      case 'media-multi': {
        let items;
        if (field.type === 'lines') {
          if (Array.isArray(raw)) items = raw.map((v) => String(v ?? '').trim()).filter(Boolean);
          else if (typeof raw === 'string') items = raw.split(/\r?\n/).map((v) => v.trim()).filter(Boolean);
          else items = [];
          if (field.maxItems && items.length > field.maxItems) throw new ValidationError(`“${field.label}”最多 ${field.maxItems} 条`);
          if (field.max && items.some((v) => v.length > field.max)) throw new ValidationError(`“${field.label}”单条不能超过 ${field.max} 个字符`);
          result[field.name] = fieldStorageValue(field, items);
        } else if (field.type === 'pairs') {
          if (Array.isArray(raw)) {
            items = raw.map((item) => ({ label: String(item?.label ?? '').trim(), text: String(item?.text ?? '').trim() }))
              .filter((item) => item.label || item.text);
          } else if (typeof raw === 'string') {
            items = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
              const [label, ...rest] = line.split(/[|｜]/);
              return { label: (label || '').trim(), text: rest.join('｜').trim() };
            });
          } else items = [];
          if (field.maxItems && items.length > field.maxItems) throw new ValidationError(`“${field.label}”最多 ${field.maxItems} 条`);
          result[field.name] = fieldStorageValue(field, items);
        } else {
          const ids = Array.isArray(raw) ? raw.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
          for (const id of ids) mediaExists(db, id, field.kind || null);
          result[field.name] = fieldStorageValue(field, ids);
        }
        break;
      }
      case 'media': {
        let value = raw;
        if (value === '' || value === null || value === undefined || value === 0 || value === '0') value = null;
        else {
          value = Number(value);
          if (!Number.isInteger(value) || value <= 0) throw new ValidationError(`“${field.label}”的取值无效`);
          mediaExists(db, value, field.kind || null);
        }
        if (field.required && !value) throw new ValidationError(`请选择“${field.label}”`);
        result[field.name] = value;
        break;
      }
      default:
        result[field.name] = raw ?? '';
    }
  }
  return result;
}

export function rowFormValues(entity, row) {
  const parsed = parseRow(entity, row);
  const config = getEntityConfig(entity);
  const out = {};
  for (const field of config.fields) out[field.name] = parsed?.[field.name] ?? (field.default ?? '');
  return out;
}

export function listEntityRows(entity) {
  const db = getDb();
  const config = getEntityConfig(entity);
  let rows;
  if (entity === 'media') {
    rows = db.prepare('SELECT * FROM media WHERE deleted_at IS NULL ORDER BY sort_order, id').all();
  } else if (config.fixedOrder) {
    rows = db.prepare(`SELECT * FROM ${config.table} ORDER BY sort_order, key`).all();
  } else {
    rows = db.prepare(`SELECT * FROM ${config.table} ORDER BY sort_order, id`).all();
  }
  return rows.map((row) => (entity === 'media' ? parseRow(entity, row) : parseRow(entity, row)));
}

export function getEntityRow(entity, id) {
  const config = getEntityConfig(entity);
  const row = getDb().prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(Number(id));
  return row ? parseRow(entity, row) : null;
}

export function createEntity(entity, payload) {
  const db = getDb();
  const config = getEntityConfig(entity);
  if (!config.canCreate) throw new ValidationError('该内容类型不支持新增');
  const values = normalizePayload(entity, payload);
  const maxOrder = db.prepare(`SELECT COALESCE(MAX(sort_order), 0) AS m FROM ${config.table}`).get().m;
  const cols = [...config.fields.map((f) => f.name), 'sort_order', 'created_at'];
  const params = [...config.fields.map((f) => values[f.name]), maxOrder + 10, new Date().toISOString()];
  const info = db.prepare(`INSERT INTO ${config.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`).run(...params);
  return getEntityRow(entity, info.lastInsertRowid);
}

export function updateEntity(entity, id, payload) {
  const db = getDb();
  const config = getEntityConfig(entity);
  const existing = db.prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(Number(id));
  if (!existing) throw new ValidationError('内容不存在', 404);
  if (entity === 'media' && existing.deleted_at) throw new ValidationError('媒体已删除', 404);
  const values = normalizePayload(entity, payload, existing);
  const cols = config.fields.map((f) => f.name).filter((name) => name !== 'id');
  const sets = cols.map((name) => `${name} = ?`).join(', ');
  db.prepare(`UPDATE ${config.table} SET ${sets} WHERE id = ?`).run(...cols.map((name) => values[name]), Number(id));
  return getEntityRow(entity, id);
}

export function reorderEntity(entity, ids) {
  const db = getDb();
  const config = getEntityConfig(entity);
  const all = db.prepare(`SELECT id FROM ${config.table} ORDER BY sort_order, id`).all().map((r) => r.id);
  const next = Array.isArray(ids) ? ids.map(Number).filter((n) => Number.isInteger(n)) : [];
  if (next.length !== all.length || new Set(next).size !== next.length || next.some((id) => !all.includes(id))) {
    throw new ValidationError('排序列表与现有内容不一致，请刷新后重试');
  }
  const stmt = db.prepare(`UPDATE ${config.table} SET sort_order = ? WHERE id = ?`);
  db.transaction(() => {
    next.forEach((id, index) => stmt.run((index + 1) * 10, id));
  })();
  return listEntityRows(entity);
}

export function mediaUsage(mediaId) {
  const db = getDb();
  const usages = [];
  const one = (sql, params, label) => {
    const row = db.prepare(sql).get(...params);
    if (row) usages.push(label);
  };
  one('SELECT 1 FROM hero_slides WHERE media_id = ? LIMIT 1', [mediaId], '首页轮播');
  one('SELECT 1 FROM timeline_nodes WHERE media_id = ? OR video_media_id = ? LIMIT 1', [mediaId, mediaId], '项目历程');
  one('SELECT 1 FROM team_members WHERE photo_id = ? LIMIT 1', [mediaId], '团队成员');
  one('SELECT 1 FROM team_gallery WHERE media_id = ? LIMIT 1', [mediaId], '团队掠影');
  one('SELECT 1 FROM achievements WHERE cover_id = ? LIMIT 1', [mediaId], '项目成果');
  one('SELECT 1 FROM letters WHERE scan_id = ? LIMIT 1', [mediaId], '手写信');
  one('SELECT 1 FROM media WHERE poster_media_id = ? AND deleted_at IS NULL LIMIT 1', [mediaId], '视频封面');
  const achievementAttachments = db.prepare("SELECT attachments FROM achievements WHERE attachments != '[]'").all();
  if (achievementAttachments.some((r) => parseJson(r.attachments, []).includes(mediaId))) usages.push('项目成果附件');
  const timelineAttachments = db.prepare("SELECT attachments FROM timeline_nodes WHERE attachments != '[]'").all();
  if (timelineAttachments.some((r) => parseJson(r.attachments, []).includes(mediaId))) usages.push('项目历程相关文件');
  return usages;
}

export function deleteEntity(entity, id) {
  const db = getDb();
  const config = getEntityConfig(entity);
  if (!config.canDelete) throw new ValidationError('该内容类型不支持删除');
  const existing = db.prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(Number(id));
  if (!existing) throw new ValidationError('内容不存在', 404);
  if (entity === 'media') {
    if (existing.deleted_at) throw new ValidationError('媒体已删除', 404);
    const usages = mediaUsage(Number(id));
    if (usages.length) {
      throw new ValidationError(`该素材正在被“${[...new Set(usages)].join('、')}”使用，请先在对应内容中解除引用后再删除`, 409);
    }
    db.prepare('DELETE FROM media WHERE id = ?').run(Number(id));
    for (const filename of [existing.filename, existing.thumb_filename]) {
      if (!filename) continue;
      try { fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(filename))); } catch { /* ignore */ }
    }
    return { ok: true };
  }
  db.prepare(`DELETE FROM ${config.table} WHERE id = ?`).run(Number(id));
  return { ok: true };
}
