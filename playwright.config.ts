import { defineConfig } from '@playwright/test';

// Tests run against the finished build in dist/. Run `pnpm build` first, and once
// per Playwright version `pnpm exec playwright install chromium --only-shell`.
// Not Edge: on Ayoub's PC each Edge launch makes a failed Windows sign-in, and
// ten of them lock the account.
const url = 'http://127.0.0.1:4340';
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  // One browser per CPU core crashed pages on a busy PC.
  workers: 4,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['list']] : 'line',
  use: {
    baseURL: url,
    contextOptions: { reducedMotion: 'reduce' },
  },
  webServer: {
    command: 'pnpm exec astro preview --host 127.0.0.1 --port 4340',
    url,
    reuseExistingServer: false,
  },
});
