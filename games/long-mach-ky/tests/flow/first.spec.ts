import { expect, test } from '@playwright/test';
import { battle, begin, open, skipStory } from './driver';
const shot = (n: string) => ({ path: `test-results/shots/${n}.png` });
test('mười phút đầu: truyện, trận đầu, bản đồ, miếu, gọi 10, lưu lại', async ({ page }) => {
  const bad = await open(page); await begin(page); await skipStory(page);
  await page.locator('.sk').first().waitFor(); await page.screenshot(shot('01-battle')); expect(await battle(page)).toBe('Chiến thắng'); await page.screenshot(shot('02-result')); await page.getByRole('button', { name: 'Tiếp tục' }).click(); await skipStory(page);
  await page.locator('.world').waitFor(); await page.waitForTimeout(1200); await page.screenshot(shot('03-world'));
  for (let i = 0; i < 6 && !(await page.evaluate(() => (window as any).__lmk.app.s.regions.phong_chau.done.includes('shrine0'))); i++) {
    if (await page.locator('.pin.aim').isVisible()) await page.locator('.pin.aim').click(); else await page.locator('.objective').click(); if (await page.locator('.gobar .btn').first().isVisible().catch(() => false)) await page.locator('.gobar .btn').first().click();
    const go = page.getByRole('button', { name: 'Vào trận' }); await go.waitFor({ timeout: 15000 }); if (i === 0) await page.screenshot(shot('04-prep')); await go.click(); const r = await battle(page); expect(r).toBe('Chiến thắng'); await page.getByRole('button', { name: 'Tiếp tục' }).click(); await page.waitForTimeout(1900); await page.screenshot(shot('05-bloom')); await skipStory(page);
  }
  await page.locator('.nav', { hasText: 'Gọi hồn' }).click(); await page.screenshot(shot('06-summon')); await page.getByRole('button', { name: 'Gọi 10 lượt miễn phí' }).click();
  for (let i = 0; i < 3; i++) await page.locator('.drumbtn').click(); await page.waitForTimeout(1300); await page.screenshot(shot('07-reveal')); await page.locator('.reveal .skip').click(); await page.waitForTimeout(800); await page.screenshot(shot('08-ten')); await page.getByRole('button', { name: 'Xong' }).click();
  const n = await page.evaluate(() => Object.keys((window as any).__lmk.app.s.heroes).length); expect(n).toBeGreaterThan(3);
  await page.waitForTimeout(900); await page.reload(); await page.locator('.startbtn').click(); await page.getByRole('button', { name: 'Chơi tiếp' }).click(); await page.locator('.world').waitFor(); expect(await page.evaluate(() => Object.keys((window as any).__lmk.app.s.heroes).length)).toBe(n);
  expect(bad).toEqual([]);
});
