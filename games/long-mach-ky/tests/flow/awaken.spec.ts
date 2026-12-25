import { expect, test } from '@playwright/test';
import { open } from './driver';
test('thức tỉnh ba bậc: màn hình tướng, hào quang và câu hô trong trận', async ({ page }) => {
  const bad = await open(page, { speed: 1, cutin: 'full' });
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), H = await import('/src/ui/heroes.ts' as string), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; s.flags.prologue = true; for (const id of ['tam', 'thanh_giong']) { G.addHero(s, id); s.team.push(id); } for (const id of s.team) s.heroes[id].step = 20; Object.assign(s.bag, { linh_moc: 99, linh_thuy: 99, linh_hai: 99 }); s.shards.tam = 40; H.showHero('tam', 3); });
  for (const n of [1, 2, 3]) { await page.getByRole('button', { name: 'Thức tỉnh', exact: true }).click(); await expect(page.locator('.tier.got')).toHaveCount(n); if (n === 1) await page.screenshot({ path: 'test-results/shots/s04-tiers.png' }); }
  await expect(page.getByText('Cô Tấm Quả Thị').first()).toBeVisible();
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), B = await import('/src/ui/battle.ts' as string); (window as any).__lmk.app.s.team = ['tam', 'thanh_giong']; void B.playBattle({ ...G.dungeonFight('gold', 1), level: 25 }); });
  await page.locator('.sk').first().waitFor(); const turn = async (): Promise<boolean> => page.evaluate(() => (window as any).__battle.current?.ref === 'tam');
  for (let i = 0; i < 9 && !(await turn()); i++) { await page.keyboard.press('1'); await page.keyboard.press('Enter'); await page.waitForTimeout(900); await page.locator('.sk').first().waitFor(); }
  expect(await turn()).toBe(true); await page.evaluate(() => { (window as any).__battle.fire = 8; }); await page.keyboard.press('1'); await page.waitForTimeout(200); await page.screenshot({ path: 'test-results/shots/s04-aura.png' }); await page.keyboard.press('3'); await page.keyboard.press('Enter');
  await expect(page.locator('.cutin q')).toHaveText('Giết ta mấy lần rồi, đếm chưa?'); await page.waitForTimeout(250); await page.screenshot({ path: 'test-results/shots/s04-shout.png' }); expect(bad).toEqual([]);
});
