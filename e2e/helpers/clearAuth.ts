import type { Page } from '@playwright/test';

/** Clear Supabase session and other app storage (anonymous Playwright contexts). */
export async function clearAppStorage(page: Page) {
  await page.context().clearCookies();
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
}