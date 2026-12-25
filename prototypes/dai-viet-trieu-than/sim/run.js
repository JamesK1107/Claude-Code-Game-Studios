// PROTOTYPE - NOT FOR PRODUCTION
// Đo tỉ lệ thắng Chằn Tinh lần đầu. Dùng:
//   node sim/run.js [--games 500] [--kinds rush,khongGiong] [--set stage4_power=5,realm2_cost=150] [--think 4] [--out ten] [--raw] [--gon] [--from 100001]
// --from: seed đầu tiên, để đo bằng ván chưa từng dùng khi dò số.
// --set thử giá trị config ngay trong bộ nhớ, không sửa config.js. --gon chỉ in tỉ lệ thắng và nhịp so với mục tiêu.
'use strict';
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os');
const { files, load, GAME } = require('./load.js');

if (!isMainThread) {
  const w = load(workerData.src, workerData.set), rows = [];
  for (const { kind, seed } of workerData.jobs) {
    try { rows.push({ kind, ...JSON.parse(JSON.stringify(w.BOT.run(seed, { ...w.BOT.KINDS[kind], think: workerData.think }))) }); }
    catch (e) { rows.push({ kind, seed, crash: e.stack.split('\n').slice(0, 4).join(' | '), fights: [], pulls: [], invites: [], problems: ['Lỗi chạy: ' + e.message], realmAt: {} }); }
  }
  parentPort.postMessage(rows);
} else main();

const GOAL = { rush: [0, 10], khongGiong: [35, 45], giongThan: [70, 80], giongMoi: [0, 55], giongMoiMuon: [0, 55] };
// Mục tiêu nhịp cho nhóm đi kỹ: "Hướng cân bằng Mốc A" trong production/decisions/dai-viet-chuong-1.md
const PACE = [['Tháng lên Trúc Cơ', 12, 16, x => x.realmAt[2]], ['Tháng lên Kim Đan', 26, 32, x => x.realmAt[3]], ['Số lần quay (kể cả mời)', 11, 15, x => x.pulls.length + x.invites.length], ['Số vòng trận trùm', 10, 15, x => x.fights.find(f => f.kind === 'boss').rounds]];
const NAME = { rush: 'Lao thẳng tới trùm', khongGiong: 'Đi kỹ, không có Thánh Gióng', giongThan: 'Đi kỹ, Thánh Gióng hảo cảm từ 70', giongMoi: 'Thánh Gióng dưới 70, đi hang ngay', giongMoiMuon: 'Thánh Gióng dưới 70, đến hang muộn', khongGiongGhe: 'Đối chiếu: đi kỹ, ra Gióng thì cho ngồi ngoài', chiDanhNhanh: 'Phụ: chỉ bấm Đánh nhanh, có Gióng' };
// Ván nào thuộc nhóm: lọc theo đội hình lúc gặp trùm, vì ra Thánh Gióng hay không là do rng
const FITS = { rush: b => b.haoGiong === null, khongGiong: b => b.haoGiong === null, // haoGiong null: chưa hề có Gióng
  giongThan: b => b.giong && b.haoGiong >= 70, giongMoi: b => b.giong && b.haoGiong < 70, giongMoiMuon: b => b.giong && b.haoGiong < 70, khongGiongGhe: () => true, chiDanhNhanh: () => true };

const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const f1 = v => Number.isFinite(v) ? v.toFixed(1).replace('.', ',') : '–';
const quant = (a, q) => a.slice().sort((x, y) => x - y)[Math.floor(q * (a.length - 1))];
const wilson = (k, n) => { const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / 2 / n, e = z * Math.sqrt(p * (1 - p) / n + z * z / 4 / n / n); return [(c - e) / d * 100, (c + e) / d * 100]; };
const tally = list => Object.entries(list.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]);

async function batch(src, set, think, jobs) {
  const n = Math.max(1, Math.min(os.cpus().length - 4, 8)), parts = Array.from({ length: n }, (_, i) => jobs.filter((_, j) => j % n === i)); // chừa máy cho session khác
  return (await Promise.all(parts.filter(p => p.length).map(jobs => new Promise((ok, no) => { const w = new Worker(__filename, { workerData: { src, set, think, jobs } }); w.on('message', ok); w.on('error', no); })))).flat();
}
async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
  const games = +arg('games', 500), think = +arg('think', 0), kinds = arg('kinds', 'rush,khongGiong,giongThan,giongMoi,giongMoiMuon,khongGiongGhe,chiDanhNhanh').split(',');
  const set = Object.fromEntries(arg('set', '').split(',').filter(Boolean).map(s => { const [k, v] = s.split('='); return [k, +v]; }));
  const src = files(), t0 = Date.now(), all = {}, tried = {};
  for (const kind of kinds) { // chơi thêm ván tới khi đủ số ván hợp nhóm
    all[kind] = []; tried[kind] = [];
    for (let round = 0, next = +arg('from', 1); round < 6 && all[kind].length < games; round++) {
      const rate = round ? Math.max(.05, all[kind].length / tried[kind].length) : 1, n = Math.ceil((games - all[kind].length) / rate * 1.05);
      const rows = await batch(src, set, think, Array.from({ length: n }, (_, i) => ({ kind, seed: next + i }))); next += n;
      tried[kind].push(...rows); rows.sort((a, b) => a.seed - b.seed);
      all[kind].push(...rows.filter(r => { const b = r.fights.find(f => f.kind === 'boss'); return b && FITS[kind](b); }));
    }
    all[kind] = all[kind].slice(0, games);
  }
  const out = [];
  out.push(`Bản game ${src.hash}${src.missing.length ? ' (thiếu ' + src.missing.join(', ') + ')' : ''} · ${games} ván mỗi kiểu · seed từ ${arg('from', 1)}${think ? ` · người máy nghĩ ${think} ván thử mỗi nước ở trận trùm` : ''}${Object.keys(set).length ? ' · đổi: ' + Object.entries(set).map(e => e.join('=')).join(', ') : ''}`, '');
  out.push('| Kiểu chơi | Thắng lần đầu | Khoảng tin 95% | Mục tiêu | Đạt | Ván |', '|---|---|---|---|---|---|');
  for (const k of kinds) { const r = all[k], b = r.map(x => x.fights.find(f => f.kind === 'boss')), w = b.filter(x => x.win).length, p = w / r.length * 100, ci = wilson(w, r.length), g = GOAL[k]; out.push(`| ${NAME[k]} | ${f1(p)}% | ${f1(ci[0])} đến ${f1(ci[1])} | ${g ? g.join(' đến ') + '%' : '–'} | ${g ? (p >= g[0] && p <= g[1] ? 'Có' : 'Không') : '–'} | ${r.length}${r.length < games ? ' (thiếu)' : ''} |`); }
  const careful = kinds.filter(k => k === 'khongGiong' || k === 'giongThan');
  if (careful.length) {
    out.push('', 'Nhịp so với mục tiêu (chỉ nhóm đi kỹ; "Đạt" xét số giữa):', '', '| Kiểu chơi | Việc | Mục tiêu | Số giữa | Đạt | Ván nằm trong khoảng |', '|---|---|---|---|---|---|');
    for (const k of careful) {
      for (const [name, lo, hi, get] of PACE) { const a = all[k].map(get).filter(v => v !== undefined), m = quant(a, .5); out.push(`| ${NAME[k]} | ${name} | ${lo} đến ${hi} | ${m ?? '–'} | ${m >= lo && m <= hi ? 'Có' : m < lo ? 'Thấp' : m > hi ? 'Cao' : '–'} | ${Math.round(a.filter(v => v >= lo && v <= hi).length / all[k].length * 100)}% |`); }
      out.push(`| ${NAME[k]} | Đủ 8 lần quay trước trùm | mọi ván | – | ${all[k].every(x => x.pulls.length >= 8) ? 'Có' : 'Không'} | ${Math.round(all[k].filter(x => x.pulls.length >= 8).length / all[k].length * 100)}% |`);
    }
  }
  const span = a => a.length ? [.1, .5, .9].map(q => quant(a, q)).join(', ') : '–';
  out.push('', 'Nhịp chương (10%, giữa, 90%):', '', '| Kiểu chơi | Tháng lên Trúc Cơ | Tháng lên Kim Đan | Tháng gặp trùm | Số lần quay (kể cả mời) | Số tướng quay được | Số trận | Tháng có Gióng |', '|---|---|---|---|---|---|---|---|');
  for (const k of kinds) {
    const r = all[k], at = n => { const a = r.map(x => x.realmAt[n]).filter(v => v !== undefined); return span(a) + (a.length < r.length ? ` (${Math.round(a.length / r.length * 100)}% ván)` : ''); };
    const g = r.map(x => Math.min(...[...x.pulls, ...x.invites].filter(p => p.id === 'thanhgiong').map(p => p.month))).filter(Number.isFinite);
    out.push(`| ${NAME[k]} | ${at(2)} | ${at(3)} | ${span(r.map(x => x.fights.find(f => f.kind === 'boss').month))} | ${span(r.map(x => x.pulls.length + x.invites.length))} | ${span(r.map(x => x.owned.length - 2))} | ${span(r.map(x => x.fights.length))} | ${span(g)}${g.length < r.length ? ` (${Math.round(g.length / r.length * 100)}% ván)` : ''} |`);
  }
  if (kinds.includes('khongGiong') && kinds.includes('khongGiongGhe')) { // nhóm giữ lại có khác nhóm bị loại không
    const boss = r => r.fights.find(f => f.kind === 'boss'), bench = tried.khongGiongGhe.filter(boss), has = r => r.owned.includes('thanhgiong'), keep = bench.filter(r => !has(r)), drop = bench.filter(has);
    const row = (n, r) => { const w = r.filter(x => boss(x).win).length, ci = wilson(w, r.length); return `| ${n} | ${r.length} | ${f1(w / r.length * 100)}% (${f1(ci[0])} đến ${f1(ci[1])}) | ${f1(mean(r.map(x => x.pulls.length + x.invites.length)))} | ${f1(mean(r.map(x => boss(x).team.length)))} | ${f1(mean(r.map(x => x.realmAt[3] ?? NaN).filter(Number.isFinite)))} | ${f1(mean(r.map(x => mean(boss(x).hao.slice(1)))))} | ${f1(r.filter(x => x.owned.includes('tranhungdao')).length / r.length * 100)}% |`; };
    out.push('', 'Thiên lệch do loại ván ra Gióng (cùng các ván, Gióng luôn ngồi ngoài):', '', '| Nhóm | Ván | Thắng | Lần quay | Cỡ đội | Kim Đan (TB) | Hảo cảm TB | Có Trần Hưng Đạo |', '|---|---|---|---|---|---|---|---|', row('Mọi ván, không loại', bench), row('Không ra Gióng (cách đo chính giữ lại)', keep), row('Có ra Gióng (cách đo chính bỏ đi)', drop));
  }
  out.push('', '| Kiểu chơi | Tháng gặp trùm (10%, giữa, 90%) | Cảnh giới 1/2/3 | Số quay | Hảo cảm TB đội | Hảo cảm Gióng | Vòng đấu | Lần gồng | Lần cắt hẳn | Lần giảm nửa | Lần nuốt đủ | Máu trùm còn khi thua |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const k of kinds) { const r = all[k], b = r.map(x => x.fights.find(f => f.kind === 'boss')), m = b.map(x => x.month), l = b.filter(x => !x.win); out.push(`| ${NAME[k]} | ${quant(m, .1)}, ${quant(m, .5)}, ${quant(m, .9)} | ${[1, 2, 3].map(n => Math.round(b.filter(x => x.realm === n).length / b.length * 100) + '%').join(' / ')} | ${f1(mean(b.map(x => x.pulls)))} | ${f1(mean(b.map(x => mean(x.hao.slice(1)))))} | ${f1(mean(b.filter(x => x.giong).map(x => x.haoGiong)))} | ${f1(mean(b.map(x => x.rounds)))} | ${f1(mean(b.map(x => x.gong)))} | ${f1(mean(b.map(x => x.cuts)))} | ${f1(mean(b.map(x => x.halves)))} | ${f1(mean(b.map(x => x.swallows)))} | ${l.length ? f1(mean(l.map(x => x.bossLeft)) * 100) + '%' : '–'} |`); }
  out.push('', 'Thua trước khi gặp trùm (mọi ván của kiểu đó):', '', '| Kiểu chơi | Lần thua mỗi ván | Chỗ thua (loại trận, tỉ lệ thua) | Cột hay thua | Lên Trúc Cơ, Kim Đan (tháng giữa) |', '|---|---|---|---|---|');
  for (const k of kinds) {
    const r = all[k], fs2 = r.flatMap(x => x.fights.filter(f => f.kind !== 'boss')), lost = fs2.filter(f => !f.win);
    const by = tally(fs2.map(f => f.kind)).map(([kind, n]) => [kind, lost.filter(f => f.kind === kind).length, n]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([kind, l, n]) => `${kind} ${l}/${n} (${Math.round(l / n * 100)}%)`).join(', ');
    out.push(`| ${NAME[k]} | ${(lost.length / r.length).toFixed(2).replace('.', ',')} | ${by || 'không'} | ${tally(lost.map(f => f.x)).slice(0, 3).map(([x, n]) => `cột ${x}: ${n}`).join(', ') || '–'} | ${[2, 3].map(n => { const a = r.map(x => x.realmAt[n]).filter(v => v !== undefined); return a.length ? quant(a, .5) + ` (${Math.round(a.length / r.length * 100)}% ván)` : '–'; }).join(', ')} |`);
  }
  const zones = [...new Set(kinds.flatMap(k => tried[k]).flatMap(r => Object.keys(r.hoiAt || {}).map(Number)))].sort();
  if (zones.length > 1) { // chỉ khi có bản đồ nhiều khu
    const PLAN = { 1: [0, 5], 2: [5, 11], 3: [11, 16], 4: [16, 32], 5: [32, 48] }; // ban-do-5-hoi.md
    out.push('', 'Theo hồi (mọi ván đã chơi, kể cả ván kẹt; tháng là 10%, giữa, 90%):', '', '| Kiểu chơi | Hồi | Tháng vào | Dự kiến vào | Tháng xong mục tiêu | Số tháng ở lại | Ván tới được | Ván xong hồi | Trận mỗi ván | Lần thua mỗi ván | Thua ở loại trận | Ván dừng hẳn ở đây |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const k of kinds) for (const z of zones) {
      const all2 = tried[k].filter(r => r.hoiAt), r = all2.filter(x => x.hoiAt[z] !== undefined); if (!r.length) { out.push(`| ${NAME[k]} | ${z} | – | ${PLAN[z]?.[0] ?? '–'} | – | – | 0% | 0% | – | – | – | – |`); continue; }
      const fs2 = r.flatMap(x => x.fights.filter(f => f.hoi === z && f.kind !== 'boss')), lost = fs2.filter(f => !f.win), stay = r.filter(x => x.hoiAt[z + 1] !== undefined).map(x => x.hoiAt[z + 1] - x.hoiAt[z]);
      const stop = r.filter(x => (x.hung || x.timeout) && x.hoi === z);
      out.push(`| ${NAME[k]} | ${z} | ${span(r.map(x => x.hoiAt[z]))} | ${PLAN[z]?.[0] ?? '–'} | ${span(r.map(x => x.hoiDone?.[z]).filter(v => v !== undefined))} | ${span(stay)} | ${Math.round(r.length / all2.length * 100)}% | ${Math.round(all2.filter(x => z === zones.at(-1) ? x.won : x.hoiDone?.[z] !== undefined).length / all2.length * 100)}% | ${f1(fs2.length / r.length)} | ${(lost.length / r.length).toFixed(2).replace('.', ',')} | ${tally(lost.map(f => f.kind)).map(([a, n]) => `${a} ${n}/${fs2.filter(f => f.kind === a).length}`).join(', ') || '–'} | ${stop.length ? `${stop.length} (seed ${stop.slice(0, 3).map(x => x.seed).join(', ')})` : '0'} |`);
    }
  }
  if (zones.length > 1) {
    out.push('', 'Từng ô cố định (mọi ván; "ước" là sức mình chia sức địch theo máy, dưới 1,6 thì người đi kỹ còn né):', '', '| Kiểu chơi | Hồi | Ô | Số lần đánh | Tỉ lệ thua | Ván có đánh | Tháng đánh (10%, giữa, 90%) | Cỡ đội TB | Ước (giữa) | Máu cả đội lúc thấp nhất, trận thắng (10%, giữa) | Máu lúc hết trận thắng | Trận thắng có người gục |', '|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const k of kinds) { const fs2 = tried[k].flatMap(r => r.fights.filter(f => f.o).map(f => ({ ...f, r })));
      for (const [id] of tally(fs2.map(f => f.o)).sort((a, b) => fs2.find(f => f.o === a[0]).hoi - fs2.find(f => f.o === b[0]).hoi)) { const l = fs2.filter(f => f.o === id), win = l.filter(f => f.win); out.push(`| ${NAME[k]} | ${l[0].hoi} | ${id} | ${l.length} | ${f1((l.length - win.length) / l.length * 100)}% | ${Math.round(new Set(l.map(f => f.r)).size / tried[k].length * 100)}% | ${span(l.map(f => f.month))} | ${f1(mean(l.map(f => f.size)))} | ${f1(quant(l.map(f => f.ratio), .5))} | ${win.length ? [.1, .5].map(q => Math.round(quant(win.map(f => f.low), q) * 100) + '%').join(', ') : '–'} | ${win.length ? Math.round(mean(win.map(f => f.left)) * 100) + '%' : '–'} | ${win.length ? Math.round(win.filter(f => f.down).length / win.length * 100) + '%' : '–'} |`); } }
  }
  const rows = kinds.flatMap(k => tried[k]), tier = { thanhgiong: 'SSR', tranhungdao: 'SSR', batrieu: 'SR', kimquy: 'SR', nghe: 'R', datuong: 'R', coctia: 'R' };
  out.push('', 'Quay trong ván thật (bỏ lần đầu, vì lần đầu cố định; bỏ lần mời đích danh):', '', '| Cảnh giới | Lần quay | SSR | SR | R | Quay trùng |', '|---|---|---|---|---|---|');
  for (const n of [1, 2, 3]) { const p = rows.flatMap(r => r.pulls).filter(x => x.realm === n && x.n > 1); out.push(`| ${['', 'Luyện Khí', 'Trúc Cơ', 'Kim Đan'][n]} | ${p.length} | ${['SSR', 'SR', 'R'].map(t => f1(p.filter(x => tier[x.id] === t).length / p.length * 100) + '%').join(' | ')} | ${f1(p.filter(x => !x.isNew).length / p.length * 100)}% |`); }
  const first = rows.flatMap(r => r.pulls).filter(p => p.n === 1); out.push('', `Lần quay đầu: ${tally(first.map(p => p.id)).map(e => e.join(' ')).join(', ')}.`);
  for (const k of kinds) if (tried[k].length !== all[k].length) out.push(`${NAME[k]}: chơi ${tried[k].length} ván, ${tried[k].filter(r => { const b = r.fights.find(f => f.kind === 'boss'); return b && FITS[k](b); }).length} ván đúng nhóm.`);
  const bad = tally(rows.flatMap(r => r.problems)), hung = rows.filter(r => r.hung || r.crash), late = kinds.map(k => [k, tried[k].filter(r => r.timeout)]).filter(e => e[1].length);
  if (late.length) out.push('', 'Không tới được hang trùm trước tháng 160 (thua rồi quay lại mãi, không tính vào tỉ lệ thắng): ' + late.map(([k, l]) => `${NAME[k]} ${l.length}/${tried[k].length} ván (seed ${l.slice(0, 3).map(r => r.seed).join(', ')})`).join('; ') + '.');
  out.push('', bad.length ? 'Bất thường người máy gặp: ' + bad.map(([m, n]) => `${m} (${n} ván)`).join('; ') : 'Không ván nào kẹt, lỗi hay ra số NaN.', hung.length ? 'Ván hỏng: ' + hung.slice(0, 8).map(r => `${r.kind} seed ${r.seed}${r.crash ? ' ' + r.crash : ''}`).join('; ') : '', `Chạy ${Math.round((Date.now() - t0) / 1000)} giây.`);
  const textOut = out.join('\n'), cut = out.findIndex(l => l.startsWith('Nhịp chương')); console.log(process.argv.includes('--gon') ? out.slice(0, cut).join('\n') : textOut);
  if (arg('out')) { const f = path.join(GAME, 'evidence', 'moc-a', arg('out')); fs.writeFileSync(f + '.md', textOut + '\n'); if (process.argv.includes('--raw')) fs.writeFileSync(f + '.json', JSON.stringify(rows)); }
}
