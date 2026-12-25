import { expect, test } from '@playwright/test';
import { open } from './driver';
// Maps are random, so the first shrine may start off screen. The objective banner must still lead there.
test('miếu đầu tiên luôn tới được bằng thẻ Mục tiêu, kể cả khi nằm ngoài khung nhìn', async ({ page }) => {
  await open(page); let hidden = 0, n = 0;
  for (let seed = 1; seed <= 60 && (hidden < 3 || n < 6); seed++) {
    await page.evaluate(async (k) => { const G = await import('/src/core/game.ts' as string), W = await import('/src/ui/world.ts' as string), a = (window as any).__lmk.app, s = G.newGame(k * 977); a.s = s; a.slot = '3'; s.flags.prologue = true; W.showWorld(); }, seed);
    await page.waitForTimeout(350); const off = !(await page.locator('.pin.aim').isVisible()); if (!off && n - hidden >= 3) continue;
    n++; if (off) hidden++; await page.locator('.objective').click(); const go = page.locator('.gobar .btn').first(), prep = page.getByRole('button', { name: 'Vào trận' });
    await expect(go.or(prep).first()).toBeVisible(); if (await go.isVisible()) await go.click(); await expect(prep, `seed ${seed}`).toBeVisible({ timeout: 12000 }); await page.getByRole('button', { name: 'Để sau' }).click();
  }
  console.log(`đã thử ${n} bản đồ, ${hidden} bản đồ có miếu ngoài khung nhìn`); expect(hidden).toBeGreaterThan(0);
});
