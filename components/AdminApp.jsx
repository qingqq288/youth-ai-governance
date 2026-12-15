'use client';

import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { ADMIN_ENTITIES, MEDIA_CATEGORIES } from '@/lib/entities';
import BrandMark from './BrandMark';

const NAV_GROUPS = [
  { title: '总览', items: [{ id: 'dashboard', label: '工作台', hint: 'OVERVIEW' }] },
  {
    title: '首页内容',
    items: [
      { id: 'hero', label: '首屏轮播', hint: 'HERO' },
      { id: 'home-sections', label: '首页版块顺序', hint: 'SECTIONS' },
      { id: 'stats', label: '成果数据', hint: 'STATS' },
      { id: 'questions', label: '核心研究问题', hint: 'QUESTIONS' },
    ],
  },
  {
    title: '项目档案',
    items: [
      { id: 'achievements', label: '项目成果', hint: 'ACHIEVEMENTS' },
      { id: 'timeline', label: '项目历程', hint: 'TIMELINE' },
      { id: 'research', label: '研究体系', hint: 'RESEARCH' },
      { id: 'updates', label: '项目动态', hint: 'UPDATES' },
    ],
  },
  {
    title: '团队与影像',
    items: [
      { id: 'team', label: '团队成员', hint: 'TEAM' },
      { id: 'team-gallery', label: '团队掠影', hint: 'GALLERY' },
      { id: 'letters', label: '手写信', hint: 'LETTERS' },
    ],
  },
  {
    title: '媒体与系统',
    items: [
      { id: 'media', label: '媒体库', hint: 'MEDIA' },
      { id: 'settings', label: '站点设置', hint: 'SETTINGS' },
    ],
  },
];

const META_FIELDS = {
  hero: ['media_id'],
  stats: ['value', 'unit', 'status_label'],
  questions: ['description'],
  timeline: ['phase', 'time_label'],
  research: ['kind'],
  team: ['name', 'category'],
  'team-gallery': [],
  achievements: ['category', 'status_label', 'date_label'],
  updates: ['category', 'date_label'],
  letters: ['writer_name', 'written_date_label'],
  'home-sections': ['key'],
};

const THUMB_FIELDS = {
  hero: 'media_id',
  'team-gallery': 'media_id',
  achievements: 'cover_id',
  team: 'photo_id',
  timeline: 'media_id',
  letters: 'scan_id',
};

const THUMB_PLACEHOLDER = {
  hero: '图片', 'team-gallery': '图片', achievements: '成果', team: '成员', timeline: '历程', letters: '信件',
};

const KIND_LABEL = { image: '图片', video: '视频', file: '文件' };
const SIZE_LIMIT_MB = { image: 10, video: 500, file: 50 };
const UPLOAD_ACCEPT = {
  image: 'image/jpeg,image/png,image/webp',
  video: 'video/mp4,video/webm',
  file: '.pdf,.docx,.xlsx,.pptx,.zip',
};

const ENTITY_NOTES = {
  achievements: '请如实填写成果状态：专利相关成果不等同授权，课题申报不等同已立项；未核实时保留“待核实”，并以正式证明材料为准。',
  letters: '公开展示手写信前请确认写信人授权；涉及未成年人信息的，应先完成脱敏处理。',
  team: '成员信息应经本人确认；未核实时可保留占位，不要填写不存在的姓名、照片或分工。',
  'home-sections': '首屏轮播固定在最上方。通过“上移 / 下移”调整首页区段顺序，点击“编辑”可切换该区段是否显示。',
  media: '媒体库用于集中管理图片、视频与文件；替换图片后请在对应的内容条目中重新选择素材。',
};

async function api(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { cache: 'no-store', ...options });
  } catch {
    throw new Error('网络请求失败，请检查站点服务是否正常运行');
  }
  const type = res.headers.get('content-type') || '';
  let data = null;
  if (type.includes('application/json')) data = await res.json().catch(() => null);
  else {
    const text = await res.text().catch(() => '');
    data = text ? { error: text.slice(0, 200) } : null;
  }
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') {
      throw new Error('登录已过期，请刷新页面重新登录');
    }
    throw new Error(data?.error || `请求失败（${res.status}）`);
  }
  return data || {};
}

function jsonRequest(method, body) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

function useToast() {
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  const show = useCallback((message, type = 'success') => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), 3600);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return { toast, show };
}

function formatSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function selectOptions(field) {
  return (field.options || []).map((option) => (
    Array.isArray(option)
      ? { value: String(option[0]), label: String(option[1]) }
      : { value: String(option), label: String(option) }
  ));
}

function optionLabel(field, value) {
  const found = selectOptions(field).find((option) => option.value === String(value));
  return found ? found.label : String(value ?? '');
}

function findMedia(media, id) {
  if (id === null || id === undefined || id === '') return null;
  return media.find((item) => Number(item.id) === Number(id)) || null;
}

/* ------------------------------------------------------------------ */
/*  Root                                                                */
/* ------------------------------------------------------------------ */

export default function AdminApp({ user, onLogout }) {
  const [view, setView] = useState('dashboard');
  const [media, setMedia] = useState([]);
  const { toast, show } = useToast();

  const loadMedia = useCallback(async () => {
    try {
      const data = await api('/api/admin/media');
      setMedia(data.rows || []);
    } catch (error) {
      show(error.message, 'error');
    }
  }, [show]);

  useEffect(() => { loadMedia(); }, [loadMedia]);

  const navigate = useCallback((next) => {
    setView(next);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentLabel = view === 'dashboard'
    ? '工作台'
    : view === 'media'
      ? '媒体库'
      : view === 'settings'
        ? '站点设置'
        : ADMIN_ENTITIES[view]?.label || '后台管理';

  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <div className="adm-side__brand">
          <BrandMark />
          <div>
            <strong>项目数字展厅</strong>
            <span>内容管理后台</span>
          </div>
        </div>
        <nav className="adm-nav" aria-label="后台导航">
          {NAV_GROUPS.map((group) => (
            <Fragment key={group.title}>
              <div className="adm-nav__group">{group.title}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`adm-nav__item${view === item.id ? ' is-active' : ''}`}
                  aria-current={view === item.id ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                >
                  <span>{item.label}</span>
                  <small>{item.hint}</small>
                </button>
              ))}
            </Fragment>
          ))}
        </nav>
        <div className="adm-side__tip">
          <b>SERVER STORAGE / 服务器存储</b>
          内容保存在服务器 SQLite 数据库与 uploads 目录，保存后公开页面立即可见。
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-top">
          <div className="adm-top__brand">
            <BrandMark />
            <div>
              <strong>{currentLabel}</strong>
              <span>项目数字展厅 · 内容管理</span>
            </div>
          </div>
          <div className="adm-top__actions">
            <a className="adm-btn adm-btn--ghost adm-btn--small" href="/" target="_blank" rel="noreferrer">查看网站 ↗</a>
            <span className="adm-top__user">{user?.username || 'admin'}</span>
            <button type="button" className="adm-btn adm-btn--ghost adm-btn--small" onClick={onLogout}>退出登录</button>
          </div>
        </header>

        <main className="adm-content">
          {view === 'dashboard' && <Dashboard user={user} media={media} onOpen={navigate} />}
          {view === 'media' && <MediaManager media={media} reloadMedia={loadMedia} showToast={show} />}
          {view === 'settings' && <SettingsManager showToast={show} />}
          {view !== 'dashboard' && view !== 'media' && view !== 'settings' && ADMIN_ENTITIES[view] && (
            <EntityManager
              key={view}
              entity={view}
              config={ADMIN_ENTITIES[view]}
              media={media}
              showToast={show}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className={`adm-toast is-visible${toast.type === 'error' ? ' is-error' : ''}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard                                                           */
/* ------------------------------------------------------------------ */

function Dashboard({ user, media, onOpen }) {
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [hero, achievements, timeline, team] = await Promise.all(
          ['hero', 'achievements', 'timeline', 'team'].map(async (entity) => {
            const data = await api(`/api/admin/${entity}`);
            return (data.rows || []).length;
          }),
        );
        if (alive) setCounts({ hero, achievements, timeline, team });
      } catch {
        if (alive) setCounts({ hero: 0, achievements: 0, timeline: 0, team: 0 });
      }
    })();
    return () => { alive = false; };
  }, []);

  const quick = [
    { view: 'hero', title: '更换首屏轮播图', desc: '替换首页主视觉图片，调整标题与轮播节奏。' },
    { view: 'achievements', title: '发布项目成果', desc: '新增论文、专利、课题等成果条目并更新状态。' },
    { view: 'timeline', title: '更新项目历程', desc: '维护阶段时间、介绍、成果与图片视频附件。' },
    { view: 'media', title: '上传图片 / 视频 / 文件', desc: '统一管理媒体素材，并可替换到页面中。' },
    { view: 'home-sections', title: '调整首页版块顺序', desc: '移动区段位置，控制各内容区段是否显示。' },
    { view: 'settings', title: '维护站点设置', desc: '修改站点名称、首页文案、联系信息与页脚。' },
  ];

  return (
    <>
      <section className="adm-welcome">
        <p className="eyebrow">PROJECT SHOWROOM / 后台总览</p>
        <h2>欢迎回来，{user?.username || '管理员'}</h2>
        <p>在这里维护网站内容、项目档案与媒体素材。所有修改都会写入服务器数据库，保存后立即在公开页面生效。</p>
        <button type="button" className="adm-btn adm-btn--primary" onClick={() => onOpen('hero')}>更换首屏图片</button>
      </section>

      <div className="adm-kpis">
        <div className="adm-kpi">
          <div className="adm-kpi__value">{counts ? counts.hero : '—'}</div>
          <div className="adm-kpi__label">首屏轮播图</div>
          <div className="adm-kpi__hint">首页主视觉顺序</div>
        </div>
        <div className="adm-kpi">
          <div className="adm-kpi__value">{counts ? counts.achievements : '—'}</div>
          <div className="adm-kpi__label">项目成果</div>
          <div className="adm-kpi__hint">按类别筛选与详情展示</div>
        </div>
        <div className="adm-kpi">
          <div className="adm-kpi__value">{counts ? counts.timeline : '—'}</div>
          <div className="adm-kpi__label">项目历程节点</div>
          <div className="adm-kpi__hint">时间轴与阶段档案</div>
        </div>
        <div className="adm-kpi">
          <div className="adm-kpi__value">{media.length}</div>
          <div className="adm-kpi__label">媒体素材</div>
          <div className="adm-kpi__hint">图片 / 视频 / 文件</div>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card__head">
          <div>
            <h2>常用操作</h2>
            <p>点击直接进入对应管理面板。</p>
          </div>
        </div>
        <div className="adm-card__body">
          <div className="adm-quick">
            {quick.map((item) => (
              <button key={item.view} type="button" className="adm-quick__item" onClick={() => onOpen(item.view)}>
                <strong>{item.title}</strong>
                <span>{item.desc}</span>
                <em>进入管理 →</em>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="adm-note" style={{ marginTop: 16 }}>
        安全提示：首次部署后请尽快在服务器上运行 <code>node scripts/set-password.mjs admin 新密码</code> 修改默认密码，并确保通过 HTTPS 访问后台。
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Entity manager                                                      */
/* ------------------------------------------------------------------ */

function initialValues(config, row) {
  const values = {};
  for (const field of config.fields) {
    let value = row ? row[field.name] : field.default;
    if (field.type === 'checkbox') {
      value = row ? Number(value) !== 0 : Number(field.default || 0) !== 0;
    } else if (field.type === 'lines') {
      value = Array.isArray(value) ? value.join('\n') : (value ?? '');
    } else if (field.type === 'pairs') {
      value = Array.isArray(value)
        ? value.map((item) => `${item?.label || ''}｜${item?.text || ''}`).join('\n')
        : (value ?? '');
    } else if (field.type === 'media-multi') {
      value = Array.isArray(value) ? value.map(Number) : [];
    } else {
      value = value === null || value === undefined ? '' : String(value);
    }
    values[field.name] = value;
  }
  return values;
}

function buildPayload(config, values) {
  const payload = {};
  for (const field of config.fields) {
    if (field.readOnly) continue;
    const value = values[field.name];
    if (field.type === 'number') payload[field.name] = value === '' || value === null ? null : Number(value);
    else if (field.type === 'checkbox') payload[field.name] = value ? 1 : 0;
    else if (field.type === 'lines') {
      payload[field.name] = String(value ?? '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    } else if (field.type === 'pairs') payload[field.name] = String(value ?? '');
    else if (field.type === 'media-multi') payload[field.name] = Array.isArray(value) ? value.map(Number) : [];
    else if (field.type === 'media') payload[field.name] = value === '' || value === null ? null : Number(value);
    else payload[field.name] = String(value ?? '');
  }
  return payload;
}

function validatePayload(config, values) {
  for (const field of config.fields) {
    if (field.readOnly) continue;
    const value = values[field.name];
    if (field.type === 'checkbox') continue;
    if (field.required) {
      if (field.type === 'media-multi' ? !Array.isArray(value) || value.length === 0 : value === '' || value === null || value === undefined) {
        return `请填写或选择：${field.label}`;
      }
    }
    if (field.type === 'number' && value !== '') {
      const n = Number(value);
      if (!Number.isFinite(n)) return `${field.label}必须是数字`;
      if (field.min !== undefined && n < field.min) return `${field.label}不能小于 ${field.min}`;
      if (field.max !== undefined && n > field.max) return `${field.label}不能大于 ${field.max}`;
    }
  }
  return '';
}

function rowMetaText(entity, row) {
  const config = ADMIN_ENTITIES[entity];
  const names = META_FIELDS[entity] || [];
  const items = [];
  for (const name of names) {
    const field = config.fields.find((item) => item.name === name);
    let value = row[name];
    if (field?.type === 'select') value = optionLabel(field, value);
    if (name === 'media_id') {
      value = value ? `#${value}` : '';
      if (!value) continue;
    }
    let text = value === null || value === undefined || value === '' ? '—' : String(value).replace(/\s+/g, ' ').trim();
    if (text.length > 44) text = `${text.slice(0, 44)}…`;
    items.push({ name, text: field ? `${field.label}：${text}` : text });
  }
  return items;
}

function EntityManager({ entity, config, media, showToast }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api(`/api/admin/${entity}`);
      setRows(data.rows || []);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, [entity]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!modal) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' && !modal.saving) setModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal]);

  const openCreate = () => setModal({ mode: 'create', row: null, values: initialValues(config, null), error: '', saving: false });
  const openEdit = (row) => setModal({ mode: 'edit', row, values: initialValues(config, row), error: '', saving: false });
  const setField = (name, value) => {
    setModal((current) => current ? { ...current, values: { ...current.values, [name]: value }, error: '' } : current);
  };

  async function save(event) {
    event.preventDefault();
    if (!modal) return;
    const problem = validatePayload(config, modal.values);
    if (problem) {
      setModal((current) => current ? { ...current, error: problem } : current);
      return;
    }
    setModal((current) => current ? { ...current, saving: true, error: '' } : current);
    try {
      const payload = buildPayload(config, modal.values);
      if (modal.mode === 'create') {
        await api(`/api/admin/${entity}`, jsonRequest('POST', payload));
        showToast(`已新增${config.singular}`);
      } else {
        await api(`/api/admin/${entity}/${modal.row.id}`, jsonRequest('PATCH', payload));
        showToast(`${config.singular}已保存`);
      }
      setModal(null);
      await load();
    } catch (error) {
      setModal((current) => current ? { ...current, saving: false, error: error.message } : current);
    }
  }

  async function move(row, direction) {
    const index = rows.findIndex((item) => item.id === row.id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return;
    const ids = rows.map((item) => item.id);
    const temp = ids[index];
    ids[index] = ids[target];
    ids[target] = temp;
    setBusy(true);
    try {
      const data = await api(`/api/admin/${entity}/reorder`, jsonRequest('POST', { ids }));
      setRows(data.rows || []);
      showToast('显示顺序已更新');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove(row) {
    const title = row[config.titleField] || `#${row.id}`;
    if (typeof window !== 'undefined' && !window.confirm(`确定删除“${title}”吗？此操作不可恢复。`)) return;
    try {
      await api(`/api/admin/${entity}/${row.id}`, { method: 'DELETE' });
      showToast(`${config.singular}已删除`);
      await load();
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  function renderField(field) {
    const id = `${entity}-${field.name}`;
    const value = modal.values[field.name];
    const full = field.type === 'textarea' || field.type === 'lines' || field.type === 'pairs' || field.type === 'media-multi' || field.full;
    const hint = field.hint || (field.type === 'pairs'
      ? '每行一条，格式：标签｜说明'
      : field.type === 'lines'
        ? '每行一条，按顺序展示'
        : field.type === 'media-multi'
          ? '可多选，用于成果附件、历程相关文件等'
          : field.type === 'media'
            ? '从媒体库中选择；可先到“媒体库”上传新素材'
            : '');
    const req = field.required ? <span className="adm-field__req">*</span> : null;

    if (field.type === 'checkbox') {
      return (
        <div className="adm-field" key={field.name}>
          <label className="adm-check" htmlFor={id}>
            <input
              id={id}
              type="checkbox"
              checked={Boolean(value)}
              onChange={(event) => setField(field.name, event.target.checked)}
            />
            {field.label}
          </label>
          {hint && <span className="adm-field__hint">{hint}</span>}
        </div>
      );
    }

    let control = null;
    if (field.type === 'textarea' || field.type === 'lines' || field.type === 'pairs') {
      const rowsCount = field.rows || (field.type === 'textarea' ? 3 : 4);
      const tall = field.type === 'textarea' && ['body', 'description'].includes(field.name);
      control = (
        <textarea
          id={id}
          className={`adm-textarea${tall ? ' adm-textarea--tall' : ''}`}
          rows={rowsCount}
          value={value}
          maxLength={field.max}
          readOnly={field.readOnly}
          onChange={(event) => setField(field.name, event.target.value)}
        />
      );
    } else if (field.type === 'select') {
      control = (
        <select
          id={id}
          className="adm-select"
          value={value}
          onChange={(event) => setField(field.name, event.target.value)}
        >
          <option value="">{field.required ? '请选择…' : '（未设置）'}</option>
          {selectOptions(field).map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      );
    } else if (field.type === 'media') {
      const options = media.filter((item) => item.kind === field.kind);
      control = (
        <select
          id={id}
          className="adm-select"
          value={value}
          onChange={(event) => setField(field.name, event.target.value)}
        >
          <option value="">{field.required ? `请选择${KIND_LABEL[field.kind] || '素材'}…` : '不选择 / 无'}</option>
          {options.map((item) => (
            <option key={item.id} value={String(item.id)}>
              {item.title || item.original_name || `#${item.id}`}（#{item.id}）
            </option>
          ))}
        </select>
      );
    } else if (field.type === 'media-multi') {
      const options = media.filter((item) => item.kind === field.kind);
      const selected = Array.isArray(value) ? value : [];
      return (
        <div className={`adm-field${full ? ' adm-field--full' : ''}`} key={field.name}>
          <span className="adm-field__label">{field.label}{req}</span>
          <div style={{
            display: 'grid',
            gap: 8,
            padding: '10px 12px',
            border: '1px solid var(--line)',
            borderRadius: 2,
            background: '#fff',
            maxHeight: 190,
            overflowY: 'auto',
          }}>
            {options.length === 0 ? (
              <span className="adm-field__hint">暂无可选{KIND_LABEL[field.kind] || '素材'}，请先到“媒体库”上传。</span>
            ) : options.map((item) => {
              const checked = selected.map(Number).includes(Number(item.id));
              return (
                <label className="adm-check" key={item.id}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? [...selected, Number(item.id)]
                        : selected.filter((existing) => Number(existing) !== Number(item.id));
                      setField(field.name, next);
                    }}
                  />
                  {item.title || item.original_name || `#${item.id}`}
                </label>
              );
            })}
          </div>
          {hint && <span className="adm-field__hint">{hint}</span>}
        </div>
      );
    } else if (field.type === 'number') {
      control = (
        <input
          id={id}
          className="adm-input"
          type="number"
          inputMode="numeric"
          value={value}
          min={field.min}
          max={field.max}
          readOnly={field.readOnly}
          onChange={(event) => setField(field.name, event.target.value)}
        />
      );
    } else {
      control = (
        <input
          id={id}
          className="adm-input"
          type="text"
          value={value}
          maxLength={field.max}
          readOnly={field.readOnly}
          onChange={(event) => setField(field.name, event.target.value)}
        />
      );
    }

    return (
      <div className={`adm-field${full ? ' adm-field--full' : ''}`} key={field.name}>
        <label htmlFor={id}>{field.label}{req}</label>
        {control}
        {hint && <span className="adm-field__hint">{hint}</span>}
      </div>
    );
  }

  return (
    <>
      <div className="adm-page-head">
        <div className="adm-page-head__main">
          <p className="eyebrow">{config.label}</p>
          <h1>{config.label}</h1>
          <p>{config.description}</p>
        </div>
        <div className="adm-page-head__actions">
          <button type="button" className="adm-btn" onClick={load} disabled={loading}>刷新</button>
          {config.canCreate && (
            <button type="button" className="adm-btn adm-btn--primary" onClick={openCreate}>＋ 新增{config.singular}</button>
          )}
        </div>
      </div>

      {ENTITY_NOTES[entity] && <div className="adm-note">{ENTITY_NOTES[entity]}</div>}

      <div className="adm-card">
        <div className="adm-card__head">
          <div>
            <h2>当前{config.label}</h2>
            <p>列表顺序对应公开页面中的显示顺序。</p>
          </div>
          <small>{rows.length} 条</small>
        </div>

        {loading ? (
          <div className="adm-empty">正在加载数据…</div>
        ) : loadError ? (
          <div className="adm-empty">
            <p>{loadError}</p>
            <button type="button" className="adm-btn adm-btn--small" style={{ marginTop: 12 }} onClick={load}>重试</button>
          </div>
        ) : rows.length === 0 ? (
          <div className="adm-empty">
            {config.canCreate ? `暂无${config.singular}，点击右上角“新增”创建第一条。` : '暂无内容。'}
          </div>
        ) : (
          <div className="adm-list">
            {rows.map((row, index) => {
              const thumbField = THUMB_FIELDS[entity];
              const thumbMedia = thumbField ? findMedia(media, row[thumbField]) : null;
              const thumb = thumbMedia && thumbMedia.kind === 'image' ? (thumbMedia.thumb || thumbMedia.url) : '';
              const meta = rowMetaText(entity, row);
              const hidden = Number(row.visible) === 0;
              const title = row[config.titleField] || `#${row.id}`;
              return (
                <div className={`adm-row${hidden ? ' is-hidden' : ''}`} key={row.id}>
                  <div className="adm-row__main">
                    <span className="adm-row__no">{String(index + 1).padStart(2, '0')}</span>
                    {thumb ? (
                      <img className="adm-thumb" src={thumb} alt="" loading="lazy" />
                    ) : (
                      <span className="adm-thumb adm-thumb--placeholder">{THUMB_PLACEHOLDER[entity] || '记录'}</span>
                    )}
                    <div className="adm-row__info">
                      <div className="adm-row__title">{title}</div>
                      <div className="adm-row__meta">
                        {hidden && <span className="chip chip--off">已隐藏</span>}
                        {entity === 'achievements' && Number(row.featured) === 1 && <span className="chip chip--gold">核心成果</span>}
                        {meta.map((item) => <span className="chip" key={item.name}>{item.text}</span>)}
                        <span className="chip">ID {row.id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="adm-row__actions">
                    <button
                      type="button"
                      className="adm-btn adm-btn--icon adm-btn--small"
                      title="上移"
                      aria-label="上移"
                      disabled={index === 0 || busy}
                      onClick={() => move(row, -1)}
                    >↑</button>
                    <button
                      type="button"
                      className="adm-btn adm-btn--icon adm-btn--small"
                      title="下移"
                      aria-label="下移"
                      disabled={index === rows.length - 1 || busy}
                      onClick={() => move(row, 1)}
                    >↓</button>
                    <button type="button" className="adm-btn adm-btn--small" onClick={() => openEdit(row)}>编辑</button>
                    {config.canDelete && (
                      <button type="button" className="adm-btn adm-btn--small adm-btn--danger" onClick={() => remove(row)}>删除</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modal && (
        <div
          className="adm-modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !modal.saving) setModal(null);
          }}
        >
          <div className="adm-modal__panel" role="dialog" aria-modal="true" aria-label={`${modal.mode === 'create' ? '新增' : '编辑'}${config.singular}`}>
            <div className="adm-modal__head">
              <div>
                <h2>{modal.mode === 'create' ? `新增${config.singular}` : `编辑${config.singular}`}</h2>
                <p>{config.label} · 保存后立即生效</p>
              </div>
              <button type="button" className="adm-modal__close" aria-label="关闭" disabled={modal.saving} onClick={() => setModal(null)}>×</button>
            </div>
            <form onSubmit={save} noValidate>
              <div className="adm-modal__body">
                <div className="adm-form-grid">
                  {config.fields.map((field) => renderField(field))}
                </div>
              </div>
              <div className="adm-modal__foot">
                {modal.error && <span className="adm-modal__error" role="alert">{modal.error}</span>}
                <button type="button" className="adm-btn" disabled={modal.saving} onClick={() => setModal(null)}>取消</button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={modal.saving}>
                  {modal.saving ? '保存中…' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Media manager                                                       */
/* ------------------------------------------------------------------ */

function MediaManager({ media, reloadMedia, showToast }) {
  const [tab, setTab] = useState('all');
  const [kind, setKind] = useState('image');
  const [form, setForm] = useState({ title: '', alt: '', category: '', poster: '' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const [external, setExternal] = useState({ url: '', title: '', alt: '', category: '' });
  const [addingExternal, setAddingExternal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [moving, setMoving] = useState(false);

  const categories = MEDIA_CATEGORIES[kind] || [];
  const imageMedia = media.filter((item) => item.kind === 'image');
  const filtered = tab === 'all' ? media : media.filter((item) => item.kind === tab);

  function changeKind(next) {
    setKind(next);
    setForm({ title: '', alt: '', category: (MEDIA_CATEGORIES[next] || [])[0] || '', poster: '' });
    setFile(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function upload(event) {
    event.preventDefault();
    if (!file) { showToast('请先选择要上传的文件', 'error'); return; }
    const limit = (SIZE_LIMIT_MB[kind] || 0) * 1024 * 1024;
    if (file.size > limit) { showToast(`文件大小不能超过 ${SIZE_LIMIT_MB[kind]} MB`, 'error'); return; }
    setUploading(true);
    try {
      const params = new URLSearchParams({
        kind,
        title: form.title.trim(),
        alt: form.alt.trim(),
        category: form.category || categories[0] || '',
      });
      if (kind === 'video' && form.poster) params.set('poster_media_id', form.poster);
      let res;
      try {
        res = await fetch(`/api/media/upload?${params.toString()}`, {
          method: 'POST',
          headers: { 'x-file-name': encodeURIComponent(file.name) },
          body: file,
        });
      } catch {
        throw new Error('上传失败：无法连接服务器');
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `上传失败（${res.status}）`);
      showToast(`已上传：${data.media?.title || file.name}`);
      setForm({ title: '', alt: '', category: '', poster: '' });
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      await reloadMedia();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function addExternal(event) {
    event.preventDefault();
    if (!external.title.trim()) { showToast('请填写视频标题', 'error'); return; }
    if (!external.url.trim()) { showToast('请填写视频链接', 'error'); return; }
    setAddingExternal(true);
    try {
      await api('/api/media/external', jsonRequest('POST', {
        url: external.url.trim(),
        title: external.title.trim(),
        alt: external.alt.trim(),
        category: external.category || MEDIA_CATEGORIES.video[0],
      }));
      showToast('外部视频已加入媒体库');
      setExternal({ url: '', title: '', alt: '', category: '' });
      await reloadMedia();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setAddingExternal(false);
    }
  }

  async function move(item, direction) {
    const same = filtered;
    const localIndex = same.findIndex((entry) => entry.id === item.id);
    const localTarget = localIndex + direction;
    if (localIndex < 0 || localTarget < 0 || localTarget >= same.length) return;
    const ids = media.map((entry) => entry.id);
    const from = ids.indexOf(same[localIndex].id);
    const to = ids.indexOf(same[localTarget].id);
    if (from < 0 || to < 0) return;
    const temp = ids[from];
    ids[from] = ids[to];
    ids[to] = temp;
    setMoving(true);
    try {
      await api('/api/admin/media/reorder', jsonRequest('POST', { ids }));
      showToast('媒体排序已更新');
      await reloadMedia();
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setMoving(false);
    }
  }

  async function remove(item) {
    if (typeof window !== 'undefined' && !window.confirm(`确定删除“${item.title || item.original_name || '未命名素材'}”吗？\n若该素材正在被页面使用，系统会阻止删除。`)) return;
    try {
      await api(`/api/admin/media/${item.id}`, { method: 'DELETE' });
      showToast('媒体已删除');
      await reloadMedia();
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  const openEdit = (item) => setEditing({
    row: item,
    values: {
      title: item.title || '',
      alt: item.alt || '',
      category: item.category || '',
      poster_media_id: item.poster_media_id ? String(item.poster_media_id) : '',
      visible: Number(item.visible) !== 0,
    },
    error: '',
    saving: false,
  });

  async function saveEdit(event) {
    event.preventDefault();
    if (!editing) return;
    if (!editing.values.title.trim()) {
      setEditing((current) => ({ ...current, error: '请填写素材标题' }));
      return;
    }
    setEditing((current) => ({ ...current, saving: true, error: '' }));
    try {
      await api(`/api/admin/media/${editing.row.id}`, jsonRequest('PATCH', {
        title: editing.values.title.trim(),
        alt: editing.values.alt.trim(),
        category: editing.values.category.trim(),
        poster_media_id: editing.values.poster_media_id ? Number(editing.values.poster_media_id) : null,
        visible: editing.values.visible ? 1 : 0,
      }));
      showToast('素材信息已保存');
      setEditing(null);
      await reloadMedia();
    } catch (error) {
      setEditing((current) => ({ ...current, saving: false, error: error.message }));
    }
  }

  useEffect(() => {
    if (!editing) return undefined;
    const onKey = (event) => { if (event.key === 'Escape' && !editing.saving) setEditing(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  return (
    <>
      <div className="adm-page-head">
        <div className="adm-page-head__main">
          <p className="eyebrow">MEDIA LIBRARY</p>
          <h1>媒体库</h1>
          <p>上传图片、视频和文件，集中管理网站素材。图片会自动压缩（长边不超过 2560px）并生成缩略图；视频与文件存储在服务器 uploads 目录。</p>
        </div>
      </div>

      <div className="adm-note">
        支持格式：图片 JPG / PNG / WebP（≤10MB），视频 MP4 / WebM（≤500MB），文件 PDF / DOCX / XLSX / PPTX / ZIP（≤50MB）。外部视频支持 B 站、YouTube、Vimeo、优酷链接。
      </div>

      <div className="adm-upload-grid" style={{ marginBottom: 16 }}>
        <section className="adm-card" style={{ marginTop: 0 }}>
          <div className="adm-card__head">
            <div>
              <h2>上传本地素材</h2>
              <p>上传后自动保存到服务器，可立即在内容条目中选择。</p>
            </div>
          </div>
          <div className="adm-card__body">
            <div className="adm-upload-box">
              <h3>选择素材</h3>
              <form className="adm-form-grid" onSubmit={upload} noValidate>
                <div className="adm-field">
                  <label htmlFor="media-kind">素材类型</label>
                  <select id="media-kind" className="adm-select" value={kind} onChange={(event) => changeKind(event.target.value)}>
                    <option value="image">图片</option>
                    <option value="video">视频</option>
                    <option value="file">文件</option>
                  </select>
                </div>
                <div className="adm-field">
                  <label htmlFor="media-category">分类</label>
                  <select
                    id="media-category"
                    className="adm-select"
                    value={form.category}
                    onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                  >
                    <option value="">{categories[0] || '未分类'}</option>
                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
                <div className="adm-field adm-field--full">
                  <label htmlFor="media-title">标题</label>
                  <input
                    id="media-title"
                    className="adm-input"
                    type="text"
                    maxLength={160}
                    placeholder="例如：首次调研活动合影"
                    value={form.title}
                    onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                  />
                  <span className="adm-field__hint">留空时默认使用文件名</span>
                </div>
                <div className="adm-field adm-field--full">
                  <label htmlFor="media-alt">说明 / 替代文本</label>
                  <input
                    id="media-alt"
                    className="adm-input"
                    type="text"
                    maxLength={200}
                    placeholder="用于无障碍阅读与图片说明"
                    value={form.alt}
                    onChange={(event) => setForm((current) => ({ ...current, alt: event.target.value }))}
                  />
                </div>
                {kind === 'video' && (
                  <div className="adm-field adm-field--full">
                    <label htmlFor="media-poster">视频封面（可选）</label>
                    <select
                      id="media-poster"
                      className="adm-select"
                      value={form.poster}
                      onChange={(event) => setForm((current) => ({ ...current, poster: event.target.value }))}
                    >
                      <option value="">不使用封面图</option>
                      {imageMedia.map((item) => (
                        <option key={item.id} value={String(item.id)}>
                          {item.title || item.original_name || `#${item.id}`}（#{item.id}）
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="adm-field adm-field--full">
                  <label htmlFor="media-file">文件</label>
                  <input
                    ref={fileRef}
                    id="media-file"
                    type="file"
                    accept={UPLOAD_ACCEPT[kind]}
                    onChange={(event) => setFile(event.target.files?.[0] || null)}
                  />
                  <span className="adm-field__hint">
                    {file ? `${file.name} · ${formatSize(file.size)}` : `最大 ${SIZE_LIMIT_MB[kind]} MB；${kind === 'image' ? '支持 JPG / PNG / WebP' : kind === 'video' ? '支持 MP4 / WebM' : '支持 PDF / DOCX / XLSX / PPTX / ZIP'}`}
                  </span>
                </div>
                <div className="adm-field adm-field--full">
                  <button type="submit" className="adm-btn adm-btn--primary" disabled={uploading || !file}>
                    {uploading ? '上传并处理中…' : '上传并保存'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        <section className="adm-card" style={{ marginTop: 0 }}>
          <div className="adm-card__head">
            <div>
              <h2>嵌入外部视频</h2>
              <p>粘贴 B 站、YouTube、Vimeo 或优酷链接。</p>
            </div>
          </div>
          <div className="adm-card__body">
            <form className="adm-form-grid" onSubmit={addExternal} noValidate>
              <div className="adm-field adm-field--full">
                <label htmlFor="ext-url">视频链接</label>
                <input
                  id="ext-url"
                  className="adm-input"
                  type="url"
                  placeholder="https://www.bilibili.com/video/BV..."
                  value={external.url}
                  onChange={(event) => setExternal((current) => ({ ...current, url: event.target.value }))}
                />
              </div>
              <div className="adm-field adm-field--full">
                <label htmlFor="ext-title">视频标题</label>
                <input
                  id="ext-title"
                  className="adm-input"
                  type="text"
                  maxLength={160}
                  value={external.title}
                  onChange={(event) => setExternal((current) => ({ ...current, title: event.target.value }))}
                />
              </div>
              <div className="adm-field adm-field--full">
                <label htmlFor="ext-category">分类</label>
                <select
                  id="ext-category"
                  className="adm-select"
                  value={external.category}
                  onChange={(event) => setExternal((current) => ({ ...current, category: event.target.value }))}
                >
                  <option value="">{MEDIA_CATEGORIES.video[0]}</option>
                  {MEDIA_CATEGORIES.video.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>
              <div className="adm-field adm-field--full">
                <label htmlFor="ext-alt">说明（可选）</label>
                <input
                  id="ext-alt"
                  className="adm-input"
                  type="text"
                  maxLength={200}
                  value={external.alt}
                  onChange={(event) => setExternal((current) => ({ ...current, alt: event.target.value }))}
                />
              </div>
              <div className="adm-field adm-field--full">
                <button type="submit" className="adm-btn" disabled={addingExternal}>
                  {addingExternal ? '正在添加…' : '添加外部视频'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      <div className="adm-card">
        <div className="adm-card__head">
          <div>
            <h2>全部素材</h2>
            <p>显示顺序对应媒体中心与素材选择列表的顺序。</p>
          </div>
          <small>{media.length} 个素材</small>
        </div>
        <div className="adm-tabs" role="tablist" aria-label="素材类型">
          {[
            ['all', `全部 ${media.length}`],
            ['image', `图片 ${media.filter((item) => item.kind === 'image').length}`],
            ['video', `视频 ${media.filter((item) => item.kind === 'video').length}`],
            ['file', `文件 ${media.filter((item) => item.kind === 'file').length}`],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={tab === value}
              className={`adm-tab${tab === value ? ' is-active' : ''}`}
              onClick={() => setTab(value)}
            >{label}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="adm-empty">暂无该类素材。</div>
        ) : (
          <div className="adm-media-grid">
            {filtered.map((item) => {
              const localIndex = filtered.findIndex((entry) => entry.id === item.id);
              const poster = findMedia(media, item.poster_media_id);
              const posterUrl = poster ? (poster.thumb || poster.url) : '';
              const imageUrl = item.kind === 'image' ? (item.thumb || item.url) : '';
              const hidden = Number(item.visible) === 0;
              return (
                <article className={`adm-media-card${hidden ? ' is-hidden' : ''}`} key={item.id}>
                  <div className="adm-media-card__preview">
                    {item.kind === 'image' && imageUrl ? (
                      <img src={imageUrl} alt={item.alt || item.title || ''} loading="lazy" />
                    ) : item.kind === 'video' && item.source === 'upload' ? (
                      <video muted preload="metadata" src={item.url} poster={posterUrl || undefined} />
                    ) : posterUrl ? (
                      <img src={posterUrl} alt="" loading="lazy" />
                    ) : (
                      <span>{item.kind === 'video' ? '外部视频' : '文件'}</span>
                    )}
                    <span className="adm-media-card__badge">
                      {KIND_LABEL[item.kind] || '素材'}{item.source === 'external' ? ' · 外链' : ''}
                    </span>
                  </div>
                  <div className="adm-media-card__body">
                    <strong>{item.title || item.original_name || '未命名素材'}</strong>
                    <small>{item.category || '未分类'} · {item.kind === 'video' && item.source === 'external' ? '外部链接' : formatSize(item.size)}</small>
                    <small>{hidden ? '已隐藏（不显示在媒体中心）' : '在媒体中心显示'}{item.alt ? ` · ${item.alt}` : ''}</small>
                    <div className="adm-media-card__actions">
                      <button type="button" className="adm-btn adm-btn--icon adm-btn--small" title="上移" aria-label="上移" disabled={localIndex === 0 || moving} onClick={() => move(item, -1)}>↑</button>
                      <button type="button" className="adm-btn adm-btn--icon adm-btn--small" title="下移" aria-label="下移" disabled={localIndex === filtered.length - 1 || moving} onClick={() => move(item, 1)}>↓</button>
                      <button type="button" className="adm-btn adm-btn--small" onClick={() => openEdit(item)}>编辑</button>
                      <button type="button" className="adm-btn adm-btn--small adm-btn--danger" onClick={() => remove(item)}>删除</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {editing && (
        <div
          className="adm-modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !editing.saving) setEditing(null);
          }}
        >
          <div className="adm-modal__panel adm-modal__panel--narrow" role="dialog" aria-modal="true" aria-label="编辑素材信息">
            <div className="adm-modal__head">
              <div>
                <h2>编辑素材信息</h2>
                <p>{KIND_LABEL[editing.row.kind]} · #{editing.row.id}</p>
              </div>
              <button type="button" className="adm-modal__close" aria-label="关闭" disabled={editing.saving} onClick={() => setEditing(null)}>×</button>
            </div>
            <form onSubmit={saveEdit} noValidate>
              <div className="adm-modal__body">
                <div className="adm-form-grid">
                  <div className="adm-field adm-field--full">
                    <label htmlFor="edit-media-title">标题<span className="adm-field__req">*</span></label>
                    <input
                      id="edit-media-title"
                      className="adm-input"
                      type="text"
                      maxLength={160}
                      value={editing.values.title}
                      onChange={(event) => setEditing((current) => ({ ...current, values: { ...current.values, title: event.target.value }, error: '' }))}
                    />
                  </div>
                  <div className="adm-field adm-field--full">
                    <label htmlFor="edit-media-alt">说明 / 替代文本</label>
                    <input
                      id="edit-media-alt"
                      className="adm-input"
                      type="text"
                      maxLength={200}
                      value={editing.values.alt}
                      onChange={(event) => setEditing((current) => ({ ...current, values: { ...current.values, alt: event.target.value }, error: '' }))}
                    />
                  </div>
                  <div className="adm-field adm-field--full">
                    <label htmlFor="edit-media-category">分类</label>
                    <input
                      id="edit-media-category"
                      className="adm-input"
                      type="text"
                      maxLength={40}
                      value={editing.values.category}
                      onChange={(event) => setEditing((current) => ({ ...current, values: { ...current.values, category: event.target.value }, error: '' }))}
                    />
                  </div>
                  {editing.row.kind === 'video' && (
                    <div className="adm-field adm-field--full">
                      <label htmlFor="edit-media-poster">视频封面</label>
                      <select
                        id="edit-media-poster"
                        className="adm-select"
                        value={editing.values.poster_media_id}
                        onChange={(event) => setEditing((current) => ({ ...current, values: { ...current.values, poster_media_id: event.target.value }, error: '' }))}
                      >
                        <option value="">不使用封面图</option>
                        {imageMedia.map((item) => (
                          <option key={item.id} value={String(item.id)}>
                            {item.title || item.original_name || `#${item.id}`}（#{item.id}）
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="adm-field adm-field--full">
                    <label className="adm-check">
                      <input
                        type="checkbox"
                        checked={editing.values.visible}
                        onChange={(event) => setEditing((current) => ({ ...current, values: { ...current.values, visible: event.target.checked }, error: '' }))}
                      />
                      在媒体中心显示
                    </label>
                  </div>
                </div>
              </div>
              <div className="adm-modal__foot">
                {editing.error && <span className="adm-modal__error" role="alert">{editing.error}</span>}
                <button type="button" className="adm-btn" disabled={editing.saving} onClick={() => setEditing(null)}>取消</button>
                <button type="submit" className="adm-btn adm-btn--primary" disabled={editing.saving}>
                  {editing.saving ? '保存中…' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Settings manager                                                    */
/* ------------------------------------------------------------------ */

const SETTING_GROUPS = [
  {
    id: 'brand',
    label: '品牌与页脚',
    keys: [
      'site_name', 'site_short', 'site_tagline', 'footer_vision', 'footer_note', 'icp_note',
    ],
  },
  {
    id: 'hero',
    label: '首页首屏',
    keys: [
      'hero_eyebrow', 'hero_title_pre', 'hero_title_line1', 'hero_title_line2', 'hero_lead', 'hero_note', 'hero_interval_ms',
    ],
  },
  {
    id: 'home',
    label: '首页区块文案',
    keys: [
      'achievements_title', 'achievements_desc', 'about_title', 'about_desc', 'questions_title', 'questions_intro',
      'timeline_title', 'timeline_desc', 'timeline_note', 'video_title', 'video_desc', 'team_title', 'team_desc',
      'team_gallery_hint', 'letters_title', 'letters_desc', 'updates_title', 'updates_intro',
    ],
  },
  {
    id: 'pages',
    label: '内页与关于',
    keys: ['about_lead', 'about_body', 'research_title', 'research_intro', 'media_title', 'media_intro'],
  },
  {
    id: 'contact',
    label: '联系方式',
    keys: ['contact_email', 'contact_phone', 'contact_address', 'contact_note'],
  },
];

const SETTING_LABELS = {
  site_name: '站点名称',
  site_short: '站点简称',
  site_tagline: '站点副标题',
  footer_vision: '页脚愿景',
  footer_note: '页脚补充说明',
  icp_note: '备案 / 公安备案信息',
  hero_eyebrow: '首屏眉标',
  hero_title_pre: '标题前导语',
  hero_title_line1: '主标题第一行',
  hero_title_line2: '主标题第二行',
  hero_lead: '首屏简介',
  hero_note: '首屏配图说明',
  hero_interval_ms: '轮播间隔（毫秒）',
  achievements_title: '项目成果 · 标题',
  achievements_desc: '项目成果 · 说明',
  about_title: '项目概述 · 标题',
  about_desc: '项目概述 · 说明',
  questions_title: '核心研究问题 · 标题',
  questions_intro: '核心研究问题 · 导语',
  timeline_title: '建设历程 · 标题',
  timeline_desc: '建设历程 · 说明',
  timeline_note: '建设历程 · 备注',
  video_title: '项目视频 · 标题',
  video_desc: '项目视频 · 说明',
  team_title: '团队风采 · 标题',
  team_desc: '团队风采 · 说明',
  team_gallery_hint: '团队掠影 · 提示',
  letters_title: '手写信 · 标题',
  letters_desc: '手写信 · 说明',
  updates_title: '项目动态 · 标题',
  updates_intro: '项目动态 · 导语',
  about_lead: '关于页 · 简介',
  about_body: '关于页 · 正文',
  research_title: '研究体系页 · 标题',
  research_intro: '研究体系页 · 简介',
  media_title: '媒体中心页 · 标题',
  media_intro: '媒体中心页 · 简介',
  contact_email: '联系邮箱',
  contact_phone: '联系电话',
  contact_address: '联系地址',
  contact_note: '联系说明',
};

const LONG_SETTING_PATTERN = /(_title|_desc|_intro|_lead|_body|_note|_hint|_vision)$/;

function SettingsManager({ showToast }) {
  const [settings, setSettings] = useState(null);
  const [draft, setDraft] = useState({});
  const [tab, setTab] = useState(SETTING_GROUPS[0].id);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await api('/api/admin/settings');
      setSettings(data.settings || {});
      setDraft(data.settings || {});
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function save(event) {
    event.preventDefault();
    if (!settings) return;
    const interval = String(draft.hero_interval_ms ?? '').trim();
    if (!/^\d+$/.test(interval) || Number(interval) < 3000 || Number(interval) > 15000) {
      showToast('轮播间隔必须是 3000–15000 之间的整数（毫秒）', 'error');
      return;
    }
    setSaving(true);
    try {
      const data = await api('/api/admin/settings', jsonRequest('PUT', draft));
      setSettings(data.settings || draft);
      setDraft(data.settings || draft);
      showToast('站点设置已保存，公开页面已更新');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <>
        <div className="adm-page-head">
          <div className="adm-page-head__main">
            <p className="eyebrow">SITE SETTINGS</p>
            <h1>站点设置</h1>
            <p>修改站点名称、首页首屏文案、区块文案、内页介绍与联系方式。</p>
          </div>
        </div>
        <div className="adm-card"><div className="adm-empty">正在加载站点设置…</div></div>
      </>
    );
  }

  if (loadError) {
    return (
      <>
        <div className="adm-page-head">
          <div className="adm-page-head__main">
            <p className="eyebrow">SITE SETTINGS</p>
            <h1>站点设置</h1>
          </div>
        </div>
        <div className="adm-card">
          <div className="adm-empty">
            <p>{loadError}</p>
            <button type="button" className="adm-btn adm-btn--small" style={{ marginTop: 12 }} onClick={load}>重试</button>
          </div>
        </div>
      </>
    );
  }

  const group = SETTING_GROUPS.find((item) => item.id === tab) || SETTING_GROUPS[0];

  return (
    <>
      <div className="adm-page-head">
        <div className="adm-page-head__main">
          <p className="eyebrow">SITE SETTINGS</p>
          <h1>站点设置</h1>
          <p>修改站点名称、首页首屏文案、区块文案、内页介绍与联系方式。所有修改在保存后立即生效。</p>
        </div>
      </div>

      <div className="adm-note">
        标题、说明类字段支持换行，页面会按新的行分段显示。请保持“待核实 / 申报阶段”等真实口径，不要将专利申请写成授权专利，也不要将课题申报写成已立项。
      </div>

      <form onSubmit={save}>
        <div className="adm-settings-tabs" role="tablist" aria-label="设置分组">
          {SETTING_GROUPS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`adm-tab${tab === item.id ? ' is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >{item.label}</button>
          ))}
        </div>

        <div className="adm-card">
          <div className="adm-card__head">
            <div>
              <h2>{group.label}</h2>
              <p>共 {group.keys.length} 项设置；保存后写入服务器数据库。</p>
            </div>
          </div>
          <div className="adm-card__body">
            <div className="adm-settings-group">
              <div className="adm-form-grid">
                {group.keys.map((key) => {
                  const id = `setting-${key}`;
                  const value = draft[key] ?? '';
                  const isLong = LONG_SETTING_PATTERN.test(key);
                  return (
                    <div className={`adm-field${isLong ? ' adm-field--full' : ''}`} key={key}>
                      <label htmlFor={id}>{SETTING_LABELS[key] || key}</label>
                      {key === 'hero_interval_ms' ? (
                        <input
                          id={id}
                          className="adm-input"
                          type="number"
                          inputMode="numeric"
                          min={3000}
                          max={15000}
                          step={500}
                          value={value}
                          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                        />
                      ) : isLong ? (
                        <textarea
                          id={id}
                          className={`adm-textarea${key === 'about_body' || key === 'footer_vision' ? ' adm-textarea--tall' : ''}`}
                          rows={key === 'about_body' || key === 'footer_vision' ? 5 : 2}
                          value={value}
                          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                        />
                      ) : (
                        <input
                          id={id}
                          className="adm-input"
                          type={key.startsWith('contact_email') ? 'email' : 'text'}
                          value={value}
                          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                        />
                      )}
                      {key === 'hero_interval_ms' && <span className="adm-field__hint">3000–15000 毫秒（默认 6500，即 6.5 秒）</span>}
                      {isLong && <span className="adm-field__hint">支持换行；不要留空以免页面出现空白标题。</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="adm-savebar">
              <span className="adm-savebar__hint">保存将写入全部设置项；修改后公开页面立即读取新内容。</span>
              <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
                {saving ? '保存中…' : '保存站点设置'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
