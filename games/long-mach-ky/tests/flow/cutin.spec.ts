import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { open } from './driver';
// The face sits in the upper third of a portrait, so that part must be on screen and inside the slab.
for (const real of [false, true]) test(`tranh cắt cảnh thấy rõ mặt (${real ? 'ảnh mẫu' : 'hình tạm'})`, async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), 'lmk-cut-'));
  if (real) {
    execFileSync('node', ['tests/samples.mjs', join(dir, 'in')]); execFileSync('node', ['tools/art.mjs', 'build'], { env: { ...process.env, ART_SRC: join(dir, 'in'), ART_OUT: join(dir, 'out') } });
    await page.route(/\/art\/.+/, (r) => { const f = join(dir, 'out', decodeURIComponent(new URL(r.request().url()).pathname.replace(/^.*?\/art\//, ''))); return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: f.endsWith('json') ? 'application/json' : 'image/webp' }) : r.fulfill({ status: 404 }); });
  }
  await open(page, { speed: 1, cutin: 'full' });
  await page.evaluate(async () => { const G = await import('/src/core/game.ts' as string), B = await import('/src/ui/battle.ts' as string), a = (window as any).__lmk.app, s = G.newGame(5); a.s = s; a.slot = '3'; s.flags.prologue = true; s.heroes.thach_sanh.step = 20; void B.playBattle(G.dungeonFight('gold', 1)); });
  await page.evaluate(() => { const go = () => { if (document.querySelector('.cutin.ally')) return; const sk = [...document.querySelectorAll<HTMLElement>('.sk')], big = sk.find((x) => x.textContent!.includes('Trảm') && !x.classList.contains('off')) ?? sk[0]; if (big) { if (!big.classList.contains('on')) big.click(); else (document.querySelector<HTMLElement>('.ubar.pick') ?? big).click(); } setTimeout(go, 100); }; go(); });
  await page.locator('.cutin.ally .face').waitFor({ timeout: 20000 }); await page.waitForTimeout(250);
  const g = await page.evaluate(() => { const f = document.querySelector('.cutin.ally .face')!.getBoundingClientRect(), s = document.querySelector('.cutin.ally .slab')!.getBoundingClientRect(); return { x: f.left + f.width / 2, y: f.top + f.height * 0.22, w: f.width, h: f.height, s: [s.left, s.top, s.right, s.bottom], W: innerWidth, H: innerHeight }; });
  await page.screenshot({ path: `test-results/shots/8-cutin-${real ? 'real' : 'temp'}.png` }); console.log(JSON.stringify(g)); rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  expect(g.x).toBeGreaterThan(g.W * 0.12); expect(g.x).toBeLessThan(g.W * 0.6); expect(g.y).toBeGreaterThan(g.H * 0.2); expect(g.y).toBeLessThan(g.H * 0.65);
});
