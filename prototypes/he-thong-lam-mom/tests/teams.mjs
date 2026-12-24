// PROTOTYPE - NOT FOR PRODUCTION
// node tests/teams.mjs ["foxHp=600 ..."]: the boss, for each of the 16 four-role rosters, playing the better of two line-ups.
import fs from 'node:fs'; import { load } from './load.mjs';
const G = load(), rate = G.run(fs.readFileSync(new URL('./players.js', import.meta.url), 'utf8') + ';simRate'); for (const kv of (process.argv[2] || '').split(' ').filter(Boolean)) { const [k, v] = kv.split('='); G.run(`CONFIG.${k}.value = ${v}`); }
G.run(`globalThis.simGear = ${process.argv[3] === 'bare' ? 'null' : JSON.stringify(['aovocay', 'gaytram', 'giaodong', 'khienmay', 'layno', 'dacop', 'tamnguc', 'khuyentai', 'riuxeo', 'nanhcop', 'tuingai'])}`); // second word "bare": without gear
const best = (r, k) => [[r[1], r[0], r[3], r[2]], [r[1], r[0], r[2], r[3]]].map(([a, b, c, d]) => rate([6, [a, b, c], { q: 4, i: 1, bench: [d] }], k, 100)).sort((x, y) => y.win - x.win)[0];
let all = []; for (const h of ['sontinh', 'laclong']) for (const m of ['giong', 'thachsanh']) for (const x of ['caolo', 'anduong']) for (const q of ['chudt', 'auco']) { const g = best([h, m, x, q], 'good'), a = best([h, m, x, q], 'auto'); all.push(g.win); console.log([h, m, x, q].join(' ').padEnd(36), `good ${Math.round(g.win * 100)}% ${g.first.toFixed(1)}+${(g.turns - g.first).toFixed(1)}`.padEnd(22), `auto ${Math.round(a.win * 100)}%`); }
console.log('thấp nhất', Math.min(...all), 'trung bình', (all.reduce((a, b) => a + b) / all.length).toFixed(2));
