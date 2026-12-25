// PROTOTYPE - NOT FOR PRODUCTION
// Chạy người máy trong Chromium thật: đối chiếu với bản Node, bắt lỗi console, dò chữ đè và chữ tràn, chụp từng màn.
// Dùng: PLAYWRIGHT=<thư mục playwright-core> CHROMIUM=<chrome-headless-shell.exe> node sim/check.js [http://127.0.0.1:8128]
'use strict';
const fs = require('fs'), path = require('path');
const { files, load, GAME } = require('./load.js');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright-core');
const URL0 = process.argv[2] || 'http://127.0.0.1:8128', OUT = path.join(GAME, 'evidence', 'moc-a');

function probe() { // chạy trong trang: ghi mọi chữ và khung của lần vẽ gần nhất
  const P = window.PROBE = { shots: {}, issues: {}, count: 0 };
  let texts = [], boxes = [];
  let popped = ''; const st = ctx.strokeText.bind(ctx); ctx.strokeText = (s, ...r) => { popped = s; st(s, ...r); }; // chữ nổi trong trận có viền
  const ft = ctx.fillText.bind(ctx), fr = ctx.fillRect.bind(ctx), dpr = canvas.width / W;
  ctx.fillText = (s, x, y, max) => {
    const pop = popped === s; popped = '';
    ft(s, x, y, ...(max === undefined ? [] : [max]));
    if (!String(s).trim() || ctx.globalAlpha < .5) return;
    const m = ctx.measureText(s), k = max !== undefined && m.width > max ? max / m.width : 1, t = ctx.getTransform(), r = { s: String(s), size: parseFloat(ctx.font.match(/([\d.]+)px/)[1]), squeeze: k, pop };
    r.x0 = (t.a * (x - m.actualBoundingBoxLeft * k) + t.e) / dpr; r.x1 = (t.a * (x + m.actualBoundingBoxRight * k) + t.e) / dpr;
    r.y0 = (t.d * (y - m.actualBoundingBoxAscent) + t.f) / dpr; r.y1 = (t.d * (y + m.actualBoundingBoxDescent) + t.f) / dpr;
    texts.push(r);
  };
  ctx.fillRect = (x, y, w, h) => { // khung phủ lên chữ cũ thì chữ đó không còn thấy
    fr(x, y, w, h); const t = ctx.getTransform(); if (Math.abs(t.b) > .01 || ctx.globalAlpha < .9) return;
    const X = (t.a * x + t.e) / dpr, Y = (t.d * y + t.f) / dpr, X1 = X + w * t.a / dpr, Y1 = Y + h * t.d / dpr;
    texts = texts.filter(q => !(q.x0 >= X && q.x1 <= X1 && q.y0 >= Y && q.y1 <= Y1));
    if (w >= W) boxes = []; else if (w > 40 && h > 16) boxes.push({ x0: X, x1: X1, y0: Y, y1: Y1 });
  };
  const fig = drawFigure; // hình đè lên chữ đã viết trước đó
  const add = (type, msg, key) => { const k = `${key} | ${type}` + (type.startsWith('chữ nổi') ? '' : `: ${msg.replace(/\d+/g, '#')}`); if (!P.issues[k]) P.issues[k] = { example: msg, n: 0, shot: null }; const i = P.issues[k]; i.n++; if (!i.shot && Object.keys(P.issues).length < 60) i.shot = canvas.toDataURL('image/jpeg', .8); };
  const keyOf = () => { if (scene !== 'play') return scene; const r = state.reveal, b = state.battle; return state.mode === 'summon' ? 'summon-' + (r ? r.phase + '-' + r.id : state.invite ? 'moi' : 'ban-le') : state.mode === 'battle' ? 'battle' + (b.cut && state.t - b.cut.at < 1.3 ? '-cat-gong' : b.warn ? '-gong' : '') : state.mode === 'event' ? 'event' + (state.result ? '-ket-qua' : '') : state.mode; };
  for (const name of ['title', 'play', 'results']) {
    const base = scenes[name].draw;
    scenes[name].draw = function () {
      // nhịp thật: chờ hoạt cảnh xong rồi mới chụp (các bước chờ không bấm gì nên không đổi ván)
      if (window.REAL && !P.busy && scene === 'play' && !hit.size && !click) {
        P.busy = true; const r = state.reveal;
        if (state.mode === 'map') { hit.clear(); for (let i = 0; i < 90; i++) step(); }
        if (state.mode === 'summon' && r && r.phase === 'omen') {
          const t = r.t; r.t = 2.4; scenes.play.draw();
          r.phase = 'appear'; r.t = 2.4; scenes.play.draw(); r.phase = 'omen'; r.t = t;
        }
        P.busy = false;
      }
      texts = []; boxes = []; base(); P.count++;
      const key = keyOf();
      // Ván tua nhanh: nhiều thẻ lao tới (34 px) cùng lúc, đè mép nhau thoáng qua; người chơi không thấy cảnh này. Ván nhịp thật vẫn dò đủ.
      if (!window.REAL && state.battle?.units.some(u => u.lunge > 0) && scene === 'play' && state.mode === 'battle') return;
      for (const t of texts) {
        if (t.pop) continue;
        if (t.x0 < 8 || t.x1 > W - 8 || t.y0 < 4 || t.y1 > H - 4) add('chữ ra ngoài màn', t.s, key);
        if (t.squeeze < .8) add('chữ bị ép còn ' + Math.round(t.squeeze * 100) + '%', t.s, key);
        const cx = (t.x0 + t.x1) / 2, cy = (t.y0 + t.y1) / 2, home = boxes.filter(b => cx > b.x0 && cx < b.x1 && cy > b.y0 && cy < b.y1).pop();
        if (home && (t.x0 < home.x0 - 1 || t.x1 > home.x1 + 1)) add('chữ tràn khung', `${t.s} (lố ${Math.round(Math.max(home.x0 - t.x0, t.x1 - home.x1))}px)`, key);
      }
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i], b = texts[j], ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
        if (a.s === b.s && Math.abs(a.x0 - b.x0) < 3 && Math.abs(a.y0 - b.y0) < 3) continue; // fx.js vẽ lại chữ nổi đúng chỗ cũ, trên lớp hiệu ứng
        if (ox > 3 && oy > 3 && (a.pop || b.pop)) { if (window.REAL) add('chữ nổi đè nhau hoặc đè tên, thanh máu', `"${a.s}" và "${b.s}"`, key); } else if (ox > 3 && oy > 3 && !(a.s === b.s && Math.abs(a.x0 - b.x0) < 3)) add('chữ đè nhau', `"${a.s}" và "${b.s}"`, key);
      }
      const dense = texts.length + (key === 'map' ? state.team.length * 3 : 0) + (key === 'team' ? Object.keys(state.owned).length * 5 : 0), old = P.shots[key];
      if (window.REAL && !(key.startsWith('summon-omen') && state.reveal.t < 2) && (!old || dense > old.dense)) P.shots[key] = { dense, url: canvas.toDataURL('image/jpeg', .88) };
    };
  }
}

(async () => {
  const src = files(), node = load(src), browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), report = [], consoleBad = {};
  const jobs = [['giongThan', 1, true], ['khongGiong', 2, true], ['rush', 3, true], ['giongMoi', 4, true], ['giongThan', 11, true], ['giongThan', 6], ['khongGiong', 7], ['rush', 8], ['giongMoi', 9], ['giongThan', 10]];
  const shots = {}, issues = {};
  async function one([kind, seed, real]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), bad = m => { consoleBad[m] = (consoleBad[m] || 0) + 1; };
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) bad(`${m.type()}: ${m.text()} ${m.location().url || ''}`); });
    page.on('pageerror', e => bad('pageerror: ' + e.message)); page.on('response', r => { if (r.status() >= 400) bad(r.status() + ' ' + r.url()); });
    page.on('request', r => { if (!r.url().startsWith(URL0) && !r.url().startsWith('data:')) bad('gọi mạng ngoài: ' + r.url()); });
    await page.goto(`${URL0}/?manual=1&seed=${seed}`, { waitUntil: 'networkidle' });
    await page.addScriptTag({ path: path.join(__dirname, 'bot.js') }); await page.evaluate(probe);
    const log = await page.evaluate(([kind, seed, real]) => {
      window.REAL = real; if (!real) CONFIG.turn_delay.value = .02;
      const cut = foeTurn; // vẽ thêm lúc trùm gồng và lúc cắt gồng, vì người máy chỉ vẽ khi tới lượt mình
      foeTurn = function (u) { const c = u.charging; cut(u); if (!c && u.charging) scenes.play.draw(); };
      const skill = useSkill; useSkill = function (...a) { const c = state.battle.cut; skill(...a); if (state.battle.cut !== c) { state.t += .5; scenes.play.draw(); state.t -= .5; } };
      const l = BOT.run(seed, BOT.KINDS[kind]); scenes[scene].draw(); return JSON.parse(JSON.stringify(l));
    }, [kind, seed, real]);
    const same = JSON.stringify(log.fights) === JSON.stringify(JSON.parse(JSON.stringify(node.BOT.run(seed, node.BOT.KINDS[kind]))).fights);
    report.push(`- ${kind} seed ${seed}${real ? ', nhịp thật' : ''}: ${log.fights.length} trận, tháng ${log.month}, ${log.won ? 'thắng' : 'thua'} trùm; ${same ? 'khớp từng trận với bản Node' : 'KHÁC bản Node'}${log.problems.length ? '; ' + log.problems.join('; ') : ''}`);
    const P = await page.evaluate(() => PROBE); await page.close();
    for (const [k, s] of Object.entries(P.shots)) if (!shots[k] || s.dense > shots[k].dense) shots[k] = s;
    for (const [k, i] of Object.entries(P.issues)) { if (!issues[k]) issues[k] = i; else issues[k].n += i.n; }
  }
  for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map(one));
  await browser.close();
  const save = (f, url) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  fs.mkdirSync(path.join(OUT, 'man'), { recursive: true });
  for (const [k, s] of Object.entries(shots)) save(path.join(OUT, 'man', k + '.jpg'), s.url);
  const list = Object.entries(issues).sort((a, b) => b[1].n - a[1].n);
  const text = [`Bản game ${src.hash}${src.missing.length ? ', thiếu ' + src.missing.join(', ') : ''}`, '', ...report, '', 'Console và mạng: ' + (Object.keys(consoleBad).length ? '' : 'sạch'), ...Object.entries(consoleBad).map(([m, n]) => `- ${m} (${n} lần)`), '', `Chữ đè, tràn (máy dò, ${list.length} loại):`, ...list.map(([k, i]) => `- ${k} · ví dụ ${i.example} · ${i.n} lần`)].join('\n');
  fs.writeFileSync(path.join(OUT, 'kiem-man.md'), text + '\n'); console.log(text.slice(0, 7000));
})();
