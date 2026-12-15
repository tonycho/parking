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
      const cs = getComputedStyle(el);
      return {
        shared: Boolean(el.closest('[data-app-field]')),
        multiline: el.tagName === 'TEXTAREA',
        height: el.getBoundingClientRect().height,
        radius: parseFloat(cs.borderTopLeftRadius || '0'),
        borderWidth: parseFloat(cs.borderTopWidth || '0'),
      };
    }),
  );

  expect(metrics.filter((m) => !m.shared)).toEqual([]);
  const radii = new Set(metrics.map((m) => Math.round(m.radius * 10) / 10));
  expect(radii.size).toBe(1);
  const singleLine = metrics.filter((m) => !m.multiline);
  if (singleLine.length >= 2) {
    const heights = singleLine.map((m) => Math.round(m.height));
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
  }
  metrics.forEach((m) => expect(m.borderWidth).toBeGreaterThan(0));
  await expect(page.locator('[class*="Mui"]')).toHaveCount(0);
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