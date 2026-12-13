import { test, expect } from '@playwright/test';

import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';
import { blockOutboundSms } from './helpers/blockSms';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.beforeEach(async ({ page }) => {
  await blockOutboundSms(page);
});

test('map tab has single title and vehicle list bottom sheet layout', async ({ page }) => {
  await page.goto('/');
  await expectAuthenticatedTabShell(page);

  await expect(page.getByRole('heading', { name: /^Parking map$/i })).toHaveCount(1);

  const openList = page.getByRole('button', { name: /open vehicle list/i });
  await expect(openList).toBeVisible();
  await openList.click();

  const sheet = page.locator('.k-sheet').filter({ has: page.getByText('Vehicle list', { exact: true }) });
  await expect(sheet).toBeVisible({ timeout: 10_000 });

  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  const sheetBox = await sheet.boundingBox();
  expect(sheetBox).not.toBeNull();
  expect(sheetBox!.width).toBeGreaterThan(viewport!.width * 0.85);
  // Bottom sheet: not a top-left floater; anchored in lower half of the screen.
  expect(sheetBox!.y).toBeGreaterThan(viewport!.height * 0.2);
  expect(sheetBox!.y + sheetBox!.height).toBeGreaterThan(viewport!.height * 0.75);

  const spotBadge = page.getByText(/^Spot /i).first();
  const emptyState = page.getByText(/no vehicles found/i);
  await expect(spotBadge.or(emptyState)).toBeVisible();
  if (await spotBadge.isVisible()) {
    const box = await spotBadge.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport!.width + 1);
    expect(box!.y).toBeGreaterThan(sheetBox!.y);
  }

  await expect(page.getByRole('button', { name: /^Close$/i })).toBeVisible();
});

test('vehicle list sheet text is readable in dark mode', async ({ page }) => {
  await page.goto('/');
  await expectAuthenticatedTabShell(page);

  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('ui-theme', 'dark');
  });

  const openList = page.getByRole('button', { name: /open vehicle list/i });
  await openList.click();

  const sheet = page.locator('.k-sheet').filter({ has: page.getByText('Vehicle list', { exact: true }) });
  await expect(sheet).toBeVisible({ timeout: 10_000 });

  const spotBadge = page.getByText(/^Spot /i).first();
  const emptyState = page.getByText(/no vehicles found/i);
  await expect(spotBadge.or(emptyState)).toBeVisible();

  if (await spotBadge.isVisible()) {
    const { badgeColor, sheetBg } = await spotBadge.evaluate((el) => {
      const sheetEl = el.closest('.k-sheet');
      return {
        badgeColor: getComputedStyle(el).color,
        sheetBg: sheetEl ? getComputedStyle(sheetEl).backgroundColor : '',
      };
    });
    expect(badgeColor).not.toMatch(/^rgba?\(0,\s*0,\s*0/i);
    expect(sheetBg).not.toBe('rgba(0, 0, 0, 0)');
  }
});