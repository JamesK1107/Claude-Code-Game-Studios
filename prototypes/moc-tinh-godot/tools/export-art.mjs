// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// node tools/export-art.mjs [base|fx0|fx1|fx2|all]: reads the web game (never writes to it) and saves its sprites, forest, effects,
// interface pieces and numbers for Godot. Runs the web game's own drawing code with a stand-in for the page.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), WEB = path.join(here, '../../he-thong-lam-mom'), OUT = path.join(here, '../art');
const rd = f => fs.readFileSync(path.join(WEB, f), 'utf8');
for (const d of ['sprites', 'fx', 'ui']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

const PART = process.argv[2] || 'all', base = PART === 'all' || PART === 'base', meta = {};

// ---- PNG writer -------------------------------------------------------------------------
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const v of b) c = crcT[(c ^ v) & 255] ^ c >>> 8; return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
function png(file, px, w, h) { // px: Uint32Array, ABGR like a canvas
  const src = Buffer.from(px.buffer, px.byteOffset, w * h * 4), raw = Buffer.alloc(h * (w * 4 + 1)); for (let y = 0; y < h; y++) src.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  fs.writeFileSync(path.join(OUT, file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]));
}

// ---- The web game without its page --------------------------------------------------------
const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : any), set: () => true, apply: () => any, construct: () => any });
class ImageData { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } }
const box = { console, URLSearchParams, location: { search: '?manual=1' }, document: { getElementById: () => any, createElement: () => any, addEventListener() {} }, ImageData, performance, addEventListener() {}, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1, localStorage: any };
box.window = box; box.globalThis = box; vm.createContext(box);
const code = ['config.js', 'vendor/pixelfx.classic.js', 'js/logic.js', 'js/platform.js', 'js/art.js', 'js/screens.js'].map(rd).map(s => s.replace(/^'use strict';/m, '')).join('\n;');
vm.runInContext(code + '\n;var RUN = s => eval(s);', box); const run = box.RUN;
run('picCanvas = (px, w, h) => ({ px, w, h }); reset(); buildStageBg();');

// ---- Numbers ------------------------------------------------------------------------------
const tune = {}; for (const [k, v] of Object.entries(box.CONFIG)) if (v && typeof v === 'object') tune[k] = v.value;
const HK = ['giong', 'sontinh', 'chudt', 'host'], EK = ['moc', 'mang', 'khi'], skills = {}, H = run('HEROES'), S = run('SK'), En = run('ENEMIES');
const heroes = Object.fromEntries(HK.map(k => [k, { ...H[k] }])); for (const k of HK) for (const s of H[k].skills) skills[s] = { name: S[s].name, cost: S[s].cost, target: S[s].target, desc: S[s].desc };
if (base) fs.writeFileSync(path.join(OUT, '../data.json'), JSON.stringify({ tune, heroes, skills, enemies: Object.fromEntries(EK.map(k => [k, { ...En[k] }])), sys: run('SYS').map(s => ({ ...s })) }, null, 1));

// ---- Sprites, each with a normal map made from its own outline and shading ------------------

function normals(px, W, H) {
  const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[y * W + x] >>> 24 > 0, h = new Float32Array(W * H), R = 7;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!on(x, y)) continue; let d = R; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (!on(x + i, y + j)) d = Math.min(d, Math.hypot(i, j)); const v = px[y * W + x], l = ((v & 255) * 0.3 + (v >> 8 & 255) * 0.59 + (v >> 16 & 255) * 0.11) / 255; h[y * W + x] = Math.sqrt(1 - (1 - d / R) ** 2) * 5 + l * 1.6; }
  const s = h.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (on(x, y)) { let a = 0, n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (on(x + i, y + j)) { a += h[(y + j) * W + x + i]; n++; } s[y * W + x] = a / n; }
  const at = (x, y, c) => (on(x, y) ? s[y * W + x] : c), o = new Uint32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let nx = 0, ny = 0; if (on(x, y)) { const c = s[y * W + x]; nx = at(x - 1, y, c - 1.5) - at(x + 1, y, c - 1.5); ny = at(x, y - 1, c - 1.5) - at(x, y + 1, c - 1.5); } const nz = 2.2, l = Math.hypot(nx, ny, nz), q = v => Math.round((v / l * 0.5 + 0.5) * 255);
    o[y * W + x] = (255 << 24 | q(nz) << 16 | q(-ny) << 8 | q(nx)) >>> 0; } // Godot reads green as up
  return o;
}
if (base) for (const k of [...HK, ...EK]) { const fr = run('spriteOf')(k), names = Object.keys(fr), n = names.length, sheet = new Uint32Array(64 * n * 64), nor = new Uint32Array(64 * n * 64);
  names.forEach((f, i) => { const N = normals(fr[f], 64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { sheet[y * 64 * n + i * 64 + x] = fr[f][y * 64 + x]; nor[y * 64 * n + i * 64 + x] = N[y * 64 + x]; } });
  png(`sprites/${k}.png`, sheet, 64 * n, 64); png(`sprites/${k}_n.png`, nor, 64 * n, 64); meta[k] = names; }
if (base) png('forest.png', run('BGPX'), 320, 180);

// ---- Effects: every move's pixelfx pictures, 30 a second. Cells: colour behind, colour in front, light ----
const P = s => run(s), G = 1, fire = P('P_FIRE'), grn = P('P_GRN'), sys = P('P_SYS'), stone = P('P_STONE'), gs = P('G_STONE'), shoot = P('P_SHOOT');
const spike = (height, seed) => ['nature/earth-spike', { palette: stone, glow: gs, height, seed, light: G }], heal = (reach, seed, light) => ['holy/heal-aoe', { palette: grn, reach, seed, light }], burst = (palette, light) => ['pickups/collect-burst', { palette, light }];
const FX = {
  slash: ['melee/sword-slash', { palette: ['#4A1220', '#B8322A', '#E3A82B', '#FFDC6A', '#FFE9A0', '#FFFAF0', '#FFFFFF'], radius: 30, light: G }],
  spark: ['impacts/hit-spark', { height: 20 }], spark_l: ['impacts/hit-spark', { height: 20, flip: true }],
  cleave: ['melee/heavy-cleave', { palette: fire, stone: '#413B43', light: G }],
  crit: ['impacts/crit-hit', { palette: fire, height: 20, light: G }], crit_l: ['impacts/crit-hit', { palette: fire, height: 20, flip: true, light: G }],
  leaves: ['nature/leaf-storm', {}, 1.2], leaves_s: ['nature/leaf-storm', {}, 0.9], slam: ['impacts/ground-slam', { reach: 60, palette: grn, stone: '#413B43', light: 0.45 }],
  spike_a: spike(34, 5), spike_b: spike(34, 9), wall_a: spike(40, 3), wall_b: spike(46, 8), wall_c: spike(62, 13),
  splash: ['water/splash', { stone: false }], heal: heal(34, undefined, G), bloom: ['nature/healing-bloom', { light: G }], heal_s: heal(24, 6, 0.6),
  sunburst: ['holy/sunburst', { light: 0.7 }, 0.9], burst_fire: burst(fire, 0.6), burst_sys: burst(sys, G), burst_stone: burst(stone, G),
  shoot: ['nature/earth-spike', { palette: shoot, glow: shoot.slice(3), height: 24, light: 0.6 }],
  torch: ['fire/fireball', { flip: true, light: G }, 0.5], vine: ['nature/vine-whip', { flip: true }], thorns: ['nature/thorns', { flip: true, count: 4, seed: 8, light: G }], thorns_b: ['nature/thorns', { flip: true, count: 4, seed: 9, light: G }],
};
const PX = run('PX'), FXMOD = run('FXMOD'), FW = 420, FH = 300, OX = 210, OY = 200;
const mine = i => PART === 'all' || PART === 'fx' + i % 3; let fi = -1;
for (const [name, [id, o, stop]] of Object.entries(FX)) { if (!mine(++fi)) continue;
  for (const k in o) if (o[k] === undefined) delete o[k];
  const fx = PX.createFx(FXMOD(id), { x: OX, y: OY, ...o }), cells = []; let b = [FW, FH, 0, 0];
  for (let n = 0; n < 90 && !fx.done(); n++) { const fr = [PX.createFrame(FW, FH), PX.createFrame(FW, FH)]; fx.draw(fr[0], 'back'); fx.draw(fr[1], 'front');
    const light = new Uint32Array(FW * FH); for (let i = 0; i < light.length; i++) { const p = fr[0].light[i], q = fr[1].light[i]; let v = 255 << 24; for (const s of [0, 8, 16]) v |= Math.max(0, Math.min(255, (p >> s & 255) + (q >> s & 255)) - 3) << s; light[i] = v >>> 0; }
    const c = [Uint32Array.from(fr[0].color), Uint32Array.from(fr[1].color), light]; cells.push(c);
    for (let i = 0; i < light.length; i++) if (c[0][i] >>> 24 || c[1][i] >>> 24 || light[i] & 0xffffff) { const x = i % FW, y = i / FW | 0; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
    fx.update(1 / 30); if (stop && fx.t >= stop) fx.stop(); }
  const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, n = cells.length, cols = Math.min(n, Math.floor(4096 / w)), rows = Math.ceil(n / cols), W = cols * w, H = rows * 3 * h, sheet = new Uint32Array(W * H);
  cells.forEach((c, i) => c.forEach((p, l) => { const X = i % cols * w, Y = (l * rows + (i / cols | 0)) * h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) sheet[(Y + y) * W + X + x] = p[(b[1] + y) * FW + b[0] + x]; }));
  png(`fx/${name}.png`, sheet, W, H); meta[name] = { w, h, n, cols, rows, ox: OX - b[0], oy: OY - b[1] };
}

// ---- Interface pieces ------------------------------------------------------------------------
if (base) {
const ui = (n, p) => png(`ui/${n}.png`, p.px, p.w, p.h);
ui('bar', run('dsBar()')); ui('gong_off', run('dsGong(false, false)')); ui('gong_on', run('dsGong(true, false)')); ui('gong_ready', run('dsGong(true, true)'));
for (const t of ['attack', 'far', 'defend', 'charge', 'big', 'stun']) for (const s of [false, true]) ui(`int_${t}${s ? '_sys' : ''}`, run(`dsIntent('${t}', ${s})`));
box.CAP = []; run('uiPic = p => window.CAP.push(p)'); run('gourd(0,0,true); gourd(0,0,false); gourd(0,0,true,false); dsKey(0,0,true); dsKey(0,0,false);'); ['drop_on', 'drop_off', 'drop_cost', 'key_on', 'key_off'].forEach((n, i) => ui(n, box.CAP[i]));
}
fs.writeFileSync(path.join(OUT, PART + '.json'), JSON.stringify(meta)); // scripts/art.gd reads every one of these
console.log(PART, Object.entries(meta).map(([k, v]) => `${k}:${v.n ? `${v.w}x${v.h}x${v.n}` : v.length}`).join(' '));
