import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { open } from './driver';
const dir = mkdtempSync(join(tmpdir(), 'lmk-view-')), out = join(dir, 'out'), shot = (n: string) => ({ path: `test-results/shots/s12-${n}.png` });
test.beforeAll(() => { execFileSync('node', ['tests/samples.mjs', join(dir, 'in')]); execFileSync('node', ['tools/art.mjs', 'build'], { env: { ...process.env, ART_SRC: join(dir, 'in'), ART_OUT: out } }); });
test.afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const serve = (page: Page) => page.route(/\/art\/.+/, (r) => { const f = join(out, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*?\/art\//, ''))); return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: f.endsWith('json') ? 'application/json' : 'image/webp' }) : r.fulfill({ status: 404 }); });

test('trang xem ảnh: đúng cỡ, chung mặt đất, ghi rõ ảnh thật, mượn, tạm', async ({ page }) => {
  const bad: string[] = []; page.on('pageerror', (e) => bad.push(e.message)); await serve(page); await page.goto('/?art'); const row = (b: string) => page.locator(`[data-base="${b}"]`), cell = (k: string) => page.locator(`[data-key="${k}"]`);
  await expect(row('heir/male')).toBeVisible(); await row('heroes/thach_sanh').scrollIntoViewIfNeeded(); await expect(cell('heroes/thach_sanh/idle')).toContainText('Ảnh thật'); await expect(cell('heroes/thach_sanh/card')).toContainText('Ảnh thật'); await expect(cell('heir/male/idle')).toContainText('Hình tạm');
  await row('heroes/thanh_giong').scrollIntoViewIfNeeded(); await expect(cell('heroes/thanh_giong/attack')).toContainText('Mượn đứng'); await expect(cell('heroes/thanh_giong/card')).toContainText('Mượn đứng');
  const tall = (k: string) => cell(k).locator('img').evaluate((e) => e.getBoundingClientRect().height); expect((await tall('heroes/thanh_giong/idle')) / (await tall('heroes/thach_sanh/idle'))).toBeCloseTo(0.62, 2);
  const all = await page.locator('.avrow').count(); await page.getByRole('button', { name: 'Chỉ hiện' }).click(); const some = await page.locator('.avrow').count(); expect(some).toBeGreaterThan(3); expect(some).toBeLessThan(all); await expect(row('heroes/tam')).toHaveCount(0); await expect(row('heroes/tam_awakened')).toHaveCount(1);
  await page.evaluate(() => document.querySelector('.av')!.scrollTo(0, 0)); await page.waitForTimeout(500); await page.screenshot(shot('artview')); expect(bad).toEqual([]);
});
test('thẻ có nền phủ kín khung ở danh sách, chi tiết, đài trống, kết quả quay và hồ sơ', async ({ page }) => {
  await serve(page); const bad = await open(page);
  const show = (what: string) => page.evaluate(async (w) => { const load = (p: string): Promise<any> => import(/* @vite-ignore */ p), G = await load('/src/core/game.ts'), H = await load('/src/ui/heroes.ts'), S = await load('/src/ui/summon.ts'), W = await load('/src/ui/world.ts'), a = (window as any).__lmk.app; if (!a.s) { a.s = G.newGame(5); a.slot = '3'; for (const i of ['truong_chi', 'coc_tia', 'thanh_giong', 'tam']) G.addHero(a.s, i); a.s.team = Object.keys(a.s.heroes).slice(0, 5); a.s.summon.divine.featured = 'thanh_giong'; a.s.regions.phong_chau.done.push('shrine0'); a.s.bag.calls = 10; } if (w === 'list') H.showHeroes(); if (w === 'hero') H.showHero('thach_sanh'); if (w === 'altar') S.showSummon(); if (w === 'heir') W.showHeir(); }, what);
  const full = async (sel: string): Promise<void> => { const im = page.locator(sel).first(); await expect(im).toBeVisible(); expect(await im.evaluate((e: HTMLImageElement) => { const s = getComputedStyle(e); return { fit: s.objectFit, at: s.objectPosition, full: e.classList.contains('full') }; })).toEqual({ fit: 'cover', at: '50% 0%', full: true }); };
  await show('list'); await full('.hcard .por.full'); await page.waitForTimeout(200); await page.screenshot(shot('heroes')); await show('hero'); await full('.herofig .big.full'); await page.waitForTimeout(200); await page.screenshot(shot('hero')); await show('heir'); await full('.herofig .big.full'); await page.waitForTimeout(200); await page.screenshot(shot('heir'));
  await show('altar'); await expect(page.locator('.feat .big')).toBeVisible(); await expect(page.locator('.feat .big.full')).toHaveCount(0);
  // Any hero may come out of the drum, so lend the one sample card to all of them.
  await page.evaluate(async () => { const { art } = (window as any).__lmk, C = await import(/* @vite-ignore */ '/src/core/content.ts' as string); for (const x of C.HEROES) art.index[`heroes/${x.id}/card`] = art.index['heroes/thach_sanh/card']; });
  await show('altar'); await full('.feat .big.full'); await page.waitForTimeout(200); await page.screenshot(shot('altar')); await page.getByRole('button', { name: 'Gọi 10 lượt' }).click(); for (let i = 0; i < 3; i++) await page.locator('.drumbtn').click(); await full('.rone .big.full'); await page.waitForTimeout(1100); await page.screenshot(shot('reveal')); await page.locator('.reveal .skip').click(); await full('.rgrid .por.full'); await page.waitForTimeout(700); await page.screenshot(shot('ten')); expect(bad.filter((x) => !x.includes('404'))).toEqual([]);
});
test('trong trận, nhân vật to nhỏ theo bảng cỡ', async ({ page }) => {
  await serve(page); await open(page);
  await page.evaluate(async () => { const load = (p: string): Promise<any> => import(/* @vite-ignore */ p), G = await load('/src/core/game.ts'), B = await load('/src/ui/battle.ts'), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; for (const i of ['thanh_giong', 'coc_tia', 'nghe_da', 'ma_troi']) G.addHero(s, i); s.team = ['thach_sanh', 'thanh_giong', 'coc_tia', 'nghe_da', 'ma_troi']; void B.playBattle({ ...G.dungeonFight('gold', 1), waves: [['binh_dau', 'ma_cay', 'ho_tinh_rung']] }); });
  await page.locator('.sk').first().waitFor(); await page.waitForTimeout(900); await page.screenshot(shot('battle'));
});
