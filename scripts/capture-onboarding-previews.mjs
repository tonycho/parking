/**
 * Capture mobile screenshots for each onboarding step into public/onboarding/.
 * Prereqs: dev server on PLAYWRIGHT_BASE_URL, playwright auth (npx playwright test --project=setup).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import dotenv from 'dotenv';
import { chromium, devices } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(root, '.env.local') });
dotenv.config({ path: path.join(root, '.env') });

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:5173';
const authFile = path.join(root, 'playwright', '.auth', 'user.json');
const outDir = path.join(root, 'public', 'onboarding');

if (!fs.existsSync(authFile)) {
  console.error('Missing auth state. Run: npx playwright test --project=setup');
  process.exit(1);
}

async function dismissOnboarding(page) {
  const skip = page.getByRole('button', { name: /^skip$/i });
  if (await skip.isVisible({ timeout: 4000 }).catch(() => false)) {
    await skip.click();
    await skip.waitFor({ state: 'hidden', timeout: 10_000 }).catch(() => {});
  }
}

async function goMapTab(page) {
  await page.goto(`${baseURL}/`);
  await dismissOnboarding(page);
  await page.getByRole('heading', { name: /^Parking map$/i }).waitFor({ timeout: 30_000 });
  await page.waitForTimeout(400);
}

function tabScreenScroll(page) {
  return page.locator('.konsta-tab-screen-scroll').first();
}

function mapCard(page) {
  return page
    .locator('div.rounded-sm.border.border-weak.bg-primary')
    .filter({ has: page.getByRole('button', { name: /parking spot/i }).first() })
    .first();
}

const captures = {
  async map(page, outFile) {
    await goMapTab(page);
    const card = mapCard(page);
    await card.waitFor({ state: 'visible', timeout: 20_000 });
    await card.screenshot({ path: outFile, animations: 'disabled' });
  },
  async vehicles(page, outFile) {
    await page.goto(`${baseURL}/vehicles`);
    await dismissOnboarding(page);
    await page.getByRole('heading', { name: /^Vehicles$/i }).waitFor({ timeout: 30_000 });
    await page.waitForTimeout(400);
    await tabScreenScroll(page).screenshot({ path: outFile, animations: 'disabled' });
  },
  async violations(page, outFile) {
    await page.goto(`${baseURL}/violations`);
    await dismissOnboarding(page);
    await page.getByRole('heading', { name: /^Violations$/i }).waitFor({ timeout: 30_000 });
    await page.waitForTimeout(400);
    await tabScreenScroll(page).screenshot({ path: outFile, animations: 'disabled' });
  },
  async welcomeTeam(page, outFile) {
    await page.goto(`${baseURL}/users`);
    await dismissOnboarding(page);
    await page.getByRole('heading', { name: /^Users$/i }).waitFor({ timeout: 30_000 });
    const rows = page.locator('button').filter({ has: page.locator('span.truncate') });
    const count = await rows.count();
    for (let i = 0; i < Math.min(count, 6); i++) {
      const row = rows.nth(i);
      const text = (await row.innerText()).toLowerCase();
      if (!text.includes('@')) continue;
      await row.click();
      const welcome = page.getByText(/welcome team/i).first();
      if (await welcome.isVisible({ timeout: 5000 }).catch(() => false)) {
        await page.waitForTimeout(300);
        const editTitle = page.getByRole('heading').filter({ hasText: /@/i }).first();
        if (await editTitle.isVisible().catch(() => false)) {
          const sheet = editTitle.locator(
            'xpath=ancestor::*[contains(@class,"k-sheet")][1]',
          );
          await sheet.screenshot({ path: outFile, animations: 'disabled' });
          return;
        }
        await tabScreenScroll(page).screenshot({ path: outFile, animations: 'disabled' });
        return;
      }
      await page.keyboard.press('Escape').catch(() => {});
    }
    await tabScreenScroll(page).screenshot({ path: outFile, animations: 'disabled' });
  },
  async admin(page, outFile) {
    await page.goto(`${baseURL}/settings/notifications`);
    await dismissOnboarding(page);
    await page
      .getByRole('heading', { name: /^Notification settings$/i })
      .waitFor({ timeout: 30_000 });
    await page.waitForTimeout(400);
    await tabScreenScroll(page).screenshot({ path: outFile, animations: 'disabled' });
  },
  async done(page, outFile) {
    await goMapTab(page);
    await page.getByRole('link', { name: /^More$/i }).click({ timeout: 15_000 });
    const sheetTitle = page.getByRole('heading', { name: /^More$/i });
    await sheetTitle.waitFor({ timeout: 10_000 });
    await page.waitForTimeout(300);
    const sheet = sheetTitle.locator(
      'xpath=ancestor::*[contains(@class,"k-sheet") or contains(@class,"sheet")][1]',
    );
    await sheet.screenshot({ path: outFile, animations: 'disabled' });
  },
};

const browser = await chromium.launch();
const context = await browser.newContext({
  ...devices['Pixel 7'],
  storageState: authFile,
  locale: 'en-US',
});
const page = await context.newPage();
await page.addInitScript(() => {
  localStorage.setItem('ui-locale', 'en');
});

fs.mkdirSync(outDir, { recursive: true });

try {
  for (const id of Object.keys(captures)) {
    const outFile = path.join(outDir, `${id}-mobile.png`);
    await captures[id](page, outFile);
    console.log(`Wrote ${outFile}`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser.close();
}