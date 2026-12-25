import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { ECO } from '../../src/core/config';
import { chapterOver, chapterSummary, closeChapter, lacks, mapHint, relicStages, takeHint } from '../../src/core/guide';
import { HEROES } from '../../src/core/content';
import { pack, unpack } from '../../src/core/save';
describe('hết chương', () => {
  test('quà chỉ trao một lần, tải lại không được thêm', () => {
    let s = G.newGame(1); s.bag.tokens = 2; expect(chapterOver(s)).toBe(false); expect(closeChapter(s)).toBeNull(); s.flags.final = true; expect(closeChapter(s)).toBeNull(); s.flags.story_c21 = true;
    s = unpack(pack(s)); expect(chapterOver(s)).toBe(true); expect(closeChapter(s)).toEqual({ tokens: ECO.summon.divine.gift }); s = unpack(pack(s)); expect(closeChapter(s)).toBeNull(); expect([s.bag.tokens, s.chapterDone, G.divineOpen(s), chapterOver(s)]).toEqual([12, 1, true, false]);
  });
  test('save cũ đã hạ Cao Biền thì đã có quà rồi', () => { for (const [won, done] of [[true, 1], [false, 0]] as const) { const o = JSON.parse(JSON.stringify(G.newGame(1))); o.version = 7; delete o.chapterDone; o.flags.final = won; expect(unpack(pack(o)).chapterDone).toBe(done); } });
  test('Đại La khép lại sau khi hết chương', () => { const s = G.newGame(1); for (const r of ['phong_chau', 'long_bien', 'hai_mon']) { G.enterRegion(s, r); s.regions[r].nail = true; } expect(G.finalOpen(s)).toBe(true); s.chapterDone = 1; expect(G.finalOpen(s)).toBe(false); });
  test('tóm tắt đếm ngày, tướng, đất và ghi lựa chọn', () => { const s = G.newGame(1); s.day = 40; s.choices = { fox: 'chase', wood: 'forest' }; const r = chapterSummary(s); expect(r).toMatchObject({ days: 40, heroes: 1, choices: ['Trả về cho rừng.', 'Đuổi.'] }); expect(r.land).toBe(s.regions.phong_chau.restored.split('1').length - 1); });
});
describe('hướng dẫn', () => {
  const S = (f: (s: G.GameState) => void): G.GameState => { const s = G.newGame(2); f(s); return s; };
  test.each([
    ['cap', (s: G.GameState) => { s.heroes.thach_sanh.step = G.stepCap(s); }],
    ['trial', (s: G.GameState) => { s.heir.step = 9; s.regions.phong_chau.nail = true; }],
    ['weapon', (s: G.GameState) => { G.give(s, ECO.weapon.cost[0]); }],
    ['awaken', (s: G.GameState) => { G.give(s, G.awakenCost(1).mats); }],
    ['sweep', (s: G.GameState) => { s.regions.phong_chau.done.push('den0'); }],
  ] as const)('%s hiện đúng lúc và chỉ một lần, kể cả sau khi tải lại', (id, set) => { expect(mapHint(S(() => undefined))).toBeNull(); const s = S(set); expect(mapHint(s)).toBe(id); expect(takeHint(s, id)).toBeTruthy(); const t = unpack(pack(s)); expect(mapHint(t)).toBeNull(); expect(takeHint(t, id)).toBeNull(); });
  test('tướng nào cũng có ải rơi di vật; mục nâng nói rõ thiếu gì và kiếm ở đâu', () => { for (const h of HEROES) expect(relicStages(h.id).length, h.id).toBeGreaterThan(0); const s = G.newGame(1); s.bag.linh_thuy = 5; s.shards.thach_sanh = 4; const c = G.awakenCost(2), l = lacks(s, c.mats, c.relics, 'thach_sanh'); expect(l.map((x) => [x.id, x.n])).toEqual([['linh_thuy', c.mats.linh_thuy - 5], ['shard:thach_sanh', c.relics - 4]]); expect(l[1].from).toContain('Thắng cảnh ở Rừng Phong Châu'); expect(l.every((x) => x.from)).toBe(true); });
});
