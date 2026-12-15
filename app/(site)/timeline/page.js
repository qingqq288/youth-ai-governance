import Link from 'next/link';
import { getSettings, getTimelineData } from '@/lib/content';
import VideoPlayer from '@/components/VideoPlayer';

export const metadata = { title: '项目历程' };

export default function TimelinePage() {
  const settings = getSettings();
  const stages = getTimelineData();

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />PROJECT TIMELINE / 项目历程</span>
          <h1>从已有积累出发，<br />把研究一步步做实</h1>
          <p>{settings.timeline_desc}</p>
          <div className="page-hero__meta">
            <span>阶段节点 {String(stages.length).padStart(2, '0')} 个</span>
            <span>时间与成果以项目组核实为准</span>
            <span>图片 · 视频 · 相关文件持续补充</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {stages.length === 0 ? (
            <p className="data-empty">暂无历程节点。项目组管理员可在后台“项目历程”中添加阶段、时间、成果、图片、视频与相关文件。</p>
          ) : (
            <div className="timeline-page">
              {stages.map((stage, i) => (
                <article className="tl-node reveal" key={stage.id}>
                  <div className="tl-node__visual">
                    {stage.video ? (
                      <VideoPlayer video={stage.video} />
                    ) : stage.image ? (
                      <img src={stage.image.url} alt={stage.image.alt || stage.title} loading="lazy" />
                    ) : (
                      <div className="tl-node__art" aria-hidden="true">
                        <div className="tl-node__art-ring"><span>{String(i + 1).padStart(2, '0')}</span></div>
                      </div>
                    )}
                    <span className="tl-node__visual-label">PHASE {String(i + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}</span>
                  </div>
                  <div className="tl-node__body">
                    <div className="tl-node__meta">
                      <span>{stage.phase}</span>
                      <i aria-hidden="true" />
                      <span>{stage.time_label}</span>
                    </div>
                    <h2>{stage.title}</h2>
                    {stage.description && <p>{stage.description}</p>}
                    {stage.outcomes?.length > 0 && (
                      <ul className="tl-outcomes">
                        {stage.outcomes.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    )}
                    {stage.attachments?.length > 0 && (
                      <div className="tl-node__files">
                        {stage.attachments.map((file) => (
                          <a key={file.id} href={`/api/media/${file.id}?download=1`} target="_blank" rel="noreferrer">
                            {file.title || file.original_name || '相关文件'}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="stat-footnote" style={{ color: 'var(--text-400)', borderLeftColor: 'var(--gold-600)', marginTop: 28 }}>
            {settings.timeline_note}
          </p>
          <div className="page-back">
            <Link className="btn btn--outline-light btn--small" href="/achievements" style={{ color: 'var(--ink-900)', borderColor: 'var(--line-strong)' }}>
              查看项目成果 →
            </Link>
            <Link className="text-link" href="/research">了解研究体系 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
