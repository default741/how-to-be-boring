import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getRedirects, site } from '../src/lib/content/load.ts';
import { out, walk } from './lib.ts';

// 1. Remove the page that stands in for "no posts yet".
for (const file of walk(out)) if (file.includes('no-posts-yet')) fs.rmSync(file);
fs.rmSync(path.join(out, 'blog/no-posts-yet'), { recursive: true, force: true });

// 2. GitHub Pages cannot redirect, so old addresses get a small page that forwards.
for (const { from, to } of getRedirects()) {
  const file = path.join(out, `${from}.html`);
  if (fs.existsSync(file)) throw new Error(`Redirect ${from} would replace a real page`);
  const target = site.basePath + to;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `<!DOCTYPE html><html lang="en-GB"><head><meta charSet="utf-8"/><meta name="viewport" content="width=device-width"/><title>This page has moved</title><meta name="robots" content="noindex"/><link rel="canonical" href="${site.siteUrl}${target}"/><meta http-equiv="refresh" content="0; url=${target}"/></head><body><main><h1>This page has moved</h1><p><a href="${target}">Continue to the new page</a></p></main></body></html>`);
}

// 3. Give every page a policy that allows its own inline scripts by hash and nothing else inline.
const hash = (code: string) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`;
let pages = 0;
for (const file of walk(out).filter((f) => f.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attributes]) => !attributes!.includes('application/ld+json')).map(([, , code]) => hash(code!));
  const policy = [
    "default-src 'none'",
    `script-src 'self' ${[...new Set(inline)].join(' ')}`.trim(),
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
  const marker = '<meta charSet="utf-8"/>';
  if (!html.includes(marker)) throw new Error(`${file} has no charset tag to place the policy after`);
  // It must come before every script and stylesheet, because it only covers what follows it.
  const stripped = html.replace(marker, '');
  fs.writeFileSync(file, stripped.replace('<head>', `<head>${marker}<meta http-equiv="Content-Security-Policy" content="${policy}"/>`));
  pages++;
}
console.log(`Added a Content Security Policy to ${pages} pages`);
