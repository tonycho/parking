import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { test as setup, expect } from '@playwright/test';

import { createAdminClient, ensureE2EUser, getE2ECredentials } from './helpers/auth';
import { clearAppStorage } from './helpers/clearAuth';
import { expectLoginScreen, fillLoginForm, submitLogin } from './helpers/login';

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

  await clearAppStorage(page);
  await page.goto('/login', { waitUntil: 'networkidle' });
  await expectLoginScreen(page);
  await fillLoginForm(page, credentials.email, credentials.password);
  await submitLogin(page);

  await page.waitForURL((url) => !url.pathname.startsWith('/login'), { timeout: 30_000 });
  await expect(page.getByRole('heading', { name: /^Parking map$/i })).toBeVisible({
    timeout: 30_000,
  });
  await page.waitForFunction(
    () => Object.keys(localStorage).some((key) => key.startsWith('sb-')),
    { timeout: 15_000 },
  );

  await page.evaluate(() => {
    localStorage.setItem('ui-locale', 'en');
  });

  const admin = createAdminClient();
  if (admin && process.env.E2E_AUTO_PROVISION === '1') {
    const { data: listed } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const user = listed?.users.find(
      (u) => u.email?.toLowerCase() === credentials.email.toLowerCase(),
    );
    if (user) {
      await admin.from('users').update({ preferred_language: 'en' }).eq('id', user.id);
    }
  }

  await page.context().storageState({ path: authFile });
});