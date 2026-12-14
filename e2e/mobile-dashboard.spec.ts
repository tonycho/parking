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

test('map tab shows map toolbar and single title', async ({ page }) => {
  await page.goto('/');
  await expectAuthenticatedTabShell(page);

  await expect(page.getByRole('heading', { name: /^Parking map$/i })).toHaveCount(1);
  await expect(page.getByRole('button', { name: /open vehicle list/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /view map image/i })).toBeVisible();
  const resetAll = page.getByRole('button', { name: /reset all/i });
  if (await resetAll.count()) {
    await expect(resetAll).toBeVisible();
  }
});

test('map Details view enlarges spots, scrolls, and is remembered', async ({ page }) => {
  await page.goto('/');
  await expectAuthenticatedTabShell(page);
  await page.evaluate(() => localStorage.removeItem('parksmart.mapViewMode'));
  await page.reload();
  await expectAuthenticatedTabShell(page);

  const viewport = page.getByTestId('parking-map-viewport');
  const firstSpot = page.getByRole('button', { name: /parking spot/i }).first();
  await expect(firstSpot).toBeVisible();
  const fitWidth = (await firstSpot.boundingBox())?.width ?? 0;

  const viewToggle = page.getByRole('button', { name: /^Show names on spots$/ });
  await expect(viewToggle).toHaveAttribute('aria-pressed', 'false');
  await viewToggle.click();
  await expect(viewToggle).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(async () => (await firstSpot.boundingBox())?.width ?? 0)
    .toBeGreaterThanOrEqual(Math.max(fitWidth + 1, 70));
  const scrollable = await viewport.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(scrollable).toBe(true);

  await page.reload();
  await expectAuthenticatedTabShell(page);
  expect(await page.evaluate(() => localStorage.getItem('parksmart.mapViewMode'))).toBe('detail');
  await expect
    .poll(async () => viewport.evaluate((el) => el.scrollWidth > el.clientWidth))
    .toBe(true);

  await expect(viewToggle).toHaveAttribute('aria-pressed', 'true');
  await viewToggle.click();
  await expect(viewToggle).toHaveAttribute('aria-pressed', 'false');
  await expect
    .poll(async () => (await firstSpot.boundingBox())?.width ?? 0)
    .toBeLessThanOrEqual(fitWidth + 1);
});

test('vehicles tab list text is readable in dark mode', async ({ page }) => {
  await page.goto('/');
  await expectAuthenticatedTabShell(page);

  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
    localStorage.setItem('ui-theme', 'dark');
  });

  await page.getByRole('button', { name: /^Vehicles$/i }).click();
  await expect(page.getByRole('heading', { name: /^Vehicles$/i })).toBeVisible();

  const sampleText = page.getByText(/@/i).first().or(page.getByText(/no vehicles/i));
  await expect(sampleText).toBeVisible({ timeout: 15_000 });

  const textColor = await page
    .getByRole('heading', { name: /^Vehicles$/i })
    .evaluate((el) => getComputedStyle(el).color);
  expect(textColor).not.toMatch(/^rgba?\(0,\s*0,\s*0/i);
});