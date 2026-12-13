import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';
import { defineConfig, devices } from '@playwright/test';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '.env.local') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

const authFile = path.join(__dirname, 'playwright', '.auth', 'user.json');
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:5173';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: authFile,
      },
      dependencies: ['setup'],
      testMatch:
        /authenticated-pages\.spec\.ts|smoke-routes\.spec\.ts|tab-navigation-stability\.spec\.ts|ui-consistency\.spec\.ts/,
    },
    {
      name: 'chromium-mobile',
      use: {
        ...devices['Pixel 7'],
        storageState: authFile,
      },
      dependencies: ['setup'],
      testMatch:
        /mobile-pages\.spec\.ts|mobile-dashboard\.spec\.ts|spot-vehicle-ghost-click\.spec\.ts|tab-navigation-stability\.spec\.ts|ui-consistency\.spec\.ts/,
    },
    {
      name: 'chromium-public',
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
      testMatch: /public\.spec\.ts|ui-consistency-login\.spec\.ts/,
    },
  ],
  webServer: {
    command: 'npm run dev:vite',
    url: baseURL,
    reuseExistingServer: process.env.PW_REUSE_DEV_SERVER === '1',
    timeout: 120_000,
  },
});