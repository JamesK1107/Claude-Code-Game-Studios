import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Battle, type Answer, type Command, type Unit } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { STORY, TALES } from '../../src/core/config';
import { HEROES } from '../../src/core/content';
import { StoryRun, askScene, nameScene } from '../../src/core/story';
const TEAM = ['thach_sanh', 'thanh_giong', 'nghe_da'];
/** A Cao Biền fight one scratch above the moment he wipes the names. */
function fight(ids = TEAM, seed = 5): { b: Battle; boss: Unit } {
  const s = G.newGame(seed); for (const id of ids) { G.addHero(s, id); s.heroes[id].step = 30; } s.team = [...ids]; s.heir.step = 30;
  const b = new Battle(G.setupFight(s, G.FINAL)); b.start(); const boss = b.units.find((u) => u.ref === 'cao_bien')!; boss.hp = Math.ceil(boss.stats.hp / 2) + 1; boss.statuses.push({ id: 'burn', turns: 9, src: 0, v: 5 }); return { b, boss };
}
/** Goes on until a question waits. Nobody can die on the way. */
function toAsk(b: Battle): number { let n = 0; for (let i = 0; i < 400 && !b.asking && !b.over; i++) { const u = b.advance(); for (const x of b.units) if (x.side === 'ally' && !x.dead) x.hp = Math.max(x.hp, 1000); if (!u) continue; if (u.side === 'ally') n++; const basic = u.skills.find((k) => k.effects)!; b.units.find((x) => x.boss)!.stats.def = 1e9; b.act({ skill: basic.id, target: b.targets(u, basic)[0].uid }); } return n; }
describe('Cao Biền xoá tên', () => {
  test('đúng: lần lượt từng tướng, về với máu và hồi chiêu cũ, rồi tới tên Long Hoàng', () => {
    const { b } = fight(); toAsk(b); const seen: string[] = [];
    while (b.asking) { const a = b.asking, u = b.unit(a.uid), was = [u.hp, u.shield, JSON.stringify(u.cds)]; seen.push(a.ref); expect(b.living('ally')).not.toContain(u); expect(b.advance()).toBeNull(); expect(b.asking).toBe(a); b.drain(); expect(b.answer(a.right)).toBe(true); expect(b.drain()).toEqual([{ e: 'recall', uid: u.uid }]); expect([u.hp, u.shield, JSON.stringify(u.cds)]).toEqual(was); expect(b.living('ally')).toContain(u); b.nails = 3; b.cap = 5; b.fire = 0; if (seen.length < 3) b.advance(); else break; }
    expect(seen).toEqual(TEAM); b.advance(); const ev = b.drain(); expect(ev[0]).toMatchObject({ e: 'named' }); expect(ev[1]).toMatchObject({ e: 'fire', fire: 8, cap: 8 }); expect([b.asking, b.nails, b.cap]).toEqual([null, 0, 8]);
  });
  test('sai: vắng đúng 2 lượt phe ta rồi được hỏi lại đúng câu cũ; tên Long Hoàng chờ đủ người', () => {
    const { b } = fight(); toAsk(b); const first = b.asking!; b.answer((first.right + 1) % 3); while (b.advance() === null && b.asking) b.answer((b.asking as { right: number }).right); const u = b.current!; const basic = u.skills.find((k) => k.effects)!; b.act({ skill: basic.id, target: b.targets(u, basic)[0].uid });
    expect(b.drain().some((e) => e.e === 'named')).toBe(false); const n = (u.side === 'ally' ? 1 : 0) + toAsk(b); expect(n).toBe(2); expect(b.asking).toEqual({ ...first, again: true }); b.answer(first.right); b.advance(); expect(b.drain().some((e) => e.e === 'named')).toBe(true);
  });
  test('đội chỉ còn Long Hoàng: không có câu hỏi, vẫn gọi được tên', () => { const { b } = fight(['thach_sanh']); const h = b.units.find((u) => u.ref === 'thach_sanh')!; h.dead = true; h.hp = 0; for (let i = 0; i < 60 && !b.drain().some((e) => e.e === 'named'); i++) { const u = b.advance(); expect(b.asking).toBeNull(); b.units[1].hp = b.units.find((x) => x.heir)!.hp = 9999; if (u) b.act({ skill: u.skills.find((k) => k.effects)!.id, target: 0 }); } expect(b.fire).toBe(8); expect(b.cap).toBe(8); });
  test('trống đã gục và trả lời sai hết: không thua oan, câu hỏi quay lại ngay', () => { const { b } = fight(['thach_sanh', 'nghe_da']); toAsk(b); const heir = b.units.find((u) => u.heir)!; heir.dead = true; heir.hp = 0; for (let i = 0; i < 2; i++) { b.answer((b.asking!.right + 1) % 3); b.advance(); } expect(b.over).toBeNull(); expect(b.asking!.again).toBe(true); });
  test.each([['còn 51%', 0.51], ['còn đầy máu', 1]])('một đòn chí mạng lúc %s: máu dừng ở 50%, hỏi đủ tên rồi mới hạ được', (_, at) => {
    const { b, boss } = fight(), half = Math.floor(boss.stats.hp / 2); boss.statuses = []; boss.hp = Math.ceil(boss.stats.hp * at); for (const u of b.units) if (u.side === 'ally') u.stats.atk = 1e9;
    const blow = (): void => { let u = b.advance(); while (!u && b.asking) { b.answer(b.asking.right); u = b.advance(); } if (!u) return; for (const x of b.units) if (x.side === 'ally') x.hp = x.stats.hp; const k = u.skills.find((x) => x.effects)!; b.act({ skill: k.id, target: b.targets(u, k)[0].uid }); };
    while (boss.hp > half) blow(); expect([boss.hp, boss.dead, b.over]).toEqual([half, false, null]);
    // A wrong answer keeps a hero away, and he still cannot fall.
    b.advance(); const a = b.asking!; b.answer((a.right + 1) % 3); while (b.advance() === null && b.asking) b.answer((b.asking as { right: number }).right); const u = b.current!, k = u.skills.find((x) => x.effects)!; b.act({ skill: k.id, target: b.targets(u, k)[0].uid }); expect([boss.hp, b.over]).toEqual([half, null]);
    for (let i = 0; i < 30 && !b.over; i++) blow(); expect(b.over).toBe('win'); expect(b.drain().some((e) => e.e === 'named')).toBe(true);
  });
  test('chỉ một lần mỗi trận', () => { const { b, boss } = fight(); toAsk(b); let n = 0; for (let i = 0; i < 900 && !b.over; i++) { if (b.asking) { n++; b.answer(b.asking.right); boss.hp = Math.ceil(boss.stats.hp * 0.4); } const u = b.advance(); if (u) b.act(b.choose(u)); } expect(n).toBe(3); });
  test('cùng seed, cùng lệnh thì cùng kết quả; câu trả lời nằm trong danh sách lệnh', () => {
    const run = (log?: (Command | Answer)[]): Battle => { const { b } = fight(TEAM, 9); let k = 0; while (!b.over) { const u = b.advance(); if (b.asking) { b.answer(log ? (log.shift() as Answer).answer : (b.asking.right + (k++ === 0 ? 1 : 0)) % 3); continue; } if (!u) break; const c = b.choose(u); b.act(u.side === 'ally' && log ? (log.shift() as Command) : c); } return b; };
    const a = run(), c = run([...a.log]); expect(a.log.filter((x) => 'answer' in x)).toHaveLength(4); expect([c.over, c.turns, c.units.map((u) => u.hp)]).toEqual([a.over, a.turns, a.units.map((u) => u.hp)]);
  });
  test('tướng nào của chương 1 cũng có câu hỏi, lời đúng bản đã duyệt', () => { expect(Object.keys(TALES.heroes).sort()).toEqual(HEROES.map((h) => h.id).sort()); const md = readFileSync('docs/TALES_CHAPTER_1.md', 'utf8'); for (const t of Object.values(TALES.heroes)) for (const x of [t.ask, t.right, ...t.wrong, t.back ?? t.caption!]) expect(md).toContain(x); });
  test('bốn tướng truyện có câu của An trong cảnh 18, tướng khác thì không', () => {
    const said = (id: string, right: boolean, again = false): string[] => { const r = new StoryRun(askScene({ ref: id, options: ['a', 'b', 'c'], right: 1, again }, false), G.newGame(1)), out: string[] = []; for (let p = r.next(); p; p = p.choice ? r.choose(right ? '1' : '0') : r.next()) out.push(p.text ?? p.sfx ?? p.caption!); return out; };
    expect(said('chu_dong_tu', true)).toEqual(['Kẻ khố rách ấy đã làm gì?', 'Chử Đồng Tử. Nhường cha cái khố.', 'TÙNG!', 'Cha ta vẫn ấm.']); expect(said('tien_dung', true)[1]).toBe('Tiên Dung. Chọn người nghèo nhất bến sông.'); expect(said('nghe_da', true)).toEqual(['Cục đá ấy có ích gì?', 'TÙNG!', 'Gầm một tiếng, ngồi xuống đúng chỗ.']); expect(said('tam', false, true)).toEqual(['Khoan. Cho tôi nhớ lại lần nữa.', 'Con bé ấy chết rồi hoá thành gì?', 'Sai rồi. Lại thêm một người không ai nhớ.']);
    expect(nameScene().panels[0].text).toBe('Vậy còn tên **ngươi**?'); expect(new Set(STORY.c18.panels.map((p) => p.part))).toEqual(new Set(['open', 'thach_sanh', 'thanh_giong', 'chu_dong_tu', 'tien_dung', 'self']));
  });
});
