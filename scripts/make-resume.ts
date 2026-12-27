import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { site } from '../src/lib/content/load.ts';
import { out, serve } from './lib.ts';

/** Print the built /resume page to PDF, so the download always says what the site says. */
const { url, close } = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ colorScheme: 'light', reducedMotion: 'reduce' });
await page.goto(`${url}/resume`);
await page.evaluate(() => document.fonts.ready.then(() => undefined));
const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true });
await browser.close();
close();
for (const folder of ['public', out]) fs.writeFileSync(path.join(folder, site.resume), pdf);
console.log(`Wrote public${site.resume} (${Math.round(pdf.length / 1024)} KB). Read it through before you commit it.`);
