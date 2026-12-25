import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { ECO } from '../../src/core/config';
import { HEROES } from '../../src/core/content';
import { Rng } from '../../src/core/rng';
import { pack, unpack } from '../../src/core/save';
import { findPath, generate } from '../../src/core/world';
const rich = (n = 9): G.GameState => { const s = G.newGame(n); Object.assign(s.bag, { coins: 1e7, ngoc: 1e6, tinh_thach: 1e4, linh_moc: 1e3, linh_thuy: 1e3, linh_hai: 1e3, merit: 999 }); return s; };
describe('gọi tướng', () => {
  test('chắc chắn SSR ở lượt 60 và bảo đảm tướng tỉ lệ cao', () => { const r = new Rng(1); for (let k = 0; k < 40; k++) { let st: G.SummonState = { pity: 59, guaranteed: k % 2 === 0, total: 0, featured: 'son_tinh' }; const o = G.rollOne(st, r); expect(o.r).toBe('SSR'); expect(o.st.pity).toBe(0); if (st.guaranteed) expect(o.id).toBe('son_tinh'); else expect(o.st.guaranteed).toBe(o.id !== 'son_tinh'); st = o.st; } });
  test('gọi 10 luôn có SR trở lên', () => { const r = new Rng(2); for (let k = 0; k < 3000; k++) expect(G.rollMany({ pity: 0, guaranteed: false, total: 0, featured: 'thanh_giong' }, 10, r).pulls.some((p) => p.r !== 'R')).toBe(true); });
  test('một triệu lượt khớp tỉ lệ công bố', () => { const r = new Rng(3); let st: G.SummonState = { pity: 0, guaranteed: false, total: 0, featured: 'thanh_giong' }, ssr = 0, f = 0; const N = 1e6; for (let i = 0; i < N; i++) { const o = G.rollOne(st, r); st = o.st; if (o.r === 'SSR') { ssr++; if (o.id === 'thanh_giong') f++; } } expect(N / ssr).toBeGreaterThan(27.4); expect(N / ssr).toBeLessThan(28.5); expect(f / ssr).toBeCloseTo(2 / 3, 2); }, 20000);
  test('trừ đúng tiền, thiếu thì không quay', () => { const s = G.newGame(1); s.flags.freeTen = true; s.bag.ngoc = 150; s.bag.tokens = 1; expect(G.summon(s, 10)).toBeNull(); expect(s.bag.ngoc).toBe(150); G.summon(s, 1); expect(s.bag.tokens).toBe(0); expect(s.bag.ngoc).toBe(150); G.summon(s, 1); expect(s.bag.ngoc).toBe(50); });
});
describe('nuôi tướng và Linh Ấn', () => {
  test('lên cấp dừng ở giới hạn sao và cảnh giới', () => { const s = rich(), h = s.heroes.thach_sanh; while (!G.levelUp(s, 'thach_sanh')); expect(h.lv).toBe(20); s.heir.realm = 3; while (!G.levelUp(s, 'thach_sanh')); expect(h.lv).toBe(ECO.levelCap['3']); expect(G.starUp(s, 'thach_sanh')).toBeNull(); expect(h.star).toBe(4); });
  test('nâng gì cũng làm lực chiến tăng', () => { const s = rich(); s.heir.realm = 3; for (const h of HEROES) G.addHero(s, h.id); for (const h of HEROES) { const x = s.heroes[h.id], p = (): number => G.power(G.heroStats(s, x)); let a = p(); G.levelUp(s, h.id); expect(p(), h.id).toBeGreaterThan(a); a = p(); x.star++; expect(p()).toBeGreaterThan(a); a = p(); x.awake = true; expect(p()).toBeGreaterThan(a); } });
  test('gắn nhanh không làm yếu đi, ấn không bị hai tướng đeo', () => { const s = rich(); for (const h of HEROES.slice(0, 8)) G.addHero(s, h.id); for (let i = 0; i < 80; i++) G.makeSeal(s); for (const id of Object.keys(s.heroes)) { const b = G.power(G.heroStats(s, s.heroes[id])); G.autoEquip(s, id); expect(G.power(G.heroStats(s, s.heroes[id]))).toBeGreaterThanOrEqual(b); } const w = Object.values(s.heroes).flatMap((h) => h.seals).filter(Boolean); expect(new Set(w).size).toBe(w.length); const before = s.seals.length; G.salvage(s, s.seals.map((x) => x.uid)); expect(s.seals.length).toBe(w.length); expect(before).toBeGreaterThan(w.length); });
  test('cường hóa tới +15 rồi dừng', () => { const s = rich(), x = G.makeSeal(s); let n = 0; while (!G.upgradeSeal(s, x.uid)) n++; expect(n).toBe(15); expect(x.subs).toHaveLength(4); });
});
describe('thế giới', () => {
  test('cùng seed cho cùng bản đồ', () => expect(generate('phong_chau', 5, [], [])).toEqual(generate('phong_chau', 5, [], [])));
  test('bước đi tốn đúng số ngày đã báo', () => { const s = G.newGame(12), m = G.mapOf(s), R = s.regions.phong_chau; R.roam = []; const q = m.sites.find((x) => x.id === 'village')!, p = findPath(m, R, q)!, d = s.day; for (const c of p.path) G.step(s, c.x, c.y); expect(s.day - d).toBe(p.days); });
  test('sang tháng mới có thuế và chợ có hàng lại', () => { const s = rich(); while (typeof G.buy(s, 'tinh_thach') !== 'string'); s.regions.phong_chau.restored = '1'.repeat(400); expect(G.passDays(s, 30)?.coins).toBe(400 * ECO.month.coinsPerTile); expect(typeof G.buy(s, 'tinh_thach')).not.toBe('string'); });
  test('nhận thưởng một lần', () => { const s = G.newGame(1); G.win(s, G.PROLOGUE); expect(G.claim(s, 'ach', 'first_win')).toBeTruthy(); expect(G.claim(s, 'ach', 'first_win')).toBeNull(); });
  test('thắng một nơi hai lần không nhận hai lần thưởng khôi phục', () => { const s = G.newGame(1), q = G.mapOf(s).sites.find((x) => x.id === 'shrine0')!, f = G.siteFight(s, q); expect(G.win(s, f).give.ngoc).toBe(80); expect(G.win(s, f).give.ngoc).toBeUndefined(); });
});
describe('lưu game', () => {
  test('lưu rồi mở lại giống hệt, chơi tiếp ra cùng kết quả', () => { const s = rich(); G.summon(s, 10); const t = unpack(JSON.parse(JSON.stringify(pack(s)))); expect(t).toEqual(s); expect(G.summon(t, 10)).toEqual(G.summon(s, 10)); });
  test('từ chối file hỏng, file lạ, file mới hơn', () => { const f = pack(G.newGame(1)); expect(() => unpack({ ...f, body: f.body.replace('2000', '9999') })).toThrow('hỏng'); expect(() => unpack({ a: 1 })).toThrow(); const n = G.newGame(1); n.version = 99; expect(() => unpack(pack(n))).toThrow('mới hơn'); });
  test('nâng cấp được save cũ', () => { const s = G.newGame(1) as unknown as Record<string, unknown>; s.version = 0; delete s.achieved; const t = unpack(pack(s as unknown as G.GameState)); expect(t.version).toBe(G.SAVE_VERSION); expect(t.achieved).toEqual([]); });
});
