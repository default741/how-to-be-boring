import AxeBuilder from '@axe-core/playwright';
import { expect, pages, root, test } from './helpers';

test.skip(({ browserName }) => browserName !== 'chromium', 'The rules read the page structure, which is the same in each browser');

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of [390, 1280]) {
    test(`no accessibility violations: ${colorScheme}, ${width}px`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 844 });
      for (const path of [...pages, `${root}/404`]) {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
        expect(violations.map((v) => `${path} ${v.impact} ${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
      }
    });
  }
}
