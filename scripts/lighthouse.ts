import fs from 'node:fs';
import { launch } from 'chrome-launcher';
import { chromium } from '@playwright/test';
import lighthouse, { desktopConfig } from 'lighthouse';
import { serve } from './lib.ts';

/** Audit the built site. Pass pages to test only those: npm run lighthouse -- / /blog */
const pages = process.argv.slice(2);
if (!pages.length) pages.push('/', '/resume', '/projects', '/projects/monday-kernel', '/blog', '/awards', '/hobbies', '/contact');
const { url, close } = await serve();
const chrome = await launch({ chromePath: process.env.CHROME_PATH ?? chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
let failed = false;
const lines = ['| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS | Blocking |', '| :-- | :-- | --: | --: | --: | --: | --: | --: | --: |'];
for (const page of pages) {
  for (const device of ['mobile', 'desktop']) {
    const result = await lighthouse(url + page, { port: chrome.port, logLevel: 'error' }, device === 'desktop' ? desktopConfig : undefined);
    const { categories, audits } = result!.lhr;
    const scores = ['performance', 'accessibility', 'best-practices', 'seo'].map((c) => Math.round((categories[c]?.score ?? 0) * 100));
    if (scores.some((s) => s < 90)) failed = true;
    const weak = Object.values(categories).flatMap((c) => c.auditRefs).filter((r) => r.weight && (audits[r.id]?.score ?? 1) < 0.9).map((r) => r.id);
    const metric = (id: string) => audits[id]?.displayValue ?? '';
    lines.push(`| ${page} | ${device} | ${scores.join(' | ')} | ${metric('largest-contentful-paint')} | ${metric('cumulative-layout-shift')} | ${metric('total-blocking-time')} |`);
    console.log(lines.at(-1), weak.length ? `below 90: ${[...new Set(weak)].join(', ')}` : '');
  }
}
fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/lighthouse.md', `${lines.join('\n')}\n`);
await chrome.kill();
close();
process.exit(failed ? 1 : 0);
