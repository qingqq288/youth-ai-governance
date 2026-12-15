import Link from 'next/link';
import { getSettings, getResearchData } from '@/lib/content';
import ResearchTabs from '@/components/ResearchTabs';

export const metadata = { title: '研究体系' };

export default function ResearchPage() {
  const settings = getSettings();
  const { sections, questions } = getResearchData(settings);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <span className="eyebrow"><i aria-hidden="true" />RESEARCH SYSTEM / 研究体系</span>
          <h1>{settings.research_title || '从真实使用出发，\n构建协同治理框架'}</h1>
          <p>{settings.research_intro}</p>
          <div className="page-hero__meta">
            <span>研究模块 {String(sections.length).padStart(2, '0')} 个</span>
            <span>理论框架 · 技术路线 · 研究方法</span>
            <span>多主体协同治理机制</span>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {sections.length === 0 ? (
            <p className="data-empty">暂无研究模块。管理员可在后台“研究体系”中添加研究背景、目标、内容、框架、路线、方法、创新点与协同治理机制。</p>
          ) : (
            <ResearchTabs sections={sections} />
          )}
        </div>
      </section>

      <section className="page-section page-section--ice" id="questions">
        <div className="container">
          <div className="section-title reveal">
            <span className="eyebrow"><i aria-hidden="true" />RESEARCH QUESTIONS</span>
            <h2>核心研究问题</h2>
            <p>围绕青少年使用行为、心理与社会影响及多主体协同治理，形成贯穿研究全程的问题链。</p>
          </div>
          {questions.length === 0 ? (
            <p className="data-empty">暂无研究问题。</p>
          ) : (
            <div className="question-list">
              {questions.map((q, i) => (
                <article className="question reveal" key={q.id}>
                  <span className="q-no">Q{i + 1}</span>
                  <div className="q-body">
                    <h3>{q.question || q.title}</h3>
                    <p>{q.description || q.text}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="page-back">
            <Link className="btn btn--primary btn--small" href="/achievements">查看项目成果 →</Link>
            <Link className="text-link" href="/timeline">回看建设历程 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}
