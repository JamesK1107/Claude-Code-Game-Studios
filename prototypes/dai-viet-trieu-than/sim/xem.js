// PROTOTYPE - NOT FOR PRODUCTION
// Xem một ván: node sim/xem.js <kiểu> <seed> [k=v,...]
'use strict';
const { files, load } = require('./load.js'), [, , kind, seed, set = ''] = process.argv, buoc = process.argv.includes('buoc'); // thêm "buoc" để in từng bước
const w = load(files(), Object.fromEntries(set.split(',').filter(x => x.includes('=')).map(s => { const [k, v] = s.split('='); return [k, +v]; })));
const vm = require('vm'), $ = c => vm.runInContext(c, w);
let old = ''; const stop = () => { const n = $(`[state.month, 'khu ' + state.hoi, state.mode, state.pos.x + ',' + state.pos.y, state.points + ' điểm', state.tuvi + ' tu vi', state.dan + ' đan', Math.round(100 * state.team.reduce((a, id) => a + (state.owned[id].hurt ?? 1), 0) / state.team.length)].join(' | ') + ' | ' + (state.notice || '')`); if (n !== old) console.log(n); old = n; return false; };
const r = w.BOT.run(+seed, { ...w.BOT.KINDS[kind], ...(buoc ? { stop } : {}) });
for (const f of r.fights) console.log(`tháng ${f.month} khu ${f.hoi} cột ${f.x} ${f.kind} cảnh giới ${f.realm} đội ${f.size} ước ${f.ratio} ${f.win ? 'thắng' : 'THUA'} vòng ${f.rounds}`);
console.log({ pulls: r.pulls.length, realmAt: r.realmAt, hung: r.hung, timeout: r.timeout, problems: r.problems, month: r.month, hoiAt: r.hoiAt });
