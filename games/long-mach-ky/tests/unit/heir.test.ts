import { describe, expect, test } from 'vitest';
import { Battle, type UnitSetup } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { HEIR, HEROES, heroDef } from '../../src/core/content';
import type { SkillDef } from '../../src/core/types';
const hit: SkillDef = { id: '1', name: 'Đánh', cost: 0, target: 'enemy', effects: [{ t: 'dmg', m: 1 }] };
const nothing: SkillDef = { id: '1', name: 'Đứng yên', cost: 0, target: 'enemy', effects: [{ t: 'dmg', m: 0 }] };
const raise = heroDef('chu_dong_tu').skills[2];
const U = (o: Partial<UnitSetup> = {}, st: Partial<UnitSetup['stats']> = {}): UnitSetup => ({ ref: 'x', name: 'X', art: 'x', level: 1, motion: 'light', color: '#fff', glyph: 'x', skills: [nothing], stats: { hp: 1000, atk: 1, def: 0, spd: 100, crit: 0, critDmg: 1.5, hit: 0, res: 0, ...st }, ...o });
const mk = (a: UnitSetup[], e = U({}, { hp: 1e9, spd: 1 })): Battle => { const b = new Battle({ allies: a, waves: [[e]], seed: 5 }); b.start(); b.drain(); return b; };
/** Lets one enemy turn kill the unit in ally slot `i`. */
const slay = (b: Battle, i: number): void => { const v = b.units.filter((u) => u.side === 'ally')[i]; v.statuses.push({ id: 'burn', turns: 9, src: 0, v: 1e9 }); while (!v.dead && !b.over) { const u = b.advance(); if (u) b.act({ skill: '1', target: 0 }); } };
/** Ally turns until the ring fills once more. */
const turnsToFill = (b: Battle): number => { let n = 0; for (;;) { const u = b.advance()!; if (u.side === 'ally') n++; b.act({ skill: '1', target: 0 }); if (b.drain().some((e) => e.e === 'fire' && e.v > 0)) return n; } };

describe('Long Hoàng ra trận', () => {
  test('có máu thật, gần bằng một tướng SR cùng sức', () => {
    const s = G.newGame(1); s.heir.step = 9; const sr = HEROES.filter((h) => h.rarity === 'SR'), avg = (sr.reduce((a, h) => a + h.stats.hp, 0) / sr.length) * G.growth(18), hp = G.heirSetup(s).stats.hp;
    expect(hp / avg).toBeGreaterThan(0.9); expect(hp / avg).toBeLessThan(1.1);
  });
  test('bị nhắm mục tiêu và ngã được, đội còn người thì chưa thua', () => {
    const b = mk([U(), U({ heir: true })]), foe = b.units.find((u) => u.side === 'enemy')!; expect(b.targets(foe, hit).some((u) => u.heir)).toBe(true);
    slay(b, 1); expect(b.units.find((u) => u.heir)!.dead).toBe(true); expect(b.over).toBeNull();
    slay(b, 0); expect(b.over).toBe('lose');
  });
  test('tướng ngã hết mà Long Hoàng còn đứng thì đánh tiếp', () => { const b = mk([U(), U({ heir: true })]); slay(b, 0); expect(b.over).toBeNull(); });
  test('mất tiếng trống: vòng Linh Hỏa cần gấp đôi số lượt, hồi sinh thì về như cũ', () => {
    const b = mk([U({ skills: [nothing, raise] }), U({ heir: true })]); b.fire = 0; expect(turnsToFill(b)).toBe(5);
    slay(b, 1); expect(b.muted).toBe(true); while (b.ring || b.beat) { b.advance(); b.act({ skill: '1', target: 0 }); } b.fire = 0; b.drain();
    expect(turnsToFill(b)).toBe(5 * HEIR.downRing);
    b.fire = 8; for (let u = b.advance()!; ; u = b.advance()!) { if (u.side === 'ally') { b.act({ skill: raise.id, target: b.targets(u, raise)[0].uid }); break; } b.act({ skill: '1', target: 0 }); }
    expect(b.units.find((u) => u.heir)!.dead).toBe(false); expect(b.muted).toBe(false); while (b.ring) { b.advance(); b.act({ skill: '1', target: 0 }); } b.fire = 0; b.drain(); expect(turnsToFill(b)).toBe(5);
  });
  test('Gọi Hồn không dùng được khi chính Long Hoàng ngã', () => {
    const goi = HEIR.skills.find((k) => k.key === 'goi_hon')!, b = mk([U(), U({ heir: true, skills: [nothing, goi] })]); slay(b, 1); b.fire = 8;
    for (let i = 0; i < 40; i++) { const u = b.advance()!; expect(u.heir).toBeFalsy(); b.act(b.choose(u)); } expect(b.units.find((u) => u.heir)!.dead).toBe(true);
  });
  test('tự động đánh hồi sinh Long Hoàng trước tướng khác', () => {
    const b = mk([U({ skills: [nothing, raise] }, { spd: 90 }), U(), U({ heir: true })]); slay(b, 1); slay(b, 2); b.fire = 8;
    for (let i = 0; i < 9 && b.units.find((u) => u.heir)!.dead; i++) { const u = b.advance()!; b.act(b.choose(u)); } expect(b.units.find((u) => u.heir)!.dead).toBe(false); expect(b.units[1].dead).toBe(true);
  });
});
