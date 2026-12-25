import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Every public page, from the built sitemap, plus the two it leaves out.
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
  .concat('/search/', '/404.html');

for (const path of pages) {
  for (const theme of ['light', 'dark']) {
    test(`${path} is accessible in ${theme}`, async ({ page }) => {
      await page.addInitScript(
        (value) => localStorage.setItem('theme', value),
        theme
      );
      await page.goto(path);
      // Without this, a page that ignored dark mode would pass the dark scan.
      expect(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).colorScheme
        )
        // The homepage is an evening scene in both themes.
      ).toBe(path === '/' ? 'dark' : theme);
      await page.evaluate(() =>
        document.querySelectorAll('details').forEach((d) => (d.open = true))
      );
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        // The video players are YouTube's own pages.
        .exclude('iframe')
        .analyze();
      expect(
        violations.map(
          ({ id, nodes }) =>
            `${id}: ${nodes.map(({ target }) => target.join(' ')).join(' | ')}`
        )
      ).toEqual([]);
    });
  }

  for (const size of ['100%', '200%']) {
    test(`${path} fits a 320px screen at ${size} text`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      // Set the size in the HTML itself: Chromium often ignores a root font
      // size that a script changes after loading, and the test passes falsely.
      await page.route(`**${path}`, async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        await route.fulfill({
          response,
          body: html.replace('<html', `<html style="font-size: ${size}"`),
        });
      });
      await page.goto(path);
      expect(
        await page.evaluate(
          () => getComputedStyle(document.documentElement).fontSize
        )
      ).toBe(size === '200%' ? '32px' : '16px');
      // The fallback font can be wider, so a slow font load fails the test.
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth)
      ).toBeLessThanOrEqual(320);
    });
  }
}
