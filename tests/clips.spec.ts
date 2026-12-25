import { expect, test } from '@playwright/test';

test('a short clip loads YouTube only while it plays', async ({ page }) => {
  const youtube: string[] = [];
  await page.route(/youtube|ytimg/, (route) => {
    youtube.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: '' });
  });
  await page.goto('/');
  const clip = page.locator('[data-clip]').first();
  await clip.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  expect(youtube).toEqual([]);

  await clip.press('Enter');
  const player = page.getByRole('dialog').locator('iframe');
  await expect(player).toHaveAttribute('src', /youtube-nocookie\.com\/embed\//);

  await page.getByRole('button', { name: 'Close video' }).click();
  await expect(player).toHaveCount(0);
  await expect(clip).toBeFocused();
});
