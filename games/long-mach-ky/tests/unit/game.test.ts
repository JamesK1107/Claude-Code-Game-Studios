import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { ECO } from '../../src/core/config';
import { HEROES } from '../../src/core/content';
import { pack, unpack } from '../../src/core/save';
import { findPath, generate } from '../../src/core/world';
const rich = (n = 9): G.GameState => { const s = G.newGame(n); Object.assign(s.bag, { coins: 1e7, ngoc: 1e6, tinh_thach: 1e4, linh_moc: 1e3, linh_thuy: 1e3, linh_hai: 1e3 }); return s; };
describe('nuôi tướng', () => {
  test('nâng gì cũng làm lực chiến tăng', () => { const s = rich(); s.heir.step = 10; for (const h of HEROES) G.addHero(s, h.id); for (const h of HEROES) { const x = s.heroes[h.id], p = (): number => G.power(G.heroStats(s, x)); let a = p(); G.levelUp(s, h.id); expect(p(), h.id).toBeGreaterThan(a); a = p(); G.upgradeWeapon(s, h.id); expect(p(), h.id).toBeGreaterThan(a); for (const t of [1, 2, 3] as const) { a = p(); x.awaken = t; expect(p()).toBeGreaterThan(a); } } });

});
describe('thế giới', () => {
  test('cùng seed cho cùng bản đồ', () => expect(generate('phong_chau', 5, [], [])).toEqual(generate('phong_chau', 5, [], [])));
  test('bước đi tốn đúng số ngày đã báo', () => { const s = G.newGame(12), m = G.mapOf(s), R = s.regions.phong_chau; R.roam = []; const q = m.sites.find((x) => x.id === 'village')!, p = findPath(m, R, q)!, d = s.day; for (const c of p.path) G.step(s, c.x, c.y); expect(s.day - d).toBe(p.days); });
  test('sang tháng mới có thuế và chợ có hàng lại', () => { const s = rich(); while (typeof G.buy(s, 'tinh_thach') !== 'string'); s.regions.phong_chau.restored = '1'.repeat(400); expect(G.passDays(s, 30)?.coins).toBe(400 * ECO.month.coinsPerTile); expect(typeof G.buy(s, 'tinh_thach')).not.toBe('string'); });
  test('nhận thưởng một lần', () => { const s = G.newGame(1); G.win(s, G.PROLOGUE); expect(G.claim(s, 'ach', 'first_win')).toBeTruthy(); expect(G.claim(s, 'ach', 'first_win')).toBeNull(); });
  test('thắng một nơi hai lần không nhận hai lần thưởng khôi phục', () => { const s = G.newGame(1), q = G.mapOf(s).sites.find((x) => x.id === 'shrine0')!, f = G.siteFight(s, q); expect(G.win(s, f).give.ngoc).toBe(80); expect(G.win(s, f).give.ngoc).toBeUndefined(); });
});
describe('lưu game', () => {
  test('lưu rồi mở lại giống hệt, chơi tiếp ra cùng kết quả', () => { const s = rich(); s.regions.phong_chau.done.push('shrine0'); s.bag.calls = 20; G.summonCommon(s, 10); const t = unpack(JSON.parse(JSON.stringify(pack(s)))); expect(t).toEqual(s); expect(G.summonCommon(t, 10)).toEqual(G.summonCommon(s, 10)); });
  test('từ chối file hỏng, file lạ, file mới hơn', () => { const f = pack(G.newGame(1)); expect(() => unpack({ ...f, body: f.body.replace('2000', '9999') })).toThrow('hỏng'); expect(() => unpack({ a: 1 })).toThrow(); const n = G.newGame(1); n.version = 99; expect(() => unpack(pack(n))).toThrow('mới hơn'); });
});
