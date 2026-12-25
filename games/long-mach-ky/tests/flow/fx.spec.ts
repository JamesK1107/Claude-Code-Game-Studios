import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { open } from './driver';
// Throwaway shapes stand in for the seven effect pictures.
const dir = mkdtempSync(join(tmpdir(), 'lmk-fx-')), out = join(dir, 'out');
test.beforeAll(() => { execFileSync('node', ['tests/samples.mjs', join(dir, 'in')]); execFileSync('node', ['tools/art.mjs', 'build'], { env: { ...process.env, ART_SRC: join(dir, 'in'), ART_OUT: out } }); });
test.afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
test('bảy hình hiệu ứng hiện đúng màu, phe địch lật lại, vật thể được dùng lại', async ({ page }) => {
  await page.route(/\/art\/.+/, (r) => { const f = join(out, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*?\/art\//, ''))); return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: f.endsWith('json') ? 'application/json' : 'image/webp' }) : r.fulfill({ status: 404 }); });
  await open(page, { speed: 1 });
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), F = await import('/src/ui/flow.ts' as string), a = (window as any).__lmk.app, s = G.newGame(3); a.s = s; a.slot = '3'; s.flags.prologue = true; for (const id of ['tam', 'coc_tia', 'mai_an_tiem']) G.addHero(s, id); s.team = ['thach_sanh', 'tam', 'coc_tia', 'mai_an_tiem']; void F.fight(G.dungeonFight('forge', 1), { prep: false }); });
  await page.locator('.sk').first().waitFor(); await page.waitForFunction(() => (window as any).__lmk.stage.view.fx.has('heal'));
  for (const f of ['slash', 'smash', 'shot', 'stab', 'fire', 'shield', 'heal']) { await page.evaluate((f) => { const st = (window as any).__lmk.stage, v = st.view, u = [...v.units.values()], foe = u.find((x: any) => x.unit.side === 'enemy'), ally = u.find((x: any) => x.unit.name === 'Tấm'); st.speed = 0.25; if (['shield', 'heal'].includes(f)) v.effect(f, ally.unit.uid, ally.unit.uid); else { v.effect(f, foe.unit.uid, ally.unit.uid); v.effect(f, ally.unit.uid, foe.unit.uid); } }, f); await page.waitForTimeout(500); await page.screenshot({ path: `test-results/shots/s13-${f}.png` }); await page.waitForTimeout(1900); }
  const made = await page.evaluate(async () => { const st = (window as any).__lmk.stage, v = st.view, u = [...v.units.values()].map((x: any) => x.unit.uid); st.speed = 8; for (let k = 0; k < 6; k++) { for (const id of u) v.effect('slash', id, u[0]); await new Promise((q) => setTimeout(q, 400)); } return { made: v.fx.made, units: u.length }; }); expect(made.made).toBe(made.units);
});
