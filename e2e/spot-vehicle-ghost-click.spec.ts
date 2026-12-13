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
    await expect(page.locator('#vehicle-model-label')).not.toHaveClass(/Mui-focused/);
    await expect(modelSelect).not.toHaveClass(/Mui-focused/);

    const borderColor = await modelSelect.evaluate((el) => {
      const outline = el.querySelector('.MuiOutlinedInput-notchedOutline');
      return outline ? getComputedStyle(outline).borderColor : '';
    });
    expect(borderColor).not.toMatch(ACCENT_RGB);

    const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
    expect(activeId).not.toBe('vehicle-model');

    await page.waitForTimeout(750);

    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(modelSelect).not.toHaveClass(/Mui-focused/);
    const borderAfter = await modelSelect.evaluate((el) => {
      const outline = el.querySelector('.MuiOutlinedInput-notchedOutline');
      return outline ? getComputedStyle(outline).borderColor : '';
    });
    expect(borderAfter).not.toMatch(ACCENT_RGB);

    const activeIdAfterGhostWindow = await page.evaluate(() => document.activeElement?.id ?? '');
    expect(activeIdAfterGhostWindow).not.toBe('vehicle-model');
  });

  test('color select menu anchors near the field', async ({ page }) => {
    await page.goto('/');
    await expectAuthenticatedTabShell(page);

    const vacantSpot = page
      .getByRole('button', { name: /status:\s*vacant|status:\s*available|status:\s*free/i })
      .first();
    const occupiedSpot = page.getByRole('button', { name: /status:\s*occupied/i }).first();
    const mapSpot = (await vacantSpot.isVisible().catch(() => false)) ? vacantSpot : occupiedSpot;
    await mapSpot.waitFor({ state: 'visible', timeout: 20_000 });
    await mapSpot.click();
    await expect(page).toHaveURL(/\/spot\//, { timeout: 15_000 });

    await page.waitForTimeout(800);

    const colorSelect = page.locator('#vehicle-color');
    await expect(colorSelect).toBeVisible({ timeout: 15_000 });
    await colorSelect.click();

    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible({ timeout: 5_000 });

    const anchorDelta = await colorSelect.evaluate((selectEl) => {
      const listEl = document.querySelector('[role="listbox"]');
      if (!listEl) return 9999;
      const selectBox = selectEl.getBoundingClientRect();
      const listBox = listEl.getBoundingClientRect();
      return Math.abs(listBox.top - selectBox.bottom);
    });
    expect(anchorDelta).toBeLessThan(120);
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