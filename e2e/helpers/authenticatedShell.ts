import { expect, type Page } from '@playwright/test';

/** Tab root loaded (mobile Konsta shell). */
export async function expectAuthenticatedTabShell(page: Page) {
  await expect(page.getByRole('link', { name: /^(Map|地圖)$/i })).toBeVisible({ timeout: 30_000 });
}