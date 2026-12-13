import { test, expect } from '@playwright/test';

import { blockOutboundSms } from './helpers/blockSms';
import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.beforeEach(async ({ page }) => {
  await blockOutboundSms(page);
});

test.describe('authenticated smoke', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('spot vehicle screen has no nested anchor console errors', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto('/');
    await expectAuthenticatedTabShell(page);
    const spot = page.getByRole('button', { name: /parking spot/i }).first();
    await spot.waitFor({ state: 'visible', timeout: 20_000 });
    await spot.click();
    await expect(page).toHaveURL(/\/spot\//, { timeout: 15_000 });
    await expect(page.getByLabel(/license plate/i).or(page.locator('#vehicle-license-plate'))).toBeVisible({
      timeout: 15_000,
    });

    const nestedAnchor = consoleErrors.some(
      (text) =>
        text.includes('cannot be a descendant of') ||
        text.includes('validateDOMNesting') ||
        text.includes('<a> cannot appear as a descendant of <a>'),
    );
    expect(nestedAnchor).toBe(false);
  });

  test('dashboard map loads', async ({ page }) => {
    await page.goto('/');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Parking map$/i })).toHaveCount(1);
    await expect(page.getByRole('button', { name: /parking spot/i }).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test('violations list loads', async ({ page }) => {
    await page.goto('/violations');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Violations$/i })).toHaveCount(1);
    await expect(page.getByPlaceholder(/search/i).first()).toBeVisible();
  });

  test('notification settings accordions load', async ({ page }) => {
    await page.goto('/settings/notifications');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Notification settings$/i })).toHaveCount(1);
    await expect(page.getByRole('button', { name: /connection/i }).first()).toBeVisible();
  });

  test('vehicles park screen route renders', async ({ page }) => {
    await page.goto('/vehicles');
    await expectAuthenticatedTabShell(page);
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
    await page.goto('/users');
    await expectAuthenticatedTabShell(page);
    await expect(page.getByRole('heading', { name: /^Users$/i })).toHaveCount(1);
    await page
      .getByRole('button')
      .filter({ hasText: /recent arrival alerts/i })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden({ timeout: 5_000 });
  });
});