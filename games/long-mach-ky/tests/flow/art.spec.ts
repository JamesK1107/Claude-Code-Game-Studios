import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { battle, begin, open, skipStory } from './driver';
// Same game, only the art folder differs. Nothing in src/ knows about these pictures.
test('thả art vào là game dùng ngay, không sửa code', async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), 'lmk-art-')), src = join(dir, 'in'), out = join(dir, 'out'); execFileSync('node', ['tests/samples.mjs', src]); execFileSync('node', ['tools/art.mjs', 'build'], { env: { ...process.env, ART_SRC: src, ART_OUT: out } });
  const used = new Set<string>(); await page.route(/\/art\/.+/, (r) => { const f = decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*?\/art\//, '')); if (!existsSync(join(out, f))) return r.fulfill({ status: 404 }); used.add(f.replace(/\.[0-9a-f]{8}\.webp$/, '')); return r.fulfill({ body: readFileSync(join(out, f)), contentType: f.endsWith('json') ? 'application/json' : 'image/webp' }); });
  const shot = (n: string) => page.screenshot({ path: `test-results/shots/${n}.png` });
  const bad = await open(page); await page.waitForTimeout(300); await shot('60-title'); await begin(page); await skipStory(page); await page.locator('.sk').first().waitFor(); await page.waitForTimeout(500); await shot('61-battle'); expect(await battle(page)).toBe('Chiến thắng'); await page.waitForTimeout(300); await shot('62-result'); await page.getByRole('button', { name: 'Tiếp tục' }).click(); await skipStory(page); await page.locator('.world').waitFor(); await page.waitForTimeout(900); await shot('63-world');
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), F = await import('/src/ui/flow.ts' as string), s = (window as any).__lmk.app.s; for (const id of ['truong_chi', 'mai_an_tiem', 'chu_cuoi']) G.addHero(s, id); s.team = ['thach_sanh', 'truong_chi', 'mai_an_tiem', 'chu_cuoi']; void F.fight(G.siteFight(s, G.mapOf(s).sites.find((q: any) => q.id === 'nail')), { prep: false }); });
  await skipStory(page); await page.locator('.sk').first().waitFor(); await page.waitForTimeout(700); await shot('64-mixed'); for (const k of ['heroes/thach_sanh/idle', 'heroes/thach_sanh/attack', 'heroes/truong_chi/idle', 'heroes/mai_an_tiem/idle', 'bosses/moc_tinh/idle', 'battle_bg/phong_chau/far', 'map/phong_chau/terrain/plain', 'map/phong_chau/props/tree_a', 'heir/male/map_front', 'ui/panel_main', 'key/title']) expect([...used], k).toContain(k);
  expect(bad.filter((x) => !x.includes('404'))).toEqual([]); rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
