import { test, expect } from '@playwright/test';

import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';
import { blockOutboundSms } from './helpers/blockSms';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.describe('tab navigation stability', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await blockOutboundSms(page);
  });

  test('map → vehicles → violations without repeated loading shell or extra parking fetches', async ({
    page,
  }) => {
    let parkingLotsRequests = 0;
    await page.route('**/rest/v1/parking_lots*', async (route) => {
      parkingLotsRequests += 1;
      await route.continue();
    });

    await page.goto('/');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Parking map$/i })).toBeVisible({
      timeout: 30_000,
    });

    await expect.poll(() => parkingLotsRequests, { timeout: 20_000 }).toBeGreaterThan(0);
    const afterInitialLoad = parkingLotsRequests;

    await page.getByRole('link', { name: /^Vehicles$/i }).click();
    await expect(page.getByRole('heading', { name: /^Vehicles$/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByTestId('tab-route-fallback')).toHaveCount(0);
    expect(parkingLotsRequests).toBe(afterInitialLoad);

    await page.getByRole('link', { name: /^Violations$/i }).click();
    await expect(page.getByRole('heading', { name: /^Violations$/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByTestId('tab-route-fallback')).toHaveCount(0);
    expect(parkingLotsRequests).toBe(afterInitialLoad);

    await page.getByRole('link', { name: /^Map$/i }).click();
    await expect(page.getByRole('heading', { name: /^Parking map$/i })).toBeVisible({
      timeout: 15_000,
    });
    expect(parkingLotsRequests).toBe(afterInitialLoad);
  });

  test('stored locale applies on load without English dashboard title flash', async ({ page }) => {
    await page.route('**/rest/v1/users**', async (route, request) => {
      if (request.method() === 'GET' && request.url().includes('preferred_language')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ preferred_language: null }),
        });
        return;
      }
      await route.continue();
    });

    await page.addInitScript(() => {
      localStorage.setItem('ui-locale', 'zh-TW');
    });

    await page.goto('/');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: '停車地圖' })).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByRole('heading', { name: /^Parking map$/i })).toHaveCount(0);
  });
});