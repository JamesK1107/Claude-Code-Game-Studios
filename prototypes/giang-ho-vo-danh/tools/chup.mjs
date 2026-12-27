// PROTOTYPE - NOT FOR PRODUCTION
// Chụp nhiều cảnh trong một lần mở trình duyệt ẩn, tắt tiếng. Tự dựng máy chủ riêng nên không đụng bản đang chơi.
//   tools\nhe.cmd tools\chup.mjs map=duong-nui:0:1 chieu=ly-suong,cam-long     chụp vài cảnh
//   tools\nhe.cmd tools\chup.mjs truyen                                       chơi trọn hồi 1, tua nhanh
// Mặc định vẽ 960x540 cho nhanh (bố cục vẫn là 1280x720); thêm chữ net khi cần hình 1280x720.
// Thêm ra=<thư mục> để đổi chỗ lưu hình. Mặc định: thư mục tạm ghvd-thu/hinh, mỗi lần chạy ghi đè hình cùng tên.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME = dirname(dirname(fileURLToPath(import.meta.url)));
const BOX = join(tmpdir(), 'ghvd-thu');
const LIMIT = 150; // giây, quá thì coi là kẹt
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const jobs = process.argv.slice(2).filter((a) => !a.startsWith('ra=') && a !== 'net' && a !== 'mo');
const OUT = process.argv.find((a) => a.startsWith('ra='))?.slice(3) ?? join(BOX, 'hinh');
if (!jobs.length) { console.log('Ghi việc cần chụp: map=<map>:<x>:<z>,… | chieu=<id>,… | truyen | do'); process.exit(1); }
mkdirSync(OUT, { recursive: true });

/** Có trình duyệt thử nào khác đang chạy không, kể cả của công cụ khác. Chạy chồng nhau thì cả hai đều chậm và máy nặng. */
const crowded = () => +spawnSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | Where-Object { $_.CommandLine -match '--headless' -and $_.CommandLine -notmatch '--type=' }).Count"], { encoding: 'utf8' }).stdout > 0;
for (let i = 0; crowded(); i++) {
  if (i === 0) console.log('Đang có trình duyệt thử khác chạy, chờ tới lượt.');
  if (i === 20) { console.log('Chờ quá lâu, chạy lại sau.'); process.exit(2); }
  await new Promise((r) => setTimeout(r, 4000));
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.wasm': 'application/wasm' };
const server = createServer((q, r) => {
  const path = normalize(join(GAME, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  const file = path.endsWith(sep) ? join(path, 'index.html') : path;
  if (q.url === '/favicon.ico') { r.writeHead(204).end(); return; }
  if (path.endsWith(sep) && !existsSync(file) && path.startsWith(GAME)) { r.writeHead(200, { 'content-type': 'text/html' }).end(); return; } // thư mục nhac-rieng/ trống
  if (!file.startsWith(GAME) || !existsSync(file)) { r.writeHead(404).end(); return; }
  r.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const HOME = `http://127.0.0.1:${server.address().port}/`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now();
const sec = () => ((Date.now() - T0) / 1000).toFixed(1);
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, [`--remote-debugging-port=${port}`, `--user-data-dir=${join(BOX, 'ho-so')}`, '--headless=new', '--window-size=1280,760', '--no-first-run', '--mute-audio', '--disk-cache-size=20000000', '--media-cache-size=1000000', '--gpu-shader-disk-cache-size-kb=20000', '--disable-component-update', '--disable-background-networking', '--disable-crash-reporter', ...(process.env.CO ?? '--enable-gpu --use-angle=d3d11').split(' '), 'about:blank'], { stdio: 'ignore' });
let send;
const finish = async (code) => {
  await Promise.race([send?.('Browser.close'), wait(1500)]);
  chrome.kill();
  server.close();
  process.exit(code);
};
setTimeout(() => { console.log(`QUÁ ${LIMIT} GIÂY, dừng`); finish(1); }, LIMIT * 1000);

let tabs;
for (let i = 0; i < 100 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch { await wait(150); } }
if (!tabs) { console.log('Không mở được trình duyệt'); await finish(1); }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => { ws.onopen = r; });
console.log(`trình duyệt chạy ở giây ${sec()}`);
let id = 0;
const waiting = new Map();
const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) { waiting.get(d.id)(d); waiting.delete(d.id); return; }
  if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
  if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push(`${d.params.entry.text} ${d.params.entry.url ?? ''}`);
};
send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => {
  const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
};
const shots = [];
const shot = async (name) => {
  const { result } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
  const file = join(OUT, `${name}.jpg`);
  writeFileSync(file, Buffer.from(result.data, 'base64'));
  shots.push(file);
};

/** Chạy trong trang: giữ khung hình lại lúc tua, chỉ vẽ khi cần chụp. */
const GATE = `(() => {
  const raf = requestAnimationFrame.bind(window);
  let held = [], open = true, left = 0, done = null, last = 0;
  window.requestAnimationFrame = (cb) => { if (open) return raf(cb); held.push(cb); return 0; };
  window.tua = {
    stop() { open = false; },
    go() { open = true; const list = held; held = []; list.forEach((cb) => raf(cb)); },
    /** Vẽ n khung rồi lại giữ. */
    async draw(n) { const s = game.state; if (s?.events.length > 40) s.events.splice(0, s.events.length - 40); this.go(); for (let i = 0; i < n; i++) await new Promise((r) => raf(r)); this.stop(); },
  };
})()`;
const enter = (step, map) => ev(`(async () => {
  const { createRpg } = await import('./rpg/index.js');
  const r = createRpg({ seed: 7 }); r.setName('Minh'); r.advance(${step});
  game.play(JSON.parse(JSON.stringify(r.save())));
  for (let i = 0; i < 100 && (!game.state || game.world.busy); i++) await new Promise((d) => setTimeout(d, 30));
  if ('${map}' !== game.world.map) await game.world.enter('${map}');
})()`);
async function load() {
  // rời game trước rồi mới xoá, vì game tự lưu lúc đóng trang
  await send('Page.navigate', { url: `${HOME}config.js` });
  await wait(300);
  await ev('localStorage.clear()');
  await send('Page.navigate', { url: HOME });
  for (let i = 0; i < 200; i++) {
    await wait(150);
    if (await ev("!!document.getElementById('menu') && !document.getElementById('menu').hidden && !!window.game")) break;
  }
  await ev('game.cfg.world.fade.value = 0; game.cfg.world.keyGuard.value = 0');
}

const BOT = `window.bot = (() => {
  const log = []; const cfg = game.cfg; const seen = {};
  let step = -1, t = 0, deaths = 0, potions = 0, low = 1, turn = 0;
  const press = (code) => { dispatchEvent(new KeyboardEvent('keydown', { code, key: code === 'Space' ? ' ' : code.replace('Digit', ''), bubbles: true, cancelable: true })); dispatchEvent(new KeyboardEvent('keyup', { code })); };
  function tick() {
    const w = game.world, s = w.state, p = s.player, i = turn++;
    t += 1 / 60; low = Math.min(low, p.hp / s.combat.hpMax);
    if (s.events.length > 200) s.events.splice(0, 160);
    if (p.hp < s.combat.hpMax * 0.4 && w.potion()) potions++;
    const far = (o) => Math.hypot(o.x - p.x, o.z - p.z);
    const foes = s.enemies.filter((e) => e.mode !== 'dead' && (!e.idle || step === 1)).sort((a, b) => far(a) - far(b));
    let goal = foes[0], walk = false;
    if (!s.scripted && (!goal || (!s.boss && !s.waves && step !== 1))) {
      const gate = nextExit(w.map, step, game.rpg.state.flags);
      if (gate) { goal = s.exits.find((e) => e.to === gate); walk = true; }
      else if (step === 3 || step === 5) { const n = s.npcs.find((o) => o.id === 'kieu-phong'); if (n) { goal = n; walk = true; } }
    }
    const dx = goal ? goal.x - p.x : 0, dz = goal ? goal.z - p.z : 0, d = Math.hypot(dx, dz) || 1;
    if (walk && d < 1.8 && w.near()) { w.interact(); return; }
    const risk = foes.some((e) => { const c = e.boss ? cfg[e.move] : cfg[e.kind]; const left = e.boss ? (e.mode === 'tell' ? c.tell.value - e.t : 9) : e.mode === 'windup' ? c.windup.value - e.t : 9; return left < 0.13 && left > 0 && far(e) < (e.boss ? 12 : 3.2); });
    const dash = risk && i % 2 === 0 && p.dashCooldown <= 0, go = d > 1.3 || walk;
    w.tick({ moveX: dash ? -dz / d : go ? dx : 0, moveZ: dash ? dx / d : go ? dz : 0, aimX: goal?.x ?? 0, aimZ: goal?.z ?? 0, dash, hold: false, attack: !walk && d < 2.4 && i % 9 === 0, skill: false, slot: !walk && p.dots > 0 && d < 5 && i % 50 === 0 ? (i / 50) % 2 : null, next: false, any: true });
  }
  return {
    log,
    /** Tua tới cảnh chưa chụp kế tiếp. */
    async until(ms) {
      const end = performance.now() + ms;
      while (performance.now() < end) {
        const w = game.world, s = w.state, st = game.rpg.state;
        if (st.step !== step) { step = st.step; log.push('bước ' + step + ': giây ' + t.toFixed(0) + ', cấp ' + st.level + ', chết ' + deaths + ', thuốc ' + potions + ', máu thấp nhất ' + low.toFixed(2)); low = 1; }
        if (step >= 6 && !game.ui.isOpen && !w.busy) return JSON.stringify({ end: true });
        const p = s.player, tag = w.lost ? 'thua' : game.ui.isOpen ? 'thoai-' + step + (step === 4 ? '-' + w.map : '') : p.palm?.out ? 'chieu-' + p.palm.id : s.boss ? 'trum-' + s.boss.kind : w.map === 'thieu-lam' && s.enemies.length > 7 ? 'la-han' : s.ally && s.enemies.length ? 'ke-vai-' + w.map : 'buoc-' + step + '-' + w.map;
        const n = seen[tag] = (seen[tag] ?? 0) + 1;
        if (n === 1 && !w.busy) return JSON.stringify({ tag });
        if (w.lost) { deaths++; press('KeyR'); }
        else if (game.ui.isOpen) press(document.querySelector('#rpg-ui [data-act^="choice"]') ? 'Digit1' : 'Space');
        else if (!w.busy) for (let k = 0; k < 120 && !game.ui.isOpen && !w.busy && !w.lost && w.state === s && !(p.palm?.out && !seen['chieu-' + p.palm.id]) && game.rpg.state.step === step; k++) tick();
        await new Promise((r) => setTimeout(r, 0));
      }
      return JSON.stringify({ slow: true });
    },
    info: () => ({ step: game.rpg.state.step, map: game.world.map, deaths, potions, level: game.rpg.state.level, seconds: Math.round(t) }),
  };
})()`;

const WORK = {
  /** Mở game mất bao lâu, kẹt ở đâu. */
  async do() {
    console.log(await ev("(() => { const e = performance.getEntriesByType('resource'); const slow = [...e].sort((a, b) => b.duration - a.duration).slice(0, 4).map((r) => r.name.split('/').pop() + ' ' + Math.round(r.duration)); return JSON.stringify({ files: e.length, MB: +(e.reduce((n, r) => n + r.decodedBodySize, 0) / 1e6).toFixed(1), lastFile: Math.round(Math.max(...e.map((r) => r.responseEnd))), now: Math.round(performance.now()), slow, gl: (() => { const g = document.createElement('canvas').getContext('webgl2'); const x = g?.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'khong'; })() }); })()"));
  },
  /** map=duong-nui:0:1,duong-nui:8:4 */
  async map(list) {
    for (const [i, one] of list.entries()) {
      const [map, x = 0, z = 0] = one.split(':');
      if (!(await ev('!!game.world'))) await enter(6, map);
      await ev(`(async () => { if (game.world.map !== '${map}') await game.world.enter('${map}'); const s = game.state; s.enemies.length = 0; Object.assign(s.player, { x: ${+x}, z: ${+z}, px: ${+x}, pz: ${+z} }); })()`);
      if (process.argv.includes('mo')) { await wait(250); await shot(`mo-${map}-${i}`); }
      await wait(process.argv.includes('mo') ? 3300 : 2600); // hết cú máy mở cảnh
      await shot(`map-${map}-${i}`);
    }
  },
  /** chieu=ly-suong,cam-long: chụp đúng lúc chưởng ra và vài khung sau. */
  async chieu(list) {
    if (!(await ev('!!game.world'))) await enter(6, 'duong-nui');
    await ev("(async () => { if (game.world.map !== 'duong-nui') await game.world.enter('duong-nui'); })()");
    for (const skill of list) {
      await ev(`(() => { const st = game.rpg.state; game.rpg.learn('${skill}'); st.slots = ['${skill}', null, null, null]; game.world.refresh(); const s = game.state; s.enemies.length = 0; Object.assign(s.player, { x: 0, z: 1, px: 0, pz: 1, dots: 3, mode: 'free', attack: null, palm: null }); game.spawn('dao', 4); s.enemies.forEach((e, i) => Object.assign(e, { x: 2.6 + i * 1.1, z: 1 + (i % 2 ? 1 : -0.8), hp: 9000, maxHp: 9000, wait: 99 })); })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1000, y: 380, button: 'none' });
      await wait(500);
      await ev("dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ' }))");
      const out = await ev("(async () => { for (let i = 0; i < 200; i++) { if (game.state.player.palm?.out) { tua.stop(); return true; } await new Promise((r) => requestAnimationFrame(r)); } return false; })()");
      if (!out) throw new Error(`Chiêu ${skill} không tung ra được`);
      for (let i = 0; i < 2; i++) { await ev('tua.draw(2)'); await shot(`chieu-${skill}-${i}`); }
      await ev('tua.go()');
      await wait(700);
    }
  },
  /** La Hán Trận: tám võ tăng khép vòng, rồi một chưởng phá trận. */
  async laHan() {
    await enter(6, 'thieu-lam');
    await wait(3200);
    await ev(`(() => { const s = game.state; s.enemies.length = 0; Object.assign(s.player, { x: 0, z: 1, px: 0, pz: 1 }); game.spawn('tang', 8); s.enemies.forEach((e, i) => { const a = i / 8 * 6.283; Object.assign(e, { x: Math.cos(a) * 3.6, z: 1 + Math.sin(a) * 3.6, idle: false, wait: 99, hp: 30, maxHp: 60 }); }); })()`);
    await wait(900);
    await shot('la-han-0');
    if (!(await ev('!!window.tua'))) await ev(GATE);
    await ev(`(() => { const st = game.rpg.state; game.rpg.learn('ngu-ho'); st.slots = ['ngu-ho', null, null, null]; game.world.refresh(); game.state.player.dots = 3; game.state.enemies.length && 0; })()`);
    await ev("dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyQ', key: 'q' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyQ' }))");
    await ev("(async () => { for (let i = 0; i < 200 && !game.state.player.palm?.out; i++) await new Promise((r) => requestAnimationFrame(r)); })()");
    await wait(180);
    await shot('la-han-1');
  },
  async truyen() {
    if (await ev('!!game.world')) await load();
    if (!(await ev('!!window.tua'))) await ev(GATE);
    await ev("import('./data/maps.js').then((m) => { window.nextExit = m.nextExit; })");
    await ev(BOT);
    await ev("document.getElementById('new').click()");
    await wait(300);
    await send('Input.insertText', { text: 'Minh' });
    await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Enter', key: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
    await ev('tua.stop()');
    for (let n = 1; ; n++) {
      const r = JSON.parse(await ev('bot.until(20000)'));
      await ev(`tua.draw(${r.end ? 20 : 6})`);
      await shot(`truyen-${String(n).padStart(2, '0')}-${r.end ? 'het' : r.tag ?? 'cham'}`);
      if (r.end) break;
    }
    console.log(await ev("bot.log.join('\\n') + '\\n' + JSON.stringify(bot.info())"));
  },
};

let code = 0;
try {
  for (const m of ['Runtime.enable', 'Log.enable', 'Page.enable']) await send(m);
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: process.argv.includes('net') ? 1 : 0.75, mobile: false });
  await load();
  console.log(`mở xong ở giây ${sec()}`);
  if (jobs.some((j) => j.startsWith('chieu='))) await ev(GATE);
  for (const job of [...jobs].sort((a, b) => (a === 'truyen') - (b === 'truyen'))) { // truyện tải lại trang nên để cuối
    const [kind, list = ''] = job.split('=');
    if (!WORK[kind]) throw new Error(`Không có việc "${kind}"`);
    await WORK[kind](list.split(',').filter(Boolean));
    console.log(`xong ${job} ở giây ${sec()}`);
  }
} catch (error) { code = 1; console.log('HỎNG', error.message); }
if (errors.length) { code = 1; console.log(`LỖI TRONG GAME:\n${errors.slice(0, 6).join('\n')}`); }
console.log(`${shots.length} hình ở ${OUT}`);
await finish(code);
