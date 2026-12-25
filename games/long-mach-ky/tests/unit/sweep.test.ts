import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { ECO, REGIONS, STAGES } from '../../src/core/config';
import { HEROES } from '../../src/core/content';
import { Rng } from '../../src/core/rng';
import { pack, unpack } from '../../src/core/save';
const won = (): G.GameState => { const s = G.newGame(4); s.regions.phong_chau.done.push('den0'); return s; };
const relics = (g: Record<string, number>): string[] => Object.keys(g).filter((k) => k.startsWith('shard:')).map((k) => k.slice(6));

describe('quét ải', () => {
  test('mỗi ải trên bản đồ rơi di vật của 2 hoặc 3 tướng, tất cả phủ đủ 14 tướng', () => {
    const want = REGIONS.flatMap((r) => [...Array.from({ length: r.sites.den }, (_, i) => `${r.id}:den${i}`), `${r.id}:landmark`, `${r.id}:nail`]);
    expect(Object.keys(STAGES).sort()).toEqual(want.sort());
    for (const [k, l] of Object.entries(STAGES)) { expect([2, 3], k).toContain(l.length); expect(new Set(l).size).toBe(l.length); }
    expect([...new Set(Object.values(STAGES).flat())].sort()).toEqual(HEROES.map((h) => h.id).sort());
  });
  test('chỉ quét được ải đã thắng, mỗi lần tốn đúng một ngày', () => {
    const s = won(), day = s.day; expect(G.sweep(s, 'den1')).toBeNull(); expect(G.sweep(s, 'shrine0')).toBeNull(); expect(s.day).toBe(day);
    const coins = s.bag.coins, r = G.sweep(s, 'den0')!; expect(s.day).toBe(day + 1); expect(s.bag.coins).toBe(coins + r.give.coins); expect(r.xp).toBeGreaterThan(0);
    for (let i = 0; i < 100; i++) expect(G.sweep(s, 'den0')).not.toBeNull();
  });
  test('6 lần liền không ra thì lần 7 chắc chắn, đếm riêng từng ải và lưu lại', () => {
    const s = won(); s.regions.phong_chau.done.push('den1'); let dry = 0;
    for (let i = 0; i < 400; i++) { const left = G.sweepLeft(s, 'den0'); expect(left).toBe(7 - dry); const got = relics(G.sweep(s, 'den0')!.give); if (got.length) { expect(STAGES['phong_chau:den0']).toContain(got[0]); dry = 0; } else expect(++dry).toBeLessThan(7); }
    expect(G.sweepLeft(s, 'den1')).toBe(7); s.sweeps['phong_chau:den0'] = 6; const t = unpack(JSON.parse(JSON.stringify(pack(s)))); expect(relics(G.sweep(t, 'den0')!.give)).toHaveLength(1);
  });
  test('tỉ lệ khớp số công bố, tính cả bảo hiểm', () => { const r = new Rng(9), c = ECO.sweep; let dry = 0, n = 0; const N = 200000; for (let i = 0; i < N; i++) { const hit = G.rollRelic(dry, r); if (hit) n++; dry = hit ? 0 : dry + 1; } expect(c.chance).toBe(0.2); expect(n / N).toBeCloseTo(c.chance / (1 - (1 - c.chance) ** c.pity), 2); });
  test('tướng chưa có vẫn tích di vật được', () => { const s = won(); for (let i = 0; i < 60; i++) G.sweep(s, 'den0'); for (const id of STAGES['phong_chau:den0']) expect(s.shards[id]).toBeGreaterThan(0); });
});
describe('Rương Văn Lang', () => {
  test('tỉ lệ cộng lại bằng 100% và khớp khi mở nhiều', () => { const l = ECO.chest.loot; expect(l.reduce((a, x) => a + x.p, 0)).toBeCloseTo(1, 10); const s = G.newGame(2); s.bag.coins = 1e12; let rel = 0; const N = 20000, seen = new Set<string>(); for (let i = 0; i < N; i++) { const g = G.openChest(s)!, k = Object.keys(g)[0]; if (k.startsWith('shard:')) { rel++; seen.add(k.slice(6)); } else expect(REGIONS.map((r) => r.material)).toContain(k); } expect(rel / N).toBeCloseTo(l.find((x) => x.kind === 'relic')!.p, 1); expect([...seen].sort()).toEqual(HEROES.map((h) => h.id).sort()); });
  test('trả bằng Đồng Tiền, thiếu thì không mở, không đụng tới quay tướng', () => { const s = G.newGame(2); s.bag.coins = ECO.chest.coins; const before = JSON.stringify([s.summon, s.rng.summon]); expect(G.openChest(s)).not.toBeNull(); expect(s.bag.coins).toBe(0); expect(G.openChest(s)).toBeNull(); expect(JSON.stringify([s.summon, s.rng.summon])).toBe(before); });
});
