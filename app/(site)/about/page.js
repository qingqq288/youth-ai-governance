import Link from 'next/link';
import { getSettings, getTeamPageData } from '@/lib/content';

export const metadata = { title: '关于联系' };

export default function AboutPage() {
  const settings = getSettings();
  const { members } = getTeamPageData();
  const advisors = members.filter((m) => /指导/.test(`${m.role} ${m.category}`));
  const shown = advisors.length > 0 ? advisors : members.slice(0, 2);

  const bodyParagraphs = String(settings.about_body || '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />ABOUT / 关于项目</span>
          <h1>{settings.about_title || '关于本项目'}</h1>
          <p>{settings.about_desc}</p>
          <div className="page-hero__meta">
            <span>大学生科技创新研究项目</span>
            <span>{settings.site_name}</span>
            <span>项目介绍 · 指导教师 · 联系方式</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="about-split">
            <div className="about-split__text reveal">
              <span className="eyebrow" style={{ display: 'inline-block', marginBottom: 16 }}><i aria-hidden="true" />PROJECT PROFILE / 项目简介</span>
              {settings.about_lead && <p className="about-lead">{settings.about_lead}</p>}
              {bodyParagraphs.map((p, i) => <p key={i}>{p}</p>)}
              {bodyParagraphs.length === 0 && !settings.about_lead && <p>项目简介待项目组补充。</p>}
              <div className="page-back">
                <Link className="text-link" href="/research">了解研究体系 →</Link>
                <Link className="text-link" href="/team">查看团队风采 →</Link>
              </div>
            </div>

            <aside className="contact-card reveal">
              <span className="eyebrow" style={{ display: 'inline-block', marginBottom: 10 }}><i aria-hidden="true" />CONTACT / 联系方式</span>
              <h3>联系与合作</h3>
              <dl className="contact-list">
                <div>
                  <dt>电子邮箱</dt>
                  <dd>{settings.contact_email ? <a href={`mailto:${settings.contact_email}`} style={{ color: 'var(--blue-600)' }}>{settings.contact_email}</a> : '待项目组填写'}</dd>
                </div>
                <div>
                  <dt>联系电话</dt>
                  <dd>{settings.contact_phone ? <a href={`tel:${String(settings.contact_phone).replace(/\s+/g, '')}`} style={{ color: 'var(--blue-600)' }}>{settings.contact_phone}</a> : '待项目组填写'}</dd>
                </div>
                <div>
                  <dt>联系地址</dt>
                  <dd>{settings.contact_address || '待项目组填写'}</dd>
                </div>
              </dl>
              <p className="contact-card__note">{settings.contact_note || '联系方式由管理员在后台维护。'}</p>
            </aside>
          </div>
        </div>
      </section>

      <section className="page-section page-section--ice">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />ADVISORS & TEAM / 指导教师与团队</span>
            <h2>指导教师与团队</h2>
            <p>指导教师与团队成员信息经本人确认后由项目组发布；未填写姓名、照片与简介的档案显示“待录入”占位，不编造个人资料。</p>
          </div>
          {shown.length === 0 ? (
            <p className="data-empty">暂无指导教师与团队信息。</p>
          ) : (
            <div className="about-advisors">
              {shown.map((m) => (
                <article className="mini-profile reveal" key={m.id}>
                  <div className="mini-profile__avatar" aria-hidden="true">
                    {m.photo ? <img src={m.photo.url} alt="" /> : (m.name ? m.name.slice(0, 1) : '研')}
                  </div>
                  <div>
                    <strong>{m.name || '姓名待录入'}</strong>
                    <span>{m.role}</span>
                    <p>{m.bio || '个人简介待项目组补充。'}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="page-back">
            <Link className="btn btn--primary btn--small" href="/team">查看完整团队 →</Link>
            <Link className="btn btn--ghost btn--small" href="/achievements">查看项目成果 →</Link>
          </div>
        </div>
      </section>

      <section className="page-section page-section--dark">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />OUR VISION</span>
            <h2>{settings.footer_vision || '让技术发展，与青少年成长同频。'}</h2>
            <p>{settings.footer_note}</p>
          </div>
          <div className="page-back" style={{ marginTop: 8 }}>
            <Link className="text-link text-link--light" href="/">返回首页 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
