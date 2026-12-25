// PROTOTYPE - NOT FOR PRODUCTION
// Bài kiểm "ai còn sống cũng phải thấy hình" trên sân đấu, và đo thời gian vẽ.
// Dùng: PLAYWRIGHT=... CHROMIUM=... node sim/thay-hinh.js [số vòng, mặc định 3] [seed đầu] [ve: chỉ đo thời gian vẽ]
//   CHROMIUM trỏ tới Chrome thật (chrome.exe) thì chạy trên card đồ họa; GPU=0 thì tắt card.
//   BAN_GAME=<thư mục> để kiểm một bản đứng yên; ảnh vẫn lấy từ máy chủ 8128.
// Mỗi khung: đủ lượt vẽ hình, tọa độ và cỡ hữu hạn, trong sân, không quá mờ. Khung chọn lọc: vẽ hai lần, một lần giấu người đó, so điểm ảnh.
'use strict';
const fs = require('fs'), path = require('path'), { files, GAME } = require('./load.js'), { chromium } = require(process.env.PLAYWRIGHT);
const URL0 = 'http://127.0.0.1:8128', OUT = path.join(GAME, 'evidence', 'moc-a', 'thay-hinh'), ROUNDS = +process.argv[2] || 3, FROM = +process.argv[3] || 1, ONLY = process.argv[4];
const SRC = process.env.BAN_GAME ? path.resolve(process.env.BAN_GAME) : GAME;

const TEAMS = [['kimquy'], ['tiendung'], ['kimquy', 'nghe', 'tiendung'], ['batrieu', 'datuong', 'coctia'], ['kimquy', 'thanhgiong', 'tiendung', 'tranhungdao', 'nghe'], ['kimquy', 'tiendung', 'batrieu', 'datuong', 'coctia']];
const FOES = { 1: [['hotinh', 'holy'], ['holy', 'holy']], 3: [['ngutinh', 'hotinh', 'holy'], ['moctinh', 'moctinh', 'ngutinh', 'holy'], ['lythong', 'hotinh', 'holy']], 5: [['chantinh', 'moctinh', 'ngutinh'], ['hotinh', 'hotinh', 'moctinh', 'holy'], ['tamma', 'tamma', 'holy']] };
function jobs() {
  const out = []; let seed = FROM;
  for (let r = 0; r < ROUNDS; r++) for (const mates of TEAMS) for (const foes of FOES[mates.length]) for (const auto of [false, true]) for (const one of [false, true]) {
    const realm = mates.length === 1 ? 1 : mates.length === 3 ? 2 : 3, boss = foes[0] === 'chantinh';
    out.push({ seed: seed++, mates, foes, auto, one, realm, power: boss ? 4.45 : { 1: 1.1, 2: 1.9, 3: 4 }[realm] });
  }
  return out;
}

function setup() { // chạy trong trang
  const real = performance.now.bind(performance); let sim = real(), cur = null, skip = null, solo = null, seen = null; performance.now = () => sim; // hoạt cảnh chạy theo giờ của ván, không theo giờ máy
  let r = 1; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
  const T = window.THAY = { frames: 0, pixel: 0, pixelBy: {}, bad: [], fights: 0, special: {}, one: {}, low: [], hide: [] };
  const scale = () => canvas.width / W;
  // Lượt vẽ hình: gom mọi drawImage và drawFigure trong lúc vẽ thân một người
  const body = CH1.anim.body; CH1.anim.body = function (g, u, tt) { cur = u; if (seen && !seen.has(u)) seen.set(u, { tt: { ...tt }, img: 0, alpha: 0, broken: 0, m: null }); if (skip === u || solo && solo !== u) return true; const ok = body(g, u, tt); if (ok) cur = null; return ok; };
  const base = ctx.drawImage.bind(ctx); ctx.drawImage = function (img, ...a) { const s = seen?.get(cur) || seen?.get(CUR2); if (s) { if (img instanceof HTMLImageElement && !(img.complete && img.naturalWidth) || !a.every(Number.isFinite)) s.broken++; else s.img++; s.alpha = Math.max(s.alpha, ctx.globalAlpha); const m = ctx.getTransform(); s.m = [m.a, m.b, m.c, m.d, m.e, m.f]; } return base(img, ...a); };
  let CUR2 = null; const por = CH1.portrait; CH1.portrait = function (g, id, ...a) { CUR2 = cur?.id === id ? cur : null; const ok = por(g, id, ...a); CUR2 = null; if (ok && cur?.id === id) cur = null; return ok; };
  const body2 = CH1.anim.body; CH1.anim.body = function (g, u, tt) { CUR2 = u; const ok = body2(g, u, tt); if (ok) CUR2 = null; return ok; };
  const fig = drawFigure; drawFigure = function (g, id, x, y, s, ...a) { const e = cur && seen?.get(cur); if (e && cur.id === id) { [x, y, s].every(Number.isFinite) ? e.img++ : e.broken++; e.alpha = Math.max(e.alpha, ctx.globalAlpha); const m = ctx.getTransform(); e.m = [m.a, m.b, m.c, m.d, m.e, m.f]; } return fig(g, id, x, y, s, ...a); };
  let force = false; const dmg = damage; damage = function (f, t, p) { const out = dmg(f, t, p); if (force && !t.one && (t.hp <= 0 || rnd() < (t.id === 'kimquy' ? .8 : .2))) { t.hp = 1; t.one = true; } return out; }; // ép còn 1 máu, đúng cảnh người ta gặp
  const small = document.createElement('canvas'); small.width = small.height = 64; const sg = small.getContext('2d', { willReadFrequently: true });
  const box0 = (u, tt) => { const w = CH1.tran.khung(u).w; return { x: tt.x - w / 2, y: tt.y - tt.h, w, h: tt.h }; };
  const grab = q => { const k = scale(); sg.clearRect(0, 0, 64, 64); sg.drawImage(canvas, q.x * k, q.y * k, q.w * k, q.h * k, 0, 0, 64, 64); return sg.getImageData(0, 0, 64, 64).data; };
  const draw = () => scenes.play.draw();
  function shot(why, u, extra) { if (T.bad.length < 40) T.bad.push({ why, id: u?.id, ...T.at, ...extra, url: T.bad.length < 14 ? canvas.toDataURL('image/jpeg', .85) : null }); else T.more = (T.more || 0) + 1; }
  function pixel(u, tt, tag) { // vẽ có người đó, rồi giấu đi; khác nhau ít là không thấy hình
    const q = box0(u, tt), a = grab(q).slice(); skip = u; draw(); const b = grab(q); skip = null; draw();
    let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 36) n++;
    const part = n / 4096; T.pixel++; T.pixelBy[tag] = (T.pixelBy[tag] || 0) + 1; T.low.push([Math.round(part * 1000) / 10, u.id, tag, T.at.seed, T.at.step]); if (T.low.length > 400) { T.low.sort((x, y) => x[0] - y[0]); T.low.length = 60; }
    if (part < .06) { // ít thấy: vẽ riêng người đó, bỏ mọi người khác và hiệu ứng. Riêng mà vẫn trống là lỗi, riêng mà rõ là bị che
      const now0 = sim; sim += 5000; solo = u; draw(); const c = grab(q).slice(); solo = {}; draw(); const d = grab(q); solo = null; sim = now0; let m = 0;
      for (let i = 0; i < c.length; i += 4) if (Math.abs(c[i] - d[i]) + Math.abs(c[i + 1] - d[i + 1]) + Math.abs(c[i + 2] - d[i + 2]) > 36) m++;
      if (m / 4096 > .12) { draw(); T.hide.push([+(part * 100).toFixed(1), +(m / 40.96).toFixed(1), u.id, tag, T.at.seed, T.at.step, T.hide.length < 5 ? canvas.toDataURL('image/jpeg', .85) : '']); return; }
    }
    if (part < .06) shot('điểm ảnh không đổi khi giấu người này', u, { part: +part.toFixed(3), tag, st: tt.st, hp: u.hp, flash: u.flash });
  }
  function check(b, i) {
    seen = new Map(); draw(); const list = seen; seen = null; T.frames++; T.at.step = i; const tests = [];
    for (const u of b.units) {
      const v = u.view || u, live = v.hp > 0 || u.hp > 0, s = list.get(u); if (!live) { u.wasDown = true; continue; }
      if (!s) { shot('không có lượt vẽ hình', u, { hp: u.hp }); continue; }
      const { tt } = s, nums = [tt.x, tt.y, tt.h, ...(s.m || [])], info = { st: tt.st, x: tt.x, y: tt.y, h: tt.h, hp: u.hp, view: v.hp, flash: u.flash, alpha: s.alpha };
      if (!s.img || s.broken) shot(s.broken ? 'ảnh hỏng hoặc tọa độ không hữu hạn' : 'thân không vẽ gì', u, info);
      else if (!nums.every(Number.isFinite) || tt.h < 40 || Math.abs(s.m[0] * s.m[3] - s.m[1] * s.m[2]) < 1e-4) shot('tọa độ hoặc cỡ sai', u, info);
      else if (tt.x < 20 || tt.x > 1260 || tt.y < 200 || tt.y > 534 || tt.y - tt.h < 60) shot('ra ngoài sân', u, info);
      else if (s.alpha < .3) shot('quá mờ', u, info);
      const tag = u.wasDown && v.hp > 0 ? 'vừa được cứu' : u.flash > 0 ? (v.hp === 1 ? 'chớp, còn 1 máu' : 'chớp trúng đòn') : v.hp === 1 ? 'còn 1 máu' : tt.st === 'danh' ? 'đang ra đòn' : 'đứng';
      T.special[tag] = (T.special[tag] || 0) + 1; if (v.hp === 1) T.one[u.id] = (T.one[u.id] || 0) + 1; if (tag === 'vừa được cứu') { u.back = (u.back || 0) + 1; if (u.back > 30) u.wasDown = false; }
      const rate = { 'vừa được cứu': .5, 'chớp, còn 1 máu': .6, 'còn 1 máu': .04, 'chớp trúng đòn': .08, 'đang ra đòn': .015, 'đứng': .003 }[tag];
      if (rnd() < rate) tests.push([u, tt, tag]);
    }
    for (const t of tests) pixel(...t);
  }
  /** Lỗi cài sẵn: máy dò phải bắt được từng kiểu, nếu không thì chữ "ĐẠT" không có nghĩa. */
  T.tuThu = () => {
    const por0 = CH1.portrait, body0 = CH1.anim.body, out = [], job = { seed: 7, mates: ['kimquy'], foes: ['hotinh', 'holy'], auto: false, one: true, realm: 1, power: 1.1 }, is = u => u && !u.side && u.id === 'kimquy' && u.hp === 1; let hits = 0;
    const go = name => { hits = 0; T.bad.length = 0; T.more = 0; T.fight(job); out.push([name, hits || (name === 'không cài lỗi' ? 0 : 'không áp dụng'), T.bad.length + T.more]); T.bad.length = 0; T.more = 0; CH1.portrait = por0; CH1.anim.body = body0; };
    const b = f => { CH1.anim.body = function (g, u, tt) { if (is(u)) { hits++; f(g, tt); } return body0.call(this, g, u, tt); }; };
    const q = f => { CH1.portrait = function (g, id, r, x, ...a) { if (id === 'kimquy' && a[0] < 0 && is(state.battle?.units.find(u => u.id === id))) { hits++; if (!f) return true; x = NaN; } return por0.call(this, g, id, r, x, ...a); }; };
    go('không cài lỗi'); q(0); go('quên vẽ ảnh'); q(1); go('ảnh có tọa độ NaN'); b((g, tt) => { tt.x = NaN; }); go('chỗ đứng NaN'); b(g => { g.globalAlpha = 0; }); go('trong suốt'); b(g => { g.filter = 'opacity(0)'; }); go('bộ lọc làm mất hình');
    Object.assign(T, { frames: 0, pixel: 0, pixelBy: {}, fights: 0, special: {}, one: {}, low: [], hide: [] }); return out;
  };
  T.fight = job => {
    r = job.seed * 7919 + 1; force = job.one; params.set('seed', job.seed); reset(); scene = 'play'; state.realm = job.realm; state.hoi = 1 + job.seed % 5;
    for (const id of job.mates) join(id); for (const id in state.owned) if (state.owned[id].hao !== undefined) state.owned[id].hao = job.seed % 2 ? 100 : 40; state.team = ['lacquan', ...job.mates]; if (job.seed % 3 === 0) state.perks.song = 1;
    state.auto = false; fight(job.foes[0] === 'chantinh' ? 'boss' : 'yeu', 'Thử', job.foes, job.power); if (job.auto) state.auto = true;
    const b = state.battle; T.at = { seed: job.seed, team: state.team.length, foes: job.foes.join('+'), auto: job.auto, one: job.one }; T.fights++; let i = 0, wait = 0;
    while (b.done === undefined && i++ < 9000) {
      if (rnd() < .02) mouse = { x: rnd() * W, y: 60 + rnd() * 640 }; // rê chuột lung tung: chiếu sáng, viền, bảng trạng thái
      if (b.phase === 'input' && state.mode === 'battle') { const q = BOT.options(b.actor)[0]; if (!wait) { wait = 1 + Math.floor(rnd() * 20); if (rnd() < .5) b.skill = q.i; } else if (!--wait) useSkill(b.actor, q.i, q.t); }
      if (job.auto && rnd() < .001) toggleAuto(); else if (job.auto && !state.auto && rnd() < .02) toggleAuto();
      step(); sim += 1000 / 60; if (b.done === undefined && state.mode === 'battle' && (i % 2 || b.units.some(u => u.flash > 0))) check(b, i);
    }
    mouse = { x: -1, y: -1 }; return i;
  };
}

function timing(sec) { // vòng lặp thật của game; đo khoảng cách khung và thời gian vẽ
  return new Promise(done => {
    params.set('seed', 5); reset(); scene = 'play'; state.realm = 3; state.hoi = 5; for (const id of ['kimquy', 'thanhgiong', 'tiendung', 'tranhungdao', 'nghe']) join(id); for (const id in state.owned) state.owned[id].hao = 100;
    state.team = ['lacquan', 'kimquy', 'thanhgiong', 'tiendung', 'tranhungdao', 'nghe']; let start = performance.now(), last = 0; const gaps = [], draws = [], flash = [];
    const go = () => fight('boss', 'Thử', ['chantinh', 'moctinh', 'ngutinh'], 4.45); go();
    const d = scenes.play.draw; scenes.play.draw = function () { const a = performance.now(); d(); ctx.getTransform(); const ms = performance.now() - a; draws.push(ms); if (state.battle?.units.some(u => u.flash > 0)) flash.push(ms); };
    (function tickk(t) { if (last) gaps.push(t - last); last = t; const b = state.battle; for (const u of b.units) if (u.side === 0) u.rage = Math.max(u.rage, 60);
      if (state.mode !== 'battle' || b.done !== undefined) go(); else if (b.phase === 'input') { const q = BOT.options(b.actor)[0]; useSkill(b.actor, q.i, q.t); }
      if (performance.now() - start < sec * 1000) requestAnimationFrame(tickk); else { scenes.play.draw = d; const s = a => { a.sort((x, y) => x - y); const q = p => +a[Math.floor(p * (a.length - 1))].toFixed(1); return { n: a.length, giua: q(.5), p95: q(.95), p99: q(.99), max: q(1) }; }; done({ khoang: s(gaps), cham: gaps.filter(g => g > 34).length, ve: s(draws), chop: flash.length ? s(flash) : null }); } })(0);
  });
}

/** Giá thật của một lần vẽ (ms), đội 6 đấu Chằn Tinh: vẽ 5 lần liền rồi đọc 1 điểm ảnh để buộc card vẽ xong. */
function cost(wide, fights) {
  canvas.width = wide; canvas.height = wide * 9 / 16; const k = wide / W; ctx.setTransform(k, 0, 0, k, 0, 0);
  const sm = document.createElement('canvas'); sm.width = sm.height = 1; const sg = sm.getContext('2d', { willReadFrequently: true }), flush = () => { sg.drawImage(canvas, 0, 0, 1, 1); return sg.getImageData(0, 0, 1, 1).data[0]; };
  params.set('seed', 5); reset(); scene = 'play'; state.realm = 3; state.hoi = 5; for (const id of ['kimquy', 'thanhgiong', 'tiendung', 'tranhungdao', 'nghe']) join(id); for (const id in state.owned) state.owned[id].hao = 100;
  state.team = ['lacquan', 'kimquy', 'thanhgiong', 'tiendung', 'tranhungdao', 'nghe']; const G = { thuong: [], hieuUng: [], chop: [] }; let sim = performance.now(); const real = performance.now.bind(performance); performance.now = () => sim;
  for (let f = 0; f < fights; f++) { fight('boss', 'Thử', ['chantinh', 'moctinh', 'ngutinh'], 4.45); const b = state.battle; let i = 0;
    while (b.done === undefined && i++ < 9000) { for (const u of b.units) if (!u.side) u.rage = Math.max(u.rage, 60); if (b.phase === 'input') { const q = BOT.options(b.actor)[0]; useSkill(b.actor, q.i, q.t); } step(); sim += 1000 / 60; if (b.done !== undefined || state.mode !== 'battle') break;
      if (i % 9) continue; flush(); const a = real(); for (let n = 0; n < 5; n++) scenes.play.draw(); flush(); (b.units.some(u => u.flash > 0) ? G.chop : CH1.fx.active() ? G.hieuUng : G.thuong).push((real() - a) / 5); } }
  performance.now = real; const s = a => { a.sort((x, y) => x - y); const q = p => +(a[Math.floor(p * (a.length - 1))] || 0).toFixed(2); return `${a.length} khung: giữa ${q(.5)}, p95 ${q(.95)}, p99 ${q(.99)}, max ${q(1)}`; }; return [canvas.width, Object.entries(G).map(([n, a]) => n + ' ' + s(a))]; }

(async () => {
  const src = files(), gpu = process.env.GPU !== '0' && !/headless-shell/.test(process.env.CHROMIUM), args = gpu ? ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'] : [];
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: gpu ? [...args, '--headless=new'] : args }), all = { frames: 0, pixel: 0, fights: 0, pixelBy: {}, special: {}, one: {}, bad: [], low: [], hide: [], more: 0 }, errs = new Set();
  const open = async q => {
    const p = await browser.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.add(e.message)); p.on('console', m => m.type() === 'error' && errs.add(m.text()));
    await p.route(u => /\.js$|\/$/.test(u.pathname), r => { const n = new URL(r.request().url()).pathname.slice(1) || 'index.html', f = path.join(SRC, n); return fs.existsSync(f) ? r.fulfill({ body: src.list.find(x => x.name === n && n !== 'index.html')?.code ?? fs.readFileSync(f), contentType: n.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8' }) : r.continue(); });
    await p.goto(`${URL0}/${q}`, { waitUntil: 'networkidle' }); await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8') }); return p;
  };
  const p0 = await open('?seed=5'), card = await p0.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'), e = g?.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'không rõ'; });
  const time = await p0.evaluate(timing, 20); await p0.close(); const p1 = await open('?manual=1&seed=5'); await p1.addScriptTag({ content: cost.toString() }); const gia = await p1.evaluate(w => (cost(1280, 1), [cost(1280, 1), cost(w, 1)]), 2560); await p1.close();
  console.log(`Bản game ${src.hash} · trình duyệt ${browser.version()} · ${card}`);
  console.log('Đội 6 đấu Chằn Tinh, 20 giây, vòng lặp thật (ms):', JSON.stringify(time));
  console.log('Giá một lần vẽ (ms, [bề ngang khung vẽ, theo cảnh]):', JSON.stringify(gia));
  if (ONLY !== 've') {
    const pt = await open('?manual=1&seed=1'); await pt.evaluate(setup); console.log('Tự thử với lỗi cài sẵn (kiểu, số khung có lỗi, số lần bắt được):', JSON.stringify(await pt.evaluate(() => THAY.tuThu()))); await pt.close();
    const list = jobs(), t0 = Date.now();
    await Promise.all(Array.from({ length: gpu ? 3 : 6 }, async () => {
      const p = await open('?manual=1&seed=1'); await p.evaluate(setup);
      while (list.length) { const j = list.shift(); await p.evaluate(j => THAY.fight(j), j).catch(e => errs.add(`seed ${j.seed}: ${e.message.split('\n').slice(0, 3).join(' ')}`)); }
      const T = await p.evaluate(() => JSON.parse(JSON.stringify(THAY))); await p.close();
      for (const k of ['frames', 'pixel', 'fights']) all[k] += T[k]; all.more += T.more || 0; all.bad.push(...T.bad); all.low.push(...T.low); all.hide.push(...T.hide); for (const k of ['pixelBy', 'special', 'one']) for (const [a, n] of Object.entries(T[k])) all[k][a] = (all[k][a] || 0) + n;
    }));
    fs.mkdirSync(OUT, { recursive: true });
    console.log(`${all.fights} trận, ${all.frames} khung, ${all.pixel} lần so điểm ảnh, ${Math.round((Date.now() - t0) / 1000)} giây`);
    console.log('Lượt người theo cảnh:', JSON.stringify(all.special)); console.log('So điểm ảnh theo cảnh:', JSON.stringify(all.pixelBy));
    console.log('Lượt còn 1 máu theo người:', JSON.stringify(all.one));
    console.log('Ít thấy nhất (% điểm ảnh, ai, cảnh, seed, bước):', JSON.stringify(all.low.sort((a, b) => a[0] - b[0]).slice(0, 12)));
    all.hide.sort((a, b) => a[0] - b[0]).slice(0, 6).forEach(h => { if (h[6]) fs.writeFileSync(path.join(OUT, `che-seed${h[4]}-buoc${h[5]}-${h[2]}.jpg`), Buffer.from(h[6].split(',')[1], 'base64')); }); all.hide.forEach(h => { h.length = 6; });
    console.log(`Bị người khác hoặc hiệu ứng che, vẽ riêng vẫn rõ: ${all.hide.length} lần (% thấy, % khi vẽ riêng, ai, cảnh, seed, bước):`, JSON.stringify(all.hide.slice(0, 10)));
    const kinds = {}; for (const b of all.bad) (kinds[`${b.why} | ${b.id} | ${b.st || ''}`] ||= []).push(b);
    console.log(all.bad.length ? `HỎNG: ${all.bad.length + all.more} lần` : 'ĐẠT: ai còn sống cũng thấy hình'); let n = 0;
    for (const [k, l] of Object.entries(kinds)) { const e = l.find(x => x.url) || l[0], { url, ...info } = e; let f = ''; if (url) { f = `${gpu ? 'gpu' : 'cpu'}-seed${e.seed}-buoc${e.step}-${e.id}.jpg`; fs.writeFileSync(path.join(OUT, f), Buffer.from(url.split(',')[1], 'base64')); } if (n++ < 25) console.log(`- ${k} · ${l.length} lần · ${JSON.stringify(info)} ${f}`); }
  }
  if (errs.size) console.log('Lỗi trang:', [...errs].slice(0, 6).join(' || ')); await browser.close(); if (all.bad.length || errs.size) process.exitCode = 1;
})();
