import { expect, type Page } from '@playwright/test';

export async function expectLoginScreen(page: Page) {
  await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
  await expect(page.locator('#login-email')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#login-password')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Login$/i })).toBeVisible();
}

export async function fillLoginForm(page: Page, email: string, password: string) {
  await page.locator('#login-email').fill(email);
  await page.locator('#login-password').fill(password);
}

export async function submitLogin(page: Page) {
  await page.getByRole('button', { name: /^Login$/i }).click();
}