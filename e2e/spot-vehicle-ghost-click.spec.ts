import { test, expect } from '@playwright/test';

import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';
import { blockOutboundSms } from './helpers/blockSms';

const ACCENT_RGB = /79,\s*70,\s*229/i;

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.beforeEach(async ({ page }) => {
  await blockOutboundSms(page);
});

test.describe('spot vehicle form', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('occupied spot does not open model select after map tap', async ({ page }) => {
    await page.goto('/');
    await expectAuthenticatedTabShell(page);

    const occupiedSpot = page.getByRole('button', { name: /status:\s*occupied/i }).first();
    await occupiedSpot.waitFor({ state: 'visible', timeout: 20_000 });
    await occupiedSpot.click();

    await expect(page).toHaveURL(/\/spot\//, { timeout: 15_000 });
    const modelSelect = page.locator('#vehicle-model');
    await expect(modelSelect).toBeVisible({ timeout: 15_000 });

    await expect(page.getByRole('listbox')).toHaveCount(0);
    const borderColor = await modelSelect.evaluate((el) => getComputedStyle(el).borderColor);
    expect(borderColor).not.toMatch(ACCENT_RGB);

    const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
    expect(activeId).not.toBe('vehicle-model');

    await page.waitForTimeout(750);

    await expect(page.getByRole('listbox')).toHaveCount(0);
    const borderAfter = await modelSelect.evaluate((el) => getComputedStyle(el).borderColor);
    expect(borderAfter).not.toMatch(ACCENT_RGB);

    const activeIdAfterGhostWindow = await page.evaluate(() => document.activeElement?.id ?? '');
    expect(activeIdAfterGhostWindow).not.toBe('vehicle-model');
  });

  test('color field is a native select (OS picker on phones)', async ({ page }) => {
    await page.goto('/');
    await expectAuthenticatedTabShell(page);

    const spot = page.getByRole('button', { name: /parking spot/i }).first();
    await spot.waitFor({ state: 'visible', timeout: 20_000 });
    await spot.click();
    await expect(page).toHaveURL(/\/spot\//, { timeout: 15_000 });

    const colorSelect = page.locator('#vehicle-color');
    await expect(colorSelect).toBeVisible({ timeout: 15_000 });
    expect(await colorSelect.evaluate((el) => el.tagName)).toBe('SELECT');
    expect(await colorSelect.locator('option').count()).toBeGreaterThan(1);
  });

  test('contact suggestions anchor below contact field', async ({ page }) => {
    await page.goto('/');
    await expectAuthenticatedTabShell(page);

    const spot = page.getByRole('button', { name: /parking spot/i }).first();
    await spot.waitFor({ state: 'visible', timeout: 20_000 });
    await spot.click();
    await expect(page).toHaveURL(/\/spot\//, { timeout: 15_000 });

    const contactInput = page.locator('#vehicle-contact');
    await expect(contactInput).toBeVisible({ timeout: 15_000 });

    const existingContact = await contactInput.inputValue();
    const seed = existingContact && existingContact.length >= 2 ? existingContact : 'a';
    const partial = seed.slice(0, Math.min(4, seed.length));
    await contactInput.fill(partial);

    const suggestions = page.locator('[data-form-field-suggestions]');
    try {
      await suggestions.waitFor({ state: 'visible', timeout: 5_000 });
    } catch {
      test.skip(true, 'no contact suggestions for current seed data');
    }

    const anchorDelta = await contactInput.evaluate((contactEl) => {
      const panel = document.querySelector('[data-form-field-suggestions]');
      if (!panel) return 9999;
      const contactBox = contactEl.getBoundingClientRect();
      const panelBox = panel.getBoundingClientRect();
      return Math.abs(panelBox.top - contactBox.bottom);
    });
    expect(anchorDelta).toBeLessThan(24);
  });
});