import { createHash } from 'node:crypto';
import { describe, expect, test } from 'vitest';
import { Battle } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { HEROES } from '../../src/core/content';
/** Fingerprint of whole boss fights. Moving boss rules into data must not change a single hit. */
function play(boss: string, n: number): string {
  const s = G.newGame(n); for (const h of HEROES) G.addHero(s, h.id);
  s.team = [0, 5, 10, 15, 20].map((i) => HEROES[(i + n) % HEROES.length].id); for (const id of s.team) { s.heroes[id].step = 20; s.heroes[id].awaken = n % 2 ? 0 : 2; }
  const b = new Battle(G.setupFight(s, { kind: 'nail', id: 'nail', region: 'phong_chau', title: boss, level: 14 + n, waves: [[boss]] })); b.start(); const out: unknown[] = [];
  const eat = (): void => { for (const e of b.drain()) out.push(e.e === 'wave' ? e.units.map((u) => [u.uid, u.name, u.hp, u.slot]) : e.e === 'spawn' ? [e.unit.uid, e.unit.name, e.unit.hp, e.unit.stats.atk, e.unit.slot, e.unit.scale] : e); };
  eat(); while (!b.over) { const u = b.advance(); eat(); if (!u) { if (b.asking) { b.answer(b.asking.right); eat(); continue; } break; } b.act(b.choose(u)); eat(); }
  return `${b.over}:${b.turns}:${createHash('sha1').update(JSON.stringify(out)).digest('hex').slice(0, 10)}`;
}
describe('trùm', () => {
  test.each(['moc_tinh', 'ho_tinh', 'ngu_tinh', 'cao_bien'])('%s: diễn biến trận giữ nguyên với cùng seed', (id) => { expect([1, 2, 3, 4, 5, 6].map((n) => play(id, n))).toMatchSnapshot(); });
});
