import { defineConfig } from '@playwright/test';

const port = Number(process.env['E2E_PORT'] ?? 4399);

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  workers: 4,
  retries: 0,
  reporter: process.env['CI'] ? 'github' : 'line',
  use: {
    baseURL: `http://localhost:${port}`,
    // CI installs Playwright's Chromium. Locally, use the Chrome that is already there.
    ...(process.env['CI'] ? {} : { channel: 'chrome' }),
  },
  webServer: {
    command: `pnpm build && pnpm exec astro preview --ignore-lock --port ${port}`,
    url: `http://localhost:${port}/design`,
    reuseExistingServer: false,
    timeout: 90_000,
  },
});
