import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { Battle, type BattleSetup } from '../../src/core/battle/battle';
import { stepName } from '../../src/core/realm';
import { playCampaign } from './bot';
// Measures the targets of ticket S10 over many campaigns. N=… changes how many. It reports; it does not judge.
const N = Number(process.env.N ?? 40), avg = (l: number[]): number => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length), pct = (a: number, b: number): string => `${((a / Math.max(1, b)) * 100).toFixed(1)}%`;
test('chỉ tiêu cân bằng', { timeout: 120000 }, () => {
  // Each first meeting with a boss is fought four times with different luck, so the shares move less.
  const tries: Record<string, { win: number; time: number; down: number; left: number; n: number }> = {};
  const onBoss = (r: string, set: BattleSetup): void => { const t = (tries[r] ??= { win: 0, time: 0, down: 0, left: 0, n: 0 }); for (let j = 0; j < 4; j++) { const b = new Battle({ ...structuredClone(set), seed: set.seed + j * 7919 }); b.autoRun(); t.n++; if (b.over === 'win') t.win++; else if (b.timeout) { t.time++; const q = b.units.find((x) => x.boss)!; t.left += q.hp / q.stats.hp; } else t.down++; } };
  const l = Array.from({ length: N }, (_, i) => playCampaign({ seed: 5000 + i * 13, onBoss }).log), out = [`${N} lượt chơi, tự động, đi đúng thứ tự vùng`, `Đi hết chương: ${l.filter((x) => x.done).length}/${N}, ngày trung bình ${avg(l.filter((x) => x.done).map((x) => x.day)).toFixed(0)}, trận ${avg(l.map((x) => x.fights)).toFixed(0)}`, `Trận thường: thắng ${pct(l.reduce((a, x) => a + x.marks.plain[0], 0), l.reduce((a, x) => a + x.marks.plain[1], 0))}`];
  for (const [r, n] of [['phong_chau', 'Mộc Tinh'], ['long_bien', 'Hồ Tinh'], ['hai_mon', 'Ngư Tinh'], ['dai_la', 'Cao Biền']]) { const m = l.map((x) => x.marks.first[r]).filter(Boolean), t = tries[r]; out.push(`${n}: lần đầu thắng ${pct(t.win, t.n)}, thua vì hết lượt ${pct(t.time, t.n)} (trùm còn ${pct(t.left, t.time)} máu), thua vì cả đội ngã ${pct(t.down, t.n)} (${t.n} trận) | Long Hoàng ${stepName(Math.round(avg(m.map((x) => x.heir))))} (${avg(m.map((x) => x.heir)).toFixed(1)}) | tướng ${avg(m.map((x) => x.team)).toFixed(1)} | vũ khí TB +${avg(m.flatMap((x) => x.wps)).toFixed(1)}, món +10: ${avg(m.map((x) => x.wps.filter((w) => w >= 10).length)).toFixed(1)} | ngày ${avg(m.map((x) => x.day)).toFixed(0)}`); }
  const free = Array.from({ length: Math.ceil(N / 4) }, (_, i) => playCampaign({ seed: 7000 + i * 11, noSummon: true }).log); out.push(`Không mua lượt gọi nào: đi hết chương ${free.filter((x) => x.done).length}/${free.length}`);
  for (const noSummon of [false, true]) { const c = Array.from({ length: Math.ceil(N / 4) }, (_, i) => playCampaign({ seed: 9000 + i * 17, chase: true, noSummon }).log.marks.tier3), got = c.filter((x) => !!x); out.push(`Bậc 3 trước Cao Biền, ${noSummon ? 'không mua' : 'có mua'} lượt gọi: ${got.length}/${c.length}, quét thêm ${avg(got.map((x) => x!.sweeps)).toFixed(0)} lần`); }
  mkdirSync('test-results', { recursive: true }); writeFileSync('test-results/sim-balance.txt', `${out.join('\n')}\n`); expect(l).toHaveLength(N);
});
