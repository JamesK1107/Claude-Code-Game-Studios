import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { CULTIVATION, DECREES, ECO, MATERIALS, TRIALS } from '../../src/core/config';
import { takeHint } from '../../src/core/guide';
import { Battle } from '../../src/core/battle/battle';
import { finish } from '../../src/core/story';
/** Every line of rules text that names the player. */
function lines(s: G.GameState): string[] {
  s.heir.step = 9; s.regions.phong_chau.nail = true; s.regions.phong_chau.decree = 'mo_kho'; for (const h of Object.values(s.heroes)) h.step = G.stepCap(s); const go = G.objective(s).text, fight = G.trialFight(s)!.hint!, cap = G.levelUp(s, 'thach_sanh')!; s.heir.step = 3;
  return [go, fight, cap, G.trialBlock(s)!, takeHint(s, 'cap')!, takeHint(s, 'trial')!, G.say(s, MATERIALS.merit.name), G.say(s, TRIALS[0].rule), ...Object.values(DECREES).flat().flatMap((d) => [d.good, d.bad]).filter((t) => t.includes('{heir}')).map((t) => G.say(s, t))];
}
describe('tôn hiệu', () => {
  test('trước cảnh 21 hiện tên người chơi, sau đó mới là Long Hoàng', () => {
    const a = lines(G.newGame(1, 'Bảo')); expect(a.length).toBeGreaterThan(10); for (const t of a) { expect(t).toContain('Bảo'); expect(t).not.toMatch(/Long Hoàng|\{/); }
    const s = G.newGame(1, 'Bảo'); finish(s, 'c21'); for (const t of lines(s)) { expect(t).toContain('Long Hoàng'); expect(t).not.toMatch(/Bảo|\{/); }
  });
  test('không còn chỗ nào viết cứng chữ Long Hoàng', () => {
    const at = (dir: string): string[] => readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(ts|json)$/.test(f)).map((f) => `${dir}/${f.replaceAll('\\', '/')}`), hits = [...at('src'), ...at('data')].flatMap((f) => (readFileSync(f, 'utf8').match(/.{0,30}Long Hoàng/g) ?? []).map((t) => `${f}: ${t}`));
    // The title itself, the tag shown after scene 21, scene 21, and the developer's picture page.
    expect(hits.filter((t) => !/^src\/core\/game\.ts: .*long_hoang \? '|^src\/ui\/world\.ts: .*tag|^data\/story\.json|^src\/ui\/artview\.ts/.test(t))).toEqual([]);
  });
});
test('sắc phong Dựng lại đền: bế quan chỉ tốn 1 ngày, tu vi +10%, giá hàng vẫn +10%', () => {
  const s = G.newGame(1); s.regions.phong_chau.decree = 'dung_den'; expect(G.retreatDays(s)).toBe(1); const r = G.retreat(s); expect(s.day).toBe(2); expect(r.merit).toBe(Math.round(CULTIVATION.retreatMerit * 1.1)); expect(G.price(s, 100)).toBe(110);
});
test('thua vì hết lượt khác với thua vì cả đội ngã', () => {
  const mk = (): Battle => { const s = G.newGame(1), b = new Battle(G.setupFight(s, G.dungeonFight('gold', 1))); for (const w of b.setup.waves) for (const e of w) e.stats.hp = 1e9; b.start(); return b; };
  const a = mk(); for (const u of a.units) if (u.side === 'enemy') u.stats.atk = 1; expect(a.autoRun()).toBe('lose'); expect([a.timeout, a.playerTurns]).toEqual([true, ECO.battle.maxTurns + 1]); const c = mk(); for (const u of c.units) if (u.side === 'enemy') u.stats.atk = 1e9; expect(c.autoRun()).toBe('lose'); expect(c.timeout).toBe(false);
});
