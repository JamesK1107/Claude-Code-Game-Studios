import { afterEach, describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { CAST, STORY, type Scene } from '../../src/core/config';
import { StoryRun, fill, finish, holds, rich, seen, speaker } from '../../src/core/story';
import { pack, unpack } from '../../src/core/save';
import { spec } from '../../tools/art-spec.mjs';
const T = (text: string, o = {}): Scene['panels'][number] => ({ text, ...o });
const SCENE: Scene = { heroes: ['thanh_giong'], flags: ['mao'], panels: [T('một'), T('có Gióng', { when: { hero: 'thanh_giong' } }), T('chưa có Gióng', { when: { noHero: 'thanh_giong' } }), T('', { choice: { id: 'nha', options: [{ id: 'a', text: 'A', then: [T('nhánh A')] }, { id: 'b', text: 'B', then: [T('nhánh B'), T('B nữa')] }] } }), T('chỉ sau A', { when: { choice: ['nha', 'a'] } }), T('chung')] };
const read = (r: StoryRun, pick: string): string[] => { const out: string[] = []; for (let p = r.next(); p; p = p.choice ? r.choose(pick) : r.next()) if (p.text) out.push(p.text); return out; };
afterEach(() => { delete STORY.thu; });
describe('khung truyện', () => {
  test('mỗi lựa chọn một nhánh rồi về mạch chung', () => { const s = G.newGame(1); expect(read(new StoryRun(SCENE, s), 'a')).toEqual(['một', 'chưa có Gióng', 'nhánh A', 'chỉ sau A', 'chung']); expect(read(new StoryRun(SCENE, s), 'b')).toEqual(['một', 'chưa có Gióng', 'nhánh B', 'B nữa', 'chung']); });
  test('điều kiện theo tướng, cờ, lựa chọn', () => { const s = G.newGame(1); G.addHero(s, 'thanh_giong'); s.flags.x = true; s.choices.nha = 'a'; expect(read(new StoryRun(SCENE, s), 'b')[1]).toBe('có Gióng'); expect(holds({ flag: 'x' }, s)).toBe(true); expect(holds({ noFlag: 'x' }, s)).toBe(false); expect(holds({ choice: ['nha', 'a'] }, s)).toBe(true); expect(holds({ choice: ['nha', 'a'] }, s, { nha: 'b' })).toBe(false); });
  test('bỏ qua dừng ở lựa chọn, chọn xong bỏ qua tiếp được', () => { const r = new StoryRun(SCENE, G.newGame(1)); expect(r.skip()?.choice?.id).toBe('nha'); expect(r.skip()?.choice?.id).toBe('nha'); r.choose('b'); expect(r.skip()).toBeNull(); expect(r.picks).toEqual({ nha: 'b' }); });
  test('chưa xem hết thì save không đổi gì; xem hết thì đánh dấu, lựa chọn và tướng vào cùng lúc', () => {
    STORY.thu = SCENE; const s = G.newGame(1), before = JSON.stringify(s), r = new StoryRun(SCENE, s); r.skip(); r.choose('a'); expect(JSON.stringify(s)).toBe(before); expect(seen(unpack(pack(s)), 'thu')).toBe(false);
    finish(s, 'thu', r.picks); const t = unpack(pack(s)); expect(seen(t, 'thu')).toBe(true); expect(t.choices).toEqual({ nha: 'a' }); expect(t.heroes.thanh_giong).toBeTruthy(); expect(t.team).toContain('thanh_giong'); expect(t.flags.mao).toBe(true); finish(t, 'thu'); expect(t.shards.thanh_giong ?? 0).toBe(0);
  });
  test('đã có sẵn tướng thì cảnh không cho thêm di vật', () => { STORY.thu = SCENE; const s = G.newGame(1); G.addHero(s, 'thanh_giong'); finish(s, 'thu'); expect(s.shards.thanh_giong ?? 0).toBe(0); });
});
describe('chữ và tên', () => {
  test('chữ đậm, chỉ dẫn và tên người chơi', () => { expect(rich('*(khẽ)* Gọi **Lý Thông** đi')).toEqual([{ text: 'khẽ', kind: 'aside' }, { text: ' Gọi ', kind: 'plain' }, { text: 'Lý Thông', kind: 'bold' }, { text: ' đi', kind: 'plain' }]); expect(fill('{heir}! {HEIR}!', 'Quân')).toBe('Quân! QUÂN!'); expect(G.newGame(1).name).toBe('An'); });
  test('Mão mang tên Lính gác cho tới khi được gọi tên', () => { const s = G.newGame(1); expect(speaker({ who: 'mao' }, s)).toBe('Lính gác'); s.flags.mao = true; expect(speaker({ who: 'mao' }, s)).toBe('Mão'); expect(speaker({ name: 'Giọng nói' }, s)).toBe('Giọng nói'); expect(speaker({ who: 'npc:ba_then' }, s)).toBe('Bà Then'); expect(speaker({ who: 'heir' }, s)).toBe('An'); });
  test('người chỉ có trong truyện có chỗ cho ảnh, không bắt buộc, không đứng trên bản đồ', () => { const l = spec().filter((x: { key: string }) => x.key.startsWith('cast/')); expect(CAST.map((c) => c.id)).toEqual(['mao', 'huong_dan_vien', 'nguoi_ban_ca', 'me_co_sen', 'ba_chai', 'lac_long_quan', 'au_co', 'dan_lang']); expect(l.map((x: { key: string }) => x.key)).toEqual(CAST.map((c) => `cast/${c.id}/portrait`)); expect(l.every((x: { optional?: boolean }) => x.optional)).toBe(true); const s = G.newGame(1); expect(G.mapOf(s).sites.some((q) => CAST.some((c) => c.id === q.ref))).toBe(false); });
});
