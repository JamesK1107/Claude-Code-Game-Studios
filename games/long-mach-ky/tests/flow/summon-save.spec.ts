import { expect, test } from '@playwright/test';
import { open } from './driver';
test('kết quả quay đã nằm trong save trước khi màn gõ trống hiện ra, bấm dồn không quay hai lần', async ({ page }) => {
  await open(page);
  const r = await page.evaluate(async () => {
    const load = (p: string): Promise<any> => import(/* @vite-ignore */ p), G = await load('/src/core/game.ts'), U = await load('/src/ui/summon.ts'), A = await load('/src/ui/app.ts'), P = await load('/src/platform/storage.ts'), S = await load('/src/core/save.ts');
    const s = G.newGame(8, 'Quay'); s.flags.prologue = true; s.regions.phong_chau.done.push('shrine0'); s.bag.calls = 20; A.app.s = s; A.app.slot = '2'; await A.flush(); U.showSummon();
    const b = [...document.querySelectorAll<HTMLElement>('.summon .btn')].find((x) => x.textContent === 'Gọi 10 lượt')!; b.click(); b.click();
    while (!document.querySelector('.drumbtn')) await new Promise((q) => requestAnimationFrame(q));
    const f = await new Promise<any>((ok) => { const o = indexedDB.open('long-mach-ky', 1); o.onsuccess = () => { const q = o.result.transaction('saves').objectStore('saves').get('2'); q.onsuccess = () => ok(q.result); }; });
    void P; return { saved: S.unpack(f).summon.total, live: s.summon.total, boxes: document.querySelectorAll('.drumbtn').length };
  });
  expect(r).toEqual({ saved: 10, live: 10, boxes: 1 });
});
