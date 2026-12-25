import { describe, expect, test } from 'vitest';
import * as G from '../../src/core/game';
import { CULTIVATION, REALMS } from '../../src/core/config';
import { HEIR, HEROES } from '../../src/core/content';
import { FLOORS, MAX_STEP, heroCap, stepFromName, stepName } from '../../src/core/realm';
import { pack, planWrite, readSlot, unpack, type SaveFile } from '../../src/core/save';

describe('tu vi', () => {
  test('đổi step sang tên và ngược lại, đủ 72 tầng', () => {
    expect([1, 9, 10, 17, 72].map(stepName)).toEqual(['Khai Tâm tầng 1', 'Khai Tâm tầng 9', 'Dẫn Khí tầng 1', 'Dẫn Khí tầng 8', 'Vạn Xuân tầng 9']);
    expect(MAX_STEP).toBe(72); for (let n = 1; n <= MAX_STEP; n++) expect(stepFromName(stepName(n))).toBe(n);
    for (const bad of ['Khai Tâm tầng 0', 'Khai Tâm tầng 10', 'Bồ Chính tầng 1', 'cấp 3', '']) expect(stepFromName(bad)).toBeNull();
  });
  test('trần của tướng đi theo cảnh giới Long Hoàng', () => {
    expect([1, 9, 10, 18, 72].map(heroCap)).toEqual([27, 27, 36, 36, 72]);
    const s = G.newGame(1); s.bag.coins = 1e9; while (!G.levelUp(s, 'thach_sanh')); expect(s.heroes.thach_sanh.step).toBe(27);
    s.heir.step = 10; while (!G.levelUp(s, 'thach_sanh')); expect(s.heroes.thach_sanh.step).toBe(36);
  });
  test('kinh nghiệm không đẩy tướng qua trần', () => { const s = G.newGame(1); G.gainXp(s, 1e9); expect(s.heroes.thach_sanh).toMatchObject({ step: 27, xp: 0 }); });
  test('SSR cần ít kinh nghiệm hơn R 20%, SR ít hơn 10%, N bằng R', () => {
    const at = (r: string): number => G.xpNeed(HEROES.find((h) => h.rarity === r)!.id, 30); const r = at('R');
    expect(at('N')).toBe(r); expect(at('SR') / r).toBeCloseTo(0.9, 2); expect(at('SSR') / r).toBeCloseTo(0.8, 2);
  });
  test('Long Hoàng dừng ở tầng 9 chờ đột phá, tu vi dư vẫn được giữ', () => {
    const s = G.newGame(1); G.gainMerit(s, 1e4); expect(s.heir.step).toBe(FLOORS);
    expect(s.heir.xp).toBe(1e4 - CULTIVATION.merit.slice(0, 8).reduce((a, b) => a + b, 0));
    s.heir.step = 10; G.gainMerit(s, 1e6); expect(s.heir).toMatchObject({ step: CULTIVATION.heirMax, xp: 0 });
  });
  test('mất tu vi không bao giờ tụt tầng', () => { const s = G.newGame(1); s.heir.step = 5; s.heir.xp = 6; G.give(s, { merit: -20 }); expect(s.heir).toMatchObject({ step: 5, xp: 0 }); });
  test('bế quan tốn 3 ngày và cho tu vi', () => { const s = G.newGame(1), r = G.retreat(s); expect(s.day).toBe(4); expect(r.merit).toBe(CULTIVATION.retreatMerit); expect(s.heir.xp).toBe(r.merit); });
  test('một tầng của Long Hoàng mạnh bằng hai tầng của tướng', () => { const s = G.newGame(1), atk = (n: number): number => { s.heir.step = n; return G.heirSetup(s).stats.atk; }; expect(atk(9) / atk(4)).toBeCloseTo(G.growth(18) / G.growth(8), 2); });
  test('đủ dữ liệu tu vi cho mọi tầng của chương', () => { expect(REALMS).toHaveLength(8); for (let n = 1; n < CULTIVATION.heirMax; n++) if (n % FLOORS) expect(G.meritNeed(n), `tầng ${n}`).toBeGreaterThan(0); });
});
describe('chỉ nhân vật nam', () => {
  test('game mới luôn là nam, kể cả khi xin nữ', () => { expect(HEIR.genders).toEqual(['male']); expect(G.newGame(1).gender).toBe('male'); expect(G.newGame(1, 'A', 'female').gender).toBe('male'); });
});
describe('save bản demo', () => {
  const demo = (): SaveFile => { const s = G.newGame(1, 'Cũ'); s.version = 1; return pack(s); };
  test('không mở được nhưng được nhận ra, và không bị ghi đè', () => {
    const main = demo(), bak = demo(); expect(() => unpack(main)).toThrow('demo');
    expect(readSlot({ main, bak })).toEqual({ kind: 'broken', why: 'demo', files: [main] });
    expect(planWrite({ main, bak }, pack(G.newGame(2)))).toBeNull();
  });
  test('bản chính hỏng, dự phòng là bản demo thì vẫn giữ đủ file', () => { const bak = demo(), main = { ...demo(), sum: 'x' }; expect(readSlot({ main, bak })).toEqual({ kind: 'broken', why: 'demo', files: [main, bak] }); expect(planWrite({ main, bak }, pack(G.newGame(2)))?.bad).toEqual([main, bak]); });
});
