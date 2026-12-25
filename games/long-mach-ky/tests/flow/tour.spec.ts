import { expect, test, type Page } from '@playwright/test';
import { battle, names, open, skipStory } from './driver';
/** Builds a mid-game save through the real rules, then walks through every screen. */
async function mid(page: Page, o: { region?: number; step?: number; wp?: number; lv?: number } = {}): Promise<string[]> {
  const bad = await open(page); await page.evaluate(async (o) => {
    const G = await import('/src/core/game.ts' as string), T = await import('/src/ui/world.ts' as string), A = (window as any).__lmk.app; const s = G.newGame(4242); A.s = s; A.slot = '3';
    s.flags.prologue = true; for (let i = 1; i <= 17; i++) s.flags[`story_c${i}`] = true; s.bag.coins = 90000; for (const k of ['drum', 'cap', 'trial', 'weapon', 'awaken', 'sweep']) s.flags[`hint_${k}`] = true; s.bag.ngoc = 3000; s.bag.tokens = 5; Object.assign(s.bag, { tinh_thach: 90, linh_moc: 50, linh_thuy: 50, linh_hai: 50 });
    for (const id of ['thanh_giong', 'chu_dong_tu', 'tam', 'nghe_da', 'mai_an_tiem', 'tien_dung']) G.addHero(s, id); s.heir.step = o.step ?? 10; const ids = ['thach_sanh', ...Object.keys(s.heroes).filter((x) => x !== 'thach_sanh')]; s.team = ids.slice(0, 5); for (const id of ids) { s.heroes[id].step = o.lv ?? 24; } for (const id of ids) s.heroes[id].wp = o.wp ?? 5; s.bag.tinh_thach = 200;
    const R = ['phong_chau', 'long_bien', 'hai_mon'].slice(0, (o.region ?? 0) + 1); for (const r of R) { G.enterRegion(s, r); if (r !== R[R.length - 1]) { s.regions[r].nail = true; s.regions[r].decree = 'x'; } } T.showWorld();
  }, o); await page.locator('.world').waitFor(); return bad;
}
const shot = (page: Page, n: string) => page.screenshot({ path: `test-results/shots/${n}.png` });
test('mọi màn hình mở được', async ({ page }) => {
  const bad = await mid(page); await page.waitForTimeout(700); await shot(page, '20-world');
  const nav = async (t: string, n: string) => { await page.locator('.nav', { hasText: t }).click(); await page.waitForTimeout(500); await shot(page, n); };
  await nav('Tướng', '21-heroes'); await page.locator('.hcard').first().click(); await page.waitForTimeout(300); await shot(page, '22-hero');
  for (const [i, t] of ['Chiêu', 'Vũ khí', 'Thức tỉnh', 'Tích truyện'].entries()) { await page.getByRole('tab', { name: t }).click(); await shot(page, `23-tab${i}`); }
  await page.getByRole('tab', { name: 'Vũ khí' }).click(); await page.getByRole('button', { name: 'Nâng cấp' }).click(); await expect(page.locator('.weapon b').first()).toContainText('+6'); await shot(page, '24-weapon');
  await page.locator('.back').click(); await page.locator('.back').click(); await page.locator('.world').waitFor();
  await nav('👑', '25-heir'); await page.locator('.back').click(); await nav('Thí Luyện', '26-trials'); await page.locator('.back').click(); await nav('Nhiệm vụ', '27-goals'); await page.locator('.back').click(); await nav('Danh Lục', '28-codex'); await page.locator('.back').click(); await nav('Vùng đất', '29-regions'); await page.keyboard.press('Escape'); await nav('Cài đặt', '30-settings'); await page.keyboard.press('Escape');
  await page.evaluate(() => { const g = (window as any).__lmk.app.s; g.regions.phong_chau.done.push('shrine0'); g.bag.calls = 3; }); await nav('👑', '25b'); await page.locator('.back').click(); await nav('Gọi hồn', '31-summon'); await page.getByRole('button', { name: 'Tỉ lệ và luật' }).click(); await page.waitForTimeout(200); await shot(page, '32-rates'); expect(bad).toEqual([]);
});
for (const [i, id] of ['phong_chau', 'long_bien', 'hai_mon', 'dai_la'].entries()) test(`trùm ${id} đánh được trên màn hình`, async ({ page }) => {
  const bad = await mid(page, { region: Math.min(2, i), step: 18, lv: 36 });
  await page.evaluate(async (i) => { const G = await import('/src/core/game.ts' as string), F = await import('/src/ui/flow.ts' as string), s = (window as any).__lmk.app.s; const f = i === 3 ? G.FINAL : G.siteFight(s, G.mapOf(s).sites.find((q: any) => q.id === 'nail')); void F.fight(f, { prep: false }); }, i);
  await page.locator('.ord').first().waitFor(); await page.waitForTimeout(1500); await shot(page, `4${i}-boss-a`); let n = 0; const t = setInterval(() => { void shot(page, `4${i}-boss-${n++ % 4}`).catch(() => undefined); }, 1300);
  if (i === 3) { await page.locator('.bmenu .btn[aria-pressed=false]').click(); await names(page); } const r = await battle(page, i === 0); clearInterval(t); expect(['Chiến thắng', 'Thất bại']).toContain(r); console.log(id, r); if (r === 'Chiến thắng') { await page.getByRole('button', { name: 'Tiếp tục' }).click(); if (i < 3) { await page.locator('.world').waitFor(); await page.waitForTimeout(2200); await shot(page, `4${i}-bloom`); await skipStory(page); await page.locator('.dialog .choice').first().waitFor(); await shot(page, `4${i}-decree`); await page.locator('.dialog .choice').first().click(); } }
  expect(bad).toEqual([]);
});
