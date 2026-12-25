import { expect, test } from '@playwright/test';
import { begin, open } from './driver';
test('thoại trong trận hiện cạnh người nói, tự tắt, không chặn trận', async ({ page }) => {
  const bad = await open(page, { speed: 1 }); await begin(page); for (let i = 0; i < 3; i++) { await page.locator(`.story[data-scene=c${i + 1}] .skip`).click(); } await page.locator('.sk').first().waitFor();
  await expect(page.locator('.talk')).toContainText('Phân công thế là công bằng'); await page.waitForTimeout(300); await page.screenshot({ path: 'test-results/shots/s14-talk.png' });
  expect(await page.locator('.sk:not(.off)').count()).toBeGreaterThan(0); await expect(page.locator('.talk')).toHaveCount(0, { timeout: 5000 }); expect(bad).toEqual([]);
});
