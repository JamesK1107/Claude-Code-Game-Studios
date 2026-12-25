import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { CAST, STORY, type Scene } from '../../src/core/config';
import { OPENING, StoryRun, beforeBoss, due, fill, finish, holds, onVisit, rich, seen, speaker } from '../../src/core/story';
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
const REAL = Object.keys(STORY).filter((k) => /^c\d+$/.test(k));
const play = (s: G.GameState, ids: string[], pick = 0): void => { for (const id of ids) { const r = new StoryRun(STORY[id], s); for (let p = r.next(); p; p = p.choice ? r.choose(p.choice.options[pick].id) : r.next()); finish(s, id, r.picks); } };
const texts = (id: string, s: G.GameState, pick = 0): string => { const r = new StoryRun(STORY[id], s), out: string[] = []; for (let p = r.next(); p; p = p.choice ? r.choose(p.choice.options[pick].id) : r.next()) out.push(p.text ?? p.caption ?? ''); return out.join('\n'); };
describe('21 cảnh chương 1', () => {
  test('đủ cảnh, đúng lời trong kịch bản, không còn chữ An viết cứng', () => {
    expect(REAL).toHaveLength(21); const md = readFileSync('docs/STORY_CHAPTER_1.md', 'utf8').replace(/\s+/g, ' ');
    const all: string[] = []; const walk = (l: Scene['panels']): void => { for (const p of l) { for (const t of [p.text, p.caption]) if (t) all.push(t); for (const o of p.choice?.options ?? []) { all.push(o.text); walk(o.then); } } }; for (const id of REAL) walk(STORY[id].panels);
    const low = md.toLowerCase(), missing = all.map((t) => fill(t.replace(/^\*\(.+?\)\* ?/, ''), 'An').trim()).filter((t) => t && !low.includes(t.toLowerCase())); expect(missing).toEqual([]); expect(all.filter((t) => /(?<![\wÀ-ỹ])An(?![\wÀ-ỹ])(?! Tiêm)/.test(t))).toEqual([]);
  });
  test('đi đúng thứ tự thì đủ 4 tướng truyện và cảnh nào cũng được xem', () => {
    const s = G.newGame(3); play(s, OPENING); expect(s.heroes.thach_sanh).toBeTruthy(); expect(due(s)).toEqual([]); s.flags.prologue = true; expect(due(s)).toEqual(['c4']); play(s, due(s));
    for (const [r, own] of [['phong_chau', ['c5']], ['long_bien', ['c11']], ['hai_mon', ['c14']]] as const) { G.enterRegion(s, r); s.regions[r].done.push('shrine0'); expect(due(s)).toEqual(own); play(s, due(s)); const v = onVisit(s, r, r === 'phong_chau' ? 'altar' : 'market'); if (v) play(s, [v]); play(s, beforeBoss(s, r)); s.regions[r].nail = true; play(s, due(s)); }
    play(s, beforeBoss(s, 'dai_la')); s.flags.final = true; expect(due(s)).toEqual(['c19', 'c20', 'c21']); play(s, due(s));
    expect(REAL.filter((id) => !seen(s, id))).toEqual(['c18']); expect(Object.keys(s.heroes)).toEqual(expect.arrayContaining(['thach_sanh', 'thanh_giong', 'chu_dong_tu', 'tien_dung'])); expect(s.flags.mao && s.flags.long_hoang).toBe(true); expect(s.choices).toEqual({ wood: 'house', fox: 'spare', feud: 'son' });
  });
  test('vào Hải Môn trước: chưa có Thánh Gióng thì Thạch Sanh nói thay, cảnh sót được phát bù trước trùm', () => {
    const s = G.newGame(4); play(s, OPENING); s.flags.prologue = true; play(s, due(s)); G.enterRegion(s, 'hai_mon');
    expect(beforeBoss(s, 'hai_mon')).toEqual(['c14', 'c15']); const both = STORY.c14.panels.at(-1)!.choice!.options; expect(both).toHaveLength(3);
    const without = [0, 1, 2].map((i) => texts('c14', s, i)); G.addHero(s, 'thanh_giong'); const withG = [0, 1, 2].map((i) => texts('c14', s, i)); expect(without.some((t, i) => t !== withG[i])).toBe(true); delete s.heroes.thanh_giong;
    s.regions.hai_mon.nail = true; G.enterRegion(s, 'phong_chau'); expect(beforeBoss(s, 'phong_chau')).toEqual(['c6', 'c7']); play(s, beforeBoss(s, 'phong_chau')); expect(s.heroes.thanh_giong).toBeTruthy(); G.enterRegion(s, 'long_bien'); expect(beforeBoss(s, 'long_bien')).toEqual(['c10', 'c11', 'c12']);
  });
  test('đã nhổ đinh Long Biên thì Âu Cơ không dặn chuyện đầm lớn nữa', () => { const s = G.newGame(5); expect(texts('c9', s)).toContain('Trên đinh có ấn của Cao Biền'); G.enterRegion(s, 'long_bien'); s.regions.long_bien.nail = true; expect(texts('c9', s)).not.toContain('Trên đinh có ấn'); });
  test('bỏ qua mọi cảnh vẫn nhận đủ tướng', () => { const s = G.newGame(6); for (const id of REAL) { const r = new StoryRun(STORY[id], s); for (let p = r.skip(); p?.choice; p = (r.choose(p.choice.options[0].id), r.skip())); finish(s, id, r.picks); } for (const h of ['thach_sanh', 'thanh_giong', 'chu_dong_tu', 'tien_dung']) expect(s.heroes[h], h).toBeTruthy(); });
});
