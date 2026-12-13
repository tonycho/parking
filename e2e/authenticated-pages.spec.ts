import { test, expect } from '@playwright/test';

import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';
import { blockOutboundSms } from './helpers/blockSms';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.describe('mobile list pages', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await blockOutboundSms(page);
  });

  test('users page shows single title, search, and list or empty state', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    await page.goto('/users');

    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Users$/i })).toHaveCount(1);

    const search = page.getByPlaceholder(/search by name, email, phone/i);
    await expect(search).toBeVisible();

    const listOrEmpty = page
      .getByRole('listitem')
      .filter({ hasText: /@/ })
      .first()
      .or(page.getByText(/no users found/i));
    await expect(listOrEmpty).toBeVisible({ timeout: 20_000 });

    expect(pageErrors, 'no React runtime errors on /users').toEqual([]);
  });

  test('vehicles and violations show search on mobile', async ({ page }) => {
    await page.goto('/vehicles');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Vehicles$/i })).toHaveCount(1);
    const vehicleSearch = page.getByRole('searchbox').first();
    await expect(vehicleSearch).toBeVisible({ timeout: 15_000 });

    await page.goto('/violations');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Violations$/i })).toHaveCount(1);
    const violationSearch = page.getByRole('searchbox').first();
    await expect(violationSearch).toBeVisible({ timeout: 15_000 });
    await expect(violationSearch).toBeVisible();
  });
});