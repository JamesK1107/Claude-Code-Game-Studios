import { expect, test } from '@playwright/test';
import { open } from './driver';
test('đột phá: chọn một tướng, đếm lượt trụ, thắng thì chọn thiên phú', async ({ page }) => {
  const bad = await open(page, { speed: 3, cutin: 'off' });
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), F = await import('/src/ui/flow.ts' as string), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; s.flags.prologue = true; for (const id of ['tam', 'nghe_da']) { G.addHero(s, id); s.team.push(id); } for (const id of s.team) s.heroes[id].step = 20; s.heir.step = 9; s.regions.phong_chau.nail = true; void F.fight(G.trialFight(s)); });
  await page.getByText('Chọn một tướng đi cùng Long Hoàng.').waitFor(); await page.screenshot({ path: 'test-results/shots/s03-prep.png' });
  await page.locator('.teampick .grid.small > *').nth(2).click(); await page.locator('.row.end.sticky .btn').last().click();
  await page.locator('.sk').first().waitFor({ timeout: 20000 }); await expect(page.locator('.ubar.ally')).toHaveCount(2);
  await expect(page.getByText(/Trụ \d\/8 lượt/)).toBeVisible(); await page.screenshot({ path: 'test-results/shots/s03-battle.png' });
  await page.locator('.bmenu .btn', { hasText: 'Tự động' }).click();
  await page.getByRole('button', { name: 'Tiếp tục' }).click({ timeout: 60000 }); await page.getByText('Trống Đầy').waitFor(); await expect(page.getByText('Chân Đất')).toBeVisible();
  await page.waitForTimeout(1500); await expect(page.getByText('Chọn một thiên phú, không đổi lại được')).toHaveCount(1); await page.screenshot({ path: 'test-results/shots/s03-trait.png' }); expect(bad).toEqual([]);
});
test('Long Hoàng nâng vũ khí của mình', async ({ page }) => {
  const bad = await open(page); await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), W = await import('/src/ui/world.ts' as string), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; s.bag.tinh_thach = 9; s.heir.wp = 1; W.showHeir(); });
  await page.getByRole('tab', { name: 'Vũ khí' }).click(); await page.getByRole('button', { name: 'Nâng cấp' }).click(); await expect(page.locator('.weapon b').first()).toHaveText('Chổi của Mão +2'); await page.screenshot({ path: 'test-results/shots/s11-heir.png' }); expect(bad).toEqual([]);
});
