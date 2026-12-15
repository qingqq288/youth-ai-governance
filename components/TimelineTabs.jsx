'use client';

import { useRef, useState } from 'react';

function PhaseArt() {
  return (
    <div className="timeline-art" aria-hidden="true">
      <span className="t-ring t-ring--a" />
      <span className="t-ring t-ring--b" />
      <span className="t-ring t-ring--c" />
      <span className="t-axis" />
      <span className="t-core" />
    </div>
  );
}

function StageVideo({ video }) {
  if (!video) return null;
  if (video.source === 'external' && video.embed_url) {
    return (
      <iframe
        className="timeline-visual__video"
        src={video.embed_url}
        title={video.title || '阶段视频'}
        allow="fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }
  return (
    <video className="timeline-visual__video" controls playsInline preload="metadata" poster={video.poster?.url} title={video.title || '阶段视频'}>
      <source src={video.url} type={video.mime || 'video/mp4'} />
    </video>
  );
}

export default function TimelineTabs({ stages, note = '' }) {
  const [active, setActive] = useState(0);
  const tabsRef = useRef([]);
  const total = stages.length;

  if (!total) {
    return <p className="empty-note">暂无建设历程节点，管理员可在后台添加。</p>;
  }

  const current = stages[Math.min(active, total - 1)];

  const select = (index, focus = false) => {
    const next = ((index % total) + total) % total;
    setActive(next);
    if (focus) tabsRef.current[next]?.focus();
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); select(active + 1, true); }
    else if (event.key === 'ArrowLeft') { event.preventDefault(); select(active - 1, true); }
    else if (event.key === 'Home') { event.preventDefault(); select(0, true); }
    else if (event.key === 'End') { event.preventDefault(); select(total - 1, true); }
  };

  return (
    <div className="timeline">
      <div className="timeline-panel" id="timeline-panel" role="tabpanel" aria-labelledby={`timeline-tab-${active}`} tabIndex={0}>
        <div className="timeline-visual" data-stage={active}>
          {current.video ? (
            <StageVideo video={current.video} />
          ) : current.image ? (
            <img className="timeline-visual__img" src={current.image.url} alt={current.image.alt || current.title} />
          ) : (
            <PhaseArt />
          )}
          <span className="timeline-visual__label">PHASE {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <span className="timeline-visual__index">{String(active + 1).padStart(2, '0')}</span>
          <span className="timeline-visual__caption">{current.image ? (current.image.alt || '项目阶段图片') : '阶段影像位 · 可在后台补充项目图片或视频'}</span>
        </div>

        <div className="timeline-copy">
          <div className="timeline-meta">
            <span>{current.phase}</span>
            <i className="meta-dot" aria-hidden="true" />
            <span>{current.time_label}</span>
          </div>
          <h3>{current.title}</h3>
          <p>{current.description}</p>
          {current.outcomes?.length > 0 && (
            <ul className="timeline-outcomes">
              {current.outcomes.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          )}
          {current.attachments?.length > 0 && (
            <div className="timeline-files">
              <span className="timeline-files__label">相关文件</span>
              {current.attachments.map((file) => (
                <a key={file.id} href={`/api/media/${file.id}?download=1`} target="_blank" rel="noreferrer">
                  {file.title || file.original_name || '附件'}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="timeline-tabs" role="tablist" aria-label="项目历程阶段" aria-orientation="horizontal" onKeyDown={onKeyDown}>
        {stages.map((stage, i) => (
          <button
            key={stage.id}
            ref={(el) => { tabsRef.current[i] = el; }}
            className={`timeline-tab${i === active ? ' is-active' : ''}`}
            id={`timeline-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls="timeline-panel"
            tabIndex={i === active ? 0 : -1}
            data-index={i}
            onClick={() => select(i)}
          >
            <span className="timeline-tab__dot" aria-hidden="true" />
            <span className="timeline-tab__no">{String(i + 1).padStart(2, '0')}</span>
            <span className="timeline-tab__name">{stage.title}</span>
          </button>
        ))}
      </div>
      {note && <p className="timeline-note">{note}</p>}
    </div>
  );
}
