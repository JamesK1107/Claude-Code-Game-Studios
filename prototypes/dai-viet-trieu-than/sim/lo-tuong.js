// PROTOTYPE - NOT FOR PRODUCTION
// Tướng chưa triệu hồi không được hiện ở bất cứ màn nào: bắt mọi chữ vẽ ra canvas và mọi lần vẽ hình, vẽ ảnh.
// Dùng: node sim/lo-tuong.js [số ván mỗi kiểu, mặc định 20] [seed đầu]
//   Có PLAYWRIGHT và CHROMIUM thì chạy thêm 6 ván trong trình duyệt thật (ảnh thật, bắt cả tên file ảnh) rồi chụp màn bị lộ.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { files, load, GAME } = require('./load.js');
const N = +process.argv[2] || 20, FROM = +process.argv[3] || 1, URL0 = 'http://127.0.0.1:8128', OUT = path.join(GAME, 'evidence', 'moc-a', 'lo-tuong');

function watch() { // chạy trong ngữ cảnh của game
  const NAMES = { thanhgiong: /Gióng/, tranhungdao: /Hưng Đạo/, batrieu: /Bà Triệu/, kimquy: /Kim Quy/, nghe: /Nghê(?![\p{L}])/u, datuong: /Dã Tượng/, coctia: /Cóc Tía/ };
  const FILES = { thanhgiong: /thanh-giong/, tranhungdao: /tran-hung-dao/, batrieu: /ba-trieu/, kimquy: /than-kim-quy/, nghe: /nghe\b/, datuong: /da-tuong/, coctia: /coc-tia/ };
  const L = window.LO = { leaks: {}, frames: 0, screens: {}, images: 0 }; let words = [], pics = [];
  const say = s => { if (ctx.globalAlpha > .02) words.push(String(s)); };
  for (const k of ['fillText', 'strokeText']) { const base = ctx[k]; ctx[k] = function (s, ...r) { say(s); return base.call(ctx, s, ...r); }; }
  const fig = drawFigure; drawFigure = function (g, id, ...r) { pics.push(['hình', id]); return fig(g, id, ...r); };
  const por = CH1.portrait; if (por) CH1.portrait = function (g, id, ...r) { pics.push(['chân dung', id]); return por(g, id, ...r); };
  if (typeof CanvasRenderingContext2D !== 'undefined') { const base = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (img, ...r) { if (this === ctx && img.src) { L.images++; pics.push(['ảnh', img.src.split('/').slice(-2).join('/')]); } return base.call(this, img, ...r); }; }
  const add = (screen, id, how, what) => { const k = `${screen} | ${HEROES[id].name} | ${how}`; const e = L.leaks[k] ||= { n: 0, what, month: state.month, hoi: state.hoi, seed: params.get('seed') }; if (!e.n++ && typeof canvas.toDataURL === 'function') e.shot = canvas.toDataURL('image/jpeg', .8); };
  for (const name of Object.keys(scenes)) {
    if (name === 'figures') continue; // màn soi hình của người làm, người chơi không tới được
    const base = scenes[name].draw;
    scenes[name].draw = function () {
      words = []; pics = []; base.apply(this, arguments); L.frames++;
      const screen = scene === 'play' ? state.mode + (state.reveal ? '-hien-than' : state.invite ? '-moi' : '') : scene; L.screens[screen] = (L.screens[screen] || 0) + 1;
      const all = words.join(' ');
      for (const id of POOL) if (!(scene !== 'title' && state.owned[id])) {
        const m = all.match(NAMES[id]); if (m) add(screen, id, 'tên', all.slice(Math.max(0, m.index - 60), m.index + 60));
        for (const [how, what] of pics) if (what === id || how === 'ảnh' && FILES[id].test(what)) add(screen, id, how, what);
      }
    };
  }
}
/** Sau ván: mở từng màn mà máy ít ghé, ở đầu ván mới và khi mới có vài người. */
function tour() {
  const show = () => { try { scenes[scene].draw(); } catch (e) { LO.leaks['lỗi vẽ | ' + state.mode + ' | ' + e.message] ||= { n: 1, what: e.stack?.split('\n')[1] }; } };
  for (const realm of [1, 2, 3]) {
    reset(); scene = 'title'; show(); scene = 'play'; state.realm = realm; state.pulls = 8; state.points = 500; state.summons = 1;
    if (typeof HOI !== 'undefined') for (const h of HOI) { for (const t of h.truyen) state.daXong[t.id] = true; state.hoiMax = h.id; if (h.id > 1) CH1.vaoHoi(h.id); state.mode = 'map'; for (const c of state.map.flat()) c.seen = true; show(); if (CH1.moChuong) { CH1.moChuong(); show(); for (const k of buttons.filter(b => !b.label && b.key)) { k.fn(); show(); } } }
    for (const mode of ['team', 'market', 'summon']) { state.mode = mode; show(); }
    state.mode = 'summon'; state.invite = true; show(); state.invite = false;
    for (const e of EVENTS) { state.mode = 'event'; state.event = e; state.result = ''; show(); }
  }
}
const KINDS = ['rush', 'khongGiong', 'giongThan', 'giongMoiMuon'];
const merge = (all, L) => { all.frames += L.frames; all.images += L.images; for (const [k, n] of Object.entries(L.screens)) all.screens[k] = (all.screens[k] || 0) + n; for (const [k, e] of Object.entries(L.leaks)) { if (all.leaks[k]) all.leaks[k].n += e.n; else all.leaks[k] = e; } };
const table = all => { const l = Object.entries(all.leaks).sort((a, b) => b[1].n - a[1].n); return [`${all.frames} lần vẽ, các màn: ${Object.entries(all.screens).map(e => e.join(' ')).join(', ')}`, l.length ? `LỘ ${l.length} kiểu:` : 'Không lộ ai.', ...l.map(([k, e]) => `- ${k} · ${e.n} lần · lần đầu: hồi ${e.hoi}, tháng ${e.month}, seed ${e.seed} · "${e.what}"`)]; };

(async () => {
  const src = files(), node = { frames: 0, images: 0, screens: {}, leaks: {} }, out = [`# Tướng chưa triệu hồi có bị lộ không`, '', `Bản game ${src.hash}`, ''];
  const w = load(src); vm.runInContext(`(${watch})()`, w);
  for (const k of KINDS) for (let i = 0; i < N; i++) w.BOT.run(FROM + i, { ...w.BOT.KINDS[k], read: true });
  vm.runInContext(`(${tour})()`, w); merge(node, JSON.parse(JSON.stringify(w.LO)));
  out.push(`## ${N * KINDS.length} ván trong Node, đọc hết mọi câu thoại`, '', ...table(node), '');
  if (process.env.PLAYWRIGHT && process.env.CHROMIUM) {
    const { chromium } = require(process.env.PLAYWRIGHT), browser = await chromium.launch({ executablePath: process.env.CHROMIUM }), real = { frames: 0, images: 0, screens: {}, leaks: {} };
    await Promise.all([['khongGiong', 1], ['khongGiong', 2], ['giongThan', 3], ['giongThan', 4], ['rush', 5], ['giongMoiMuon', 6]].map(async ([kind, seed]) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await page.goto(`${URL0}/?manual=1&seed=${seed}`, { waitUntil: 'networkidle' });
      await page.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await page.evaluate(`(${watch})()`);
      await page.evaluate(([k, s]) => { CONFIG.turn_delay.value = .02; BOT.run(s, { ...BOT.KINDS[k], read: true }); }, [kind, seed]);
      await page.evaluate(`(${tour})()`); merge(real, await page.evaluate(() => JSON.parse(JSON.stringify(LO)))); await page.close();
    }));
    await browser.close(); out.push('## 6 ván trong trình duyệt thật, có ảnh', '', `Bắt được ${real.images} lần vẽ ảnh. ` + table(real)[0], ...table(real).slice(1), '');
    const shots = Object.entries(real.leaks).filter(e => e[1].shot).slice(0, 12); if (shots.length) fs.mkdirSync(OUT, { recursive: true });
    shots.forEach(([k, e], i) => fs.writeFileSync(path.join(OUT, `lo-${i + 1}.jpg`), Buffer.from(e.shot.split(',')[1], 'base64')));
    if (shots.length) out.push('Ảnh: ' + shots.map(([k], i) => `lo-${i + 1}.jpg là ${k}`).join('; '));
    if (Object.keys(real.leaks).length) process.exitCode = 1;
  }
  if (Object.keys(node.leaks).length) process.exitCode = 1;
  const text = out.join('\n'); fs.writeFileSync(path.join(GAME, 'evidence', 'moc-a', 'lo-tuong.md'), text + '\n'); console.log(text);
})();
