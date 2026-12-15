import Link from 'next/link';
import { getAchievementsData } from '@/lib/content';
import AchievementsExplorer from '@/components/AchievementsExplorer';

export const metadata = { title: '项目成果' };

export default function AchievementsPage() {
  const { settings, achievements, categories } = getAchievementsData();
  const note = '专利相关成果不等同于授权专利；课题申报不等同于已立项。所有状态与核实结论以项目组最终确认及正式证明材料为准。';

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />PROJECT ACHIEVEMENTS / 项目成果</span>
          <h1>{settings.achievements_title || '以真实、可核验的成果\n支撑持续研究'}</h1>
          <p>{settings.achievements_desc}</p>
          <div className="page-hero__meta">
            <span>专利 · 论文 · 课题 · 调研报告 · 技术成果 · 竞赛 · 其他</span>
            <span>支持分类筛选、搜索、排序与详情查看</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />ACHIEVEMENT ARCHIVE</span>
            <h2>成果档案</h2>
            <p>按类别浏览项目阶段成果。每项成果可展开查看简介、状态、封面与相关附件；管理员可在后台新增、编辑、排序与更换封面。</p>
          </div>

          {achievements.length === 0 ? (
            <p className="data-empty">暂无成果记录。项目组可在后台“项目成果”中添加。</p>
          ) : (
            <AchievementsExplorer achievements={achievements} categories={categories} note={note} />
          )}

          <p className="stat-footnote" style={{ color: 'var(--text-400)', borderLeftColor: 'var(--gold-600)', marginTop: 28 }}>
            {note}
          </p>

          <div className="page-back">
            <Link className="btn btn--primary btn--small" href="/research">了解研究体系 →</Link>
            <Link className="text-link" href="/media">查看媒体资料 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
