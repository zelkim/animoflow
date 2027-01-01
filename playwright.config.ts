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
    // A new, empty database for every run. The Google client is made up: no test signs in with Google for real.
    command: `pnpm build && node scripts/with-db.mjs ${port} node_modules/.bin/astro preview --ignore-lock --port ${port}`,
    env: { GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret' },
    url: `http://localhost:${port}/design`,
    reuseExistingServer: false,
    timeout: 90_000,
  },
});
