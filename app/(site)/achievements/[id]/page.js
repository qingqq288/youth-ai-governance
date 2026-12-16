import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAchievementById, getAchievementsData } from '@/lib/content';

const STATUS_CLASS = { pending: '', active: 'is-active', done: 'is-done', muted: '' };
const VERIFY_LABEL = { unverified: '待核实', partial: '部分核实', verified: '已核实' };

// 仅静态导出时生效：枚举全部成果详情页，供 next export 预渲染
export async function generateStaticParams() {
  if (process.env.STATIC_EXPORT !== '1') return [];
  return getAchievementsData().achievements.map((item) => ({ id: String(item.id) }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = getAchievementById(id);
  return { title: item ? item.title : '成果详情' };
}

export default async function AchievementDetailPage({ params }) {
  const { id } = await params;
  const item = getAchievementById(id);
  if (!item) notFound();

  const paragraphs = String(item.description || '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />{item.category || '成果'} / ACHIEVEMENT</span>
          <h1>{item.title}</h1>
          <p>{item.summary}</p>
          <div className="page-hero__meta">
            <span>{item.status_label || '状态待核实'}</span>
            <span>{item.date_label || '时间待核实'}</span>
            <span>核实状态：{VERIFY_LABEL[item.verification_status] || '待核实'}</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="ach-detail-grid">
            <div className="ach-detail__main">
              <div className="ach-detail__cover">
                {item.cover ? (
                  <img src={item.cover.url} alt={item.cover.alt || item.title} />
                ) : (
                  <div className="ach-detail__placeholder">{item.category || '项目成果'}</div>
                )}
              </div>
              <div className="ach-detail__body">
                {item.summary && <p className="ach-detail__summary">{item.summary}</p>}
                {paragraphs.length > 0 ? (
                  <div className="ach-detail__text">
                    {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                ) : (
                  <p className="empty-note" style={{ marginBottom: 16 }}>详细介绍待项目组补充。</p>
                )}
                {item.attachments.length > 0 && (
                  <div style={{ marginTop: 22 }}>
                    <h3 className="eyebrow" style={{ marginBottom: 10 }}><i aria-hidden="true" />相关附件</h3>
                    <div className="attachment-list">
                      {item.attachments.map((file) => (
                        <a key={file.id} href={`/api/media/${file.id}?download=1`} target="_blank" rel="noreferrer">
                          <span>{file.title || file.original_name || '附件'}</span>
                          <span aria-hidden="true">下载 ↓</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="ach-detail__side">
              <h3>成果信息 / METADATA</h3>
              <dl className="meta-list">
                <div><dt>成果类别</dt><dd>{item.category || '其他'}</dd></div>
                <div><dt>时间</dt><dd>{item.date_label || '时间待核实'}</dd></div>
                <div><dt>当前状态</dt><dd><span className={`status-chip ${STATUS_CLASS[item.status_type] || ''}`}>{item.status_label || '待核实'}</span></dd></div>
                <div><dt>核实情况</dt><dd>{VERIFY_LABEL[item.verification_status] || '待核实'}</dd></div>
                <div><dt>展示顺序</dt><dd>{item.featured ? '核心成果优先' : '常规顺序'}</dd></div>
              </dl>
              <p className="contact-card__note" style={{ marginBottom: 16 }}>
                成果状态与口径由项目组在后台维护。专利相关成果不等同于授权专利，课题申报不等同于已立项；最终以正式证明文件为准。
              </p>
              <Link className="text-link" href="/achievements">← 返回成果列表</Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
