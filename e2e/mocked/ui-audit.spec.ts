import fs from 'node:fs';
import path from 'node:path';

import { expect, test, type Page, type TestInfo } from '@playwright/test';

import { installMockBackend } from './mockSupabase';

const SCREEN_DIR = process.env.UI_AUDIT_SCREEN_DIR ?? 'test-results/ui-audit';

/** Raw Tailwind palette colors that should be semantic tokens (map spot status colors are allowed). */
const RAW_COLOR =
  /\b(?:bg|text|border)-(?:gray|slate|zinc)-\d{2,3}\b|\b(?:bg|text|border)-red-(?:50|100|200|300|400|700|800|900)\b|\b(?:bg|text|border)-blue-(?:50|600|700|800|900)\b|\b(?:bg|text|border)-(?:green|yellow)-(?:50|100|200|600|800)\b/;

type Finding = { rule: string; detail: string };

async function shot(page: Page, info: TestInfo, name: string) {
  const dir = path.join(SCREEN_DIR, info.project.name);
  fs.mkdirSync(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${name}.png`) });
}

/** Static rules every screen must pass. */
async function audit(page: Page): Promise<Finding[]> {
  return page.evaluate((rawColorSource) => {
    const rawColor = new RegExp(rawColorSource);
    const findings: { rule: string; detail: string }[] = [];
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none';
    };
    const label = (el: Element) =>
      (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 40);

    for (const el of Array.from(document.querySelectorAll('button, a[href], [role="button"]'))) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius || '0');
      const isPill = radius >= Math.min(r.width, r.height) / 2 - 1;
      // Konsta shell controls (tab bar, segmented, navbar back) follow Material shapes.
      const inKonstaShell = el.closest('.k-tabbar, .k-segmented, .k-navbar, [class*="k-tabbar"], nav');
      if (!isPill && radius > 4.5 && !inKonstaShell) {
        findings.push({ rule: 'button-radius', detail: `${label(el)} (${radius}px)` });
      }
    }

    for (const el of Array.from(document.querySelectorAll('[class]'))) {
      const cls = typeof el.className === 'string' ? el.className : '';
      const m = cls.match(rawColor);
      if (m && visible(el)) findings.push({ rule: 'raw-color', detail: `${m[0]} on ${label(el)}` });
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = (n.textContent ?? '').trim();
      if (/^[a-z][a-zA-Z]+\.[a-z][a-zA-Z.]+\b/.test(text) && n.parentElement && visible(n.parentElement)) {
        findings.push({ rule: 'i18n-key', detail: text.slice(0, 60) });
      }
    }

    for (const el of Array.from(document.querySelectorAll('tbody tr'))) {
      if (!visible(el)) continue;
      let node: Element | null = el;
      let bg = 'rgba(0, 0, 0, 0)';
      while (node && (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) {
        bg = getComputedStyle(node).backgroundColor;
        node = node.parentElement;
      }
      const [r, g, b] = (bg.match(/\d+/g) ?? ['255', '255', '255']).map(Number);
      const dark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 80;
      if (dark && !document.documentElement.classList.contains('dark')) {
        findings.push({ rule: 'table-row-surface', detail: `dark row background ${bg}` });
        break;
      }
    }

    const fields = Array.from(document.querySelectorAll('[data-app-field] input, [data-app-field] select')).filter(visible);
    const heights = new Set(fields.map((el) => Math.round(el.getBoundingClientRect().height)));
    const radii = new Set(fields.map((el) => getComputedStyle(el).borderTopLeftRadius));
    if (heights.size > 1) findings.push({ rule: 'field-height', detail: [...heights].join(', ') });
    if (radii.size > 1) findings.push({ rule: 'field-radius', detail: [...radii].join(', ') });
    if (document.querySelector('[class*="Mui"]')) findings.push({ rule: 'mui-present', detail: 'MUI class found' });

    for (const el of Array.from(document.querySelectorAll('[role="dialog"]'))) {
      if (!el.querySelector('h2')) findings.push({ rule: 'dialog-title', detail: 'dialog without h2 header' });
    }
    return findings;
  }, RAW_COLOR.source);
}

async function expectClean(page: Page, info: TestInfo, name: string) {
  await page.waitForTimeout(400);
  await shot(page, info, name);
  const findings = await audit(page);
  expect(findings, `${name}: ${JSON.stringify(findings, null, 2)}`).toEqual([]);
}

async function openTab(page: Page, route: string, heading: RegExp) {
  await page.goto(route);
  await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await installMockBackend(page);
  page.on('dialog', (d) => {
    throw new Error(`Native browser dialog used: "${d.message()}" — use ConfirmSheet`);
  });
});

test('tab titles share one style', async ({ page }) => {
  const sizes: string[] = [];
  for (const [route, h] of [
    ['/', /map|parking/i],
    ['/vehicles', /vehicles/i],
    ['/violations', /violations/i],
    ['/users', /users/i],
    ['/settings/notifications', /notification/i],
  ] as const) {
    await openTab(page, route, h);
    const h1 = page.getByRole('heading', { level: 1 }).first();
    sizes.push(await h1.evaluate((el) => `${getComputedStyle(el).fontSize}/${getComputedStyle(el).fontWeight}`));
  }
  expect(new Set(sizes).size, sizes.join(', ')).toBe(1);
});

test('map', async ({ page }, info) => {
  await openTab(page, '/', /map|parking/i);
  await expect(page.getByText('A1', { exact: true }).first()).toBeVisible();
  await expectClean(page, info, '01-map');

  await page.getByRole('button', { name: /view map image/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectClean(page, info, '02-map-image-sheet');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('button', { name: /reset all/i }).click();
  const confirm = page.getByRole('dialog');
  await expect(confirm.getByRole('button', { name: /^reset$/i })).toBeVisible();
  await expectClean(page, info, '03-map-reset-confirm');
  await confirm.getByRole('button', { name: /cancel/i }).click();
});

test('vehicles', async ({ page }, info) => {
  await openTab(page, '/vehicles', /vehicles/i);
  await expect(page.getByText('ABC1234').locator('visible=true').first()).toBeVisible();
  await expectClean(page, info, '10-vehicles');

  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: /add vehicle/i }).click();
    await expect(page.getByRole('dialog').getByRole('heading', { name: /register vehicle/i })).toBeVisible();
    await expectClean(page, info, '11-vehicle-add-sheet');
    await page.keyboard.press('Escape');

    await page.getByRole('row').nth(1).getByRole('button', { name: /delete/i }).click();
  } else {
    await page.getByText('ABC1234').locator('visible=true').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectClean(page, info, '11-vehicle-actions-sheet');
    await page.getByRole('dialog').getByRole('button', { name: /^delete$/i }).click();
  }
  const confirm = page.getByRole('dialog').filter({ hasText: /delete vehicle/i });
  await expect(confirm).toBeVisible();
  await expectClean(page, info, '12-vehicle-delete-confirm');
});

test('violations', async ({ page }, info) => {
  await openTab(page, '/violations', /violations/i);
  await expectClean(page, info, '20-violations');

  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: /record violation/i }).click();
    await expect(page.getByRole('dialog').getByRole('heading', { name: /record/i })).toBeVisible();
    await expectClean(page, info, '21-violation-record-sheet');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /view history/i }).first().click();
  } else {
    await page.getByText(/XYZ.?9876/).first().click();
    await expect(page).toHaveURL(/violations\/history/);
  }
  await expect(page.getByText(/violation #2|#2/i).first()).toBeVisible();
  await expectClean(page, info, '22-violation-history');

  await page.getByRole('button', { name: /delete violation/i }).first().click();
  await expect(page.getByRole('dialog').filter({ hasText: /delete violation/i })).toBeVisible();
  await expectClean(page, info, '23-violation-delete-confirm');
});

test('users', async ({ page }, info) => {
  await openTab(page, '/users', /users/i);
  await expectClean(page, info, '30-users');
  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: /^edit admin@example\.com$/i }).click();
  } else {
    await page.getByText('Admin User').first().click();
  }
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('heading', { name: /edit user/i })).toBeVisible();
  await expect(sheet.locator('[data-app-field]').first()).toBeVisible();
  expect(await sheet.locator('input:not([type=hidden]), select, textarea').evaluateAll((els) =>
    els.filter((el) => !el.closest('[data-app-field]')).length,
  )).toBe(0);
  await expectClean(page, info, '31-user-edit-sheet');
});

test('notification settings', async ({ page }, info) => {
  await openTab(page, '/settings/notifications', /notification/i);
  const native = await page
    .locator('main input:not([type=checkbox]):not([type=hidden]), main select, main textarea, input[type=time], input[type=tel]')
    .evaluateAll((els) => els.filter((el) => !el.closest('[data-app-field]')).length);
  expect(native, 'form fields outside the shared AppForm style').toBe(0);
  await expectClean(page, info, '40-notifications');
});

test('login', async ({ page }, info) => {
  await page.addInitScript(() => window.localStorage.removeItem('sb-mock-auth-token'));
  await page.goto('/login');
  await expect(page.locator('[data-testid="app-form-field"]')).toHaveCount(2);
  await expectClean(page, info, '00-login');
});

test('task forms', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'task routes are the phone flow');
  await page.goto('/vehicles/new');
  await expect(page.locator('#vehicle-license-plate')).toBeVisible();
  await expectClean(page, info, '13-vehicle-new');
  await page.goto('/spot/spot-1');
  await expect(page.locator('#vehicle-color')).toBeVisible();
  await expect(page.locator('#vehicle-color')).toHaveValue('Silver');
  await expectClean(page, info, '14-spot-vehicle');
  await page.goto('/violations/new');
  await expect(page.locator('[data-testid="app-form-field"]').first()).toBeVisible();
  await expectClean(page, info, '24-violation-new');
});
