import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { Battle, type Command, type Unit } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { HEROES } from '../../src/core/content';
// Measures the three teams docs/ULTIMATES_CHAPTER_1.md is worried about. It reports numbers; it does not judge.
// Heroes at the chapter's ceiling, enemies made very tough so a fight always lasts the full 100 ally turns.
const SEEDS = 30, WAVE = ['thuong_luong', 'chan_tinh', 'dai_bang_tinh', 'linh_cua'];
type Pick = (b: Battle, u: Unit, use: (id: string) => Command | null) => Command | null;
const push: Pick = (_, u, use) => (u.ref === 'heir' ? use('1') : u.ref === 'chim_lac' ? use('3') : null);
const lull: Pick = (_, u, use) => (u.ref === 'truong_chi' ? use('3') : u.ref === 'heir' ? use('1') : null);
interface Out { ally: number; enemy: number; streak: number; full: number; fire: number; blocked: number; lost: number }
function measure(team: string[], pick: Pick, tier: 0 | 3): Out {
  const o: Out = { ally: 0, enemy: 0, streak: 0, full: 0, fire: 0, blocked: 0, lost: 0 };
  for (let seed = 1; seed <= SEEDS; seed++) {
    const s = G.newGame(seed); s.heir.step = 18; s.heir.wp = 10; for (const h of HEROES) if (team.includes(h.id)) { G.addHero(s, h.id); Object.assign(s.heroes[h.id], { step: 36, awaken: tier, wp: 10 }); } s.team = [...team];
    const set = G.setupFight(s, { kind: 'den', id: 'den0', region: 'hai_mon', title: '', level: 34, waves: [WAVE] }); set.seed = seed; for (const e of set.waves[0]) { e.stats.hp *= 1000; e.stats.atk = 1; }
    const b = new Battle(set); b.start(); b.drain(); let run = 0;
    while (!b.over) {
      const u = b.advance();
      for (const ev of b.drain()) { if (ev.e === 'turn' && b.unit(ev.uid).side === 'enemy') { o.enemy++; run = 0; } if (ev.e === 'skip' && b.unit(ev.uid).side === 'enemy') o.blocked++; }
      if (!u) break; if (u.side === 'enemy') { b.act(b.choose(u)); continue; }
      o.ally++; run++; o.streak = Math.max(o.streak, run); o.fire += b.fire; if (b.fire >= b.cap) o.full++;
      const foe = b.living('enemy')[0]?.uid ?? 0, use = (id: string): Command | null => { const k = u.skills.find((x) => x.id === id || x.key === id); return k && !b.blocked(u, k) ? { skill: k.id, target: k.target === 'enemy' || k.target === 'enemies' ? foe : u.uid } : null; };
      b.act(pick(b, u, use) ?? b.choose(u));
    }
    if (b.over === 'lose') o.lost++;
  }
  return o;
}
const auto: Pick = () => null, line = (n: string, o: Out): string => `${n}: ${(o.ally / Math.max(1, o.enemy)).toFixed(2)} lượt ta mỗi lượt địch, chuỗi dài nhất ${o.streak} | địch mất lượt ${((o.blocked / Math.max(1, o.enemy)) * 100).toFixed(0)}% | Linh Hỏa TB ${(o.fire / o.ally).toFixed(1)}, đầy ${((o.full / o.ally) * 100).toFixed(0)}% lượt`;
test('ba bộ đáng lo', { timeout: 120000 }, () => {
  const rest = ['thach_sanh', 'tam', 'nghe_da'], plain = ['thach_sanh', 'tam', 'nghe_da', 'chu_cuoi', 'mai_an_tiem'], out: string[] = [];
  for (const tier of [0, 3] as const) out.push(`-- bậc ${tier}`, line('Đội thường, tự động', measure(plain, auto, tier)), line('Chim Lạc + Trống Hiệu', measure(['chim_lac', 'chu_cuoi', ...rest], push, tier)), line('Chim Lạc + Trống Hiệu + Cóc Tía + Ma Trơi + Tiên Dung', measure(['chim_lac', 'coc_tia', 'ma_troi', 'tien_dung', 'thach_sanh'], push, tier)),
    line('Trương Chi + Cóc Tía + Ma Trơi', measure(['truong_chi', 'coc_tia', 'ma_troi', 'chu_cuoi', 'nghe_da'], lull, tier)), line('Cóc Tía + Ma Trơi, tự động', measure(['coc_tia', 'ma_troi', ...rest], auto, tier)));
  mkdirSync('test-results', { recursive: true }); writeFileSync('test-results/sim-combo.txt', `${out.join('\n')}\n`); expect(out).toHaveLength(12);
});
