import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { ECO } from '../../src/core/config';
import { HEROES, heroDef } from '../../src/core/content';
import { pack, unpack } from '../../src/core/save';
const READY = ['thanh_giong', 'son_tinh', 'thuy_tinh', 'thach_sanh', 'chu_dong_tu', 'tien_dung', 'mai_an_tiem', 'chu_cuoi', 'tam', 'truong_chi', 'coc_tia', 'nghe_da', 'ma_troi', 'chim_lac'];
const at = (id: string, awaken: number, step = 20): G.GameState => { const s = G.newGame(1); G.addHero(s, id); s.heroes[id].step = step; s.heroes[id].awaken = awaken as G.AwakenTier; return s; };
const stats = (id: string, tier: number): ReturnType<typeof G.heroStats> => { const s = at(id, tier); return G.heroStats(s, s.heroes[id]); };

describe('thức tỉnh ba bậc', () => {
  test('máu, công, giáp tăng 10, 20, 40 phần trăm, không cộng dồn, không tính cho Tốc', () => {
    const no = stats('tam', 0), w = heroDef('tam').awaken.stats!;
    for (const [t, m] of [[1, 1.1], [2, 1.2], [3, 1.4]]) { const a = stats('tam', t); expect(a.hp / no.hp).toBeCloseTo(m, 2); expect(a.def / no.def).toBeCloseTo(m, 1); expect(a.atk / no.atk).toBeCloseTo(m * (1 + w.atk!), 2); expect(a.spd).toBe(no.spd); }
  });
  test('chỉ số riêng có từ bậc 1', () => { expect(stats('chu_cuoi', 1).spd - stats('chu_cuoi', 0).spd).toBe(heroDef('chu_cuoi').awaken.stats!.spd); });
  test('biến đổi chiêu chỉ có từ bậc 2', () => {
    const n = (t: number): number => G.heroSetup(at('chu_dong_tu', t), 'chu_dong_tu').skills[1].effects!.length; expect(n(1)).toBe(n(0)); expect(n(2)).toBe(n(0) + 1); expect(n(3)).toBe(n(2));
    const p = (t: number): number => G.heroSetup(at('thanh_giong', t), 'thanh_giong').passives?.length ?? 0; expect([0, 1, 2, 3].map(p)).toEqual([0, 0, 1, 1]);
  });
  test('cấp chiêu theo bậc là 1, 2, 3, 5; bản trùng chỉ cho di vật', () => {
    expect([0, 1, 2, 3].map((t) => G.heroSetup(at('tam', t), 'tam').skillLv)).toEqual([1, 2, 3, 5].map((v) => [v, v, v]));
    const s = at('tam', 0), was = JSON.stringify(s.heroes.tam); expect(G.addHero(s, 'tam').fresh).toBe(false); expect(JSON.stringify(s.heroes.tam)).toBe(was); expect(s.shards.tam).toBe(ECO.summon.dupShards.R);
  });
  test('giá từng bậc, thiếu di vật thì không lên và không mất gì', () => {
    const s = at('tam', 0); expect([1, 2, 3].map((t) => { const c = G.awakenCost(t); return [Object.values(c.mats)[0], c.relics]; })).toEqual([[10, 0], [20, 10], [35, 30]]);
    Object.assign(s.bag, { linh_moc: 99, linh_thuy: 99, linh_hai: 99 }); expect(G.awaken(s, 'tam')).toBeNull(); expect(s.heroes.tam.awaken).toBe(1);
    const bag = { ...s.bag }; expect(G.awaken(s, 'tam')).toContain('di vật'); expect(s.bag).toEqual(bag); s.shards.tam = 41; expect(G.awaken(s, 'tam')).toBeNull(); expect(s.shards.tam).toBe(31); expect(G.awaken(s, 'tam')).toBeNull(); expect(s.shards.tam).toBe(1); expect(s.heroes.tam.awaken).toBe(3); expect(G.awaken(s, 'tam')).toContain('cao nhất');
  });
  test.each(READY)('%s: tuyệt kỹ thay hẳn chiêu 3, không cộng thêm hiệu ứng bậc 2', (id) => { const u = heroDef(id).awaken.ultimate!, k = G.heroSetup(at(id, 3), id).skills; expect(k).toHaveLength(3); expect(k[2]).toEqual(u); expect(u.id).toBe('3'); expect(typeof u.shout).toBe('string'); expect(G.heroSetup(at(id, 2), id).skills[2].name).toBe(heroDef(id).skills[2].name); });
  test('bậc 3 đổi tên; ảnh trận chỉ đổi với bộ đầy đủ, còn lại có hào quang', () => {
    const giong = G.heroSetup(at('thanh_giong', 3), 'thanh_giong'), tam = G.heroSetup(at('tam', 3), 'tam'); expect(giong).toMatchObject({ name: 'Thiên Vương', art: 'heroes/thanh_giong_awakened', motion: 'mounted', aura: false });
    expect(tam).toMatchObject({ name: heroDef('tam').awaken.name, art: 'heroes/tam', face: 'heroes/tam_awakened', aura: true }); expect(G.heroSetup(at('tam', 2), 'tam')).toMatchObject({ name: 'Tấm', aura: false });
  });
  test('Thạch Sanh bậc 3 hiện là SSR, tướng khác giữ nguyên', () => { expect(G.rarityOf(at('thach_sanh', 2), 'thach_sanh')).toBe('SR'); expect(G.rarityOf(at('thach_sanh', 3), 'thach_sanh')).toBe('SSR'); for (const h of HEROES) if (h.id !== 'thach_sanh') expect(G.rarityOf(at(h.id, 3), h.id)).toBe(h.rarity); });
  test('Thánh Gióng dưới bậc 3 là cậu bé, sức gần bằng tướng R', () => {
    expect([0, 1, 2].map((t) => G.heroSetup(at('thanh_giong', t), 'thanh_giong').motion)).toEqual(['light', 'light', 'light']);
    const r = HEROES.filter((h) => h.rarity === 'R').map((h) => G.power(stats(h.id, 0))), avg = r.reduce((a, b) => a + b) / r.length, giong = G.power(stats('thanh_giong', 0)); expect(Math.abs(giong / avg - 1)).toBeLessThan(0.1);
  });
  test('save cũ: đã thức tỉnh thành bậc 2, bỏ cấp chiêu cũ', () => { const s = JSON.parse(JSON.stringify(at('tam', 0))); s.version = 2; s.heroes.tam = { ...s.heroes.tam, awake: true, sk: [3, 1, 1] }; delete s.heroes.tam.awaken; const t = unpack(pack(s)); expect(t.heroes.tam.awaken).toBe(2); expect(t.heroes.tam).not.toHaveProperty('sk'); expect(t.heroes.tam).not.toHaveProperty('awake'); });
});
