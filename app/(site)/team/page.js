import Link from 'next/link';
import { getTeamPageData } from '@/lib/content';
import VideoPlayer from '@/components/VideoPlayer';

export const metadata = { title: '团队风采' };

export default function TeamPage() {
  const { settings, members, gallery, videos } = getTeamPageData();

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />TEAM / 团队风采</span>
          <h1>{settings.team_title || '研究之外，\n是持续同行的团队'}</h1>
          <p>{settings.team_desc}</p>
          <div className="page-hero__meta">
            <span>指导教师 · 项目负责人 · 核心成员</span>
            <span>调研活动 · 会议记录 · 实践影像</span>
            <span>成员信息经本人确认后发布</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />TEAM DOSSIERS</span>
            <h2>团队成员与分工</h2>
            <p>成员姓名、照片、分工与简介由项目组在后台维护；未填写的信息保留“待录入”标记，不编造个人资料。</p>
          </div>
          {members.length === 0 ? (
            <p className="data-empty">暂无团队成员信息。</p>
          ) : (
            <div className="member-grid">
              {members.map((m, i) => (
                <article className="member-card reveal" key={m.id}>
                  <div className="member-card__photo">
                    {m.photo ? (
                      <img src={m.photo.url} alt={m.photo.alt || m.name || m.role} loading="lazy" />
                    ) : null}
                    <span>{m.category || '成员档案'}</span>
                  </div>
                  <div className="member-card__body">
                    <span className="member-card__cat">DOSSIER {String(i + 1).padStart(2, '0')}</span>
                    <h3>{m.name || '姓名待录入'}</h3>
                    <span className="member-card__role">{m.role}</span>
                    <p className="member-card__bio" style={{ whiteSpace: 'pre-line' }}>{m.bio || '分工与简介待项目组补充。'}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="page-section page-section--ice">
        <div className="container">
          <div className="section-head reveal">
            <div className="section-head__title">
              <span className="eyebrow"><i aria-hidden="true" />FIELD NOTES / 调研掠影</span>
              <h2>走进真实场景，<br />记录研究过程</h2>
            </div>
            <p className="section-head__desc">{settings.team_gallery_hint}</p>
          </div>
          {gallery.length === 0 ? (
            <p className="data-empty">暂无调研图片。管理员可在后台“调研掠影”中上传、替换与排序。</p>
          ) : (
            <div className="team-gallery-wrap">
              <div className="team-gallery team-photo-grid">
                {gallery.map((g) => (
                  <figure className="team-shot reveal" key={g.id}>
                    <img src={g.image.url} alt={g.image.alt || g.caption} loading="lazy" />
                    <span className="team-shot__badge">影像记录</span>
                    <figcaption>
                      <span className="team-shot__cap">{g.caption || '调研掠影'}</span>
                      <span className="team-shot__sub">项目组调研与实践记录</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="page-section page-section--dark">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />TEAM VIDEO</span>
            <h2>团队视频</h2>
            <p>项目介绍、调研纪实、会议与实践活动影像。正式上传后在此处播放；当前没有视频时保持空状态，不展示占位播放。</p>
          </div>
          {videos.length === 0 ? (
            <p className="empty-note" style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(190,216,250,0.16)', color: 'rgba(210,228,250,0.65)' }}>
              暂无团队视频。管理员可在后台“媒体中心”上传 MP4 / WebM 视频或配置外部视频链接。
            </p>
          ) : (
            <div className="video-card-grid">
              {videos.map((v) => (
                <article className="video-card reveal" key={v.id}>
                  <VideoPlayer video={v} />
                  <h3>{v.title}</h3>
                  {v.alt && <p>{v.alt}</p>}
                  {v.category && (
                    <div className="video-entry__meta"><span className="status-chip" style={{ color: 'var(--gold-300)' }}>{v.category}</span></div>
                  )}
                </article>
              ))}
            </div>
          )}
          <div className="page-back">
            <Link className="text-link text-link--light" href="/about">了解指导教师与项目联系 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
