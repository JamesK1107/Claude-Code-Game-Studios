import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Battle, type UnitSetup } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { ECO } from '../../src/core/config';
import { WEAPONS } from '../../src/core/content';
import { pack, unpack } from '../../src/core/save';
const at = (id: string, wp: number): G.GameState => { const s = G.newGame(1); if (id !== 'heir') { G.addHero(s, id); s.heroes[id].step = 20; s.heroes[id].wp = wp; } else s.heir.wp = wp; return s; };
const stats = (id: string, wp: number): ReturnType<typeof G.heroStats> => { const s = at(id, wp); return id === 'heir' ? G.heirSetup(s).stats : G.heroStats(s, s.heroes[id]); };
const effect = (id: string, wp: number): UnitSetup['weapon'] => (id === 'heir' ? G.heirSetup(at(id, wp)) : G.heroSetup(at(id, wp), id)).weapon;

describe('vũ khí', () => {
  test('mỗi cấp thêm 4% máu, công, giáp, không thêm Tốc', () => { for (const id of ['thach_sanh', 'heir']) for (let n = 1; n <= 10; n++) { const a = stats(id, n), b = stats(id, 0); expect(a.hp / b.hp).toBeCloseTo(1 + 0.04 * n, 2); expect(a.atk / b.atk).toBeCloseTo(1 + 0.04 * n, 2); expect(a.def / b.def).toBeCloseTo(1 + 0.04 * n, 1); expect(a.spd).toBe(b.spd); } });
  test('nhân với thức tỉnh: bậc 3 và +10 là 1,4 × 1,4', () => { const s = at('nghe_da', 10); s.heroes.nghe_da.awaken = 3; expect(G.heroStats(s, s.heroes.nghe_da).def / stats('nghe_da', 0).def).toBeCloseTo(1.96, 1); });
  test.each(Object.keys(WEAPONS).filter((k) => k !== 'tien_dung'))('%s: +4 chưa có hiệu ứng, +5 mở, +10 mạnh lên', (id) => { const w = WEAPONS[id]; expect(effect(id, 4)).toEqual({}); expect(effect(id, 5)?.[w.kind]).toBe(w.v5); expect(effect(id, 9)?.[w.kind]).toBe(w.v5); expect(effect(id, 10)?.[w.kind]).toBe(w.v10); });
  test('giá đúng bảng, thiếu thì không lên, dừng ở +10', () => {
    expect(ECO.weapon.cost.map((c) => c.tinh_thach)).toEqual([2, 3, 4, 5, 7, 9, 12, 15, 18, 25]); expect(ECO.weapon.cost.map((c) => c.coins)).toEqual([300, 500, 800, 1200, 1700, 2300, 3000, 3800, 4700, 6000]);
    const s = at('tam', 0); s.bag.tinh_thach = 1; expect(G.upgradeWeapon(s, 'tam')).toContain('Thiếu'); expect(s.heroes.tam.wp).toBe(0); s.bag.tinh_thach = 100; s.bag.coins = 24300; for (let i = 0; i < 10; i++) expect(G.upgradeWeapon(s, 'tam')).toBeNull(); expect(s.bag.tinh_thach).toBe(0); expect(s.bag.coins).toBe(0); expect(G.upgradeWeapon(s, 'tam')).toContain('cao nhất'); expect(s.stats.weapon10).toBe(1);
  });
  test('Long Hoàng đổi Chổi của Mão thành Dùi Trống Đồng, giữ cấp', () => { const s = at('heir', 6); expect(G.weaponName(s, 'heir')).toBe('Chổi của Mão'); s.flags.mao = true; expect(G.weaponName(s, 'heir')).toBe('Dùi Trống Đồng'); expect(s.heir.wp).toBe(6); expect(G.weaponIcon(s, 'heir')).toBe('icons/weapons/heir_2'); });
  test('Lá Đa Thần: +5 sống với 1 máu, +10 sống với 15% máu, một lần mỗi trận', () => {
    for (const [wp, left] of [[5, 1], [10, 150]]) {
      const foe: UnitSetup = { ref: 'x', name: 'X', art: 'x', level: 1, motion: 'light', color: '#fff', glyph: 'x', skills: [{ id: '1', name: 'Đánh', cost: 0, target: 'enemy', effects: [{ t: 'dmg', m: 1 }] }], stats: { hp: 1e9, atk: 1e6, def: 0, spd: 200, crit: 0, critDmg: 1.5, hit: 0, res: 0 } };
      const b = new Battle({ seed: 1, allies: [{ ...foe, stats: { ...foe.stats, hp: 1000, atk: 1, spd: 50 }, weapon: effect('chu_cuoi', wp) }], waves: [[foe]] }); b.start(); const me = b.units[0]; while (me.hp === 1000) { b.advance(); b.act({ skill: '1', target: b.targets(b.current!, foe.skills[0])[0].uid }); } expect(me.hp).toBe(left);
      while (!b.over) { b.advance(); if (b.current) b.act({ skill: '1', target: b.targets(b.current, foe.skills[0])[0].uid }); } expect(b.over).toBe('lose');
    }
  });
  test('save cũ: mỗi ấn đổi thành 3 Tinh Thạch', () => {
    const s = JSON.parse(JSON.stringify(G.newGame(1))); s.version = 3; s.seals = [{ uid: 1 }, { uid: 2 }]; s.nextSeal = 3; s.bag.tinh_thach = 4; s.dungeons = { seal: 5, awaken: 1, gold: 0 }; delete s.heir.wp; delete s.heroes.thach_sanh.wp; s.heroes.thach_sanh.seals = [1, null, null, null, null, null];
    const t = unpack(pack(s)); expect(t.bag.tinh_thach).toBe(10); expect(t.dungeons).toEqual({ forge: 5, awaken: 1, gold: 0 }); expect(t.heroes.thach_sanh.wp).toBe(0); expect(t.heir.wp).toBe(0); for (const k of ['seals', 'nextSeal']) expect(t).not.toHaveProperty(k); expect(t.heroes.thach_sanh).not.toHaveProperty('seals');
  });
  test('không còn chữ Linh Ấn trong dữ liệu và giao diện', () => { for (const f of ['data/economy.json', 'data/realms.json', 'data/goals.json', 'data/events.json', 'data/story.json', 'src/ui/heroes.ts', 'src/ui/flow.ts', 'src/ui/world.ts', 'src/ui/summon.ts', 'src/core/game.ts', 'src/core/config.ts', 'src/core/content.ts']) expect(readFileSync(f, 'utf8'), f).not.toMatch(/Linh Ấn|Khắc Ấn/i); });
});
