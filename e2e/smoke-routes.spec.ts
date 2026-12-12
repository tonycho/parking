import { test, expect } from '@playwright/test';

import { blockOutboundSms } from './helpers/blockSms';
import { getE2ECredentials } from './helpers/auth';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.beforeEach(async ({ page }) => {
  await blockOutboundSms(page);
});

test.describe('authenticated smoke', () => {
  test('dashboard map loads', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('ParkSmart').first()).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.getByRole('button', { name: /parking spot/i }).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test('violations list loads', async ({ page }) => {
    await page.goto('/violations');
    await expect(page.getByRole('heading', { name: /violation/i }).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByPlaceholder(/search/i).first()).toBeVisible();
  });

  test('notification settings accordions load', async ({ page }) => {
    await page.goto('/settings/notifications');
    await expect(
      page.getByRole('heading', { name: /notification settings/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole('button', { name: /connection/i }).first()).toBeVisible();
  });

  test('vehicles park screen route renders', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/vehicles');
    await expect(page.getByPlaceholder(/search/i).first()).toBeVisible({ timeout: 15_000 });
    const actionsBtn = page.getByRole('button', { name: /actions/i }).first();
    test.skip(!(await actionsBtn.isVisible().catch(() => false)), 'no vehicles in catalog');
    await actionsBtn.click();
    await page.getByRole('button', { name: /park vehicle|change spot/i }).click();
    await expect(page).toHaveURL(/\/vehicles\/park\//, { timeout: 10_000 });
    await expect(page.getByRole('button').filter({ hasText: /^[A-Z0-9]/ }).first()).toBeVisible({
      timeout: 10_000,
    });
  });

  test('users arrival alerts sheet opens and dismisses', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/users');
    await expect(page.getByRole('heading', { name: /^Users$/i }).first()).toBeVisible({
      timeout: 15_000,
    });
    await page
      .getByRole('button')
      .filter({ hasText: /recent arrival alerts/i })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden({ timeout: 5_000 });
  });
});