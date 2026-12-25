import * as THREE from 'three';
import { afterEach, describe, expect, test, vi } from 'vitest';
import scales from '../../data/art_scale.json';
import { ENEMIES, HEROES } from '../../src/core/content';
import { enemySetup, heroSetup, newGame, addHero } from '../../src/core/game';
import type { Unit } from '../../src/core/battle/battle';
import { art, artScale, fallbacks } from '../../src/presentation/art';
import { UnitView } from '../../src/scenes/battleScene';
const unit = (artKey: string, scale: number): Unit => ({ art: artKey, scale, motion: 'light', side: 'enemy' }) as unknown as Unit;
const stub = (): void => { vi.spyOn(art, 'sprite').mockImplementation(async () => { const tex = new THREE.Texture(); tex.image = { width: 8, height: 8 }; return { tex, px: 0.5, py: 1, k: 1, aspect: 1, real: false }; }); };
afterEach(() => { vi.restoreAllMocks(); art.index = {}; });

describe('cỡ riêng của nhân vật', () => {
  test('tra theo đường dẫn ảnh, không có tên thì là 1', () => { expect(artScale('heroes/thanh_giong')).toBe(0.62); expect(artScale('heroes/thanh_giong_awakened')).toBe(1.3); expect(artScale('heroes/thach_sanh')).toBe(1); });
  test('mọi đường dẫn trong bảng đều là nhân vật có thật', () => { const known = new Set([...HEROES.flatMap((x) => [`heroes/${x.id}`, `heroes/${x.id}_awakened`]), ...ENEMIES.map((x) => `${x.boss ? 'bosses' : 'enemies'}/${x.id}`)]); for (const [k, v] of Object.entries(scales)) { expect(known.has(k), k).toBe(true); expect(v).toBeGreaterThan(0); } });
  test('hình, thanh máu, bóng và vòng lượt cùng theo cỡ', async () => {
    stub(); const a = new UnitView(unit('heroes/thach_sanh', 1), 1), b = new UnitView(unit('heroes/coc_tia', 1), 1); await a.load(); await b.load();
    expect(b.size).toBeCloseTo(0.65); for (const f of [(v: UnitView) => v.height, (v: UnitView) => v.shadow.scale.x, (v: UnitView) => v.ring.scale.x, (v: UnitView) => v.u.dim.value.y]) expect(f(b) / f(a)).toBeCloseTo(0.65);
  });
  test('đổi hình giữa trận thì bóng và vòng đổi theo', async () => {
    stub(); const v = new UnitView(unit('bosses/ho_tinh', 1.65), -1); await v.load(); expect(v.shadow.scale.x).toBeCloseTo(0.85 * 1.65);
    v.unit.scale = 1; await v.morph('heroes/coc_tia'); expect(v.shadow.scale.x).toBeCloseTo(0.85 * 0.65); expect(v.ring.scale.x).toBeCloseTo(1.05 * 0.65); expect(v.u.dim.value.y).toBeCloseTo(3.05 * 0.65);
  });
  test('không đụng vào dữ liệu trận đấu', () => { const s = newGame(1); addHero(s, 'coc_tia'); expect(heroSetup(s, 'coc_tia').scale).toBe(1); expect(enemySetup('binh_dau', 5).scale).toBe(enemySetup('ma_cay', 5).scale); });
});
describe('thứ tự tìm thẻ', () => {
  test('card, portrait, rồi idle', () => expect(fallbacks('heroes/tam/card')).toEqual(['heroes/tam/card', 'heroes/tam/portrait', 'heroes/tam/idle']));
  test('tướng thức tỉnh tìm hết thư mục của mình rồi mới lùi về thư mục thường', () => expect(fallbacks('heroes/son_tinh_awakened/card')).toEqual(['card', 'portrait', 'idle'].map((x) => `heroes/son_tinh_awakened/${x}`).concat(['card', 'portrait', 'idle'].map((x) => `heroes/son_tinh/${x}`))));
  test('chân dung trong thoại và cảnh cắt không bao giờ lấy thẻ', () => { for (const k of ['heroes/tam/portrait', 'heroes/son_tinh_awakened/portrait', 'bosses/moc_tinh/portrait', 'heir/male/portrait']) expect(fallbacks(k).some((x) => x.endsWith('/card'))).toBe(false); });
  test('chỉ ảnh card thật mới phủ kín khung', () => { const e = { u: 'x', w: 2, h: 3, px: 0.5, py: 1 }; art.index = { 'heroes/tam/card': e, 'heroes/chu_cuoi/portrait': e }; expect(art.full('heroes/tam/card')).toBe(true); expect(art.full('heroes/chu_cuoi/card')).toBe(false); expect(art.look('heroes/chu_cuoi/card').from).toBe('heroes/chu_cuoi/portrait'); });
});
