import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { site } from '../src/lib/content/load.ts';

/** Draw the 1200 by 630 image that other sites show when somebody shares a link. */
const font = fs.readFileSync('src/fonts/archivo-latin.woff2').toString('base64');
const gate = (x: number, y: number, w: number, h: number, on = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${on ? '#e6ae90' : '#26363d'}" stroke="#8cc3c6" stroke-width="2" rx="10"/>`;
const html = `<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900;font-stretch:62% 125%}
body{margin:0;width:1200px;height:630px;background:#1d262c;color:#dde3e3;font-family:A;position:relative}
h1{position:absolute;left:60px;top:64px;margin:0;width:1040px;font-size:64px;line-height:1.12;letter-spacing:-.02em;font-stretch:105%;font-weight:600}
p{position:absolute;left:60px;bottom:44px;margin:0;font-size:32px;font-weight:600}svg{position:absolute;left:0;top:366px}</style>
<h1>${site.headline}</h1><svg width="1200" height="170">${[20, 62, 104, 146].map((y) => `<path d="M0 ${y}H1200" stroke="#3d4c54" stroke-width="3"/>`).join('')}
${gate(200, 42, 250, 84)}${gate(490, 88, 130, 36)}${gate(490, 130, 130, 36)}${gate(660, 42, 170, 84)}${gate(870, 2, 170, 84, true)}</svg><p>${site.name}, ${site.role}</p>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready.then(() => undefined));
await page.screenshot({ path: 'public/social.png' });
await browser.close();
console.log('Wrote public/social.png');
