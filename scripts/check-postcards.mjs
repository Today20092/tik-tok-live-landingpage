/* global document, window, URL */
import assert from 'node:assert/strict';
import console from 'node:console';
import process from 'node:process';
import { createRequire } from 'node:module';

// Run after pnpm build, with pnpm preview running.
const { chromium } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE || 'playwright'
);
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4321';
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: 'reduce',
});
const page = await context.newPage();
const url = base + '/printables/';
await page.goto(url, { waitUntil: 'networkidle' });
// The viewer starts when the browser is idle, which can be after the network is.
await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
await page.waitForTimeout(300);

const cards = page.locator('.postcard-list details');
assert.equal(await cards.count(), 16);
assert.equal(await page.locator('.postcard-list details[open]').count(), 0);

// The keyboard opens a card, and the others stay where they are.
const summary = cards.nth(1).locator('summary');
await summary.focus();
const before = await summary.boundingBox();
await page.keyboard.press('Enter');
assert.ok(await cards.nth(1).evaluate((el) => el.open));
assert.deepEqual(await summary.boundingBox(), before);
const panel = cards.nth(1).locator('.postcard-panel');
assert.ok((await panel.locator('p').innerText()).length > 50);
assert.ok((await panel.boundingBox()).width > before.width * 2);

// Enlarge opens the viewer, and Escape returns focus to the button.
const enlarge = panel.locator('[data-viewer-src]');
await enlarge.click();
await page.locator('#article-image-viewer[open]').waitFor();
await page.keyboard.press('Escape');
assert.ok(await enlarge.evaluate((el) => el === document.activeElement));
await page.keyboard.press('Shift+Tab');
await page.keyboard.press('Shift+Tab');
await page.keyboard.press('Space');
assert.ok(!(await cards.nth(1).evaluate((el) => el.open)));

// Every postcard link opens its card and brings it into view, on load and
// from a link on the same page.
const ids = await page
  .locator('.postcard-panel')
  .evaluateAll((els) => els.map((el) => el.id));
const inView = async (id) => {
  await page.waitForFunction((id) => {
    const el = document.getElementById(id);
    const { top } = el.getBoundingClientRect();
    return el.closest('details').open && top >= 0 && top < window.innerHeight;
  }, id);
};
for (const id of ids) {
  const tab = await context.newPage();
  await tab.goto(`${url}#${id}`);
  await tab.waitForFunction(
    (id) => document.getElementById(id).closest('details').open,
    id
  );
  await tab.close();
  await page.evaluate((id) => (window.location.hash = id), id);
  await inView(id);
}

// Without JavaScript the answers are in the HTML and the files exist.
const html = await (await page.request.get(url)).text();
for (const id of ids) assert.ok(html.includes(`id="${id}"`), id);
const files = await page
  .locator('main a[download], .postcard-panel [data-viewer-back]')
  .evaluateAll((els) => els.map((el) => el.dataset.viewerBack || el.href));
assert.equal(files.length, 37); // 16 PDFs, 16 backs, 3 brochure, bookmark, ZIP
for (const file of files) {
  const res = await page.request.get(new URL(file, url).href);
  assert.equal(res.status(), 200, `Missing file: ${file}`);
}

await browser.close();
console.log('Postcard checks passed.');
