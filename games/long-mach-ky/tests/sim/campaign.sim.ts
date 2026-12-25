import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { playCampaign, type BotOpts } from './bot';
const run = (name: string, o: Omit<BotOpts, 'seed'>, n: number, needWin = true): void => {
  test(name, { timeout: 120000 }, () => {
    let done = 0; const lines: string[] = [];
    for (let i = 0; i < n; i++) { const { log } = playCampaign({ seed: 1000 + i * 37, ...o }); if (log.done) done++; lines.push(`${log.done ? 'xong' : 'KẸT ' + log.stuck} | trận ${log.fights} thua ${log.losses} cày ${log.grinds} quét ${log.sweeps} lượt/trận ${(log.turns / log.fights).toFixed(0)} | ngày ${log.day} quay ${log.pulls} SSR ${log.ssr} | ${Object.entries(log.perRegion).map(([k, v]) => `${k}:${v.fights}/${v.losses} lv${v.lv} q${v.pulls}`).join(' ')}`); }
    mkdirSync('test-results', { recursive: true }); writeFileSync(`test-results/sim-${name.replaceAll(' ', '-')}.txt`, `== ${name}: ${done}/${n}\n${lines.join('\n')}\n`);
    if (needWin) expect(done).toBe(n);
  });
};
const only = process.env.SIM;
if (!only || only === 'normal') run('người chơi thường', {}, 6);
if (!only || only === 'nogacha') run('không gacha', { noSummon: true }, 4);
if (!only || only === 'random') run('bấm ngẫu nhiên', { random: true }, 3, false);
