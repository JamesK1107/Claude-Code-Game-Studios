// PROTOTYPE - NOT FOR PRODUCTION
// Nạp nguyên index.html và mọi file script của game vào một ngữ cảnh Node, thay canvas bằng bản câm.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const GAME = path.resolve(__dirname, '..'); // nơi ghi kết quả
const SRC = process.env.BAN_GAME ? path.resolve(process.env.BAN_GAME) : GAME; // đo một bản đứng yên: BAN_GAME=<thư mục> node sim/run.js

function files() { // đọc một lần, để mọi tiến trình đo cùng một bản dù session khác đang sửa
  const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8'), out = [], missing = [];
  for (const m of html.matchAll(/<script(?:\s+src="([^"]+)")?\s*>([\s\S]*?)<\/script>/g)) {
    if (!m[1]) { out.push({ name: 'index.html', code: m[2] }); continue; }
    const f = path.join(SRC, m[1]);
    if (fs.existsSync(f)) out.push({ name: m[1], code: fs.readFileSync(f, 'utf8') }); else missing.push(m[1]);
  }
  const hash = crypto.createHash('sha1').update(out.map(f => f.code).join('\0')).digest('hex').slice(0, 10);
  return { list: out, missing, hash };
}
function load(src, set = {}) {
  const noop = () => {}, grad = { addColorStop: noop };
  const ctx = { measureText: s => ({ width: String(s).length * 9 }), createRadialGradient: () => grad, createLinearGradient: () => grad };
  for (const k of ['fillRect', 'strokeRect', 'clearRect', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'fill', 'stroke', 'clip', 'save', 'restore', 'translate', 'rotate', 'scale', 'setTransform', 'transform', 'fillText', 'strokeText', 'quadraticCurveTo', 'bezierCurveTo', 'drawImage', 'setLineDash']) ctx[k] = noop;
  const canvas = { getContext: () => ctx, style: {}, addEventListener: noop, getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }) };
  const w = { console, URLSearchParams, Image: class {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, performance, structuredClone,
    location: { search: '?manual=1&seed=1' }, document: { getElementById: () => canvas, createElement: () => ({ ...canvas }), visibilityState: 'visible', addEventListener: noop },
    addEventListener: noop, requestAnimationFrame: noop, setInterval: noop, setTimeout: noop, localStorage: (m => ({ getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); } }))(new Map()) };
  w.window = w; vm.createContext(w);
  for (const f of src.list) vm.runInContext(f.code, w, { filename: f.name });
  // Chỉ là nhịp trình diễn, không ảnh hưởng luật; check.js đối chiếu với nhịp thật.
  w.CONFIG.turn_delay.value = .02;
  for (const [k, v] of Object.entries(set)) { if (!w.CONFIG[k]) throw new Error('Không có khóa config ' + k); w.CONFIG[k].value = v; }
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'bot.js'), 'utf8'), w, { filename: 'bot.js' });
  return w;
}
module.exports = { files, load, GAME };
