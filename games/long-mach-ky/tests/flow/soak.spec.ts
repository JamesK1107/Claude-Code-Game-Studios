import { expect, test } from '@playwright/test';
import { open } from './driver';
test('ra vào bản đồ và trận 10 lần không rò rỉ bộ nhớ đồ họa', async ({ page }) => {
  const bad = await open(page); const r = await page.evaluate(async () => {
    const G = await import('/src/core/game.ts' as string), W = await import('/src/ui/world.ts' as string), B = await import('/src/ui/battle.ts' as string), { app, stage, art } = (window as any).__lmk, s = G.newGame(5); app.s = s; app.slot = '3'; s.flags.prologue = true; const wait = (n: number) => new Promise((q) => setTimeout(q, n)), out: number[][] = [];
    for (let i = 0; i < 10; i++) { void B.playBattle(G.dungeonFight('gold', 1)); await wait(1100); W.showWorld(); await wait(900); const m = stage.renderer.info.memory; out.push([m.textures, m.geometries, art.loaded]); } return out; });
  console.log(JSON.stringify(r)); expect(r[9][0]).toBeLessThanOrEqual(r[2][0] + 2); expect(r[9][1]).toBeLessThanOrEqual(r[2][1] + 4); expect(r[9][2]).toBeLessThanOrEqual(r[2][2] + 1); expect(bad).toEqual([]);
});
