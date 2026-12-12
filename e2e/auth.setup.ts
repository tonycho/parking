import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { test as setup, expect } from '@playwright/test';

import { ensureE2EUser, getE2ECredentials } from './helpers/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const authFile = path.join(__dirname, '..', 'playwright', '.auth', 'user.json');

setup('authenticate', async ({ page }) => {
  const credentials = getE2ECredentials();
  if (!credentials) {
    setup.skip(true, 'Set E2E_TEST_EMAIL/E2E_TEST_PASSWORD or E2E_AUTO_PROVISION=1 in .env.local');
    return;
  }

  if (process.env.E2E_AUTO_PROVISION === '1') {
    await ensureE2EUser(credentials);
  }

  fs.mkdirSync(path.dirname(authFile), { recursive: true });

  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /ParkSmart Login/i })).toBeVisible();

  await page.getByPlaceholder(/enter email/i).fill(credentials.email);
  await page.getByPlaceholder(/enter password/i).fill(credentials.password);
  await page.getByRole('button', { name: /^Login$/i }).click();

  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 30_000 });
  await expect(page.getByText('ParkSmart', { exact: false }).first()).toBeVisible();

  await page.context().storageState({ path: authFile });
});