'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

function TitleLines({ text }) {
  const lines = String(text || '').split('\n');
  return lines.map((line, i) => (
    <span key={i}>{line}{i < lines.length - 1 ? <br /> : null}</span>
  ));
}

export default function HomeHero({ slides, settings }) {
  const interval = Math.max(3000, Math.min(15000, Number(settings.hero_interval_ms) || 6500));
  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [suspended, setSuspended] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => { setReduce(mq.matches); if (mq.matches) setPaused(true); };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (index > total - 1) setIndex(0);
  }, [index, total]);

  useEffect(() => {
    if (total < 2 || paused || suspended || reduce) return undefined;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % total), interval);
    return () => clearTimeout(timer);
  }, [index, paused, suspended, reduce, total, interval]);

  const go = useCallback((next) => {
    if (!total) return;
    setIndex(((next % total) + total) % total);
  }, [total]);

  const autoPaused = paused || suspended || reduce;
  const slideLabel = useMemo(() => (total ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : ''), [index, total]);

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-slides">
          {slides.length ? slides.map((slide, i) => (
            <div className={`hero-slide${i === index ? ' is-active' : ''}`} key={slide.id}>
              <img src={slide.url} alt={slide.alt || ''} width="1920" height="1080" decoding="async" />
            </div>
          )) : <div className="hero-slide is-active" />}
        </div>
        <div className="hero-scrim" />
        <div className="hero-grid-lines" />
        <div className="hero-glow hero-glow--one" />
        <div className="hero-glow hero-glow--two" />
        <div className="hero-beam" />
      </div>
      <span className="hero-side-label" aria-hidden="true">GENERATIVE AI · YOUTH · COLLABORATIVE GOVERNANCE</span>

      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="hero-kicker__line" aria-hidden="true" />
            <span>{settings.hero_eyebrow}</span>
          </div>

          <h1 id="hero-title">
            <span className="h1-pre">{settings.hero_title_pre}</span>
            <span className="h1-main">
              <span className="h1-part"><TitleLines text={settings.hero_title_line1} /></span>
              <span className="h1-part"><TitleLines text={settings.hero_title_line2} /></span>
            </span>
          </h1>

          <p className="hero-lead">{settings.hero_lead}</p>

          <div className="hero-actions">
            <a className="btn btn--primary" href="#achievements">
              查看项目成果
              <svg className="icon-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
            <a className="btn btn--ghost" href="#questions">
              探索研究问题
              <svg className="icon-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          </div>

          <dl className="hero-meta">
            <div>
              <dt>研究议题</dt>
              <dd>青少年模式 · 多主体协同治理</dd>
            </div>
            <div>
              <dt>项目类型</dt>
              <dd>大学生科技创新研究项目</dd>
            </div>
          </dl>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="orbit">
            <div className="orbit-halo" />
            <svg className="orbit-svg" viewBox="0 0 600 600" fill="none">
              <defs>
                <radialGradient id="coreGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(300 300) rotate(90) scale(92)">
                  <stop stopColor="#2D86E8" stopOpacity=".42" />
                  <stop offset="1" stopColor="#081D38" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="ringGrad" x1="80" y1="70" x2="520" y2="540" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#56B6FF" stopOpacity=".5" />
                  <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".12" />
                  <stop offset="1" stopColor="#C9A45C" stopOpacity=".38" />
                </linearGradient>
              </defs>
              <circle cx="300" cy="300" r="282" className="orbit-ring orbit-ring--outer" />
              <circle cx="300" cy="300" r="264" className="orbit-ring orbit-ring--spin" />
              <circle cx="300" cy="300" r="224" className="orbit-ring orbit-ring--main" stroke="url(#ringGrad)" />
              <circle cx="300" cy="300" r="172" className="orbit-ring orbit-ring--spin orbit-ring--reverse" />
              <circle cx="300" cy="300" r="118" className="orbit-ring orbit-ring--inner" />
              <g className="orbit-links">
                <path d="M300 300 L300 88" />
                <path d="M300 300 L502 162" />
                <path d="M300 300 L462 460" />
                <path d="M300 300 L138 460" />
                <path d="M300 300 L98 162" />
              </g>
              <polygon className="orbit-poly" points="300,88 502,162 462,460 138,460 98,162" />
              <circle cx="300" cy="300" r="86" fill="url(#coreGlow)" />
              <g className="orbit-stars">
                <circle cx="300" cy="38" r="2" fill="#C9A45C" opacity=".8" />
                <circle cx="553" cy="266" r="1.8" fill="#56B6FF" opacity=".75" />
                <circle cx="510" cy="504" r="1.4" fill="#FFFFFF" opacity=".5" />
                <circle cx="90" cy="514" r="2" fill="#56B6FF" opacity=".5" />
                <circle cx="42" cy="250" r="1.6" fill="#C9A45C" opacity=".55" />
              </g>
            </svg>
            <div className="orbit-core">
              <span>青少年</span>
              <small>YOUTH · CORE</small>
            </div>
            <div className="orbit-node orbit-node--gov" style={{ '--x': '50%', '--y': '14.67%' }}><strong>政府</strong><span>政策引导</span></div>
            <div className="orbit-node orbit-node--platform" style={{ '--x': '83.67%', '--y': '27%' }}><strong>平台</strong><span>技术向善</span></div>
            <div className="orbit-node orbit-node--school" style={{ '--x': '77%', '--y': '76.67%' }}><strong>学校</strong><span>教育引导</span></div>
            <div className="orbit-node orbit-node--family" style={{ '--x': '23%', '--y': '76.67%' }}><strong>家庭</strong><span>陪伴守护</span></div>
            <div className="orbit-node orbit-node--society" style={{ '--x': '16.33%', '--y': '27%' }}><strong>社会</strong><span>支持协同</span></div>
            <span className="orbit-caption">多主体协同关系示意 · 非研究结论</span>
          </div>
        </div>
      </div>

      <div className="container hero-bottom">
        <a className="scroll-cue" href="#achievements">
          <span>向下浏览</span>
          <i aria-hidden="true" />
        </a>
        <p className="hero-media-note">{settings.hero_note}</p>
        {total > 0 && (
          <div
            className={`hero-carousel${paused ? ' is-paused' : ''}${suspended ? ' is-suspended' : ''}`}
            role="group"
            aria-label="首页视觉轮播控制"
            onMouseEnter={() => setSuspended(true)}
            onMouseLeave={() => setSuspended(false)}
            onFocus={() => setSuspended(true)}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSuspended(false); }}
          >
            {total > 1 && (
              <button
                className="hero-carousel__toggle"
                type="button"
                data-hero-toggle
                aria-label={reduce ? '已根据系统设置减少动效' : (autoPaused ? '播放自动轮播' : '暂停自动轮播')}
                aria-pressed={paused}
                disabled={reduce}
                onClick={() => setPaused((value) => !value)}
              >
                <svg className="icon-pause" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5 3v8M9 3v8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
                <svg className="icon-play" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5 3.2 10.4 7 5 10.8V3.2Z" fill="currentColor" /></svg>
              </button>
            )}
            {total > 1 && (
              <div className="hero-carousel__dots" role="group" aria-label="选择轮播图片">
                {slides.map((slide, i) => (
                  <button
                    key={slide.id}
                    className={`hero-dot${i === index ? ' is-active' : ''}`}
                    type="button"
                    data-hero-dot={i}
                    aria-label={`显示第 ${i + 1} 张图片`}
                    aria-current={i === index ? 'true' : undefined}
                    onClick={() => go(i)}
                  >
                    <i key={`${i}-${index}`} />
                  </button>
                ))}
              </div>
            )}
            {total > 1 && (
              <>
                <button className="hero-carousel__arrow" type="button" data-hero-prev aria-label="上一张图片" onClick={() => go(index - 1)}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M11 7H3M6 4 3 7l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button className="hero-carousel__arrow" type="button" data-hero-next aria-label="下一张图片" onClick={() => go(index + 1)}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </>
            )}
            <span className="hero-count" aria-hidden="true">{slideLabel}</span>
          </div>
        )}
      </div>
    </section>
  );
}
