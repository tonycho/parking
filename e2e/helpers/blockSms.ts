import type { Page } from '@playwright/test';

/** Never send real SMS during E2E — block outbound notification/reminder POSTs. */
export async function blockOutboundSms(page: Page): Promise<void> {
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    if (req.method() !== 'POST') {
      await route.continue();
      return;
    }
    const url = req.url();
    const blocked =
      url.includes('test-sms') ||
      url.includes('send-reminder') ||
      (url.includes('/api/notifications/run') && !url.includes('preview'));
    if (blocked) {
      await route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ ok: false, error: 'E2E: outbound SMS blocked' }),
      });
      return;
    }
    await route.continue();
  });
}