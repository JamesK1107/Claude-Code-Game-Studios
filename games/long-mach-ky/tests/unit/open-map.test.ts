import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { ECO, REGIONS } from '../../src/core/config';
const fresh = (): G.GameState => { const s = G.newGame(4); s.flags.prologue = true; return s; };
describe('bản đồ mở', () => {
  test('vào vùng nào cũng được ngay từ đầu', () => { const s = fresh(); G.enterRegion(s, 'hai_mon'); expect(s.region).toBe('hai_mon'); expect(s.heir.step).toBe(1); const m = G.mapOf(s); expect(G.route(s, m.start.x, m.start.y)).not.toBeNull(); G.enterRegion(s, 'long_bien'); G.enterRegion(s, 'phong_chau'); expect(Object.keys(s.regions).sort()).toEqual(REGIONS.map((r) => r.id).sort()); });
  test('Đại La cần đủ ba đinh, nhổ theo thứ tự nào cũng được', () => { const s = fresh(); for (const r of ['hai_mon', 'long_bien', 'phong_chau']) { expect(G.finalOpen(s)).toBe(false); G.enterRegion(s, r); s.regions[r].nail = true; } expect(G.finalOpen(s)).toBe(true); });
  test('gợi ý việc tiếp theo vẫn theo thứ tự Phong Châu, Long Biên, Hải Môn, Đại La', () => {
    const s = fresh(); G.enterRegion(s, 'hai_mon'); expect(G.objective(s).text).toContain('Phong Châu'); expect(G.objective(s).region).toBe('phong_chau');
    for (const [id, next] of [['phong_chau', 'Long Biên'], ['long_bien', 'Hải Môn']] as const) { G.enterRegion(s, id); s.regions[id].nail = true; s.regions[id].decree = 'x'; s.heir.step = 10; expect(G.objective(s).text).toContain(next); }
    G.enterRegion(s, 'hai_mon'); expect(G.objective(s).site).toBeTruthy(); s.regions.hai_mon.nail = true; s.regions.hai_mon.decree = 'x'; expect(G.objective(s).text).toContain('Đại La');
  });
});
describe('gặp quái mạnh hơn', () => {
  const den = (s: G.GameState): G.FightCtx => G.siteFight(s, G.mapOf(s).sites.find((q) => q.id === 'den0')!);
  test('từ 6 tầng thì cảnh báo, tính theo trung bình đội', () => { const s = fresh(); G.addHero(s, 'tam'); s.team = ['thach_sanh', 'tam']; const f = { ...den(s), level: 16 }; s.heroes.thach_sanh.step = 14; s.heroes.tam.step = 6; expect(G.dangerous(s, f)).toBe(true); s.heroes.tam.step = 8; expect(G.dangerous(s, f)).toBe(false); });
  test('thắng quái mạnh hơn 6 tầng thì thưởng nhân đôi', () => {
    const go = (step: number): G.Reward => { const s = fresh(); s.heroes.thach_sanh.step = step; return G.win(s, { ...den(s), level: 12 }); }, hard = go(6), even = go(7);
    expect(hard.double).toBe(true); expect(even.double).toBe(false); expect(hard.xp).toBe(even.xp * ECO.battle.danger.reward); for (const k of ['coins', 'linh_moc', 'tinh_thach', 'ngoc']) expect(hard.give[k], k).toBe(even.give[k] * 2); expect(hard.give.merit).toBe(even.give.merit * 2);
  });
  test('đột phá, thí luyện và quét ải không được nhân đôi', () => { const s = fresh(); const f = G.dungeonFight('gold', 5); expect(G.dangerous(s, f)).toBe(false); s.regions.phong_chau.done.push('den2'); expect(G.sweep(s, 'den2')!.double).toBe(false); });
  test('vé, lượt gọi không nhân đôi', () => { const s = fresh(); s.region = 'phong_chau'; const r = G.win(s, { ...G.siteFight(s, G.mapOf(s).sites.find((q) => q.id === 'nail')!) }); expect(r.double).toBe(true); expect(r.give.tokens).toBe(2); });
});
describe('thua trận', () => {
  test('về miếu gần nhất đã hồi sinh, mất 1 ngày', () => { const s = fresh(), R = s.regions.phong_chau, m = G.mapOf(s), [a, b] = ['shrine0', 'shrine1'].map((id) => m.sites.find((q) => q.id === id)!), nail = m.sites.find((q) => q.id === 'nail')!; R.done.push('shrine0', 'shrine1'); const near = Math.hypot(a.x - nail.x, a.y - nail.y) < Math.hypot(b.x - nail.x, b.y - nail.y) ? a : b; R.x = nail.x; R.y = nail.y; const day = s.day; G.lose(s, G.siteFight(s, nail)); expect(s.day).toBe(day + 1); expect([R.x, R.y]).toEqual([near.x, near.y]); });
  test('chưa hồi sinh miếu nào thì về chỗ xuất phát', () => { const s = fresh(), R = s.regions.phong_chau, m = G.mapOf(s), q = m.sites.find((z) => z.id === 'den0')!; R.x = q.x; R.y = q.y; G.lose(s, G.siteFight(s, q)); expect([R.x, R.y]).toEqual([m.start.x, m.start.y]); });
  test('thua thí luyện hay đột phá thì đứng yên', () => { const s = fresh(), R = s.regions.phong_chau; R.x += 1; const x = R.x; G.lose(s, G.dungeonFight('gold', 1)); expect(R.x).toBe(x); });
});
