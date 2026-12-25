import { expect, test, type Page } from '@playwright/test';
import { battle, begin, names, open, skipStory } from './driver';
const shot = (page: Page, n: string) => page.screenshot({ path: `test-results/shots/${n}.png` });
const seen = (page: Page): Promise<string[]> => page.evaluate(() => Object.keys((window as any).__lmk.app.s.flags).filter((k) => k.startsWith('story_')).map((k) => k.slice(6)));
/** A strong team against level 1 foes, so no fight is ever lost: this test is about the story. */
const strong = (page: Page) => page.evaluate(() => { const s = (window as any).__lmk.app.s; s.heir.step = 36; for (const h of Object.values<any>(s.heroes)) { h.step = 36; h.wp = 10; } });
/** Goes straight to a site and enters its fight through the real screens. */
async function go(page: Page, region: string, site: string): Promise<void> {
  await strong(page); await page.evaluate(async ([region, site]) => { const G = await import('/src/core/game.ts' as string), F = await import('/src/ui/flow.ts' as string), W = await import('/src/ui/world.ts' as string), s = (window as any).__lmk.app.s; if (site === 'final') { void F.fight({ ...G.FINAL, level: 1 }, { prep: false }); return; } G.enterRegion(s, region); W.showWorld(); const q = G.mapOf(s).sites.find((x: any) => x.id === site); if (site === 'nail') s.regions[region].done.push(...G.required(s).filter((x: string) => !s.regions[region].done.includes(x))); void F.fight({ ...G.siteFight(s, q), level: 1 }, { prep: false }); }, [region, site]);
  await skipStory(page, 1200); if (site === 'final') expect(await names(page)).toBeGreaterThan(0); expect(await battle(page, false)).toBe('Chiến thắng'); await page.getByRole('button', { name: 'Tiếp tục' }).click(); await skipStory(page, 5000);
  if (site === 'nail') { await page.locator('.dialog .choice').first().click(); } await page.locator('.dialog').waitFor({ state: 'hidden', timeout: 4000 }).catch(() => undefined); const t = page.locator('.dialog .choice'); if (await t.count()) await t.first().click();
}
async function start(page: Page): Promise<string[]> { const bad = await open(page, { auto: true }); await begin(page); await skipStory(page); expect(await battle(page)).toBe('Chiến thắng'); await page.getByRole('button', { name: 'Tiếp tục' }).click(); await skipStory(page); await page.locator('.world').waitFor(); return bad; }
test('cả chương từ cảnh 1 tới cảnh 21', async ({ page }) => {
  test.setTimeout(150_000); const bad = await start(page); expect(await seen(page)).toEqual(['c1', 'c2', 'c3', 'c4']);
  for (const r of ['phong_chau', 'long_bien', 'hai_mon']) { await go(page, r, 'shrine0'); await go(page, r, 'nail'); await shot(page, `s08-map-${r}`); }
  await go(page, 'dai_la', 'final'); expect(await seen(page)).toHaveLength(21);
  const end = page.locator('.dialog', { hasText: 'HẾT CHƯƠNG 1' }); await end.waitFor(); await expect(end).toContainText('Dựng nhà cho dân'); await page.waitForTimeout(400); await shot(page, 's15-end'); const had = await page.evaluate(() => (window as any).__lmk.app.s.bag.tokens);
  // Leaving before the button keeps the page and the gift for next time.
  const again = async (): Promise<void> => { await page.waitForTimeout(700); await page.reload(); await page.locator('.startbtn').click(); await page.getByRole('button', { name: 'Chơi tiếp' }).click(); await page.locator('.world').waitFor(); };
  await again(); await end.getByRole('button', { name: 'Đi tiếp' }).click(); await page.locator('.world').waitFor(); await again(); await page.waitForTimeout(600); await expect(end).toHaveCount(0); expect(await page.evaluate(() => [(window as any).__lmk.app.s.bag.tokens, (window as any).__lmk.app.s.chapterDone])).toEqual([had + 10, 1]);
  await page.locator('.nav', { hasText: 'Vùng đất' }).click(); await expect(page.locator('.dialog')).toContainText('Cánh cổng chưa mở'); await page.waitForTimeout(250); await shot(page, 's15-gate'); await page.keyboard.press('Escape'); await page.locator('.nav', { hasText: 'Gọi hồn' }).click(); await page.locator('.divine').getByRole('button', { name: 'Gọi 10 lượt' }).click(); await page.locator('.drumbtn').waitFor(); expect(await page.evaluate(() => { const s = (window as any).__lmk.app.s; return [s.flags.mao, s.flags.long_hoang, Object.keys(s.heroes).length >= 4]; })).toEqual([true, true, true]); expect(bad).toEqual([]);
});
test('vào Hải Môn trước tiên truyện vẫn liền', async ({ page }) => {
  test.setTimeout(110_000); const bad = await start(page); await go(page, 'hai_mon', 'nail'); expect(await seen(page)).toEqual(expect.arrayContaining(['c14', 'c15', 'c16'])); await go(page, 'phong_chau', 'nail'); expect(await seen(page)).toEqual(expect.arrayContaining(['c6', 'c7', 'c8', 'c9'])); expect(await page.evaluate(() => !!(window as any).__lmk.app.s.heroes.thanh_giong)).toBe(true); expect(bad).toEqual([]);
});
test('tải lại giữa cảnh thì cảnh phát lại và tướng không mất', async ({ page }) => {
  const bad = await start(page); await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), A = await import('/src/ui/app.ts' as string), s = (window as any).__lmk.app.s; G.enterRegion(s, 'long_bien'); s.regions.long_bien.done.push('shrine0'); await A.flush(); });
  for (let i = 0; i < 2; i++) { await page.reload(); await page.locator('.startbtn').click(); await page.getByRole('button', { name: 'Chơi tiếp' }).click(); await page.locator('.story[data-scene=c11]').waitFor(); await page.locator('.story').click({ position: { x: 300, y: 200 } }); expect(await page.evaluate(() => !!(window as any).__lmk.app.s.heroes.tien_dung)).toBe(false); }
  await skipStory(page); expect(await page.evaluate(() => !!(window as any).__lmk.app.s.heroes.tien_dung)).toBe(true); expect(bad).toEqual([]);
});
test('trang ?story: chụp mỗi cảnh, dừng ở lựa chọn, không đụng save', async ({ page }) => {
  test.setTimeout(110_000); const bad: string[] = []; page.on('pageerror', (e) => bad.push(e.message)); await page.goto('/?story'); await page.locator('[data-scene=c1]').first().waitFor(); await shot(page, 's14-list');
  for (let i = 1; i <= 21; i++) { await page.locator(`.card[data-scene=c${i}] .btn`).click(); const st = page.locator('.story'); await st.waitFor(); await page.waitForTimeout(150); for (let k = 0; k < 3 && !(await page.locator('.storypick').count()); k++) await st.click({ position: { x: 300, y: 200 } }).catch(() => undefined); await page.waitForTimeout(450); await shot(page, `s08-c${i}`); await page.locator('.story .skip').click(); if ([8, 13, 14].includes(i)) { await page.locator('.storypick .choice').first().waitFor(); await page.waitForTimeout(500); await shot(page, `s14-choice-c${i}`); await page.locator('.storypick .choice').first().click(); await page.locator('.story .skip').click(); } await st.waitFor({ state: 'detached' }); }
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0); expect(bad).toEqual([]);
});
