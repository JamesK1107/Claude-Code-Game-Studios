import { describe, expect, test } from 'vitest';
import { eventFx, FX, skillFx } from '../../src/presentation/fx';
import type { BattleEvent } from '../../src/core/battle/battle';
import { HEROES, ENEMIES } from '../../src/core/content';
import { spec } from '../../tools/art-spec.mjs';
const all = (): boolean => true, none = (): boolean => false;
const dmg = (kind: string): BattleEvent => ({ e: 'dmg', uid: 1, src: 2, v: 9, crit: false, shield: 0, hp: 5, kind }) as unknown as BattleEvent;
describe('hiệu ứng vẽ tay', () => {
  test('hình mặc định theo kiểu ra đòn, chiêu ghi fx thì theo chiêu', () => { expect(['melee', 'smash', 'ranged', 'cast'].map((anim) => skillFx({ anim: anim as 'melee' }))).toEqual(['slash', 'smash', 'shot', null]); expect(skillFx({ anim: 'melee', fx: 'stab' })).toBe('stab'); expect(skillFx({ anim: 'cast', fx: 'fire' })).toBe('fire'); });
  test('thiêu đốt, khiên, hồi máu có hình riêng; độc và cọc thì không', () => { expect(eventFx(dmg('burn'), { anim: 'melee' }, all)).toBe('fire'); expect(eventFx(dmg('hit'), { anim: 'melee' }, all)).toBe('slash'); expect(eventFx(dmg('poison'), { anim: 'melee' }, all)).toBeNull(); expect(eventFx({ e: 'shield', uid: 1, v: 5 }, null, all)).toBe('shield'); expect(eventFx({ e: 'heal', uid: 1, v: 5, hp: 9 }, null, all)).toBe('heal'); expect(eventFx({ e: 'heal', uid: 1, v: 0, hp: 9 }, null, all)).toBeNull(); });
  test('chưa có ảnh thì giữ hiệu ứng cũ', () => { for (const k of ['hit', 'burn']) expect(eventFx(dmg(k), { anim: 'melee', fx: 'stab' }, none)).toBeNull(); expect(eventFx(dmg('hit'), { fx: 'stab', anim: 'melee' }, (k) => k === 'fx/slash')).toBeNull(); });
  test('bảy hình nằm trong danh sách art, không bắt buộc; chiêu chỉ ghi hình có thật', () => { const l = spec().filter((x: { key: string }) => x.key.startsWith('fx/')); expect(l.map((x: { key: string }) => x.key)).toEqual(FX.map((f) => `fx/${f}`)); expect(l.every((x: { optional?: boolean; kind: string }) => x.optional && x.kind === 'fx')).toBe(true); for (const s of [...HEROES, ...ENEMIES].flatMap((x) => x.skills)) if (s.fx) expect(FX).toContain(s.fx); });
});
