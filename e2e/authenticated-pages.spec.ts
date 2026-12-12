import { test, expect } from '@playwright/test';

import { getE2ECredentials } from './helpers/auth';
import { blockOutboundSms } from './helpers/blockSms';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.describe('desktop list pages', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test.beforeEach(async ({ page }) => {
    await blockOutboundSms(page);
  });

  test('users page shows header, search, and table or empty state', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    await page.goto('/users');

    const main = page.locator('main');
    await expect(main).toBeVisible();

    await expect(page.getByRole('heading', { name: /^Users$/i }).first()).toBeVisible({
      timeout: 20_000,
    });

    const search = page.getByPlaceholder(/search by name, email, phone/i);
    await expect(search).toBeVisible();

    const tableOrEmpty = page.getByRole('table').or(page.getByText(/no users found/i));
    await expect(tableOrEmpty).toBeVisible({ timeout: 20_000 });

    const mainBox = await main.boundingBox();
    expect(mainBox).not.toBeNull();
    expect(mainBox!.height).toBeGreaterThan(120);

    await expect
      .poll(async () => {
        const opacity = await main.evaluate((el) => getComputedStyle(el).opacity);
        return parseFloat(opacity);
      })
      .toBeGreaterThan(0.9);

    expect(pageErrors, 'no React runtime errors on /users').toEqual([]);
  });

  test('vehicles and violations show search on desktop', async ({ page }) => {
    await page.goto('/vehicles');
    await expect(page.getByPlaceholder(/search/i).first()).toBeVisible({ timeout: 15_000 });

    await page.goto('/violations');
    await expect(page.getByPlaceholder(/search/i).first()).toBeVisible({ timeout: 15_000 });
  });
});