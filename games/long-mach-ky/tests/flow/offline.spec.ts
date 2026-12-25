import { expect, test } from '@playwright/test';
test.skip(!process.env.URL, 'Chỉ chạy trên bản build: URL=http://localhost:4188 npx playwright test offline');
test('mở được khi mất mạng sau lần đầu', async ({ page, context }) => { await page.goto('/'); await page.locator('.startbtn').waitFor(); await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await page.locator('.startbtn').waitFor(); await page.waitForTimeout(600); await context.setOffline(true); await page.reload(); await expect(page.locator('.startbtn')).toBeVisible(); });
