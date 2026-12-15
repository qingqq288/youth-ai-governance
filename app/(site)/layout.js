import { getSettings } from '@/lib/content';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import Reveal from '@/components/Reveal';

export const dynamic = 'force-dynamic';

export default function SiteLayout({ children }) {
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
