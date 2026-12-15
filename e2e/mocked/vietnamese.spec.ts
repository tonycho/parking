import fs from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { installMockBackend } from './mockSupabase';

const SCREEN_DIR = process.env.UI_AUDIT_SCREEN_DIR ?? 'test-results/ui-audit';

test.beforeEach(async ({ page }) => {
  await installMockBackend(page);
  await page.addInitScript(() => window.localStorage.setItem('ui-locale', 'vi'));
});

test('Vietnamese locale renders every tab without raw keys', async ({ page }, info) => {
  const dir = path.join(SCREEN_DIR, info.project.name);
  fs.mkdirSync(dir, { recursive: true });

  for (const [route, heading, name] of [
    ['/', 'Bản đồ bãi đậu xe', 'vi-01-map'],
    ['/vehicles', 'Xe', 'vi-10-vehicles'],
    ['/violations', 'Vi phạm', 'vi-20-violations'],
    ['/users', 'Người dùng', 'vi-30-users'],
    ['/settings/notifications', 'Cài đặt thông báo', 'vi-40-notifications'],
  ] as const) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(dir, `${name}.png`) });

    const rawKeys = await page.evaluate(() => {
      const found: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const text = (n.textContent ?? '').trim();
        if (/^[a-z][a-zA-Z]+\.[a-z][a-zA-Z.]+\b/.test(text)) found.push(text.slice(0, 60));
      }
      return found;
    });
    expect(rawKeys, `${route} shows untranslated keys`).toEqual([]);
  }
});
