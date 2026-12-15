'use client';

import { useRef, useState } from 'react';
import { RESEARCH_KINDS } from '@/lib/entities';

const KIND_MAP = new Map(RESEARCH_KINDS);

function Paragraphs({ text }) {
  const blocks = String(text || '').split(/\n+/).map((line) => line.trim()).filter(Boolean);
  return blocks.map((line, index) => <p key={index}>{line}</p>);
}

function normalizeItems(items) {
  return (items || []).map((item) => {
    if (Array.isArray(item)) return { label: item[0] || '', text: item[1] || '' };
    if (item && typeof item === 'object') return { label: item.label || item.title || '', text: item.text || item.desc || '' };
    const [label, ...rest] = String(item).split('｜');
    return { label: label.trim(), text: rest.join('｜').trim() };
  }).filter((item) => item.label || item.text);
}

export default function ResearchTabs({ sections }) {
  const [active, setActive] = useState(0);
  const tabsRef = useRef([]);
  const total = sections.length;

  if (!total) {
    return <p className="empty-note">暂无研究体系内容，管理员可在后台添加。</p>;
  }

  const current = sections[Math.min(active, total - 1)];
  const label = KIND_MAP.get(current.kind) || current.kind || '研究板块';
  const items = normalizeItems(current.items);

  const select = (index, focus = false) => {
    const next = ((index % total) + total) % total;
    setActive(next);
    if (focus) tabsRef.current[next]?.focus();
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') { event.preventDefault(); select(active + 1, true); }
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') { event.preventDefault(); select(active - 1, true); }
    else if (event.key === 'Home') { event.preventDefault(); select(0, true); }
    else if (event.key === 'End') { event.preventDefault(); select(total - 1, true); }
  };

  return (
    <div className="research-explorer">
      <div className="research-rail" role="tablist" aria-label="研究体系板块" aria-orientation="vertical" onKeyDown={onKeyDown}>
        {sections.map((section, index) => {
          const tabLabel = KIND_MAP.get(section.kind) || section.kind;
          return (
            <button
              key={section.id}
              ref={(el) => { tabsRef.current[index] = el; }}
              className={`research-tab${index === active ? ' is-active' : ''}`}
              id={`research-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls="research-panel"
              tabIndex={index === active ? 0 : -1}
              onClick={() => select(index)}
            >
              <span className="research-tab__no">{String(index + 1).padStart(2, '0')}</span>
              <span className="research-tab__body">
                <strong>{tabLabel}</strong>
                <small>{section.title}</small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="research-panel" id="research-panel" role="tabpanel" aria-labelledby={`research-tab-${active}`} tabIndex={0}>
        <div className="research-panel__head">
          <span className="eyebrow"><i aria-hidden="true" />MODULE {String(active + 1).padStart(2, '0')} / {label}</span>
          <h2>{current.title}</h2>
          {current.summary && <p className="research-panel__summary">{current.summary}</p>}
        </div>

        {current.kind === 'mechanism' && items.length > 0 && (
          <div className="actor-map" aria-label="多主体协同治理关系示意">
            <div className="actor-map__core"><strong>青少年</strong><span>健康成长 · 核心</span></div>
            <div className="actor-map__actors">
              {items.slice(0, 8).map((item, i) => (
                <div className="actor-chip" key={i}>
                  <strong>{item.label}</strong>
                  {item.text && <span>{item.text}</span>}
                </div>
              ))}
            </div>
            <span className="actor-map__note">多主体协同关系示意 · 非研究结论</span>
          </div>
        )}

        {current.kind === 'roadmap' && items.length > 0 && (
          <ol className="roadmap-flow">
            {items.map((item, i) => (
              <li key={i}>
                <span className="roadmap-flow__no">{String(i + 1).padStart(2, '0')}</span>
                <div><strong>{item.label}</strong>{item.text && <p>{item.text}</p>}</div>
              </li>
            ))}
          </ol>
        )}

        <div className="research-prose">
          <Paragraphs text={current.body} />
        </div>

        {current.kind !== 'mechanism' && current.kind !== 'roadmap' && items.length > 0 && (
          <div className={`research-items${current.kind === 'framework' || current.kind === 'innovations' ? ' research-items--cards' : ''}`}>
            {items.map((item, i) => (
              <div className="research-item" key={i}>
                <strong>{item.label}</strong>
                {item.text && <p>{item.text}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
