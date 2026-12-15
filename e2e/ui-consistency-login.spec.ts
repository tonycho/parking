import { test, expect } from '@playwright/test';

import { clearAppStorage } from './helpers/clearAuth';
import { expectLoginScreen } from './helpers/login';

test.describe('login form consistency', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login fields use the shared outlined AppForm inputs', async ({ page }) => {
    await clearAppStorage(page);
    await page.goto('/login');
    await expectLoginScreen(page);

    await expect(page.locator('[data-testid="app-form-field"]')).toHaveCount(2);
    await expect(page.locator('[data-app-field]')).toHaveCount(2);
  });
});