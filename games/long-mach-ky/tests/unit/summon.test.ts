import { describe, expect, test } from 'vitest';
import { closeChapter } from '../../src/core/guide';
import * as G from '../../src/core/game';
import { ACHIEVEMENTS, ECO, EVENTS, MATERIALS } from '../../src/core/config';
import { ALL_HEROES, HEROES, heroDef } from '../../src/core/content';
import { Rng } from '../../src/core/rng';
import { pack, unpack } from '../../src/core/save';
const POOL = ['thanh_giong', 'son_tinh', 'thuy_tinh', 'thach_sanh', 'chu_dong_tu', 'tien_dung', 'mai_an_tiem', 'chu_cuoi', 'tam', 'truong_chi', 'coc_tia', 'nghe_da', 'ma_troi', 'chim_lac'];
const N = 200000;
/** A save past the first shrine, with nothing left to call. */
const open = (): G.GameState => { const s = G.newGame(1); s.regions.phong_chau.done.push('shrine0'); return s; };

describe('kho tướng Chương 1', () => {
  test('đúng 14 tướng, mười tướng còn lại vẫn nằm trong dữ liệu', () => { expect(HEROES.map((h) => h.id).sort()).toEqual([...POOL].sort()); expect(ALL_HEROES).toHaveLength(25); });
  test('Tiên Dung đúng số liệu', () => { const d = heroDef('tien_dung'); expect(d).toMatchObject({ rarity: 'SR', motion: 'light', color: '#F6AD55', glyph: '👑', stats: { hp: 10800, atk: 2300, def: 430, spd: 114, crit: 0.05 } }); expect(d.skills.map((k) => [k.name, k.cost])).toEqual([['Dải Lụa', 0], ['Thuyền Rồng', 2], ['Chọn Người Bến Sông', 3]]); expect(d.voice).toEqual(['Thuyền ta, ta lái. Chồng ta, ta chọn.', 'Mất ngai thì mở chợ, có gì mà khóc?']); });
  test('sự kiện không còn cho di vật của tướng chưa mở', () => { for (const e of EVENTS) for (const c of e.choices) for (const k of Object.keys(c.give)) if (k.startsWith('shard:')) expect(POOL, e.id).toContain(k.slice(6)); });
  test('thành tựu tướng là 8, 11, 14 và không còn thành tựu tháp', () => { expect(ACHIEVEMENTS.filter((a) => a.stat === 'heroes').map((a) => a.n)).toEqual([8, 11, 14]); expect(ACHIEVEMENTS.some((a) => a.stat === 'tower')).toBe(false); });
});
describe('Gọi Thường', () => {
  test('tỉ lệ khớp số công bố, tính cả bảo hiểm, không ra tướng ngoài kho', () => {
    const r = new Rng(3), c = ECO.summon.common; let pity = 0, rare = 0, dry = 0; for (let i = 0; i < N; i++) { const o = G.rollCommon(pity, r); pity = o.pity; if (!['N', 'R'].includes(o.r) || !POOL.includes(o.id)) throw new Error(o.id); if (o.r === 'R') { rare++; dry = 0; } else if (++dry >= c.pity) throw new Error('quá bảo hiểm'); }
    const q = 1 - c.rates.R; expect(rare / N).toBeCloseTo((1 - q) / (1 - q ** c.pity), 2);
  });
  test('bốn lượt không ra R thì lượt thứ năm chắc chắn', () => { for (let k = 0; k < 200; k++) expect(G.rollCommon(4, new Rng(k)).r).toBe('R'); });
  test('mở sau miếu đầu tiên và tặng 3 lượt', () => { const s = G.newGame(1); expect(G.commonOpen(s)).toBe(false); expect(G.summonCommon(s, 1)).toBeNull(); const q = G.mapOf(s).sites.find((x) => x.id === 'shrine0')!; G.win(s, G.siteFight(s, q)); expect(G.commonOpen(s)).toBe(true); expect(s.bag.calls).toBe(3); expect(G.summonCommon(s, 3)).toHaveLength(3); expect(s.bag.calls).toBe(0); expect(G.summonCommon(s, 1)).toBeNull(); });
  test('mỗi tháng tặng 1, dừng khi Long Hoàng đạt Thông Mạch', () => { const s = open(); s.bag.calls = 0; G.passDays(s, 30); expect(s.bag.calls).toBe(1); G.passDays(s, 60); expect(s.bag.calls).toBe(3); s.heir.step = 19; G.passDays(s, 30); expect(s.bag.calls).toBe(3); });
  test('mua tối đa 5 lượt mỗi tháng', () => { const s = open(); s.bag.calls = 0; s.bag.coins = 1e6; for (let i = 0; i < 5; i++) expect(G.buyCall(s)).toBeNull(); expect(G.buyCall(s)).toContain('5 lượt'); expect(s.bag.calls).toBe(5); G.passDays(s, 30); expect(G.buyCall(s)).toBeNull(); s.bag.coins = 0; expect(G.buyCall(s)).toContain('Đồng Tiền'); });
});
describe('Gọi Thần', () => {
  test('tỉ lệ khớp, chỉ ra SR và SSR trong kho', () => { const r = new Rng(3); let st: G.DivineState = { pity: 0, guaranteed: false, featured: 'thanh_giong' }, ssr = 0, f = 0; for (let i = 0; i < N * 3; i++) { const o = G.rollDivine(st, r); st = o.st; if (!POOL.includes(o.id)) throw new Error(o.id); if (o.r === 'SSR') { ssr++; if (o.id === 'thanh_giong') f++; } else expect(o.r).toBe('SR'); } const p = ECO.summon.divine.rates.SSR; expect(ssr / (N * 3)).toBeCloseTo(p / (1 - (1 - p) ** 60), 2); expect(f / ssr).toBeCloseTo(2 / 3, 1); }, 20000);
  test('lượt 60 chắc chắn SSR; trượt người đã chọn thì lần sau chắc chắn', () => { const r = new Rng(1); for (let k = 0; k < 40; k++) { const g = k % 2 === 0, o = G.rollDivine({ pity: 59, guaranteed: g, featured: 'son_tinh' }, r); expect(o.r).toBe('SSR'); expect(o.st.pity).toBe(0); if (g) expect(o.id).toBe('son_tinh'); else expect(o.st.guaranteed).toBe(o.id !== 'son_tinh'); } });
  test('khoá tới khi hết Chương 1, lúc đó tặng 10 vé', () => { const s = open(); s.bag.tokens = 3; expect(G.divineOpen(s)).toBe(false); expect(G.summonDivine(s, 1)).toBeNull(); expect(s.bag.tokens).toBe(3); G.win(s, G.FINAL); expect(G.divineOpen(s)).toBe(false); expect(s.bag.tokens).toBe(3); s.flags.story_c21 = true; closeChapter(s); expect(G.divineOpen(s)).toBe(true); expect(s.bag.tokens).toBe(13); expect(G.summonDivine(s, 10)).toHaveLength(10); expect(s.bag.tokens).toBe(3); expect(G.summonDivine(s, 10)).toBeNull(); expect(s.bag.tokens).toBe(3); });
  test('100 Linh Ngọc đổi 1 vé, đổi được cả khi còn khoá', () => { const s = open(); s.bag.ngoc = 250; expect(G.exchangeTicket(s)).toBeNull(); expect(G.exchangeTicket(s)).toBeNull(); expect(G.exchangeTicket(s)).toContain('Linh Ngọc'); expect(s.bag).toMatchObject({ ngoc: 50, tokens: 2 }); });
});
describe('trùng tướng', () => { test('đổi thành di vật của chính tướng đó: N 3, R 5, SR 10, SSR 20', () => { const s = G.newGame(1); for (const [id, n] of [['nghe_da', 3], ['tam', 5], ['tien_dung', 10], ['thanh_giong', 20]] as const) { expect(G.addHero(s, id).fresh).toBe(true); expect(s.shards[id] ?? 0).toBe(0); expect(G.addHero(s, id).fresh).toBe(false); expect(s.shards[id]).toBe(n); } }); });
test('save cũ: đổi sang hai loại gọi, tướng chưa mở được cất đi', () => {
  const s = JSON.parse(JSON.stringify(open())); s.version = 4; s.summon = { pity: 12, guaranteed: true, total: 20, featured: 'hai_ba_trung', history: [] }; delete s.bag.calls; s.flags.freeTen = true; s.heroes.cao_lo = { ...s.heroes.thach_sanh, id: 'cao_lo' }; s.team = ['cao_lo', 'thach_sanh'];
  const t = unpack(pack(s)); expect(t.summon).toEqual({ common: 0, divine: { pity: 12, guaranteed: true, featured: 'thanh_giong' }, total: 20, history: [] }); expect(t.bag.calls).toBe(0); expect(Object.keys(t.heroes)).toEqual(['thach_sanh']); expect(t.team).toEqual(['thach_sanh']); expect(MATERIALS.tokens.name).toBe('Vé Thần');
});
