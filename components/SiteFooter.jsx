import Link from 'next/link';
import BrandMark from './BrandMark';

const LINKS = [
  ['/achievements', '项目成果'],
  ['/timeline', '项目历程'],
  ['/research', '研究体系'],
  ['/team', '团队风采'],
  ['/media', '媒体中心'],
  ['/about', '关于联系'],
];

function Lines({ text }) {
  return String(text || '').split('\n').map((line, index) => (
    <span key={index}>{line}{index < String(text).split('\n').length - 1 ? <br /> : null}</span>
  ));
}

export default function SiteFooter({ settings }) {
  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="footer-vision">
          <span className="eyebrow">项目愿景</span>
          <h2><Lines text={settings.footer_vision} /></h2>
          <p>{settings.footer_note}</p>
        </div>

        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand brand--footer" href="/" aria-label="返回首页">
              <BrandMark />
              <span className="brand-text">
                <span className="brand-full">生成式人工智能青少年模式</span>
                <span className="brand-sub">多主体协同治理机制研究</span>
              </span>
            </Link>
            <p>大学生科技创新研究项目数字展厅。持续记录研究过程、项目档案与团队建设，服务评委、专家、合作单位与团队自身。</p>
          </div>

          <nav className="footer-nav" aria-label="页脚导航">
            <h3>站内导航</h3>
            {LINKS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>

          <div className="footer-info">
            <h3>项目信息</h3>
            <p>{settings.site_name}</p>
            <p>联系邮箱：{settings.contact_email}</p>
            <p>联系电话：{settings.contact_phone}</p>
          </div>

          <div className="footer-admin">
            <h3>管理入口</h3>
            <p>项目组管理员可登录后台维护页面内容、项目成果与媒体资料。</p>
            <Link className="btn btn--outline-light btn--small" href="/admin">
              管理员登录
              <svg className="icon-arrow" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} 生成式人工智能青少年模式的多主体协同治理机制研究</p>
          <p>项目数字展厅 · 内容由项目组维护</p>
          <p>{settings.icp_note || 'ICP 备案信息待补充'}</p>
        </div>
      </div>
    </footer>
  );
}
