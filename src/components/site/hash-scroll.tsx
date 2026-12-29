'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const SECTION_IDS = ['projects', 'certificates', 'android', 'experience', 'about', 'contact'];

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

function currentSectionId() {
  const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
  return SECTION_IDS.includes(id) ? id : null;
}

/*
 * Nav items link to /#section. From another route the home page streams in after the route
 * commits, so keep looking for the target section briefly and scroll once it exists.
 */
export function HashScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== '/') return;
    let raf = 0;
    let startedAt = 0;
    let settle: ReturnType<typeof setTimeout> | null = null;

    const align = (el: HTMLElement) => {
      el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      // Late fonts or images can nudge the layout; nudge the scroll back if the section drifted.
      if (settle) clearTimeout(settle);
      settle = setTimeout(() => {
        settle = null;
        const expected = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        if (Math.abs(el.getBoundingClientRect().top - expected) > 24) {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      }, 700);
    };

    const tick = (now: number) => {
      raf = 0;
      const id = currentSectionId();
      if (!id) return;
      const el = document.getElementById(id);
      if (el) {
        align(el);
        return;
      }
      if (now - startedAt < 6000) raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!currentSectionId()) return;
      startedAt = performance.now();
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };

    start();
    window.addEventListener('hashchange', start);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (settle) clearTimeout(settle);
      window.removeEventListener('hashchange', start);
    };
  }, [pathname]);
  return null;
}
