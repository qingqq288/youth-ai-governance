import Link from 'next/link';
import { getHomeData, getTimelineData } from '@/lib/content';
import HomeHero from '@/components/HomeHero';
import TimelineTabs from '@/components/TimelineTabs';
import VideoPlayer from '@/components/VideoPlayer';

export const metadata = { title: '首页' };

const ARROW = (
  <svg className="icon-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Lines({ text }) {
  const lines = String(text || '').split('\n');
  return lines.map((line, i) => <span key={i}>{line}{i < lines.length - 1 ? <br /> : null}</span>);
}

function firstParagraph(text, max = 150) {
  const plain = String(text || '').replace(/\s+/g, ' ').trim();
  return plain.length > max ? `${plain.slice(0, max)}…` : plain;
}

const STATUS_CLASS = { pending: '', active: 'is-active', done: 'is-done', muted: 'is-muted' };

export default function HomePage() {
  const data = getHomeData();
  const timelineStages = getTimelineData();
  const { settings, heroSlides, stats, questions, team, teamGallery, achievements, videos, updates, letters, sections } = data;

  const renderSection = (key, number) => {
    const no = String(number).padStart(2, '0');
    if (key === 'achievements') {
      const archive = achievements.slice(0, 3);
      return (
        <section className="section achievements" id="achievements" aria-labelledby="achievements-title" key={key}>
          <div className="container">
            <div className="section-head reveal">
              <div className="section-head__title">
                <span className="eyebrow"><i aria-hidden="true" />{no} / 项目成果</span>
                <h2 id="achievements-title"><Lines text={settings.achievements_title} /></h2>
              </div>
              <p className="section-head__desc">{settings.achievements_desc}</p>
            </div>

            <div className="stat-board reveal">
              <div className="stat-board__intro">
                <span className="stat-board__kicker">成果数据</span>
                <p className="stat-board__title">初始资料<br />状态核实中</p>
                <span className="stat-board__rule" aria-hidden="true" />
                <p className="stat-board__hint">DATA / PENDING VERIFICATION<br />各项数据与状态均可在后台维护</p>
              </div>
              <div className="stat-grid">
                {stats.map((stat) => (
                  <article className="stat" key={stat.id}>
                    <div className="stat__value">
                      <span className="stat__num" data-pad={stat.value < 10 ? 2 : 1}>{String(stat.value).padStart(stat.value < 10 ? 2 : 1, '0')}</span>
                      <span className="stat__unit">{stat.unit}</span>
                    </div>
                    <div className="stat__label">{stat.label}</div>
                    <span className={`status-chip ${STATUS_CLASS[stat.status_type] || ''}`}>{stat.status_label}</span>
                    <p className="stat__note">{stat.note}</p>
                  </article>
                ))}
              </div>
            </div>

            {archive.length > 0 && (
              <div className="home-ach-grid">
                {archive.map((item) => (
                  <Link className="home-ach reveal" href={`/achievements/${item.id}`} key={item.id}>
                    <span className="home-ach__cat">{item.category}</span>
                    <h3>{item.title}</h3>
                    <p>{firstParagraph(item.summary || item.description, 88)}</p>
                    <span className="home-ach__foot">
                      <span className={`status-chip ${STATUS_CLASS[item.status_type] || ''}`}>{item.status_label}</span>
                      <span className="home-ach__more">查看详情 {ARROW}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <p className="stat-footnote reveal">
              数据口径：以上为项目组提供的初始资料，正在核实。专利相关成果不等同于授权专利；课题申报不表述为已立项。最终展示以核实结果为准。
            </p>
          </div>
        </section>
      );
    }

    if (key === 'about') {
      return (
        <section className="section about" id="about" aria-labelledby="about-title" key={key}>
          <div className="container">
            <div className="section-head reveal">
              <div className="section-head__title">
                <span className="eyebrow"><i aria-hidden="true" />{no} / 项目概述</span>
                <h2 id="about-title"><Lines text={settings.about_title} /></h2>
              </div>
              <p className="section-head__desc">{settings.about_desc}</p>
            </div>
            <div className="about-grid">
              <div className="about-copy reveal">
                <p className="about-lead">{settings.about_lead}</p>
                <p>{settings.about_body}</p>
                <Link className="text-link" href="/research">了解研究体系 {ARROW}</Link>
              </div>
              <div className="pillars reveal" style={{ '--delay': '120ms' }}>
                {questions.slice(0, 3).map((q, i) => (
                  <article className="pillar" key={q.id}>
                    <span className="pillar__no">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>{['使用行为', '影响机制', '协同治理'][i] || `研究议题 ${i + 1}`}</h3>
                      <p>{firstParagraph(q.description || q.question, 80)}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (key === 'questions') {
      return (
        <section className="section questions" id="questions" aria-labelledby="questions-title" key={key}>
          <div className="container">
            <div className="questions-layout">
              <div className="questions-intro reveal">
                <span className="eyebrow"><i aria-hidden="true" />{no} / 核心研究问题</span>
                <h2 id="questions-title"><Lines text={settings.questions_title} /></h2>
                <p>{settings.questions_intro}</p>
              </div>
              <div>
                <ol className="question-list">
                  {questions.map((q, i) => (
                    <li className="question reveal" key={q.id} style={{ '--delay': `${i * 90}ms` }}>
                      <span className="q-no">Q{i + 1}</span>
                      <div className="q-body">
                        <h3>{q.question}</h3>
                        {q.description && <p>{q.description}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="section-footnote reveal"><span aria-hidden="true">*</span> 研究问题根据公开资料与研究进展持续更新，最终以项目组确认的研究方案与公开说明为准。</p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (key === 'timeline') {
      return (
        <section className="section timeline-section" id="timeline" aria-labelledby="timeline-title" key={key}>
          <div className="container">
            <div className="section-head reveal">
              <div className="section-head__title">
                <span className="eyebrow eyebrow--light"><i aria-hidden="true" />{no} / 建设历程</span>
                <h2 id="timeline-title"><Lines text={settings.timeline_title} /></h2>
              </div>
              <p className="section-head__desc section-head__desc--light">{settings.timeline_desc}</p>
            </div>
            <div className="reveal">
              <TimelineTabs stages={timelineStages} note={settings.timeline_note} />
            </div>
          </div>
        </section>
      );
    }

    if (key === 'video') {
      const video = videos[0];
      return (
        <section className="section video-section" id="video" aria-labelledby="video-title" key={key}>
          <div className="container">
            <div className="section-head reveal">
              <div className="section-head__title">
                <span className="eyebrow eyebrow--light"><i aria-hidden="true" />{no} / 项目视频</span>
                <h2 id="video-title"><Lines text={settings.video_title} /></h2>
              </div>
              <p className="section-head__desc section-head__desc--light">{settings.video_desc}</p>
            </div>
            <div className="video-layout">
              {video ? (
                <div className="video-frame video-frame--live reveal">
                  <VideoPlayer video={video} />
                  <span className="video-frame__kicker" aria-hidden="true"><i />VIDEO / 项目影像</span>
                  <span className="video-frame__corner video-frame__corner--tl" aria-hidden="true" />
                  <span className="video-frame__corner video-frame__corner--tr" aria-hidden="true" />
                  <span className="video-frame__corner video-frame__corner--bl" aria-hidden="true" />
                  <span className="video-frame__corner video-frame__corner--br" aria-hidden="true" />
                </div>
              ) : (
                <div className="video-frame reveal">
                  <span className="video-frame__grid" aria-hidden="true" />
                  <span className="video-frame__glow" aria-hidden="true" />
                  <span className="video-frame__kicker" aria-hidden="true"><i />VIDEO RESERVED / 影像预留</span>
                  <div className="video-frame__center">
                    <span className="video-frame__icon" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M8 5.2 16.4 11 8 16.8V5.2Z" fill="currentColor" /></svg>
                    </span>
                    <p className="video-frame__title">项目视频预留位</p>
                    <p className="video-frame__sub">视频待上传 · 当前暂无可播放内容</p>
                  </div>
                  <span className="video-frame__corner video-frame__corner--tl" aria-hidden="true" />
                  <span className="video-frame__corner video-frame__corner--tr" aria-hidden="true" />
                  <span className="video-frame__corner video-frame__corner--bl" aria-hidden="true" />
                  <span className="video-frame__corner video-frame__corner--br" aria-hidden="true" />
                  <span className="video-frame__foot" aria-hidden="true">16:9 · HTML5 PLAYER READY</span>
                </div>
              )}

              <aside className="video-aside reveal" style={{ '--delay': '120ms' }}>
                <div className="video-aside__head">
                  <span className="video-aside__label">{video ? 'VIDEO ARCHIVE / 影像档案' : 'UPCOMING / 影像档案'}</span>
                  <span className="status-chip">{video ? '可播放' : '视频待上传'}</span>
                </div>
                <h3>影像档案，<br />记录真实研究过程</h3>
                <p>这里呈现项目介绍、调研纪实、会议与实践活动视频。管理员在后台设置封面、分类与排序，并支持在页面内播放。</p>
                {videos.length > 0 ? (
                  <ul className="video-aside__list">
                    {videos.slice(0, 4).map((item, i) => (
                      <li key={item.id}><span>{String(i + 1).padStart(2, '0')}</span><Link href={`/media#video-${item.id}`}>{item.title}</Link></li>
                    ))}
                  </ul>
                ) : (
                  <ul className="video-aside__list">
                    <li><span>01</span>项目介绍 / 研究方案</li>
                    <li><span>02</span>调研纪实 / 会议记录</li>
                    <li><span>03</span>团队活动 / 实践影像</li>
                  </ul>
                )}
                <p className="video-aside__note">* 视频内容与封面由项目组核实后上传；当前页面不展示虚假视频或占位播放。</p>
              </aside>
            </div>
          </div>
        </section>
      );
    }

    if (key === 'team') {
      const variants = ['ink', 'blue', 'ice', 'gold'];
      return (
        <section className="section team" id="team" aria-labelledby="team-title" key={key}>
          <div className="container">
            <div className="section-head reveal">
              <div className="section-head__title">
                <span className="eyebrow"><i aria-hidden="true" />{no} / 团队风采</span>
                <h2 id="team-title"><Lines text={settings.team_title} /></h2>
              </div>
              <p className="section-head__desc">{settings.team_desc}</p>
            </div>

            <div className="team-layout">
              <div className="team-grid">
                {team.map((member, i) => {
                  const variant = variants[i % variants.length];
                  const dark = variant === 'ink' || variant === 'blue';
                  const alt = member.photo?.alt || (member.name ? `${member.name}照片` : `${member.role}照片`);
                  return (
                    <article className={`dossier dossier--${variant} reveal`} key={member.id} style={{ '--delay': `${(i % 4) * 70}ms` }}>
                      <div className="dossier__pattern" aria-hidden="true" />
                      {member.photo && <img className="dossier__photo" src={member.photo.url} alt={alt} loading="lazy" />}
                      <div className="dossier__top">
                        <span className="dossier__index">{String(i + 1).padStart(2, '0')}</span>
                        <span className={`status-chip ${dark ? 'status-chip--dark' : 'status-chip--light'}`}>{member.photo ? '照片已录入' : '照片位'}</span>
                      </div>
                      <div className="dossier__bottom">
                        <h3>{member.name || member.role}</h3>
                        <p>{member.name ? [member.role, firstParagraph(member.bio || '', 44)].filter(Boolean).join(' · ') : '姓名、照片与简介待录入'}</p>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="team-note reveal" style={{ '--delay': '120ms' }}>
                <span className="team-note__label">TEAM DOSSIER / 团队档案</span>
                <h3>让每一份投入<br />被看见</h3>
                <p>这里集中呈现团队成员、分工与调研实践记录。所有成员信息与照片均由项目组确认真实性后，通过后台录入与更换。</p>
                <ul className="team-note__list">
                  <li>成员介绍与分工</li>
                  <li>调研活动与会议记录</li>
                  <li>实践活动与团队视频</li>
                </ul>
                <Link className="team-note__foot" href="/team">查看团队风采 →</Link>
              </aside>
            </div>

            {teamGallery.length > 0 && (
              <div className="team-gallery-wrap">
                <div className="team-gallery-head reveal">
                  <span className="team-gallery__label">FIELD NOTES / 调研掠影</span>
                  <span className="team-gallery__hint">{settings.team_gallery_hint}</span>
                </div>
                <div className="team-gallery">
                  {teamGallery.slice(0, 3).map((item, i) => (
                    <figure className="team-shot reveal" key={item.id} style={{ '--delay': `${i * 90}ms` }}>
                      <img src={item.image.url} alt={item.image.alt || item.caption || '团队掠影'} width="1600" height="900" loading="lazy" />
                      <span className="team-shot__badge">影像记录</span>
                      <figcaption>
                        <span className="team-shot__cap">{item.caption || '团队掠影'}</span>
                        <span className="team-shot__sub">资料由项目组核实与维护</span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      );
    }

    if (key === 'letters') {
      const [feature, ...others] = letters;
      if (!feature) return null;
      return (
        <section className="section letters" id="letters" aria-labelledby="letters-title" key={key}>
          <div className="container">
            <div className="section-head reveal">
              <div className="section-head__title">
                <span className="eyebrow eyebrow--warm"><i aria-hidden="true" />{no} / 手写信</span>
                <h2 id="letters-title"><Lines text={settings.letters_title} /></h2>
              </div>
              <p className="section-head__desc">{settings.letters_desc}</p>
            </div>

            <div className="letters-layout">
              <figure className="letter-feature reveal">
                <div className="letter-paper">
                  <div className="letter-paper__head">
                    <span className="letter-paper__kicker">LETTER / 01</span>
                    <span className="letter-paper__status">{feature.scan ? '扫描件' : '扫描件预留位'}</span>
                  </div>
                  <div className="letter-paper__center">
                    {feature.scan ? (
                      <img className="letter-paper__scan" src={feature.scan.url} alt={feature.scan.alt || feature.title} />
                    ) : (
                      <>
                        <span className="letter-paper__quote" aria-hidden="true">“</span>
                        <p className="letter-paper__placeholder">{feature.title}<br /><span>扫描件与文字转录待项目组提供</span></p>
                      </>
                    )}
                  </div>
                  <div className="letter-paper__foot">
                    <span>写信人：{feature.writer_name || '待提供'}</span>
                    <span>日期：{feature.written_date_label || '待提供'}</span>
                  </div>
                  <span className="letter-paper__seal" aria-hidden="true">{feature.scan ? <>已<br />存</> : <>待<br />补</>}</span>
                  <span className="letter-paper__fold" aria-hidden="true" />
                </div>
                <figcaption className="letter-feature__caption">
                  <span>FEATURED LETTER</span>
                  <p>{feature.body ? firstParagraph(feature.body, 100) : '手写信原件扫描与文字转录，在确认写信人授权后展示。'}</p>
                </figcaption>
              </figure>

              <div className="letters-side">
                {others.slice(0, 2).map((letter, i) => (
                  <article className={`letter-mini reveal${i === 1 ? ' letter-mini--blue' : ''}`} key={letter.id} style={{ '--delay': `${(i + 1) * 60}ms` }}>
                    <div className="letter-mini__head">
                      <span className="letter-mini__no">{String(i + 2).padStart(2, '0')}</span>
                      <span className="letter-mini__status">{letter.scan ? '扫描件' : '扫描件预留位'}</span>
                    </div>
                    <h3>{letter.title}</h3>
                    <p>{letter.body ? firstParagraph(letter.body, 80) : '写信人、标题、信件内容与署名待项目组提供。'}</p>
                    <span className="letter-mini__foot">LETTER {String(i + 2).padStart(2, '0')} / {letter.scan ? '已上传' : '待上传'}</span>
                  </article>
                ))}
                <p className="letters-side__note reveal">* 手写信扫描件需经写信人确认公开授权后上传；涉及未成年人个人信息的内容将进行脱敏处理。</p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (key === 'updates') {
      return (
        <section className="section updates" id="updates" aria-labelledby="updates-title" key={key}>
          <div className="container">
            <div className="updates-layout">
              <div className="updates-intro reveal">
                <span className="eyebrow"><i aria-hidden="true" />{no} / 项目动态</span>
                <h2 id="updates-title"><Lines text={settings.updates_title} /></h2>
                <p>{settings.updates_intro}</p>
              </div>
              <div className="updates-body">
                <div className="update-list">
                  {updates.map((item, i) => (
                    <article className="update reveal" key={item.id} style={{ '--delay': `${i * 80}ms` }}>
                      <div className="update__meta">
                        <span className="update__cat">{item.category || '项目动态'}</span>
                        <span className="update__time">{item.date_label || '时间待核实'}</span>
                      </div>
                      <div className="update__body">
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <p className="updates-note reveal">项目动态由项目组管理员在后台发布与维护，记录研究过程与阶段进展。</p>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <>
      <HomeHero slides={heroSlides} settings={settings} />
      {sections.map((section, index) => renderSection(section.key, index + 1))}
    </>
  );
}
