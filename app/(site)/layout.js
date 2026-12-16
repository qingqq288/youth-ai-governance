import { connection } from 'next/server';
import { getSettings } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import Reveal from '@/components/Reveal';

// 服务端模式（next start）：每次请求实时读取 SQLite，后台修改立即生效；
// 静态导出模式（STATIC_EXPORT=1）：跳过 connection()，让 next export 预渲染为静态 HTML。
// 注：Next 要求路由段配置为字面量，不能用条件表达式导出 dynamic，故改用 connection()。

export default async function SiteLayout({ children }) {
  if (process.env.STATIC_EXPORT !== '1') await connection();
  const settings = getSettings();
  return (
    <>
      <a className="skip-link" href="#main">跳转到主要内容</a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>{children}</main>
      <SiteFooter settings={settings} />
      <Reveal />
    </>
  );
}
