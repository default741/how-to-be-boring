import { expect, pages, root, test, hasDrafts } from './helpers';

const sizes = [[320, 640], [360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1920, 1080], [844, 390]] as const;

for (const path of pages) {
  test(`fits every width: ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const wide = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        // Areas that scroll by themselves, and the clipped circuit pulses, may be wider.
        return [...document.querySelectorAll('body *')].filter((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && box.right > limit + 1 && !el.closest('pre, .table-scroll, .track, .skip, svg, .sr-only');
        }).map((el) => `${el.tagName}.${String(el.className)}`).slice(0, 5);
      });
      expect(wide, `${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px scrolls sideways`).toBe(true);
    }
  });
}

test('menu links open each section without a full reload', async ({ page }) => {
  await page.goto(`${root}/`);
  await page.evaluate(() => { (window as unknown as { kept: boolean }).kept = true; });
  for (const [name, path, heading] of [['Projects', '/projects', 'Projects'], ['Résumé', '/resume', 'Résumé'], ['Blog', '/blog', 'Blog'],
    ['Skills and awards', '/awards', 'Skills and awards'], ['Hobbies', '/hobbies', 'Hobbies'], ['Contact', '/contact', 'Contact']] as const) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator('h1')).toHaveText(heading);
    await expect(page.locator('nav [aria-current="page"]')).toHaveText(name);
  }
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('Hobbies');
});

test('project cards lead to a project and on to the next', async ({ page }) => {
  await page.goto(`${root}/projects`);
  await page.getByRole('link', { name: /^Monday Kernel/ }).click();
  await expect(page).toHaveURL(/\/projects\/monday-kernel$/);
  await expect(page.getByRole('heading', { name: 'The approach' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View the code' })).toHaveAttribute('rel', 'noopener noreferrer');
  await page.getByRole('link', { name: /^Next: News Recommender/ }).click();
  await expect(page.locator('h1')).toHaveText('News Recommender');
});

test('projects with a whitepaper link to it and to their own code', async ({ page }) => {
  for (const [slug, paper] of [['drone-path-planning', 'docs/whitepaper.pdf'], ['algorithms-across-languages', 'studies/linear-regression/docs/whitepaper.pdf']]) {
    await page.goto(`${root}/projects/${slug}`);
    const repo = `https://github.com/default741/${slug}`;
    await expect(page.getByRole('link', { name: 'View the code' })).toHaveAttribute('href', repo);
    await expect(page.getByRole('link', { name: 'Read the whitepaper' })).toHaveAttribute('href', `${repo}/blob/main/${paper}`);
  }
});

test('circuit works with a pointer and with the keyboard', async ({ page }) => {
  await page.goto(`${root}/`);
  await expect(page.getByRole('heading', { name: 'Founder and CTO, Zyncora Inc.' })).toBeVisible();
  await page.locator('.gate', { hasText: 'Thoucentric' }).click();
  await expect(page.getByRole('heading', { name: /^Senior Machine Learning Engineer, Thoucentric/ })).toBeVisible();
  await expect(page.locator('.readouts h3:visible')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: /^Master of Science/ })).toBeVisible();
  await page.getByRole('link', { name: 'Read the chapter: Back to university, to go deeper' }).click();
  await expect(page).toHaveURL(/#back-to-school$/);
  await expect(page.locator('#back-to-school')).toBeInViewport();
});

test('the story runs from the first chapter to an invitation', async ({ page }) => {
  await page.goto(`${root}/projects`);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Story' }).click();
  await expect(page.getByRole('heading', { name: 'How I got here' })).toBeInViewport();
  await expect(page.locator('.chapter h3')).toHaveCount(7);
  await expect(page.locator('.chapter .progress .now')).toHaveCount(6);
});

test('choosing a job lights the skills used there', async ({ page }) => {
  await page.goto(`${root}/awards`);
  await expect(page.locator('.used p:visible')).toHaveText(/jobs and projects\.$/);
  const solid = (name: string) => page.locator('.skill', { hasText: name }).evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.getByText('Zyncora', { exact: true }).click();
  await expect(page.locator('.used p:visible')).toHaveCount(1);
  await expect(page.locator('.used p:visible')).toContainText('Python, Multi-agent systems, FastAPI, Docker, Redis');
  expect(await solid('Redis')).toBe('rgb(156, 82, 54)');
  expect(await solid('Rust')).toBe('rgba(0, 0, 0, 0)');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.used p:visible')).toContainText('See ScriptChain');
});

test('skip link is the first stop and moves focus to the content', async ({ page, browserName }) => {
  await page.goto(`${root}/resume`);
  // Safari only tabs to links with Option held, unless the visitor changes a setting.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('phone menu opens, closes with Escape and closes after a choice', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${root}/`);
  const button = page.getByRole('button', { name: 'Menu' });
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog' });
  await expect(link).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(link).toBeVisible();
  await button.press('Escape');
  await expect(link).toBeHidden();
  await button.click();
  await link.click();
  await expect(page.locator('h1')).toHaveText('Blog');
  await expect(link).toBeHidden();
});

test('colour mode follows the system, then the visitor, and is remembered', async ({ page }) => {
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(`${root}/`);
  expect(await background()).toBe('rgb(29, 38, 44)');
  await page.getByRole('button', { name: 'Switch colour mode' }).click();
  expect(await background()).toBe('rgb(242, 245, 246)');
  await page.goto(`${root}/blog`);
  expect(await background()).toBe('rgb(242, 245, 246)');
});

test('looping motion can be paused, and the choice is remembered', async ({ page }) => {
  await page.goto(`${root}/`);
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a instanceof CSSAnimation).length);
  expect(await running()).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pause motion' }).first().click();
  await expect.poll(running).toBe(0);
  await page.reload();
  expect(await running()).toBe(0);
  await expect(page.getByRole('button', { name: 'Play motion' }).first()).toBeVisible();
  for (const path of ['/awards', '/hobbies', '/projects']) {
    await page.goto(root + path);
    expect(await running(), path).toBe(0);
  }
});

test('reduced motion removes every animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${root}/`);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator('.waiting').first()).toHaveCSS('opacity', '1');
  await page.getByRole('link', { name: 'See the projects' }).click();
  await expect(page.locator('h1')).toHaveText('Projects');
});

test('sections appear as they scroll into view', async ({ page }) => {
  await page.goto(`${root}/`);
  const row = page.getByRole('link', { name: /^AI Text Detection/ });
  await expect(row).toHaveCSS('opacity', '0');
  await row.scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 200);
  await expect(row).toHaveCSS('opacity', '1');
});

test('layout does not shift while the page loads and scrolls', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chromium reports layout shifts');
  await page.addInitScript(() => {
    const w = window as unknown as { shift: number };
    w.shift = 0;
    new PerformanceObserver((list) => { for (const e of list.getEntries()) w.shift += (e as unknown as { value: number }).value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(`${root}/`);
  for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(120); }
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.01);
});

test('old addresses forward to their new page', async ({ page }) => {
  await page.goto(`${root}/skills`);
  await expect(page).toHaveURL(/\/awards#skills$/);
  await page.goto(`${root}/blog/hello-world`);
  await expect(page).toHaveURL(/\/blog$/);
});

test('feed, sitemap and résumé are served', async ({ request }) => {
  const feed = await request.get(`${root}/blog/rss.xml`);
  expect(await feed.text()).toContain('<rss version="2.0"');
  expect((await request.get(`${root}/sitemap.xml`)).ok()).toBe(true);
  const resume = await request.get(`${root}/AbdeManaaf_Resume.pdf`);
  expect((await resume.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('policy blocks an injected script and an outside image', async ({ page, problems }) => {
  await page.goto(`${root}/`);
  const result = await page.evaluate(async () => {
    const blocked: string[] = [];
    document.addEventListener('securitypolicyviolation', (e) => blocked.push(e.effectiveDirective));
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    const image = new Image();
    image.src = 'https://example.com/x.png';
    document.body.append(script, image);
    await new Promise((done) => setTimeout(done, 300));
    return { blocked: blocked.sort(), injected: 'injected' in window };
  });
  expect(result).toEqual({ blocked: ['img-src', 'script-src-elem'], injected: false });
  problems.length = 0; // The blocked attempts are logged as errors, as they should be.
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('everything can be read and reached', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${root}/`);
    await expect(page.getByRole('link', { name: 'Hobbies' })).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /^AI Text Detection/ })).toHaveCSS('opacity', '1');
    await page.locator('.gate', { hasText: 'ScriptChain' }).click();
    await expect(page.getByRole('heading', { name: /ScriptChain Health/ })).toBeVisible();
    await page.getByRole('link', { name: 'Blog', exact: true }).click();
    await expect(page.locator('h1')).toHaveText('Blog');
  });
});

test('a missing page shows the 404 page with working links', async ({ page, problems }) => {
  const response = await page.goto(`${root}/blog/not/a/page`);
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('This page collapsed to nothing.');
  expect(problems.filter((p) => !p.includes('404'))).toEqual([]);
  problems.length = 0;
  await page.getByLabel('Main pages').getByRole('link', { name: 'Projects' }).click();
  await expect(page.locator('h1')).toHaveText('Projects');
});

test('drafts stay out of production', async ({ request }) => {
  test.skip(hasDrafts, 'This export was built with drafts');
  expect((await request.get(`${root}/blog/formatting-guide`)).status()).toBe(404);
});

test('a post shows highlighted code, tags and reading time', async ({ page }) => {
  test.skip(!hasDrafts, 'Run after `npm run build:drafts`, because the formatting guide is a draft');
  await page.goto(`${root}/blog/formatting-guide`);
  await expect(page.locator('.tok-keyword').first()).toHaveText('from');
  await expect(page.getByText('1 min read')).toBeVisible();
  await expect(page.locator('table')).toBeVisible();
  await page.getByRole('link', { name: 'quantum' }).click();
  await expect(page.locator('h1')).toHaveText('Writing about quantum');
  await expect(page.getByRole('link', { name: /every formatting feature/ })).toBeVisible();
});

test('the course post leads to the course and shows its chart', async ({ page }) => {
  await page.goto(`${root}/blog`);
  await page.getByRole('link', { name: /^What explains a song’s streams/ }).click();
  await expect(page.getByRole('link', { name: 'Start the course on GitHub' }))
    .toHaveAttribute('href', 'https://github.com/default741/spotify-data-analysis/blob/main/course/README.md');
  const chart = page.getByRole('img', { name: /^Bar chart/ });
  await chart.scrollIntoViewIfNeeded();
  await expect.poll(() => chart.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
});

test('every certificate with a file opens it', async ({ page, request }) => {
  await page.goto(`${root}/awards`);
  await expect(page.locator('.cert a', { hasText: 'AI Engineer Core Track' })).toBeVisible();
  await expect(page.locator('.cert a', { hasText: 'Claude 101' })).toBeVisible();
  for (const link of await page.locator('.cert a').all()) expect((await request.get((await link.getAttribute('href'))!)).ok()).toBe(true);
});
