'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const pages = [
  ['/#story', 'Story'],
  ['/projects', 'Projects'],
  ['/resume', 'Résumé'],
  ['/blog', 'Blog'],
  ['/awards', 'Skills and awards'],
  ['/hobbies', 'Hobbies'],
  ['/contact', 'Contact'],
] as const;

function toggleTheme() {
  const root = document.documentElement;
  const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
  const next = (root.dataset.theme ?? (systemDark ? 'dark' : 'light')) === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Storage can be blocked. The choice then lasts until the next page load.
  }
}

export function Header({ name }: { name: string }) {
  const path = usePathname();
  // Remember which page the menu was opened on, so following a link closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  return (
    <header className="wrap bar no-print" onKeyDown={(e) => e.key === 'Escape' && setOpenOn(null)}>
      <Link href="/" className="wide plain mr-auto inline-flex min-h-11 items-center text-[15px] font-semibold">{name}</Link>
      <nav id="site-nav" aria-label="Main" data-open={open}>
        {pages.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? 'page' : path.startsWith(`${href}/`) ? 'true' : undefined}
            onClick={() => setOpenOn(null)}>{label}</Link>
        ))}
      </nav>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpenOn(open ? null : path)}>Menu</button>
      <button type="button" className="square" aria-label="Switch colour mode" onClick={toggleTheme}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
