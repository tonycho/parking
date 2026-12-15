import { expect, test, type Page } from '@playwright/test';

import { installMockBackend } from './mockSupabase';

/**
 * Guards against "render → loading → render again": once real content is on screen, no
 * full-screen loader or skeleton may replace it (initial load, tab switches, refocus).
 */
async function recordTimeline(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __timeline: string[] };
    w.__timeline = [];
    const state = () => {
      const text = document.body?.innerText ?? '';
      if (document.querySelector('[data-testid="tab-route-fallback"]')) return 'skeleton';
      if (document.querySelector('.animate-pulse') && /Loading/.test(text)) return 'loader';
      if (document.querySelector('main') && text.trim().length > 0) return 'content';
      return 'blank';
    };
    const push = () => {
      const s = state();
      if (w.__timeline[w.__timeline.length - 1] !== s) w.__timeline.push(s);
    };
    new MutationObserver(push).observe(document, { subtree: true, childList: true, characterData: true });
  });
}

function timeline(page: Page) {
  return page.evaluate(() => (window as unknown as { __timeline: string[] }).__timeline);
}

function assertNoRegression(steps: string[]) {
  const firstContent = steps.indexOf('content');
  expect(firstContent, `timeline: ${steps.join(' → ')}`).toBeGreaterThanOrEqual(0);
  const after = steps.slice(firstContent);
  expect(after.filter((s) => s !== 'content'), `timeline: ${steps.join(' → ')}`).toEqual([]);
}

test('dashboard first paint has data and never falls back to a loader', async ({ page }) => {
  await installMockBackend(page);
  await recordTimeline(page);
  await page.goto('/');
  // Spots are on the first content paint (no empty placeholder lot first).
  await expect(page.getByText('A1', { exact: true }).first()).toBeVisible();

  // Simulate the tab regaining focus (Supabase re-emits auth events here).
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
  });
  await page.waitForTimeout(800);

  // Tab switches: chunks are preloaded / navigation is a transition, so no skeleton flash.
  for (const path of ['/vehicles', '/violations', '/']) {
    await page.evaluate((p) => {
      window.history.pushState({}, '', p);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }, path);
    await page.waitForTimeout(600);
  }

  assertNoRegression(await timeline(page));
});

test('first spot tap opens the form without loading code or data', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'spot taps open a task page on phones');
  await installMockBackend(page);
  await page.goto('/');
  await expect(page.getByText('A4', { exact: true }).first()).toBeVisible();
  // Let idle preloading (task page chunks + violations) finish.
  await page.waitForLoadState('networkidle');

  const lateRequests: string[] = [];
  page.on('request', (req) => {
    const url = req.url();
    if (/\.(js|tsx?)(\?|$)/.test(url) || url.includes('/rest/v1/violations')) lateRequests.push(url);
  });

  await page.getByText('A4', { exact: true }).first().click();
  await expect(page).toHaveURL(/\/spot\//);
  await expect(page.locator('input[name="licensePlate"]')).toBeVisible();
  expect(lateRequests, lateRequests.join('\n')).toEqual([]);
});
