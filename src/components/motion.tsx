'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

const root = () => document.documentElement;

function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(root(), { attributeFilter: ['data-motion'] });
  return () => observer.disconnect();
}

/** One switch for every looping animation on the site. */
export function MotionToggle() {
  const off = useSyncExternalStore(subscribe, () => root().dataset.motion === 'off', () => false);
  const toggle = () => {
    if (off) delete root().dataset.motion;
    else root().dataset.motion = 'off';
    try {
      localStorage.setItem('motion', off ? 'on' : 'off');
    } catch {
      // Storage can be blocked. The choice then lasts until the next page load.
    }
  };
  return (
    <button type="button" onClick={toggle} className="motion-toggle js-only min-h-11 text-base font-semibold underline underline-offset-4">
      {off ? 'Play motion' : 'Pause motion'}
    </button>
  );
}

/**
 * Fade in sections as they scroll into view. Only content below the first screen is hidden,
 * and only once this script is running, so nothing depends on it to be readable.
 */
export function RevealOnScroll() {
  const path = usePathname();
  useEffect(() => {
    const waiting = [...document.querySelectorAll('[data-reveal]')].filter((el) => el.getBoundingClientRect().top > innerHeight);
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.remove('waiting');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    for (const el of waiting) {
      el.classList.add('waiting');
      observer.observe(el);
    }
    return () => {
      observer.disconnect();
      for (const el of waiting) el.classList.remove('waiting');
    };
  }, [path]);
  return null;
}
