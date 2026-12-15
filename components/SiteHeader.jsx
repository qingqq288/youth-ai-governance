'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import BrandMark from './BrandMark';

const NAV = [
  { href: '/', label: '首页' },
  { href: '/timeline', label: '项目历程' },
  { href: '/research', label: '研究体系' },
  { href: '/team', label: '团队风采' },
  { href: '/achievements', label: '项目成果' },
  { href: '/media', label: '媒体中心' },
  { href: '/about', label: '关于联系' },
];

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => () => document.body.classList.remove('menu-open'), []);

  const isActive = (href) => (href === '/' ? isHome : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <header className={`site-header${!isHome || scrolled ? ' is-scrolled' : ''}${open ? ' is-menu-open' : ''}`}>
        <div className="container header-inner">
          <Link className="brand" href="/" aria-label="生成式人工智能青少年模式的多主体协同治理机制研究，返回首页">
            <BrandMark />
            <span className="brand-text">
              <span className="brand-full">生成式人工智能青少年模式</span>
              <span className="brand-sub">多主体协同治理机制研究</span>
            </span>
          </Link>

          <nav className="main-nav" aria-label="主导航">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className={isActive(item.href) ? 'is-active' : ''} aria-current={isActive(item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <button className="menu-toggle" type="button" aria-controls="mobile-menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span className="sr-only">{open ? '关闭导航菜单' : '打开导航菜单'}</span>
            <span className="menu-toggle__icon" aria-hidden="true"><i></i><i></i></span>
          </button>
        </div>
      </header>

      <div className={`mobile-menu${open ? ' is-open' : ''}`} id="mobile-menu" aria-hidden={!open} inert={!open ? '' : undefined}>
        <div className="container">
          <nav className="mobile-nav" aria-label="移动端导航">
            {NAV.map((item, index) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={isActive(item.href) ? 'is-active' : ''}>
                <span>{String(index + 1).padStart(2, '0')}</span>{item.label}
              </Link>
            ))}
          </nav>
          <div className="mobile-menu__foot">
            <p>大学生科技创新研究项目 · 数字展厅</p>
            <Link className="mobile-admin" href="/admin" onClick={() => setOpen(false)}>管理员登录 <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </>
  );
}
