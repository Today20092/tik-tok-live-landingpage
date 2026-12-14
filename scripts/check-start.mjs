/* global document, navigator, setTimeout */
import assert from 'node:assert/strict';
import console from 'node:console';
import { createRequire } from 'node:module';
import process from 'node:process';

const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || 'playwright'
);
const base = process.env.TEST_BASE_URL || 'http://localhost:4321';
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error));

  // A linked answer stays on screen when load ends while the page is moving.
  for (const delay of [100, 200, 300, 450, 600]) {
    const slow = await context.newPage();
    await slow.route(/\.(woff2?|svg|png|webp|jpe?g)/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, delay));
      await route.continue();
    });
    await slow.goto(base + '/start/#violence', { waitUntil: 'load' });
    await slow.waitForTimeout(1200);
    const box = await slow.locator('#violence').boundingBox();
    assert.ok(
      box.y >= 0 && box.y < 200,
      `With ${delay}ms assets, the linked answer sits at ${box.y}px`
    );
    await slow.close();
  }

  // A shared answer opens, on screen, and copies its own address.
  await page.goto(base + '/start/#violence', { waitUntil: 'networkidle' });
  const answer = page.locator('#violence');
  assert.ok(await answer.evaluate((element) => element.open));
  const { y } = await answer.boundingBox();
  assert.ok(y >= 0 && y < 200, `Linked answer sits at ${y}px`);
  await answer.locator('[data-copy-text]').tap();
  await answer.getByText('Copied').waitFor({ timeout: 3000 });
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /\/start\/#violence$/
  );

  // The four next steps lead to the first four sections, in order.
  const sections = await page
    .locator('#article-body h2[id]')
    .evaluateAll((items) => items.map((item) => `#${item.id}`));
  const jumps = await page
    .locator('.start-hero_jumps a')
    .evaluateAll((items) => items.map((item) => item.getAttribute('href')));
  assert.deepEqual(jumps, sections.slice(0, 4));

  const broken = await page.evaluate(() =>
    [...document.querySelectorAll('main a[href^="#"]')]
      .filter(
        (link) =>
          !document.getElementById(decodeURIComponent(link.hash.slice(1)))
      )
      .map((link) => link.hash)
  );
  assert.deepEqual(broken, []);
  assert.ok(
    (await page.locator('details.pamphlet-faq:not([id])').count()) === 0
  );

  await page.setViewportSize({ width: 320, height: 700 });
  await page
    .locator('details')
    .evaluateAll((items) => items.forEach((item) => (item.open = true)));
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    320
  );
  assert.deepEqual(errors, []);
  console.log('Start page next steps, shared answers, and copy controls work.');
} finally {
  await browser.close();
}
