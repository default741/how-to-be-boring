import fs from 'node:fs';
import { test as base, expect } from '@playwright/test';

export const root = '/how-to-be-boring';

/** Every page in the export except the small forwarding pages. */
export const pages = [...fs.readFileSync('out/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]!);
export const hasDrafts = pages.includes(`${root}/blog/formatting-guide`);

/** Fails any test in which the page logs an error, throws, or breaks the security policy. */
export const test = base.extend<{ problems: string[]; watch: void }>({
  problems: async ({}, provide) => { await provide([]); },
  watch: [async ({ page, problems }, provide) => {
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`exception: ${e.message}`));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    page.on('request', (r) => { if (!/^(http:\/\/localhost[:/]|data:|blob:|about:)/.test(r.url())) problems.push(`outside request: ${r.url()}`); });
    await provide();
    expect(problems).toEqual([]);
  }, { auto: true }],
});
export { expect };
