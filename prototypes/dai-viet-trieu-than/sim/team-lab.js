// PROTOTYPE - NOT FOR PRODUCTION
// Người máy chọn đội có hợp lý không: ở cửa hang trùm, thử mọi đội có thể rồi so với đội người máy chọn.
// Dùng: node sim/team-lab.js [--games 40] [--n 6] [--kind giongThan] [--set stage4_power=15,boss_swallow_mult=2]
'use strict';
const { Worker, isMainThread, workerData, parentPort } = require('worker_threads'), os = require('os');
const { files, load } = require('./load.js');
if (!isMainThread) {
  const w = load(workerData.src, workerData.set), rows = [];
  for (const seed of workerData.seeds) { w.BOT.run(seed, { ...w.BOT.KINDS[workerData.kind], stopAtBoss: true }); const r = w.BOT.lab(workerData.n); if (r) rows.push(JSON.parse(JSON.stringify(r))); }
  parentPort.postMessage(rows);
} else (async () => {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
  const set = Object.fromEntries(arg('set', '').split(',').filter(Boolean).map(s => { const [k, v] = s.split('='); return [k, +v]; }));
  const games = +arg('games', 40), src = files(), N = Math.max(1, Math.min(os.cpus().length - 4, 8)), kind = arg('kind', 'giongThan');
  const rows = (await Promise.all(Array.from({ length: N }, (_, i) => new Promise((ok, no) => { const w = new Worker(__filename, { workerData: { src, set, kind, n: +arg('n', 6), seeds: Array.from({ length: games }, (_, j) => j + 1).filter(j => j % N === i) } }); w.on('message', ok); w.on('error', no); })))).flat();
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, pct = v => (v * 100).toFixed(0) + '%', hero = {};
  for (const r of rows) for (const id of new Set(r.flatMap(c => c.team))) {
    const a = r.filter(c => c.team.includes(id)), b = r.filter(c => !c.team.includes(id)); if (!b.length) continue;
    (hero[id] = hero[id] || []).push([mean(a.map(c => c.win)) - mean(b.map(c => c.win)), r.some(c => c.mine && c.team.includes(id)) ? 1 : 0]);
  }
  console.log(`Bản ${src.hash} · ${kind} · ${rows.length} ván có hơn 5 tướng · ${JSON.stringify(set)}`);
  console.log(`Đội người máy chọn thắng ${pct(mean(rows.map(r => r.find(c => c.mine).win)))}; trung bình mọi đội ${pct(mean(rows.map(r => mean(r.map(c => c.win)))))}; đội tốt nhất từng ván ${pct(mean(rows.map(r => Math.max(...r.map(c => c.win)))))} (số này lạc quan vì chọn sau khi biết kết quả)`);
  for (const [id, v] of Object.entries(hero).sort((a, b) => mean(b[1].map(x => x[0])) - mean(a[1].map(x => x[0])))) console.log(`${id}: có mặt thì thắng ${(mean(v.map(x => x[0])) * 100).toFixed(0)} điểm so với vắng · người máy chọn ${pct(mean(v.map(x => x[1])))} · ${v.length} ván`);
})();
