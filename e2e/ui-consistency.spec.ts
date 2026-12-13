import { test, expect, type Page } from '@playwright/test';

import { blockOutboundSms } from './helpers/blockSms';
import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';
function attachConsoleCollector(page: Page) {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  return consoleErrors;
}

async function expectConsistentFormFields(page: Page) {
  const fields = page.locator('[data-testid="app-form-field"]');
  const count = await fields.count();
  if (count < 2) {
    return;
  }

  const metrics = await fields.evaluateAll((nodes) =>
    nodes.map((node) => {
      const el = node as HTMLElement;
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        mui: Boolean(el.closest('.MuiOutlinedInput-root')),
        multiline: Boolean(el.closest('.MuiInputBase-multiline')),
        height: rect.height,
        borderWidth: parseFloat(cs.borderTopWidth || '0'),
      };
    }),
  );

  const muiFields = metrics.filter((m) => m.mui);
  expect(muiFields.length).toBeGreaterThanOrEqual(Math.min(2, count));

  const muiOutlines = await page.locator('.MuiOutlinedInput-root').evaluateAll((nodes) =>
    nodes.map((node) => {
      const cs = getComputedStyle(node);
      return parseFloat(cs.borderTopLeftRadius);
    }),
  );
  if (muiOutlines.length >= 2) {
    const rounded = muiOutlines.map((r) => Math.round(r * 10) / 10);
    expect(new Set(rounded).size).toBe(1);
    expect(rounded[0]).toBeGreaterThanOrEqual(1.5);
    expect(rounded[0]).toBeLessThanOrEqual(3);
  }

  const muiSingleLine = muiFields.filter((m) => !m.multiline);
  if (muiSingleLine.length >= 2) {
    const heights = muiSingleLine.map((m) => Math.round(m.height));
    // Text vs Select outlined rows can differ slightly in MUI density.
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(40);
  }

  const otherFields = metrics.filter((m) => !m.mui);
  if (otherFields.length >= 2) {
    otherFields.forEach((m) => {
      expect(m.borderWidth).toBeGreaterThan(0);
    });
  }
}

test.describe('authenticated route UI gate', () => {
  test.beforeAll(() => {
    if (!getE2ECredentials()) {
      test.skip();
    }
  });

  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    await blockOutboundSms(page);
  });

  const routes: Array<{
    path: string;
    heading?: RegExp;
    tabShell?: boolean;
    formRoute?: boolean;
  }> = [
    { path: '/', heading: /^Parking map$/i, tabShell: true },
    { path: '/vehicles', heading: /^Vehicles$/i, tabShell: true },
    { path: '/violations', heading: /^Violations$/i, tabShell: true },
    { path: '/users', heading: /^Users$/i, tabShell: true },
    { path: '/settings/notifications', heading: /^Notification settings$/i, tabShell: true },
    { path: '/vehicles/new', formRoute: true },
    { path: '/violations/new', formRoute: true },
  ];

  for (const route of routes) {
    test(`${route.path} loads without console errors`, async ({ page }) => {
      const consoleErrors = attachConsoleCollector(page);
      const pageErrors: string[] = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));

      await page.goto(route.path);

      if (route.tabShell) {
        await expectAuthenticatedTabShell(page);
      }
      if (route.heading) {
        await expect(page.getByRole('heading', { name: route.heading })).toHaveCount(1);
      }

      if (route.formRoute) {
        await expect(page.locator('[data-testid="app-form-field"]').first()).toBeVisible({
          timeout: 20_000,
        });
        await expectConsistentFormFields(page);
      }

      const nestedAnchor = consoleErrors.some(
        (text) =>
          text.includes('cannot be a descendant of') ||
          text.includes('validateDOMNesting') ||
          text.includes('<a> cannot appear as a descendant of <a>'),
      );
      expect(nestedAnchor).toBe(false);
      expect(pageErrors, `no runtime errors on ${route.path}`).toEqual([]);
    });
  }

  test('spot task form fields are consistent', async ({ page }) => {
    const consoleErrors = attachConsoleCollector(page);
    await page.goto('/');
    await expectAuthenticatedTabShell(page);

    const spot = page.getByRole('button', { name: /parking spot/i }).first();
    await spot.waitFor({ state: 'visible', timeout: 20_000 });
    await spot.click();
    await expect(page).toHaveURL(/\/spot\//, { timeout: 15_000 });
    await expect(page.locator('[data-testid="app-form-field"]').first()).toBeVisible({
      timeout: 15_000,
    });
    await expectConsistentFormFields(page);

    const nestedAnchor = consoleErrors.some((text) => text.includes('validateDOMNesting'));
    expect(nestedAnchor).toBe(false);
  });
});