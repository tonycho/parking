import { test, expect } from '@playwright/test';

import { getE2ECredentials } from './helpers/auth';
import { expectAuthenticatedTabShell } from './helpers/authenticatedShell';
import { blockOutboundSms } from './helpers/blockSms';

test.beforeAll(() => {
  if (!getE2ECredentials()) {
    test.skip();
  }
});

test.beforeEach(async ({ page }) => {
  await blockOutboundSms(page);
});

test('users mobile shows large title and search', async ({ page }) => {
  await page.goto('/users');
  await expectAuthenticatedTabShell(page);

  await expect(page.getByRole('heading', { name: /^Users$/i })).toHaveCount(1);
  await expect(page.getByPlaceholder(/search by name, email, phone/i)).toBeVisible();
});