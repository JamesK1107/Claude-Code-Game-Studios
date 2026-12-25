import { expect, test } from '@playwright/test';
import { open } from './driver';
const shot = (n: string) => ({ path: `test-results/shots/${n}.png` });
test('từ lượt 70 hiện số lượt, hết lượt thì nói rõ vì sao thua', async ({ page }) => {
  const bad = await open(page, { auto: true, cutin: 'off' }); await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), F = await import('/src/ui/flow.ts' as string), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; s.flags.prologue = true; void F.fight(G.dungeonFight('gold', 1), { prep: false }); });
  await page.locator('.ord').first().waitFor(); await page.evaluate(() => { for (const u of (window as any).__battle.units) { u.stats.hp *= 1000; u.hp = u.stats.hp; if (u.side === 'enemy') u.stats.atk = 1; } });
  const count = page.locator('.bcount'); await page.waitForTimeout(1500); await expect(count).toBeHidden(); await page.evaluate(() => { (window as any).__battle.playerTurns = 64; }); await page.waitForTimeout(300); await expect(count).toBeHidden(); await expect(count).toHaveText(/^Lượt \d+\/100$/, { timeout: 40000 }); expect(Number((await count.innerText()).match(/\d+/)![0])).toBeGreaterThanOrEqual(70); await page.screenshot(shot('fb-turns'));
  await expect(page.locator('.dialog')).toContainText('Hết 100 lượt. Đội cần thêm sát thương.', { timeout: 30000 }); await page.waitForTimeout(400); await page.screenshot(shot('fb-timeout')); expect(bad).toEqual([]);
});
for (const [n, w, h] of [['4x3', 1024, 768], ['19.5x9', 844, 390], ['16x9', 1920, 1080]] as const) test.describe(n, () => {
  test.use({ viewport: { width: w, height: h } });
  test(`tên tầng dài nhất không dính vào số máu, tên người chơi dài không tràn (${n})`, async ({ page }) => {
    const bad = await open(page, { speed: 1 }); await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), W = await import('/src/ui/world.ts' as string), a = (window as any).__lmk.app, s = G.newGame(77, 'Hoàng Thượng Mỹ'); a.s = s; a.slot = '3'; s.flags.prologue = true; for (const id of ['son_tinh', 'truong_chi', 'mai_an_tiem', 'chu_cuoi']) { G.addHero(s, id); s.team.push(id); } for (const id of s.team) s.heroes[id].step = 36; s.heir.step = 18; s.regions.phong_chau.done.push('shrine0'); W.showWorld(); });
    await page.waitForTimeout(700); await page.screenshot(shot(`fb-name-${n}`)); expect(await page.evaluate(() => [...document.querySelectorAll('.nav')].filter((e) => { const r = e.getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || r.left < 0 || r.right > innerWidth; }).map((e) => e.textContent))).toEqual([]);
    await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), B = await import('/src/ui/battle.ts' as string); void B.playBattle({ ...G.dungeonFight('forge', 1), level: 34 }); }); await page.locator('.sk').first().waitFor(); await page.waitForTimeout(500); await page.screenshot(shot(`fb-tags-${n}`));
    const gaps = await page.evaluate(async () => { const { REALMS } = await import('/src/core/config.ts' as string), { stepShort } = await import('/src/core/realm.ts' as string), all = Array.from({ length: REALMS.length * 9 }, (_, i) => stepShort(i + 1)), long = [...document.querySelectorAll<HTMLElement>('.ubar small')], out: number[] = []; for (const t of all) { for (const e of long) { e.textContent = t; const b = e.parentElement!.querySelector('b')!; b.textContent = '123456'; out.push(b.getBoundingClientRect().left - e.getBoundingClientRect().right); } } return Math.min(...out); });
    expect(gaps).toBeGreaterThanOrEqual(3); await page.screenshot(shot(`fb-tags-max-${n}`)); expect(bad).toEqual([]);
  });
});
