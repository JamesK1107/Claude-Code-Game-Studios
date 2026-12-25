import { describe, expect, test } from 'vitest';
import { Battle } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { TRAITS } from '../../src/core/config';
import { findPath, tileCost, type WorldMap } from '../../src/core/world';
/** A save that meets both conditions of the first breakthrough. */
const ready = (): G.GameState => { const s = G.newGame(3); s.heir.step = 9; s.regions.phong_chau.nail = true; G.addHero(s, 'nghe_da'); s.team.push('nghe_da'); return s; };

describe('trận đột phá', () => {
  test('cần đủ tầng 9 và đã hạ Mộc Tinh', () => {
    const s = ready(); expect(G.trialBlock(s)).toBeNull(); s.heir.step = 8; expect(G.trialBlock(s)).toContain('tầng 9'); s.heir.step = 9; s.regions.phong_chau.nail = false; expect(G.trialBlock(s)).toContain('Mộc Tinh');
  });
  test('chỉ Long Hoàng và một tướng được chọn ra trận', () => { const s = ready(), f = { ...G.trialFight(s)!, team: ['nghe_da'] }, x = G.setupFight(s, f); expect(x.allies.map((u) => u.ref)).toEqual(['nghe_da', 'heir']); expect(x.survive).toBe(8); expect(s.team).toHaveLength(2); });
  test('trụ đủ 8 lượt phe ta là thắng dù địch còn nguyên', () => {
    const s = ready(), x = G.setupFight(s, { ...G.trialFight(s)!, team: ['nghe_da'] }); for (const u of x.waves.flat()) { u.stats.hp = 1e9; u.stats.atk = 0; } for (const u of x.allies) u.stats.hp = 1e9;
    const b = new Battle(x); expect(b.autoRun()).toBe('win'); expect(b.playerTurns).toBe(8);
  });
  test('hạ hết địch cũng thắng, cả hai ngã thì thua', () => {
    const s = ready(), f = { ...G.trialFight(s)!, team: ['nghe_da'] }; let x = G.setupFight(s, f); for (const u of x.waves.flat()) u.stats.hp = 1; const b = new Battle(x); expect(b.autoRun()).toBe('win');
    x = G.setupFight(s, f); for (const u of x.allies) u.stats.hp = 1; expect(new Battle(x).autoRun()).toBe('lose');
  });
  test('thắng thì lên Dẫn Khí, không tốn gì, chọn một thiên phú và không đổi được', () => {
    const s = ready(), f = { ...G.trialFight(s)!, team: ['nghe_da'] }, bag = { ...s.bag }; G.win(s, f); expect(s.heir.step).toBe(10); for (const [k, v] of Object.entries(bag)) expect(s.bag[k], k).toBeGreaterThanOrEqual(v);
    expect(G.pendingTrait(s)).toBe(1); G.pickTrait(s, 'trong_day'); expect(G.pendingTrait(s)).toBe(0); G.pickTrait(s, 'nho_ten'); expect(s.heir.traits).toEqual(['trong_day']); expect(G.trialFight(s)).toBeNull();
  });
  test('thua không mất ngày và không mất gì', () => { const s = ready(), was = JSON.stringify([s.day, s.bag, s.heir, s.heroes]); G.lose(s, G.trialFight(s)!); expect(JSON.stringify([s.day, s.bag, s.heir, s.heroes])).toBe(was); });
});
describe('thiên phú', () => {
  test('chỉ còn ba cái', () => expect(TRAITS.map((t) => t.id)).toEqual(['trong_day', 'nho_ten', 'chan_dat']));
  const mk = (t: string[]): Battle => { const s = ready(); s.heir.traits = t; const b = new Battle(G.setupFight(s, G.dungeonFight('gold', 1))); b.start(); return b; };
  test('Trống Đầy vào trận với 6 Linh Hỏa', () => { expect(mk([]).fire).toBe(4); expect(mk(['trong_day']).fire).toBe(6); });
  test('Người Nhớ Tên cho 1 Linh Hỏa khi một tướng ngã', () => {
    const fall = (t: string[]): number => { const b = mk(t), v = b.units[0]; v.statuses.push({ id: 'burn', turns: 9, src: 0, v: 1e9 }); for (;;) { b.drain(); const u = b.advance(); if (v.dead) return b.drain().filter((e) => e.e === 'fire' && e.v === 1).length; if (u) { v.statuses = [{ id: 'burn', turns: 9, src: 0, v: 1e9 }]; b.act({ skill: u.skills.find((k) => k.effects)!.id, target: 0 }); } } };
    expect(fall(['nho_ten']) - fall([])).toBe(1);
  });
  test('Chân Đất đi được qua núi cao', () => {
    const s = ready(); expect(tileCost('mountain', G.travel(s))).toBe(Infinity); s.heir.traits = ['chan_dat']; const tr = G.travel(s); expect(tileCost('mountain', tr)).toBe(TRAITS[2].mountain); expect(tileCost('forest', tr)).toBe(tileCost('forest'));
    const m = { size: 3, tiles: ['plain', 'mountain', 'plain', 'plain', 'mountain', 'plain', 'plain', 'mountain', 'plain'] } as unknown as WorldMap; expect(findPath(m, { x: 0, y: 1 }, { x: 2, y: 1 })).toBeNull(); expect(findPath(m, { x: 0, y: 1 }, { x: 2, y: 1 }, tr)?.path).toHaveLength(2);
  });
});
