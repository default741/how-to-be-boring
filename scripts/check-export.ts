import fs from 'node:fs';
import path from 'node:path';
import * as schema from '../src/lib/content/schema.ts';
import { readAll, showDrafts, site } from '../src/lib/content/load.ts';
import { base, out, resolvePage, walk } from './lib.ts';

/** Reads the finished export and fails on broken links, unsafe markup or private data. */
const problems: string[] = [];
const files = walk(out);
const pages = files.filter((f) => f.endsWith('.html'));
const read = (f: string) => fs.readFileSync(f, 'utf8');
const ids = new Map(pages.map((f) => [f, new Set([...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!))]));
let links = 0;

for (const page of pages) {
  const name = path.relative(out, page);
  const html = read(page);
  const markup = html.replace(/<script[\s\S]*?<\/script>/g, '');
  const bad = (text: string) => problems.push(`${name}: ${text}`);

  if (!html.includes('http-equiv="Content-Security-Policy"')) bad('no Content Security Policy');
  if (/<[^>]+\sstyle="/.test(markup)) bad('an inline style, which the policy blocks');
  if (/<[^>]+\son[a-z]+="/.test(markup)) bad('an inline event handler');
  if (/<(script|link|img)[^>]+(src|href)="(https?:)?\/\/(?!default741\.github\.io)/.test(html)) bad('a third-party file');
  if (!/<title>[^<]+<\/title>/.test(html)) bad('no title');

  for (const [, raw] of markup.matchAll(/<(?:a|link|img|script)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const href = raw!.replaceAll('&amp;', '&').replace(site.siteUrl + base, base);
    if (/^(https:|mailto:)/.test(href)) continue;
    if (/^http:|^javascript:/i.test(href)) { bad(`unsafe link ${href}`); continue; }
    links++;
    const [pathname, hash] = href.split('#') as [string, string?];
    const target = pathname ? resolvePage(pathname.split('?')[0]!) : page;
    if (!target) bad(`broken link ${href}`);
    else if (hash && ids.has(target) && !ids.get(target)!.has(hash)) bad(`${href} points to a missing section`);
  }
}

const drafts = showDrafts ? [] : [
  ...readAll('posts', schema.postSchema), ...readAll('projects', schema.projectSchema),
].filter((e) => e.draft);
const phone = /(?:\+\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b|\+\d{2}[\s-]?\d{5}[\s-]?\d{5}\b/;
for (const file of files.filter((f) => /\.(html|txt|xml|js|json)$/.test(f))) {
  const name = path.relative(out, file);
  const text = read(file);
  if (!file.endsWith('.js') && /\b(TODO|FIXME)\b/.test(text)) problems.push(`${name}: contains a TODO`);
  if (!file.endsWith('.js') && phone.test(text)) problems.push(`${name}: contains what looks like a phone number`);
  for (const d of drafts) if (text.includes(d.title) || text.includes(d.slug)) problems.push(`${name}: mentions the draft "${d.title}"`);
}
if (files.some((f) => path.relative(out, f).startsWith('docs'))) problems.push('docs/ is in the export');

if (problems.length) {
  console.error(`Export problems:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`Export is clean: ${pages.length} pages, ${links} internal links and files checked`);
