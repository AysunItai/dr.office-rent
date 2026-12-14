'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Enhancement only: nothing is hidden while waiting for JavaScript or an observer. */
export function ScrollReveals() {
  const pathname = usePathname();
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = Array.from(document.querySelectorAll<HTMLElement>('main [data-reveal]'));
    const seen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            // Content already visible on navigation is never delayed, including restored scroll.
            element.dataset.revealState =
              seen.has(element) && !preference.matches ? 'entering' : 'done';
            observer.unobserve(element);
          }
          seen.add(element);
        }
      },
      { rootMargin: '0px 0px -24px 0px', threshold: 0 },
    );
    const settle = (event: Event) => {
      const element = (event.target as Element).closest<HTMLElement>(
        '[data-reveal-state="entering"]',
      );
      if (element) element.dataset.revealState = 'done';
    };
    const reduce = () => {
      if (!preference.matches) return;
      observer.disconnect();
      for (const element of targets) element.dataset.revealState = 'done';
    };
    for (const element of targets) {
      if (preference.matches || element.dataset.revealState === 'done') continue;
      observer.observe(element);
    }
    document.addEventListener('animationend', settle);
    document.addEventListener('focusin', settle);
    preference.addEventListener('change', reduce);
    return () => {
      observer.disconnect();
      for (const element of targets) element.dataset.revealState = 'done';
      document.removeEventListener('animationend', settle);
      document.removeEventListener('focusin', settle);
      preference.removeEventListener('change', reduce);
    };
  }, [pathname]);
  return null;
}
