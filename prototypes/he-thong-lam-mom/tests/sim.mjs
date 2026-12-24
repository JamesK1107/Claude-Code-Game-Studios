// PROTOTYPE - NOT FOR PRODUCTION
// node tests/sim.mjs [battles per line, default 200]: how often each machine player wins each fight, and by how much.
import fs from 'node:fs'; import { load } from './load.mjs';
const N = Number(process.argv[2]) || 200, only = process.argv[3] || '', G = load(), P = fs.readFileSync(new URL('./players.js', import.meta.url), 'utf8');
const rate = G.run(P + ';simRate'), pc = v => String(Math.round(v * 100)).padStart(3) + '%';
const A = ['giong', 'sontinh', 'chudt'], B = ['thachsanh', 'laclong', 'anduong'], C = ['giong', 'laclong', 'auco'], D = ['thachsanh', 'sontinh', 'caolo'];
const F = (lv, g, opt = {}) => [lv, { g, opt }];
const list = { 'Rừng 2 măng': F(2, ['mang', 'mang']), 'Rừng rắn+khỉ+măng': F(2, ['ran', 'khi', 'mang']), 'Rừng măng+2 khỉ': F(2, ['mang', 'khi', 'khi']), 'Mộc Tinh': F(3, ['moc', 'mang', 'khi'], { elite: true }),
  'Kho lúa 1': [3, { q: 1, i: 0 }], 'Kho lúa cháy': [3, { q: 1, i: 1 }], 'Trại: cổng': [4, { q: 2, i: 0 }], 'Trại: thủ lĩnh': [4, { q: 2, i: 1 }], 'Bến sông': [5, { q: 3, i: 0 }], 'Bờ Hồ Tây': [6, { q: 4, i: 0 }] };
const row = (n, k, r) => console.log(`${n.padEnd(34)} ${k.padEnd(5)} thắng ${pc(r.win)}  lượt ${r.turns.toFixed(1)}${r.first ? ` (chặng 1: ${r.first.toFixed(1)})` : ''}  máu còn ${pc(r.left)}  nhiệm vụ ${pc(r.quest)}`);
const Q = {};
if (only !== 'boss') for (const n in list) for (const [tn, team] of [['G+ST+CĐT', A], ['TS+LLQ+ADV', B]]) for (const k of ['basic', 'auto', 'good']) { const r = rate([list[n][0], team, list[n][1]], k, N); row(`${n} · ${tn}`, k, r); if (k === 'auto') for (const q in r.qs) { const o = Q[q] = Q[q] || [0, 0]; o[0] += r.qs[q][0]; o[1] += r.qs[q][1]; } }
if (only !== 'boss') console.log('Auto tình cờ xong nhiệm vụ:', Object.entries(Q).map(([k, [a, b]]) => `${k} ${pc(a / b).trim()} (${b})`).join(', '));
if (only !== 'normal') for (const [tn, team, bench] of [['G+ST+CĐT, dự bị CL', A, ['caolo']], ['G+LLQ+ÂC, dự bị ADV', C, ['anduong']], ['TS+LLQ+ADV, dự bị ÂC', B, ['auco']], ['TS+ST+CL, dự bị CĐT', D, ['chudt']], ['thiếu Hộ vệ: G+TS+CĐT, CL', ['giong', 'thachsanh', 'chudt'], ['caolo']], ['thiếu Mãnh tướng: ST+LLQ+CĐT, CL', ['sontinh', 'laclong', 'chudt'], ['caolo']]])
  for (const k of ['basic', 'auto', 'good']) row('TRÙM · ' + tn, k, rate([6, team, { q: 4, i: 1, bench }], k, N));
if (only !== 'normal') for (const lv of [5, 7]) row(`TRÙM cấp ${lv} · G+ST+CĐT`, 'good', rate([lv, A, { q: 4, i: 1, bench: ['caolo'] }], 'good', N));
