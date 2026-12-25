import { expect, test, type Page } from '@playwright/test';
import { open } from './driver';
/** Builds a map scene on its own, with sprites whose shape the test controls. */
const setup = (page: Page) => page.evaluate(async () => {
  const load = (p: string): Promise<any> => import(/* @vite-ignore */ p), G = await load('/src/core/game.ts'), { WorldScene } = await load('/src/scenes/worldScene.ts'), { art } = (window as any).__lmk, real = art.sprite.bind(art), s = G.newGame(3);
  Object.assign(window, { __t: { WorldScene, art, real, s, box: (m: any) => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; return { w: +(b.max.x - b.min.x).toFixed(3), h: +(b.max.y - b.min.y).toFixed(3) }; } } });
});
test('ảnh trước và sau khác tỉ lệ không bị méo', async ({ page }) => {
  await open(page); await setup(page);
  const r = await page.evaluate(async () => { const { WorldScene, art, real, s, box } = (window as any).__t; art.sprite = async (k: string) => { const q = await real(k); return k.endsWith('map_front') ? { ...q, aspect: 1, k: 1 } : k.endsWith('map_back') ? { ...q, aspect: 0.5, k: 1 } : q; };
    const w = new WorldScene(s); await w.load(); w.face('front', false); const a = box(w.heir); w.face('back', false); const b = box(w.heir); w.face('front', false); const c = box(w.heir); w.dispose(); art.sprite = real; return { a, b, c }; });
  expect(r).toEqual({ a: { w: 1, h: 1 }, b: { w: 0.5, h: 1 }, c: { w: 1, h: 1 } });
});
test('hệ số cỡ của ảnh có tác dụng với quái trên bản đồ', async ({ page }) => {
  await open(page); await setup(page);
  const r = await page.evaluate(async () => { const { WorldScene, art, real, s, box } = (window as any).__t; art.sprite = async (k: string) => { const q = await real(k); return k.startsWith('enemies/') ? { ...q, aspect: 1, k: 0.5 } : q; };
    const w = new WorldScene(s); await w.load(); await new Promise((q) => setTimeout(q, 200)); const l = [...w.roam.values()].map((o: any) => box(o.mesh)); w.dispose(); art.sprite = real; return l; });
  expect(r.length).toBeGreaterThan(0); for (const b of r) expect(b).toEqual({ w: 0.5, h: 0.5 });
});
test('đóng bản đồ khi ảnh quái còn đang tải thì ảnh vẫn được trả lại', async ({ page }) => {
  await open(page); await setup(page);
  const r = await page.evaluate(async () => { const { WorldScene, art, real, s } = (window as any).__t; const before = art.loaded; let go!: () => void; const gate = new Promise<void>((q) => { go = q; }); let asked = 0; art.sprite = async (k: string) => { if (k.startsWith('enemies/')) { asked++; await gate; } return real(k); };
    const w = new WorldScene(s); await w.load(); w.dispose(); go(); await new Promise((q) => setTimeout(q, 400)); art.sprite = real; return { asked, left: art.loaded - before }; });
  expect(r.asked).toBeGreaterThan(0); expect(r.left).toBe(0);
});
