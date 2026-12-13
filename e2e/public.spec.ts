import { test, expect } from '@playwright/test';

import { clearAppStorage } from './helpers/clearAuth';
import { expectLoginScreen } from './helpers/login';

test.describe('unauthenticated', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('redirects /users to login', async ({ page }) => {
    await clearAppStorage(page);
    await page.goto('/users');
    await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
    await expectLoginScreen(page);
  });
});