import { test, expect } from '@playwright/test';

test.describe('unauthenticated', () => {
  test('redirects /users to login', async ({ page }) => {
    await page.goto('/users');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('heading', { name: /ParkSmart Login/i })).toBeVisible();
  });
});