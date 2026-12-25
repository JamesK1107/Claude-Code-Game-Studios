import { expect, test } from '@playwright/test';
import { open } from './driver';
test('Long Hoàng có thanh máu, ngã thì báo mất tiếng trống', async ({ page }) => {
  const bad = await open(page, { speed: 3, cutin: 'off' });
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), B = await import('/src/ui/battle.ts' as string), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; s.flags.prologue = true; for (const id of ['tam', 'nghe_da']) { G.addHero(s, id); s.team.push(id); } s.team = ['tam', 'nghe_da']; for (const id of s.team) s.heroes[id].step = 12; void B.playBattle(G.dungeonFight('gold', 1)); });
  await page.locator('.sk').first().waitFor(); await expect(page.locator('.ubar.heir .track')).toBeVisible(); await expect(page.locator('.fire.mute')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/shots/s02-heir.png' });
  await page.evaluate(() => { const b = (window as any).__battle, h = b.units.find((u: any) => u.heir); h.hp = 1; h.shield = 0; for (const id of ['burn', 'stake', 'poison']) h.statuses.push({ id, turns: 9, src: 0, v: 9999 }); });
  await page.locator('.bmenu .btn', { hasText: 'Tự động' }).click(); await page.locator('.fire.mute').waitFor({ timeout: 20000 }); await page.screenshot({ path: 'test-results/shots/s02-mute.png' }); expect(bad).toEqual([]);
});
