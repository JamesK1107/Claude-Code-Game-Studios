import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { pack, planWrite, readSlot, type SaveFile } from '../../src/core/save';

const good = (name: string): SaveFile => pack(G.newGame(1, name));
const damaged = (name: string): SaveFile => { const f = good(name); return { ...f, body: f.body.slice(0, -20) }; };
const newer = (name: string): SaveFile => { const s = G.newGame(1, name); s.version = G.SAVE_VERSION + 1; return pack(s); };

describe('đọc ô save', () => {
  test('ô không có gì là ô trống', () => { expect(readSlot({})).toEqual({ kind: 'empty' }); });
  test('save tốt mở được', () => { expect(readSlot({ main: good('A') })).toMatchObject({ kind: 'ok', restored: false, s: { name: 'A' } }); });
  test('bản chính hỏng thì lấy bản dự phòng và giữ bản hỏng', () => { const m = damaged('A'); expect(readSlot({ main: m, bak: good('B') })).toMatchObject({ kind: 'ok', restored: true, s: { name: 'B' }, bad: [m] }); });
  test('hỏng cả hai bản thì báo hỏng, không báo trống', () => { const main = damaged('A'), bak = damaged('B'); expect(readSlot({ main, bak })).toEqual({ kind: 'broken', why: 'damaged', files: [main, bak] }); });
  test('bản chính mới hơn thì không lùi về bản dự phòng cũ', () => { const main = newer('A'); expect(readSlot({ main, bak: good('B') })).toEqual({ kind: 'broken', why: 'newer', files: [main] }); });
  test('dữ liệu lạ hoặc rỗng ruột là hỏng, không làm sập', () => { for (const main of [null, 'x', 42, {}, pack({} as G.GameState), pack({ version: 2 } as G.GameState)]) expect(readSlot({ main })).toMatchObject({ kind: 'broken', why: 'damaged' }); });
});
describe('ghi ô save', () => {
  const next = good('Mới');
  test('ghi bình thường đẩy bản cũ thành dự phòng', () => { const main = good('A'); expect(planWrite({ main, bak: good('B') }, next)).toEqual({ main: next, bak: main, bad: [] }); });
  test('bản chính hỏng được cất riêng, bản dự phòng tốt giữ nguyên', () => { const main = damaged('A'), bak = good('B'); expect(planWrite({ main, bak }, next)).toEqual({ main: next, bak, bad: [main] }); });
  test('bản hỏng cất trước đó không bị thay', () => { const old = damaged('Cũ'), main = damaged('A'); expect(planWrite({ main, bad: [old] }, next)?.bad).toEqual([old, main]); });
  test('hỏng cả hai thì cất cả hai', () => { const main = damaged('A'), bak = damaged('B'); expect(planWrite({ main, bak }, next)).toEqual({ main: next, bad: [main, bak] }); });
  test('không ghi đè save từ bản mới hơn', () => { expect(planWrite({ main: newer('A'), bak: good('B') }, next)).toBeNull(); });
});
