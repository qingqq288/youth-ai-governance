import { NextResponse } from 'next/server';
import { apiError, requireAuth } from '../../../../lib/api.js';
import { getDb } from '../../../../lib/db.js';
import { DEFAULT_SETTINGS } from '../../../../lib/seed-data.js';
import { ValidationError } from '../../../../lib/entities-server.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function readSettings() {
  const rows = getDb().prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function GET(request) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const all = readSettings();
    const settings = {};
    for (const key of Object.keys(DEFAULT_SETTINGS)) settings[key] = all[key] ?? String(DEFAULT_SETTINGS[key]);
    return NextResponse.json({ settings });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request) {
  const { response } = await requireAuth(request);
  if (response) return response;
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ValidationError('请求格式无效');
    const allowed = new Set(Object.keys(DEFAULT_SETTINGS));
    const db = getDb();
    const stmt = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
    db.transaction(() => {
      for (const [key, value] of Object.entries(body)) {
        if (!allowed.has(key)) throw new ValidationError(`不支持的设置项：${key}`);
        const text = String(value ?? '');
        if (text.length > 20000) throw new ValidationError(`设置项过长：${key}`);
        stmt.run(key, text);
      }
    })();
    const all = readSettings();
    const settings = {};
    for (const key of allowed) settings[key] = all[key] ?? String(DEFAULT_SETTINGS[key]);
    return NextResponse.json({ settings });
  } catch (error) {
    return apiError(error);
  }
}
