'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add('js');
    const nodes = Array.from(document.querySelectorAll('.reveal:not(.is-visible)'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    nodes.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
