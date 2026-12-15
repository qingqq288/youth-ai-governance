'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

const STATUS_CLASS = {
  pending: '',
  active: 'is-active',
  done: 'is-done',
  muted: '',
};

export default function AchievementsExplorer({ achievements, categories, note }) {
  const [category, setCategory] = useState('全部');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('default');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = achievements.filter((a) => {
      if (category !== '全部' && a.category !== category) return false;
      if (!q) return true;
      const haystack = [a.title, a.summary, a.description, a.category, a.status_label, a.date_label]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    if (sort === 'newest') list = [...list].sort((a, b) => b.id - a.id);
    if (sort === 'oldest') list = [...list].sort((a, b) => a.id - b.id);
    return list;
  }, [achievements, category, query, sort]);

  const allCategories = ['全部', ...categories];

  return (
    <>
      <div className="ach-summary-strip reveal">
        <span><strong>共收录 {achievements.length} 条成果记录</strong></span>
        <span>覆盖 {categories.length} 个类别</span>
        <span>成果标题、时间、状态与附件均由项目组在后台维护</span>
        <span>{note}</span>
      </div>

      <div className="ach-toolbar reveal">
        <div className="ach-filters" role="group" aria-label="按成果类别筛选">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-btn${category === cat ? ' is-active' : ''}`}
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="ach-tools">
          <input
            className="ach-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题、简介或状态…"
            aria-label="搜索成果"
          />
          <select
            className="ach-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="成果排序方式"
          >
            <option value="default">默认顺序</option>
            <option value="newest">最新发布在前</option>
            <option value="oldest">最早发布在前</option>
          </select>
        </div>
      </div>

      <p className="media-toolbar__count" aria-live="polite" style={{ margin: '0 0 14px' }}>
        当前显示 {filtered.length} / {achievements.length} 条
      </p>

      {filtered.length === 0 ? (
        <div className="data-empty">
          <p>没有符合条件的成果记录。</p>
          <button
            type="button"
            className="filter-btn"
            style={{ marginTop: 12 }}
            onClick={() => { setCategory('全部'); setQuery(''); setSort('default'); }}
          >
            清除筛选条件
          </button>
        </div>
      ) : (
        <div className="ach-grid">
          {filtered.map((a) => (
            <article className="ach-card reveal is-visible" key={a.id}>
              <div className="ach-card__cover">
                {a.cover ? (
                  <img src={a.cover.url} alt={a.cover.alt || a.title} loading="lazy" />
                ) : null}
                <span className="ach-card__cat">{a.category || '其他'}</span>
              </div>
              <div className="ach-card__body">
                <h3><Link href={`/achievements/${a.id}`}>{a.title}</Link></h3>
                {a.summary && <p className="ach-card__summary">{a.summary}</p>}
                <div className="ach-card__meta">
                  <span className={`status-chip ${STATUS_CLASS[a.status_type] || ''}`}>{a.status_label || '状态待核实'}</span>
                  {a.featured ? <span className="status-chip">核心成果</span> : null}
                </div>
                <div className="ach-card__foot">
                  <span>{a.date_label || '时间待核实'}</span>
                  <Link href={`/achievements/${a.id}`}>查看详情 →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
