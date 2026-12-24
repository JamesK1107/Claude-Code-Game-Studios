// PROTOTYPE - NOT FOR PRODUCTION
// Every picture: palette, figures, effects, places. Replace this file to give the game another look.
'use strict';

function castTimes(c) { const m = MOVES[c.id] || MOVES.tick, k = 1 / tune.fxSpeed; return { m, wind: m.wind * k, hit: m.hit * k, gap: 0.17 * k, end: (m.end + (c.beats.length - 1) * 0.17) * k }; }
function stageUpdate(dt) {
  stage.t += dt; if (stage.amb) stage.amb.update(dt);
  for (const p of stage.pops) p.t += dt; stage.pops = stage.pops.filter(p => p.t < 1.2);
  if (stage.freeze > 0) { stage.freeze -= dt; return; }
  stage.shakeT = Math.max(0, stage.shakeT - dt);
  const c = stage.casts[0];
  if (c) {
    const T = castTimes(c);
    if (!c.q) { c.q = []; if (T.m.fx) T.m.fx(c, (d, id, x, y, o = {}) => c.q.push({ d: d / tune.fxSpeed, id, x: Math.round(x), y: Math.round(y), o })); if (T.m.start) T.m.start(); }
    c.t += dt;
    c.q = c.q.filter(f => { if (c.t < f.d) return true; stage.fx.push({ fx: PX.createFx(FXMOD(f.id), { x: f.x, y: f.y, ...f.o }), stop: f.o.stopAt, clip: f.o.clip }); return false; });
    while (c.n < c.beats.length && c.t >= T.hit + c.n * T.gap) {
      const B = c.beats[c.n++]; B.ev.forEach(f => f()); let any = false;
      for (const g of B.tg) if (g.hurt) { any = true; seen(g.t).hurt = 0; }
      B.snap.forEach((s, i) => { stage.u[i].v = s; });
      if (any) { stage.freeze = tune.fxHitStop; if (T.m.shake) { stage.shakeT = 0.22; stage.shakeA = T.m.shake * tune.fxShake; } }
    }
    if (c.n >= c.beats.length && c.t >= T.end) stage.casts.shift();
  } else state.b.units.forEach((u, i) => { stage.u[i].v = viewOf(u); });
  for (const f of stage.fx) { f.fx.update(dt); if (f.stop && f.fx.t > f.stop) f.fx.stop(); }
  stage.fx = stage.fx.filter(f => !f.fx.done());
  state.b.units.forEach((u, i) => { const s = stage.u[i], [x, y] = slotPx(u.side, s.v.slot), k = Math.min(1, dt * 12);
    s.x += (x - s.x) * k; s.y += (y - s.y) * k; if (Math.abs(x - s.x) < 0.5) s.x = x; if (Math.abs(y - s.y) < 0.5) s.y = y;
    s.hurt += dt; s.gone = s.v.dead ? s.gone + dt : 0; s.ghost += (s.v.hp - s.ghost) * Math.min(1, dt * 3); });
}

// ---- Pixel look: 320 × 180 drawn 4×, one palette (art bible §4) --------------------------
const PX = PIXELFX.R('core/fx.js'), FXMOD = id => PIXELFX.R('fx/' + id + '.js');
const LW = 320, LH = 180, SW = 64, SH = 64, TAU = Math.PI * 2;
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const hex32 = h => { const [r, g, b] = hexRGB(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
const RAMP = { ink: ['#0D0B14', '#1A1622', '#2C2633', '#4A4150'], paper: ['#8F8064', '#C4B38C', '#EFE3C8', '#FFFAF0'], red: ['#4A1220', '#7D1F26', '#B8322A', '#E0603C'],
  gold: ['#6B3F16', '#A8702A', '#E3A82B', '#FFDC6A'], ind: ['#16213F', '#223763', '#2E4A7A', '#5A80B8'], grn: ['#10302B', '#1F5243', '#3F8A66', '#7CC48A'],
  wood: ['#2E1A14', '#4F2E1E', '#7A4E2D', '#A9774A'], skin: ['#8A4F3A', '#C48A62', '#E6BF92', '#FBE0B8'], sys: ['#08161F', '#12556B', '#2EE6FF', '#C8FAFF'] };
const PAL = Object.values(RAMP).flat(), PAL32 = PAL.map(hex32), RIM = PAL32[0];
// ---- Characters: drawn pixel by pixel on a 64 × 64 grid, feet on row 59 (art bible §5) ----
// A part is laid over the ones before it, lit from the upper left; where it overlaps, it cuts a dark contour.
const HAND = (() => {
  const N = 64, T = (b, ...l) => l.map(i => b + i), INK = 0, PAP = 4, RED = 8, GOLD = 12, IND = 16, GRN = 20, WOOD = 24, SKIN = 28, SYS = 32;
  const t = { skin: T(SKIN, 1, 2, 3), black: T(INK, 1, 2, 3), iron: [2, 3, 4], white: T(PAP, 1, 2, 3), shirt: [5, 7, 7], red: T(RED, 1, 2, 3), dred: T(RED, 0, 1, 2), gold: T(GOLD, 1, 2, 3), bronze: T(GOLD, 0, 1, 2), ind: T(IND, 1, 2, 3), dind: T(IND, 0, 1, 2), grn: T(GRN, 1, 2, 3), dgrn: T(GRN, 0, 1, 2), wood: T(WOOD, 1, 2, 3), dwood: T(WOOD, 0, 1, 2) };
  const LEG = { k: 0, K: 1, j: 2, i: 3, u: 4, v: 5, w: 6, W: 7, M: 8, m: 9, r: 10, R: 11, G: 12, g: 13, y: 14, Y: 15, N: 16, n: 17, b: 18, B: 19, F: 20, f: 21, e: 22, E: 23, P: 24, p: 25, o: 26, O: 27, D: 28, d: 29, s: 30, S: 31, c: 34, C: 35, x: 33 };
  let ix;
  const lev = (v, q) => q[v < -0.28 ? 0 : v < 0.42 ? 1 : 2];
  function lay(px, cut = true) { // px: Map(cell → palette index)
    if (cut) for (const k of px.keys()) for (const d of [-1, 1, -N, N]) { const q = k + d; if (!px.has(q) && ix[q] >= 0) ix[q] = ix[q] < 4 ? 0 : ix[q] >= 32 ? 33 : (ix[q] >> 2 << 2) === 4 ? 4 : 1; }
    for (const [k, v] of px) ix[k] = v;
  }
  const put = (m, x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) m.set(y * N + x, c); };
  function limb(pts, w, q, cut = true) { // a bent tube: [[x, y]…], widths at each point
    const m = new Map();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let best = 1e9, v = 0;
      for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const ex = x - ax - dx * u, ey = y - ay - dy * u, r = (w[i] + (w[i + 1] - w[i]) * u) / 2, d = Math.hypot(ex, ey) / r; if (d < best) { best = d; v = -(ex * 0.75 + ey * 0.65) / r; } }
      if (best <= 1) put(m, x, y, lev(v, q)); }
    lay(m, cut);
  }
  function poly(p, q, { cut = true, lo = 0.2, hi = 0.68, fn } = {}) { // lit on the left, dark on the right of every row
    const m = new Map(), clip = q.clip;
    for (let y = 0; y < N; y++) { const xs = []; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if (ay <= y && by > y || by <= y && ay > y) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); }
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) { const l = Math.round(xs[i]), r = Math.round(xs[i + 1]); for (let x = l; x <= r; x++) { if (clip && !(ix[y * N + x] >= 0)) continue; const u = (x - l) / Math.max(1, r - l), c = fn && fn(x, y, u); put(m, x, y, c >= 0 && c !== false && c !== undefined ? c : q[u < lo ? 2 : u > hi ? 0 : 1]); } } }
    lay(m, cut);
  }
  function ell(cx, cy, rx, ry, q, { cut = true, fn } = {}) { const m = new Map(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) { const c = fn && fn(x, y, a, b); put(m, x, y, c >= 0 && c !== undefined ? c : lev(-(a * 0.7 + b * 0.8), q)); } } lay(m, cut); }
  function art(x, y, rows, { cut = true, flip = false } = {}) { const m = new Map(); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') put(m, Math.round(x) + (flip ? -i : i), Math.round(y) + j, LEG[c]); })); lay(m, cut); }
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) ix[y * N + x] = LEG[c]; };
  const line = (a, b, c) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let i = 0; i <= n; i++) dot(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, c); };
  const add = (a, x, y) => [a[0] + x, a[1] + y], at = (a, g, l) => [a[0] + Math.cos(g) * l, a[1] + Math.sin(g) * l], rad = d => d * Math.PI / 180;
  function joint(a, b, l1, l2, s) { const d = Math.max(0.1, Math.min(l1 + l2 - 0.05, Math.hypot(b[0] - a[0], b[1] - a[1]))), g = Math.atan2(b[1] - a[1], b[0] - a[0]), k = Math.acos(Math.max(-1, Math.min(1, (d * d + l1 * l1 - l2 * l2) / (2 * d * l1)))); return at(a, g + s * k, l1); }

  // stances: hip, neck, near foot, far foot
  const ST = {
    idle: { h: [31, 44], n: [31, 30], a: [26, 58], b: [36, 58] }, idle2: { h: [31, 44], n: [31, 31], a: [26, 58], b: [36, 58] },
    wind: { h: [29, 45], n: [26, 31], a: [22, 58], b: [37, 58] }, hit: { h: [30, 47], n: [34, 34], a: [18, 58], b: [41, 58] },
    cast: { h: [31, 43], n: [31, 29], a: [25, 58], b: [37, 58] }, hurt: { h: [28, 46], n: [23, 33], a: [23, 58], b: [34, 58] },
    down: { h: [29, 50], n: [32, 37], a: [19, 58], b: [37, 58], kneel: true },
  };
  function arm(sh, hand, q, cuff, s = 1, w = 4) { const e = joint(sh, hand, 6.5, 6.5, s); limb([sh, e], [w + 0.6, w], q); limb([e, hand], [w, w - 0.6], cuff || q); ell(hand[0], hand[1], 2, 2, t.skin); }
  function leg(hip, foot, q, shin, shoe, kneel) { const k = kneel ? [hip[0] - 1, 57] : joint(hip, foot, 8.9, 8.9, -1); limb([hip, k], [5.6, 5], q); limb([k, add(foot, 0, -1)], [4.8, 4], shin || q); poly([[foot[0] - 2.6, 57], [foot[0] + 2, 57], [foot[0] + 4.4, 60], [foot[0] - 2.6, 60]], shoe); }
  function torso(P, q, top, bottom, o) { const { n, h } = P; poly([[n[0] - top, n[1]], [n[0] + top - 1, n[1]], [n[0] + top, n[1] + 3], [h[0] + bottom, h[1] + 1], [h[0] - bottom, h[1] + 1], [n[0] - top - 1, n[1] + 3]], q, o); }
  const head = (P, rows, dx = -4, dy = 0) => { limb([add(P.n, 0, 1), add(P.n, 0.5, -2)], [4, 4], t.skin); art(P.n[0] + dx + (P.hx || 0), P.n[1] - rows.length + dy + (P.hy || 0), rows); };
  const pose = (f, x) => { const p = { ...ST[f], ...x, f }; if (f !== 'down') for (const k of ['h', 'n', 'N', 'F']) p[k] = [p[k][0], p[k][1] - (f === 'hit' ? 2 : 3)]; return p; };

  // people: the parts of a portrait (p_ figures), and the near shoulder
  const sNx = n => n[0] - 5.5;
  const face = (q, slim, hi = 0.82) => { limb([[32, 38], [32, 50]], [11, 12], [q[0], q[0], q[1]]); poly(slim ? [[26, 13], [38, 13], [43, 19], [43, 30], [39, 38], [34, 43], [30, 43], [25, 38], [21, 30], [21, 19]] : [[25, 13], [39, 13], [43, 19], [44, 31], [41, 39], [36, 43], [28, 43], [23, 39], [20, 31], [21, 19]], q, { lo: 0.5, hi }); };
  const hair = p => poly(p, t.black, { lo: 0.25, hi: 0.7 });
  const eyes = (x, y, l, r, d = 11) => { art(x, y, l, { cut: false }); art(x + d, y, r, { cut: false }); };
  const nose = () => art(31, 29, ['.d', '.d', '.sd', '.sd', 'dpd'], { cut: false });
  // ---- The heroes' kit: shapes lit by their own roundness, four tones, seams in the material's own dark
  const R4 = { skin: [28, 29, 30, 31], gold: [12, 13, 14, 15], red: [8, 9, 10, 11], ind: [16, 17, 18, 19], grn: [20, 21, 22, 23], wood: [24, 25, 26, 27], iron: [0, 1, 2, 3], white: [4, 5, 6, 7], shirt: [4, 5, 6, 7], black: [0, 1, 2, 3] };
  function relief(m, q, { bias = 0, fn } = {}) { // m: the set of cells of one shape
    const D = new Map(), get = k => D.get(k) || 0; for (const k of m) D.set(k, 1); for (let r = 1; r < 4; r++) { const up = []; for (const k of m) if (get(k) === r && get(k - 1) >= r && get(k + 1) >= r && get(k - N) >= r && get(k + N) >= r) up.push(k); up.forEach(k => D.set(k, r + 1)); }
    let x0 = N, x1 = 0, y0 = N, y1 = 0; for (const k of m) { const x = k % N, y = k / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (const k of m) for (const d of [-1, 1, -N, N]) { const j = k + d; if (!m.has(j) && ix[j] >= 0) ix[j] = ix[j] >= 32 ? 33 : ix[j] >> 2 << 2; }
    for (const k of m) { const x = k % N, y = k / N | 0, c = fn && fn(x, y); if (c >= 0 && c !== undefined) { ix[k] = c; continue; }
      const v = ((get(k + 1) - get(k - 1)) * 0.5 + (get(k + N) - get(k - N)) * 0.6) * (1.2 - get(k) * 0.16) * 0.6 - ((x - x0) / (x1 - x0 + 1) + (y - y0) / (y1 - y0 + 1) - 1) * 0.45 + bias; ix[k] = q[v > 0.85 ? 3 : v > 0.16 ? 2 : v > -0.42 ? 1 : 0]; }
  }
  function form(p, q, o) { const m = new Set(); for (let y = 0; y < N; y++) { const xs = []; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if (ay <= y && by > y || by <= y && ay > y) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x <= Math.min(N - 1, Math.round(xs[i + 1])); x++) m.add(y * N + x); } relief(m, q, o); }
  const ring = (cx, cy, rx, ry) => Array.from({ length: 28 }, (_, i) => [cx + Math.cos(i / 14 * Math.PI) * rx, cy + Math.sin(i / 14 * Math.PI) * ry]);
  function tube(pts, w, q, bias = 0.1) { const m = new Set(); for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay, r1 = Math.max(w[i], w[i + 1]) / 2 + 1; for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r1)); y <= Math.min(N - 1, Math.max(ay, by) + r1); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r1)); x <= Math.min(N - 1, Math.max(ax, bx) + r1); x++) { const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - dx * u, y - ay - dy * u) <= (w[i] + (w[i + 1] - w[i]) * u) / 2) m.add(y * N + x); } } relief(m, q, { bias }); }
  const mitt = p => art(p[0] - 2, p[1] - 2, ['.sS.', 'sSSs', 'dssS', '.dd.']);
  const bandAt = (a, b, u, q, w) => { const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], g = Math.atan2(b[1] - a[1], b[0] - a[0]); tube([at(p, g, -0.3), at(p, g, 0.3)], [w, w], q, 0.3); };
  function armOf(sh, hand, q, s, w, cuff) { const e = joint(sh, hand, 6.8, 6.8, s); tube([sh, e, hand], [w + 0.4, w, w - 1], q, 0.35); bandAt(sh, e, 0.62, cuff === 'i' ? R4.iron : R4.gold, w + 0.6); if (cuff === 'i') tube([[e[0] * 0.7 + hand[0] * 0.3, e[1] * 0.7 + hand[1] * 0.3], [e[0] * 0.2 + hand[0] * 0.8, e[1] * 0.2 + hand[1] * 0.8]], [w + 0.4, w], R4.iron, 0.2); else if (cuff === 'g') bandAt(e, hand, 0.62, R4.gold, w); else if (cuff === 't') for (const u of [0.35, 0.6]) { const p = [e[0] + (hand[0] - e[0]) * u, e[1] + (hand[1] - e[1]) * u]; dot(p[0], p[1], 'b'); dot(p[0] + 1, p[1], 'b'); } mitt(hand); }
  const inkArm = s => art(s[0] - 2, s[1] - 1, ['b.b', '.b.', 'b.b'], { cut: false }); // a tattooed shoulder
  function legOf(hip, foot, kneel, shin) { const k = kneel ? [hip[0] - 1, 57] : joint(hip, foot, 8.9, 8.9, -1), an = add(foot, 0, -2); tube([hip, k], [7, 5.4], R4.skin, 0.25); tube([k, [(k[0] * 0.6 + an[0] * 0.4) - 0.5, k[1] * 0.6 + an[1] * 0.4], an], [5, 5, 3.2], R4.skin, 0.25); if (shin) tube([add(k, 0, 1), add(foot, 0, -3)], [5.6, 4.6], R4.iron, 0.2); art(foot[0] - 3, 57, ['.dsSs...', 'dssSSSs.', 'ddddssSs']); bandAt(k, [foot[0], foot[1] - 1], 0.86, R4.gold, 3); }
  function trouser(hip, foot, kneel) { const k = kneel ? [hip[0] - 1, 57] : joint(hip, foot, 8.9, 8.9, -1); tube([hip, k, add(foot, 0, -1)], [6.4, 5.6, 5], R4.black, 0.75); art(foot[0] - 3, 57, ['.PppP...', 'PpooopP.', 'PPPPPPPP']); }
  function body(P, q, top, low, bias = 0.25) { const { n, h } = P; form([[n[0] - 3, n[1] - 1], [n[0] + 3, n[1] - 1], [n[0] + top - 1, n[1] + 1], [n[0] + top, n[1] + 5], [h[0] + low, h[1] + 1], [h[0] - low, h[1] + 1], [n[0] - top, n[1] + 5], [n[0] - top + 1, n[1] + 1]], q, { bias }); }
  const pad = (s, r, q = R4.gold) => { form(ring(s[0], s[1] - 0.5, r, r * 0.85), q, { bias: 0.1 }); dot(s[0], s[1] - 1, 'W'); };
  function plume(p, deg, l, q) { const a = rad(deg), v = a + Math.PI / 2, b = u => at(p, a, l * u); form([at(b(0), v, -0.8), at(b(0.45), v, -2.1), at(b(0.85), v, -1.7), b(1.08), at(b(0.85), v, 1.5), at(b(0.45), v, 1.9), at(b(0), v, 0.8)], q, { bias: 0.25 }); const m = q === R4.white ? ['v', 'r'] : q === R4.red ? ['M', 'y'] : ['P', 'W']; line(b(0.1), b(0.75), m[0]); const e = b(0.95); dot(e[0], e[1], m[1]); dot(e[0], e[1] + 1, m[1]); }
  function face13(P, who, f, dx, dy = 0) { // a head of twelve by thirteen, turned three quarters to the right
    const pain = f === 'hurt', X = Math.round(P.n[0] + dx + (P.hx || 0)), Y = Math.round(P.n[1] - 13 + dy + (P.hy || 0)); tube([add(P.n, 0, 2), add(P.n, 0.5, -2)], [5, 5], R4.skin, -0.2);
    const top = { stern: ['...KKKKKK...', '.KKjjjjjKK..', 'KKjjjjjjjKK.', 'KjjjKjjjjjK.', 'KKKKKKKKKKK.'], bold: ['...KKKKKK...', '.KKjjijjKK..', 'KKjjijjjjKK.', 'KKjjjjjjjjK.', 'KKKKKKKKKKK.'], old: ['...KKKKKK...', '.KKjjjjjKK..', 'KKjjjjjjjKK.', 'KKKKKKKKKKK.', 'KKKdddddddd.'], kind: ['...KKKKKK...', '.KKjjijjKK..', 'KKjjijjjjKK.', 'KjjjjjjjjjK.', 'KKKKKKKKKKK.'], tired: ['..K.KK.KK...', '.KjKjjKjjK..', 'KjjijjjijjK.', 'KKjjjjjjjjK.', 'KKjKKjjKjKK.'] }[who];
    const mid = pain ? ['KKKdsSSSSSSs', 'KddsKKsSsKKs', 'KdsdsKKSKKSs', 'KdsdKKsSsKKs', '.KddsSSdSSSs', '..ddsKKKKSs.', '..KddKMMKs..', '....dddss...'] : { stern: ['KKKdsSSSSSSs', 'KKdKKKKsKKKs', 'KdsdWWKSWWKs', 'KdsdsddSdsSs', '.KddsSSsdSSs', '..djKKKKKKj.', '..KdsddsSs..', '....djKds...'], bold: ['KKKdsSSSSSSs', 'KKdsSKKSKKSs', 'KdsdsWKSWKSs', 'KdsdsSSSSSSs', '.KddsSSSdSSs', '..ddsSKKKKs.', '..KddsSSSs..', '....dddss...'], old: ['KKddddddddd.', 'KKddKKKdKKKd', 'KdsddWKddWKd', 'KdsdsSSsdSSs', '.KddsSSsdSSs', '..duvvvvvvs.', '..KdsvrrvS..', '....duvwv...'], kind: ['KKKdsSSSSSSs', 'KKdsKKKSsKKs', 'KdsdsWKSSWKs', 'KdsdsSSSSSSs', '.KddsSSSdSSs', '..ddsKSSSKs.', '..KddsKKKs..', '....dddss...'], tired: ['KKKdsSSSSSSs', 'KKdsSKKsSKKs', 'KdsdsKKSsKKs', 'KdsdsddSsddS', '.KddsSSSdSSs', '..ddsSKKKSs.', '..KddsSSSs..', '....dddss...'] }[who];
    art(X, Y, [...top, ...mid]); return [X, Y];
  }

  const FIGURE = {
    // ---- People who talk (Phong Châu): idle, idle2, talk ----
    hung(f) { // Vua Hùng: straight and still, both hands on a bronze sword, crown of Lạc feathers
      const b = f === 'idle2' ? 1 : 0, n = [32, 26 + b], h = [32, 42], S = [35, 40 + b];
      poly([[25, 27 + b], [39, 27 + b], [46, 57], [18, 57]], t.dred, { lo: 0.16, hi: 0.8 }); // mantle
      ell(27, 58, 3.6, 2, t.dwood); ell(37, 58, 3.6, 2, t.dwood);
      poly([[27, 40], [38, 40], [42, 57], [22, 57]], t.red, { fn: (x, y) => (y >= 55 ? 14 : y >= 54 ? 13 : (x - 32) % 5 === 0 && y > 45 ? 9 : undefined) });
      poly([[30, 42], [35, 42], [36, 54], [29, 54]], t.gold, { fn: (x, y) => ((x + y) % 4 === 0 ? 13 : undefined) });
      poly([[25, 27 + b], [38, 27 + b], [39, 41], [26, 41]], t.red);
      ell(32, 34 + b, 4.4, 4.4, t.bronze, { fn: (x, y, u, v) => { const r = Math.hypot(u, v); return r > 0.8 ? 14 : r < 0.3 ? 15 : undefined; } });
      limb([[24, 28 + b], [32, 31 + b], [40, 28 + b]], [3, 3, 3], t.gold);
      poly([[26, 40], [38, 40], [38, 43], [26, 43]], t.gold, { cut: false });
      for (const [a, l, q] of [[-152, 10, t.white], [-28, 10, t.white], [-132, 11, t.dwood], [-48, 11, t.dwood], [-112, 13, t.white], [-68, 13, t.white], [-90, 14, t.dwood]]) { const p = [32, 17 + b], e = at(p, rad(a), l); limb([p, e], [2.2, 3], q); dot(e[0], e[1], q === t.white ? 'r' : 'y'); }
      head({ n }, ['yYYyYYyYyg', 'gyyYWYyygG', 'KKKdsSSSs.', 'KKdjjsjjS.', 'KKdsKSKSs.', '.KddsSSss.', '..iuuuui..', '..iuvuvi..', '...iuui...'], -5);
      poly([[29, 25 + b], [37, 25 + b], [35, 31 + b], [33, 34 + b], [31, 31 + b]], [3, 4, 5], { cut: false });
      if (f === 'talk') { limb([[S[0] - 6, S[1]], [S[0] - 6, 57]], [2.6, 2], t.bronze); limb([[S[0] - 10, S[1]], [S[0] - 2, S[1]]], [2, 2], t.gold); arm([26, 30], [29, 38], t.red, t.gold, 1, 5); arm([39, 30], [48, 35], t.red, t.gold, 1, 5); }
      else { limb([[33, 40 + b], [33, 57]], [2.8, 2], t.bronze); limb([[29, 40 + b], [37, 40 + b]], [2, 2], t.gold); arm([39, 30 + b], [35, 38 + b], t.red, t.gold, 1, 5); arm([26, 30 + b], [31, 38 + b], t.red, t.gold, -1, 5); }
    },
    su(f) { // Lạc hầu Sứ: slight stoop, white head cloth, letter tube on the back
      const b = f === 'idle2' ? 1 : 0, P = { h: [30, 41], n: [32, 29 + b], a: [26, 58], b: [36, 58] }, { n, h } = P;
      limb([[21, 44 + b], [33, 24 + b]], [4.6, 4.6], t.gold); limb([[21, 44 + b], [22, 42 + b]], [5, 5], t.red); limb([[32, 26 + b], [33, 24 + b]], [5, 5], t.red);
      const F = f === 'talk' ? [46, 34] : [38, 39 + b]; arm(add(n, 4, 3), F, t.ind, t.ind, 1, 4);
      leg(add(h, 2, 0), P.b, t.skin, t.white, t.dwood); leg(add(h, -2, 0), P.a, t.skin, t.white, t.dwood);
      poly([[h[0] - 5, h[1] - 2], [h[0] + 5, h[1] - 2], [h[0] + 7, 50], [h[0] - 7, 50]], t.ind, { fn: (x, y) => (y >= 49 ? 6 : undefined) });
      torso(P, t.ind, 6, 5); limb([add(n, 3, 1), add(n, -1, 5), add(h, -2, -3)], [2, 2, 2], t.white); limb([[h[0] - 5, h[1] - 1], [h[0] + 5, h[1] - 1]], [3.4, 3.4], t.wood); limb([add(h, -3, 0), add(h, -4, 8)], [2.2, 2.4], t.wood);
      head(P, ['..vwWWw...', '.vwWWWWwv.', 'vwWwwWWWwv', 'vvwwWWwwvv', 'KKddsSSSs.', 'KKdKssKSS.', 'KKdsKSKSs.', '.KdjjSjjs.', '..dssSss..', '...djjs...'], -4); limb([add(n, -4, -7), add(n, -8, -3 + b)], [2.4, 1.6], t.white);
      arm(add(n, -5, 3), f === 'talk' ? [29, 40] : [35, 40 + b], t.ind, t.ind, f === 'talk' ? 1 : -1, 4.4);
    },
    duc(f) { // Quan lang Dực: handsome, everything a little off centre, hand on the hilt
      const b = f === 'idle2' ? 1 : 0, P = { h: [31, 41], n: [33, 27 + b], a: [25, 58], b: [38, 58] }, { n, h } = P;
      poly([[24, 28 + b], [36, 28 + b], [32, 44], [25, 54], [22, 49], [18, 56], [15, 47], [20, 38]], t.dred, { lo: 0.3, hi: 0.7 }); // cape over one shoulder, torn into points
      limb([[41, 38], [24, 48], [15, 51]], [2.6, 3, 1.6], t.black); // sheath behind
      const F = f === 'talk' ? [47, 32] : [40, 39 + b]; arm(add(n, 5, 3), F, t.dind, t.gold, 1, 4);
      leg(add(h, 3, 0), P.b, t.black, t.black, t.dwood); leg(add(h, -2, 0), P.a, t.black, t.black, t.dwood);
      poly([[h[0] - 5, h[1] - 2], [h[0] + 5, h[1] - 2], [h[0] + 10, 53], [h[0] + 1, 49], [h[0] - 7, 52]], t.dind, { fn: (x, y, u) => (x - h[0] === 2 ? 14 : undefined) });
      torso(P, t.dind, 7, 5); limb([add(n, -5, 2), add(n, 0, 6), add(n, 5, 2)], [2, 3.4, 2], t.gold); limb([[h[0] - 5, h[1] - 1], [h[0] + 5, h[1] - 1]], [3.4, 3.4], t.red); art(h[0], h[1] - 2, ['yY', 'gy'], { cut: false });
      limb([[37, 38 + b], [44, 35 + b]], [2.2, 2.6], t.gold);
      head(P, ['..KKjjKK..', '.KKjjjjjK.', 'KKjjjjjjKK', 'gyYyyyyyyg', 'KKKrKSKKSK', 'KKKdsSSSs.', 'KKdKKsKKS.', 'KKdsKSKSs.', 'KKddsSSss.', '.K.dsKKm..', 'K...dss...'], -5);
      limb([add(n, -3, -9), add(n, -8, -17), add(n, -15, -16)], [2, 3, 1.6], t.red); limb([add(n, -3, -8), add(n, -11, -11), add(n, -15, -7)], [2, 2.8, 1.4], t.dwood);
      ell(sNx(n), n[1] + 3, 4, 3.2, t.dred);
      arm(add(n, -6, 4), [37, 39 + b], t.dind, t.dind, 1, 4.6);
    },
    mo(f) { // Bà Mo Bạch: a wound white head cloth with two knots, long hair, sleeves that end like tails
      const b = f === 'idle2' ? 1 : 0, n = [32, 28 + b];
      limb([[44, 20 + b], [44, 58]], [2, 2], t.dwood); for (const a of [-178, -156, -134, -112, -90, -68, -46, -24, -2]) { const e = at([44, 20 + b], rad(a), 10); limb([[44, 20 + b], e], [1.4, 2.8], t.white); dot(e[0], e[1], 'r'); } ell(44, 20 + b, 2, 2, t.red);
      poly([[27, 29 + b], [37, 29 + b], [40, 42], [45, 58], [18, 58], [24, 42]], t.white, { lo: 0.34, hi: 0.74, fn: (x, y) => (y >= 57 ? 10 : y > 44 && (x * 3 + (y >> 2)) % 13 === 0 ? 5 : undefined) });
      limb([[27, 41], [38, 41]], [3, 3], t.red); limb([[34, 42], [36, 52]], [2, 2.6], t.red);
      for (let i = -4; i <= 4; i++) dot(32 + i, 32 + b + Math.round(3 - i * i / 6), i & 1 ? 'y' : 'P');
      for (const [x, a, l] of [[-2, -118, 9], [0, -100, 11], [2, -84, 9]]) { const p = [32 + x, 17 + b], e = at(p, rad(a), l); tube([p, at(p, rad(a), l * 0.6), e], [1, 2, 1], R4.white, 0.3); }
      tube([[27, 22 + b], [25, 31 + b], [26, 39 + b]], [4, 4, 2.4], R4.black, 0.2); tube([[38, 22 + b], [39, 30 + b], [38, 37 + b]], [3, 3, 2], R4.black);
      head({ n }, ['..KKKKKK..', '.KKjjjjKK.', 'vWWWwWWWwv', 'vwWWWWwWWv', 'rmrrRRrrmr', 'KKdsSSSsKK', 'KdsKKSKKsK', 'KdsSSSSSsK', '.dssSSSss.', '.Kdssrrs..', '...dsss...'], -5); art(25, 18 + b, ['vW.', 'WWv', '.vW']); art(37, 18 + b, ['.Wv', 'WWv', 'Wv.']);
      const tail = p => { limb(p, [5, 6.4, 5.4, 2], t.white); const e = p[3]; ell(e[0], e[1], 1.6, 1.6, t.red); };
      if (f === 'talk') { tail([[38, 31], [44, 34], [49, 39], [51, 47]]); ell(48, 34, 1.8, 1.8, t.skin); tail([[27, 32], [24, 39], [23, 46], [19, 52]]); }
      else { tail([[37, 32 + b], [41, 37 + b], [42, 43 + b], [47, 50 + b]]); ell(44, 37 + b, 1.8, 1.8, t.skin); tail([[27, 32 + b], [25, 38 + b], [31, 41 + b], [27, 50 + b]]); }
    },
    // ---- Portraits for the dialogue box: the face carries the expression ----
    p_hung(f) {
      poly([[22, 46], [42, 46], [58, 54], [61, 64], [3, 64], [6, 54]], t.red, { fn: (x, y) => ((x * 2 + y) % 11 === 0 ? 9 : undefined) });
      for (const [a, l, q] of [[-158, 22, t.white], [-22, 22, t.white], [-141, 25, t.dwood], [-39, 25, t.dwood], [-124, 27, t.white], [-56, 27, t.white], [-107, 28, t.dwood], [-73, 28, t.dwood], [-90, 29, t.white]]) { const p = [32, 21], e = at(p, rad(a), l * 0.64); limb([p, e], [2.4, 5], q); const c = at(p, rad(a), l * 0.64); line(p, c, q === t.white ? 'v' : 'P'); line(at(p, rad(a), l * 0.64 - 1), at(p, rad(a), l * 0.64 + 1), q === t.white ? 'r' : 'y'); }
      face(t.skin); hair([[19, 18], [23, 18], [22, 34], [19, 36]]); hair([[41, 18], [45, 18], [45, 36], [42, 34]]);
      poly([[19, 14], [45, 14], [46, 20], [18, 20]], t.gold, { fn: (x, y) => (y === 19 || y === 14 ? 13 : (x - 32) % 6 === 0 ? 12 : undefined) }); ell(32, 16.5, 3.6, 3.6, t.bronze, { fn: (x, y, u, v) => { const r = Math.hypot(u, v); return r < 0.35 ? 15 : r > 0.75 ? 14 : undefined; } });
      art(24, 23, ['.iuuui....iuuui.', 'iu...u....u...ui'], { cut: false }); eyes(24, 26, ['KKKKK', 'dwKKd', '.dssd'], ['KKKKK', 'wKKwd', 'dssd.']);
      nose(); poly([[22, 34], [27, 33], [32, 35], [38, 33], [42, 34], [41, 44], [36, 54], [33, 59], [30, 54], [24, 44]], [3, 4, 5], { lo: 0.3, hi: 0.72, fn: (x, y) => ((x * 3 + (y >> 2)) % 7 === 0 && y > 38 ? 3 : undefined) });
      art(27, 36, f === 'talk' ? ['.KKKKKKK.', '.KMMMMMK.', '..KKKKK..'] : ['.kKKKKKk.', '...mmm...'], { cut: false });
      for (const x of [19, 45]) ell(x, 37, 2, 2.6, t.gold);
      limb([[8, 57], [20, 52], [26, 55]], [3.6, 3.6, 3], t.gold); limb([[56, 57], [44, 52], [39, 55]], [3.6, 3.6, 3], t.gold);
    },
    p_su(f) {
      limb([[10, 60], [21, 36]], [7, 7], t.gold); limb([[19, 40], [21, 36]], [8, 8], t.red);
      poly([[24, 46], [41, 46], [53, 53], [57, 64], [8, 64], [12, 53]], t.ind, { fn: (x, y) => ((x + y * 2) % 9 === 0 ? 16 : undefined) });
      limb([[42, 46], [34, 56], [27, 64]], [4, 4, 4], t.white); limb([[23, 46], [31, 55]], [4, 4], t.white);
      face([28, 29, 30], false, 0.9); hair([[20, 22], [23, 22], [22, 34], [20, 33]]);
      poly([[21, 11], [30, 8], [39, 9], [45, 14], [46, 21], [19, 22], [18, 16]], t.white, { fn: (x, y) => (Math.abs((y - 15) - (x - 32) * 0.3) < 0.6 || Math.abs((y - 19) + (x - 32) * 0.22) < 0.6 ? 5 : undefined) });
      limb([[19, 19], [13, 25], [11, 33]], [4.6, 4, 2.4], t.white);
      art(24, 23, ['...KKK...KKK....', '.KKK.......KKK..', 'K.............K.'], { cut: false }); eyes(24, 26, ['.KKK.', 'KWWKK', 'KWWKK', '.ddd.'], ['.KKK.', 'KWKKK', 'KWKKK', '.ddd.']);
      nose(); art(25, 36, ['..KKKK.KKKK.', '.KK..KKK..KK', 'K..........K'], { cut: false }); art(28, 39, f === 'talk' ? ['.KKKKK.', 'KMMMMMK', '.KmmmK.', '..KKK..'] : ['.dKKKKd', 'd......'], { cut: false });
      art(22, 32, ['d', '.d'], { cut: false }); art(41, 32, ['.p', 'p'], { cut: false }); dot(31, 43, 'j'); dot(33, 43, 'j'); dot(32, 44, 'j');
    },
    p_duc(f) {
      poly([[8, 50], [28, 44], [34, 64], [2, 64]], t.dred, { fn: (x, y) => ((x + y) % 8 === 0 ? 8 : undefined) });
      poly([[25, 45], [41, 45], [56, 52], [60, 64], [22, 64]], t.dind, { fn: (x, y) => ((x * 2 - y + 60) % 12 === 0 ? 16 : undefined) });
      hair([[17, 18], [24, 14], [22, 34], [20, 50], [15, 56], [17, 38]]); // hair falls down one side only
      face(t.skin, true); poly([[26, 45], [33, 53], [40, 45], [38, 44], [28, 44]], t.skin); limb([[21, 46], [26, 56], [33, 59], [41, 55], [46, 46]], [2.4, 5, 6.4, 5, 2.4], t.bronze); for (const [x, y] of [[25, 54], [29, 57], [33, 58], [37, 57], [41, 54]]) art(x - 1, y - 1, ['.Y.', 'Y.Y', '.Y.'], { cut: false });
      hair([[18, 24], [17, 15], [24, 9], [34, 8], [43, 11], [46, 20], [44, 28], [42, 19], [36, 17], [30, 20], [25, 17], [21, 23], [21, 30]]);
      limb([[21, 15], [13, 6], [3, 9]], [3, 6, 2], t.red); line([20, 14], [13, 6], 'M'); line([13, 6], [5, 9], 'M'); limb([[20, 17], [8, 15], [3, 24]], [3, 5.4, 2], t.dwood); line([18, 17], [8, 15], 'O'); poly([[19, 14], [45, 13], [46, 18], [19, 19]], t.gold, { fn: (x, y) => ((x + (y & 1)) % 5 === 0 ? 12 : undefined) }); poly([[36, 11], [43, 12], [40, 21]], t.red);
      art(24, 24, ['KK.........KKK', '.KKKK...KKKK..', '....K...K.....'], { cut: false }); eyes(24, 27, ['KKKKK', '.WKwK', '..dd.'], ['KKKKK', 'KWKw.', '.dd..']);
      nose(); art(28, 38, f === 'talk' ? ['KKKKKKK.', '.KWWWMK.', '..KKKK..'] : ['......K.', 'dKKKKK..', '..dss...'], { cut: false });
      ell(20, 37, 1.6, 2.4, t.gold);
    },
    p_mo(f) {
      poly([[22, 44], [42, 44], [57, 53], [61, 64], [3, 64], [7, 53]], t.white, { fn: (x, y) => ((x * 3 + y) % 17 === 0 ? 5 : undefined) });
      for (const [x, y, a, l] of [[45, 17, -62, 17], [46, 19, -38, 15]]) { const p = [x, y], g = rad(a), v = g + Math.PI / 2, q = (d, w) => at(at(p, g, d), v, w); form([q(0, -0.8), q(l * 0.5, -2.8), q(l * 0.85, -2), q(l, 0), q(l * 0.8, 1.8), q(l * 0.4, 2.2), q(0, 0.8)], R4.white, { bias: 0.15 }); line(p, q(l * 0.8, 0), 'v'); } // two heron plumes over one ear
      hair([[21, 10], [43, 10], [48, 20], [50, 40], [47, 56], [39, 58], [25, 58], [17, 56], [14, 40], [16, 20]]); for (const x of [18, 46]) line([x, 24], [x - 1, 52], 'i');
      face([29, 30, 31], true); hair([[20, 26], [20, 16], [32, 14], [44, 16], [44, 26], [40, 21], [32, 18], [24, 21]]);
      form([[17, 18], [18, 10], [24, 6], [40, 6], [46, 10], [47, 18], [40, 15], [32, 14], [24, 15]], R4.white, { bias: 0.2, fn: (x, y) => ((x * 2 + y * 3 + 90) % 14 === 0 ? 5 : undefined) }); form([[17, 19], [24, 16], [32, 15], [40, 16], [47, 19], [47, 21], [40, 18], [32, 17], [24, 18], [17, 21]], R4.red, { bias: 0.25 });
      for (const s of [-1, 1]) { const x = 32 + s * 15; form([[x - 1, 10], [x + s * 4, 5], [x + s * 5, 12], [x + 1, 14]], R4.white, { bias: s < 0 ? 0.35 : -0.05 }); form(ring(x, 12, 2, 2), R4.red, { bias: 0.2 }); } // the two knots
      form(ring(32, 16, 2.2, 2.6), R4.gold, { bias: 0.2 }); for (const x of [20, 44]) { ell(x, 36, 1.6, 2, t.gold); ell(x, 40, 1.2, 1.6, t.gold); }
      art(24, 24, ['..iii....iii..', 'ii..........ii'], { cut: false }); eyes(23, 27, f === 'talk' ? ['.KKKK.', 'KyKYyK', '.KKKK.'] : ['.KKKK.', 'KyyKyK', '..KKK.'], f === 'talk' ? ['.KKKK.', 'KYyKyK', '.KKKK.'] : ['.KKKK.', 'KyKyyK', '.KKK..'], 12);
      nose(); art(28, 38, f === 'talk' ? ['.mrrrrm.', 'mMMWMMMm', '.mrRRrm.'] : ['m......m', '.mrrrrm.', '..rRRr..'], { cut: false });
      for (let i = -5; i <= 5; i++) { const x = 32 + i * 3, y = 58 - i * i * 0.3; if (i & 1) ell(x, y, 1.8, 1.8, t.gold); else poly([[x - 1.5, y - 1], [x + 1.5, y - 1], [x, y + 4]], [5, 6, 7]); }
    },
    // ---- Heroes: Văn Lang dress — feathers, bronze, tattooed arms, bare feet with ankle rings ----
    sontinh(f) { // the mountain god: broad and still, upright plumes on a head band, tattooed chest, long red loincloth, a drum face for a shield
      const P = pose(f, { idle: { N: [20, 40], F: [43, 43], g: -90, n: [32, 33], h: [31, 46] }, idle2: { N: [20, 41], F: [43, 44], g: -90, n: [32, 34], h: [31, 46] }, wind: { N: [15, 34], F: [36, 40], g: -118 }, hit: { N: [43, 40], F: [30, 45], g: -14 }, cast: { N: [21, 19], F: [42, 34], g: -90 }, hurt: { N: [13, 40], F: [33, 41], g: -112, hx: -1 }, down: { N: [20, 44], F: [42, 50], g: -90, hx: 1, hy: 1 },
        // the drawings between: top and end are the staff's two lengths from the hand, tail the cloak
        raise: { h: [30, 45], n: [28, 31], a: [23, 58], b: [36, 58], N: [17, 36], F: [39, 40], g: -105, top: 20 },
        swing1: { h: [30, 45], n: [29, 31], a: [20, 58], b: [38, 58], N: [27, 21], F: [35, 41], g: -76, top: 14, tail: [[22, 32], [36, 32], [37, 51], [12, 56], [16, 43]] },
        swing2: { h: [30, 46], n: [32, 32], a: [18, 58], b: [40, 58], N: [40, 29], F: [32, 43], g: -42, top: 16, tail: [[25, 33], [39, 33], [34, 50], [8, 55], [12, 45]] },
        follow: { h: [31, 48], n: [35, 36], a: [17, 58], b: [42, 58], N: [44, 46], F: [29, 46], g: 20, top: 14, tail: [[28, 36], [41, 36], [34, 51], [10, 58], [13, 50]] },
        recover: { h: [31, 45], n: [32, 32], a: [22, 58], b: [39, 58], N: [33, 41], F: [37, 43], g: -52, top: 17 },
        lift: { h: [31, 44], n: [31, 30], a: [24, 58], b: [37, 58], N: [20, 29], F: [42, 37], g: -90, top: 15, end: -21 } }[f]);
      if (f === 'idle' || f === 'idle2' || f === 'cast') { P.a = [24, 58]; P.b = [38, 58]; }
      const { n, h } = P, sN = add(n, -7, 4), sF = add(n, 6, 4), sway = f === 'idle2' ? 1 : 0;
      const end = P.tail ? [P.tail[3][0] + 4, P.tail[3][1]] : f === 'hit' ? [9, 55] : f === 'down' ? [16, 58] : [h[0] - 13 - sway, 56 - sway], mid = [(h[0] + end[0]) / 2 - 1, (h[1] + end[1]) / 2 - 2]; // the loincloth's long end flies behind him, as on the drums
      { const g = Math.atan2(end[1] - h[1], end[0] - h[0]), v = g + Math.PI / 2, e = at(end, g, 1), hem = at(end, g, -4); form([add(h, -1, -2), at(mid, v, -3), at(e, v, -5), at(e, g, -3), at(e, v, 4), at(mid, v, 3), add(h, -3, 3)], R4.red, { bias: 0, fn: (x, y) => { const d = (x - hem[0]) * Math.cos(g) + (y - hem[1]) * Math.sin(g); return d > -0.5 && d < 0.6 ? 14 : undefined; } }); }
      const staff = () => { const a = rad(P.g), top = at(P.N, a, P.top || (f === 'cast' ? 12 : f === 'hit' ? 16 : f === 'wind' ? 22 : 18)), end = at(P.N, a, P.end || (f === 'cast' ? -23 : -Math.min(19, P.g === -90 ? 59 - P.N[1] : 15))); tube([end, top], [2.4, 3], R4.wood); tube([at(top, a, -4), at(top, a, -2.6)], [4, 4], R4.gold); form(ring(top[0], top[1], 3.4, 3.4), R4.wood, { bias: 0.2 }); dot(top[0] - 1, top[1] - 1, 'O'); };
      const shield = c => { form(ring(c[0], c[1], 9, 9), R4.gold, { bias: -0.5, fn: (x, y) => { const a = x - c[0], b = y - c[1], r = Math.hypot(a, b) / 9, lit = a + b < 1; return r > 0.86 ? (lit ? 15 : 13) : r > 0.72 ? 12 : r > 0.52 ? ((Math.round(Math.atan2(b, a) * 3.2) & 1) ? 13 : lit ? 14 : 13) : r > 0.44 ? 12 : r < 0.16 ? 15 : (Math.cos(Math.atan2(b, a) * 8) > 0.1 && r < 0.4) ? (lit ? 15 : 14) : 13; } }); };
      armOf(sF, P.F, R4.skin, 1, 4.4, 'g');
      legOf(add(h, 4, 0), P.b); legOf(add(h, -4, 0), P.a, P.kneel);
      const sk = Math.min(h[1] + 6, 56); form([[h[0] - 7, h[1] - 2], [h[0] + 7, h[1] - 2], [h[0] + 9, sk], [h[0] - 9, sk]], R4.ind, { bias: 0.1, fn: (x, y) => (y >= sk - 1 ? (x + 60 & 1 ? 14 : 12) : undefined) });
      form([[h[0] - 3, h[1]], [h[0] + 3, h[1]], [h[0] + 4, Math.min(sk + 7, 57)], [h[0] - 3, Math.min(sk + 7, 57)]], R4.red, { bias: 0.2, fn: (x, y) => (y >= Math.min(sk + 7, 57) - 1 ? 14 : undefined) }); art(h[0] - 2, h[1] + 4, ['..y..', '.y.y.', 'y.Y.y', '.y.y.', '..y..'], { cut: false });
      body(P, R4.skin, 8, 6); art(n[0] - 5, n[1] + 3, ['d.........d', '.dd.....dd.', '...ddddd...'], { cut: false });
      form([[h[0] - 7, h[1] - 3], [h[0] + 7, h[1] - 3], [h[0] + 7, h[1] + 1], [h[0] - 7, h[1] + 1]], R4.gold, { bias: -0.1, fn: (x, y) => ((x + 60 - Math.round(h[0])) % 3 === 0 && y === Math.round(h[1]) - 1 ? 12 : undefined) });
      const cx = Math.round((n[0] * 1.6 + h[0]) / 2.6), cy = Math.round((n[1] * 1.6 + h[1]) / 2.6); line([cx - 5, cy - 4], [n[0] - 6, n[1] + 1], 'G'); line([cx + 5, cy - 4], [n[0] + 6, n[1] + 1], 'G');
      art(cx - 4, cy - 4, ['YyyyyyyyG', 'yKGKGKGKg', 'yGgyygyGg', 'yKgYWYgKg', 'yGgyYyGGg', 'yKGKGKGKg', 'GgggggggG'], {}); // the square bronze plate, rows of dots round a star
      for (const s of [-1, 1]) { const x = n[0] + s * 6, y = n[1] + 4; for (const [i, j] of [[0, 0], [1, 0], [0, 3], [1, 3]]) dot(x + i - (s > 0 ? 1 : 0), y + j, 'b'); } // water-dragon tattoos
      const H = face13(P, 'stern', f, -6); // the plumes of the men on the bronze drums: narrow, straight up from a band
      for (const [x, a, l, c] of [[2, -118, 8, R4.wood], [4, -104, 10, R4.white], [6, -91, 11, R4.white], [8, -78, 10, R4.white], [10, -64, 7, R4.wood]]) { const p = [H[0] + x, H[1] + 3], g = rad(a - sway * 2), e = at(p, g, l); tube([p, at(p, g, l * 0.6), e], [1, 2, 1.6], c, 0.4); dot(e[0], e[1], 'R'); dot(...at(p, g, l - 1), 'r'); }
      art(H[0], H[1] + 3, ['KrRRyYyRRRrK', 'KMrryWyrrrMK']);
      if (f !== 'hit' && !P.tail) { staff(); shield(f === 'down' ? [43, 50] : add(P.F, 1, 1)); armOf(sN, P.N, R4.skin, 1, 5, 'g'); inkArm(sN); }
      else { shield(f === 'hit' ? [27, 46] : add(P.F, 1, 1)); staff(); armOf(sN, P.N, R4.skin, 1, 5, 'g'); inkArm(sN); }
    },
    giong(f0) { // the boy who grew in a night: iron plates, red headband, two long feathers, a rod taller than he is
      const bare = f0 === 'pull' || f0 === 'swing', f = f0 === 'pull' ? 'wind' : f0 === 'swing' ? 'hit' : f0;
      const P = pose(f, { idle: { N: [36, 43], F: [41, 37], g: -56, n: [33, 31], a: [23, 58], b: [40, 58] }, idle2: { N: [36, 44], F: [41, 38], g: -56, n: [33, 32], a: [23, 58], b: [40, 58] }, wind: { N: [22, 20], F: [28, 19], g: -148 }, hit: { N: [37, 42], F: [42, 40], g: 6 }, cast: { N: [37, 42], F: [40, 36], g: -72 }, hurt: { N: [30, 42], F: [34, 37], g: -62, hx: -1 }, down: { N: [39, 45], F: [40, 41], g: 90, hx: 1, hy: 1 } }[f]);
      if (f0 === 'pull') Object.assign(P, { N: [36, 44], F: [40, 41] });
      const { n, h } = P, sN = add(n, -7, 4), sF = add(n, 6, 4), sway = f === 'idle2' ? 1 : 0;
      const rod = () => { const g = rad(P.g), a = at(P.F, g, -11), b = at(P.F, g, f === 'down' ? 17 : f === 'hit' ? 17 : 24); tube([a, b], [3.4, 5.4], R4.iron, 0.1); for (let l = 5; l < 25; l += 5) { const q = at(P.F, g, l), v = g + Math.PI / 2; if (q[0] < 61) { line(at(q, v, -2), at(q, v, 2), 'k'); line(at(at(q, g, 1), v, -2), at(at(q, g, 1), v, 0), 'u'); } } const c = at(P.F, g, -10); form(ring(c[0], c[1], 2.4, 2.4), R4.gold); };
      if (bare) { const a = [n[0] - 12, n[1] + 19], b = [n[0] + 7, n[1] - 13]; tube([a, b], [3.4, 4.8], R4.iron); }
      const p = [n[0] - 3 + (P.hx || 0), n[1] - 11 + (P.hy || 0)], bk = f === 'hit' ? -5 : 0; // the feathers, one behind the other
      tube([p, add(p, -5 + bk / 2, -4), add(p, -12 + bk, -3), add(p, -18 + bk, 3 - sway)], [2, 3, 3, 1.2], R4.red, -0.2); tube([p, add(p, -4 + bk / 2, -7), add(p, -11 + bk, -8), add(p, -18 + bk, -4 - sway)], [2, 3.4, 3.2, 1.2], R4.red, 0.15);
      armOf(sF, P.F, R4.skin, 1, 4.6, 'i');
      legOf(add(h, 4, 0), P.b, false, 'i'); legOf(add(h, -4, 0), P.a, P.kneel, 'i');
      const sk = Math.min(h[1] + 9, 56); form([[h[0] - 7, h[1] - 1], [h[0] + 7, h[1] - 1], [h[0] + 10, sk], [h[0] - 10, sk]], R4.red, { bias: 0.05, fn: (x, y) => ((x - Math.round(h[0]) + 60) % 5 === 0 ? RED : y >= sk - 1 ? 14 : undefined) });
      body(P, R4.iron, 9, 6.5, 0.1); for (let y = Math.round(n[1] + 5), i = 0; y < h[1] - 2; y += 3, i++) for (let x = -6; x < 7; x++) { const X = Math.round((n[0] * (h[1] - y) + h[0] * (y - n[1])) / (h[1] - n[1])) + x; if (ix[y * N + X] >= 0 && ix[y * N + X] <= 4) dot(X, y, (x + i * 2 + 20) % 4 === 0 ? 'u' : 'k'); } // iron leaves, laced
      limb([[n[0] - 6, n[1] + 2], [n[0] + 1, n[1] + 6], [n[0] + 7, n[1] + 2]], [2.6, 3, 2.6], t.red); art(n[0] - 1, n[1] + 6, ['GyyG', 'yYWy', 'yWYy', 'GyyG'], { cut: true });
      form([[h[0] - 7, h[1] - 3], [h[0] + 7, h[1] - 3], [h[0] + 7, h[1] + 1], [h[0] - 7, h[1] + 1]], R4.gold, { bias: -0.05 }); art(h[0] - 2, h[1] - 3, ['.yyy.', 'yYWYy', '.yYy.', '..y..'], { cut: false }); tube([[h[0] - 5, h[1]], [h[0] - 8, h[1] + 5], [h[0] - 12, h[1] + 9 + sway]], [2.4, 3, 1.6], R4.red);
      const H = face13(P, 'bold', f, -6); art(H[0], H[1] + 3, ['KrrRRRRRrrrM', 'KMmrryYyrrmM']); art(H[0] + 2, H[1] - 3, ['..KKK', '.KjjK', '.rRRr', 'KKjKK']); tube([[H[0] + 1, H[1] + 4], [H[0] - 3, H[1] + 7], [H[0] - 7, H[1] + 7 + sway]], [2, 2.2, 1.2], R4.red);
      if (!bare) rod(); mitt(P.F); armOf(sN, P.N, R4.skin, 1, 5, 'i');
      pad(sF, 3.8, R4.iron); form(ring(sN[0], sN[1], 5.4, 4.4), R4.iron, { bias: 0.15 }); line([sN[0] - 4, sN[1] + 2], [sN[0] + 4, sN[1] + 2], 'g'); dot(sN[0] - 1, sN[1] - 2, 'v'); dot(sN[0] - 2, sN[1] - 2, 'v');
    },
    caolo(f) { // the maker of the magic crossbow: lean, watching from under the brim
      const P = pose(f, { idle: { N: [31, 41], F: [41, 39], g: -4 }, idle2: { N: [31, 42], F: [41, 40], g: -4 }, wind: { N: [27, 34], F: [40, 34], g: -4, n: [29, 31], h: [30, 45] }, hit: { N: [25, 35], F: [37, 32], g: -10, n: [27, 31], h: [30, 45], a: [22, 58], b: [37, 58] }, cast: { N: [27, 34], F: [40, 34], g: -4 }, hurt: { N: [23, 43], F: [33, 43], g: 16, hx: -1 }, down: { N: [34, 50], F: [43, 50], g: 10, hx: 1, hy: 1 } }[f]);
      const { n, h } = P, sN = add(n, -6, 4), sF = add(n, 5, 4), g = rad(P.g);
      tube([[n[0] - 11, n[1] + 6], [n[0] - 6, n[1] + 19]], [5.6, 5], R4.wood); tube([[n[0] - 11, n[1] + 7], [n[0] - 10.4, n[1] + 9]], [6, 6], R4.gold); for (const i of [0, 2, 4]) { line([n[0] - 15 + i, n[1] + 1 + (i >> 1)], [n[0] - 13 + i, n[1] + 5], 'v'); art(n[0] - 16 + i, n[1] - 1 + (i >> 1), ['r.', 'Wr'], { cut: false }); }
      armOf(sF, P.F, R4.skin, 1, 4, 'g');
      legOf(add(h, 3, 0), P.b); legOf(add(h, -3, 0), P.a, P.kneel);
      const sk = Math.min(h[1] + 10, 57); form([[h[0] - 6, h[1] - 2], [h[0] + 6, h[1] - 2], [h[0] + 9, sk - 2], [h[0] + 2, sk], [h[0] - 8, sk - 1]], R4.ind, { bias: 0.1, fn: (x, y) => (y >= sk - 2 ? 14 : y === Math.round(sk) - 4 && x % 3 ? 6 : undefined) });
      body(P, R4.ind, 7, 5.6, 0.1); form([[n[0] - 2, n[1] + 1], [n[0] + 5, n[1] + 1], [n[0] + 1, n[1] + 9]], R4.skin, { bias: 0.4 }); tube([add(n, 6, 2), add(h, -5, -4)], [2.8, 2.8], R4.wood, 0.2); tube([[h[0] - 6, h[1] - 1], [h[0] + 6, h[1] - 1]], [4, 4], R4.red); art(h[0] - 1, h[1] - 3, ['yYy', 'YWY', 'yYy'], { cut: false });
      const H = face13(P, 'old', f, -6, 1), c = [H[0] + 6, H[1] + 4]; // the brim keeps his eyes in shadow
      form([[c[0] - 15, c[1] + 2], [c[0] - 11, c[1] - 1], [c[0] - 1, c[1] - 7], [c[0] + 1, c[1] - 7], [c[0] + 12, c[1] - 1], [c[0] + 15, c[1] + 2], [c[0] + 9, c[1] + 3], [c[0] - 9, c[1] + 3]], [25, 26, 27, 30], { bias: 0.05, fn: (x, y) => (y >= c[1] + 2 ? 25 : (y - Math.round(c[1]) + 30) % 3 === 0 && Math.abs(x - c[0]) < (y - c[1] + 7) * 1.4 ? 26 : undefined) }); art(c[0] - 1, c[1] - 8, ['yYy', 'gyg'], {});
      const m = P.F, v = g + Math.PI / 2, front = at(m, g, 9); tube([at(m, g, -15), at(m, g, -9), front], [6, 4, 3.6], R4.wood, 0.2); tube([at(at(m, g, 4), v, -3), at(at(m, g, -5), v, -3)], [3.4, 3.4], R4.gold); // stock and bronze bolt box
      const b0 = at(at(front, v, -9), g, -5), b1 = at(at(front, v, 9), g, -5), bm = at(front, g, 1), nock = f === 'wind' || f === 'idle' || f === 'idle2' ? at(m, g, -3) : at(front, g, -7);
      line(b0, nock, 'w'); line(nock, b1, 'w'); tube([b0, at(at(front, v, -5), g, -1), bm, at(at(front, v, 5), g, -1), b1], [1.4, 2.4, 3.4, 2.4, 1.4], R4.gold, 0.25); if (f !== 'hit') { line(at(m, g, 2), at(front, g, 5), 'O'); for (const q of [-2, 0, 2]) { const a = at(at(front, v, q), g, 3), z = at(at(front, v, q), g, q ? 5 : 7); line(a, z, 'W'); dot(...z, 'w'); } }
      mitt(add(P.F, 0, 1)); armOf(sN, P.N, R4.skin, 1, 4.6, 'g'); form(ring(sN[0], sN[1] - 0.5, 4, 3.4), R4.ind, { bias: 0.2 });
    },
    chudt(f) { // the fisherman who owned nothing: bare chest, loincloth, weight on one leg, his hat on his staff
      const P = pose(f, { idle: { N: [25, 41], F: [42, 37], g: -90, h: [30, 44], n: [31, 30], a: [27, 58], b: [38, 58] }, idle2: { N: [25, 42], F: [42, 38], g: -90, h: [30, 44], n: [31, 31], a: [27, 58], b: [38, 58] }, wind: { N: [20, 36], F: [27, 31], g: -124 }, hit: { N: [35, 43], F: [44, 40], g: -22 }, cast: { N: [36, 24], F: [40, 19], g: -90 }, hurt: { N: [18, 43], F: [33, 40], g: -80, hx: -1 }, down: { N: [35, 48], F: [42, 45], g: -90, hx: 1, hy: 1 } }[f]);
      const { n, h } = P, sN = add(n, -6, 4), sF = add(n, 5, 4), g = rad(P.g), sway = f === 'idle2' ? 1 : 0, back = f === 'hit' ? -6 : 0;
      const staff = () => { const len = f === 'cast' ? 9 : f === 'hit' ? 13 : f === 'down' ? 20 : f === 'wind' ? 22 : 19, top = at(P.F, g, len), end = at(P.F, g, f === 'cast' ? -30 : P.g === -90 ? P.F[1] - 59 : -18); tube([end, top], [2.4, 2.6], R4.wood); for (let l = -16; l < len - 6; l += 6) { const q = at(P.F, g, l); line(at(q, g + Math.PI / 2, -1), at(q, g + Math.PI / 2, 1), 'P'); }
        const v = g + Math.PI / 2, q = (a, r) => at(at(top, g, a), v, r); form([q(6, 0.8), q(6, -0.8), q(0, -8), q(-2.4, -10), q(-3.4, -6), q(-3.4, 6), q(-2.4, 10), q(0, 8)], [25, 27, 30, 31], { bias: 0.15 }); line(q(-2, -8), q(-2, 8), 'O'); line(q(1, -6), q(1, 6), 'O'); tube([at(top, g, -4), add(at(top, g, -9), -3, 1 + sway)], [1.6, 1.2], R4.red); };
      tube([[n[0] - 4, n[1] + 3], [n[0] - 10 + back, n[1] + 9], [n[0] - 11 + back, n[1] + 18], [n[0] - 16 + back, n[1] + 24 - sway]], [4, 4.4, 4, 1.4], R4.grn, -0.1); // the cloth streams behind
      armOf(sF, P.F, R4.skin, 1, 4.2);
      legOf(add(h, 3, 0), P.b); legOf(add(h, -3, 0), P.a, P.kneel);
      body(P, R4.skin, 7, 5, 0.3); art(n[0] - 4, n[1] + 5, ['d......d.', '.dd..dd..', '...dd....', '....d....', '...d.d...'], { cut: false }); // ribs and belly: a lean man
      const sk = Math.min(h[1] + 6, 56); form([[h[0] - 6, h[1] - 2], [h[0] + 6, h[1] - 2], [h[0] + 8, sk], [h[0] - 8, sk - 1]], R4.white, { bias: 0.05 }); form([[h[0] - 2, h[1] - 1], [h[0] + 4, h[1] - 1], [h[0] + 5, sk + 5], [h[0] + 1, sk + 7], [h[0] - 2, sk + 4]], R4.white, { bias: 0.2, fn: (x, y) => (y > sk + 2 ? 10 : undefined) }); tube([[h[0] - 6, h[1] - 1], [h[0] + 6, h[1] - 1]], [3.4, 3.4], R4.red);
      tube([add(n, 5, 1), add(n, 0, 7), add(h, -5, -3)], [3.4, 4, 3], R4.grn, 0.1); for (let i = 0; i < 7; i++) { const a = i / 6; dot(n[0] - 4 + a * 8, n[1] + 2 + Math.sin(a * Math.PI) * 3, i & 1 ? 'Y' : 'O'); }
      const H = face13(P, 'kind', f, -6); art(H[0], H[1] + 3, ['KrRRRRRRrrm.']); art(H[0] + 1, H[1] - 4, ['...KK..', '..KjjK.', '..KjjK.', '.KKrrKK']); tube([[H[0] + 1, H[1] + 4], [H[0] - 4, H[1] + 6 + sway]], [1.8, 1.4], R4.red);
      staff(); mitt(P.F); armOf(sN, P.N, R4.skin, 1, 4.8, 't');
    },
    host(f) { // the Ký chủ: shirt out, tie loose, shoulders gone, phone up
      const P = pose(f, { idle: { n: [32, 32], h: [30, 45], N: [24, 45], F: [42, 38] }, idle2: { n: [32, 33], h: [30, 45], N: [24, 46], F: [42, 39] }, wind: { N: [12, 29], F: [36, 39] }, hit: { N: [47, 36], F: [27, 45], n: [33, 35] }, cast: { n: [30, 31], N: [25, 44], F: [42, 22] }, hurt: { N: [11, 34], F: [36, 27], hx: -1 }, down: { N: [35, 56], F: [41, 56], h: [25, 51], n: [33, 43], a: [15, 58], b: [30, 58], hx: 3, hy: 3 } }[f]);
      const { n, h } = P, sN = add(n, -5, 4), sF = add(n, 4, 4), flap = f === 'hurt' ? 4 : f === 'hit' ? -3 : 0;
      tube([sF, joint(sF, P.F, 6.5, 6.5, 1), P.F], [5, 4.4, 3.4], R4.shirt); mitt(P.F); if (f !== 'down') { const q = add(P.F, 1, -6); art(q[0] - 1, q[1] - 2, ['KKKKK', 'KCCcK', 'KcCcK', 'KcccK', 'KcccK', 'KcxcK', 'KKKKK']); dot(P.F[0] - 1, P.F[1], 'S'); }
      trouser(add(h, 3, 0), P.b); trouser(add(h, -3, 0), P.a, P.kneel);
      body(P, R4.shirt, 6.6, 5.6, 0.25); form([[h[0] - 6, h[1] - 1], [h[0] + 6, h[1] - 1], [h[0] + 8, h[1] + 4], [h[0] + 2, h[1] + 2], [h[0] - 2, h[1] + 5], [h[0] - 7, h[1] + 4]], R4.shirt, { bias: 0.2 }); // untucked
      line([n[0] + 3, n[1] + 5], [h[0] + 4, h[1] + 1], 'v'); line([n[0] - 4, n[1] + 9], [n[0] - 2, n[1] + 12], 'v');
      art(n[0] - 3, n[1], ['WWvvWWv', '.WWvWW.', '..WvW..'], { cut: false }); const kx = n[0] + 0.5; tube([[kx, n[1] + 2], [kx + 0.4, n[1] + 3.4]], [3.4, 2.4], R4.red, 0.3); tube([[kx + 0.4, n[1] + 4], [(kx + h[0]) / 2 + 1 + flap / 2, n[1] + 8], [(kx + h[0]) / 2 + 1.4 + flap, h[1] - 2]], [2, 3.4, 3], R4.red, 0.1);
      if (f !== 'down') { line([n[0] - 4, n[1] + 1], [h[0] - 4, h[1] - 7], 'b'); art(h[0] - 6, h[1] - 7, ['KbbbK', 'bWWWb', 'bWsWb', 'bvvvb'], { cut: false }); }
      face13(P, 'tired', f, -6);
      tube([sN, joint(sN, P.N, 6.5, 6.5, f === 'hurt' ? -1 : 1), P.N], [5.4, 4.8, 3.6], R4.shirt, 0.25); if (f === 'wind') form(ring(P.N[0] - 1, P.N[1] - 3, 3.4, 3), R4.white, { bias: 0.4 }); mitt(P.N);
    },

    // Yêu quái lean left, towards the player's side
    mang(f) { // Măng Tinh: a bamboo shoot, husk over husk, with something angry looking out of the gap
      const K = { idle: { p: [[35, 58], [36, 46], [34, 32], [23, 18]], o: 0 }, idle2: { p: [[35, 58], [36, 47], [34, 33], [25, 19]], o: 0 }, wind: { p: [[34, 58], [35, 48], [42, 35], [56, 25]], o: 0, w: 1.06 }, hit: { p: [[42, 58], [40, 48], [27, 37], [5, 30]], o: 1 }, hurt: { p: [[34, 58], [35, 48], [41, 34], [49, 19]], o: 2 } }[f], b = K.p[0][0], sw = f === 'idle2' ? 1 : 0;
      const claws = f === 'hit' ? [[-9, -19, -25], [-3, -9, -13], [5, 11, 9], [8, 15, 18]] : f === 'wind' ? [[-8, -14, -18], [-3, -5, -9], [4, 7, 4], [9, 17, 21]] : f === 'hurt' ? [[-8, -15, -13], [-3, -6, -9], [4, 8, 12], [8, 15, 20]] : [[-8, -14, -18], [-3, -5, -9], [4, 6, 3], [9, 15, 19]];
      for (const [x, m, e] of claws) limb([[b + x * 0.7, 54], [b + m, 55 - (Math.abs(m) > 11 ? 1 : 0)], [b + e, 59]], [5.4, 4, 1.6], [25, 27, 30]);
      const F = monField(K.p, s => 12.4 * (K.w || 1) * (1 - s ** 1.95) ** 0.84 * (s < 0.12 ? 0.86 + s * 1.2 : 1) + 0.5), husk = (q, o) => monLay(F, c => monHusk(c, q, o)), at2 = (s, u) => monAt(F, s, u);
      const blade = (s, u, dx, dy, c = [21, 22, 23]) => { const a = at2(s, u); poly([[a[0] - 1, a[1] + 1], [a[0] + dx * 0.5 - dy * 0.22, a[1] + dy * 0.5 + dx * 0.22], [a[0] + dx, a[1] + dy], [a[0] + dx * 0.5 + dy * 0.18, a[1] + dy * 0.5 - dx * 0.18], [a[0] + 1, a[1] + 1]], c); };
      const up = f === 'hit' ? [-4, -1] : f === 'wind' ? [5, -2] : f === 'hurt' ? [2, -5] : [-3, -5 - sw], side = f === 'hit' ? [2, -6] : f === 'wind' ? [0, -6] : [5, -4 + sw];
      const G = [21, 22, 23, 23], D = [20, 21, 22, 23]; // every husk runs from purple-brown at the foot to green at the point
      husk(G, { a: 0.5, b: 1.02, l: -1.05, r: 1.05, tip: 0, v: 0.1 }); blade(0.955, 0, ...up, [22, 23, 15]); blade(0.93, 0.4, ...side);
      husk([25, 26, 27, 23], { a: 0.5, b: 0.95, l: -1.1, r: 0.5, tip: -0.9, q2: [21, 22, 23, 23], gh: 0.3 });
      monLay(F, c => (c.s > 0.16 && c.s < 0.49 && Math.abs(c.u) < 0.95 ? (c.s < 0.2 || Math.abs(c.u) > 0.84 ? 8 : 0) : undefined));
      husk([24, 25, 26, 27], { a: 0.42, b: 0.84, l: -0.3, r: 1.12, tip: 1.12, k: 0.06, v: 0.26, q2: D, gh: 0.52 }); husk([25, 26, 27, 27], { a: 0.42, b: 0.78, l: -1.13, r: 0.8, tip: -0.3, k: 0.06, q2: G, gh: 0.56 });
      husk([8, 24, 25, 27], { a: -0.1, b: 0.46, l: 0.1, r: 1.14, tip: 1.36, v: f === 'hit' ? 0.5 : 0.34, q2: D, gh: 0.86 }); husk([8, 25, 26, 27], { a: -0.1, b: 0.41, l: -1.14, r: -0.1, tip: -1.36, q2: D, gh: 0.84 }); husk([8, 25, 26, 27], { a: -0.12, b: 0.23, l: -0.86, r: 0.78, tip: -0.1 });
      blade(0.465, 1.34, 4, f === 'hurt' ? -5 : -4 + sw); blade(0.405, -1.34, -4, f === 'wind' ? -5 : f === 'hit' ? 1 : -3 - sw);
      const c = at2(0.335, -0.08), X = Math.round(c[0]) - 8, Y = Math.round(c[1]) - 5;
      art(X, Y, [
        ['kk.............kk', 'kYkk.........kkYk', 'kYYYkk.....kkYYYk', 'kRYkYYk...kYYkYRk', '.kRYYYk...kYYYRk.', '..kRRkk...kkRRk..', '.kkkkkkkkkkkkkkk.', 'kWWkWWkWWkWWkWWkk', 'kwWWwWWwWWwWWwWkk', '.kwkkwkkwkkwkkkk.', '..kkkmmkkmmkkkk..'],
        ['kk.............kk', 'kYkk.........kkYk', 'kYYYkk.....kkYYYk', 'kRYkYYk...kYYkYRk', '.kRYYYk...kYYYRk.', '.kkRRkkkkkkkRRkk.', 'kWWkWWkWWkWWkWWkk', 'kkWkkWkkWkkWkkWk.', '.kmmmmmmmmmmmmmk.', '.kmrrRRRrrrmmmkk.', '.kwkwwkwwkwwkwk..', '..kWWkWWkWWkkkk..', '...kkkkkkkkkk....'],
        ['.................', 'kYkk.........kkYk', '.kRYkk.....kkYRk.', '..kkRYYk.kYYRkk..', '.kRYkk.....kkYRk.', 'kYkk.........kkYk', '...kkkkkkkkkk....', '..kWkWWkWWkWWkk..', '..kkmmmmmmmmkkk..', '..kwkwwkwwkwwk...', '...kkkkkkkkkk....'],
      ][K.o], { cut: false });
    },
    khi(f) { // Khỉ Đốt Tre: all shoulders and knuckles, and a face you do not lend a torch to
      const P = { idle: { S: [35, 31], R: [45, 48], h: [14, 21], F: [9, 43], g: -98, N: [25, 56], a: [38, 58], c: [50, 58] }, idle2: { S: [35, 32], R: [45, 48], h: [14, 22], F: [9, 44], g: -94, N: [25, 56], a: [38, 58], c: [50, 58] }, wind: { S: [40, 34], R: [44, 49], h: [21, 24], F: [51, 21], g: -62, N: [18, 45], a: [33, 58], c: [51, 58] }, hit: { S: [29, 36], R: [44, 47], h: [7, 28], F: [5, 48], g: null, N: [23, 57], a: [34, 58], c: [54, 58] }, hurt: { S: [43, 32], R: [45, 48], h: [27, 17], F: [17, 37], g: -138, N: [28, 47], a: [33, 58], c: [52, 58] } }[f], { S, R, N: H, h } = P, w = f === 'idle2' ? 1 : 0;
      const q = [25, 26, 27], dk = [24, 25, 26];
      const tl = f === 'hit' ? [[49, 50], [57, 46], [60, 37], [55, 31], [50, 34], [53, 38]] : f === 'wind' ? [[49, 53], [57, 54], [61, 47], [58, 39], [52, 38], [53, 43]] : f === 'hurt' ? [[50, 51], [58, 50], [58, 41], [61, 33], [58, 27], [54, 30]] : [[50, 52], [58, 51], [61, 42 + w], [57, 33 + w], [51, 34 + w], [52, 39 + w]], tc = monCurve(tl);
      limb(tc, tc.map((_, i) => 5 - i / tc.length * 3.4), q);
      const sF = [S[0] - 4, S[1] + 2], eF = joint(sF, P.F, 13, 13, f === 'wind' ? 1 : -1); const back = f === 'wind'; // the torch arm is the far one, except when it swings overhead
      const arm1 = () => { if (back) { const e = joint(sF, H, 13, 13, -1); limb([sF, e, H], [7, 5.6, 4.6], dk); } else limb([sF, eF, P.F], [7, 5.6, 4.4], dk); }, torch = () => { if (P.g === null) return; const g = rad(P.g), e = at(P.F, g, 11); limb([at(P.F, g, -8), e], [3, 3.6], [24, 26, 27]); limb([at(e, g, -3), e], [4.6, 5], [12, 13, 14]); monFlame(e[0], e[1] - 1, w, f === 'hurt' ? 3 : f === 'wind' ? -2 : 1); }; arm1(); if (!back) torch();
      if (back) art(H[0] - 5, H[1] - 1, ['..dssd..', '.dSSSsd.', 'dSdSdSsd', 'SdSdSdsD', '.D.D.D..']); else art(P.F[0] - 3, P.F[1] - 2, ['.dSSs.', 'DdSdsd', 'DsdsSd', '.DdDd.']);
      limb([[R[0] + 3, R[1] + 2], [P.c[0] + 1, 54], [P.c[0], 57]], [9, 6.6, 4.6], dk); art(P.c[0] - 6, 57, ['.dsdDDD.', 'sSdsdddD'], {});
      const spine = [[S[0] - 5, S[1] - 3], [S[0], S[1] - 8], [S[0] + 7, S[1] - 7], [S[0] + 12, S[1] - 1], [R[0] + 7, R[1] - 7], [R[0] + 9, R[1] + 1], [R[0] + 5, R[1] + 8]], tuft = [];
      for (let i = 0; i + 1 < spine.length; i++) { const [a, b] = [spine[i], spine[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)), g = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const m = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; tuft.push(m, at(at(m, g, 3.4), g - Math.PI / 2, i & 1 ? 2.6 : 2)); } }
      poly([...tuft, spine[6], [R[0] - 9, R[1] + 8], [S[0] - 8, S[1] + 14], [S[0] - 9, S[1] + 4]], q, { lo: 0.16, hi: 0.56, fn: (x, y, u) => { const n = (x + y * 2) % 11, m = (x * 3 + y) % 7; return n < 2 && m < 3 ? (u < 0.5 ? 27 : 26) : n > 8 && m > 3 ? (u < 0.4 ? 25 : 24) : undefined; } });
      poly([[S[0] - 7, S[1] + 5], [S[0], S[1] + 6], [S[0] + 1, S[1] + 12], [R[0] - 6, R[1] + 5], [R[0] - 9, R[1] + 8], [S[0] - 7, S[1] + 14]], [28, 27, 29], { cut: false });
      limb([[R[0], R[1] + 1], [P.a[0] + 1, 53], [P.a[0] + 1, 57]], [12, 8, 5], q); art(P.a[0] - 7, 56, ['...dsdD..', '.dSSdsdD.', 'sSdSdsddD'], {});
      art(h[0], h[1], { idle: 0, idle2: 0, wind: 1, hit: 2, hurt: 3 }[f] === 0 || f === 'wind' ? [
        '.......P..P.O.......', '....P.oOPoOoPo.P....', '...pOOOOoOOooopP....', '..pOOOoooOoooooopP..', '.pOPPPoooPPPooooop..', '.oPPPPPoPPPPPooodDp.', '.PkkkkPPPkkkkPopsSdp', '.PkYYkkdkkYYkPopSsdp', '.dSkYksddskYksPopdD.', '.dSSSSsdDsSSSsPop...', '.pdSSSsSSsSSSdPopP..', '..psSkSSSSkSsdPooP..', '..dSSSSSSSSSSsdPopP.', '..dkWWkWWkWWksdPoP..', '..dskwkWwkwkSsdPp...', '...ddkkkkkkSsdPpP...', '....PddssssdDPP.....', '......PPDDPPP.......'] : f === 'hit' ? [
        '.......P..P.O.......', '....P.oOPoOoPo.P....', '...pOOOOoOOooopP....', '..pOOOoooOoooooopP..', '.pPPPPoooPPPPooop...', '.PkkkkPPPkkkkPoodDp.', '.PkYYYkdkYYYkPopsSdp', '.dSkkYsddsYkksPoSsdp', '.dSSSSsdDsSSSsPopD..', '..dSkSSSSSkSsdPop...', '.dkkkkkkkkkkkSdPoP..', '.dkWWkWkWkWWksdPoP..', '.dkWkmmmmmkWkSdPp...', '..dkmmrRRrmmkSdP....', '..dkWkrRRrkWksdP....', '..dkWWkWkWWkSdP.....', '...dkkkkkkkSdPP.....', '....PddsssdPP.......'] : [
        '.......P..P.O.......', '....P.oOPoOoPo.P....', '...pOOOOoOOooopP....', '..pOOOoooOoooooopP..', '.pOPPPoooPPPooooop..', '.oPdsdPoPdsdPooodDp.', '.PkkSSsPsSSkkPopsSdp', '.PsSkksdsskkSPopSsdp', '.dSkkSsddsSkksPopdD.', '.dkkSSsdDsSSkkPop...', '.pdSSSsSSsSSSdPopP..', '..psSkSSSSkSsdPooP..', '..dSSSkkkkSSSsdPopP.', '..dSSkmmmmkSSsdPoP..', '..dSSkmrRmkSSsdPp...', '...ddSkkkkSSsdPpP...', '....PddssssdDPP.....', '......PPDDPPP.......']);
      const sN = [S[0] + 2, S[1] + 3], hN = back ? P.F : H, eN = joint(sN, hN, back ? 11 : 14, back ? 11 : 14, back ? 1 : -1); if (back) torch(); limb([sN, eN, hN], [9.4, 7, 5.6], q); // the near arm, down to the knuckles
      const el = eN; for (const [dx, dy] of [[3, 0], [2, 3], [4, -3]]) line([el[0] + dx - 1, el[1] + dy], [el[0] + dx + 2, el[1] + dy + 2], 'P'); line([el[0] - 2, el[1] - 4], [el[0] - 3, el[1]], 'O');
      if (back) art(hN[0] - 3, hN[1] - 3, ['.dSSs..', 'dSdSdsd', 'SdSdsdD', 'dSdsdD.', '.DdDD..']); else art(H[0] - 5, H[1] - 1, f === 'hurt' ? ['..dssd..', '.dSSSsd.', 'dSdSdSsd', 'SdSdSdsD', '.D.D.D..'] : ['..dSSSsd', '.dSSSssd', 'dSdSdsdD', 'DdDdDdD.']);
      if (P.g !== null) { const e = at(P.F, rad(P.g), 14); monGlow(e[0], e[1] - 3, 27); }
    },
    ran(f) {
      const Q = { idle: [[30, 48], [36, 41], [35, 33], [29, 28]], idle2: [[30, 48], [37, 41], [36, 34], [29, 29]], wind: [[33, 48], [44, 43], [47, 33], [41, 25]], hit: [[32, 48], [31, 41], [25, 37], [17, 37]], hurt: [[34, 48], [46, 44], [51, 33], [42, 31]] }[f];
      const wag = f === 'idle2' ? -1 : 0, tail = monCurve(f === 'hit' ? [[45, 52], [53, 51], [59, 47], [61, 41]] : [[45, 52], [53, 51], [57, 45], [55, 39 + wag], [58, 34 + wag]]); limb(tail, tail.map((_, i) => 6.4 - i / tail.length * 4.8), t.grn); for (let i = 4; i < tail.length - 3; i += 5) line(at(tail[i], 0.4, -2), at(tail[i], 0.4, 1), 'f');
      const scaly = (x, y, l, d) => { const a = Math.floor(l / 4), n = (l % 4 + 4) % 4, e = ((d + (a & 1 ? 2 : 0)) % 4 + 4) % 4; return n < 1 && e >= 1 || n < 2 && e < 1 ? -1 : n >= 2 && n < 3 && e >= 1 && e < 3 ? 1 : 0; }, tone = v => (v < -0.6 ? 0 : v < -0.12 ? 1 : v < 0.7 ? 2 : 3), G = (v, z) => 20 + Math.max(0, Math.min(3, tone(v) + (z < 0 ? -1 : z > 0 && v > 0 ? 1 : 0)));
      const coil = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, t.grn, { fn: (x, y, a, b) => (b > 0.45 && y > 55 ? (((x + 60) % 4) === 0 ? 5 : a > 0.45 ? 5 : 6) : G(-(a * 0.7 + b * 0.75), scaly(x, y, x + 40 - b * 3, (b + 1) * ry))) });
      coil(35, 52, 17, 6.8); coil(31, 55, 14.6, 4.9);
      const F = monField(Q, s => 5.2 - s * 0.7), hood = monField(Q, s => (s > 0.42 ? 5 + 4.6 * Math.sin(Math.min(1, (s - 0.42) / 0.5) * Math.PI * 0.8) : 0.1));
      monLay(hood, c => (c.u > 0 && c.u <= 1 && c.s > 0.42 ? (Math.abs(c.u) > 0.84 ? 22 : c.l % 4 < 1 ? 20 : 21) : undefined)); // the spread hood, dark inside
      monLay(F, c => { if (Math.abs(c.u) > 1) return; if (c.u < -0.3) return c.l % 3 < 1 ? 5 : c.u < -0.72 ? 7 : 6; if (c.u < -0.12) return 21; return G(c.u > 0.8 ? -0.7 : c.u > 0.5 ? -0.3 : c.u < 0.12 ? 0.8 : 0.3, scaly(c.x, c.y, c.l, c.d + 20)); });
      const h = Q[3]; art(h[0] - 14, h[1] - 6, f === 'hit' ? ['.......KKKKK....', '....KKKEEEeeK...', '..KKEEEEeKKeeK..', '.KEEEeeeKYYKefK.', 'KEkEeeeeKkYKeffK', 'KKKKKKKKKKKeeffK', '.WkmmmmmmmkKeffK', '.WkmmrrrmmmKeffK', '..KmmrRrmMKeeffK', '.WkkKKKKKKwwefK.', '.KwWWwwwvvvvKK..', '..KKKKKKKKKK....'] : ['.......KKKKK....', '....KKKEEEeeK...', '..KKEEEEeKKeeK..', '.KEEEeeeKYYKefK.', 'KEkEeeeeKkYKeffK', 'KEeeeeeffKKeeffK', 'KKKKKKKKKeefeffK', '.KwWWwwwKKefffFK', '..KKwwwwvvKfFK..', '....KKKKKKKK....']);
      if (f === 'hurt') { art(h[0] - 7, h[1] - 4, ['Kee', 'eKK', 'eeK', 'eKK', 'Kee'], { cut: false }); art(h[0] - 12, h[1] + 2, ['rRr', '.Rr', '.Rr', '.r.', '.R.']); }
      if (f === 'idle' || f === 'idle2') { const y = h[1] + 1; line([h[0] - 15, y], [h[0] - 18, y + wag], 'R'); dot(h[0] - 19, y - 1 + wag, 'R'); dot(h[0] - 19, y + 1 + wag, 'R'); }
    },
    moc(f) { // Mộc Tinh, the elite: it fills its whole cell and leans over the party
      const P = {
        idle: { s: [[36, 58], [37, 47], [33, 33], [37, 15]], A: [[26, 32], [12, 25], [7, 38]], c: 96, L: [0, 0], X: 0 }, idle2: { s: [[36, 58], [37, 47], [33, 34], [37, 16]], A: [[26, 33], [12, 27], [7, 40]], c: 92, L: [0, 1], X: 0 },
        wind: { s: [[36, 58], [39, 47], [38, 34], [45, 16]], A: [[30, 33], [13, 27], [18, 15]], c: -58, L: [3, 0], X: 0 }, hit: { s: [[38, 58], [36, 48], [27, 36], [27, 17]], A: [[22, 36], [9, 33], [6, 45]], c: 118, L: [-5, 2], X: 1 }, hurt: { s: [[35, 58], [37, 48], [40, 36], [47, 18]], A: [[33, 38], [17, 41], [12, 30]], c: -100, L: [5, 2], X: 2 } }[f], [dx, dy] = P.L, T3 = [24, 25, 26];
      for (const [a, b, e, w, y] of [[42, 54, 62, 8, 55], [30, 17, 6, 9, 54], [38, 47, 51, 6, 57], [31, 25, 17, 7, 57]]) limb([[a, 49], [b, y - 1], [(b + e) / 2, y + 1], [e, 59]], [w + 2, w, w * 0.6, 1.6], T3); // roots gripping the ground
      const S = P.s, top = S[3], mass = M => M.forEach(([a, b, rx, ry], i) => monLeaves(Math.max(rx + 1, Math.min(61 - rx, a + dx)), b + dy, rx, ry, i));
      for (const [ex, ey] of [[13, 13], [51, 11], [57, 21], [30, 6]]) limb([[S[2][0] + 2, 24 + dy], [(top[0] + ex + dx) / 2, 17 + dy], [ex + dx, ey + dy]], [6, 4.4, 2], [24, 24, 25]); // the crown's bones show in the gaps
      mass([[31, 7, 11, 5.6], [57, 21, 5.6, 3.6]]);
      const A = P.A, g = rad(P.c); limb([A[0], A[1]], [12, 9], t.dwood); line([A[0][0] - 3, A[0][1] - 3], [A[1][0] + 2, A[1][1] - 2], 'O'); line([A[0][0] - 2, A[0][1] + 1], [A[1][0] + 1, A[1][1] + 1], 'P'); // the claw-branch's shoulder, behind the trunk
      limb([[S[2][0] + 7, S[2][1] - 2], [51 + dx, 32 + dy], [56 + dx, 28 + dy]], [8, 5.4, 4], T3); for (const [a, b] of [[60, 24], [61, 31]]) limb([[56 + dx, 28 + dy], [a + Math.min(dx, 1), b + dy]], [3, 1.4], T3); // a snapped branch
      const F = monField(S, s => (s < 0.3 ? 9 + 7 * (1 - s / 0.3) ** 1.7 : s < 0.74 ? 9 + 3 * Math.sin((s - 0.3) / 0.44 * Math.PI) : 9 - (s - 0.74) * 10));
      monLay(F, c => { if (Math.abs(c.u) > 1) return; const a = (c.u * 0.5 + 0.5) * 5.4 + c.s * 2.6 + Math.sin(c.s * 17) * 0.24, k = a - Math.floor(a), v = -c.u * 0.8 - (c.s > 0.8 ? 0.5 : 0), base = v < -0.3 ? 24 : v < 0.38 ? 25 : 26; return k < 0.2 ? (v < -0.1 ? 0 : 24) : k < 0.42 && v > -0.35 ? base + 1 : base; });
      const Mx = Math.round(S[2][0]) - 11, My = Math.round(S[2][1]) - 8; // the face: burnt hollows and a split in the wood
      art(Mx, My, [
        ['PPPk..............kPPP', '.PooPPk........kPPooP.', '.kkkPooPP....PPooPkkk.', '.kkkkkPooP..PooPkkkkk.', '.kRYYkkkPP..PPkkkYYRk.', '.kRYWYYkkP..PkkYYWYRk.', '.pkRRYYkkp..pkkYYRRkp.', '..pkkRkkp.kk.pkkRkkp..', '...pkkkp..kk..pkkkp...', 'k....................k', 'kk..k..............kkk', 'kkkkkkk..kkk...kkkkkk.', '.kOkkkkkkkkkkkkkkkOkk.', '.kOOkkOkMMkOkkMkOOkk..', '..kkOkMMMmMMOkMMkOk...', '..kMMkmmrrmmMkmmMkk...', '..kkOkmmmmmmkOkMkk....', '...kOOkMkOkMkOOkk.....', '....kkkkkOOkkkkk......', '.......kkkkk..........'],
        ['PPPk..............kPPP', '.PooPPk........kPPooP.', '.kkkPooPP....PPooPkkk.', '.kRYYkPooP..PooPkYYRk.', '.kRYWYYkkP..PkkYYWYRk.', '.pkRRYYkkp..pkkYYRRkp.', '..pkkRkkp.kk.pkkRkkp..', 'kk.....kkkkkkkk.....kk', 'kkkkkkkkkkkkkkkkkkkkkk', '.kOOkkOOkMMkOOkkOOkkk.', '.kOOkkOOmmmmOOkMOOkMk.', '.kkOkMkOmmmmkOmMkOkMk.', '.kMMMmmmmrrrmmmmMMkMk.', '.kMMmmrrRRRRrrmmmMMkk.', '.kkMmmrRRRRRRrmmmMkk..', '..kOkmmrrrrrrmmkOMkk..', '..kOOkmkOmmkOmkOOkk...', '...kOkkOOkkOOkkOkk....', '....kkkkkkkkkkkkk.....', '......kkkkkkkk........'],
        ['......................', '.kkkk............kkkk.', '.kkkkkk........kkkkkk.', '..PPkkRYkk..kkYRkkPP..', '.PoooPPkkk..kkkPPoooP.', '.kkPPkkRk....kRkkPPkk.', '..kkkkk........kkkkk..', '..........kk..........', '......................', '......kkkkkkkkkk......', '....kkkOkkOkkOkkkk....', '...kkOkMMMmmMMkOkkk...', '..kkkMMmmrrmmMMkkkkk..', '..kkOkMMMMMMMkOkk.kkk.', '..kkkOkkOkkOkkkk...kk.', '.kk..kkkkkkkk.........', '.k....................'],
      ][P.X], { cut: false });
      art(S[1][0] + 2, S[1][1] + (P.X === 1 ? 3 : 1), ['.kkkkk...', 'kYYYyykk.', 'kYyggGyyk', '.kygYYGyk', '.kygYyGgk', '..kyGGygk', '...kyygk.', '...kggk..', '....kk...'], { cut: false }); // the shard of a drum-bronze seal
      mass(P.X === 1 ? [[16, 12, 10, 5.4], [50, 11, 10, 5.8], [27, 18, 7, 3.2], [45, 19, 8, 3.4]] : [[13, 12, 10, 5.6], [51, 11, 10, 5.8], [24, 18, 7, 3.2], [43, 19, 8, 3.4]]);
      const sway = f === 'idle2' ? 1 : f === 'hit' ? -2 : f === 'hurt' ? 2 : 0; for (const [x, y, n] of [[49, 24, 15], [44, 25, 7], [60, 26, 12], [18, 23, 6]]) { const a = [x + dx, y + dy], b = [x + dx + sway, y + dy + n]; line(a, b, 'f'); line([a[0] + 1, a[1]], [a[0] + 1, a[1] + 3], 'F'); art(b[0] - 1, b[1] - 1, ['.e.', 'eEf', '.f.'], { cut: false }); if (n > 10) art(b[0] - 2, b[1] - 7, ['Ee', '.f'], { cut: false }); }
      limb([A[1], A[2]], [8.4, 7], t.dwood); // forearm and claw, in front of everything
      line([A[1][0] - 1, A[1][1] + 3], [A[2][0] - 1, A[2][1] - 1], 'O'); line([A[1][0] + 1, A[1][1] + 3], [A[2][0] + 1, A[2][1]], 'P');
      ell(A[2][0], A[2][1], 4.4, 4, t.dwood); for (const [k, n] of [[-0.95, 11], [-0.3, 15], [0.35, 14], [1.1, 10]]) { const m = at(A[2], g + k, n * 0.55); limb([A[2], m, at(m, g + k * 0.35, n * 0.55)], [4.4, 3.6, 1.2], [24, 26, 27]); }
      if (P.X === 0) monLeaves(A[1][0] + 2, A[1][1] - 4, 4.4, 2, 7);
    },
    ga(f) { // the System's troll summon: a rooster, nothing heroic about it
      const b = f === 'idle2' ? 1 : 0, green = T(GRN, 1, 2, 3);
      limb([[24, 46], [15, 42], [12, 50]], [6, 4, 2], t.dind); limb([[24, 45], [13, 36], [8, 43]], [6, 5, 2], green); limb([[25, 43], [18, 31], [11, 32]], [6, 5, 2], t.ind);
      line([23, 41], [17, 32], 'n'); line([17, 32], [12, 33], 'n'); line([22, 44], [13, 38], 'f'); line([13, 38], [10, 42], 'f'); // quills
      limb([[33, 50], [34, 58]], [2, 2], t.gold); limb([[27, 50], [26, 58]], [2, 2], t.gold); art(24, 58, ['yyyyy'], { cut: false }); art(32, 58, ['yyyyy'], { cut: false });
      ell(30, 45 + b, 10, 7.5, [9, 10, 14], { fn: (x, y, u, v) => (v > 0.35 && (x + y) % 4 === 0 ? 8 : undefined) }); limb([[36, 44 + b], [39, 33 + b]], [10, 7], t.gold);
      for (const [x, y] of [[35, 37], [38, 38], [34, 41], [37, 42], [40, 42], [35, 45], [38, 46]]) { line([x, y + b], [x - 1, y + 2 + b], x > 38 ? 'G' : 'g'); } art(33, 47 + b, ['g.g.gG', '.g.G.G'], { cut: false }); // hackle feathers
      ell(27, 44 + b, 6.5, 4.5, t.dred); art(22, 42 + b, ['.rrRr....', 'rrmrrm...', 'mrrmmrmm.', '.bbBmbbm.', '..nbbnnn.'], { cut: false }); // wing: red coverts over a blue bar
      ell(40, 30 + b, 4.6, 4.4, t.gold); art(36, 22 + b, ['.r.R.R.', 'rRrRrRr', 'rRRrrrm', '.rrrmm.'], { cut: false }); art(44, 29 + b, ['yy..', 'YYYy', 'gg..'], { cut: false }); art(42, 33 + b, ['rR', 'rr', '.m'], { cut: false }); art(40, 28 + b, ['WK', 'KK'], { cut: false });
    },
  };
  // ==== CH1 LINH: soldiers and the bandit chief ====
  const linhStub = q => f => { const P = pose(['idle', 'idle2', 'wind', 'hit', 'hurt', 'down', 'cast'].includes(f) ? f : 'idle', { N: [38, 40], F: [24, 40] }); legOf(P.h, P.a); legOf(P.h, P.b); body(P, q, 6, 6); face13(P, 'stern', f, -5); }; // still used by the TRUM stubs
  { // Drawn facing right, shown facing left: this kit is lit from the upper RIGHT, so that the light is right once the engine has mirrored them.
    const K4 = { ...R4, tan: [25, 4, 5, 6], leaf: [20, 24, 26, 27], straw: [25, 27, 5, 6], palm: [20, 21, 22, 23], tiger: [13, 14, 14, 15], plate: [12, 12, 13, 14] };
    const lRelief = (m, q, bias = 0, fn) => {
      const D = new Map(), get = k => D.get(k) || 0; for (const k of m) D.set(k, 1); for (let r = 1; r < 4; r++) { const up = []; for (const k of m) if (get(k) === r && get(k - 1) >= r && get(k + 1) >= r && get(k - N) >= r && get(k + N) >= r) up.push(k); up.forEach(k => D.set(k, r + 1)); }
      let x0 = N, x1 = 0, y0 = N, y1 = 0; for (const k of m) { const x = k % N, y = k / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (const k of m) for (const d of [-1, 1, -N, N]) { const j = k + d; if (!m.has(j) && ix[j] >= 0) ix[j] = ix[j] >> 2 << 2; }
      for (const k of m) { const x = k % N, y = k / N | 0, c = fn && fn(x, y); if (c >= 0 && c !== undefined) { ix[k] = c; continue; }
        const v = ((get(k - 1) - get(k + 1)) * 0.5 + (get(k + N) - get(k - N)) * 0.6) * (1.2 - get(k) * 0.16) * 0.6 - ((x1 - x) / (x1 - x0 + 1) + (y - y0) / (y1 - y0 + 1) - 1) * 0.45 + bias; ix[k] = q[v > 0.85 ? 3 : v > 0.16 ? 2 : v > -0.42 ? 1 : 0]; }
    };
    const lForm = (p, q, bias, fn) => { const m = new Set(); for (let y = 0; y < 60; y++) { const xs = []; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if (ay <= y && by > y || by <= y && ay > y) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x <= Math.min(N - 1, Math.round(xs[i + 1])); x++) m.add(y * N + x); } lRelief(m, q, bias, fn); };
    const lTube = (pts, w, q, bias = 0.1, fn) => { const m = new Set(); for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay; for (let y = 0; y < 60; y++) for (let x = 0; x < N; x++) { const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - dx * u, y - ay - dy * u) <= (w[i] + (w[i + 1] - w[i]) * u) / 2) m.add(y * N + x); } } lRelief(m, q, bias, fn); };
    const lBand = (a, b, u, q, w) => { const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], g = Math.atan2(b[1] - a[1], b[0] - a[0]); lTube([at(p, g, -0.4), at(p, g, 0.4)], [w, w], q, 0.3); };
    const lHand = (p, big) => (big ? art(p[0] - 2, p[1] - 2, ['.sSs.', 'dsSSs', 'dssSS', '.dds.']) : art(p[0] - 2, p[1] - 2, ['.Ss.', 'sSSs', 'dssS', '.dd.']));
    const loc = (p, g, s = 1) => (u, v) => at(at(p, g, u), g + Math.PI / 2, v * s); // along and across a weapon
    const lArm = (sh, hand, { s = 1, w = 4.4, l = 6.8, band, cuff, big, ink } = {}) => { const e = joint(sh, hand, l, l, s); lTube([sh, e, hand], [w + 0.6, w, w - 1], K4.skin, 0.3); if (ink) { const m = [(sh[0] + e[0]) / 2, (sh[1] + e[1]) / 2]; art(m[0] - 1, m[1] - 1, ['bnb', '.b.'], { cut: false }); } if (band) lBand(sh, e, 0.6, band, w + 0.8); if (cuff) lTube([[e[0] * 0.6 + hand[0] * 0.4, e[1] * 0.6 + hand[1] * 0.4], [e[0] * 0.25 + hand[0] * 0.75, e[1] * 0.25 + hand[1] * 0.75]], [w + 0.4, w], cuff, 0.2); lHand(hand, big); };
    const lLeg = (hip, foot, { l = 8.9, w = 1, knee, greave, ring: rg = K4.gold } = {}) => { const k = knee || joint(hip, foot, l, l, -1), an = add(foot, 0, -2); lTube([hip, k], [7 * w, 5.4 * w], K4.skin, 0.2); lTube([k, [k[0] * 0.6 + an[0] * 0.4 - 0.5, k[1] * 0.6 + an[1] * 0.4], an], [5 * w, 5 * w, 3.4 * w], K4.skin, 0.2); if (greave) lTube([add(k, 0, 1), add(foot, 0, -4)], [5.6 * w, 4.8 * w], greave, 0.15); else if (rg) lBand(k, add(foot, 0, -1), 0.8, rg, 3.6 * w); art(foot[0] - 3, 57, w > 1.1 ? ['.dssSs....', 'ddssSSSs..', 'dddddssSs.'] : ['.dssSs..', 'ddssSSs.', 'ddddssSs']); };
    const lBody = ({ n, h }, q, top, low, bias = 0.2) => lForm([[n[0] - 3, n[1] - 1], [n[0] + 3, n[1] - 1], [n[0] + top - 1, n[1] + 1], [n[0] + top, n[1] + 5], [h[0] + low, h[1] + 1], [h[0] - low, h[1] + 1], [n[0] - top, n[1] + 5], [n[0] - top + 1, n[1] + 1]], q, bias);
    const PAIN = ['KKKdsSSSSSSs', 'KddsKKsSsKKs', 'KdsdsKKSKKSs', 'KdsdKKsSsKKs', '.KddsSSdSSSs', '..ddsKKKKSs.', '..KddKMMKs..', '....dddss...'];
    const HAIR = ['...KKKKKK...', '.KKjjjjjKK..', 'KKjjjjjjjKK.', 'KKjjjjjjjjK.', 'KKKKKKKKKKK.'];
    const FACE = {
      lean: ['KKKdsSSSSSSs', 'KKdsKKKsKKKs', 'KdsddWKSdWKs', 'KdddsSSSSdSs', '.KdddsSSddSs', '..djsSKKKKs.', '..KdjsKWsS..', '....djdj....'], // hollow cheeks, one crooked tooth
      guard: ['KKKdsSSSSSSs', 'KKdKKKKsKKKs', 'KdsdWWKSWWKs', 'KdsdsSSSSsSs', '.KddsSddSSSs', '..dsKKKKKKs.', '..KdsssSSs..', '....dddss...'],
      aim: ['KKKdsSSSSSSs', 'KKdsKKKsKKKs', 'KdsdKKKSWWKs', 'KdsdsddSSsSs', '.KddsSSSdSSs', '..ddsSKKKs..', '..KddjjsSs..', '....dddss...'],
      ma: ['KKKdssssssss', 'KKddKKKsKKKs', 'KddKYYKKYYKs', 'KdddKggsKggs', '.KddsssddSss', '..ddsKKKss..', '..KddKKKds..', '....dddss...'],
    };
    const lHead = (P, who, f, dx = -5) => { lTube([add(P.n, 0, 2), add(P.n, 0.5, -2)], [5, 5], K4.skin, -0.3); const X = Math.round(P.n[0] + dx + (P.hx || 0)), Y = Math.round(P.n[1] - 13 + (P.hy || 0)); art(X, Y, [...HAIR, ...(f === 'hurt' && who !== 'ma' ? PAIN : FACE[who])]); return [X, Y]; };

    // -- weapons
    const lSpear = (c, g, back, front) => { const a = at(c, g, -back), t0 = at(c, g, front - 14), L = loc(t0, g); lTube([a, t0], [2.6, 2.6], K4.wood, 0.2); for (let i = 5; i < back + front - 18; i += 7) { const p = at(a, g, i); dot(p[0], p[1], 'P'); } const e = L(0, 0); lTube([L(-3, 0), L(-1, 0)], [4, 4], K4.red, 0); lTube([e, L(1.4, 0)], [3.4, 3.4], K4.gold, -0.2); lForm([L(0, -1), L(3, -3.6), L(6, -3.8), L(10, -2.4), L(14.6, 0), L(10, 2.4), L(6, 3.8), L(3, 3.6), L(0, 1)], K4.gold, 0.45); line(L(1, 0), L(10, 0), 'g'); };
    const lAxe = (p, g, side, z, haft, back, w = 2.8) => { // p: the hand; the boat-shaped blade hangs from the end of the haft
      const L = loc(at(p, g, haft), g, side); lTube([at(p, g, -back), at(p, g, haft + 2 * z)], [w, w + 0.4], K4.wood, 0.1); lForm([L(-2 * z, -1.5), L(2 * z, -1.5), L(2 * z, 4 * z), L(4.4 * z, 6.4 * z), L(8 * z, 7.4 * z), L(5 * z, 10.4 * z), L(0, 11.4 * z), L(-4.6 * z, 10 * z), L(-6.6 * z, 6.6 * z), L(-3 * z, 5.6 * z), L(-2 * z, 3.6 * z)], K4.gold, 0.1);
      for (const [u0, v0, u1, v1, c] of [[-1.8, 2.4, 1.8, 2.4, 'G'], [-4.4, 7.4, 4.8, 7.8, 'G'], [-4.2, 9.8, 0, 11, 'Y'], [0, 11, 4.6, 10, 'Y']]) line(L(u0 * z, v0 * z), L(u1 * z, v1 * z), c); if (z > 1.1) { const m = L(-0.4 * z, 5.2 * z); art(m[0] - 1, m[1] - 1, ['.Y.', 'YGY', '.Y.'], { cut: false }); }
    };
    const lBow = (p, g, drawn, bolt) => { // p: the trigger; a wooden stock, the bow turned towards us at its end
      const L = loc(p, g); const T = drawn ? L(3, -1) : L(11, -1); lTube([L(-9, 1.6), L(-3, 0.6), L(15, 0)], [4.6, 3.6, 3], K4.wood, 0.15);
      lTube([L(9.6, -11), L(12.6, -7), L(14.4, 0), L(12.6, 7), L(9.6, 11)], [1.8, 2.8, 3.6, 2.8, 1.8], K4.wood, 0.4); line(L(9, -11), T, 'w'); line(T, L(9, 11), 'w'); lTube([L(12.6, 0), L(15.6, 0)], [4.4, 4.4], K4.gold, 0.1); lTube([L(1, 0.4), L(3, 0.4)], [4, 4], K4.gold, 0);
      if (bolt) { line(L(3, -1.6), L(18, -1.6), 'w'); const e = L(18, -1.6); art(e[0] - 1, e[1] - 1, ['yG.', 'YYY', 'yG.'], { cut: false }); }
    };
    const lMist = f => { const k = f === 'idle2' ? 2 : f === 'hit' ? -2 : 0, blob = (x, y, w, h, d) => ell(x + k * d, y, w, h, [5, 6, 7], { cut: false }); // fox mist: flat wisps, each with a curl
      for (const [x, y, w, h, d] of [[17, 57.4, 9, 1.6, 1], [46, 57.6, 9, 1.4, -1], [32, 58.4, 5, 1, 1], [24, 54.8, 4.4, 1.2, 1], [41, 54, 3.6, 1, -1]]) blob(x, y, w, h, d);
      art(5 + k, 52, ['.WWw...', 'Ww.Ww..', 'w..vWw.', '.v..wWw', '.....wW'], { cut: false }); art(51 - k, 53, ['.wW..', 'wv.W.', '...Ww'], { cut: false }); };
    const DRAIN = { 28: 3, 29: 4, 30: 5, 31: 5, 5: 4, 6: 5, 7: 6, 9: 8, 10: 9, 11: 9, 25: 24, 26: 25, 27: 26, 14: 13, 15: 14, 18: 17, 19: 18, 21: 20, 22: 21 }; // the fox has drunk the colour
    const lDrain = () => { for (let k = 0; k < N * N; k++) if (DRAIN[ix[k]] !== undefined) ix[k] = DRAIN[ix[k]]; };

    // -- giáo binh
    const lGiao = ma => f => {
      let P = { idle: { h: [29, 44], n: [30, 31], a: [20, 58], b: [38, 58], c: [32, 41], g: -28, back: 26, front: 33 }, idle2: { h: [29, 44], n: [30, 32], a: [20, 58], b: [38, 58], c: [32, 42], g: -28, back: 26, front: 33 },
        wind: { h: [26, 45], n: [23, 32], a: [16, 58], b: [37, 58], c: [21, 37], g: -9, back: 20, front: 38 }, hit: { h: [19, 48], n: [27, 37], a: [4, 58], b: [36, 58], c: [34, 40], g: -2, back: 31, front: 29 },
        hurt: { h: [28, 45], n: [22, 33], a: [23, 58], b: [36, 58], c: [28, 44], g: -62, back: 15, front: 34, hx: -1 } }[f];
      if (ma && f.startsWith('idle')) { const d = f === 'idle2' ? 1 : 0; P = { h: [28, 45], n: [32, 33 + d], a: [22, 58], b: [36, 58], c: [28, 43 + d], g: 27, back: 26, front: 32, hx: 2, hy: 2, F: [42, 51 + d], N: [25, 46 + d] }; }
      if (ma && !P.F) { P.hx = 2; P.hy = 2; }
      const { n, h } = P, g = rad(P.g), sN = add(n, -6, 4), sF = add(n, 5, 4), N0 = P.N || at(P.c, g, f === 'hit' ? -6 : -8), F0 = P.F || at(P.c, g, 8), sway = f === 'idle2' ? 1 : f === 'hit' ? -2 : 0;
      lTube([add(h, -4, 1), add(h, -9 + sway, 5), add(h, -11 + sway, 10)], [4, 5, 3], K4.tan, 0.15); // the loincloth's tail
      lArm(sF, F0, { cuff: K4.red }); lLeg(add(h, 3, 0), P.b); lLeg(add(h, -3, 0), P.a);
      lBody(P, K4.skin, 7, 5); art(n[0] - 5, n[1] + 4, ['b.b.b.b.b.b', '.bnbnbnbnb.', '.d.bnbnb.d.', '..ddbnbdd..', '....dbd....', '..d..d..d..'], { cut: false }); // ribs, and the water-dragon's teeth in blue
      const y = Math.min(h[1] + 5, 55); lForm([[h[0] - 6, h[1] - 2], [h[0] + 6, h[1] - 2], [h[0] + 7, y], [h[0] - 7, y]], K4.tan, 0); lForm([[h[0] - 2, h[1]], [h[0] + 4, h[1]], [h[0] + 5, y + 6], [h[0], y + 4], [h[0] - 2, y + 5]], K4.tan, 0.2); lForm([[h[0] - 6, h[1] - 3], [h[0] + 6, h[1] - 3], [h[0] + 6, h[1]], [h[0] - 6, h[1]]], K4.red, -0.1);
      const X = Math.round(n[0] - 5 + (P.hx || 0)), Y = Math.round(n[1] - 13 + (P.hy || 0)); // cloth ends first, behind the skull
      lTube([[X + 1, Y + 4], [X - 5, Y + 3 + sway], [X - 10, Y + 7 + sway]], [3, 4, 2], K4.red, -0.25); lTube([[X + 1, Y + 4], [X - 4, Y + 7], [X - 6, Y + 13 + sway]], [3, 3.6, 2], K4.red, 0.1);
      lHead(P, ma ? 'ma' : 'lean', f); art(X - 1, Y - 1, ['....mrrRr....', '..mrrRRRRr...', '.mrrRrrrRRr..', '.mrmmrrRrrmr.', 'MmrrrrmmrRRr.', 'MMmmrRRrrmmrr', '.MMmmmrrrrRr.']); art(X - 2, Y + 3, ['mr.', 'rRm', 'mm.']);
      lSpear(P.c, g, P.back, P.front); if (!P.F) lHand(F0); lArm(sN, N0, { w: 4.6, band: K4.red, ink: 1 }); if (ma) { lDrain(); glow(P, X, Y); lMist(f); }
    };
    const glow = (P, X, Y) => { for (const x of [4, 8]) { dot(X + x, Y + 7, 'Y'); dot(X + x + 1, Y + 7, 'W'); dot(X + x, Y + 8, 'y'); dot(X + x + 1, Y + 8, 'y'); } };

    // -- nỏ binh
    const lNo = ({ duc, ma } = {}) => f => {
      const d = f === 'idle2' ? 1 : 0; let P = { idle: { h: [26, 49], n: [29, 38 + d], p: [36, 47 + d], g: 14 }, wind: { h: [25, 49], n: [27, 37], p: [35, 38], g: -3 }, hit: { h: [23, 49], n: [21, 38], p: [33, 37], g: -26 }, hurt: { h: [25, 49], n: [20, 38], p: [34, 47], g: 34, hx: -1 } }[f === 'idle2' ? 'idle' : f];
      if (ma && f.startsWith('idle')) P = { h: [26, 49], n: [30, 40 + d], p: [37, 48], g: 22, hx: 2, hy: 1 }; else if (ma) { P.hx = 2; P.hy = 1; }
      const { n, h } = P, g = rad(P.g), L = loc(P.p, g), F0 = L(8, 1), N0 = L(-3, 2), shot = f === 'hit' || f === 'hurt';
      lArm(add(n, 5, 4), F0, { s: 1 }); lLeg(add(h, 4, 0), [40, 58]); lLeg(add(h, -2, 1), [15, 58], { knee: [h[0] - 1, 56] });
      lBody(P, K4.skin, 6, 5); lForm([[h[0] - 6, h[1] - 2], [h[0] + 6, h[1] - 2], [h[0] + 8, h[1] + 4], [h[0] + 1, h[1] + 8], [h[0] - 6, h[1] + 6]], duc ? K4.ind : K4.tan, 0, duc ? (x, y) => (y === h[1] + 4 ? 14 : undefined) : undefined);
      // cape: a thatch of palm leaves, or the house's indigo cloth
      const b = [n[0] - 12, h[1] + 5], C0 = [[n[0] - 3, n[1]], [n[0] + 4, n[1] + 1], [n[0] + 5, n[1] + 6], [n[0] - 1, n[1] + 10], [h[0] - 4, h[1] + 4], b, [n[0] - 11, n[1] + 7]];
      if (duc) lForm(C0, K4.ind, 0, (x, y) => { const e = (x - b[0]) * 0.25 + y - b[1]; return e > -1.4 && e < 0.4 ? 14 : undefined; });
      else for (const [x, y, a, l, q] of [[-5, 8, 112, 12, 0], [-8, 7, 128, 12, 0], [-9, 5, 146, 11, 1], [-1, 6, 100, 9, 0], [-4, 4, 118, 11, 1], [-6, 2, 142, 11, 1], [3, 2, 82, 7, 1], [-1, 1, 104, 8, 1]]) { const s = [n[0] + x, n[1] + y], gg = rad(a), K = loc(s, gg); lForm([K(0, -1.6), K(l * 0.5, -2.6), K(l, -0.4), K(l * 0.8, 0.6), K(l * 0.95, 1.4), K(l * 0.5, 2.4), K(0, 1.6)], q ? K4.palm : K4.leaf, 0.2); line(K(1, 0), K(l - 3, 0), q ? 'f' : 'P'); } // palm leaves, tied in rows
      const [X, Y] = lHead(P, ma ? 'ma' : f === 'wind' ? 'aim' : 'lean', f);
      const hat = [[X - 6, Y + 4], [X - 1, Y], [X + 5, Y - 5], [X + 7, Y - 5], [X + 13, Y], [X + 18, Y + 4], [X + 12, Y + 5.6], [X, Y + 5.6]], ribs = (x, y) => { const u = (x - X - 6) / Math.max(1.5, y - Y + 6); return Math.abs(u * 3 - Math.round(u * 3)) < 0.17 && y > Y - 3 ? 27 : undefined; };
      lForm(hat, duc ? K4.ind : K4.straw, 0.15, (x, y) => (y >= Y + 5 ? (duc ? 13 : 24) : y === Y + 4 ? (duc ? 14 : 25) : duc ? undefined : ribs(x, y))); // the palm-leaf hat
      if (duc) lBird(X - 2, Y - 10);
      else for (const [x, y] of [[-4, 6], [-1, 6], [13, 6], [16, 6]]) dot(X + x, Y + y, 'p');
      lBow(P.p, g, !shot, !shot); lHand(F0); lArm(add(n, -5, 4), N0, { w: 4.4, band: duc ? K4.gold : undefined, ink: !duc }); if (ma) { lDrain(); glow(P, X, Y); lMist(f); }
    };
    const lBird = (x, y) => art(x, y, ['.......yY........', '..yY....yYYy.....', '...yYy..yYKYYYYyg', 'yy..yYYyYYy......', '.yYYYYYYYYg......', 'yY.gyYYYYg.......', '.....gGGg........']); // a Lạc bird in flight, the crest of the house

    // -- cận vệ
    const lShield = (c, tilt, duc, z = 1) => { const L = loc(c, rad(90 + tilt)), hw = 8 * z, hh = 16; lForm([L(-hh, -hw + 1), L(-hh, hw - 1), L(-hh + 1.5, hw), L(hh - 1.5, hw), L(hh, hw - 1), L(hh, -hw + 1), L(hh - 1.5, -hw), L(-hh + 1.5, -hw)], duc ? K4.ind : K4.wood, 0, (x, y) => {
        const dx = x - c[0], dy = y - c[1], a = rad(tilt), v = dx * Math.cos(a) + dy * Math.sin(a), u = -dx * Math.sin(a) + dy * Math.cos(a), r = Math.hypot(u, v), lit = v - u > 0, e = Math.min(hw - Math.abs(v), hh - Math.abs(u));
        if (e < 1.7) return lit ? 15 : 14; if (e < 2.7) return 12; if (r < 6.4) return r > 5.4 ? (lit ? 15 : 13) : r > 4.4 ? 12 : r < 1.5 ? 15 : Math.cos(Math.atan2(u, v) * 6) > 0.2 ? 14 : 13;
        if (r < 7.4) return duc ? 16 : 24; const su = Math.abs(Math.abs(u) - 10.6), sv = Math.abs(Math.abs(v) - 3); if (su < 1 && sv < 1) return u < 0 || lit ? 15 : 14; // studs
        const wv = (Math.round(u) + (Math.round(v / 2) & 1) * 2 + 80) % 4; return duc ? (wv === 0 ? 16 : 17) : wv < 1 ? 24 : wv < 3 ? 26 : 25; }); };
    const lVe = duc => f => {
      const P = { idle: { h: [27, 44], n: [28, 30], a: [19, 58], b: [36, 58], S: [43, 42], t: 0, N: [12, 42], g: -108 }, idle2: { h: [27, 44], n: [28, 31], a: [19, 58], b: [36, 58], S: [43, 42], t: 0, N: [12, 43], g: -108 },
        wind: { h: [25, 46], n: [25, 33], a: [16, 58], b: [36, 58], S: [42, 33], t: -10, N: [10, 36], g: -128 }, hit: { h: [24, 47], n: [31, 35], a: [9, 58], b: [38, 58], S: [53, 38], t: 9, N: [17, 45], g: -126 }, hurt: { h: [27, 46], n: [22, 32], a: [21, 58], b: [36, 58], S: [41, 44], t: 16, N: [12, 43], g: -124, hx: -1 } }[f];
      const { n, h } = P, cloth = duc ? K4.ind : K4.red, sN = add(n, -7, 4);
      lArm(add(n, 6, 4), add(P.S, -4, 1), { cuff: K4.gold }); lLeg(add(h, 4, 0), P.b, { w: 1.05 }); lLeg(add(h, -4, 0), P.a, { w: 1.05 });
      const y = Math.min(h[1] + 8, 55); lForm([[h[0] - 7, h[1] - 2], [h[0] + 7, h[1] - 2], [h[0] + 8, y], [h[0] - 9, y]], cloth, 0, (x, yy) => (yy === y - 1 ? 14 : duc && yy === y - 3 ? 13 : undefined));
      lBody(P, K4.skin, 8, 6); lForm([[n[0] - 6, n[1] + 1], [n[0] + 6, n[1] + 1], [n[0] + 7, n[1] + 5], [n[0] + 6, n[1] + 11], [n[0] - 6, n[1] + 11], [n[0] - 8, n[1] + 5]], K4.plate, 0.1, (x, y) => (y === n[1] + 11 ? 14 : undefined)); const cx = Math.round(n[0] + 1), cy = n[1] + 6; art(cx - 4, cy - 4, ['..yyyyy..', '.yGGGGGy.', 'yGGyYyGGy', 'yGyGYGyGy', 'yGYYWYYGy', 'yGyGYGyGy', 'yGGyYyGGy', '.yGGGGGy.', '..yyyyy..'], { cut: false }); // the breastplate, a drum star
      lForm([[h[0] - 7, h[1] - 3], [h[0] + 7, h[1] - 3], [h[0] + 7, h[1]], [h[0] - 7, h[1]]], duc ? K4.gold : K4.wood, 0);
      const X = Math.round(n[0] - 6 + (P.hx || 0)), Y = n[1] - 13;
      if (!duc) for (const [x, a, l, q] of [[1, -122, 8, K4.wood], [4, -104, 10, K4.white], [7, -84, 10, K4.white], [10, -62, 8, K4.wood]]) { const p = [X + x, Y + 3], e = at(p, rad(a), l); lTube([p, at(p, rad(a), l * 0.6), e], [2, 3.4, 2], q, 0.3); dot(e[0], e[1], 'r'); }
      lHead(P, 'guard', f, -6); art(X - 1, Y + 2, duc ? ['.nbbbbbbbbb..', 'nbbbBbbbBbbb.', 'GyYyyYyyYyyYg', 'GGgggggggggg.'] : ['.mrrrrrrrrr..', 'GyYyyYyyYyyYg', 'GGgggggggggg.']); if (duc) { lForm([[X, Y + 3], [X + 3, Y - 1], [X + 8, Y - 1], [X + 11, Y + 3]], K4.ind, 0.2); lBird(X - 2, Y - 6); }
      const axe = () => lAxe(P.N, rad(P.g), 1, 0.95, 15, 6); axe(); lShield(P.S, P.t, duc); lArm(sN, P.N, { w: 5, band: K4.gold, cuff: duc ? K4.ind : K4.wood });
    };

    // -- thủ lĩnh cướp
    const TIGER = (x, y) => { const s = (y * 2 + x + Math.round(Math.sin(x * 0.8) * 1.4) + 80) % 9; return s < 3 ? 0 : undefined; };
    const lCuop = f => {
      const P = { idle: { h: [30, 41], n: [31, 24], a: [19, 58], b: [41, 58], c: [38, 40], g: -78, haft: 27 }, idle2: { h: [30, 41], n: [31, 25], a: [19, 58], b: [41, 58], c: [38, 41], g: -78, haft: 27 },
        wind: { h: [31, 44], n: [31, 30], a: [19, 58], b: [44, 58], c: [28, 12], g: 176, haft: 17 }, hit: { h: [22, 46], n: [28, 33], a: [7, 58], b: [37, 58], c: [37, 40], g: 8, haft: 12 }, hurt: { h: [31, 43], n: [25, 27], a: [22, 58], b: [41, 58], c: [35, 43], g: 26, haft: 13, hx: -1 } }[f];
      const { n, h } = P, g = rad(P.g), sN = add(n, -10, 5), sF = add(n, 9, 5), N0 = at(P.c, g, f === 'wind' ? 11 : f === 'hit' ? -7 : -6), F0 = at(P.c, g, f === 'wind' ? -11 : f === 'hit' ? 3 : 5), sway = f === 'idle2' ? 1 : 0, o = { w: 6, l: f === 'wind' ? 9.8 : 9, big: 1 };
      const axe = () => lAxe(P.c, g, f === 'hurt' || f === 'wind' ? -1 : 1, 1.45, P.haft, f === 'hit' ? 16 : f === 'wind' ? 17 : 15, 3.6);
      lTube([add(h, -6, 0), add(h, -14 + sway, 6), add(h, -15 + sway, 12), add(h, -19 + sway, 14)], [3, 3.4, 3, 2.4], K4.tiger, 0, (x, y) => ((x + y) % 5 < 2 ? 1 : undefined)); // the tiger's tail
      if (f === 'wind') axe(); lArm(sF, F0, { ...o, cuff: K4.iron, s: f === 'wind' ? 1 : 1 }); lLeg(add(h, 6, 0), P.b, { l: 10, w: 1.3 }); lLeg(add(h, -5, 0), P.a, { l: 10, w: 1.3 });
      const y = Math.min(h[1] + 7, 54); lForm([[h[0] - 10, h[1] - 2], [h[0] + 10, h[1] - 2], [h[0] + 11, y], [h[0] - 11, y]], K4.wood, -0.15); lForm([[h[0] - 3, h[1]], [h[0] + 5, h[1]], [h[0] + 6, y + 6], [h[0] + 1, y + 4], [h[0] - 3, y + 6]], K4.wood, 0.2);
      lBody(P, K4.skin, 12, 9); art(n[0] - 7, n[1] + 5, ['d.............d', '.dd....d....dd.', '..ddddd.ddddd..', '.......d.......', '....d..d..d....', '.......d.......', '....d..d..d....'], { cut: false }); line([n[0] + 2, n[1] + 3], [n[0] + 7, n[1] + 11], 'm'); for (const i of [0, 1, 2]) line([n[0] + 2 + i * 2, n[1] + 6 + i * 2], [n[0] + 5 + i * 2, n[1] + 4 + i * 2], 'm'); // an old stitched wound
      lForm([[n[0] - 12, n[1] + 1], [n[0] - 4, n[1] - 1], [n[0] + 1, n[1] + 6], [h[0] + 9, h[1] - 3], [h[0] + 7, h[1] + 2], [h[0] - 8, h[1] + 7], [n[0] - 12, n[1] + 12]], K4.tiger, 0.05, TIGER);
      lForm([[h[0] - 10, h[1] - 3], [h[0] + 10, h[1] - 3], [h[0] + 10, h[1] + 1], [h[0] - 10, h[1] + 1]], K4.wood, 0); art(h[0], h[1] - 3, ['.yYy.', 'yGgGy', 'YgYgY', 'yGgGy', '.yyy.']);
      lTube([add(n, 0, 2), add(n, 1, -3)], [8, 7], K4.skin, -0.3); const X = Math.round(n[0] - 7 + (P.hx || 0)), Y = n[1] - 14, pain = f === 'hurt', roar = f === 'hit' || f === 'wind';
      lTube([[X + 3, Y + 1], [X - 1, Y - 3], [X - 5, Y - 1 + sway]], [4, 5, 2.4], K4.black, 0.2); // top-knot
      art(X, Y, ['...KKKKKKKK...', '.KKjjjijjjKK..', 'KKjjjiijjjjKK.', 'KKKKKKKKKKKKK.', 'KKKdsSSSMSSSs.', pain ? 'KKdsKKSSMKKSs.' : 'KKdKKKKSMKKKs.', pain ? 'KddsSKKSKKSSs.' : 'KdsdWWKsMWKSs.', pain ? 'KdsdKKSSsKKSSs' : 'KdsdssSSSMSSSs', '.KddsSSddSMSs.', '.KjjKKKKKKKjs.', roar ? '.KjKWWMMWWKjj.' : pain ? '.KjjKWWWWKjj..' : '.KjjKWKKKKjj..', roar ? '..KjKMMMMKjK..' : '..KjjjKKjjjK..', '..KKjjjjjjK...', '....KKjjKK....']);
      if (f !== 'wind') { axe(); lHand(F0, 1); } lArm(sN, N0, { ...o, cuff: K4.iron, s: f === 'wind' ? -1 : 1 }); if (f === 'wind') lHand(F0, 1);
      art(n[0] - 16, n[1] - 1, ['.KK.....KK.', 'KygKyyyKgyK', 'KyyyKyKyyyK', 'gyKKyyyKKyg', 'gyWKyYyWKyg', '.gyyWKWyyg.', '.KgWWKWWgK.', '..KMWMWMK..']);
      if (f === 'hit') { for (const [x, yy, r] of [[38, 58, 2.2], [61, 57.5, 2.4], [43, 53, 1.3], [61, 52, 1.2]]) lForm(ring(x, yy, r, r * 0.8), [24, 24, 25, 26], 0.1); }
    };
    for (const [k, fn] of Object.entries({ giao: lGiao(), no: lNo(), ve: lVe(), cuop: lCuop, veduc: lVe(true), noduc: lNo({ duc: true }), giaoma: lGiao(true), noma: lNo({ ma: true }) })) FIGURE[k] = f => { fn(f); ix.fill(-1, 60 * N); }; // nothing below the ground line
  }
  // ==== CH1 LINH END ====
  // ==== CH1 TRUM: Dực and Bà Mo in battle, Hồ Tinh, her tails, two portraits ====
  // This block's own kit. The engine mirrors these four, so here the moon stands at the upper RIGHT and lands on the upper left.
  const trumSeam = c => (c >= 32 ? 33 : c < 4 ? 0 : c < 8 ? 12 : c >> 2 << 2), trumFur = [13, 5, 6, 7], trumFar = [12, 13, 14, 5], trumTip = [8, 8, 9, 10], trumGold = [12, 13, 14, 14], trumCloth = [4, 5, 6, 7];
  function trumRel(m, q, { bias = 0, fn, seam = trumSeam } = {}) { // relief(), lit from the right; q may be a ramp or (x, y) → ramp
    const D = new Map(), get = k => D.get(k) || 0; for (const k of m) D.set(k, 1); for (let r = 1; r < 4; r++) { const up = []; for (const k of m) if (get(k) === r && get(k - 1) >= r && get(k + 1) >= r && get(k - N) >= r && get(k + N) >= r) up.push(k); up.forEach(k => D.set(k, r + 1)); }
    let x0 = N, x1 = 0, y0 = N, y1 = 0; for (const k of m) { const x = k % N, y = k / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (seam) for (const k of m) for (const d of [-1, 1, -N, N]) { const j = k + d; if (!m.has(j) && ix[j] >= 0) ix[j] = seam(ix[j]); }
    for (const k of m) { const x = k % N, y = k / N | 0, c = fn && fn(x, y); if (c >= 0 && c !== undefined) { ix[k] = c; continue; }
      const v = ((get(k - 1) - get(k + 1)) * 0.5 + (get(k + N) - get(k - N)) * 0.6) * (1.2 - get(k) * 0.16) * 0.6 - ((x1 - x) / (x1 - x0 + 1) + (y - y0) / (y1 - y0 + 1) - 1) * 0.45 + bias, r = typeof q === 'function' ? q(x, y) : q; ix[k] = r[v > 0.85 ? 3 : v > 0.16 ? 2 : v > -0.42 ? 1 : 0]; }
  }
  function trumForm(p, q, o) { const m = new Set(); for (let y = 0; y < N; y++) { const xs = []; for (let i = 0; i < p.length; i++) { const [ax, ay] = p[i], [bx, by] = p[(i + 1) % p.length]; if (ay <= y && by > y || by <= y && ay > y) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x <= Math.min(N - 1, Math.round(xs[i + 1])); x++) m.add(y * N + x); } trumRel(m, q, o); }
  function trumTube(pts, w, q, o = {}) { const m = new Set(); for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - ax - dx * u, y - ay - dy * u) <= (w[i] + (w[i + 1] - w[i]) * u) / 2) m.add(y * N + x); } } trumRel(m, q, { bias: 0.15, ...o }); }
  function trumTail(p, W, { q = trumFur, root = trumGold, tip = 0.7, a = 0.22, thin = 0.34, rag = 0, fat = 0.62, end = 1.9, fur = 0, fn, floor = 59 } = {}) { // a fox tail along a curve: gold at the root, white in the brush, dark red at the point
    const c = monCurve(p, 12), l = [0], e = c.length - 1; for (let i = 1; i <= e; i++) l.push(l[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const L = l[e], m = new Set(), I = new Map();
    for (let y = 0; y <= floor; y++) for (let x = 0; x < N; x++) { let b = 1e9, i = 0; for (let k = 0; k <= e; k++) { const d = (x - c[k][0]) ** 2 + (y - c[k][1]) ** 2; if (d < b) { b = d; i = k; } } if (b > W * W) continue;
      const s = l[i] / L, A = c[Math.max(0, i - 1)], B = c[Math.min(e, i + 1)], d = ((B[0] - A[0]) * (y - c[i][1]) - (B[1] - A[1]) * (x - c[i][0])) / (Math.hypot(B[0] - A[0], B[1] - A[1]) || 1);
      const w = W / 2 * (s < fat ? thin + (1 - thin) * Math.sin(s / fat * Math.PI / 2) : 1 - ((s - fat) / (1 - fat)) ** end * 0.96) + (rag && s < 0.94 ? rag * ((l[i] + (d > 0 ? 4 : 0)) % 8 / 8 - 0.3) : 0); if (Math.sqrt(b) > Math.max(0.6, w)) continue; const k = y * N + x; m.add(k); I.set(k, { s, u: d / w, l: l[i], d }); }
    trumRel(m, (x, y) => { const g = I.get(y * N + x), z = g.s + (Math.round(Math.abs(g.d)) & 1 ? 0.05 : 0) - Math.abs(g.u) * 0.07; return z > tip ? trumTip : z < a ? root : q; }, { bias: 0.12, fn: fn && ((x, y) => fn(I.get(y * N + x))) });
    if (fur) for (const [k, g] of I) { const z = (g.l + Math.abs((g.d + 38) % 7 - 3.5) * 1.6 + 40) % fur, v = ix[k]; if (z < 1.2 && Math.abs(g.u) < 0.88) ix[k] = v === 5 ? 13 : v & 3 ? v - 1 : v; else if (z > fur - 1.1 && g.u < 0.3 && g.s < 0.95 && (v === 5 || v === 6 || v === 9)) ix[k] = v + 1; } // locks laid over locks
    return c;
  }
  function trumFire(x, y, s = 0, big = 1) { art(x - 4, y - 9, big ? [['....f....', '....e....', '...fe..f.', '.f.feef..', '..feEef..', '..eEWEef.', '.feEWWEf.', '.feWWWEf.', '..eEWEe..', '...fef...'], ['...f.....', '...ef....', '.f.eef...', '...eEe.f.', '..feEEf..', '.feEWEe..', '.feWWWEf.', '.feEWWEf.', '..eEWEe..', '...fef...']][s] : ['.........', '.........', '.........', '....f....', '....ef...', '...eEe...', '...EWE...', '...eEe...']); } // ma trơi: a cold green grave light
  const trumSpiral = (x, y, big) => art(x, y, big ? ['..rrrr..', '.r....r.', 'r..rr..r', 'r.r..r.r', 'r.r.rr.r', 'r..r...r', '.r....r.', '...rrr..'] : ['.rrr.', 'r...r', 'r.r.r', 'r.rr.', '.r...'], { cut: false });

  FIGURE.hotinh = f => { // the nine-tailed fox of Hồ Tây: her tails stand round her like the rays of a drum's sun
    const P = {
      idle: { b: [24, 46], k: 4, T: [[3, 53], [2, 42], [2, 31], [6, 20], [13, 10], [23, 4], [34, 2], [45, 4], [55, 10]], r: [22, 49], c: [37, 43], H: [35, 19], F: [37, 43], m: 0 },
      idle2: { b: [24, 46], k: -1, T: [[3, 55], [2, 45], [2, 34], [4, 23], [10, 12], [19, 5], [30, 2], [41, 3], [52, 8]], r: [22, 49], c: [37, 43], H: [35, 20], F: [37, 43], m: 0 },
      wind: { b: [17, 46], k: [2, 1, 0, -1, -3, -5, -8, -10, -11], T: [[2, 42], [2, 31], [5, 20], [11, 11], [20, 4], [31, 2], [43, 3], [54, 10], [60, 20]], r: [18, 49], c: [33, 47], H: [30, 30], F: [34, 42], m: 0 },
      hit: { b: [15, 44], k: [1, 1, 2, 2, 3, 3, 4, 4, 4], T: [[2, 50], [2, 40], [3, 30], [6, 20], [12, 11], [20, 4], [30, 2], [40, 4], [49, 11]], r: [16, 47], c: [31, 44], H: [24, 23], F: [35, 42], m: 1, back: 1 },
      cast: { b: [14, 46], k: [0, 0, 0, -2, -5, -8, -11, -13, -12], T: [[2, 25], [5, 14], [13, 5], [24, 2], [36, 2], [48, 3], [59, 9], [62, 21], [61, 32]], r: [17, 49], c: [33, 48], H: [27, 34], F: [34, 43], m: 1 },
      hurt: { b: [22, 47], k: 8, T: [[8, 57], [2, 50], [3, 38], [3, 25], [10, 15], [21, 11], [36, 4], [50, 5], [60, 14]], r: [20, 49], c: [31, 42], H: [24, 16], F: [35, 43], m: 2 } }[f], { r, c, H, F } = P;
    const bend = (a, b, k) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [a[0] + dx * 0.5 - dy / l * k, a[1] + dy * 0.5 + dx / l * k]; };
    for (const i of [1, 3, 5, 7, 0, 8, 2, 6, 4]) { const t = P.T[i], back = i & 1, a = [P.b[0] + (i - 4) * 0.7, P.b[1]]; trumTail([a, bend(a, t, P.k[i] ?? P.k), t], back ? 8 : 9, back ? { q: trumFar, root: [12, 12, 13, 14], tip: 0.74 } : { tip: 0.74 }); }
    const paw = (x, far) => art(x - 2, 56, far ? ['.mmm..', '.mmmm.', 'MmmmmM'] : ['.mrr..', 'mmrrr.', 'mmrmrr', 'MMkMkM'].slice(0, 4));
    const fore = (x, far) => { trumTube([[c[0] + (far ? 5 : 1), c[1] + 2], [x - (far ? 0 : 1), 51], [x, 57]], [7, 4.4, 3.4], (X, Y) => (Y > 51 + (X & 1) ? trumTip : far ? trumFar : trumFur)); paw(x, far); };
    fore(F[1], true); if (P.back) { trumTube([[r[0], r[1] + 2], [10, 53], [6, 57]], [8, 5, 3.4], (X, Y) => (Y > 53 ? trumTip : trumFar)); paw(6, true); }
    trumForm([[r[0] - 6, r[1] - 7], [r[0] + 2, r[1] - 10], [c[0] - 4, c[1] - 7], [c[0] + 5, c[1] - 6], [c[0] + 7, c[1] + 2], [c[0] + 2, c[1] + 7], [r[0] + 8, r[1] + 6], [r[0] - 4, r[1] + 7]], trumFur, { bias: 0 });
    trumForm([[r[0] - 6, r[1] + 9], [r[0] - 9, r[1] + 3], [r[0] - 8, r[1] - 4], [r[0] - 3, r[1] - 9], [r[0] + 4, r[1] - 8], [r[0] + 9, r[1] - 3], [r[0] + 11, r[1] + 3], [r[0] + 7, r[1] + 9]], trumFur, { bias: 0.05 }); trumTube([[r[0] - 3, 57], [r[0] + 9, 57]], [5, 4], (X) => (X > r[0] + 2 ? trumTip : trumFur)); trumSpiral(r[0] - 4, r[1] - 5, true);
    fore(F[0], false);
    trumTube([[c[0], c[1] - 1], [H[0] + 8, H[1] + 13]], [12, 9], trumFur); // neck
    const x = c[0], y = c[1]; trumForm([[H[0] + 5, H[1] + 13], [H[0] + 15, H[1] + 15], [x + 8, y - 3], [x + 10, y + 1], [x + 6, y + 2], [x + 6, y + 7], [x + 2, y + 4], [x, y + 9], [x - 2, y + 4], [x - 6, y + 6], [x - 5, y]], [5, 6, 7, 7], { bias: 0.25 });
    const top = ['.....k......k...............', '....kwk....kWk..............', '....kMwk...kWWk.............', '....kMmk..kWmWk.............', '....kmmwkkkWmmWk............', '....kvmmwwWWrmmWk...........', '...kvwwwWWWWWrmWWk..........', '..kvwwWWWWWWWWWWWWkk........', '.kvwwWWrrrWWWWWWWWWWkk......', '.kvwWWrWkkkWWWWWWrWWWWkk....', 'kvwwWWrWkYYkkWWWWWrrWWWWkkk.', 'kvwwWWrWkYkYYkkWWWWWWWWWwkkk', 'kvwwWWWrWkkYYYkrWrWWWWWWwwkk', '.kvwwWWWrrWkkkkrWWWWWWwwwkk.'];
    art(H[0], H[1], [[...top, '.kvvwwWWWWWWrrrWWwkkkkkkkk..', '..kvvwwWWWWWwwkkkkWkkWk.....', '...kkvwwwWWWwkWkkWkkk.......', '.....kkvvwwwwwkkkkk.........', '.......kkkkkkkk.............'],
      [...top, '.kvwwwWWWWWWrrrwwWkWkkWkk...', '..kvwwwWWWWWwkWkWkkkkkkk....', '..kvvwwwWWWWwkkMmmrrk.......', '...kvvwwwWWWwkMmrrRRk.......', '...kkvvwwwWWwkkkmrRRkWk.....', '.....kkvvwwwWWwkWkkkWk......', '.......kkvvvwwwwwwwwk.......', '.........kkkkkkkkkkk........'],
      ['............................', '............................', 'kkk..kkkk...................', 'kwwkkkWWWkk.................', '.kwMMkkWmmWWkkk.............', '..kwwmMkWWmmWWWkk...........', '...kkwwwWWWWWWWWWkk.........', '..kvwwWWWrrrWWWWWWWkkkk.....', '..kvwWWWrWWkWWWWrWWWWWwkkkk.', '.kvwWWWrWWWWkkWWWrrWWWWWwkKk', '.kvwWWrWWkkkkWWWWWWWWWWwwkk.', 'kvwwWWWrrWWWWWWwwWkWkkWkkk..', 'kvwwWWWWrrrWWWkkWkkkkkk.....', '.kvwwwWWWWWWwkMMmrrk........', '.kvwwwWWWWWWwkMmrRRrk.......', '..kvvwwwWWWWwkkmmrRRkk......', '...kkvvwwwWWWwkWkkkkWk......', '.....kkvvvwwwwwwwwwkk.......', '.......kkkkkkkkkkkk.........']][P.m]);
    trumSpiral(c[0] - 4, c[1] - 3, false);
    if (f === 'hit') trumFire(57, 44, 0); if (f === 'wind') trumFire(59, 52, 1, 0); if (f === 'cast') trumFire(58, 58, 1);
  };

  FIGURE.duoi = f => { // one of her tails, reared out of the ground like a cobra
    const P = { idle: [[28, 60], [24, 52], [19, 43], [24, 31], [36, 21], [55, 28]], idle2: [[28, 60], [25, 52], [18, 43], [21, 31], [33, 20], [53, 25]], wind: [[28, 60], [29, 52], [23, 44], [13, 35], [14, 22], [32, 17]], hit: [[28, 60], [23, 50], [22, 37], [35, 28], [49, 32], [57, 47]], hurt: [[28, 60], [31, 52], [30, 41], [20, 33], [9, 36], [4, 49]] }[f];
    art(14, 51, ['..kk..................kk....', '.kOPkk....kk........kkoPk...', '.kPopPkk.kPPk.....kkPooPk...', '..kPpPPkkkkkkkkkkkkPPppkkk..', '.kkkPPkkkkkkkkkkkkkkPPkkPPk.', 'kPPkkkkkkkkkkkkkkkkkkkkPopPk']); // the ground stands up in plates
    const c = trumTail(P, 16.5, { tip: 0.7, a: 0.15, thin: 0.5, rag: 3, fat: 0.46, end: 1.3, fur: 9 });
    art(17, 56, ['...kk.........kk......', 'kkkOPkk....kkkOPkk.kk.', 'kPOoopPkkkkPPOoopPkoPk', '.PPppPPPPPPPPPppPPPPP.']); // broken earth in front
    const e = c[c.length - 1], b = c[Math.round(c.length * 0.86)]; if (f !== 'hurt') trumFire(b[0] + (f === 'hit' ? 5 : -1), b[1] - (f === 'hit' ? 4 : 7), 1, 0); trumFire(Math.min(59, e[0] + (f === 'hurt' ? 0 : 1)), e[1] + (f === 'hit' ? 5 : 0), f === 'idle2' || f === 'hit' ? 1 : 0, f === 'hurt' ? 0 : 1);
  };

  const trumMitt = p => art(p[0] - 2, p[1] - 2, ['.Ss.', 'sSSs', 'sSSd', '.dd.']);
  function trumBlade(p, deg, l) { // a Đông Sơn short sword: leaf blade, a mid rib, a bar guard, a flat pommel
    const g = rad(deg), v = g + Math.PI / 2, q = (d, w) => at(at(p, g, d), v, w); trumTube([q(-4, 0), q(3, 0)], [2.4, 2.4], R4.wood); trumTube([q(-5, -1.4), q(-5, 1.4)], [2, 2], R4.gold); trumForm([q(3, -1.6), q(l * 0.5, -1.7), q(l * 0.72, -2.6), q(l + 3, 0), q(l * 0.72, 2.6), q(l * 0.5, 1.7), q(3, 1.6)], [12, 13, 14, 15], { bias: 0.1 }); line(q(5, 0), q(l, 0), 'Y'); trumTube([q(3, -2.8), q(3, 2.8)], [2.2, 2.2], R4.gold); }
  FIGURE.bduc = f => { // Quan lang Dực under her spell: blank gold eyes, a white wisp for a collar
    const P = pose(f, { idle: { n: [31, 30], h: [30, 45], a: [23, 58], b: [39, 58], N: [41, 43], F: [44, 37], g: -62 }, idle2: { n: [31, 31], h: [30, 45], a: [23, 58], b: [39, 58], N: [41, 44], F: [44, 38], g: -60 }, wind: { N: [13, 28], F: [40, 36], g: -128 }, hit: { N: [44, 39], F: [22, 44], g: 8 }, hurt: { N: [17, 45], F: [34, 40], g: 130, hx: -1 }, down: { h: [28, 50], n: [32, 38], a: [17, 58], b: [38, 58], N: [30, 54], F: [41, 48], hx: 4, hy: 4 } }[f]), { n, h } = P, sN = add(n, -7, 4), sF = add(n, 6, 4), w = f === 'idle2' ? 1 : 0, low = f === 'down';
    const e = f === 'hit' ? [3, 50] : f === 'wind' ? [10, 55] : f === 'hurt' ? [6, 47] : [h[0] - 17 - w, 57]; trumForm([add(n, -9, 2), add(n, 5, 1), [h[0] + 2, h[1]], [h[0] - 5, h[1] + 8], add(e, 9, 0), add(e, 6, -4), add(e, 4, 2), add(e, 2, -4), add(e, -1, 0), [(n[0] + e[0]) / 2 - 7, (n[1] + e[1]) / 2 - 1]], R4.red, { bias: -0.1 }); // the cape, torn into points
    const armT = (s, p, k, W) => { const j = joint(s, p, 6.8, 6.8, k); trumTube([s, j, p], [W + 1, W, W - 1], (x, y) => (Math.hypot(x - p[0], y - p[1]) < 6 ? R4.gold : R4.ind), { bias: 0.2 }); trumMitt(p); };
    armT(sF, P.F, 1, 4.4);
    const legT = (hip, foot, kneel) => { const k = kneel ? [hip[0] - 1, 56] : joint(hip, foot, 8.9, 8.9, -1); trumTube([hip, k, add(foot, 0, -2)], [7, 5.6, 3.6], R4.skin, { bias: 0.1 }); trumTube([[k[0] * 0.5 + foot[0] * 0.5, k[1] * 0.5 + (foot[1] - 2) * 0.5], add(foot, 0, -4)], [4.8, 4.2], R4.gold); art(foot[0] - 3, 57, ['.dsSs...', 'dssSSSs.', 'ddddssSs']); };
    legT(add(h, 4, 0), P.b); legT(add(h, -4, 0), P.a, P.kneel);
    const s = Math.min(h[1] + 8, 57); trumForm([[h[0] - 6, h[1] - 3], [h[0] + 6, h[1] - 3], [h[0] + 10, s - 1], [h[0] + 4, s - 3], [h[0], s + 1], [h[0] - 5, s - 2], [h[0] - 10, s]], R4.ind, { bias: 0.1 }); line([h[0] - 9, s - 1], [h[0] - 5, s - 3], 'y'); line([h[0] - 5, s - 3], [h[0], s], 'y'); line([h[0], s], [h[0] + 4, s - 4], 'y'); line([h[0] + 4, s - 4], [h[0] + 9, s - 2], 'y');
    trumForm([[n[0] - 3, n[1] - 1], [n[0] + 3, n[1] - 1], [n[0] + 7, n[1] + 1], [n[0] + 8, n[1] + 5], [h[0] + 6, h[1] + 1], [h[0] - 6, h[1] + 1], [n[0] - 8, n[1] + 5], [n[0] - 7, n[1] + 1]], R4.ind, { bias: 0.1 });
    trumTube([add(n, -6, 2), add(n, 0, 6), add(n, 6, 2)], [2, 4.4, 2], R4.gold); for (const i of [-3, 0, 3]) dot(n[0] + i, n[1] + 5 - (i ? 1 : 0), 'W'); dot(n[0], n[1] + 9, 'y'); dot(n[0], n[1] + 11, 'y');
    trumForm([[h[0] - 7, h[1] - 3], [h[0] + 7, h[1] - 3], [h[0] + 7, h[1] + 1], [h[0] - 7, h[1] + 1]], R4.red, { bias: 0.1 }); art(h[0] - 1, h[1] - 3, ['.yY.', 'yWWg', 'gYyg', '.gg.']); trumTube([add(h, 4, 0), add(h, 6 - w, 9)], [2.6, 3], R4.red);
    const X = Math.round(n[0] - 6 + (P.hx || 0)), Y = Math.round(n[1] - 13 + (P.hy || 0)); trumTube([add(n, 0, 2), add(n, 0.5 + (P.hx || 0) / 2, -2)], [5, 5], R4.skin, { bias: -0.2 }); trumTube([[X + 1, Y + 5], [X - 1, Y + 12], [X - 3 - w, Y + 18]], [4, 4, 1.6], R4.black);
    const back = f === 'hit' ? 14 : f === 'hurt' ? -16 : low ? -10 : 0; const fe = (p, d, l, q) => { const g = rad(d + back - w * 3), m1 = at(p, g, l * 0.55), m2 = at(m1, g - 0.5, l * 0.35), m3 = at(m2, g - 1.1, l * 0.3); trumTube([p, m1, m2, m3], [1.6, 4, 3.6, 1.2], q); line(p, m2, q === R4.red ? 'M' : 'P'); dot(m3[0], m3[1], 'y'); };
    fe([X + 2, Y + 4], -148, 12, R4.wood); fe([X + 3, Y + 3], -116, 15, R4.red);
    art(X, Y, ['...KKKKKK...', '.KKjjijjKKK.', 'KKjjijjjijjK', 'gyyyyYWYyyyg', 'GgrgyYYygrgG', ...(low ? ['KKKKdsSSSSs.', 'KKKdsSSSSSSs', 'KKdsKKsSKKSs', 'KdsdsKKSsKKs', '.KddsSSsdSSs', '..ddsSKKKSs.', '..KddsSSSs..', '....dddss...'] : ['KKKdsSSSSSSs', 'KKdKKKdsKKKs', 'KdsdYYdsdYYs', 'KdsdyYdsdyYs', '.KddsSSsdSSs', f === 'hurt' ? '..ddsKMMKs.' : '..ddsKKKKSs.', f === 'hurt' ? '..KddsKKss..' : '..KddsdSSs..', '....dddss...'])]);
    if (low) { trumBlade([44, 57], 4, 12); armT(sN, P.N, 1, 5); return; }
    trumTube([[X + 11, Y + 16], [X + 6, Y + 14], [X - 1, Y + 13], [X - 8, Y + 9 + w], [X - 12, Y + 13 - w], [X - 15, Y + 9]], [1.6, 3, 3.4, 3, 2.2, 1], [5, 6, 7, 7], { bias: 0.3 }); // the wisp of white fox mist
    trumBlade(P.N, P.g, f === 'hit' ? 15 : 17); armT(sN, P.N, f === 'hurt' ? -1 : 1, 5);
  };

  FIGURE.bmo = f => { // Bà Mo Bạch with the mask slipping: white cloth, and sleeves that end like tails
    const w = f === 'idle2' ? 1 : 0, n = { idle: [31, 27], idle2: [31, 28], wind: [29, 29], hit: [34, 28], cast: [31, 30], hurt: [25, 29] }[f], hx = { hit: 30, hurt: 31 }[f] || 31, big = f === 'cast';
    if (big) { // what stands behind her
      const S = [8, 8, 9, 9]; for (const [t, k] of [[[3, 55], 5], [[61, 55], -5], [[2, 22], -5], [[62, 22], 5], [[8, 6], -4], [[56, 6], 4]]) trumTail([[32, 44], [(32 + t[0]) / 2 + k * 0.5, (44 + t[1]) / 2 + k * Math.sign(t[0] - 32)], t], 9, { q: S, root: S, tip: 0.8 });
      trumForm([[18, 17], [18, 0], [26, 8], [38, 8], [46, 0], [46, 17], [41, 26], [32, 32], [23, 26]], S, { bias: -0.1 }); art(20, 3, ['.k', '.kk', 'kkk']); art(41, 3, ['.k', 'kk', 'kkk']); }
    const st = f === 'hurt' ? [[12, 58], [17, 14]] : f === 'wind' ? [[13, 58], [13, 17]] : big ? null : [[17, 58], [17, 17]];
    if (st) { trumTube(st, [2.2, 2.2], R4.wood); const p = st[1]; for (const a of [-180, -157, -135, -112, -90, -68, -45, -23, 0]) { const g = rad(a), v = g + Math.PI / 2, q = (d, o) => at(at(p, g, d), v, o); trumForm([q(1, -0.5), q(7, -1.8), q(10, -1.2), q(12, 0), q(10, 1.2), q(7, 1.8), q(1, 0.5)], trumCloth, { bias: 0.2 }); const e = q(10, 0); dot(e[0], e[1], 'r'); dot(q(11, 0)[0], q(11, 0)[1], 'M'); } trumForm(ring(p[0], p[1], 3, 3), R4.gold); dot(p[0], p[1], 'r'); }
    const blow = f === 'hit' ? -6 : f === 'hurt' ? 5 : big ? -2 : -w; trumTube([[n[0] - 3, n[1] - 7], [n[0] - 6 + blow * 0.3, n[1] + 4], [n[0] - 7 + blow, n[1] + 17]], [7, 7, 2], R4.black, { bias: 0.1 }); trumTube([[n[0] + 4, n[1] - 7], [n[0] + 6 + blow * 0.2, n[1] + 3], [n[0] + 5 + blow * 0.6, n[1] + 12]], [4, 4, 1.6], R4.black);
    const tail = (p, W = 8) => trumTail(p, W, { q: trumFur, root: trumCloth, thin: 0.6, tip: 0.76, a: 0.3 });
    const sN = [n[0] - 5, n[1] + 3], sF = [n[0] + 5, n[1] + 3];
    const A = { idle: { F: [[42, 36], [48, 41], [54, 50]], N: [[22, 39], [28, 45], [21, 55]], h: null }, idle2: { F: [[42, 37], [48, 43], [52, 53]], N: [[22, 40], [28, 46], [23, 56]], h: null }, wind: { F: [[43, 35], [47, 41], [40, 50]], N: [[24, 40], [32, 47], [43, 41]], h: null }, hit: { F: [[45, 29], [52, 34], [55, 47]], N: [[24, 38], [18, 46], [8, 48]], h: [52, 28] }, cast: { F: [[45, 30], [54, 33], [62, 44]], N: [[17, 30], [9, 33], [1, 44]], h: null }, hurt: { F: [[38, 32], [43, 25], [53, 20]], N: [[17, 37], [16, 46], [7, 55]], h: null } }[f];
    tail([sF, ...A.F], 7.6);
    trumForm([[n[0] - 5, n[1] + 1], [n[0] + 5, n[1] + 1], [n[0] + 6, n[1] + 5], [hx + 6, 41], [hx + 10, 50], [hx + 13, 60], [hx - 14, 60], [hx - 10, 50], [hx - 6, 41], [n[0] - 6, n[1] + 5]], trumCloth, { bias: 0.1, fn: (x, y) => (y >= 58 ? (y === 58 ? 10 : 9) : y === 56 && (x + 60) % 4 < 2 ? 10 : undefined) });
    for (const [a, b] of [[-3, -7], [2, 3], [5, 9]]) line([hx + a, 45], [hx + b, 55], 'v');
    trumTube([[hx - 6, 41], [hx + 6, 41]], [4, 4], R4.red); trumTube([[hx + 1, 42], [hx + 3 + w, 53]], [2.6, 3.4], R4.red); art(hx - 1, 39, ['yY.', 'gYy', '.g.']);
    for (let i = -4; i <= 4; i++) { dot(n[0] + i, n[1] + 6 - Math.round(i * i / 5), i & 1 ? 'y' : 'P'); if (!(i & 1)) dot(n[0] + i, n[1] + 7 - Math.round(i * i / 5), 'W'); } // tusks and gold
    const X = Math.round(n[0]) - 6, Y = Math.round(n[1]) - 12, spell = f !== 'idle' && f !== 'idle2'; trumTube([n, [n[0], n[1] - 3]], [5, 5], R4.skin);
    for (const [x, a, l] of [[3, -122, 9], [6, -98, 12], [9, -74, 10]]) { const p = [X + x, Y + 2], g = rad(a + blow), e = at(p, g, l); trumTube([p, at(p, g, l * 0.6), e], [1.2, 3, 1.2], trumCloth, { bias: 0.3 }); dot(e[0], e[1], 'r'); }
    art(X, Y, ['...KKKKKK...', '..KKjjjjKK..', 'vwWWWwwWWWWv', 'vvwWWWWwwWWv', 'mrrrRyYRrrrm', 'KKdsSSSSSsKK', ...(f === 'hurt' ? ['KKdKKsSKKSsK', 'KdsdKKSsKKsK', '.KddsSSSSSs.', '.KdsKMMKSss.', '..KddKKsss..'] : spell ? ['KdKKKKsKKKKK', 'KdKYYKSKYYKK', '.KdKKsSsKKs.', '.KdKsssssKs.', '..KdKrrrKs..'] : ['KdsKKKSKKKsK', 'KdsKyKSKyKsK', '.KdsSSsSSSs.', '.KdsKSSSKSs.', '..KdsrrrSs..']), '...KdsSss...']); art(X - 2, Y + 1, ['.vW.', 'vWWv', '.vvW']); art(X + 11, Y + 1, ['.Ww.', 'wWWv', 'Wvv.']);
    if (big) { art(20, 12, ['kk.....', 'kYYkk..', '.kYYYk.', '..kkk..'], { cut: false }); art(38, 12, ['.....kk', '..kkYYk', '.kYYYk.', '..kkk..'], { cut: false }); }
    tail([sN, ...A.N]);
    if (A.h) { trumMitt(A.h); if (f === 'hit') art(A.h[0] + 1, A.h[1] - 1, ['SSSs', 'ddd.']); }
    if (f === 'wind') { const o = [46, 35]; for (const r of [0, 2.1, 4.2]) trumTube([0, 0.5, 1, 1.5].map(u => at(o, r + u * 1.3, 9.5 - u * 3)), [1.4, 3.4, 3, 1.4], [5, 6, 7, 7], { bias: 0.35 }); trumFire(46, 38, 1, 0); }
  };

  FIGURE.p_host = f => { // the Ký chủ: three nights without sleep and one more stand-up meeting
    form([[22, 45], [42, 45], [55, 51], [61, 58], [62, 64], [2, 64], [3, 58], [9, 51]], [5, 6, 7, 7], { bias: 0.05 }); for (const [a, b] of [[[12, 55], [15, 64]], [[51, 55], [49, 64]], [[8, 58], [9, 64]]]) { line(a, b, 'v'); line(add(a, 1, 0), add(b, 1, 0), 'v'); }
    line([32, 56], [31, 64], 'u'); face(t.skin, false); form([[27, 43], [37, 43], [36, 48], [32, 53], [28, 48]], [28, 29, 30, 30], { bias: -0.2 });
    form([[30, 49], [35, 49], [36, 52], [34, 54], [30, 53]], R4.red, { bias: 0.25 }); form([[31, 54], [34, 54], [39, 62], [38, 64], [31, 64]], R4.red, { bias: 0.1 }); line([32, 60], [36, 57], 'M'); line([33, 63], [38, 60], 'M'); // tie pulled down, askew
    form([[24, 42], [27, 44], [31, 51], [26, 56], [20, 47]], [5, 6, 7, 7], { bias: 0.25 }); form([[40, 42], [37, 44], [35, 50], [41, 55], [45, 47]], [5, 6, 6, 7], { bias: 0.05 }); // a real collar, one point up
    line([15, 52], [25, 64], 'b'); line([49, 52], [42, 64], 'b'); line([16, 52], [26, 64], 'n'); line([48, 52], [41, 64], 'n'); // the badge ribbon he forgot to take off
    for (const [x, s] of [[20, 0], [44, 1]]) { form(ring(x, 31, 2, 3.4), R4.skin, { bias: s ? -0.3 : 0.1 }); }
    form([[19, 30], [17, 20], [20, 12], [17, 9], [24, 9], [25, 4], [30, 7], [35, 3], [37, 7], [44, 6], [42, 10], [48, 13], [46, 18], [46, 30], [43, 27], [43, 21], [40, 17], [38, 21], [34, 17], [31, 22], [28, 17], [25, 22], [22, 20], [22, 27]], R4.black, { bias: 0 }); for (const [a, b] of [[[27, 8], [24, 14]], [[34, 7], [32, 14]], [[40, 9], [40, 14]]]) line(a, b, 'i');
    art(24, 23, ['.KKKKK..KKKKK.', 'KK..........KK'], { cut: false });
    art(23, 26, ['KKKKKK....KKKKKK', 'dKKKKd....dKKKKd', 'dWKKwd....dwKKWd', '.dddd......dddd.', '.pppd......dppp.', '..dd........dd..'], { cut: false }); nose();
    art(28, 38, f === 'talk' ? ['.KKKKKK.', 'KMWWWWMK', 'KMMmmMMK', '.KKKKKK.'] : ['KKKKKKKK', '..dddd..'], { cut: false }); for (const [x, y] of [[26, 40], [28, 42], [31, 43], [34, 42], [37, 41], [38, 39]]) dot(x, y, 'd');
  };

  FIGURE.p_ho = f => { // Hồ Tinh: the left half still smiles like Bà Mo, the right half has stopped pretending
    form([[22, 45], [42, 45], [56, 52], [61, 64], [3, 64], [7, 53]], trumCloth, { bias: 0.1 });
    hair([[24, 8], [34, 8], [34, 58], [25, 59], [16, 57], [13, 40], [15, 20]]); line([18, 24], [16, 52], 'i'); line([21, 30], [20, 54], 'j');
    form([[36, 14], [44, 12], [50, 22], [55, 27], [51, 30], [57, 37], [51, 39], [55, 47], [48, 47], [49, 55], [42, 51], [36, 57], [32, 50]], trumFur, { bias: -0.05 }); // the ruff
    face([29, 30, 31], true);
    form([[37, 16], [40, 5], [48, 0], [51, 9], [49, 21], [44, 24]], trumFur, { bias: 0.1 }); form([[41, 16], [43, 8], [47, 4], [48, 11], [46, 18]], [8, 8, 9, 10]); // ear
    const seamX = y => 32 + [0, 1, 2, 1, 0, -1, -2, -1][(y >> 1) % 8]; { const m = new Set(); for (let y = 12; y <= 44; y++) { const r = y < 24 ? 46 : y < 34 ? 47 - (y - 24) * 0.2 : 45 - (y - 34) * 0.9; for (let x = seamX(y); x <= r; x++) m.add(y * N + x); } relief(m, trumFur, { bias: 0.2 }); for (let y = 12; y <= 44; y++) { dot(seamX(y), y, 'M'); if (y & 2) dot(seamX(y) - 1, y, 'm'); } }
    hair([[20, 28], [18, 18], [23, 10], [33, 10], [32, 15], [26, 18], [22, 24]]); form([[17, 18], [18, 10], [24, 6], [34, 6], [35, 15], [32, 14], [24, 15]], R4.white, { bias: 0.2, fn: (x, y) => ((x * 2 + y * 3 + 90) % 14 === 0 ? 5 : undefined) }); form([[17, 19], [24, 16], [32, 15], [32, 18], [24, 19], [17, 21]], R4.red, { bias: 0.25 });
    form([[16, 10], [11, 5], [11, 12], [15, 14]], R4.white, { bias: 0.2 }); form(ring(17, 12, 2, 2), R4.red, { bias: 0.2 }); ell(20, 37, 1.6, 2, t.gold); ell(20, 41, 1.2, 1.6, t.gold);
    art(22, 24, ['..iii..', 'ii....i'], { cut: false }); art(23, 27, ['.KKKK.', 'KwKKwK', '..KKK.'], { cut: false });
    art(34, 22, ['..........kk', '.......kkkmk', '....kkkYYkmr', 'k.kkYYkYYYkr', '.kkYYYkYYYk.', '..kyYYkYYk..', '...kkyykk.r.', '....rkkk.r..', '.....rrrr...'], { cut: false }); // the eye that is hers
    art(28, 31, ['...d', '...d', '..sd', '..dd', '..dp'], { cut: false }); art(32, 32, ['kkkk..', 'kKkkk.', '.kkk..', '..k...'], { cut: false });
    art(24, 37, f === 'talk' ? ['...m....k...........', '....mmmmkkkkkkkkkkk.', '....kMMMkWWkkWkWkk..', '.....mrrkWkrrkWkk...', '......rrkkrRRrkk....', '........kkkkkkk.....'] : ['...m....k.........kk', '....m...kk...kkkkkk.', '....mrrrkkkkkkWkWk..', '.....rRrkk.kWk.kk...'], { cut: false });
    trumSpiral(39, 13, false); for (const [y, x] of [[33, 43], [35, 42]]) line([x, y], [x + 4, y - 1], 'r');
    for (let i = -5; i <= 1; i++) { const x = 32 + i * 3, y = 58 - i * i * 0.3; if (i & 1) ell(x, y, 1.8, 1.8, t.gold); else poly([[x - 1.5, y - 1], [x + 1.5, y - 1], [x, y + 4]], [5, 6, 7]); }
  };
  // ==== CH1 TRUM END ====
  // the monsters' own tools: a tube with coordinates along (s, l) and across (u, d) its spine, to wrap husks, bark and scales on
  const monCurve = (p, n = 7) => { const r = []; for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], u = k / n, g = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); r.push([g(0), g(1)]); } r.push(p[p.length - 1]); return r; };
  function monField(p, hw) { // cells near the spine; hw(s): half width in pixels
    const c = monCurve(p, 18), l = [0], F = []; for (let i = 1; i < c.length; i++) l.push(l[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const L = l[l.length - 1], e = c.length - 1;
    const nrm = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(e, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / h, (b[1] - a[1]) / h]; };
    for (let y = 0; y < 59; y++) for (let x = 0; x < N; x++) { let m = 1e9, i = 0; for (let k = 0; k <= e; k++) { const q = (x - c[k][0]) ** 2 + (y - c[k][1]) ** 2; if (q < m) { m = q; i = k; } }
      const [tx, ty] = nrm(i), ex = x - c[i][0], ey = y - c[i][1], al = ex * tx + ey * ty; if ((i === 0 || i === e) && Math.abs(al) > 0.8) continue; const d = ey * tx - ex * ty, s = l[i] / L, w = hw(s), u = d / w; if (Math.abs(u) <= 1.4) F.push({ x, y, s, l: l[i], u, d, w }); }
    F.at = (s, u) => { let i = 0; while (i < e && l[i] / L < s) i++; const [tx, ty] = nrm(i), w = hw(s) * u; return [c[i][0] - ty * w, c[i][1] + tx * w]; }; return F;
  }
  const monAt = (F, s, u) => F.at(s, u);
  function monLay(F, fn, cut = true) { const m = new Map(); for (const c of F) { const v = fn(c); if (v !== undefined) put(m, c.x, c.y, v); } lay(m, cut); }
  function monHusk(c, q, { a, b, l, r, tip, k = 0, c: mid = 0, v: v0 = 0, q2, gh = 1 }) { // one pointed sheath: foot at a, point at b, four tones, hairs running to the point
    if (c.s < a + k * Math.abs(c.u - mid)) return; const h = (c.s - a) / (b - a); if (h > 1) return; const e = Math.max(0, h) ** 1.9, L = l + (tip - l) * e, R = r + (tip - r) * e; if (c.u < L || c.u > R) return;
    const z = (c.u - L) / (R - L || 1), v = -(z * 2 - 1) * 0.45 - c.u * 0.45 + v0, px = (R - L) * c.w; if (q2 && h > gh + 0.07 * Math.sin(c.d * 2.2)) q = q2; if ((c.u - L) * c.w < 1.1 && h > 0.25) return q[3];
    const st = Math.max(2, Math.round(px / 3.4)), n = z * st, hair = px > 6 && h > 0.1 && h < 0.86 && Math.abs(n - Math.round(n)) * px / st < 0.55 && (Math.round(c.l) + Math.round(n) * 4) % 9 < 6, i = v < -0.34 ? 0 : v < 0.24 ? 1 : 2; return q[hair ? Math.max(0, i - 1) : i];
  }
  function monLeaves(cx, cy, rx, ry, seed) { // a ragged mass: tufts laid dark and low first, lit and high last
    const m = new Map(), L = [], nx = Math.max(2, Math.round(rx / 2.7)), ny = Math.max(1, Math.round(ry / 2)); for (let j = -ny; j <= ny; j++) for (let i = -nx - 1; i <= nx; i++) { const h = ((i * 37 + j * 71 + seed * 53) % 17 + 17) % 17 / 17, a = (i + (j & 1) * 0.5) / nx + (h - 0.5) * 0.12, b = j / ny + (h - 0.5) * 0.24; if (a * a + b * b < 1.12) L.push([cx + a * rx, cy + b * ry, -(a * 0.6 + b * 0.9) + (h - 0.5) * 0.4, h]); }
    L.sort((p, q) => p[2] - q[2]); for (const [x, y, v, h] of L) { const q = v > 0.6 ? 'EEf' : v > 0.1 ? 'Eef' : v > -0.45 ? 'efF' : 'fFF', s = h < 0.5 ? ['.01..', '00112', '.1122', '...2.'] : ['..01.', '10011', '2111.', '.2...']; s.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') put(m, Math.round(x) - 2 + i, Math.round(y) - 1 + j, LEG[q[c]]); })); } lay(m);
  }
  function monFlame(x, y, w, lean) { // (x, y): the torch head
    const R = [['.....R......', '....RR...R..', '....RyR.....', '..R.RyyR....', '.RR.ryYyR...', '.RyRyYYyR.R.', '.RyyYYWYyRR.', '.ryYYWWYYyR.', '.RyYWWWWYyR.', '..RyYWWYyR..', '...RyyyyR...'], ['....R.......', '...RR.......', '...RyR...R..', '....RyR.RR..', '..R.RyyRyR..', '.RyRyYyyyR..', '.RyyYYYYyR..', 'R.ryYWWYYyR.', '.RyYYWWWYyR.', '..RyYWWYyR..', '...RyyyyR...']][w];
    const m = new Map(); R.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') put(m, Math.round(x - 6 + i + lean * (10 - j) / 6), Math.round(y) - 10 + j, LEG[c]); })); lay(m);
  }
  function monGlow(x0, y0, r) { // warm rim on fur and skin that faces the torch
    const s = ix.slice(), wm = c => c >= 24 && c < 32; for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const k = y * N + x, dx = x0 - x, dy = y0 - y, d = Math.hypot(dx, dy); if (!wm(s[k]) || d > r) continue; const a = s[k + Math.round(dx / d) + Math.round(dy / d) * N]; if (a > 1 || a >= 0 && d > r * 0.5) { if (d < r * 0.62 && s[k] < 27 && s[k] >= 24 && (x + y) % 3) ix[k] = s[k] + 1; continue; } ix[k] = d < r * 0.62 ? (s[k] > 27 && d < r * 0.5 ? 14 : 11) : 10; }
  }
  const FRAMES = { hung: ['idle', 'idle2', 'talk'], p_hung: ['idle', 'talk'], su: ['idle', 'idle2', 'talk'], p_su: ['idle', 'talk'], duc: ['idle', 'idle2', 'talk'], p_duc: ['idle', 'talk'], mo: ['idle', 'idle2', 'talk'], p_mo: ['idle', 'talk'], ga: ['idle', 'idle2'], sontinh: ['idle', 'idle2', 'wind', 'hit', 'cast', 'hurt', 'down', 'raise', 'swing1', 'swing2', 'follow', 'recover', 'lift'], giong: ['idle', 'idle2', 'wind', 'hit', 'pull', 'swing', 'hurt', 'down'], caolo: ['idle', 'idle2', 'wind', 'hit', 'hurt', 'down'], chudt: ['idle', 'idle2', 'wind', 'hit', 'cast', 'hurt', 'down'], host: ['idle', 'idle2', 'wind', 'hit', 'cast', 'hurt', 'down'], mang: ['idle', 'idle2', 'wind', 'hit', 'hurt'], khi: ['idle', 'idle2', 'wind', 'hit', 'hurt'], ran: ['idle', 'idle2', 'wind', 'hit', 'hurt'], moc: ['idle', 'idle2', 'wind', 'hit', 'hurt'] };
  for (const k of ['giao', 'no', 've', 'cuop', 'veduc', 'noduc', 'giaoma', 'noma', 'duoi']) FRAMES[k] = ['idle', 'idle2', 'wind', 'hit', 'hurt'];
  Object.assign(FRAMES, { bduc: ['idle', 'idle2', 'wind', 'hit', 'hurt', 'down'], bmo: ['idle', 'idle2', 'wind', 'hit', 'cast', 'hurt'], hotinh: ['idle', 'idle2', 'wind', 'hit', 'cast', 'hurt'], p_host: ['idle', 'talk'], p_ho: ['idle', 'talk'] });
  const MIRROR = new Set(['giao', 'no', 've', 'cuop', 'veduc', 'noduc', 'giaoma', 'noma', 'bduc', 'bmo', 'hotinh', 'duoi']); // drawn facing right with the heroes' tools, shown facing left
  const darker = c => (c >= 32 || c < 0 ? c : c & 3 ? c - 1 : c < 4 ? 0 : c), lighter = c => (c >= 32 || c < 4 || (c & 3) === 3 ? c : c + 1);
  function light(o) { // one light over the whole figure: moon from the upper left, so the parts read as one body
    const s = ix.slice(), on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && s[y * N + x] >= 0; let top = N, low = 0; for (let k = 0; k < N * N; k++) if (s[k] >= 0) { top = Math.min(top, k / N | 0); low = Math.max(low, k / N | 0); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x; if (s[k] < 0) continue;
      const edge = !on(x + 1, y) || !on(x + 2, y) || !on(x + 1, y + 1) && !on(x, y + 2), lit = (!on(x - 1, y) || !on(x, y - 1)) && on(x + 1, y + 1), deep = (y - top) / (low - top || 1);
      if (edge && !lit) o[k] = darker(s[k]); else if (lit && deep < 0.75) o[k] = lighter(s[k]); }
  }
  function frame(key, f) { // palette indexes, −1 empty, with the outer rim
    ix = new Int8Array(N * N).fill(-1); FIGURE[key](f); if (MIRROR.has(key)) { const s = ix.slice(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) ix[y * N + x] = s[y * N + N - 1 - x]; } const o = ix.slice(), face = key.startsWith('p_'); if (!face) light(o);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = y * N + x; if (ix[k] >= 0) continue; const l = x < 63 ? ix[k + 1] : -1, u = y < 63 ? ix[k + N] : -1, any = x && ix[k - 1] >= 0 || l >= 0 || y && ix[k - N] >= 0 || u >= 0; if (!any) continue;
      const back = x && ix[k - 1] >= 0 || y && ix[k - N] >= 0, m = l >= 0 ? l : u; o[k] = face || back || m < 4 || m >= 32 ? 0 : m >> 2 << 2; } // ink on the shadow side, the material's own dark on the lit side
    return o;
  }
  return { FRAMES, frame, LEG };
})();
const SPR = {};
function greySprite(px) { return px.map(v => { if (!v || v === RIM) return v; const l = (v & 255) * 0.3 + (v >> 8 & 255) * 0.59 + (v >> 16 & 255) * 0.11; return PAL32[l < 50 ? 1 : l < 90 ? 2 : l < 140 ? 3 : l < 200 ? 4 : 5]; }); }
// Stand-ins: a figure with no drawing of its own borrows another's, its colour ramps swapped, until its art exists.
// Any key missing from both HAND.FRAMES and this table borrows the Ký chủ in grey, so a rule never waits for a picture.
const STAND_IN = {
  laclong: { from: 'sontinh', ramps: { red: 'grn', ind: 'grn', wood: 'ind' } },
  thachsanh: { from: 'giong', ramps: { red: 'wood', gold: 'grn', ind: 'wood' } },
  anduong: { from: 'caolo', ramps: { wood: 'red', grn: 'red', ind: 'red' } },
  auco: { from: 'bmo', ramps: { ind: 'red', wood: 'red', sys: 'gold' }, flip: true },
};
const RAMP_AT = Object.fromEntries(Object.keys(RAMP).map((k, i) => [k, i * 4]));
function spriteOf(key) { // { frame name: pixels }, plus the drained kneel of a fallen ally
  if (SPR[key]) return SPR[key]; const a = {}, own = HAND.FRAMES[key], S = own ? null : STAND_IN[key] || { from: 'host', ramps: {}, grey: true }, src = own ? key : S.from, map = PAL.map((_, i) => i);
  if (S) for (const k in S.ramps) for (let i = 0; i < 4; i++) map[RAMP_AT[k] + i] = RAMP_AT[S.ramps[k]] + i;
  for (const f of HAND.FRAMES[src]) { let p = Uint32Array.from(HAND.frame(src, f), v => (v < 0 ? 0 : v ? PAL32[map[v]] : RIM));
    if (S && S.flip) { const q = p; p = new Uint32Array(q.length); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) p[y * SW + x] = q[y * SW + SW - 1 - x]; }
    a[f] = S && S.grey ? greySprite(p) : p; }
  if (S && !a.down) a.down = a.hurt; if (S && !a.cast) a.cast = a.wind;
  if (a.down) a.grey = greySprite(a.down); return SPR[key] = a;
}
// which drawing a unit shows now: its own move first, then a blow it takes, then breathing
const CASTING = new Set(['dungnui', 'nuichong', 'longthan', 'goinuoc', 'danthan', 'trungtram', 'metien', 'gaythan', 'nonphep', 'scan', 'swap', 'hack', 'relief', 'mist', 'charm', 'big_hotinh']), BRACING = new Set(['defend', 'charge', 'guard', 'lure', 'charge_cuop', 'charge_hotinh']);
// A figure drawn with frames between its poses plays them here; the others keep one drawing for each part of a blow.
const TWEENED = new Set(['sontinh']);
function tweenOf(id, t, T, last) {
  const k = 1 / tune.fxSpeed, a = t - last;
  if (CASTING.has(id)) return t < T.wind * 0.3 || a > 0.13 * k ? 'lift' : 'cast';
  if (t < T.wind) return t < T.wind * 0.35 ? 'raise' : 'wind';
  if (t < T.hit) return t < (T.wind + T.hit) / 2 ? 'swing1' : 'swing2';
  return a < 0.1 * k ? 'hit' : a < 0.18 * k ? 'follow' : 'recover';
}
function poseOf(u, s, c, T) {
  if (s.v.dead) return u.side === 'ally' ? 'grey' : u.key === 'bduc' ? 'down' : 'hurt';
  if (c && c.who === u && c.id !== 'tick') {
    const t = c.t, last = T.hit + (c.beats.length - 1) * T.gap; if (TWEENED.has(u.key) && T.m.dash) return tweenOf(c.id, t, T, last); // to the end: the step back is part of the blow
    if (t < last + 0.25) {
      if (TWEENED.has(u.key) && !BRACING.has(c.id)) return tweenOf(c.id, t, T, last);
      if (CASTING.has(c.id)) return 'cast'; if (BRACING.has(c.id)) return 'wind'; const bare = c.id === 'nhotre';
      if (t < T.wind) return bare ? 'pull' : 'wind'; return bare ? 'swing' : 'hit'; } }
  if (s.hurt < 0.28) return 'hurt';
  return Math.floor(stage.t * 2.4 + u.slot * 0.4) & 1 ? 'idle2' : 'idle';
}
// The arena's own brushes. buf is any LW × LH picture; every random look comes from a fixed stream, never rng().
const arnSet = buf => (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < LW && y < LH) buf[y * LW + x] = c; };
const arnHash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const arnNoise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), e = t => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), h = (a, b) => arnHash(i + a, j + b, s); return (h(0, 0) * (1 - u) + h(1, 0) * u) * (1 - v) + (h(0, 1) * (1 - u) + h(1, 1) * u) * v; };
function arnPoly(set, pts, c) { // even-odd fill at pixel centres; c is a colour or a function of (x, y)
  const ys = pts.map(p => p[1]), xs = pts.map(p => p[0]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if ((ay > y + 0.5) !== (by > y + 0.5) && x + 0.5 < (bx - ax) * (y + 0.5 - ay) / (by - ay) + ax) on = !on; }
    if (on) set(x, y, typeof c === 'function' ? c(x, y) : c); }
}
function arnLine(set, x0, y0, x1, y1, w, c) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2); for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) set(x + a, y + b, c); } }
function arnLeaf(set, x, y, ang, len, w, c) { // one bamboo leaf: thin at the stem, full, then a long point that droops
  for (let i = 0; i <= len; i++) { const u = i / len, h = Math.max(1, Math.round(w * Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.15)))), px = x + Math.cos(ang) * i, py = y + Math.sin(ang) * i + u * u * len * 0.22; for (let k = 0; k < h; k++) set(px, py - h / 2 + k, c); }
}
function arnSpray(set, r, x, y, dir, n, len, w, c) { for (let i = 0; i < n; i++) { const a = 0.15 + 1.25 * (i + r() * 0.5) / n; arnLeaf(set, x, y, dir > 0 ? a : Math.PI - a, len * (0.75 + r() * 0.4), w, c); } }
function arnMass(set, r, x, y, rx, ry, cs) { // a clump of leaves in three tones, lit from the upper left
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 < 0.75) set(x + i, y + j, cs[0]);
  for (let k = 0; k < rx * 1.6; k++) { const a = r() * TAU, d = r() < 0.5 ? -1 : 1; arnLeaf(set, x + Math.cos(a) * rx * 0.7, y + Math.sin(a) * ry * 0.7, d > 0 ? 0.3 + r() * 0.9 : Math.PI - 0.3 - r() * 0.9, 5 + r() * 4, 2, cs[0]); }
  for (let k = 0; k < rx * 0.8; k++) { const d = r() < 0.6 ? -1 : 1; arnLeaf(set, x - rx * 0.2 + (r() - 0.5) * rx, y - ry * 0.3 + (r() - 0.5) * ry, d > 0 ? 0.4 + r() * 0.6 : Math.PI - 0.4 - r() * 0.6, 4 + r() * 3, 2, cs[1]); }
  for (let k = 0; k < rx * 0.25; k++) arnLeaf(set, x - rx * 0.35 + (r() - 0.5) * rx * 0.7, y - ry * 0.55 + r() * ry * 0.4, Math.PI - 0.5 - r() * 0.5, 4 + r() * 2, 1.6, cs[2]);
}
function arnStalk(set, x, y0, y1, w, lean, cs, gap = 10) { // cs: shade, body, light
  for (let y = y1; y >= y0; y--) { const k = (y1 - y + (Math.abs(x) * 7 | 0) % gap) % gap, X = x + lean * (y1 - y); for (let i = 0; i < w; i++) set(X + i, y, k === 0 ? cs[0] : k === 1 && w > 2 ? cs[2] : i === 0 && w > 1 ? cs[2] : i >= w - Math.max(1, w >> 2) && w > 2 ? cs[0] : cs[1]); if (k === 1 && w > 2) { set(X - 1, y, cs[1]); set(X + w, y, cs[0]); } }
}
function arnTuft(set, x, y, h, cs) { // a fan of blades, broad at the root
  for (const [lean, k, c] of [[-0.95, 0.75, 0], [0.95, 0.7, 0], [-0.4, 1, 1], [0.45, 0.9, 0], [0, 0.65, 1]]) { const n = Math.max(2, Math.round(h * k)); for (let i = 0; i < n; i++) { const X = x + lean * i * (0.5 + 0.6 * i / n); set(X, y - i, cs[c]); if (i < n * 0.5) set(X + 1, y - i, cs[0]); } }
}
function arnDrum(set, cx, cy) { // the landmark: a Đông Sơn bronze drum, sunk to its waist and leaning back, moss on its shoulder
  const P = ['#13242A', '#1F3A3C', '#315650', '#4C7566', '#7E9C80'].map(hex32), ca = Math.cos(-0.16), sa = Math.sin(-0.16), A = 18, B = 8.5;
  for (let y = -14; y < 26; y++) for (let x = -24; x < 25; x++) { const u = (x + 0.5) * ca + (y + 0.5) * sa, v = -(x + 0.5) * sa + (y + 0.5) * ca, rho = Math.hypot(u / A, v / B), a = Math.atan2(v / B, u / A), rim = B * Math.sqrt(Math.max(0, 1 - (u / A) ** 2)), w = v < 9 ? A : v < 12 ? A - (v - 8) * 1.4 : 12.5;
    if (rho < 1) { const ray = Math.abs(((a / TAU * 8 % 1) + 1) % 1 - 0.5) * 2, star = rho < 0.2 || rho < 0.62 * (1 - ray * 1.5); set(cx + x, cy + y, P[rho > 0.87 ? (u + v > 8 ? 3 : 4) : rho > 0.72 ? 1 : star ? 4 : 2]); }
    else if (v > 0 && v < 22 && Math.abs(u) < w) { const s = u / w, d = v - rim, band = d > 3 && d < 4.2 || d > 8 && d < 9.2; set(cx + x, cy + y, P[d < 1.3 ? 0 : clamp((s < -0.8 ? 1 : s < -0.35 ? 3 : s < 0.3 ? 2 : 1) - (band || s > 0.8 ? 1 : 0), 0, 4)]); } }
  const moss = ['#1A3429', '#2A4D36', '#3F6843'].map(hex32); for (const [x, w, y] of [[-17, 9, 4], [6, 10, 5]]) for (let i = 0; i < w; i++) { const X = cx + x + i, Y = cy + y + Math.round(3.5 * Math.sin((i + 0.5) / w * Math.PI) * (x < 0 ? 1 : 0.6)), h = 2 + Math.round(4 * arnHash(i >> 1, x, 3)); for (let j = 0; j < h; j++) set(X, Y + j, moss[j === 0 ? 2 : j < h - 1 ? 1 : 0]); }
}
const BGPX = new Uint32Array(LW * LH), BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
function buildStageBg() { // a clearing in the bamboo at dusk, built in planes: quieter and darker than anyone who stands in it
  const r = makeRng(41), set = arnSet(BGPX), H = a => a.map(hex32), B4 = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], MX = 166, MY = 19;
  const sky = H(['#14132B', '#1C1A38', '#262247', '#332A56', '#433463', '#584070']);
  for (let y = 0; y < 62; y++) for (let x = 0; x < LW; x++) { const v = y / 50 * 3.6 + Math.max(0, 2.4 - Math.hypot(x - MX, (y - MY) * 1.15) / 20), n = Math.floor(v) + (v % 1 > 0.3 + B4(x, y) * 0.4 ? 1 : 0); set(x, y, sky[clamp(n, 0, 5)]); }
  for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) if (x * x + y * y < 218) { const sea = (x - 3) ** 2 / 38 + (y + 5) ** 2 / 14 < 1 || (x - 6) ** 2 / 14 + y * y / 36 < 1 || (x + 5) ** 2 / 9 + (y + 1) ** 2 / 5 < 1; set(MX + x, MY + y, hex32((x + 4) ** 2 + (y + 4) ** 2 > 200 ? '#B59A84' : sea ? '#CDB592' : '#E8D6A8')); }
  const ridge = (base, amp, f, s, c, mist) => { for (let x = 0; x < LW; x++) { const h = Math.round(base - amp * (arnNoise(x * f, 0, s) * 0.8 + arnNoise(x * f * 3.1, 1, s) * 0.2)); for (let y = h; y < 62; y++) { const m = (y - base + 9) / 9; set(x, y, m > B4(x, y) * 0.5 + 0.3 ? mist : c); } } };
  ridge(46, 25, 0.019, 5, hex32('#352B57'), hex32('#43386A')); ridge(52, 19, 0.031, 11, hex32('#29274A'), hex32('#35315A'));
  const far = H(['#2F3052', '#383B60', '#42476C']); // the far bamboo: a pale breath in the mist, in uneven groups
  for (const [x0, n, w] of [[36, 6, 26], [98, 3, 12], [182, 5, 20], [246, 7, 30]]) for (let i = 0; i < n; i++) { const x = x0 + w * i / n + r() * 3; arnStalk(set, x, -2, 56, 2, (r() - 0.5) * 0.12, far, 8); for (let k = 0; k < 3; k++) arnSpray(set, r, x, 4 + r() * 32, r() < 0.5 ? -1 : 1, 3, 6, 1.6, far[k ? 1 : 2]); }
  const mid = H(['#12212A', '#19302F', '#26463F']), leaf = H(['#13252B', '#1B3633', '#294B40']); // the mid grove
  for (const xs of [[4, 13, 19, 30, 37], [82, 88, 97], [146, 154], [221, 228, 238], [279, 286, 295, 303, 312]]) xs.forEach((x, i) => arnStalk(set, x, -4, 56, i % 3 === 1 ? 4 : 3, (arnHash(x, 1, 3) - 0.5) * 0.08, mid, 11));
  for (const [x, y, a, b] of [[8, 4, 15, 8], [30, 1, 13, 7], [22, 27, 9, 5], [40, 17, 8, 5], [58, -1, 10, 5], [86, 3, 14, 7], [101, 21, 8, 5], [80, 31, 8, 4], [120, 0, 12, 5], [146, 6, 10, 6], [143, 31, 7, 4], [194, -2, 11, 5], [224, 2, 14, 7], [240, 22, 9, 5], [217, 29, 7, 4], [262, 0, 12, 6], [287, 5, 14, 8], [310, 2, 12, 8], [48, 6, 10, 5], [68, 4, 9, 4], [104, 6, 11, 5], [128, 9, 9, 5], [205, 5, 11, 5], [244, 6, 10, 6], [268, 9, 9, 4], [276, 25, 9, 5], [302, 29, 10, 5]]) arnMass(set, r, x, y, a, b, leaf);
  // broken undergrowth: no straight line where the wood meets the ground
  const bush = H(['#101D26', '#172D2E', '#21403A']); for (const [x, y, a, b] of [[-2, 50, 14, 9], [20, 53, 12, 6], [44, 51, 15, 8], [68, 54, 9, 4], [88, 51, 13, 8], [112, 54, 12, 5], [133, 51, 12, 8], [186, 52, 12, 7], [206, 55, 9, 4], [228, 51, 15, 8], [252, 54, 10, 5], [272, 51, 13, 8], [296, 53, 12, 6], [318, 49, 14, 10]]) arnMass(set, r, x, y, a, b, bush);
  // ground: dark grass, then worn earth in three flat tones with the moon pooled in the middle
  const grass = H(['#101E24', '#152A2B', '#1B3530']), earth = H(['#27272F', '#33303A', '#413B43', '#504849']);
  const zone = (x, y) => { const n = (arnNoise(x / 15, y / 7, 21) - 0.5) * 0.3 + (arnNoise(x / 7, y / 5, 22) - 0.5) * 0.07, d = Math.hypot((x - 160) / 146, (y - 97) / 41) + n; return d > 1 ? -1 : d > 0.86 ? 0 : d > 0.6 ? 1 : Math.hypot((x - 164) / 74, (y - 96) / 21) + n * 1.2 > 0.95 ? 1 + (d < 0.5) : 3; };
  for (let x = 0; x < LW; x++) { const top = 54 + Math.round((arnNoise(x / 13, 3, 8) - 0.5) * 7); for (let y = top; y < LH; y++) { const z = zone(x, y), g = arnNoise(x / 22, y / 6, 31) * 2.2 - Math.max(0, y - 128) / 26; set(x, y, z >= 0 ? earth[z] : grass[clamp(Math.floor(g + 0.6), 0, 2)]); } }
  // the drum's rings, pressed into the earth and half worn away
  for (let y = 62; y < 138; y++) for (let x = 24; x < 296; x++) { const z = zone(x, y); if (z < 1) continue; const u = x + 0.5 - 160, v = (y + 0.5 - 97) / 0.36, d = Math.hypot(u, v), a = Math.atan2(v, u), wear = arnNoise(x / 9, y / 4, 44);
    const line = R => Math.abs(d - R) < 1.6, st = TAU / 28, i = Math.round(a / st) * st, q = Math.hypot(u - Math.cos(i) * 77, v - Math.sin(i) * 77);
    const on = line(100) || line(94) || line(62) || line(57) || d < 12 + 26 * Math.max(0, 1 - Math.abs(((a / TAU * 12 % 1) + 1) % 1 - 0.5) * 3.2) && d > 5 || q < 8 && q > 5; if (on && wear > 0.3) set(x, y, earth[z - 1]); }
  arnDrum(set, 163, 47);
  for (const [x, y, a, b] of [[148, 64, 6, 3], [176, 65, 7, 3]]) arnMass(set, r, x, y, a, b, bush); for (let x = 145; x < 182; x++) { const h = 65 + Math.round(arnNoise(x / 5, 9, 2) * 3); for (let y = h - 2; y < h + 2; y++) set(x, y, y < h ? bush[1] : grass[1]); }
  // tufts only where the grass meets the earth
  const tg = H(['#152B2A', '#2A4C3F']); for (let y = 60; y < 141; y += 3) for (let x = 6; x < 314; x += 5) { if (arnHash(x, y, 77) > 0.42) continue; const X = x + (arnHash(x, y, 5) * 4 | 0); if (zone(X, y) < 0 && (zone(X - 5, y) >= 0 || zone(X + 5, y) >= 0 || zone(X, y - 4) >= 0 || zone(X, y + 3) >= 0)) arnTuft(set, X, y, 4 + arnHash(x, y, 6) * 3, tg); }
  // the frame: stalks and leaves we are looking through, almost black
  const ink = H(['#090A12', '#0D101A', '#172029']); for (const [x, w] of [[-2, 6], [6, 4], [309, 4], [315, 7]]) arnStalk(set, x, -2, LH, w, 0, ink, 23);
  for (const [x, y, d] of [[4, 2, 1], [8, 14, 1], [3, 30, 1], [20, -3, 1], [34, -5, 1], [316, 2, -1], [311, 15, -1], [317, 32, -1], [299, -3, -1], [286, -5, -1], [2, 104, 1], [318, 110, -1]]) arnSpray(set, r, x, y, d, 5, y > 25 ? 9 : 15, 3, ink[y < 0 ? 1 : 0]);
}
// ==== CH1 SAN: battle grounds of Phong Châu ====
const sanH = a => a.map(hex32), sanB = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
function sanSky(set, h, cs, f) { for (let y = 0; y < h; y++) for (let x = 0; x < LW; x++) { const v = clamp(f(x, y), 0, cs.length - 1), n = Math.floor(v); set(x, y, cs[Math.min(cs.length - 1, n + (v - n > 0.32 + sanB(x, y) * 0.36 ? 1 : 0))]); } } // flat bands, a narrow dithered seam between them
function sanRidge(set, base, amp, f, s, c, lit, h = 62) { let last = 0; for (let x = 0; x < LW; x++) { const t = Math.round(base(x) - amp * (arnNoise(x * f, 0, s) * 0.8 + arnNoise(x * f * 3.3, 1, s) * 0.2)); for (let y = t; y < h; y++) set(x, y, lit && y < t + 2 && t <= last ? lit : c); last = t; } }
function sanDisc(set, X, Y, rx, ry, c) { for (let y = Math.floor(-ry); y <= ry; y++) for (let x = Math.floor(-rx); x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) set(X + x, Y + y, typeof c === 'function' ? c(x, y) : c); }
/** A round granary on posts: X middle, B ground line, R eave radius. th: thatch dark to light (5), wl: wall dark to light (4), rim: outline. */
function sanStore(set, X, B, R, th, wl, rim, seed, bare) {
  const bw = 2 * R + 14, bt = B - 2 * R - 14, px = new Uint32Array(bw * (B - bt + 8)), put = (x, y, c) => { px[(Math.round(y) - bt) * bw + Math.round(x) - X + (bw >> 1)] = c; }, r0 = R * 0.62, bh = Math.round(R * 0.66), fl = B - Math.round(R * 0.3), top = fl - bh, hh = Math.round(R * 1.25), ap = top + 4 - hh;
  for (let y = fl - 2; y < B; y++) for (let x = -r0; x <= r0; x++) if (y < fl + 4) put(X + x, y, wl[0]);
  for (const u of [-0.92, -0.34, 0.3, 0.84]) { const w = R > 18 ? 3 : 2, b = B + (Math.abs(u) < 0.5 ? 2 : 0); for (let y = fl; y <= b; y++) for (let i = 0; i < w; i++) put(X + u * r0 + i - 1, y, wl[i === 0 ? 3 : i === 1 ? 2 : 0]); for (let i = -2; i <= w + 1; i++) { put(X + u * r0 + i - 1, fl + 2, wl[i < 1 ? 3 : 1]); } } // a flat disc on each post keeps the rats out
  for (let y = top - 2; y <= fl + 3; y++) for (let x = Math.ceil(-r0); x <= r0; x++) { const u = x / r0, s = Math.sqrt(1 - u * u) * R * 0.11, v = y - s; if (v > fl) continue; const hoop = Math.round(fl - v) % 6, tone = u < -0.82 ? 2 : u < -0.3 ? 3 : u < 0.4 ? 2 : u < 0.75 ? 1 : 0; // woven bamboo, bound with hoops
    put(X + x, y, v < top + 3 ? wl[0] : hoop < 1 ? wl[Math.max(0, tone - 2)] : wl[(Math.floor(Math.asin(u) * 7 + 20) + Math.floor((fl - v) / 3)) & 1 ? tone : Math.max(0, tone - (tone > 1 ? 1 : 0))]); }
  const dw = Math.max(2, Math.round(R * 0.17)), dy = fl + 1; for (let y = dy - Math.round(bh * 0.72); y <= dy; y++) for (let x = -dw; x <= dw; x++) put(X - 2 + x, y, Math.abs(x) === dw || y === dy - Math.round(bh * 0.72) ? th[3] : wl[0]);
  for (let y = ap; y <= top + 8 + R * 0.2; y++) for (let x = -R - 1; x <= R + 1; x++) { const t0 = clamp((y - ap) / hh, 0, 1), w = R * (0.06 + 0.94 * t0 ** 0.86), u = x / w; if (Math.abs(u) > 1) continue; const t = (y - R * 0.2 * t0 * Math.sqrt(1 - u * u) - ap) / hh, a = Math.floor(Math.asin(u) * R * 0.42 + 60), n = arnHash(a, seed, 7);
    if (t > 0.97 + n * 0.09 || bare && t < 0.16 + n * 0.2) continue; const k = t * (R > 18 ? 4.6 : 3.4), q = k - Math.floor(k) + (n - 0.5) * 0.3, tone = u < -0.78 ? 2 : u < -0.2 ? 3 : u < 0.32 ? 2 : u < 0.72 ? 1 : 0;
    put(X + x, y, th[clamp(tone + (q > 0.82 ? -1 : q < 0.2 && u < 0.1 && u > -0.75 ? 1 : 0) - (arnHash(a, Math.floor(k), seed) > 0.84 ? 1 : 0) - (t > 0.95 ? 1 : 0), 0, 4)]); }
  if (!bare) for (let y = 0; y < R * 0.3; y++) { const w = y < 2 ? 2 : y < 4 ? 1 : 1.5; for (let x = -w; x <= w; x++) put(X + x, ap - R * 0.18 + y, y === 3 || y === 4 ? wl[0] : th[x < 0 ? 4 : 2]); }
  for (let k = bw; k < px.length - bw; k++) { if (!px[k]) continue; const x = k % bw + X - (bw >> 1), y = Math.floor(k / bw) + bt; if (rim) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!px[k + a + b * bw]) set(x + a, y + b, rim); set(x, y, px[k]); }
}
function sanSheaf(set, x, y, h, cs) { // rice cut and tied, standing on its butts, the ears hanging over: cs dark to light (4)
  const n = h > 18 ? 6 : 4, strand = (u, draw) => { let X = 0, Y = 0; for (let k = 0; k <= h; k++) { const t = k / h, s = Math.max(0, (t - 0.38) / 0.62); X = x + u * (t < 0.38 ? 1.2 + h * 0.2 * (1 - t / 0.38) : 1.2 + h * 0.4 * s); Y = y - k + u * u * h * 0.34 * s * s; draw(X, Y, t > 0.72 ? 1 : 0); } const d = u < 0 ? -1 : 1; for (let e = 1; e < h * 0.3; e++) draw(X + d * e * 0.55, Y + e * e * (h > 18 ? 0.11 : 0.24), 1); };
  for (let i = -n; i <= n; i++) strand(i / n, (a, b, ear) => { for (let q = -1; q <= 2; q++) set(a + q, b, cs[0]); set(a, b + 1 + ear, cs[0]); });
  for (let q = 0; q <= 2 * n; q++) { const i = q & 1 ? n - (q >> 1) : -n + (q >> 1), u = i / n, c = u < -0.25 ? 2 : u < 0.5 ? 2 - (i & 1) : 1; strand(u, (a, b, ear) => { set(a, b, cs[ear && u < 0.4 ? 3 : c]); if (ear || h > 18) set(a + 1, b, cs[ear ? 2 : Math.max(1, c - 1)]); }); }
  const w = h > 18 ? 3 : 2; for (let a = -w; a <= w; a++) for (let b = 0; b < (h > 18 ? 3 : 2); b++) set(x + a, y - h * 0.38 - b, cs[b ? 1 : 0]);
}
function sanJar(set, x, y, w, h, cs, lid) { // a big earthen jar: cs dark to light (4)
  for (let j = 0; j <= h; j++) { const t = j / h, r = t > 0.9 ? w * 0.62 : t > 0.82 ? w * 0.5 : w * (0.58 + 0.42 * Math.sin(Math.min(1, t / 0.82) * Math.PI * 0.86 + 0.1)); for (let i = Math.round(-r) - 1; i <= Math.round(r) + 1; i++) { const u = i / r; set(x + i, y - j, Math.abs(u) > 1 || j === 0 ? cs[0] : cs[clamp((u < -0.72 ? 2 : u < -0.25 ? 3 : u < 0.35 ? 2 : 1) - (Math.abs(t - 0.6) < 0.05 || t > 0.82 && t < 0.9 ? 1 : 0), 0, 3)]); } }
  if (lid) for (let j = 0; j < 4; j++) for (let i = -w * (0.75 - j * 0.16); i <= w * (0.75 - j * 0.16); i++) set(x + i, y - h - j, lid[i < 0 ? 1 : 0]);
}
function sanFlame(set, list, cs) { // tongues [x, base, height, half width, phase]; cs from the edge to the heart (4)
  let x0 = 400, x1 = -100, y0 = 200, y1 = -50; for (const [x, b, h, w] of list) { x0 = Math.min(x0, x - w - 6); x1 = Math.max(x1, x + w + 6); y0 = Math.min(y0, b - h); y1 = Math.max(y1, b); }
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let m = 0; for (const [X, b, h, w, p] of list) { const t = (b - y) / h; if (t < 0 || t > 1) continue; const c = X + Math.sin(t * 4.2 + p) * w * 0.55 * t, hw = w * Math.pow(1 - t, 0.75) * (0.82 + 0.25 * Math.sin(t * 9 + p * 2)), d = 1 - Math.abs(x + 0.5 - c) / Math.max(0.6, hw); m = Math.max(m, d > 0 ? d * (1.05 - t * 0.75) + 0.02 : 0); } if (m > 0) set(x, y, cs[m > 0.68 ? 3 : m > 0.42 ? 2 : m > 0.17 ? 1 : 0]); }
}
function sanPuff(set, x, y, r, cs, m = 1) { // one roll of smoke: cs dark to light (3), lit from the upper left, or with m = -1 the light comes from the lower left
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j * 1.12) / r + (arnNoise((x + i) / 5, (y + j) / 5, 61) - 0.5) * 0.35; if (d > 0.95) continue; const l = -(i * 0.5 + j * m) / r; set(x + i, y + j, cs[l > 0.45 ? 2 : l > -0.15 ? 1 : 0]); }
}
function sanPalm(set, x, y, h, lean, s, cs) { // a fan palm far off: cs trunk, leaf, lit leaf
  const at = k => x + lean * (k / h) ** 1.7; for (let k = 0; k < h; k++) { set(at(k), y - k, cs[0]); set(at(k) + 1, y - k, cs[0]); }
  const X = at(h), Y = y - h; for (const [a, l] of [[-0.2, 1], [-1, 1.05], [-1.7, 1], [-2.4, 1.05], [-3, 0.95], [0.5, 0.8], [2.7, 0.8]]) { const cx = X + Math.cos(a) * s * l, cy = Y + Math.sin(a) * s * 0.8 * l; arnLine(set, X, Y, cx, cy, 1, cs[1]); for (let i = -4; i <= 4; i++) { const t = a + i * 0.3, n = s * (0.8 - Math.abs(i) * 0.04); for (let k = 0; k < n; k++) { const x1 = cx + Math.cos(t) * k, y1 = cy + Math.sin(t) * k * 0.85 + k * k * 0.05; set(x1, y1, cs[Math.sin(t) < -0.3 && Math.cos(t) < 0.5 ? 2 : 1]); if (k < n * 0.6) set(x1, y1 + 1, cs[1]); } } }
}
/** The king's granary yard. fire = the same yard while the middle granary burns. */
function sanKho(set, fire) {
  const r = makeRng(fire ? 73 : 72), H = sanH, FX = 164, rim = hex32(fire ? '#160A12' : '#2B1A18');
  if (fire) sanSky(set, 62, H(['#1D1020', '#2F1424', '#4E1B26', '#7A2A24', '#A8421F', '#D06A28']), (x, y) => y / 62 * 1.6 + Math.max(0, 4.2 - Math.hypot((x - FX) * 0.62, (y - 34) * 1.1) / 13));
  else sanSky(set, 62, H(['#8A5E52', '#AA6E49', '#C88645', '#DEA44C', '#EDC263', '#F8DE94']), (x, y) => y / 62 * 2.7 + Math.max(0, 3.2 - Math.hypot((x - 46) * 0.5, (y - 34) * 1.1) / 17));
  if (!fire) { sanDisc(set, 45, 31, 9, 9, hex32('#FBE6A6')); const cl = H(['#B4764E', '#EBBE6E']); for (const [x, y, w] of [[176, 12, 26], [204, 9, 18], [252, 26, 30], [92, 24, 14], [132, 28, 12]]) for (let i = -w; i <= w; i++) { const h = Math.round(3.4 * Math.sqrt(1 - (i / w) ** 2) * (0.5 + arnNoise(i / 5, y, 3))); for (let j = -h; j <= 1; j++) set(x + i, y + j, cl[j === 1 || i < 0 && j === -h ? 1 : 0]); } }
  const far = H(fire ? ['#3A1822', '#2C121D'] : ['#A27650', '#855F48']), farL = hex32(fire ? '#8A3420' : '#C99A5C');
  sanRidge(set, () => 48, 20, 0.017, 6, far[0], null); sanRidge(set, () => 53, 14, 0.03, 9, far[1], null);
  const hl = H(fire ? ['#28101A', '#3C1820', '#4E1F22'] : ['#74483A', '#8E5E42', '#A2704A']); // the king's hall, far off: a roof like a boat with its ends in the air
  for (let x = -34; x <= 34; x++) { const e = Math.abs(x) / 34, t = Math.round(17 - 9 * e ** 2.3), b = Math.round(35 - 6 * e ** 3); for (let y = t; y < b; y++) if (e < 0.74 || y - t < (1 - e) * 60) set(232 + x, y, y < t + 2 ? farL : (y - t) % 5 === 4 ? hl[0] : x < -4 ? hl[2] : hl[1]); if (e < 0.7) for (let y = b; y < 54; y++) set(232 + x, y, hl[(x + 40) % 7 < 2 ? 1 : 0]); }
  for (const d of [-1, 1]) for (const [a, b] of [[0, 0], [1, -1], [2, -2], [3, -2], [4, -1], [5, -1]]) { set(232 + d * (34 + a), 8 + b, farL); set(232 + d * (34 + a), 9 + b, hl[1]); }
  const pc = H(fire ? ['#241019', '#2C131C', '#6E2A1E'] : ['#5C4034', '#5E5638', '#8A7A42']); sanPalm(set, 74, 56, 36, 5, 9, pc); sanPalm(set, 196, 56, 36, -4, 8, pc); sanPalm(set, 288, 56, 42, 4, 9, pc); sanPalm(set, 128, 56, 30, 4, 7, pc);
  const fe = H(fire ? ['#1C0D16', '#31151C', '#6A2A1E'] : ['#4A3028', '#6E4A34', '#A87446']); // the yard's fence of split stakes
  for (let x = -1; x < LW; x += 4) { const h = 40 + Math.round(arnHash(x, 2, 8) * 4); for (let y = h; y < 60; y++) for (let i = 0; i < 4; i++) if (y > h + Math.abs(i - 1)) set(x + i, y, fe[i === 3 ? 0 : i === 0 ? (fire ? 1 : 2) : 1]); } for (const y of [46, 54]) for (let x = 0; x < LW; x++) { set(x, y, fe[2]); set(x, y + 1, fe[0]); }
  // ground: packed earth in flat tones, the drying mats on it
  const E = H(fire ? ['#24141C', '#321A20', '#432424', '#5C3026', '#7E4228'] : ['#503624', '#60432B', '#705033', '#80603B', '#94713F']), M = H(fire ? ['#3A2024', '#4A2A28', '#60362A', '#824A2C'] : ['#6A4E30', '#7C5E38', '#8C6C40', '#A0804A']);
  const lit = (x, y) => fire ? 4.1 - Math.sqrt(Math.hypot((x - FX) * 0.4, y - 58)) / 2.3 : 1.9 - Math.abs((x - 150) / 190) ** 2 - Math.abs(y - 98) / 74;
  for (let x = 0; x < LW; x++) { const top = 57 + Math.round(arnNoise(x / 11, 2, 5) * 3); for (let y = top; y < LH; y++) { const v = lit(x, y) + (arnNoise(x / 24, y / 8, 12) - 0.5) * 1.7 + (arnNoise(x / 8, y / 4, 13) - 0.5) * 0.5; set(x, y, E[clamp(Math.round(v + 0.2), 0, fire ? 4 : 3)]); } }
  // three long mats of split bamboo, thrown down a little crooked
  const mats = [[[26, 82], [146, 77], [155, 97], [16, 103]], [[172, 76], [292, 81], [304, 101], [166, 97]], [[78, 106], [238, 103], [256, 137], [62, 139]]];
  for (const q of mats) { const [p0, p1, p2, p3] = q; arnPoly(set, q.map(([x, y]) => [x + 2, y + 2]), (x, y) => E[clamp(Math.round(lit(x, y)) - 1, 0, 1)]);
    arnPoly(set, q, (x, y) => { const u = (x - p3[0]) / (p2[0] - p3[0]), yt = p0[1] + (p1[1] - p0[1]) * u, yb = p3[1] + (p2[1] - p3[1]) * u, v = (y - yt) / (yb - yt), n = arnNoise(x / 22, y / 7, 33), slat = Math.floor(v * (yb - yt) / 3), row = v * (yb - yt) - slat * 3, xl = p0[0] + (p3[0] - p0[0]) * v, xr = p1[0] + (p2[0] - p1[0]) * v, d = Math.min(x - xl, xr - x), k = lit(x, y) + (n - 0.5) * 1.6;
      if (d < 2) return (y & 1) ? E[1] : M[clamp(Math.round(k), 0, 3)]; if (d > 7 && d < 10) return M[0]; if (v < 0.07) return M[clamp(Math.round(k) + 1, 0, 3)]; return M[clamp(Math.round(k) - (row < 1 && n < 0.62 && Math.floor((x + slat * 19) / 38) % 3 ? 1 : 0), 0, 3)]; }); }
  const grN = H(fire ? ['#3E2220', '#5E3524', '#80492A'] : ['#7E5A2A', '#9E7430', '#BC9040']), gr0 = H(fire ? ['#6E3E26', '#A4602C', '#D08A3A'] : ['#97702F', '#C0913A', '#DDB352']); // grain swept to the edges, and what was spilt
  const heap = (x, y, w, h, dim) => { const gr = dim ? grN : gr0; for (let i = -w; i <= w; i++) { const t = h * (1 - (i / w) ** 2) * (0.75 + arnNoise((x + i) / 4, 2, 4) * 0.5); for (let j = -Math.round(t); j <= h * 0.35 * (1 - (i / w) ** 2); j++) set(x + i, y + j, gr[j < -t + 1.5 && i < w * 0.3 ? 2 : i > w * 0.35 || j > 0 ? 0 : 1]); } for (let k = 0; k < w; k++) { const a = x + (r() - 0.5) * w * 3.4, b = y + h * 0.4 + (r() - 0.3) * 5; set(a, b, gr[1]); set(a + 1, b, gr[0]); } };
  heap(160, 92, 13, 4); heap(156, 79, 8, 2); heap(18, 88, 13, 4); heap(300, 86, 13, 4); heap(268, 134, 17, 5, 1); heap(50, 137, 14, 4, 1);
  if (!fire) { const sh = E[0], cast = (x, y, w, n) => { for (let k = 0; k < n; k++) for (let i = -w; i <= w; i++) { const X = Math.round(x + i + k * 2.4), Y = y + k; if (Math.abs(i) < w * (1 - k / n * 0.6)) set(X, Y, k < n - 2 ? sh : E[1]); } }; cast(FX, 61, 17, 9); cast(16, 63, 17, 9); cast(306, 62, 17, 8); }
  const TH = H(fire ? ['#3A1A1C', '#5C2A20', '#84421F', '#B0642A', '#D88C3A'] : ['#5E3A20', '#8C5C28', '#B9822F', '#DBA842', '#F6D478']), WL = H(fire ? ['#1E0F16', '#3A1C1C', '#5A2E22', '#8A4A2A'] : ['#33201B', '#5E3E28', '#875C35', '#B4854A']);
  sanStore(set, 98, 58, 15, H(fire ? ['#2C1419', '#43201D', '#64321F', '#874A24', '#B06A2C'] : ['#6E4A30', '#8E6436', '#AE803E', '#C99C4C', '#DDB668']), H(fire ? ['#1E0F16', '#33191B', '#4A2520', '#6A3824'] : ['#4C3428', '#6A4A32', '#866040', '#A47C4E']), null, 3);
  sanStore(set, 256, 58, 15, H(fire ? ['#2C1419', '#43201D', '#64321F', '#874A24', '#B06A2C'] : ['#6E4A30', '#8E6436', '#AE803E', '#C99C4C', '#DDB668']), H(fire ? ['#1E0F16', '#33191B', '#4A2520', '#6A3824'] : ['#4C3428', '#6A4A32', '#866040', '#A47C4E']), null, 4);
  if (fire) { // black smoke first, then the granary in its fire
    const smk = [H(['#150C14', '#3A1A20', '#7A2C1E']), H(['#150C14', '#26151D', '#4A2023']), H(['#110A12', '#1D1119', '#30191F'])]; for (let k = 22; k >= 0; k--) { const t = k / 22, up = k % 3; sanPuff(set, Math.round(FX + 6 + t * 118 + (r() - 0.5) * 6), Math.round(19 - Math.sqrt(t) * 15 - up * 5 + (r() - 0.5) * 3), Math.round(7 + t * 6 + r() * 3), smk[t < 0.22 ? 0 : t < 0.55 ? 1 : 2], -1); }
    sanFlame(set, [[FX - 15, 40, 26, 7, 1], [FX + 15, 41, 24, 7, 3], [FX - 6, 34, 34, 9, 2], [FX + 7, 34, 30, 9, 5]], H(['#8E2A1C', '#C8481F', '#EC8A2C', '#FFD060'])); }
  sanStore(set, FX, 60, 25, fire ? H(['#1C0E14', '#2A1418', '#43201C', '#6E3420', '#A8521F']) : TH, fire ? H(['#160B12', '#2A1519', '#40201D', '#7A3C22']) : WL, rim, 5, fire);
  if (fire) { sanFlame(set, [[FX - 13, 38, 17, 5, 0], [FX - 3, 30, 27, 6, 1.5], [FX + 6, 35, 22, 6, 4], [FX + 15, 40, 15, 4.5, 2], [FX - 19, 41, 9, 3, 3]], H(['#B0341C', '#E0661F', '#F9B23E', '#FFF0B0'])); sanFlame(set, [[FX - 2, 54, 11, 5, 2], [FX + 9, 55, 7, 3, 1]], H(['#B0341C', '#E0661F', '#F9B23E', '#FFF0B0'])); }
  sanStore(set, 15, 63, 24, TH, WL, rim, 8); sanStore(set, 307, 62, 22, TH, WL, rim, 9);
  const SF = H(fire ? ['#2C1518', '#6A3520', '#A85F28', '#DA963C'] : ['#5A3A1E', '#A06E2A', '#CC9838', '#F2CE6C']), JR = H(fire ? ['#1A0D14', '#3A1C1C', '#5E2E22', '#9A5028'] : ['#3A211C', '#6B3E2A', '#935A38', '#C08650']), LD = [TH[1], TH[3]];
  for (const [x, y, h] of [[141, 64, 13], [150, 67, 14], [188, 65, 14], [180, 68, 12], [45, 66, 13], [238, 63, 12], [280, 66, 13]]) sanSheaf(set, x, y, h, SF);
  sanJar(set, 92, 66, 6, 12, JR, LD); sanJar(set, 82, 68, 5, 9, JR, LD); sanJar(set, 230, 67, 6, 12, JR, LD); sanJar(set, 288, 70, 6, 12, JR, LD);
  // near corners, darker: we stand among the stores
  const nS = H(fire ? ['#180B12', '#2C141A', '#43201E', '#6E3622'] : ['#3A261A', '#5E4022', '#80592A', '#A67A38']), nJ = H(fire ? ['#130910', '#22101A', '#36191C', '#6A3222'] : ['#241612', '#432819', '#5E3A24', '#855636']);
  for (const [x, y, h] of [[5, 122, 28], [25, 131, 24], [8, 146, 28]]) sanSheaf(set, x, y, h, nS); sanJar(set, 313, 122, 12, 25, nJ, nS.slice(1)); sanJar(set, 298, 134, 10, 20, nJ, nS.slice(1)); sanJar(set, 317, 146, 12, 24, nJ, nS.slice(1));
  if (fire) for (const q of mats) { const [p0, p1] = q; for (let x = p0[0]; x < p1[0]; x++) { const y = p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0]), d = Math.abs(x - FX); if (d < 95 && arnNoise(x / 6, y, 5) > 0.3) set(x, y, hex32(d < 50 && y < 90 ? '#C8702E' : '#8A4A2A')); } } // the mats catch the firelight on their far edge
  if (fire) { const em = H(['#E0661F', '#FFC050']); for (let k = 0; k < 46; k++) { const a = r() * TAU, d = 16 + r() * 95, x = FX + Math.cos(a) * d, y = 30 + Math.sin(a) * d * 0.36 - r() * 8, q = r() < 0.35 ? 1 : 0; if (y > 56 || y < 11 && x > 174 && x < 242) continue; set(x, y, em[q]); set(x + 1, y, em[0]); if (q) set(x, y - 1, em[0]); } }
}
function bgKho(set) { sanKho(set, false); }
function bgKhoChay(set) { sanKho(set, true); }
/** The bandits' camp: a hollow in the hills under low cloud, and the drum they stole. */
function bgTrai(set) {
  const r = makeRng(81), H = sanH, ink = hex32('#12140F');
  sanSky(set, 62, H(['#2C322E', '#394039', '#485044', '#5A6150', '#6E725A']), (x, y) => y / 40 * 2.6 + (arnNoise(x / 34, y / 6, 4) - 0.5) * 3 + Math.max(0, 1.4 - Math.abs(x - 170) / 70));
  const bowl = (a, b, k) => x => a + b - b * Math.min(1, Math.abs(x - 168) / k) ** 1.5; // the hills climb to both sides
  sanRidge(set, bowl(26, 18, 170), 9, 0.04, 5, hex32('#3F4A3E'), hex32('#4B5746')); sanRidge(set, bowl(20, 32, 165), 11, 0.05, 15, hex32('#2C382F'), hex32('#374538'));
  const tr = H(['#1F2A24', '#26332A', '#33432F']); for (let i = 0; i < 26; i++) { const x = i * 13 + r() * 8, y = bowl(28, 28, 160)(x) + r() * 6; arnMass(set, r, Math.round(x), Math.round(y), 8 + r() * 4 | 0, 5 + r() * 3 | 0, tr); }
  for (let y = 44; y < 60; y++) for (let x = 0; x < LW; x++) if (y > bowl(38, 14, 160)(x)) set(x, y, tr[0]);
  const st = H(['#1B1812', '#3A3020', '#544630', '#75633F', '#9A8656']); // sharpened stakes, no two alike
  for (let x = -2; x < LW; x += 5) { const h = Math.round(25 + arnHash(x, 1, 5) * 7 + 3 * Math.sin(x / 23)), ln = (arnHash(x, 4, 5) - 0.5) * 0.16; for (let y = h; y < 62; y++) { const w = Math.min(5, 1 + (y - h) * 0.7), X = Math.round(x + ln * (60 - y) + (5 - w) / 2); for (let i = 0; i < w; i++) set(X + i, y, y < h + 6 ? (i < w / 2 ? st[4] : st[3]) : i >= 4 ? st[0] : i === 0 ? st[2] : st[1]); } }
  for (const y0 of [39, 50]) for (let x = 0; x < LW; x++) { const y = Math.round(y0 + Math.sin(x / 31) * 1.4); set(x, y, st[3]); set(x, y + 1, st[1]); set(x, y + 2, st[0]); if ((x + 200) % 20 < 3) { set(x, y - 1, hex32('#8C7A50')); set(x, y, hex32('#6A5A38')); set(x, y + 1, hex32('#8C7A50')); } }
  // ground: trodden mud, dead grass at the rim
  const G = H(['#1B211B', '#252D22', '#313A29']), M = H(['#2A2820', '#353026', '#41392C', '#4E4434']), zone = (x, y) => Math.hypot((x - 162) / 150, (y - 98) / 42) + (arnNoise(x / 17, y / 7, 3) - 0.5) * 0.42;
  for (let x = 0; x < LW; x++) { const top = 58 + Math.round(arnNoise(x / 9, 4, 9) * 3); for (let y = top; y < LH; y++) { const z = zone(x, y), n = arnNoise(x / 26, y / 6, 14) + (arnNoise(x / 9, y / 4, 15) - 0.5) * 0.3, fl = Math.max(0, 1 - Math.hypot((x - 24) / 60, (y - 62) / 22)); set(x, y, z > 1 ? (fl > 0.4 ? M[2] : G[clamp(Math.floor(n * 3 - (y > 128 ? 1 : 0)), 0, 2)]) : M[clamp((z > 0.86 ? 0 : 1) + (n > 0.52 && z < 0.8 ? 1 : 0) + (n > 0.68 && z < 0.6 || fl > 0.3 ? 1 : 0), 0, 3)]); } }
  for (const [y0, k] of [[84, 0.05], [90, 0.05], [111, -0.04], [119, -0.04]]) for (let x = 26; x < 300; x++) { const y = Math.round(y0 + (x - 160) * k + Math.sin(x / 26) * 2), n = arnNoise(x / 14, y0, 6); if (n < 0.42) continue; set(x, y, M[0]); set(x, y + 1, M[0]); if (n > 0.55) set(x, y + 2, M[3]); } // the drum was dragged in on a sledge
  const tg = H(['#28321F', '#4A5434']); for (let y = 62; y < 141; y += 4) for (let x = 3; x < 318; x += 6) if (arnNoise(x / 13, y / 9, 7) > 0.56 && arnHash(x, y, 7) < 0.75) { const z = zone(x, y); if (z > 0.95 && z < 1.25) arnTuft(set, x + arnHash(x, y, 2) * 4, y, 4 + arnHash(x, y, 3) * 3, tg); }
  // lean-tos
  const tent = (X, Y, w, h, d) => { const cs = H(['#2A2719', '#403A25', '#5A4F31', '#766842']), ax = X - d * w * 0.45, rx = X + d * w * 0.75, ry = Y - h + 5, gx = X + d * w * 1.05, fx = X - d * w * 0.02; // two crossed poles, a ridge, palm leaves laid to the ground
    arnPoly(set, [[X - d * w * 0.95, Y], [ax, Y - h], [fx, Y]], hex32('#12110D')); arnPoly(set, [[ax, Y - h], [rx, ry], [gx, Y - 1], [fx, Y + 1]], (x, y) => { const v = clamp((y - (Y - h)) / h, 0, 1), xl = ax + (fx - ax) * v, xr = rx + (gx - rx) * v, u = (x - xl) / (xr - xl), n = arnHash(Math.floor(u * w / 2.4), X, 4), k = v * 4.3 + n * 0.35, q = k % 1; return cs[clamp((d > 0 ? 1 : 2) + (q < 0.25 ? 1 : 0) - (q > 0.82 ? 1 : 0) - (n > 0.8 ? 1 : 0) + (Math.floor(u * 9) === 3 ? 1 : 0), 0, 3)]; });
    for (let i = 0; i <= w; i++) { const u = i / w, x = fx + (gx - fx) * u; for (let k = 0; k < arnHash(i >> 1, X, 6) * 4; k++) set(x, Y + k - 1, cs[1]); }
    arnLine(set, X - d * w * 0.95, Y + 1, ax + d * 4, Y - h - 8, 2, st[4]); arnLine(set, fx, Y + 1, ax - d * 4, Y - h - 8, 2, st[3]); arnLine(set, ax, Y - h, rx + d * 3, ry, 2, st[4]); };
  tent(22, 59, 24, 30, 1); tent(226, 58, 20, 26, 1); tent(300, 63, 26, 34, -1);
  const flag = (X, B, h, d, s) => { for (let y = B - h; y <= B; y++) { set(X, y, st[3]); set(X + 1, y, st[0]); } for (let i = 0; i < 17; i++) { const sag = Math.sin(i / 5 + s) * 1.6 + i * 0.12, len = 19 - i * 0.25 - (arnHash(i >> 1, s, 2) * 9 | 0); for (let j = 0; j < len; j++) { if (arnHash((i + 1) / 3 | 0, j / 4 | 0, s) > 0.93 && i > 4) continue; const x = X + (i + 1) * d, y = B - h + 3 + j + sag; set(x, y, hex32(j === 0 ? '#3A3634' : (i + s * 3) % 7 < 2 ? '#2A2829' : '#19181C')); } }
    const cx = X + d * 8, cy = B - h + 11; for (let a = 0; a < 26; a++) if (a % 9 > 1) set(cx + Math.cos(a / 26 * TAU) * 4, cy + Math.sin(a / 26 * TAU) * 4, C(9)); for (const [a, b] of [[-1, -1], [0, -2], [1, -3], [2, -1]]) set(X + a, B - h - 1 + b, hex32('#7C7460')); };
  flag(188, 60, 58, 1, 2); flag(148, 58, 52, -1, 4); flag(280, 60, 56, -1, 5); flag(44, 60, 40, 1, 7);
  // the camp fire: warm on everything to its right
  for (let k = 0; k < 9; k++) sanPuff(set, Math.round(28 + Math.sin(k * 0.8) * 3 + k), 40 - k * 5, 3 + (k >> 1), H(['#40453C', '#4C5146', '#5A5E50']));
  for (let i = -11; i <= 11; i += 5) sanDisc(set, 27 + i, 65 + (Math.abs(i) < 8 ? 1 : 0), 3, 2, (x, y) => hex32(y < 0 ? '#7A6A50' : '#2E281E')); arnLine(set, 18, 64, 35, 60, 2, hex32('#3A2216')); arnLine(set, 36, 64, 19, 60, 2, hex32('#5A3420'));
  sanFlame(set, [[23, 63, 14, 4, 1], [28, 63, 20, 5, 2.5], [32, 63, 12, 4, 4]], H(['#8E2A1C', '#D2541F', '#F2A038', '#FFE79A']));
  for (const [x, y, w, h] of [[139, 63, 7, 9], [130, 65, 6, 7]]) { const s = H(['#1E1B15', '#4A4230', '#665A40', '#857552']); sanDisc(set, x, y - h / 2, w, h / 2 + 1, (a, b) => s[a > w * 0.6 || b > h * 0.35 ? 1 : a < -w * 0.1 && b < 0 ? 3 : 2]); for (let k = 0; k < 4; k++) for (let i = -1 - (k > 1); i <= 1 + (k > 1); i++) set(x + i, y - h - k, s[k === 1 ? 0 : 2]); } // sacks of the king's rice
  sanTrong(set, 165, 45);
  const nk = H(['#0E0F0C', '#1C1B15', '#322B1D', '#51452C']); for (const [x, y, dx, h] of [[2, 126, 12, 40], [-6, 142, 20, 42], [18, 146, 8, 34], [319, 122, -12, 40], [326, 142, -20, 44], [302, 146, -9, 34]]) for (let k = 0; k <= h; k++) { const w = k > h - 7 ? (h - k) * 0.8 + 1 : 6.5; for (let i = 0; i < w; i++) set(x + dx * k / h + i - w / 2, y - k, nk[k > h - 7 ? 3 : i < 1.5 ? 2 : i < 4 ? 1 : 0]); } for (const [a, b, c, d] of [[-2, 122, 24, 126], [322, 118, 296, 126]]) { arnLine(set, a, b, c, d, 3, nk[2]); arnLine(set, a, b + 2, c, d + 2, 1, nk[0]); } // near us, a hedge of sharpened stakes
}
function sanTrong(set, X, Y) { // THE LANDMARK: the bronze drum lying on its side on a sledge, its face to us, half under sacking
  const Z = sanH(['#2A1D16', '#523619', '#83581F', '#B58331', '#E2B550', '#FFE9A0']), S = sanH(['#2B261D', '#4A4230', '#655A40', '#837553', '#A09068']), ink = hex32('#14110D'), R = 19;
  for (let y = 18; y < 23; y++) for (let x = -27; x < 31; x++) if ((x / 30) ** 2 + ((y - 20) / 4) ** 2 < 1.1) set(X + x, Y + y, hex32('#1C1A14'));
  for (let x = 0; x < 22; x++) { const h = x < 5 ? 17.5 : x < 13 ? 17.5 - (x - 5) * 0.75 : 11.5 + (x - 13) * 0.55; for (let y = -h; y <= h; y++) { const u = y / h; set(X + 4 + x, Y - 1 + y, Math.abs(y) > h - 1 || x > 20 ? ink : Z[clamp((u < -0.6 ? 2 : u < -0.1 ? 3 : u < 0.4 ? 1 : 0) - (x % 7 === 4 ? 1 : 0), 0, 5)]); } } // its waist and foot, going away to the right
  for (let y = -R - 1; y <= R + 1; y++) for (let x = -R; x <= R; x++) { const u = (x + 0.5) / (R * 0.88), v = (y + 0.5) / R, q = Math.hypot(u, v); if (q > 1.06) continue; if (q > 1) { set(X - 3 + x, Y + y, ink); continue; } const a = Math.atan2(v, u), ray = Math.abs(((a / TAU * 12 % 1) + 1) % 1 - 0.5) * 2, l = -(u * 0.7 + v * 0.7);
    let t = 3; if (q > 0.9) t = l > 0 ? 5 : 3; else if (q > 0.84) t = 1; else if (q > 0.68) t = ((a / TAU * 18 % 1) + 1) % 1 < 0.5 ? 4 : 2; else if (q > 0.63) t = 1; else if (q > 0.5) t = 3; else if (q > 0.46) t = 1; else t = q < 0.13 || q < 0.45 * (1 - ray * 0.95) ? 5 : 2; if (l < -0.35) t -= 1; if (l < -0.7) t -= 1; if (l > 0.5 && t === 3) t = 4; set(X - 3 + x, Y + y, Z[clamp(t, 0, 5)]); }
  // the sacking: thrown over the top, slipping down the right side
  const top = x => -22 + ((x - 3) / 25) ** 2 * 11 + (x > 14 ? (x - 14) * 0.55 : 0) + Math.sin(x / 3.4) * 0.7, low = x => x < -9 ? -14 + (x + 9) * 0.3 : -14 + (x + 9) * 0.95 + Math.sin(x / 2.4) * 1.5; for (let x = -15; x <= 27; x++) { const a = Math.round(top(x)), b = Math.round(Math.min(19, low(x))); for (let y = a; y <= b; y++) { const f = Math.sin((x - y * 0.45) / 2.7 + arnNoise(x / 7, y / 9, 2) * 2); set(X + x, Y + y, y === a || y === b ? S[0] : S[clamp((f > 0.55 ? 3 : f > -0.35 ? 2 : 1) + (y < a + 4 && x < 8 ? 1 : 0) - (x > 17 ? 1 : 0), 0, 4)]); } set(X + x, Y + b + 1, ink); }
  for (const x of [8, 9]) for (let y = -21; y < 6; y++) set(X + x + Math.round((y + 21) * 0.25), Y + y, hex32((y & 3) < 2 ? '#B09A60' : '#6A5832')); // rope
  for (let x = -26; x <= 30; x++) { set(X + x, Y + 19 - (x < -20 ? -20 - x : 0), hex32('#7A6440')); set(X + x, Y + 20 - (x < -20 ? -20 - x : 0), hex32('#4E3E28')); set(X + x, Y + 21 - (x < -20 ? -20 - x : 0), ink); }
  for (const [a, b] of [[-14, -10], [-13, -11], [-14, -11], [-15, -11], [-14, -12], [-14, -13], [-16, -11], [-12, -11], [-14, -9]]) set(X + a, Y + b, hex32('#FFF6D0')); // the glint
}
/** The landing on the Red River at night. */
function bgBen(set) {
  const r = makeRng(91), H = sanH, MX = 157;
  sanSky(set, 24, H(['#0E1229', '#141A37', '#1C2549', '#28345E', '#3A4A78']), (x, y) => y / 24 * 2.2 + Math.max(0, 2.6 - Math.hypot(x - MX, (y - 9) * 1.2) / 17));
  for (const [x, y] of [[184, 5], [214, 12], [240, 4], [262, 14], [20, 6], [60, 12], [196, 16], [286, 2]]) { set(x, y, C(19)); set(x + 1, y, C(18)); }
  sanDisc(set, MX, 10, 8, 8, (x, y) => hex32((x + 2) ** 2 + (y + 2) ** 2 > 62 ? '#B9A88C' : (x - 2) ** 2 / 9 + (y - 1) ** 2 / 5 < 1 || (x + 3) ** 2 + (y + 3) ** 2 / 2 < 3 ? '#D6C49A' : '#F4E6BC'));
  sanRidge(set, () => 24, 9, 0.028, 3, hex32('#182242'), null, 26); sanRidge(set, () => 26, 5, 0.07, 8, hex32('#0F1730'), null, 28);
  const W = H(['#10183A', '#16224A', '#1E2E5C', '#2C4274', '#4A689C']), road = H(['#5A78A4', '#A8AE9E', '#F0E2B4']);
  for (let y = 26; y < 72; y++) { const k = (y - 26) / 46, hw = 4 + k * 17; for (let x = 0; x < LW; x++) { const s = arnNoise(x / (k < 0.35 ? 8 : 14), y / (k < 0.35 ? 1.3 : 2.1), 5), d = Math.abs(x - MX + Math.sin(y * 0.7) * 2) / hw; let c = W[s > 0.74 ? 3 : s > 0.42 - k * 0.1 ? 2 : 1]; const m = 1.25 - d - s * 0.95; if (d < 2.2 && s > 0.62) c = W[4]; if (m > 0.1) c = road[m > 0.62 ? 2 : m > 0.36 ? 1 : 0]; set(x, y, c); } }
  for (const [x, w] of [[10, 1], [40, 0], [92, 1], [122, 0], [206, 1], [236, 0], [246, 1], [300, 0]]) { set(x, 23, hex32('#FFC65A')); set(x + 1, 23, hex32('#D8862E')); for (let y = 27; y < 34 + w * 3; y += 2) { set(x + (y >> 1 & 1), y, hex32('#A86A34')); set(x + 1 + (y >> 1 & 1), y, hex32('#7A4C38')); } } // fires on the far bank
  sanThuyen(set, 92, 56, -1, 0.78, H(['#0B0E20', '#141A33', '#202A4A', '#38487A', '#6480AC']), 2); sanThuyen(set, 176, 60, 1, 1, H(['#0D0A16', '#221B2A', '#3A2C36', '#5E4642', '#8E6E54']), 1);
  // the landing: wet planks, mud and water at its sides
  const P = H(['#121528', '#1C2038', '#262A44', '#313650', '#424A66']), MU = H(['#10142A', '#181B30', '#222438']);
  for (let x = 0; x < LW; x++) for (let y = 60 + Math.round(arnNoise(x / 12, 4, 6) * 5); y < LH; y++) { const n = arnNoise(x / 19, y / 6, 24); set(x, y, n > 0.7 && y < 134 ? W[n > 0.8 ? 3 : 2] : MU[n > 0.46 ? 2 : n > 0.26 ? 1 : 0]); }
  let y0 = 60; for (let row = 0; y0 < LH; row++) { const h = Math.min(13, 5 + row), cut = 40 + arnHash(row, 2, 3) * 60 | 0; for (let y = y0; y < y0 + h; y++) for (let x = 0; x < LW; x++) { const jag = (arnHash(row, x < 160 ? 1 : 2, 9) - 0.5) * 15, k = (y0 - 58) * 0.3, L = Math.round(44 - k + jag), Q = Math.round(278 + k + jag); if (x < L || x > Q) continue; const seg = Math.floor((x + cut) / 92), jn = (x + cut) % 92, tone = 1 + (arnHash(row, seg, 4) > 0.4 ? 1 : 0), v = y - y0;
      const wet = arnNoise(x / 15, y / 3.2, 28) - Math.abs(x - MX - 2) / 120 - (y - 60) / 300; let c = P[v === h - 1 ? 0 : v === 0 ? tone + 1 : tone]; if (jn < 1 && v) c = P[0]; if (wet > 0.42 && v > 0 && v < h - 1) c = P[wet > 0.55 && v === 1 ? 4 : 3]; if ((jn === 5 || jn === 86) && v === (h >> 1)) c = P[0]; const mud = arnNoise(x / 17, y / 5, 71) + Math.max(0, 1 - Math.min(x - L, Q - x) / 26) * 0.35; if (mud > 0.74 && v && v < h - 1) c = hex32(mud > 0.88 ? '#1E1C2C' : '#28263A'); if (x === L || x === Q) c = P[v ? 1 : 3]; set(x, y, c); }
    for (let x = 0; x < LW; x++) { const jag = (arnHash(row, x < 160 ? 1 : 2, 9) - 0.5) * 15, k = (y0 - 58) * 0.3; if (x >= Math.round(44 - k + jag) && x <= Math.round(278 + k + jag)) set(x, y0 + h, P[0]); } y0 += h; }
  // stilt posts along the water's edge, rope between them
  const po = H(['#0C0B18', '#262036', '#443A4C', '#76687A']), post = (x, b, h, w) => { for (let y = b - h; y <= b; y++) for (let i = 0; i < w; i++) set(x + i, y, po[y === b - h ? 3 : i === 0 ? 3 : i < w / 2 ? 2 : i < w - 1 ? 1 : 0]); for (let i = -1; i <= w; i++) { set(x + i, b - h + 4, hex32('#8A7A66')); set(x + i, b - h + 5, hex32('#4A4048')); } };
  for (const [x, b, h] of [[46, 64, 17], [91, 63, 14], [140, 64, 16], [182, 64, 13], [230, 64, 15], [280, 65, 18]]) post(x, b, h, 4); for (const [a, b, c, d] of [[49, 52, 91, 54], [95, 54, 140, 53], [234, 54, 280, 52]]) for (let i = a; i < c; i++) { const t = (i - a) / (c - a); set(i, b + (d - b) * t + Math.sin(t * Math.PI) * 6, hex32('#6A5E62')); }
  // the lamp on its bent pole
  post(10, 74, 58, 4); arnLine(set, 12, 24, 30, 22, 2, po[2]); arnLine(set, 12, 34, 22, 23, 1, po[1]); const LX = 29, LY = 36; for (let y = 24; y < 31; y++) set(LX, y, po[3]);
  for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const d = Math.hypot(x, y); if (d < 12.5 && d > 5 && (d < 8.5 || sanB(LX + x, LY + y) > 0.55)) set(LX + x, LY + y, hex32(d < 8.5 ? '#5C4448' : '#3A3250')); }
  sanDisc(set, LX, LY, 5, 6, (x, y) => hex32(Math.abs(y) > 4 ? '#6B3F16' : (x + 10) % 4 === 1 ? '#C07A2C' : Math.abs(x) < 3 ? '#FFE9A0' : '#F0AE40'));
  for (let y = 62; y < 90; y++) for (let x = 0; x < 72; x++) { const d = Math.hypot((x - LX) / 38, (y - 75) / 13) + (arnNoise(x / 9, y / 3, 8) - 0.5) * 0.25; if (d < 0.9) set(x, y, hex32(d < 0.48 ? (arnNoise(x / 9, y / 2, 9) > 0.6 ? '#7A5640' : '#54404A') : d < 0.72 ? '#3E3448' : '#2C2A42')); } // its light on the mud
  
  const re = H(['#0A0D1C', '#131B30', '#24304A']); for (const [x0, w, b, n] of [[-2, 30, 146, 20], [292, 34, 146, 24], [300, 24, 88, 12], [0, 12, 96, 7]]) for (let i = 0; i < n; i++) { const x = x0 + r() * w, h = 22 + r() * 24, l = (r() - 0.5) * 0.6; for (let k = 0; k < h; k++) { const X = x + l * k * k / h; set(X, b - k, re[i % 3 ? 0 : 1]); if (k < h * 0.6) set(X + 1, b - k, re[0]); if (i % 4 === 0 && k > h - 8) { set(X + 1, b - k, re[2]); set(X, b - k, re[2]); set(X - 1, b - k, re[1]); } } }
}
function sanThuyen(set, X, Y, d, s, cs, look) { // a Đông Sơn war boat moored side-on: prow at X rising into a Lạc bird's head; d = 1 it lies to the right
  const S = (x, y, c) => set(X + d * x, Y + y, c), len = 170, z = v => Math.round(v * s), gold = look === 1 ? sanH(['#7A5030', '#C08A3C', '#F0C868']) : [cs[2], cs[3], cs[4]];
  for (let x = 0; x < len; x++) { const k = x / s, t = Math.round((-14 - 26 * Math.exp(-k / 11)) * s), b = Math.round((2 - 20 * Math.exp(-k / 13)) * s); for (let y = t; y <= b; y++) { const v = (y - t) / Math.max(1, b - t); S(x, y, y === t ? cs[4] : y === t + 1 ? cs[3] : y > b - 2 ? cs[0] : v < 0.32 ? cs[2] : v < 0.42 ? cs[0] : v < 0.72 ? cs[1] : cs[0]); }
    if (k > 16 && look === 1) { const m = t + 6, q = (x % 12) - 6; for (let y = -2; y <= 2; y++) { const g = Math.hypot(q, y); if (g < 2.7 && g > 1.4) S(x, m + y + 1, gold[0]); } } }
  for (let x = 0; x < len; x++) for (let y = 3; y < 7; y++) if (arnNoise((X + x) / 9, y / 1.5, 3) > 0.4) S(x, y, cs[0]);
  // neck, head, crest and the long beak
  const s0 = s; s *= 1.3; const hx = z(-1), hy = Math.round(-41 * s0); for (let k = 0; k <= 12; k++) { const u = k / 12, w = z(5 - u * 1.5); for (let i = 0; i < w; i++) S(hx + z(3 - Math.sin(u * 2.4) * 3) + i, Math.round((-34 - u * 7) * s0), cs[i === 0 ? 4 : i === 1 ? 3 : 2]); }
  sanDisc((x, y) => S(x, y, cs[0]), hx, hy - z(2), 4.6 * s + 1, 3.8 * s + 1, 0); sanDisc((x, y, c) => S(x, y, c), hx, hy - z(2), 4.6 * s, 3.8 * s, (x, y) => cs[y < -1 ? 4 : x > 1 ? 2 : 3]); for (let i = 0; i < z(14); i++) { const u = i / z(14), y = hy - z(2) + Math.round(u * u * 5 * s); S(hx - z(4) - i, y, gold[2]); S(hx - z(4) - i, y + 1, gold[u < 0.5 ? 2 : 1]); if (u < 0.6) S(hx - z(4) - i, y + 2, gold[0]); }
  for (const [q, n] of [[1, 10], [0, 14]]) for (let i = 0; i < z(n); i++) { const u = i / z(n), X = hx + z(2) + i, y = hy - z(4) + z(q * 3) - Math.round(Math.sin(u * 2.7) * z(3.2 - q)); S(X, y, q === 1 ? cs[4] : gold[2 - (q >> 1)]); S(X, y + 1, q === 1 ? cs[2] : gold[u > 0.7 ? 0 : 1]); } // crest feathers swept back
  for (const [a, b] of [[-2, 0], [-1, 0], [-2, 1], [-1, 1]]) S(hx + a, hy - z(3) + b, a === -2 && !b ? gold[2] : cs[0]);
  s = s0; const a = z(52), b = z(118); for (let x = a; x < b; x++) { const u = (x - a) / (b - a) * 2 - 1, h = Math.round(20 * s * Math.sqrt(1 - Math.abs(u) ** 3.2)); for (let y = 0; y < h; y++) S(x, z(-14) - y, y > h - 2 ? cs[4] : (x - a) % 9 === 0 ? cs[0] : y > h * 0.62 ? cs[3] : y % 5 === 0 ? cs[1] : cs[2]); } // the rounded mat roof
}
// ==== CH1 SAN END ====
// ==== CH1 HO: Hồ Tây, its two battle grounds ====
// Shared by the two grounds and the map: cold jade, silver mist, plum rock; red-gold belongs to fire alone.
const HO_ROCK = ['#1E2B33', '#30434A', '#4A6163', '#6D8580', '#9DB0A2'].map(hex32), HO_PLUM = ['#0E0A16', '#181121', '#231930', '#30233F', '#40304F', '#544260'].map(hex32), HO_MIST = hex32('#B4C4BC');
let hoTilt = 0, hoRim = 0; // written by hoCell: which way this chip of stone leans (0-1), and how far the pixel is from the next chip
function hoCell(x, y, s) { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, k = 0; for (let v = j - 1; v <= j + 1; v++) for (let u = i - 1; u <= i + 1; u++) { const h = arnHash(u, v, s), dx = u + h - x, dy = v + (h * 17.3 % 1) - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; k = h; } else if (d < b) b = d; } hoTilt = k * 7.7 % 1; hoRim = Math.sqrt(b) - Math.sqrt(a); }
function hoRockForm(set, pts, pal, s, { R = 14, size = 9, moss = null, dim = 0 } = {}) { // a mass of stone from its outline: rounded at the edge, chipped into planes, lit from the upper left
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), n = pts.length;
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    let on = false, d = 1e9, nx = 0, ny = 0; const X = x + 0.5, Y = y + 0.5;
    for (let i = 0, j = n - 1; i < n; j = i++) { const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1]; if ((ay > Y) !== (by > Y) && X < (bx - ax) * (Y - ay) / (by - ay) + ax) on = !on;
      const ex = bx - ax, ey = by - ay, t = clamp(((X - ax) * ex + (Y - ay) * ey) / (ex * ex + ey * ey), 0, 1), qx = X - ax - t * ex, qy = Y - ay - t * ey, q = qx * qx + qy * qy; if (q < d) { d = q; nx = qx; ny = qy; } }
    if (!on) continue; d = Math.sqrt(d) || 0.1; const slope = Math.max(0, 1 - d / R) / d, li = (nx * 0.62 + ny * 0.78) * slope; hoCell(x / size + y / size * 0.3, y / size * 0.75, s);
    let t = 1.75 + li * 1.7 + (hoTilt - 0.5) * 1.7 - dim; if (hoRim < 0.09) t -= 1.1;
    if (moss && ny * slope > 0.25 + arnHash(x >> 1, 3, s) * 0.35 && d < 6) { set(x, y, moss[li > 0.75 ? 2 : li > 0.4 ? 1 : 0]); continue; }
    set(x, y, pal[clamp(Math.round(t), 0, pal.length - 1)]); }
}
const HO_FOX = [[262, 86], [270, 66], [281, 48], [291, 33], [293, 26], [296, 5], [308, 20], [311, 21], [318, 1], [328, 24], [335, 33], [343, 41], [356, 45], [370, 48], [381, 51], [386, 56], [383, 62], [374, 64], [362, 61], [348, 60], [339, 63], [333, 71], [331, 86]]; // the hill of the lair, in map pixels: ears, brow, long snout to the right, jaws open over the cave
function hoSpiral(set, cx, cy, R, c, turns = 2.4, sq = 1, w = 1) { for (let a = 0; a < turns * TAU; a += 0.6 / Math.max(1, a / turns / TAU * R)) { const q = a / (turns * TAU) * R; for (let i = 0; i < w; i++) set(cx + Math.cos(a) * q + i, cy + Math.sin(a) * q * sq, c); } }
function hoFlame(set, x, y, h, k = 0) { // fox fire: a red-gold drop with a pale heart, its tip curling like a tail
  for (let j = 0; j < h; j++) { const u = j / h, w = h * 0.36 * Math.sin(Math.PI * Math.min(1, 0.22 + u * 0.8)) ** 0.8 * (1 - u * 0.45), o = Math.sin(u * 3.2 + k) * u * h * 0.22; for (let i = -Math.round(w); i <= Math.round(w); i++) { const e = Math.abs(i) / (w + 0.5) + u * 0.5; set(x + o + i, y - j, C(e < 0.42 ? 7 : e < 0.72 ? 15 : e < 1 ? 14 : 11)); } }
}
const hoHaze = (get, set, x0, y0, rx, ry, c, k) => { for (let y = Math.max(0, y0 - ry | 0); y <= y0 + ry; y++) for (let x = Math.floor(x0 - rx); x <= x0 + rx; x++) { const q = 1 - Math.hypot((x - x0) / rx, (y - y0) / ry); if (q <= 0) continue; const n = Math.floor(q * 3.2 + BAYER[(y & 3) * 4 + (x & 3)] * 0.9); if (n > 0) { const v = get(x, y); if (v) set(x, y, gdMix(v, c, Math.min(3, n) * k)); } } };
const hoAt = (x, y) => (x >= 0 && y >= 0 && x < LW && y < LH ? BGPX[y * LW + x] : 0);
function hoReeds(set, r, x, y, n, h, cs, spread = 9) { for (let i = 0; i < n; i++) { const a = x + (r() - 0.5) * spread, H = h * (0.6 + r() * 0.5), l = (r() - 0.5) * 0.5; for (let k = 0; k < H; k++) { const X = a + l * k * k / H; set(X, y - k, cs[k > H * 0.6 ? 2 : k > H * 0.25 ? 1 : 0]); if (k < H * 0.5) set(X + 1, y - k, cs[0]); } if (i % 3 === 0) { const X = a + l * H; for (let k = 0; k < 5; k++) { set(X, y - H - k, cs[3]); set(X + 1, y - H - k, cs[0]); } } else if (i % 3 === 1) for (let k = 0; k < H * 0.45; k++) set(a + l * H * 0.3 + k * (l > 0 ? 0.8 : -0.8), y - H * 0.5 - k * 0.7 + k * k * 0.09, cs[1]); } }
const HO_HERON = ['....##.......', '.....#ww.....', '......wkwoo..', '......ww..ooo', '.......w.....', '......ww.....', '.....ww......', '....ww.......', '..wwwww......', '.wwwwwwws....', 'wwwswwws.....', 'wsswwws......', 'sssswss......', '##.ss.s......', '#...l.l......', '....l.l......', '....l.l......', '....l.ll.....'];

function bgHoTay(set) { // the shore at first light: a pale sun behind the fox's hill, mist standing on the water
  const r = makeRng(211), H = a => a.map(hex32), B = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], SX = 160, SY = 21;
  const sky = H(['#5B6A7E', '#6F7F8D', '#87959A', '#A2A8A2', '#BDB5A4', '#D3BFA6', '#E3CDA8']);
  for (let y = 0; y < 44; y++) for (let x = 0; x < LW; x++) { const v = y / 44 * 3.7 + Math.max(0, 2.6 - Math.hypot((x - SX) * 0.75, y - SY - 4) / 17) + (arnNoise(x / 46, y / 5, 3) - 0.5) * 1.1, n = Math.floor(v); set(x, y, sky[clamp(n + (v - n > 0.42 + B(x, y) * 0.22 ? 1 : 0), 0, 6)]); }
  for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) if (x * x + y * y < 190 && !(y > 5 && (y & 3) === 1)) set(SX + x, SY + y, hex32(x * x + y * y > 160 ? '#DCCBA4' : '#F0E3BC'));
  const hill = (base, amp, f, s, c, m) => { for (let x = 0; x < LW; x++) { const h = Math.round(base - amp * (arnNoise(x * f, 0, s) * 0.8 + arnNoise(x * f * 3.3, 1, s) * 0.2)); for (let y = h; y < 44; y++) set(x, y, (y - 33) / 10 > B(x, y) * 0.55 + 0.25 ? m : c); } };
  hill(41, 27, 0.017, 6, hex32('#92A0A2'), hex32('#B4B8AB')); hill(43, 19, 0.029, 9, hex32('#768B90'), hex32('#A0ACA5'));
  // the lair, far off: ears against the sun, one ember for an eye
  const FX = x => 101 + (x - 262) * 0.62, FY = y => 5 + y * 0.44, body = HO_FOX.slice(0, 17).map(([x, y]) => [FX(x), FY(y)]); body.push([FX(384), 43], [FX(262), 43]);
  arnPoly(set, body, (x, y) => hex32(y > 37 + B(x, y) * 5 ? '#7D9294' : '#465D68')); arnPoly(set, [[FX(337), 43], [FX(339), FY(72)], [FX(346), FY(65)], [FX(356), FY(63)], [FX(366), FY(66)], [FX(372), FY(74)], [FX(373), 43]], hex32('#243743')); set(FX(322), FY(42), C(14)); set(FX(322) + 1, FY(42), C(11)); set(FX(352), 41, C(14)); set(FX(352), 40, C(15));
  // pines on the points of land
  const pine = H(['#354C55', '#466067', '#5D7779']); for (const [x, h] of [[14, 25], [24, 33], [33, 22], [90, 17], [97, 23], [208, 20], [217, 28], [226, 22], [236, 30], [246, 18], [268, 24], [279, 31], [290, 21]]) { for (let k = 0; k < h; k++) set(x, 44 - k, pine[0]); for (let i = 0; i < 4; i++) { const w = 7 - i * 1.5, y = 44 - h * (0.42 + i * 0.19); for (let j = -2; j <= 1; j++) for (let a = -w; a <= w; a++) if (Math.abs(a) / w + (j < 0 ? -j * 0.33 : j * 0.2) < 1) set(x + a + (i & 1 ? 1 : -1), y + j, pine[j < 0 && a < 0 ? 2 : j < 1 ? 1 : 0]); } }
  for (const [a, b, c] of [[-10, 52, 42], [80, 110, 43], [196, 262, 42], [256, 330, 41]]) for (let x = a; x < b; x++) for (let y = c - 1 + Math.round(arnNoise(x / 6, 1, 4) * 2); y < 46; y++) set(x, y, pine[y < c + 1 ? 1 : 0]);
  const wa = H(['#52696F', '#667F83', '#7E9793', '#9DAEA2', '#C0C1AA', '#E6D6B0']); // the lake, long flat strokes, the sun lying in it
  for (let y = 44; y < 64; y++) for (let x = 0; x < LW; x++) { const n = arnNoise(x / 19, y * 0.9, 14), v = 3.1 - (y - 44) * 0.13 + (n - 0.5) * 2.1 + Math.max(0, 1.9 - Math.abs(x - SX + (arnHash(x >> 3, y, 2) - 0.5) * 9) / (5 + (y - 44) * 0.7)); set(x, y, wa[clamp(Math.round(v), 0, 5)]); }
  for (const [x, y, a, b] of [[60, 43, 74, 4], [150, 45, 60, 3], [252, 43, 84, 4], [20, 34, 50, 4], [290, 31, 50, 4], [205, 37, 50, 3]]) hoHaze(hoAt, set, x, y, a, b, HO_MIST, 0.17);
  // the shore: wet sand, darker than anyone who stands on it
  const mud = H(['#28373C', '#324246', '#3D4D4E', '#485855', '#54625B']), grass = H(['#192B2F', '#213A3A', '#2B4A45']), shore = x => 57 + Math.sin(x * 0.045) * 2 + (arnNoise(x / 12, 2, 5) - 0.5) * 5;
  const zone = (x, y) => { const n = (arnNoise(x / 17, y / 7, 25) - 0.5) * 0.32 + (arnNoise(x / 6, y / 4, 26) - 0.5) * 0.07, d = Math.hypot((x - 160) / 150, (y - 95) / 43) + n; return d > 1 ? -1 : d > 0.88 ? 0 : d > 0.66 ? 1 : Math.hypot((x - 158) / 76, (y - 95) / 21) + n * 1.2 > 0.95 ? 2 : 3; };
  for (let x = 0; x < LW; x++) { const s = shore(x); for (let y = Math.round(s); y < LH; y++) { if (y - s < 1) { set(x, y, wa[4]); continue; } const z = y - s < 4 ? 0 : zone(x, y), g = arnNoise(x / 22, y / 6, 31) * 2.2 - Math.max(0, y - 128) / 26; let c = z >= 0 ? mud[z] : grass[clamp(Math.floor(g + 0.6), 0, 2)]; if (z > 0 && arnNoise(x / 26, y * 0.55 + Math.sin(x * 0.05) * 1.4, 61) > 0.7) c = mud[z - 1]; set(x, y, c); } }
  // tide pools, holding a little sky
  for (const [x, y, a, b] of [[158, 80, 20, 2.6], [96, 101, 13, 2], [226, 103, 15, 2.2], [150, 134, 17, 2.2]]) for (let j = -5; j <= 5; j++) for (let i = -a - 4; i <= a + 4; i++) { const e = Math.hypot(i / a, j / b) + (arnNoise((x + i) / 11, (y + j) / 5, 9) - 0.5) * 0.7; if (e < 1) set(x + i, y + j, j <= -1 ? mud[1] : wa[e < 0.5 && j > 0 ? 1 : 0]); else if (e < 1.18 && j > 0) set(x + i, y + j, mud[4]); }
  // an old dugout, half drowned, and the heron that owns it now
  const bo = H(['#1B2329', '#2E3A3C', '#46524C', '#66705F']); for (let x = -23; x <= 23; x++) { const e = Math.abs(x) / 23, t = 55 - 7 * e ** 3 + x * 0.05, b = 61 - 5 * e ** 2.5; for (let y = Math.round(t); y <= b; y++) set(166 + x, y, bo[y - t < 1 ? 3 : y - t < 2 && e < 0.85 ? 0 : (x + 60) % 9 === 0 ? 0 : x < -4 ? 2 : 1]); } for (let x = 141; x < 192; x++) if ((x * 7 >> 2) % 5) set(x, 61, wa[x % 9 < 4 ? 4 : 3]);
  gdRows(set, 174, 35, HO_HERON, { '#': hex32('#33454D'), w: hex32('#D5D6C2'), k: hex32('#33454D'), s: hex32('#8A9C98'), o: hex32('#8F8064'), l: bo[0] });
  const tg = H(['#1B2F31', '#36544B']); for (let y = 62; y < 141; y += 3) for (let x = 6; x < 314; x += 5) { if (arnHash(x, y, 78) > 0.42) continue; const X = x + (arnHash(x, y, 5) * 4 | 0); if (y > shore(X) + 6 && zone(X, y) < 0 && (zone(X - 5, y) >= 0 || zone(X + 5, y) >= 0 || zone(X, y - 4) >= 0 || zone(X, y + 3) >= 0)) arnTuft(set, X, y, 4 + arnHash(x, y, 6) * 3, tg); }
  const rd = H(['#1C2E33', '#2A4343', '#3E5D55', '#5A5046']); for (const [x, y, n, h] of [[16, 63, 9, 24], [34, 62, 7, 18], [90, 62, 6, 13], [143, 63, 4, 9], [231, 62, 6, 13], [288, 63, 8, 20], [304, 64, 9, 25]]) hoReeds(set, r, x, y, n, h, rd, 16);
  for (const [x, y] of [[84, 59], [108, 58], [222, 58], [244, 59]]) { for (let i = -4; i <= 4; i++) { set(x + i, y, rd[2]); if (Math.abs(i) < 3) set(x + i, y + 1, rd[1]); } }
  // the frame: banyan boughs with hanging roots on the right, tall reeds on the left
  const ink = H(['#0B1118', '#111B22', '#1A2A30', '#241F22']); for (let y = 0; y < LH; y++) { const w = 7 + 7 * Math.abs(y - 80) / 80 + Math.sin(y * 0.13) * 1.5; for (let x = LW - w; x < LW; x++) set(x, y, ink[x < LW - w + 2 ? 2 : (x + (y >> 4)) % 5 === 0 ? 0 : 1]); }
  for (const [x, l] of [[304, 40], [297, 27], [291, 48], [284, 22], [273, 30], [262, 16]]) for (let y = 0; y < l; y++) { set(x + Math.sin(y * 0.12 + x) * 1.5, y, ink[1]); if (y < l * 0.5) set(x + 1 + Math.sin(y * 0.12 + x) * 1.5, y, ink[0]); }
  for (const [x, y, a, b] of [[312, 2, 16, 9], [290, 0, 15, 7], [266, -2, 13, 6], [246, -3, 9, 5]]) arnMass(set, r, x, y, a, b, [ink[0], ink[1], ink[2]]);
  hoReeds(set, r, 2, 146, 9, 74, [ink[0], ink[1], ink[2], ink[3]], 12); hoReeds(set, r, 9, 146, 6, 40, [ink[0], ink[1], ink[2], ink[3]], 14); hoReeds(set, r, 311, 146, 7, 34, [ink[0], ink[1], ink[2], ink[3]], 14);
}

function bgHang(set) { // the lair: one break in the rock lets the moon in; everything she took is piled along the walls
  const r = makeRng(212), H = a => a.map(hex32), B = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], P = HO_PLUM, J = H(['#1F3236', '#2F4B4B', '#4B6E66', '#7E9F8D', '#B7CBB2', '#E8ECD2']), OX = 162, OY = 24;
  const hole = (x, y) => { const a = Math.atan2(y - OY, x - OX); return Math.hypot((x - OX) / 21, (y - OY) / 20) + Math.sin(a * 3 + 1) * 0.09 + (arnNoise(a * 2.2 + 9, 1, 7) - 0.5) * 0.35; };
  // walls: broken planes, cold where they face the opening
  for (let y = 0; y < 66; y++) for (let x = 0; x < LW; x++) { hoCell(x / 17 + y / 60, y / 13 + Math.sin(x * 0.02), 71); const d = Math.hypot(x - OX, (y - OY) * 1.25), lit = Math.max(0, 1 - Math.abs(d - 20) / 62); let t = 0.9 + (hoTilt - 0.5) * 1.6 + lit * 2.1 - Math.max(0, 14 - y) / 9; if (hoRim < 0.07) t -= 1; const n = Math.floor(t) + (t % 1 > 0.35 + B(x, y) * 0.3 ? 1 : 0); set(x, y, lit > 0.72 && n > 3 && hoTilt > 0.45 ? J[1] : P[clamp(n, 0, 5)]); }
  // the opening: night over the lake, the moon caught in it
  for (let y = 0; y < 50; y++) for (let x = OX - 32; x < OX + 32; x++) { const q = hole(x, y); if (q > 1.18) continue; if (q > 1) { set(x, y, x - OX + (y - OY) * 1.2 > 4 ? P[q > 1.09 ? 4 : 5] : P[0]); continue; } const m = Math.hypot(x - OX - 3, y - OY + 4); set(x, y, m < 9 ? J[m > 7.6 || Math.hypot(x - OX - 6, y - OY + 2) < 2.4 || Math.hypot(x - OX, y - OY + 7) < 1.8 ? 4 : 5] : y > OY + 9 ? J[(y * 5 + (x >> 2)) % 7 < 2 ? 4 : 3] : y > OY + 4 + Math.sin(x * 0.3) * 2 ? J[1] : m < 13 + B(x, y) * 3 ? J[3] : J[2]); }
  for (const [x, n] of [[148, 9], [153, 6], [175, 8], [170, 5]]) for (let k = 0; k < n; k++) { set(x + Math.sin(k * 0.6), 5 + k, P[0]); if (k % 3 === 1) set(x + 1, 5 + k, P[1]); } // roots over the gap
  // spirals cut in the wall by the people who feared her; the widest one behind the place she stands
  const cut = (x, y, R, t, a, b) => { hoSpiral((i, j) => set(i + 1, j + 1, b), x, y, R, 0, t, 0.95, 2); hoSpiral((i, j) => set(i, j, a), x, y, R, 0, t, 0.95, 1); };
  cut(230, 33, 19, 3.2, P[1], P[4]); cut(92, 36, 11, 2.4, P[0], P[4]); cut(34, 34, 13, 2.6, P[0], P[4]); cut(290, 40, 9, 2.2, P[0], P[3]);
  // floor: worn flags of rock, nearly one tone, the light pooled left of centre
  const lip = x => 57 + (arnNoise(x / 9, 4, 6) - 0.5) * 5, pool = (x, y) => Math.hypot((x - 160) / 43, (y - 62) / 8.5) + (arnNoise(x / 8, y / 3, 19) - 0.5) * 0.35;
  const fl = H(['#191324', '#231B30', '#2D243B', '#382F46', '#454052', '#53525E']);
  for (let x = 0; x < LW; x++) for (let y = Math.round(lip(x)); y < LH; y++) { hoCell(x / 27 + y / 40, y / 9.5, 83); const d = Math.hypot((x - 160) / 165, (y - 97) / 48), m = Math.max(0, 1 - Math.hypot((x - 146) / 62, (y - 97) / 19)); let t = 3.35 - d * 2.3 + (hoTilt - 0.5) * 0.9 + (m > 0 ? 0.6 + m * 1.6 : 0); if (hoRim < 0.055) t -= 0.9; const n = Math.floor(t); set(x, y, fl[clamp(n + (t - n > 0.45 + B(x, y) * 0.16 ? 1 : 0), 0, 5)]); }
  // the pool under the opening
  for (let y = 50; y < 76; y++) for (let x = 108; x < 212; x++) { const q = pool(x, y); if (q > 1.12 || y < lip(x) - 3) continue; const w = Math.abs(x - 163 + (arnHash(x >> 2, y, 3) - 0.5) * 6), v = arnNoise(x / 14, y * 0.8, 23); set(x, y, q > 1 ? (y > 62 ? fl[4] : P[0]) : w < 5 + (y & 1) * 3 && y > 56 ? J[y & 1 ? 4 : 3] : v > 0.64 ? J[2] : v < 0.3 ? J[0] : J[1]); }
  // the shaft, leaning down to the left
  arnPoly(set, [[150, 12], [176, 20], [198, 116], [84, 116]], (x, y) => { const e = Math.min(x - (150 - (y - 12) * 0.64), 176 + (y - 20) * 0.23 - x, (108 - Math.abs(x - 142) * 0.13 - y) * 1.3) / 9, v = hoAt(x, y); return e > B(x, y) && hole(x, y) > 1 ? gdMix(v, J[3], e > 1.5 ? 0.2 : 0.12) : v; });
  // columns where the roof has grown down to the floor
  const col = (x, w0, w1, y1, dim) => { for (let y = 0; y < y1; y++) { const u = y / y1, w = (w0 * (1 - u) ** 1.7 + w1 * u ** 3 + 4) + Math.sin(y * 0.5) * 0.8; for (let i = -Math.round(w); i <= w; i++) { const s = i / w, face = x < OX ? s : -s; let t = (face > 0.75 ? 4 : face > 0.35 ? 3 : face > -0.3 ? 2 : 1) - dim - ((y + (i >> 2)) % 9 === 0 ? 1 : 0); set(x + i, y, P[clamp(Math.round(t), 0, 5)]); } } };
  col(62, 13, 8, 60, 0.6); col(270, 13, 8, 60, 0.6); col(118, 7, 3, 24, 0); col(203, 8, 1, 19, 0); col(238, 6, 0, 13, 0.5); col(100, 5, 0, 16, 0.5);
  // stolen bronze: drums stacked and spilled, jars of offerings
  const br = H(['#201F22', '#363A34', '#58604A', '#8F7E4C', '#C6A65A']);
  const drum = (cx, cy, A, k = 0) => { const b = A * 0.36, h = A * 0.88; for (let y = -b; y <= h + b; y++) for (let x = -A; x <= A; x++) { const q = Math.hypot(x / A, y / b), a = Math.atan2(y / b, x / A); if (q <= 1) { const ray = q < 0.2 || q < 0.62 * Math.abs(Math.cos(a * 4 + k)) ** 2.4; set(cx + x, cy + y, br[q > 0.86 ? (x + y < 2 ? 4 : 3) : q > 0.7 ? 1 : ray ? 4 : 2]); } else if (y > 0) { const w = y < h * 0.4 ? A : y < h * 0.6 ? A - (y - h * 0.4) * 0.9 : A * 0.8 + (y > h * 0.9 ? 2 : 0), rim = b * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)); if (Math.abs(x) <= w && y < h * 0.95 + rim) { const s = x / w; set(cx + x, cy + y, br[clamp((s < -0.75 ? 1 : s < -0.25 ? 3 : s < 0.35 ? 2 : 1) - ([2, 5].includes(Math.round(y - rim)) || Math.round(y - rim) === Math.round(h * 0.8) ? 1 : 0), 0, 4)]); } } } };
  const jar = (x, y, s) => { for (let j = -s * 1.5; j <= 0; j++) { const u = -j / s / 1.5, w = u > 0.88 ? s * 0.6 : u > 0.76 ? s * 0.42 : s * Math.sin(Math.PI * (0.22 + u * 0.72)); for (let i = -Math.round(w); i <= w; i++) set(x + i, y + j, hex32(i < -w * 0.4 ? '#7A5E55' : i < w * 0.4 ? '#574249' : '#352836')); } };
  const heap = (x, y, a, b) => { for (let j = -b; j <= 0; j++) for (let i = -a; i <= a; i++) if ((i / a) ** 2 + (j / b) ** 2 < 1) { const h = arnHash((x + i) >> 1, y + j, 9); set(x + i, y + j, h > 0.9 ? C(15) : h > 0.68 ? br[4] : h > 0.35 ? br[3] : br[1]); } };
  drum(22, 50, 14, 0.4); drum(47, 55, 11); drum(23, 41, 10, 1); jar(66, 69, 5); jar(4, 70, 6); heap(36, 71, 15, 5); drum(91, 52, 9, 0.7);
  drum(300, 50, 14, 0.2); drum(301, 41, 10, 0.8); jar(278, 68, 5); jar(286, 71, 5); heap(305, 73, 15, 5); for (const [x, y, d] of [[40, 66, 1], [296, 68, -1]]) { arnLine(set, x, y, x + d * 13, y - 12, 1, C(24)); arnPoly(set, [[x + d * 11, y - 14], [x + d * 17, y - 17], [x + d * 16, y - 9]], br[4]); }
  // bones, kept to the edges
  const bo = H(['#4A4250', '#7D7473', '#ABA08C']), bone = (x, y, l, a) => { const c = Math.cos(a), s = Math.sin(a) * 0.6; for (let i = 0; i <= l + 1; i++) set(x + c * i + 1, y + s * i + 3, P[1]); for (let i = 0; i <= l; i++) { set(x + c * i, y + s * i, bo[2]); set(x + c * i, y + s * i + 1, bo[1]); } for (const i of [0, l]) { set(x + c * i, y + s * i - 1, bo[2]); set(x + c * i - (i ? -1 : 1), y + s * i, bo[2]); set(x + c * i, y + s * i + 2, bo[0]); } };
  const skull = (x, y, d) => { for (let i = 0; i < 11; i++) set(x + i, y + 8, P[1]); gdRows((i, j, c) => set(x + (d < 0 ? 10 - i : i), y + j, c), 0, 0, ['...www.....', '.wwwwwww...', 'wwwwwwwww..', 'wwwkkwwkk..', 'swwkkwwkkw.', '.swwwwwwwkw', '...swwwwwww', '...s.s.s.s.'], { w: bo[2], k: P[0], s: bo[1] }); };
  bone(20, 92, 12, 0.5); bone(17, 97, 11, -0.4); skull(13, 82, 1); bone(296, 88, 10, 2.6); bone(33, 129, 9, 0.3); skull(280, 128, -1); bone(292, 137, 11, -0.2);
  // fox fires, and what they do to the stone
  for (const [x, y, h, R] of [[36, 24, 9, 24], [78, 52, 7, 17], [105, 44, 6, 14], [286, 31, 9, 24], [316, 60, 8, 20], [7, 60, 8, 20]]) { hoHaze(hoAt, set, x, y - 3, R, R * 0.8, hex32('#8C4038'), 0.13); hoFlame(set, x, y, h, x); }
  // the frame: teeth of rock above, broken ones below
  const ink = H(['#07050C', '#0D0916', '#171022']); for (const [x, l, w] of [[-2, 78, 9], [9, 33, 6], [22, 17, 5], [312, 40, 7], [322, 84, 10], [299, 22, 6], [254, 9, 5], [216, 7, 5], [128, 12, 5], [140, 7, 4], [188, 6, 5]]) for (let y = 0; y < l; y++) { const q = w * (1 - y / l) ** 0.7; for (let i = -q; i <= q; i++) set(x + i, y, ink[x < OX ? (i > q * 0.5 ? 2 : 1) : i < -q * 0.5 ? 2 : 1]); }
  for (const [x, h, w] of [[0, 34, 9], [12, 15, 6], [320, 38, 10], [307, 17, 6]]) for (let y = 0; y < h + 40; y++) { const q = w * Math.min(1.6, (y / h) ** 0.8); for (let i = -q; i <= q; i++) set(x + i, 143 - h + y, ink[x < OX ? (i > q * 0.55 ? 2 : 0) : i < -q * 0.55 ? 2 : 0]); }
}
// ==== CH1 HO BG END ====
function bgStub(set, c) { for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) set(x, y, hex32(y < 56 ? '#1A1622' : c)); }
const STAGES = { rung: null, kho: bgKho, khochay: bgKhoChay, trai: bgTrai, ben: bgBen, hotay: bgHoTay, hang: bgHang }, STAGE_BAKED = {};
/** Puts a battle ground into BGPX, building it the first time. */
let stageOn = 'rung';
function useStage(id) { if (id === stageOn) return; stageOn = id; if (!STAGE_BAKED.rung) STAGE_BAKED.rung = BGPX.slice(); if (!STAGE_BAKED[id]) { STAGES[id](arnSet(BGPX)); STAGE_BAKED[id] = BGPX.slice(); } BGPX.set(STAGE_BAKED[id]); }
const low = document.createElement('canvas'); low.width = LW; low.height = LH;
const lowCtx = low.getContext('2d'), lowImg = new ImageData(LW, LH), S32 = new Uint32Array(lowImg.data.buffer);
const mixImg = new ImageData(LW, LH), M32 = new Uint32Array(mixImg.data.buffer), frameBack = PX.createFrame(LW, LH), frameFront = PX.createFrame(LW, LH);
const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < LW && y < LH) S32[y * LW + x] = c; };
const C = i => PAL32[i]; // palette by index: ink 0, paper 4, red 8, gold 12, indigo 16, green 20, wood 24, skin 28, system 32
function blit(px, X, Y, o) { // o.flash white, o.dim spent this turn, o.melt 0–1 dissolving
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const v = px[y * SW + x]; if (!v) continue; const a = X - SW / 2 + x, b = Y - SH + 4 + y; if (a < 0 || b < 0 || a >= LW || b >= LH) continue;
    if (o.melt && BAYER[(y & 3) * 4 + (x & 3)] < o.melt) continue;
    S32[b * LW + a] = o.flash && v !== RIM ? 0xffffffff : o.dim ? (v >>> 1 & 0x7f7f7f | 0xff000000) >>> 0 : v;
  }
}
function pxStart() { buildStageBg(); [...Object.keys(HEROES), ...Object.keys(ENEMIES).filter(k => !ENEMIES[k].ch)].forEach(spriteOf); /* the soldiers and the boss are painted when they first appear */ stage.amb = PX.createFx(FXMOD('weather/fireflies'), { x: 160, y: 120, light: 0.55 }); }

// Text: glyphs cut to hard pixels so Vietnamese marks survive. k = screen pixels per text pixel.
const PXF = 'Tahoma, Verdana, "DejaVu Sans", "Noto Sans", sans-serif', glyphs = new Map();
function ptext(s, x, y, size, col, al = 'left', { k = 2, rim = RAMP.ink[0], bold = size > 15 } = {}) {
  const key = [s, size, col, rim, bold].join('|'); let c = glyphs.get(key);
  if (!c) {
    c = document.createElement('canvas'); let g = c.getContext('2d'); const f = `${bold ? 'bold ' : ''}${size}px ${PXF}`; g.font = f;
    const w = Math.ceil(g.measureText(s).width) + 6, h = Math.ceil(size * 1.6) + 4; c.width = w; c.height = h; g = c.getContext('2d', { willReadFrequently: true }); g.font = f; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 3, h / 2);
    const d = g.getImageData(0, 0, w, h), q = new Uint32Array(d.data.buffer), a = Uint8Array.from(q, v => v >>> 24 > 105 ? 1 : 0), ci = hex32(col), co = rim && hex32(rim); q.fill(0);
    for (let i = 0; i < a.length; i++) if (a[i]) q[i] = ci; else if (co && (a[i - 1] || a[i + 1] || a[i - w] || a[i + w] || a[i - w - 1] || a[i - w + 1] || a[i + w - 1] || a[i + w + 1])) q[i] = co;
    g.putImageData(d, 0, 0); glyphs.set(key, c); if (glyphs.size > 400) glyphs.delete(glyphs.keys().next().value);
  }
  const w = c.width * k; ctx.imageSmoothingEnabled = canvas.width % W !== 0; // an odd window size would drop columns out of the letters
  ctx.drawImage(c, Math.round(x - (al === 'center' ? w / 2 : al === 'right' ? w : 0)), Math.round(y - c.height * k / 2), w, c.height * k); ctx.imageSmoothingEnabled = false; return w;
}
function ppara(s, x, y, maxW, size, col, lh, o = {}) { const k = o.k || 2; wrap(s, maxW / k, size, PXF).forEach((l, i) => ptext(l, x, y + i * lh, size, col, o.al || 'left', o)); }
// Panels: lacquered wood in a bronze frame, lit from the upper left. All of it is drawn on the art grid (1 art pixel = 4 screen
// pixels), baked once per size and colour. A panel in the System's colours stays flat: no bronze, no wood, one clipped corner.
const dsSnap = v => Math.round(v / 4) * 4, dsBaked = new Map();
const dsBake = (key, fn) => { let p = dsBaked.get(key); if (!p) dsBaked.set(key, p = fn()); return p; };
function dsTones(c) { // [dark, mid, light] around one edge colour
  if (c === '#FF9A7A') return [RAMP.red[2], RAMP.red[3], c].map(hex32); if (c === '#9CB8E0') return [RAMP.ind[2], RAMP.ind[3], c].map(hex32);
  const i = Math.max(0, PAL.indexOf(c)), k = i & 3, b = i - k; return [C(b + Math.max(0, k - 1)), C(i), C(b + Math.min(3, k + 1))];
}
const DS_GRAIN = hex32('#25150F');
function dsFill(set, x0, y0, x1, y1, fill) { // dark panels become wood planks with a quiet grain; lacquer red gets a lit top and a shaded foot
  const wood = fill === RAMP.ink[2], base = wood ? C(24) : hex32(fill), r = makeRng(x1 * 31 + y1 * 7);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, base);
  if (wood) for (let y = y0 + 3; y <= y1; y += 5 + Math.floor(r() * 4)) for (let x = x0 + Math.floor(r() * 9); x < x1;) { const n = 8 + Math.floor(r() * 26); for (let i = 0; i < n && x + i <= x1; i++) set(x + i, y + (i > n * 0.6 && y < y1 ? 1 : 0), DS_GRAIN); x += n + 6 + Math.floor(r() * 18); }
  if (fill === RAMP.red[1]) for (let x = x0; x <= x1; x++) { set(x, y0, C(10)); set(x, y1, C(8)); }
}
function dsStud(set, x, y, on = true) { [[0, 0, 15], [1, 0, 14], [0, 1, 14], [1, 1, 12]].forEach(([a, b, c]) => set(x + a, y + b, C(on ? c : c === 12 ? 2 : 3))); }
function dsFrame(set, w, h, fill, edge) { // the plain panel
  const [lo, mid, hi] = dsTones(edge), quiet = edge === RAMP.ink[3], W1 = w - 1, H1 = h - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!((x === 0 || x === W1) && (y === 0 || y === H1))) set(x, y, C(0));
  dsFill(set, 2, 2, w - 3, h - 3, fill);
  for (let x = 1; x < W1; x++) { set(x, 1, quiet ? mid : hi); set(x, h - 2, quiet ? C(2) : lo); } for (let y = 2; y < h - 2; y++) { set(1, y, mid); set(w - 2, y, quiet ? C(2) : lo); }
  if (h > 12 && !quiet) for (const [x, y] of [[1, 1], [w - 3, 1], [1, h - 3], [w - 3, h - 3]]) dsStud(set, x, y);
}
function dsSys(set, w, h, fill, edge) { // the System's window: flat, one line wide, a corner cut off, one scan line
  const e = hex32(edge), f = hex32(fill), n = h > 12 ? 2 : 1, inside = (x, y, m) => x >= m && y >= m && x < w - m && y < h - m && w - 1 - m - x + y - m >= n;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y, 0)) set(x, y, inside(x, y, 2) ? f : inside(x, y, 1) ? e : C(0));
  if (h > 16) for (let x = 3; x < w - 7; x++) set(x, 2, C(33));
}
function pbox(x, y, w, h, fill = RAMP.ink[2], edge = RAMP.gold[1]) {
  const X = dsSnap(x), Y = dsSnap(y), w4 = (dsSnap(x + w) - X) / 4, h4 = (dsSnap(y + h) - Y) / 4, sys = RAMP.sys.includes(edge) || RAMP.sys.includes(fill);
  uiPic(dsBake(`${w4}|${h4}|${fill}|${edge}`, () => paint(w4, h4, 0, 0, 0, set => (sys ? dsSys : dsFrame)(set, w4, h4, fill, edge))), X, Y);
}
function dsZig(set, x0, x1, y) { const m = (x0 + x1) >> 1; for (let x = x0; x <= x1; x++) { const k = Math.abs(x - m) % 4; set(x, y, C(k ? 24 : 14)); set(x, y + 1, C(k === 2 ? 24 : 13)); } }
function dsBand(set, x0, x1, y) { // the drum's band, 10 rows: a line, sun rays, a line, tangent circles with a dot, a line
  const m = (x0 + x1) >> 1; for (let x = x0; x <= x1; x++) { set(x, y, C(14)); set(x, y + 3, C(12)); set(x, y + 9, C(13)); for (let j = 4; j < 9; j++) set(x, y + j, C(24)); }
  dsZig(set, x0, x1, y + 1);
  for (let x = x0; x <= x1; x++) { const k = (((x - m + 2) % 6) + 6) % 6; [[1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3], [4, 1], [4, 2], [4, 3], [1, 4], [2, 4], [3, 4], [2, 2], [5, 2]].forEach(([a, b]) => { if (a === k) set(x, y + 4 + b, C(a === 5 ? 12 : a === 2 && b === 2 ? 15 : b === 0 || a === 0 ? 14 : 13)); }); }
}
function dsCrown(set, cx, cy) { // half a bronze drum face rising behind a big panel: rim, circles, and the many-rayed sun
  const R = 16; for (let y = -R; y <= 0; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x, y); if (d > R + 0.4) continue; const a = Math.atan2(-y, x), lit = x + y < -4; let c;
    if (d > R - 0.7) c = 0; else if (d > R - 2.6) c = lit ? 15 : x > 8 ? 13 : 14; else if (d > R - 3.6) c = 24;
    else if (d > R - 5.6) c = Math.floor(a / Math.PI * 20 + 0.5) & 1 ? 13 : 24; else if (d > R - 6.7) c = lit ? 14 : 13;
    else { const s = Math.abs((a / Math.PI * 6 + 0.5) % 1 - 0.5) * 2; c = d < 3.4 ? 15 : s < 1.1 - d / 11 ? (x < 0 ? 15 : 14) : 24; }
    set(cx + x, cy + y, C(c));
  }
}
const DS_LAC = ['.................33.......', '................332.......', '.......3.......3322.......', '.....33.333...33221.......', '.......33333.332212.......', '......333033332212........', '3333333322223322122.......', '...22222222222221222233...', '.........222222222222333..', '..........112222211..22233', '.............1121.....1122', '.............1..1.........'];
function dsBird(flip = false, dim = false) { // chim Lạc: long beak, crest, raised wing, long tail; faces left
  return dsBake('lac' + flip + dim, () => paint(28, 14, 1, 1, dim ? 0 : C(0), set => DS_LAC.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(flip ? 25 - i : i, j, C(c === '0' ? 0 : 12 + +c - (dim && c > 1 ? 1 : 0))); }))));
}
function dsBoss(set, x, y) { ['.000.', '03320', '03210', '02110', '.000.'].forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(x + i, y + j, c === '0' ? C(0) : C(12 + +c)); })); }
const DS_UP = { crown: 27, zig: 5, talk: 13, card: 0 }; // rows a big panel's ornament rises above its box, so no text inside has to move
function dsGrand(x, y, w, h, fill, edge, kind) { // modals, talk, results, the summon card: a double frame with bosses and drum work
  const X = dsSnap(x), Y = dsSnap(y), w4 = (dsSnap(x + w) - X) / 4, h4 = (dsSnap(y + h) - Y) / 4, up = DS_UP[kind];
  uiPic(dsBake(`${w4}|${h4}|${fill}|${edge}|${kind}`, () => paint(w4, h4 + up, 0, up, 0, set => {
    const [lo, mid, hi] = dsTones(edge), rail = kind === 'crown' ? 11 : kind === 'zig' ? 5 : 0;
    if (rail) { for (let j = -rail; j < 0; j++) for (let i = 3; i < w4 - 3; i++) set(i, j, C(j === -rail || i === 3 || i === w4 - 4 ? 0 : 24)); if (kind === 'zig') { for (let i = 4; i < w4 - 4; i++) { set(i, -4, C(14)); set(i, -1, C(13)); } dsZig(set, 4, w4 - 5, -3); } else dsBand(set, 4, w4 - 5, -10); }
    if (kind === 'crown') dsCrown(set, w4 >> 1, -11);
    for (let j = 0; j < h4; j++) for (let i = 0; i < w4; i++) { const t = Math.min(i, j), b = Math.min(w4 - 1 - i, h4 - 1 - j), d = Math.min(t, b); if (i + j === 0 || (d === 0 && Math.max(t, b) === 0)) continue; if (d < 4) set(i, j, d === 0 ? C(0) : d === 3 ? C(t <= b ? 0 : 25) : t <= b ? (d === 1 ? hi : mid) : d === 1 ? lo : C(25)); }
    dsFill(set, 4, kind === 'crown' ? 3 : 4, w4 - 5, h4 - 5, fill); if (kind === 'crown') for (let i = 4; i < w4 - 4; i++) set(i, 2, C(0)); // one row thinner on top: a big title's accents reach there
    if (kind === 'talk') dsBand(set, 4, w4 - 5, 4); if (kind === 'card') dsBand(set, 4, w4 - 5, h4 - 14);
    for (const [i, j] of [[0, 0], [w4 - 5, 0], [0, h4 - 5], [w4 - 5, h4 - 5]]) dsBoss(set, i, j);
  })), X, Y - up * 4);
  if (kind === 'crown') { const c = X + (w4 >> 1) * 4; for (const [f, bx] of [[true, c - 188], [false, c + 84]]) uiPic(dsBird(f), bx, Y - 96); }
  if (kind === 'talk') for (const bx of [120, 232]) uiPic(dsBird(), X + w4 * 4 - bx, Y - 52);
}
function dsStuds(x, y, w, h) { // bosses over a picture that fills its frame
  const p = dsBake('boss', () => paint(5, 5, 0, 0, 0, set => dsBoss(set, 0, 0))), X = dsSnap(x), Y = dsSnap(y); for (const [i, j] of [[0, 0], [w - 20, 0], [0, h - 20], [w - 20, h - 20]]) uiPic(p, X + i, Y + j);
}
function dsKey(x, y, on) { // the small recess a skill's key letter sits in
  uiPic(dsBake('key' + on, () => paint(6, 6, 0, 0, 0, set => { for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const e = i === 0 || j === 0 || i === 5 || j === 5; if ((i === 0 || i === 5) && (j === 0 || j === 5)) continue; set(i, j, C(!e ? 0 : on ? (i === 0 || j === 0 ? 12 : 13) : 2)); } })), dsSnap(x), dsSnap(y));
}
function dsBar() { // the command bar: a bronze edge with sun rays over dark planks
  const p = dsBake('bar', () => paint(320, 39, 0, 0, 0, set => { const r = makeRng(77); for (let y = 0; y < 39; y++) for (let x = 0; x < 320; x++) set(x, y, C(y === 0 ? 14 : y === 3 ? 0 : 1)); dsZig(set, 0, 319, 1);
    for (let y = 8; y < 38; y += 6) for (let x = Math.floor(r() * 20); x < 320;) { const n = 12 + Math.floor(r() * 40); for (let i = 0; i < n; i++) set(x + i, y, C(0)); x += n + 10 + Math.floor(r() * 24); } }));
  return picCanvas(p.px, p.w, p.h);
}
function dsGong(on, ready) { // end of turn: a bronze gong hung by two cords; its rim lights when nobody is left to act
  const p = dsBake(`gong${on}${ready}`, () => paint(48, 34, 0, 0, 0, set => {
    const cx = 23.5, cy = 16.5, f = (x, y, m) => (Math.abs(x - cx) / (24 - m)) ** 3.6 + (Math.abs(y - cy) / (17 - m)) ** 3.6 <= 1;
    for (let y = 0; y < 34; y++) for (let x = 0; x < 48; x++) { if (!f(x, y, 0)) continue; let m = 1; while (m < 5 && f(x, y, m)) m++; const lit = (x - cx) * 0.6 + (y - cy) < 0, d = Math.hypot((x - cx) * 0.75, y - cy), a = Math.atan2(y - cy, (x - cx) * 0.75) / TAU * 14; let c;
      if (m === 1) c = 0; else if (m === 2) c = lit ? 15 : ready ? 15 : 13; else if (m === 3) c = lit ? 14 : ready ? 14 : 12; else if (m === 4) c = Math.abs(x - cx) > 18 ? 8 : (x + y) % 4 < 2 ? 14 : 24;
      else c = Math.abs(((a % 1) + 1) % 1 - 0.5) * 2 > 0.45 + d / 40 ? 9 : 8;
      set(x, y, C(on ? c : c >= 14 ? 3 : c >= 12 ? 2 : c === 9 ? 2 : c === 0 ? 0 : 1)); }
    for (const x of [1, 44]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) set(x + i, j, C(i === 1 && j === 1 ? (on ? 15 : 3) : on ? (i + j < 2 ? 14 : 12) : 2)); }));
  return picCanvas(p.px, p.w, p.h);
}
const DS_INT = { // what an enemy will do, 7 × 7; 3 light, 2 mid, 1 dark
  attack: ['.....33', '....332', '...332.', '1.332..', '.112...', '.211...', '2..1...'], far: ['3333...', '332....', '3232...', '3.232..', '...232.', '....212', '.....11'],
  defend: ['.33333.', '3322221', '3233321', '3231321', '3233321', '2322211', '.11111.'], charge: ['...3...', '..332..', '.33222.', '3322211', '..332..', '..332..', '..221..'],
  big: ['3..3..3', '33.3.32', '.32323.', '..222..', '3322233', '..121..', '.1...1.'], stun: ['...3...', '...3...', '.32323.', '3323211', '.21211.', '...2...', '...1...'] };
function dsIntent(type, sys) {
  return dsBake(`int${type}${sys}`, () => { const q = sys ? [0, 33, 34, 35] : type === 'defend' ? [0, 18, 19, 5] : type === 'charge' || type === 'stun' ? [0, 13, 14, 15] : [0, 10, 11, 31];
    return paint(9, 9, 1, 1, C(0), set => DS_INT[type].forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(i, j, C(q[+c])); }))); });
}

// ---- Pictures: small drawings kept as rows of palette letters (HAND.LEG) ----------------------
// A picture is { w, h, ox, oy, px }: its anchor (ox, oy) is the point that stands on the ground.
const pic = rows => { const w = Math.max(...rows.map(r => r.length)), h = rows.length, px = new Uint32Array(w * h); rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') px[j * w + i] = PAL32[HAND.LEG[c]]; })); return { w, h, ox: w >> 1, oy: h - 1, px }; };
function paint(w, h, ox, oy, rim, fn) { // drawn by code; rim colours the empty cells that touch it
  const px = new Uint32Array(w * h), set = (x, y, c) => { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = c; }; fn(set);
  if (rim) { const q = px.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!q[i] && (x && q[i - 1] || x < w - 1 && q[i + 1] || y && q[i - w] || y < h - 1 && q[i + w])) px[i] = rim; } }
  return { w, h, ox, oy, px };
}
function stamp(p, X, Y, { flip = false, veil = null } = {}) { // veil: thin the picture out where it hides the Ký chủ
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = p.px[y * p.w + x]; if (!v) continue; const a = X + (flip ? p.ox - x : x - p.ox), b = Y + y - p.oy; if (a < 0 || b < 0 || a >= LW || b >= LH) continue;
    if (veil && (a - veil[0]) ** 2 + (b - veil[1]) ** 2 < 150 && !(a & 1 && b & 1)) continue; S32[b * LW + a] = v; }
}
const canvasOf = new Map();
function picCanvas(px, w, h) { let c = canvasOf.get(px); if (!c) { c = document.createElement('canvas'); c.width = w; c.height = h; const d = new ImageData(w, h); new Uint32Array(d.data.buffer).set(px); c.getContext('2d').putImageData(d, 0, 0); canvasOf.set(px, c); } return c; }
function uiPic(p, x, y) { ctx.imageSmoothingEnabled = false; ctx.drawImage(picCanvas(p.px, p.w, p.h), x, y, p.w * 4, p.h * 4); }
const breath = (t, i = 0) => (Math.floor(t * 2.4 + i * 0.4) & 1 ? 'idle2' : 'idle');
function uiFig(key, x, y, f = 'idle') { ctx.imageSmoothingEnabled = false; ctx.drawImage(picCanvas(spriteOf(key)[f], SW, SH), Math.round(x) - SW * 2, Math.round(y) - 240, SW * 4, SH * 4); } // feet at (x, y)
function showLow(img) { lowCtx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, W, H); }
function drawDusk(figs = [], shade = 0) { useStage('rung'); // the battle's forest with nobody fighting: title, summon, results. figs in 320 × 180 pixels
  PX.clearFrame(frameBack); PX.clearFrame(frameFront); stage.amb.draw(frameFront); frameBack.light.set(frameFront.light); PX.clearFrame(frameFront);
  PX.composite(frameBack, lowImg.data, BGPX);
  for (const f of figs) { for (let j = -3; j <= 3; j++) for (let i = -14; i <= 14; i++) if (i * i / 196 + j * j / 10 < 1) dot(f.x + i, f.y + j, hex32('#1C1B24')); }
  figs.forEach((f, i) => blit(spriteOf(f.key)[breath(state.t, i)], f.x, f.y, {}));
  showLow(lowImg); if (shade) { ctx.fillStyle = `rgba(13,11,20,${shade})`; ctx.fillRect(0, 0, W, H); }
}
const SM = { k: 1, bold: true, rim: null }, SMN = { k: 1, bold: false, rim: null }; // small text on a panel
function pbutton(x, y, w, h, label, fn, main = true, size = 17) { pbox(x, y, w, h, main ? RAMP.red[1] : RAMP.ink[1], main ? RAMP.gold[2] : RAMP.gold[1]); ptext(label, x + w / 2, y + h / 2, size, main ? RAMP.paper[3] : RAMP.paper[2], 'center', SM); region(x, y, w, h, fn); }

// ---- The map in pixels: 640 × 360, seen through a 320 × 180 window ---------------------------
const HOST_TOP = ['....kkkkk...', '...kKKjjKk..', '..kKKKKKjKk.', '..kKKdssKsk.', '..kKdsKsKsk.', '...kdsssSSk.', '....kddssk..', '...kvwRWkk..', '..kvWwRWWsk.', '..kwWvRRWkck', '..ksWvRRWkck', '..kdkvwRWkkk', '...kkPPPPk..'];
const MINI = {
  host: [['...kKjKKjk..', '...kKjkKjk..', '...kKKkKKk..', '...kKKkKKk..', '...kppkppk..', '...kkkkkkk..'], ['...kKjKKjk..', '..kKjkkKjk..', '..kKKk.kKKk.', '.kKKk..kKKk.', '.kppk...kppk', '.kkkk...kkkk'], ['...kKjKKjk..', '...kKjKjk...', '....kKKKk...', '....kKKKk...', '....kpppk...', '....kkkkk...']].map(l => pic([...HOST_TOP, ...l])),
  mang: pic(['..kk.........', '.kYEk........', '..kEek.......', '..kEefkk.....', '.kYEefepk....', '.kOoepppk....', '.kOoopkppk...', 'kkkoopkkkpk..', 'kOkkkkkkkkpkk', 'kOkYkkkYkkopk', 'kOkRYkYRkkopk', 'kOkkkkkkkoppk', 'kOokWkWkWkopk', 'kOookkkkkoppk', '.kOookOkoppk.', 'kOkkkkkkkkkOk', 'kk.kk...kk.kk']),
  su: pic(['....kkkkkk....', '...kWWWWwvk...', '..kWwwWWwwvk..', '.kvvuvvwwwvk..', 'kwvkdssSSSsk..', 'kvkkdsKsSKsk..', '.k.kddsSSsk...', '..kkkvWWWWvk..', '.kRrkkvwWWkk..', 'kOopkukvwWkok.', 'kooPkBbkvkBok.', '.kOopkbBbBSsk.', '.koPkbbbBbsok.', '..kkkvwwwvkok.', '...knbbbbBkok.', '...knnbbbbkok.', '...kwwkkwWkok.', '...kwvk.kwkok.', '...kpk..kpkkk.', '...kkk..kkk...']),
  khi: pic(['..R............', '.RYR..kkkkk....', '.rYr.kOooopk...', '..kkkOooooopk..', '.kpkkSSsooopk..', '.kpkKsKssoopk.k', '.kpksssssopkkok', '.kpkksMMsppk.ko', '.ksk.kkkkook.ko', '.kSkkkoOooopkko', '..kooooOoooppko', '...kkkSsoooppok', '....kSSsooopppk', '....kooookoppk.', '...kSsk.kSsk...', '...kkkk.kkkk...']),
  ran: pic(['...kkkkk......', '..kEEEEEk.....', '.kEYkEEEek....', '.kEEEEEEek....', 'R.kWWWkEek....', '.R.kkkEEek....', '....kwEEek...k', '....kwEEek..kE', '...kwEEek...kE', '..kkwEEekkk.kE', '.kEEkwEEeeekkE', 'kEEEekkkkeeeEe', 'kEEEEEEEEeeeek', '.keeeEEeeeeek.', '..kkkkkkkkkk..']),
  hung: (rows => paint(19, 27, 9, 25, C(0), set => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(i - 8, j - 24, PAL32[HAND.LEG[c]]); }))))(['........r........', '....rr.rWr.rr....', '.rr.Wv.WWv.Wv.rr.', '.Wv.WWvWWvWWv.Wv.', '..WvPWvWWvWvPWv..', '...WvPvWWvPvWv...', '....yYYYWYYYy....', '....gyyyyyyyg....', '....KdsSSSSsK....', '....KsKKsKKsK....', '.....dsSSSSs.....', '.....uiuuuiv.....', '...mrrviuivrrm...', '..mrRYyviuvyYrm..', '..mrRrgYuYgrRrm..', '.mrrRrgYWYgrrrmM.', '.mrsSrrgYgrrSsmM.', '.mrRgyyyyyyyggmM.', '.mrRrryYyrrrrmMM.', '.mrRrryYyrrrrmMM.', '.mrrrrygyrrrrmMM.', 'mrRrrryYyrrrrmmMM', 'mrRrrrygyrrrrmmMM', 'yYyYyYyYyYyYyYygg', '..kkPPPk.kPPPkk..']),
  duc: pic(['kk...........', 'kRkk.........', '.kRRkk.......', '..kmRRkkkk...', '...kmRjjKKk..', '....kjjKKKKk.', '....kyYYYYyk.', '....kKdssSSk.', '....kKsKsKsk.', '...kkkdsSSsk.', '..kRkkkdsskk.', '.kRrkyYyYygk.', '.kRrkBbyBBbk.', 'kRrrksbbYBbSk', 'kRrmksnbbbbSk', 'kRrmkdkgyYykk', 'krrmkknbyBbk.', 'krmmkknbyBbk.', 'kmmkkkskkSk..', '.kk..kdk.ksk.', '.....kgk.kyk.', '.....kkk.kkk.']),
  mo: pic(['.......vWvWv', '...kkkvWrWrW', '..kKjKkvWrWv', '.kWWwwvkkrk.', '.krRRrmk.k..', '.kKsSsKk.o..', '.kKKsKKk.o..', '.kKdrsKk.o..', '..kWwwvkko..', '.kWWwwwvsk..', '.kWkwwwkwo..', '.kwkrrrkwk..', 'kWkWwrwvkwk.', 'krkWwrwvkrk.', '..kWwrwvk...', '.kWWwwwvvk..', '.kWwwwwvvk..', '.krrrrrrrk..', '..kkkkkkk...']),
  guard: pic(['....kk....kk..', '..kkRwk..kvWk.', '.kRwkWwkkkvwk.', '.kWwkWvRwkYyk.', '..kwjWvwk.kk..', '..kjKKKKk.ok..', '.kgyyYYyk.ok..', '.kKdssSSk.ok..', '.kKsKsKsk.ok..', '..kdsSSsk.ok..', '..kkddskkkok..', '.kdkggyykSsk..', '.kskgyYykSsk..', '.kskgyyykkok..', '..kksdsSk.ok..', '..kgyYyyk.ok..', '..kmrrWRk.ok..', '..kmrrWRk.ok..', '..kdkkWsk.ok..', '..kdk.ksk.ok..', '..kgk.kyk.kk..', '..kkk.kkk.....']),
  // ==== CH1 KET: map tokens ====
  giao: pic(['.kk............', 'kYyk...........', 'kYyk...........', 'kygk.kkkkk.....', '.kk.kRRrrmkkk..', '.ok.kRrrrrmrmk.', '.ok.kmWmWmKkmrk', '.ok.kSsssdKk.k.', '.ok.kSKsKdKk...', '.ok.kSsssdk....', '.ok..kdddkk....', '.okkkSsssddk...', 'kSssSsNsNsdsk..', 'kssdksNsNdksk..', '.ok.kSsssdksk..', '.ok.kyYyygkkk..', '.ok.kRWrrmk....', '.ok.kRWrmmk....', '.ok.kSkWkdk....', '.ok.kskkkdk....', '.kk.kpk.kpk....', '....kkk.kkk....']),
  no: pic(['......kkk......', '.....kYOok.....', '....kYOOopk....', '..kkYOyOooPkk..', '.kYYOyOooopoPk.', 'kYOyOOyooopoPPk', '.kkkkkkkkkkkkk.', '...kSsssdKk.kk.', '...kSKsKdKkkWrk', '...kSsssdk.kwrk', '.kk.kdddkk.kppk', 'kok.kssOopkkpPk', 'kvokkSsoopskpPk', 'kvkoSssOoppskk.', 'koyyoOooOopsk..', 'kvkokkkSspkk...', 'kvokkggyggk....', 'kok.kWwwvuk....', '.kk.kSkwkdk....', '....kskkkdk....', '....kpk.kpk....', '....kkk.kkk....']),
  ve: pic(['......kkkk......', '.....kjjKKkk....', '....kjKKKKKKk...', '....kyYyyygKkk..', '....kSsssdKKkgk.', '....kSKsKdKk.kk.', '....kSsssdk.kkk.', '..kkkkdddkkkyYyk', '.kOOOOokksdkgyyk', 'kOoyoyopksssokk.', 'kOyoooyopkksok..', 'kooorooopkkkok..', 'kOorRroopkrk....', 'kooorooopkrk....', 'kOyoooyopkmk....', 'kooyoyoppkdk....', '.kooopppkkdk....', '..kkkkkkkpkk....', '....kskkkdk.....', '....kpk.kpk.....', '....kkk.kkk.....']),
  cuop: pic(['..kkk...............', '.kYYyk...kkkkk......', 'kYYyyykkkjKKKKkk....', 'kYyyyyygkjKKKKKKk...', 'kYyyygkorRRrrrmKk...', 'kYyykkkogYggYgmKkk..', 'kYyk..kosssssddKkmk.', '.kk...koKKssKKdKkRk.', '....kokSWKSsWKddkkk.', '....kokSssSssdddk...', '....kokkKKKKKKKkkk..', '...kkkkjKmmmKKKkOyk.', '..kSSskyjjKjKKkYyKyk', '..kSsskYykjKKkSyyKOk', '..kssdkKYyksskssKyyk', '...kkkkyKkSsNssdkyKk', '....kokYyksNSNsddkSk', '....kokkKksSNssddksk', '....kokkksSssssdkssk', '....kokkgyYyYygggkkk', '....kokkRrrWrrrmmk..', '....kk.kRrWWWrrmmk..', '.......kSsskWksddk..', '.......kssdkkksddk..', '.......kygk..kyggk..', '......kSssk..kssdk..', '......kkkkk..kkkkk..']),
  veduc: pic(['.........kk.....', '........kYyk....', '.......kYBk.....', '.....kkkBbk.....', '....kjjKKBkk....', '....kyYyyygKk...', '....kSsssdKKkk..', '....kSKsKdKk.kk.', '....kSsssdk.kkk.', '..kkkkdddkkkyYyk', '.kBBBBbkksdkgyyk', 'kBbybybnkBbbokk.', 'kBybbbybnkkbok..', 'kbbbybbbnkkkok..', 'kBbyYybbnkbk....', 'kbbbybbbnkyk....', 'kBybbbybnkbk....', 'kbbybybnnkdk....', '.kbbbnnnkkdk....', '..kkkkkkkpkk....', '....kskkkdk.....', '....kgk.kgk.....', '....kkk.kkk.....']),
  noduc: pic(['......kkk......', '.....kBbnk.....', '....kYOOopk....', '..kkBbBbbnNkk..', '.kYYOyOooopoPk.', 'kYOyOOyooopoPPk', '.kkkkkkkkkkkkk.', '...kSsssdKk.kk.', '...kSKsKdKkkYyk', '...kSsssdk.kYgk', '.kk.kdddkk.kbbk', 'kok.kBYyBnkkbNk', 'kvokkSBybnskbNk', 'kvkoSssBbnnskk.', 'koyyoOooObnsk..', 'kvkokkkSsnkk...', 'kvokkyYyygk....', 'kok.kBbbnNk....', '.kk.kSkykdk....', '....kskkkdk....', '....kgk.kgk....', '....kkk.kkk....']),
  taysai: pic(['.....kkkkk......', '....kijjKKkk....', '...kijKjKKKKk...', '...kjWKwKvKKk...', '...kWWwwvuKKk...', '...kYYwYYvKKk...', '...kwwwwvuKKk...', '....kukkukKk....', '.kkkkkuuukkKkk..', 'kWwwwwwwvvuukk..', 'kwkkkwNwvNukvk..', 'kvkokWwwvvukvk..', '.kkokwNvNukkwk..', '...kkWwvvuk.kk..', '...kmMmmMMk.....', '....kmkMmMk.....', '....kwkMkuk.....', '..W.kwk.kuk..W..', '.WWwWWk.kwWWwWW.', 'WWwWWwWWWWwWWwvW', '.vwwvvwwwwvvwwv.', '...vv...vv..vv..']),
  // ==== CH1 KET TOKENS END ====
  bang: pic(['kkkkkk', 'kRRrrk', 'kRWWrk', 'kRWWrk', 'kRWWrk', 'krrrrk', 'kRWWrk', 'kkrrkk', '.kkkk.']),
};
for (const k in MINI) if (!MINI[k]) MINI[k] = MINI.guard;
const ICON = {
  team: pic(['..RRr.........', '.RrkYk........', '.r.kYyk..kk...', '..kYyygkkdOk..', '..kYyygkdOOok.', '..kyggkddOOook', '..kKsKkkkkkkkk', '..kssSk.ksKsk.', '...kkkk.kssSk.', '.kMrrrkkkssk..', 'kMrRrrrkbBbbk.', 'kkkkkkkkkkkkkk']),
  summon: pic(['.....kYk.....', '.kk..kYk..kk.', '.kYk.kYk.kYk.', '..kYykYkyYk..', '...kyYYYyk...', 'kkkkYYWYYkkkk', 'YYYYYWWWYYYyg', 'kkkkYYWYykkkk', '...kyYYygk...', '..kYykykygk..', '.kYk.kyk.kgk.', '.kk..kyk..kk.']),
  scroll: pic(['.kkkkkkkkkkkk.', 'kOOOOOOOOOOoDk', 'kDDDDDDDDDDDDk', '.kWWWWWWWWWvk.', '.kWrrwuuuuwvk.', '.kWrrwwwwwwvk.', '.kWwwwwwwwwvk.', '.kWuuuuuuuwvk.', '.kWwwwwwwwwvk.', 'kOOOOOOOOOOoDk', 'kDDDDDDDDDDDDk', '.kkkkkkkkkkkk.']),
  sound: pic(['.....kk...kk..', '....kYk...kYk.', '...kYyk.kk.kYk', 'kkkYyyk.kYk.kY', 'kYYYyyk..kY.kY', 'kYyyyyk..kY.kY', 'kyyyggk..kY.kY', 'kkkyggk.kYk.kY', '...kygk.kk.kYk', '....kgk...kYk.', '.....kk...kk..']),
  mute: pic(['.....kk.......', '....kvk.......', '...kvvk.......', 'kkkvvukRR...RR', 'kvvvvuk.RR.RR.', 'kvvvuuk..RRR..', 'kvvuuuk..RRR..', 'kkkvuuk.RR.RR.', '...kuuk.rr...rr', '....kuk.......', '.....kk.......'].map(r => r.slice(0, 14))),
};
// Forest and town pictures share these helpers (prefix gd).
const gdHash = (x, y, s = 0) => { let t = Math.imul(x * 374761393 + y * 668265263 + s * 1442695041 | 0, 1274126177); t ^= t >>> 13; t = Math.imul(t, 1103515245); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
const gdMix = (c, to, a) => { const m = s => Math.round((c >> s & 255) * (1 - a) + (to >> s & 255) * a); return (0xff000000 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0; };
function gdNoise(seed, cell) { return (x, y) => { x /= cell; y /= cell; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = gdHash(i, j, seed), b = gdHash(i + 1, j, seed), c = gdHash(i, j + 1, seed), d = gdHash(i + 1, j + 1, seed); return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v; }; }
function gdCrop(p) { // cut the empty border off, so that drawing a frame never walks over it; the ground point stays put
  let t = p.h, b = 0, e = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.px[y * p.w + x]) { if (y < t) t = y; b = y; e = Math.max(e, Math.abs(x - p.ox)); }
  const w = e * 2 + 1, h = b - t + 1, px = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + p.ox - e; if (X >= 0 && X < p.w) px[y * w + x] = p.px[(y + t) * p.w + X]; } return { w, h, ox: e, oy: p.oy - t, px };
}
const gdBox = set => (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = typeof f === 'function' ? f(x, y) : f; if (c) set(x, y, c); } };
const gdRows = (set, x0, y0, rows, key) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (key[c]) set(x0 + i, y0 + j, key[c]); }));
const GD_BIRD = ['......##........', '.......###......', '...##...###.....', '..####..####....', '######.######...', '....#########.#.', '.....###########', '.......###..####', '........#.....##']; // a Lạc bird: long beak, crest, raised wing, fan tail
const GD_LEAF = [['#1C4A3C', '#2F7355', '#57A56C', '#93CF86'], ['#26492F', '#467A3E', '#79A64C', '#B4CC6A'], ['#184445', '#2A6B5E', '#4C9780', '#8AC9A4']].map(a => a.map(hex32));
function gdLeaves(set, r, cx, cy, rx, ry, pal, dark = 0) { // one mass of bamboo leaves: sprays of five hanging blades, the upper sprays over the lower ones, lit from the upper left
  for (let y = -ry * 0.55; y <= ry * 0.5; y++) { const w = rx * 0.68 * Math.sqrt(1 - (y / ry) ** 2); for (let x = -w; x <= w; x++) set(cx + x, cy + y, pal[0]); }
  const n = Math.max(4, Math.round(rx * ry / 7)), sprays = []; for (let i = 0; i < n; i++) { const a = i * 2.4 + r() * 0.8, k = Math.sqrt((i + 0.5) / n); sprays.push([Math.cos(a) * k * rx * 0.85, Math.sin(a) * k * ry * 0.85 - 2]); }
  sprays.sort((a, b) => b[1] - a[1]).forEach(([x, y]) => { const u = x / rx, v = -(u * 0.6 + y / ry) + (r() - 0.5) * 0.35 - dark, lit = v > 0.8 ? 3 : v > 0.1 ? 2 : v > -0.7 ? 1 : 0;
    for (const o of [-1.3, 1.25, -0.65, 0.6, 0]) { const g = Math.PI / 2 + o - u * 0.55 + (r() - 0.5) * 0.3, len = (o ? 6 : 7.5) + r() * 2.5, t = clamp(lit - (o > 0.9 ? 1 : 0), 0, 3), dx = Math.cos(g), dy = Math.sin(g); for (let k = 0; k < len; k++) { const X = cx + x + dx * k, Y = cy + y + dy * k * 0.8 + k * k * 0.035; if (k > 0 && k < len - 2) { if (Math.abs(dx) > 0.6) set(X, Y + 1, pal[Math.max(0, t - 1)]); else set(X + 1, Y, pal[Math.max(0, t - 1)]); } set(X, Y, pal[t]); } } });
}
function gdThatch(set, hw, base, h, rise, o = {}) { // a boat-shaped roof in courses of straw: ragged lower edges, a bound ridge, bronze birds at both ends
  const { over = 0.74, seed = 1, pal = [24, 25, 13, 14, 15], birds = true } = o;
  for (let x = -hw; x <= hw; x++) { const e = Math.abs(x) / hw, top = Math.round(base - h - rise * e ** 2.3), bot = Math.round(base - rise * 0.55 * e ** 3) + (gdHash(x >> 1, 3, seed) < 0.4 ? 1 : 0);
    for (let y = top; y <= bot; y++) { if (Math.abs(x) > hw * over + hw * (1 - over) * (bot - y) / (bot - top)) continue; const d = y - top, up = bot - y + (gdHash(x >> 1, y >> 2, seed) < 0.4 ? 1 : 0), row = Math.floor(up / 5), q = up % 5;
      let t = 2.35 - x / hw * 1.15 + (row - 1.5) * 0.28 + (q > 2 ? 0.45 : 0); if (q === 0) t -= 1.5; if (gdHash(x, row, seed + 9) < 0.24) t -= 0.8;
      set(x, y, d < 3 ? C(d === 0 ? 27 : (x + 60) % 7 < 2 ? 13 : d === 1 ? 25 : 24) : C(pal[clamp(Math.round(t), 0, 4)])); } }
  if (birds) for (const d of [-1, 1]) { const ex = d * hw, ey = Math.round(base - h - rise); for (const [a, b, c] of [[-1, 0, 13], [0, 0, 14], [0, -1, 14], [1, -1, 13], [0, -2, 14], [1, -2, 14], [1, -3, 15], [2, -3, 14], [2, -4, 15], [3, -4, 14], [4, -4, 14], [5, -3, 13], [6, -3, 13], [1, -5, 15], [0, -6, 14]]) set(ex + d * a, ey + b, C(c)); }
}
const DESK = paint(64, 36, 32, 33, C(0), set => { const box = gdBox(set), pale = hex32('#DDEBD8'), glow = hex32('#F6FFF0'), plastic = ['#6E6A72', '#A6A29C', '#D8D2C2'].map(hex32); // the office desk that came along, screen still on
  box(-17, -10, -15, 0, (x) => C(x === -17 ? 26 : 24)); box(-14, -9, 3, -4, (x, y) => C(y === -9 ? 24 : (x + 40) % 6 === 0 ? 24 : 25)); // legs, back panel
  box(3, -10, 11, 0, (x, y) => C(x === 11 || x === 3 ? 24 : (y + 10) % 4 === 3 ? 24 : y < -6 ? 27 : 26)); for (const y of [-9, -5, -1]) { set(6, y, C(15)); set(7, y, C(15)); set(8, y, C(13)); } // drawers
  box(-19, -14, 13, -13, C(27)); box(-19, -12, 13, -12, C(26)); box(-19, -11, 13, -11, C(24)); // the top
  box(-14, -31, 3, -18, (x, y) => (x === -14 || y === -31 ? plastic[2] : x > 1 || y > -20 ? plastic[0] : plastic[1])); box(-12, -29, 1, -20, (x, y) => (y === -29 || x === -12 ? glow : pale)); // monitor
  for (const [y, a, b] of [[-27, -10, -4], [-25, -10, -1], [-23, -10, -6]]) box(a, y, b, y, C(17)); box(-3, -23, -1, -22, C(10)); // a report, one cell in red
  box(-7, -17, -4, -15, plastic[0]); box(-9, -14, -2, -14, plastic[1]); box(-14, -13, 0, -13, (x) => (x & 1 ? plastic[2] : plastic[1])); // stand, keyboard
  box(6, -17, 11, -14, (x, y) => (y & 1 ? C(6) : C(7))); set(11, -16, C(4)); box(7, -18, 10, -18, C(7)); box(-18, -17, -16, -14, (x, y) => C(y === -17 ? 24 : x === -16 ? 9 : 10)); // paper stack, mug
  box(-26, -22, -20, -10, (x, y) => ((x === -26 || x === -20) && (y === -22 || y === -10) ? 0 : C(x === -26 || y === -22 ? 3 : x > -22 ? 1 : 2))); box(-25, -20, -25, -13, C(5)); // chair: a rounded back
  box(-28, -8, -18, -6, (x, y) => C(y === -8 ? 3 : x > -21 ? 1 : 2)); box(-29, -13, -27, -12, C(3)); box(-28, -11, -28, -9, C(2)); box(-24, -5, -23, -3, (x) => C(x === -24 ? 5 : 3)); box(-28, -2, -19, -2, C(3)); for (const x of [-29, -24, -19]) { set(x, -1, C(2)); set(x + 1, -1, C(2)); set(x, 0, C(1)); set(x + 1, 0, C(1)); }
});
function gdKind(cl) { // 0 tall grove, 1 leaning, 2 sparse and young (also wherever a full crown would hide the road), 3 dense and low, 4 a low thicket in front of a monster's lair and by the stilt house door
  const x = cl.x, y = cl.y; if (MON.some(m => Math.abs(m.x - x) < 125 && y - m.y > 0 && y - m.y < 210)) return 4; for (let d = 100; d <= 220; d += 30) if (pathDist(x, y - d) < 30) return Math.hypot(x - PLACE.nhaDoor.x - 170, y - PLACE.nhaDoor.y) < 330 ? 4 : 2; return cl.seed % 4;
}
const GD_FOOT = ['#234A39', '#3A6B48', '#5F9259'].map(hex32);
function bambooPic(cl) {
  const r = makeRng(cl.seed), R = cl.r / 4, kind = gdKind(cl), pal = GD_LEAF[(cl.seed >> 3) % 3], side = cl.seed & 16 ? 1 : -1, n = kind === 2 ? 3 + (cl.n & 1) : kind === 3 ? cl.n + 1 : cl.n;
  return gdCrop(paint(110, 104, 55, 94, hex32('#143029'), set => {
    const stems = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, back = i & 1, h = [58 + r() * 15, 52 + r() * 12, 40 + r() * 16, 25 + r() * 8, 21 + r() * 6][kind];
      const x0 = u * R * 0.82, y0 = back ? -3 : 0, bend = u * [9, 6, 10, 9, 6][kind] + (kind === 1 ? side * (15 + r() * 6) : (r() - 0.5) * 5), at = s => { const q = s / h; return [x0 + bend * q ** 1.9, y0 - s * (1 - 0.13 * q ** 4)]; }; stems.push({ h, u, back, at }); }
    const tuft = (s, q, dx, dy, w, dk) => { const [x, y] = s.at(s.h * q); gdLeaves(set, r, x + dx, y + dy, w, w * 0.6, pal, dk); };
    const stem = s => { for (let k = 0; k < s.h; k++) { const [x, y] = s.at(k), q = (k + (s.back ? 4 : 0)) % 9, up = k / s.h > 0.6, c = s.back ? [pal[2], pal[1], pal[0]] : [pal[3], pal[2], pal[1]]; if (q === 8) { for (let a = -1; a <= (up ? 0 : 1); a++) set(x + a, y, pal[0]); continue; } set(x - 1, y, q === 0 ? pal[3] : c[0]); if (k < s.h - 3) set(x, y, q === 0 ? pal[3] : c[1]); if (!up) set(x + 1, y, c[2]); } };
    const wide = [8, 8, 6, 7, 5][kind], low = kind === 4 ? 0.62 : kind === 3 ? 0.42 : 0.56;
    stems.forEach((s, i) => { s.z = i & 2 ? 1 : -1; }); const back = stems.filter(s => s.back), front = stems.filter(s => !s.back);
    back.forEach(s => { stem(s); tuft(s, 0.7, s.z * 6, 1, wide, 0.7); tuft(s, 0.92, -s.z * 3, 1, wide * 0.9, 0.5); });
    front.forEach(stem); front.forEach(s => { tuft(s, low, s.z * 7, 0, wide * 0.62, 0.5); tuft(s, 0.74, -s.z * 6, 0, wide * 0.85, 0.25); });
    front.forEach(s => { tuft(s, 0.89, s.z * 4, 1, wide, 0.02); tuft(s, 0.99, 0, 3, wide * 0.6, -0.25); });
    for (let i = 0; i < 9 + R; i++) { const x = (i / (8 + R) * 2 - 1) * (R + 2), hh = 3 + r() * 4; for (let k = 0; k < hh; k++) set(x + (r() < 0.5 ? 0 : x / R * 0.2) * k, 2 - Math.abs(x / R) - k, GD_FOOT[k > hh - 2 ? 2 : k ? 1 : 0]); } // grass at the feet
  }));
}
const GD_STONE = ['#38433F', '#5B6860', '#8A968A', '#BCC4B0'].map(hex32);
const gdSteleRock = () => ROCKS.find(p => p.x > 100 && p.y > 160 && p.y < 1360 && !CLUMPS.some(c => Math.abs(c.x - p.x) < 90 && c.y > p.y && c.y - p.y < 280)) || ROCKS[0];
const gdStele = () => paint(30, 40, 15, 32, hex32('#1B2A28'), set => { // an old standing stone: a Lạc bird between two carved lines
  for (let y = -27; y <= 1; y++) { const w = y < -22 ? Math.sqrt(Math.max(0, 1 - ((y + 21) / 7) ** 2)) * 9.5 : 9.5 + (y + 22) * 0.05; for (let x = -w; x <= w; x++) set(x, y, GD_STONE[x < -w + 2 ? 3 : x > w - 3 ? 0 : gdHash(x >> 1, y >> 1, 4) < 0.14 ? 1 : 2]); }
  for (let y = -21; y <= -12; y++) for (let x = -7; x <= 7; x++) set(x, y, GD_STONE[1]); gdRows(set, -8, -21, GD_BIRD, { '#': GD_STONE[3] }); for (let x = -7; x <= 6; x++) { set(x, -10, GD_STONE[0]); set(x, -7, GD_STONE[0]); if (x & 1) set(x, -9, GD_STONE[1]); }
  for (const [x, y] of [[-3, -23], [0, -24], [3, -23]]) set(x, y, GD_STONE[0]);
  for (let x = -12; x <= 12; x++) { const h = 3 + gdHash(x >> 1, 7) * 5; for (let k = 0; k < h; k++) set(x, 2 - k, C(k > h - 2 ? 22 : 21)); } for (const [a, b, n] of [[-8, -25, 5], [4, -26, 5], [6, -24, 4]]) for (let i = 0; i < n; i++) { set(a + i, b, C(22)); set(a + i, b + 1, C(21)); } });
const rockPic = p => { if (p === gdSteleRock()) return gdStele(); const R = p.r / 4 * 1.25, s = Math.round(p.x), H = R * 1.45, bend = (gdHash(s, 1) - 0.5) * 3; return paint(38, 28, 19, 20, hex32('#1B2A28'), set => {
  const body = (cx, cy, R, H, s) => { for (let y = -H; y <= 2; y++) { const u = (y + H) / (H + 2), a = R * (u < 0.45 ? 0.5 + u * 1.1 : 1.02 - Math.max(0, u - 0.85) * 0.6), l = -a * (u < 0.3 ? 0.75 : 1) - gdHash(y >> 2, 2, s), q = a + gdHash(y >> 2, 5, s);
    for (let x = Math.round(l); x <= q; x++) { const ridge = bend + (y + H) * 0.28, cap = -H * 0.5 + x * 0.22, t = y < cap ? (x < ridge ? 3 : 2) : x < ridge - R * 0.55 ? 2 : x < ridge ? (y > -H * 0.12 ? 1 : 2) : x < ridge + R * 0.4 ? 1 : 0; const deep = y + H - gdHash(x + 40 >> 1, 8, s) * H * 0.6 + 0.5 - (x < bend + R * 0.5 ? 1 : 0); set(cx + x, cy + y, deep < 0 ? C(y + H < 1.5 && x < R * 0.3 ? 23 : deep < -1.5 ? 22 : 21) : GD_STONE[Math.abs(x - ridge) < 0.6 && y > cap ? 3 : t]); } } };
  body(0, 0, R, H, s); if (gdHash(s, 3) > 0.3) body(gdHash(s, 4) > 0.5 ? R + 2 : -R - 2, 2, R * 0.42, R * 0.6, s + 5); }); };
function humpPic(i) { // the ridge: round mountains built of nested shells, the way a drum's rings are, lit from the upper left
  const r = makeRng(90 + i), p = RIDGE[i], far = p ? clamp((Math.hypot(p.x - PLACE.pass.x, p.y - PLACE.pass.y) - 80) / 160, 0, 1) : 1, hgt = 30 + r() * 8 + far * 14, w0 = 20 + r() * 5, side = r() < 0.5 ? -1 : 1, blue = ['#1A2540', '#2A3B58', '#405876', '#5F7F94', '#93AEB0'].map(hex32);
  return gdCrop(paint(84, 84, 42, 70, hex32('#10182E'), set => {
    const dome = (cx, w, h, foot, step, dim) => { for (let x = -w; x <= w; x++) { const top = -h * (1 - Math.abs(x / w) ** 2.2) ** 0.6, bot = foot + 3 * Math.sqrt(1 - (x / w) ** 2); for (let y = Math.round(top); y <= bot; y++) {
      const X = x / w, Y = Math.min(0, y) / h, q = Math.max(0, 1 - Math.hypot(X, Y)) * h / step, band = Math.floor(q), f = (q - band) * step, li = -(X * 0.95 + Y * 0.45);
      let t = 1.45 + li * 1.7 - dim; if (band < 3 && f < 1.1 && band > 0) t = li > 0.15 ? t + 1 : t - 0.8; else if (band === 0 && f < 1.6 && li > 0.1) t += 1; t += (gdHash(x + 90 >> 2, y + 90 >> 1, i) < 0.12 ? -0.6 : 0); set(cx + x, y, y > bot - h * 0.16 - gdHash(x + 90 >> 1, 1, i) * 5 ? GD_LEAF[2][li > 0.1 ? 1 : 0] : blue[clamp(Math.round(t), 0, 4)]); } } };
    dome(-side * 9, w0 * 0.78, hgt * 0.8, 0, 9, 0.75); dome(side * 3, w0 * 0.86, hgt, 2, 9, 0.1); dome(-side * 9, w0 * 0.6, hgt * 0.44, 5, 8, -0.1); dome(side * 13, w0 * 0.42, hgt * 0.28, 6, 7, 0.3);
    for (let k = 0; k < 9; k++) { const x = (k / 8 * 2 - 1) * (w0 + 3), y = 7 - 4 * (x / w0) ** 2, R = 3 + r() * 2.5; for (let b = -R; b <= R * 0.7; b++) for (let a = -R; a <= R; a++) if (a * a + b * b < R * R) set(x + a, y + b, GD_LEAF[2][-(a + b) / R > 0.7 ? 2 : -(a + b * 1.3) / R > -0.5 ? 1 : 0]); } // bushes at the foot
  }));
}
const nhaPic = () => paint(84, 84, 42, 76, C(0), set => { // nhà sàn: high stilts, a warm door, the boat-shaped Đông Sơn roof with bronze birds
  const box = gdBox(set);
  box(-18, -13, 18, -1, (x, y) => (y < -7 ? C(0) : C(1))); // the dark under the floor
  for (const x of [-20, -11, 0, 9, 18]) box(x, -15, x + 2, 1, (a, y) => C(y > -1 ? 4 : a === x ? 27 : a === x + 1 ? 26 : 24));
  for (let k = 0; k < 4; k++) for (let i = 0; i < 4 - (k >> 1); i++) { const x = -8 + i * 2 + k, y = -k * 2; box(x, y - 1, x + 1, y, (a, b) => C(b === y ? 24 : 26)); } // firewood
  for (let y = -10; y <= 0; y++) { const w = 2.6 + Math.sin((y + 10) / 10 * 2.6) * 1.7; for (let x = -w; x <= w; x++) set(-15 + x, y, C(y === -10 || y === -5 ? 13 : (Math.round(x) + y) & 1 ? 25 : 27)); } // a fish trap, "cái đó"
  box(-24, -18, 24, -15, (x, y) => C(y === -18 ? 27 : y === -15 ? 24 : (x + 60) % 9 === 0 ? 24 : 26)); // floor
  box(-20, -33, 20, -19, (x, y) => C((x + 60) % 10 === 0 ? 24 : ((x + 60 >> 1) + (y + 60 >> 1)) & 1 ? 26 : x > 8 ? 24 : 25)); // woven walls
  box(-20, -33, 20, -31, C(24)); box(-5, -31, 5, -19, (x, y) => C(Math.abs(x) === 5 || y === -31 ? 27 : y > -22 ? 15 : y > -26 ? 14 : 11)); box(1, -26, 3, -19, (x, y) => C(y === -26 ? 24 : 9)); // door, someone's cloth hung inside
  box(10, -29, 16, -24, (x, y) => C(x === 10 || x === 16 || y === -29 || y === -24 ? 27 : x === 13 ? 24 : 15)); // window
  for (const [x, n] of [[-17, 5], [-14, 6], [-11, 4]]) { for (let k = 0; k < n; k++) { set(x, -31 + k, C(k < 1 ? 5 : 14)); set(x + 1, -31 + k, C(k < 1 ? 4 : 12)); } set(x, -31 + n, C(13)); } // fish drying under the eaves
  box(-25, -23, -7, -22, (x, y) => C(y === -23 ? 27 : 24)); for (const x of [-24, -18, -12]) box(x, -21, x, -19, C(26)); // rail
  gdThatch(set, 32, -31, 22, 11, { over: 0.76, seed: 5 });
  for (let y = 0; y < 6; y++) for (let x = -y; x <= y; x++) if (y > 0) set(x - 1, -51 + y, C(y === 5 || Math.abs(x) === y ? 24 : y < 3 ? 11 : 15)); // smoke hole, the hearth behind it
  for (let s = 0; s <= 17; s++) { const x = 3 + s * 0.45; set(x, -16 + s, C(27)); set(x + 1, -16 + s, C(25)); set(x + 7, -16 + s, C(26)); set(x + 8, -16 + s, C(24)); if (s % 3 === 1) for (let k = 2; k < 7; k++) { set(x + k, -16 + s, C(27)); set(x + k, -15 + s, C(24)); } } // ladder
});
const signPic = () => paint(50, 44, 25, 38, C(0), set => { const box = gdBox(set); // the road sign: a plank between two posts, a Lạc bird on top
  for (const x of [-13, 11]) box(x, -22, x + 2, 0, (a, y) => C(y === -7 || y === -8 ? 13 : a === x ? 27 : a === x + 1 ? 26 : 24));
  box(-19, -20, 19, -7, (x, y) => { const e = x > 13 ? (x - 13) * 1.1 : 0; if (Math.abs(y + 13.5) > 7 - e) return 0; return C(y === -20 ? 15 : y > -9 ? 25 : x < -17 ? 27 : (y === -18 || y === -9) && x < 15 ? 26 : gdHash(x >> 2, y, 3) < 0.12 ? 13 : 14); });
  gdRows(set, -8, -32, GD_BIRD, { '#': C(14) }); gdRows(set, -8, -32, GD_BIRD.slice(0, 4), { '#': C(15) }); box(-1, -23, 1, -21, C(26));
  for (let x = -16; x <= 16; x++) { const h = 2 + gdHash(x >> 1, 2) * 4; if (Math.abs(Math.abs(x) - 12) < 4) for (let k = 0; k < h; k++) set(x, 1 - k, C(k > h - 2 ? 22 : 21)); } });
const secretPic = () => paint(18, 42, 9, 38, C(0), set => { for (let s = 0; s < 33; s++) { const x = s * 0.05, n = s % 8 === 7; set(x - 2, -s, C(0)); set(x - 1, -s, C(n ? 21 : 23)); set(x, -s, C(n ? 21 : 23)); set(x + 1, -s, C(n ? 20 : 22)); set(x + 2, -s, C(0)); } for (const [y, d] of [[-30, 1], [-25, -1], [-20, 1]]) for (let k = 0; k < 6; k++) { set(d * (k + 2), y + k * k * 0.12, C(23)); set(d * (k + 2), y + 1 + k * k * 0.12, C(21)); } });

let MW = WW / 4, MH = WH / 4, props = [];
const CW = 192, CH = 144, CLOUD = new Uint32Array(CW * CH);
function buildClouds() { // a tile of mist: puffs with a bright upper edge and a curl, after the old print's cloud scrolls
  const [base, dim, lit, top] = ['#C9BE9C', '#B3A884', '#DDD2B0', '#EFE3C8'].map(hex32); CLOUD.fill(base); const set = (x, y, c) => { CLOUD[((Math.round(y) % CH + CH) % CH) * CW + (Math.round(x) % CW + CW) % CW] = c; };
  const puff = (cx, cy, R) => { for (let y = -R; y <= R * 0.55; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d > R + 0.3) continue; set(cx + x, cy + y, y < 0 && d > R - 1 ? top : y > R * 0.4 ? dim : y < -R * 0.15 ? lit : base); }
    for (let a = 0; a < 4.6; a += 0.15) { const q = R * 0.55 * (1 - a / 6.5); set(cx + Math.cos(a - 2.4) * q, cy - R * 0.1 + Math.sin(a - 2.4) * q, dim); } };
  const [far, near, rim] = ['#C2B592', '#B7A98A', '#DCCFAA'].map(hex32); for (const [y0, H, c, p] of [[52, 34, far, 0.4], [70, 22, near, 2.1], [124, 34, far, 3.3], [142, 22, near, 5.2]]) for (let x = 0; x < CW; x++) { const u = x / CW * TAU, h = Math.round(H * (0.52 + 0.27 * Math.sin(u * 2 + p) + 0.14 * Math.sin(u * 5 + p * 2) + 0.07 * Math.sin(u * 11 + p))); for (let j = 0; j < h; j++) if (j > 7 || (x + j & 1) && j > 3) set(x, y0 - j, j === h - 1 ? rim : c); }
  for (const [x, y] of [[20, 14], [66, 38], [128, 22], [168, 60], [30, 76], [98, 68], [150, 106], [60, 112], [12, 134], [112, 136]]) { puff(x - 10, y + 2, 6); puff(x + 11, y + 2, 7); puff(x, y, 9); for (let i = -22; i < 24; i++) set(x + i, y + 6, dim); for (let i = -14; i < 30; i++) if (i % 9) set(x + i, y + 8, lit); }
}
let gdSide = 0, gdRun = 0; // which side of the road a point is on, and how far along: written by gdRoad
function gdRoad(x, y) { let m = 1e9, run = 0; for (let i = 0; i < PATHPTS.length - 2; i += 2) { const ax = PATHPTS[i] / 4, ay = PATHPTS[i + 1] / 4, dx = PATHPTS[i + 2] / 4 - ax, dy = PATHPTS[i + 3] / 4 - ay, L = Math.hypot(dx, dy), t = clamp(((x - ax) * dx + (y - ay) * dy) / L / L, 0, 1), d = Math.hypot(x - ax - t * dx, y - ay - t * dy); if (d < m) { m = d; gdSide = (x - ax) * dy - (y - ay) * dx > 0 ? -1 : 1; gdRun = run + t * L; } run += L; } return m; }
const GD_GRASS = ['#2C5640', '#386747', '#467A4E', '#578A55', '#719A5B'].map(hex32), GD_DIRT = ['#7B6240', '#A08354', '#BB9E68', '#D3B981'].map(hex32);
const GD_DRUM = { x: 200, y: 332 }, GD_POND = { x: 396, y: 138 }; // decorations lying flat in the ground, in art pixels; nothing collides with them
function gdTuftAt(set, r, x, y, lo, hi, n = 3) { for (let i = 0; i < n; i++) { const a = x + i * 2 - n + 1, h = 2 + Math.floor(r() * 3) + (i === n >> 1 ? 1 : 0), l = i < n / 2 ? -0.35 : 0.35; for (let k = 0; k < h; k++) set(a + l * k, y - k, k > h - 2 ? hi : lo); } }
function gdFlowers(set, r, x, y, c, eye, lo, hi) { gdTuftAt(set, r, x - 2, y + 1, lo, hi, 3); gdTuftAt(set, r, x + 3, y + 2, lo, hi, 2); for (const [a, b] of [[-3, -1], [1, -3], [3, 0], [-1, 2]]) { if (r() < 0.2) continue; const X = Math.round(x + a), Y = Math.round(y + b); set(X, Y, c); set(X + 1, Y, c); set(X, Y + 1, c); set(X + 1, Y + 1, eye); } }
function gdPebble(set, r, x, y) { const w = 2 + (r() * 3 | 0); for (let i = 0; i < w; i++) { set(x + i, y, GD_STONE[i < w - 1 ? 3 : 2]); set(x + i, y + 1, GD_STONE[i ? 1 : 2]); } for (let i = 0; i < w; i++) set(x + i + 1, y + 2, hex32('#3B4A38')); }
function buildMap() { // the ground, baked once; what stands on it goes to props, sorted by where it stands
  const r = makeRng(3), G = mapLayer = new Uint32Array(MW * MH), sh = new Float32Array(MW * MH), big = gdNoise(1, 58), mid = gdNoise(2, 21), edge = gdNoise(3, 7), worn = gdNoise(4, 13);
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < MW && y < MH) G[y * MW + x] = c; };
  const soft = (x, y, a, b, k) => { for (let j = -b | 0; j <= b; j++) for (let i = -a | 0; i <= a; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X < 0 || Y < 0 || X >= MW || Y >= MH) continue; const v = k * Math.min(1, (1 - Math.hypot(i / a, j / b) + (a > 15 ? (edge(X, Y * 1.6) - 0.5) * 0.7 : 0)) * 2.6), q = Y * MW + X; if (v > sh[q]) sh[q] = v; } };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const b = BAYER[(y & 3) * 4 + (x & 3)], w = edge(x, y), d = gdRoad(x, y) + (w - 0.5) * 3.4, side = gdSide * d;
    if (d < 7.2) { const n = worn(x * 0.6, y); let t = n > 0.66 ? 3 : n < 0.27 ? 1 : 2; const rut = Math.abs(Math.abs(side) - 2.9); if (rut < 0.75 && n < 0.72) t = 1; else if (rut < 1.7 && side * (Math.abs(side) - 2.9) > 0 && n > 0.4) t = 3; if (d > 5.7) t = side < 0 ? 0 : 1; G[y * MW + x] = GD_DIRT[t]; continue; }
    const wx = x * 0.8 + y * 0.9, wy = y * 1.2 - x * 0.45, v = 0.35 + big(wx, wy) * 2.6 + mid(wx, wy) * 1.3 - (d < 9 ? 1 : 0), f = v - Math.floor(v); G[y * MW + x] = GD_GRASS[clamp(Math.floor(v) + (f > 0.8 && (f - 0.8) * 5 > b ? 1 : 0), 0, 4)]; }
  const free = (x, y) => gdRoad(x, y) > 10, tone = (x, y) => Math.max(0, GD_GRASS.indexOf(G[Math.round(y) * MW + Math.round(x)]));
  for (let i = 0; i < 150; i++) { const x = 6 + r() * (MW - 12), y = 8 + r() * (MH - 12), n = 2 + r() * 4; if (!free(x, y)) continue; for (let k = 0; k < n; k++) { const a = x + (r() - 0.5) * 20, b = y + (r() - 0.5) * 11; if (a < 2 || b < 2 || a > MW - 3 || b > MH - 3 || !free(a, b)) continue; const t = tone(a, b); gdTuftAt(set, r, a, b, GD_GRASS[Math.max(0, t - 1)], GD_GRASS[Math.min(4, t + 1)]); } }
  for (let i = 0; i < 46; i++) { const x = 8 + r() * (MW - 16), y = 8 + r() * (MH - 16), k = r(); if (!free(x, y) || CLUMPS.some(c => Math.hypot(c.x / 4 - x, c.y / 4 - y) < 12)) continue; gdFlowers(set, r, x, y, k < 0.5 ? C(7) : k < 0.8 ? C(15) : hex32('#D98A78'), k < 0.5 ? C(14) : C(13), GD_GRASS[0], GD_GRASS[3]); }
  for (let i = 0; i + 3 < PATHPTS.length; i += 2) { const ax = PATHPTS[i] / 4, ay = PATHPTS[i + 1] / 4, dx = PATHPTS[i + 2] / 4 - ax, dy = PATHPTS[i + 3] / 4 - ay, L = Math.hypot(dx, dy); // the road's rim: grass leaning over it, pebbles; and someone's footprints
    for (let s = 3; s < L; s += 4 + r() * 6) { const z = r() < 0.5 ? -1 : 1, x = ax + dx * s / L - dy / L * z * (6.8 + r()), y = ay + dy * s / L + dx / L * z * (6.8 + r()); if (r() < 0.3) gdPebble(set, r, x, y); else gdTuftAt(set, r, x, y + 1, GD_GRASS[0], GD_GRASS[3], 2 + (r() * 3 | 0)); }
    for (let s = 5, k = 0; s < L - 4; s += 5, k++) { if (worn(s, i * 9) < 0.45) continue; const z = k & 1 ? 1.1 : -1.1, x = ax + dx * s / L - dy / L * z, y = ay + dy * s / L + dx / L * z; set(x, y, GD_DIRT[0]); set(x + 1, y, GD_DIRT[0]); set(x, y + 1, GD_DIRT[3]); set(x + 1, y + 1, GD_DIRT[3]); } }
  for (const c of CLUMPS) for (let i = 0; i < 8; i++) { const a = r() * TAU, q = 10 + r() * 9, x = c.x / 4 + Math.cos(a) * q, y = c.y / 4 + 2 + Math.sin(a) * q * 0.5, col = hex32(r() < 0.6 ? '#8C9A54' : '#B09A5C'), z = r() < 0.5 ? 1 : -1; for (let k = 0; k < 3; k++) set(x + k, y + (k > 1 ? z : 0), col); }
  gdFlatDrum(set, r, GD_DRUM.x, GD_DRUM.y); gdPond(set, r, GD_POND.x, GD_POND.y);
  props = []; const add = (p, x, y, a, b) => { props.push({ p, x: Math.round(x / 4), y: Math.round(y / 4) }); if (a) soft(x / 4 + a * 0.22, y / 4 + 1, a, b, 1); };
  for (const c of CLUMPS) soft(c.x / 4 + 4, c.y / 4, [30, 28, 18, 22, 15][gdKind(c)], [15, 14, 9, 11, 8][gdKind(c)], 0.42);
  ROCKS.forEach(p => add(rockPic(p), p.x, p.y, p.r / 2.6, 5)); CLUMPS.forEach(c => add(bambooPic(c), c.x, c.y, c.r / 4 + 6, 5.5)); RIDGE.forEach((p, i) => add(humpPic(i), p.x, p.y, 28, 13));
  add(nhaPic(), PLACE.nha.x, PLACE.nha.y, 30, 9); add(DESK, PLACE.desk.x, PLACE.desk.y, 25, 5); add(signPic(), PLACE.exit.x, PLACE.exit.y, 18, 4); props.sort((a, b) => a.y - b.y);
  const night = hex32('#122B2C'); for (let i = 0; i < sh.length; i++) if (sh[i] > 0) { const v = sh[i] * 3 + (BAYER[((i / MW | 0) & 3) * 4 + (i % MW & 3)] - 0.5) * 0.7, k = Math.round(v); if (k > 0) G[i] = gdMix(G[i], night, k * 0.19); }
  const glow = (x, y, a, b, c, k) => { for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) { const q = Math.hypot(i / a, j / b), X = Math.round(x) + i, Y = Math.round(y) + j; if (q >= 1 || X < 0 || Y < 0 || X >= MW || Y >= MH) continue; const n = Math.round((1 - q) * 4 + (BAYER[(Y & 3) * 4 + (X & 3)] - 0.5) * 0.8); if (n > 0) G[Y * MW + X] = gdMix(G[Y * MW + X], c, Math.min(3, n) * k); } };
  const DX = PLACE.desk.x / 4, DY = PLACE.desk.y / 4; glow(DX - 5, DY + 5, 36, 15, hex32('#E4F2D0'), 0.13); glow(PLACE.nha.x / 4 + 3, PLACE.nha.y / 4 + 5, 24, 10, C(14), 0.12);
  for (const [x, y, k] of [[-25, 3, 0], [-14, 9, 1], [3, 7, 0], [18, 11, 1], [28, 4, 0], [-31, 13, 1]]) { for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) set(DX + x + i + (k ? j >> 1 : -(j >> 1)), DY + y + j, j === 3 || i === 4 ? C(5) : j === 1 && i > 0 && i < 4 ? C(4) : C(7)); }
  buildClouds(); fog = new Uint8Array(MW * MH);
}
function gdFlatDrum(set, r, cx, cy) { // a bronze drum sunk to its face in the earth: sun, rings, moss
  const br = ['#2F4A40', '#4F6B4E', '#7F8A50', '#B79A4A', '#DDBE66'].map(hex32); for (let y = -14; y <= 17; y++) for (let x = -26; x <= 26; x++) { const q = Math.hypot(x / 24, y / 12.5), low = Math.hypot(x / 24, (y - 3) / 12.5), a = Math.atan2(y * 1.92, x);
    if (q > 1) { if (low <= 1) set(cx + x, cy + y, br[x < -8 ? 1 : 0]); continue; } let t = 1; if (q > 0.92) t = x + y * 2 < 0 ? 4 : 1; else if (q < 0.15 + 0.29 * Math.abs(Math.cos(a * 4)) ** 2.2) t = 4; else if (q < 0.47) t = 0; else if (q < 0.54) t = 3; else if (q > 0.62 && q < 0.8) t = Math.floor((a + Math.PI) / TAU * 18) & 1 ? 3 : 1; else if (q > 0.84) t = 2;
    const m = Math.hypot((x - 19) / 13, (y + 5) / 9) + Math.sin(x * 0.9) * 0.1 + Math.sin(y * 1.3 + x * 0.4) * 0.1; if (m < 0.95) { set(cx + x, cy + y, GD_GRASS[m > 0.8 ? 1 : (x * 2 + y * 3 + 90) % 11 < 3 ? 4 : 3]); continue; } set(cx + x, cy + y, br[t]); }
  for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI; gdTuftAt(set, r, cx + Math.cos(a) * 25, cy + 5 + Math.sin(a) * 12, GD_GRASS[0], GD_GRASS[3], 3); } }
function gdPond(set, r, cx, cy) { // a shallow pool; its ripples are a drum's rings
  const wa = ['#1D3C4C', '#2B566A', '#437A8A', '#8FBDB8'].map(hex32), n = gdNoise(8, 9); for (let y = -18; y <= 18; y++) for (let x = -36; x <= 36; x++) { const e = Math.hypot(x / 31, y / 14) + (n(x + 50, y + 50) - 0.5) * 0.3; if (e > 1.13) continue; if (e > 1) { set(cx + x, cy + y, GD_DIRT[y < 0 ? 0 : 1]); continue; }
    const q = Math.hypot((x + 6) / 2, y + 1), ring = q % 3.6; let t = e > 0.93 && y < 0 ? 0 : e > 0.7 ? 1 : 2; if (q < 12 && ring < 0.9) t = q < 1 ? 3 : x + y * 2 < 4 ? 3 : 2; else if (q < 12) t = 1; set(cx + x, cy + y, wa[t]); }
  for (const [a, b] of [[18, 3], [23, -2], [14, -6]]) for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) if (i * i / 16 + j * j / 4 <= 1 && !(i > 0 && j === 0)) set(cx + a + i, cy + b + j, GD_LEAF[0][j < 0 ? 3 : 2]);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * 0.2; if (r() < 0.3) gdPebble(set, r, cx + Math.cos(a) * 32, cy + Math.sin(a) * 15); else gdTuftAt(set, r, cx + Math.cos(a) * 33, cy + 1 + Math.sin(a) * 15.5, GD_GRASS[0], GD_GRASS[4], 3 + (i & 1)); }
}
const TW = 480, TH = 270; // Phong Châu, in art pixels: 1.5 × 1.5 screens. TOWN is in map units, 4 to a pixel
const FOLK = [{ k: 'hung', x: 236, y: 121 }, { k: 'duc', x: 208, y: 128 }, { k: 'mo', x: 264, y: 128, flip: true }, { k: 'guard', x: 48, y: 134 }, { k: 'guard', x: 50, y: 168 }, { k: 'guard', x: 218, y: 108 }, { k: 'guard', x: 256, y: 108 }];
const TPATH = [[[-10, 146], [60, 147], [120, 142], [180, 146]], [[290, 148], [340, 154], [400, 158]], [[262, 176], [284, 200], [298, 222], [300, 240]], [[290, 128], [326, 108], [340, 82], [350, 62]], [[180, 160], [152, 184], [134, 214]], [[96, 144], [84, 110], [92, 84]]];
const tpd = (x, y) => { let m = 1e9; for (const p of TPATH) for (let i = 0; i + 1 < p.length; i++) m = Math.min(m, segDist(x, y, ...p[i], ...p[i + 1])); return m; };
const riverY = x => 246 + Math.sin(x * 0.021) * 5 + Math.sin(x * 0.053 + 1) * 2;
const courtR = (x, y) => Math.hypot((x - 236) / 66, (y - 148) / 34);
const boxOf = set => (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, typeof f === 'function' ? f(x, y) : f); };
function boatRoof(set, hw, base, h, o = {}) { // the Đông Sơn roof: ridge sags in the middle and rises to both ends
  const { rise = 6, cols = [15, 14, 13, 12], ridge = 10, over = 0.72, trim = 10 } = o;
  for (let x = -hw; x <= hw; x++) { const e = Math.abs(x) / hw, top = base - h - rise * e ** 2.2, bot = base - (rise * 0.8) * e ** 3;
    for (let y = Math.round(top); y <= bot; y++) { if (Math.abs(x) > hw * over + hw * (1 - over) * (bot - y) / (bot - top)) continue; const d = y - top; set(x, y, d < 2 ? C(ridge) : y > bot - 1.2 ? C(trim) : (y - Math.round(top)) % 5 === 4 ? C(cols[3]) : C((x * 2 + (y >> 2)) % 7 === 0 ? cols[2] : x < -hw * 0.25 ? cols[y & 1] : x < hw * 0.45 ? cols[1] : cols[2])); } }
  for (const d of [-1, 1]) { const ex = d * hw, ey = Math.round(base - h - rise); [[0, 0], [1, -1], [1, -2], [2, -3], [3, -3], [4, -2]].forEach(([a, b]) => { set(ex + d * a, ey + b, C(15)); set(ex + d * a, ey + b + 1, C(13)); }); } // Lạc bird heads
}
const hallPic = () => paint(150, 104, 75, 92, C(0), set => { const box = boxOf(set), inRoof = (x, y) => y < -36; // the king's hall: a great stilt house, its roof a boat with Lạc birds at bow and stern
  // the dark under the floor, with the far row of stilts in it
  box(-48, -14, 48, -1, (x, y) => C(y > -4 && (x + y * 3 & 7) < 2 ? 24 : 1)); for (const x of [-44, -28, 26, 42]) box(x, -14, x + 2, -2, a => C(a === x ? 25 : 24));
  // woven bamboo walls between the posts
  box(-47, -37, 47, -18, (x, y) => { const u = x + 60, v = y + 60, k = (u >> 2) + (v >> 1) & 1; return C(y < -34 ? 24 : u % 4 === 0 && k ? 24 : k ? (x < 8 ? 27 : 26) : 25); });
  // the doorway: lamplight inside, a red curtain drawn to both sides
  box(-15, -35, 15, -18, (x, y) => { const a = Math.abs(x); return C(a > 13 ? (x < 0 ? 27 : 25) : a > 8 + (y + 35) * 0.12 ? (x & 1 ? 9 : 10) : a > 6 || y < -30 ? 12 : y > -21 ? 14 : a > 3 ? 13 : 14); });
  for (const s of [-1, 1]) box(s * 26 - 4, -31, s * 26 + 4, -24, (x, y) => { const u = x - s * 26; return C(Math.abs(u) === 4 || y === -31 || y === -24 ? 24 : u % 2 === 0 ? 25 : 14); }); // lattice windows
  // the floor beam: tangent circles between two bronze lines
  box(-54, -18, 54, -12, (x, y) => { const u = (x + 60) % 6, r = y + 15, d = Math.hypot(u - 2.5, r); return C(y === -18 ? 27 : y === -12 ? 24 : y === -17 || y === -13 ? 12 : d < 1 ? 15 : d < 2.6 ? 9 : 14); });
  // heavy posts, eaves to earth, bound in bronze
  for (const x of [-51, -36, -20, 17, 33, 48]) { box(x, x < -50 || x > 47 ? -44 : -38, x + 4, -19, (a, y) => C(y === -25 || y === -32 ? (a === x ? 15 : 13) : a === x ? 11 : a < x + 3 ? 10 : 9)); box(x, -11, x + 4, 1, (a, y) => C(a === x ? 27 : a < x + 3 ? 26 : 24)); box(x - 1, 0, x + 5, 2, (a, y) => C(a < x + 2 ? 6 : 4)); }
  // a broad stair
  for (let s = 0; s < 7; s++) box(-15 - (s >> 1), -18 + s * 3, 15 + (s >> 1), -16 + s * 3, (x, y) => C((y + 18) % 3 === 0 ? 27 : (y + 18) % 3 === 1 ? 26 : 24)); for (const s of [-1, 1]) for (let y = -21; y <= 2; y++) for (let k = 0; k < 3; k++) set(s * (17 + (y + 18) / 6) + k - 1, y, C(k === 0 ? 27 : k === 1 ? 26 : 24)); for (const s of [-1, 1]) box(s * 17 - 1, -23, s * 17 + 1, -21, x => C(x < s * 17 ? 15 : 13));
  // the roof
  gdThatch(set, 63, -36, 25, 24, { seed: 5, over: 0.8, birds: false });
  for (let x = -63; x <= 63; x++) { const e = Math.abs(x) / 63, top = Math.round(-61 - 24 * e ** 2.3), bot = Math.round(-36 - 13.2 * e ** 3); // a red ridge laced with gold, and a carved board under the eaves
    for (let d = -1; d < 4; d++) set(x, top + d, C(d < 0 ? 15 : d === 3 ? 24 : (x + 66) % 9 < 2 ? 14 : d === 0 ? 11 : d === 1 ? 10 : 9)); if (Math.abs(x) < 51) for (let d = 0; d < 4; d++) set(x, bot + d, C(d === 0 ? 14 : d === 3 ? 8 : (x + 60 + (d === 2 ? 1 : 0)) % 6 < (d === 1 ? 2 : 4) ? 13 : 9)); }
  for (const s of [-1, 1]) { for (let k = 0; k < 24; k++) { const e = 1 - k / 24 * 0.2, x = s * 63 * e, y = -36 - 24.5 * (1 - k / 24) - 24 * (1 - k / 24) * 0.9; for (let w = 0; w < 2; w++) set(x - s * w, y - 1, C(w ? 9 : 10)); } gdRows(s > 0 ? set : (x, y, c) => set(-x, y, c), 57, -91, GD_BIRD, { '#': C(14) }); }
  // the bronze drum over the door
  for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x); if (d > 11.3) continue; const lit = -(x + y) > 4; set(x, y - 42, C(d > 10.3 ? 0 : d > 8.8 ? (lit ? 15 : 13) : d > 7.6 ? 12 : d > 5.6 ? (Math.floor((a + Math.PI) / TAU * 20) & 1 ? 14 : 12) : d < 1.6 ? 15 : d < 3 + 2.6 * Math.abs(Math.cos(a * 4)) ** 2 ? 15 : 9)); }
});
const homePic = (seed, lit) => { const kind = (seed % 7) % 3; return paint(64, 60, 32, 52, C(0), set => { const box = gdBox(set), wall = (a, b, c, d) => box(a, b, c, d, (x, y) => C((x + 60) % 8 === 0 ? 24 : ((x + 60 >> 1) + (y + 60 >> 1)) & 1 ? 26 : x > c - 6 ? 24 : 25)); // three houses: high on stilts, low with a verandah, tall with a loft
  const door = (x, y, h) => box(x, y - h, x + 6, y, (a, b) => C(a === x || a === x + 6 || b === y - h ? 27 : lit ? (b > y - 3 ? 15 : b > y - 6 ? 14 : 11) : b === y - h + 1 ? 0 : 1)), win = (x, y) => box(x, y, x + 4, y + 3, (a, b) => C(b === y ? 27 : lit ? 15 : a === x + 2 ? 26 : 1));
  const post = (x, y, h) => box(x, y - h, x + 1, y, a => C(a === x ? 27 : 24)), ladder = (x, y, n) => { for (let q = 0; q <= n; q++) { set(x + q * 0.6, y + q, C(27)); set(x + 5 + q * 0.6, y + q, C(25)); if (q % 3 === 1) for (let k = 1; k < 5; k++) set(x + k + q * 0.6, y + q, C(26)); } };
  if (kind === 0) { box(-14, -8, 14, -1, C(1)); for (const x of [-16, -6, 4, 14]) post(x, 0, 9); box(-18, -11, 18, -9, (x, y) => C(y === -11 ? 27 : y === -9 ? 24 : 26)); wall(-15, -21, 15, -12); door(-4, -12, 8); win(7, -19); gdThatch(set, 23, -20, 16, 7, { seed }); ladder(3, -9, 9); for (let y = -5; y <= 0; y++) for (let x = -2; x <= 2; x++) set(-10 + x, y, C(x < 0 ? 27 : 25)); }
  else if (kind === 1) { box(-19, -2, 19, 0, (x, y) => C(y === -2 ? 5 : 4)); wall(-17, -13, 17, -3); door(-9, -3, 9); win(3, -10); box(-18, -13, 18, -12, C(24)); for (const x of [-19, -11, 1, 10, 18]) post(x, -1, 12); gdThatch(set, 25, -11, 17, 5, { seed, over: 0.82, pal: [24, 25, 26, 13, 14] }); for (const [x, n] of [[4, 3], [7, 4], [10, 3]]) for (let k = 0; k < n; k++) { set(x, -10 + k, C(14)); set(x + 1, -10 + k, C(12)); } box(13, -5, 17, -1, (x, y) => C(y === -5 ? 24 : x < 15 ? 27 : 25)); }
  else { box(-11, -7, 11, -1, C(1)); for (const x of [-13, -4, 4, 12]) post(x, 0, 8); box(-15, -10, 15, -8, (x, y) => C(y === -10 ? 27 : 25)); wall(-12, -24, 12, -11); door(-3, -11, 9); if (lit) win(6, -18); else box(6, -19, 9, -14, (x, y) => C(y & 1 ? 10 : 9)); box(-13, -24, 13, -23, C(24)); gdThatch(set, 21, -22, 20, 8, { seed, over: 0.68, pal: [24, 25, 13, 14, 15] }); for (let y = 0; y < 5; y++) for (let x = -y; x <= y; x++) set(x, -39 + y, C(Math.abs(x) === y || y === 4 ? 24 : lit ? 15 : 1)); ladder(2, -8, 8); }
}); };
const storePic = () => paint(40, 46, 20, 40, C(0), set => { const box = boxOf(set); // a round granary on short posts
  for (const x of [-9, -1, 7]) box(x, -6, x + 1, 0, C(25)); box(-13, -8, 13, -6, (x, y) => C(y === -8 ? 27 : 25)); for (let y = -22; y <= -9; y++) for (let x = -11; x <= 11; x++) set(x, y, C(y % 5 === 0 ? 24 : x < -5 ? 27 : x < 5 ? 26 : 25)); box(-3, -18, 3, -11, (x, y) => C(Math.abs(x) === 3 || y === -18 ? 24 : 14)); set(0, -14, C(15));
  for (let y = -37; y <= -20; y++) { const w = (y + 38) * 0.95; for (let x = -w; x <= w; x++) set(x, y, C(y > -22 ? 12 : (Math.round(x) * 2 + y + 80) % 7 === 0 ? 13 : x < -w * 0.3 ? 15 : x < w * 0.4 ? 14 : 13)); } set(0, -38, C(10)); set(0, -39, C(10)); });
const tentPic = () => paint(50, 36, 25, 30, C(0), set => { // a lean-to thatched with palm leaves
  for (const x of [-17, 16]) for (let y = -13; y <= 0; y++) { set(x, y, C(26)); set(x + 1, y, C(24)); } for (let y = -11; y <= 0; y++) for (let x = -15; x <= 15; x++) set(x, y, C(y > -3 ? 24 : 1));
  for (let y = -25; y <= -8; y++) { const w = 13 + (y + 25) * 0.52; for (let x = -w; x <= w; x++) { const f = (x * 2 + y * 3 + 200 | 0) % 7; if (y > -10 && f < 3) continue; set(x, y, C(y === -25 ? 27 : (y + 25) % 6 === 5 ? 24 : f === 0 ? 12 : x < -w * 0.2 ? 26 : f < 3 ? 4 : 25)); } }
  for (const [a, b] of [[-14, -20], [9, -15]]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) set(a + i, b + j, C(j ? 8 : 9)); });
const firePic = () => paint(18, 20, 9, 16, 0, set => { for (let x = -6; x <= 6; x++) { set(x, 0, C(24)); set(x, -1, C(x & 1 ? 25 : 26)); } for (let y = -11; y < -1; y++) { const w = 4.2 * Math.sin((y + 11.5) / 10.5 * 2.4); for (let x = -w; x <= w; x++) set(x + Math.sin(y) * 0.6, y, C(Math.abs(x) < w * 0.35 ? 15 : Math.abs(x) < w * 0.75 ? 11 : 10)); } });
const bannerPic = (dark) => paint(16, 44, 4, 41, C(0), set => { for (let y = -39; y <= 0; y++) { set(0, y, C(26)); set(1, y, C(24)); } for (let y = -37; y <= -14; y++) { const cut = dark ? (y > -20 ? Math.abs((y * 3) % 5) : 0) : Math.max(0, y + 18); for (let x = 2; x <= 9 - cut; x++) set(x, y, C(dark ? (x < 5 ? 2 : 1) : y === -37 || x === 9 ? 14 : x < 5 ? 10 : 9)); } if (!dark) for (const [a, b] of [[5, -30], [4, -29], [6, -29], [5, -28], [5, -24], [4, -23], [6, -23], [5, -22]]) set(a, b, C(15)); else { set(4, -30, C(10)); set(6, -30, C(10)); set(5, -27, C(10)); } set(0, -40, C(dark ? 8 : 15)); });
const drumPic = () => paint(26, 24, 13, 20, C(0), set => { for (let y = -9; y <= 0; y++) { const w = y < -5 ? 8.5 : y < -2 ? 6.5 : 8.5; for (let x = -w; x <= w; x++) set(x, y, C(y === -6 ? 12 : x < -w * 0.3 ? 14 : x < w * 0.4 ? 13 : 12)); } for (let y = -4; y <= 4; y++) for (let x = -10; x <= 10; x++) { const q = Math.hypot(x / 10, y / 4); if (q <= 1) set(x, y - 11, C(q > 0.8 ? 14 : q > 0.6 ? 13 : q < 0.22 ? 15 : (Math.round(Math.atan2(y * 2.5, x) * 4) & 1) ? 14 : 13)); } });
const palmPic = seed => { const r = makeRng(seed), pal = ['#1F4A34', '#3A7443', '#6A9E4A', '#AFC85E'].map(hex32); return gdCrop(seed & 4 ? paint(64, 72, 32, 62, hex32('#16302A'), set => { // cọ, the fan palm of the midland hills
    const h = 25 + r() * 8; for (let y = -1; y < h; y++) for (let x = -1; x <= 1; x++) set(x, -y, C(y % 4 === 3 ? 24 : x < 0 ? 27 : x ? 24 : 25)); for (let k = 0; k < 7; k++) { set(-2 + (k & 1), -h + 2 + k, C(26)); set(2 - (k & 1), -h + 3 + k, C(24)); }
    for (const [a, l, dk] of [[0.5, 13, 1], [2.7, 13, 1], [-1.57, 15, 1], [-0.5, 17, 0.6], [-2.62, 17, 0]]) { for (let k = 0; k < l; k++) { set(Math.cos(a) * k, -h + Math.sin(a) * k, pal[1]); set(Math.cos(a) * k, -h + 1 + Math.sin(a) * k, pal[0]); } const cx = Math.cos(a) * (l - 3), cy = -h + Math.sin(a) * (l - 3);
      for (const under of [1, 0]) for (let i = 0; i < 9; i++) { const t = a + (i - 4) * 0.33, len = 9.5 - Math.abs(i - 4) * 0.45 + (i & 1), c = Math.cos(t), s = Math.sin(t), lit = -(c * 0.55 + s) > 0.45 ? 3 : -(c * 0.55 + s) > -0.45 ? 2 : 1; for (let k = 1; k < len; k++) { const X = cx + c * k, Y = cy + s * k * 0.9 + k * k * 0.035; if (under) { set(X - 1, Y, pal[0]); set(X + 1, Y, pal[0]); set(X, Y + 1, pal[0]); } else set(X, Y, pal[Math.max(0, lit - Math.round(dk) - (k < 3 ? 1 : 0))]); } } } })
  : paint(64, 76, 32, 66, hex32('#16302A'), set => { // dừa, the coconut palm: a leaning trunk, long combed fronds
    const h = 34 + r() * 9, lean = (r() < 0.5 ? -1 : 1) * (4 + r() * 4), at = y => lean * (y / h) ** 1.8; for (let y = -1; y < h; y++) for (let x = -1; x <= (y < 5 ? 2 : 1); x++) set(at(y) + x, -y, C(y % 5 === 4 ? 24 : x < 0 ? 27 : x > 0 ? 24 : 26));
    const tx = at(h), frond = (g, l, dk) => { for (let k = 0; k < l; k++) { const e = k / l, x = tx + Math.cos(g) * k, y = -h + Math.sin(g) * k * 0.75 + e * e * 11, hang = Math.sin(e * 2.9) * 6 + 1; for (let q = 1; q < hang; q++) if (k % 3) set(x + Math.cos(g) * q * 0.45, y + q, pal[clamp((q < 2.5 ? 2 : 1) - dk, 0, 3)]); set(x, y, pal[clamp(3 - dk, 0, 3)]); } };
    for (const [g, l, d] of [[-0.25, 15, 1], [-2.9, 15, 1], [0.35, 13, 1], [2.8, 13, 1], [-1.0, 17, 1], [-2.1, 17, 0], [-0.55, 19, 0.6], [-2.6, 19, 0]]) frond(g, l, Math.round(d)); for (const [a, b] of [[-3, 1], [1, 2], [-1, 4]]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (i + j < 4) set(tx + a + i, -h + b + j, C(i + j < 1 ? 15 : i + j < 3 ? 13 : 12)); })); };
const treePic = seed => { const r = makeRng(seed), R = 11 + r() * 3, pal = [['#23482E', '#40703A', '#6F9A46', '#AFC45C'], ['#1D4636', '#347050', '#5A9A5E', '#9CC878']][seed & 1].map(hex32); return gdCrop(paint(60, 60, 30, 50, hex32('#16302A'), set => { // a broad village tree: leaf clusters over a forked trunk
  for (let y = -16; y <= 1; y++) { const w = y > -3 ? 3.5 : 2; for (let x = -w; x <= w; x++) set(x, y, C(x < -0.8 ? 27 : x < 1 ? 26 : 24)); }
  const leaf = []; for (const [a, b, q] of [[-9, -18, .72], [9, -18, .72], [0, -30, .8], [0, -21, .95]]) for (let i = 0; i < 26; i++) { const t = i * 2.4, k = Math.sqrt(i / 26) * R * q; leaf.push([a + Math.cos(t) * k, b + Math.sin(t) * k * 0.85, -(Math.cos(t) * 0.6 + Math.sin(t)) * k / (R * q) + (a < 0 ? 0.15 : a > 0 ? -0.35 : b < -25 ? 0.25 : 0)]); }
  leaf.sort((a, b) => a[2] - b[2]).forEach(([x, y, v]) => { const t = v > 0.75 ? 3 : v > 0.05 ? 2 : v > -0.7 ? 1 : 0; for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (i * i / 9 + j * j / 5 <= 1) set(x + i, y + j, pal[j > 0 && t ? t - 1 : t]); }); })); };
const boatPic = () => paint(60, 40, 30, 32, C(0), set => { for (let x = -25; x <= 25; x++) { const e = Math.abs(x) / 25, t = -5 - 9 * e ** 3, b = 1 - 6 * e ** 2.4; for (let y = Math.round(t); y <= b; y++) set(x, y, C(y - t < 1.2 ? 27 : y > b - 1.3 ? 24 : (x + 50) % 8 === 0 ? 14 : 25)); } for (let y = -26; y <= -5; y++) { set(0, y, C(26)); } for (let y = -25; y <= -9; y++) for (let x = 2; x < 13 - (y + 25) * 0.15; x++) set(x, y, C(y % 5 === 0 ? 5 : x < 6 ? 7 : 6)); for (const [a, b] of [[-26, -15], [-27, -16], [-28, -16], [-29, -15]]) { set(a, b, C(15)); } });
const gatePic = () => paint(56, 84, 28, 76, C(0), set => { const box = boxOf(set); // a timber watchtower; two of them hold the gate
  for (const x of [-13, 10]) box(x, -44, x + 3, 0, (a, y) => C(y % 11 === 0 ? 14 : a < x + 1 ? 27 : a < x + 3 ? 26 : 24)); for (let i = 0; i <= 19; i++) for (const y of [-6, -26]) { set(-9 + i, y - i * 0.8, C(25)); set(-9 + i, y + 1 - i * 0.8, C(24)); set(-9 + i, y - 15 + i * 0.8, C(26)); }
  box(-17, -46, 17, -43, (x, y) => C(y === -46 ? 27 : 25)); box(-15, -53, 15, -47, (x, y) => C(x % 4 === 0 ? 24 : y === -53 ? 27 : 26)); box(-13, -60, -11, -54, C(26)); box(11, -60, 13, -54, C(24)); box(-10, -60, 10, -54, C(1)); boatRoof(set, 22, -59, 12, { rise: 5, ridge: 25, trim: 12 });
  box(-6, -52, 6, -36, (x, y) => (y > -39 && Math.abs(x) > (-35 - y) * 2 ? 0 : C(Math.abs(x) === 6 || y === -52 ? 14 : 10))); for (let a = 0; a < 30; a++) { const g = a / 30 * TAU; set(Math.cos(g) * 3, -45 + Math.sin(g) * 3, C(15)); } set(0, -45, C(15)); });
const stakePic = (h, sharp) => paint(9, 30, 4, 26, C(0), set => { for (let y = -h; y <= 0; y++) { const w = y < -h + 3 ? (y + h) / 2 : 1.5; for (let x = -w; x <= w; x++) set(x, y, C(y === -h + 7 ? 14 : x < 0 ? (sharp ? 26 : 27) : x < 1 ? 26 : 24)); } });
const jarPic = () => pic(['..kkkk..', '.kOOopk.', '..kopk..', '.kOoopk.', 'kOooooPk', 'kOooooPk', 'kOoooPPk', '.koooPk.', '..kkkk..']);
function buildTown() { // the capital, baked once like the forest
  const r = makeRng(12), G = new Uint32Array(TW * TH), grass = ['#5C7038', '#71853F', '#879A48', '#9FAC54', '#BDB763'].map(hex32), dirt = ['#9A6E3E', '#BC8C50', '#D2A766', '#E6C486'].map(hex32), rice = ['#8A6A22', '#C08E2A', '#E3B23C', '#FFDC6A'].map(hex32);
  const B = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < TW && y < TH) G[y * TW + x] = c; };
  const FIELDS = [[14, 26, 66, 34], [14, 66, 56, 40], [420, 82, 54, 32], [424, 178, 50, 40], [30, 186, 58, 40]];
  const inField = (x, y) => FIELDS.find(([a, b, w, h]) => x >= a + Math.sin(y * 0.2) * 2 && x < a + w + Math.sin(y * 0.17) * 2 && y >= b + Math.sin(x * 0.13) * 2 && y < b + h + Math.sin(x * 0.1) * 2);
  const big = gdNoise(21, 52), mid = gdNoise(22, 19), edge = gdNoise(23, 7), worn = gdNoise(24, 13), segs = TPATH.flatMap(p => p.slice(1).map((q, i) => [p[i][0], p[i][1], q[0] - p[i][0], q[1] - p[i][1]]));
  const near = (x, y) => { let m = 1e9; for (const s of segs) { const t = clamp(((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[2] * s[2] + s[3] * s[3]), 0, 1), a = x - s[0] - t * s[2], b = y - s[1] - t * s[3], q = a * a + b * b; if (q < m) m = q; } return Math.sqrt(m); }; // tpd without the garbage
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const b = B(x, y), ry = riverY(x), q = courtR(x, y), d = near(x, y) + Math.sin(x * 0.31) * 0.8 + Math.sin(y * 0.43 + x * 0.11) * 0.8, f = inField(x, y), ge = edge(x, y);
    if (y > ry) { const k = y - ry, w = Math.sin(Math.hypot((x + 30) % 60 - 30, (y - 262) * 2.4) * 0.55); G[y * TW + x] = k < 2 ? C(6) : k < 4 ? C(19) : C(w > 0.86 ? 19 : k + b * 6 < 12 ? 18 : 17); continue; }
    if (y > ry - 5) { G[y * TW + x] = dirt[y > ry - 2 ? 1 : 2 + (b > 0.5)]; continue; }
    if (q < 1) { // the court: a bronze drum laid flat, sun in the middle
      const a = Math.atan2((y - 148) * 1.94, x - 236), ring = (lo, hi) => q > lo && q < hi, star = q < 0.12 + 0.17 * Math.abs(Math.cos(a * 7)) ** 3; let c = dirt[2 + (b + Math.sin(x * 0.09) * 0.3 > 0.55)];
      if (star) c = C(15); else if (q < 0.31) c = C(b > 0.5 ? 10 : 9); else if (ring(0.31, 0.34) || ring(0.58, 0.605) || ring(0.96, 1)) c = C(13); else if (ring(0.43, 0.52)) c = Math.floor((a + Math.PI) / TAU * 40) & 1 ? C(26) : dirt[2]; else if (ring(0.72, 0.8)) c = (Math.floor((a + Math.PI) / TAU * 28 + q * 14) & 1) ? dirt[1] : dirt[3]; else if (ring(0.9, 0.94)) c = dirt[0];
      G[y * TW + x] = c; continue; }
    const wd = d + (ge - 0.5) * 3; if (wd < 6.8) { const n = worn(x * 0.6 + y * 0.3, y); G[y * TW + x] = dirt[wd > 5.6 ? 0 : wd > 4.4 ? 1 : n > 0.64 ? 3 : n < 0.27 ? 1 : 2]; continue; }
    if (f) { const [a, by, w, h] = f, u = x - a, v = y - by, bund = v % 13 < 1.6 || u % 28 < 1.6 || u < 2 || v < 2; const vv = Math.floor(v), ear = gdHash(x >> 1, (y + (x >> 1 & 1)) >> 2, 5), ripe = big(x * 2, y * 3); G[y * TW + x] = bund ? grass[v % 13 < 0.8 || v < 1 ? 2 : 0] : rice[(vv + (x >> 1 & 1)) % 4 === 3 ? (ear < 0.45 ? 0 : 1) : (vv + (x >> 1 & 1)) % 4 === 0 && ear > 0.62 - ripe * 0.3 ? 3 : ripe < 0.35 ? 1 : 2]; continue; }
    const wx = x * 0.8 + y * 0.9, wy = y * 1.2 - x * 0.45, v = 0.5 + big(wx, wy) * 2.4 + mid(wx, wy) * 1.2 - (wd < 9 || q < 1.05 ? 0.8 : 0) - 1.5 * clamp((78 - Math.hypot(x - 352, (y - 40) * 1.3)) / 34, 0, 1), vf = v - Math.floor(v); G[y * TW + x] = grass[clamp(Math.floor(v) + (vf > 0.8 && (vf - 0.8) * 5 > b ? 1 : 0), 0, 4)]; }
  const open = (x, y) => tpd(x, y) > 9 && courtR(x, y) > 1.06 && !inField(x, y) && y < riverY(x) - 7;
  for (let i = 0; i < 80; i++) { const x = r() * TW, y = r() * TH, n = 2 + r() * 3; for (let k = 0; k < n; k++) { const a = x + (r() - 0.5) * 18, b = y + (r() - 0.5) * 9; if (a < 2 || b < 6 || a > TW - 3 || !open(a, b)) continue; const t = Math.max(0, grass.indexOf(G[Math.round(b) * TW + Math.round(a)])); gdTuftAt(set, r, a, b, grass[Math.max(0, t - 1)], grass[Math.min(4, t + 1)]); } }
  for (let i = 0; i < 22; i++) { const x = 4 + r() * (TW - 8), y = 6 + r() * (TH - 12), k = r(); if (open(x, y) && open(x, y + 6) && !TOWN_OBST.some(o => Math.abs(o.x / 4 - x) < o.r / 4 + 5 && o.y / 4 - y > -8 && o.y / 4 - y < 44)) gdFlowers(set, r, x, y, k < 0.5 ? C(7) : k < 0.8 ? C(15) : hex32('#E0907A'), C(14), grass[0], grass[3]); }
  for (const p of TPATH) for (let i = 0; i + 1 < p.length; i++) { const [ax, ay] = p[i], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = Math.hypot(dx, dy); for (let s = 2; s < L; s += 5 + r() * 8) { const z = r() < 0.5 ? -1 : 1, q = 6.6 + r(), x = ax + dx * s / L - dy / L * z * q, y = ay + dy * s / L + dx / L * z * q; if (tpd(x, y) < 6 || courtR(x, y) < 1.05) continue; if (r() < 0.3) gdPebble(set, r, x, y); else gdTuftAt(set, r, x, y + 1, grass[0], grass[3]); } }
  // the landing: planks over the water
  for (let y = 236; y < 264; y++) for (let x = 292; x < 308; x++) set(x, y, C(x === 292 || x === 307 ? 24 : y % 4 === 0 ? 24 : (y >> 2) & 1 ? 26 : 27)); for (const [a, b] of [[291, 244], [308, 244], [291, 262], [308, 262]]) for (let k = -5; k < 3; k++) { set(a, b + k, C(27)); set(a + 1, b + k, C(24)); }
  const items = [], add = (p, x, y, a = 0, b = 3) => { if (a) for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) if (i * i / a / a + j * j / b / b < 1) { const X = Math.round(x + i), Y = Math.round(y + j), k = Y * TW + X; if (X >= 0 && X < TW && Y >= 0 && Y < TH && G[k]) G[k] = (G[k] >>> 1 & 0x7f7f7f | 0xff000000) + 0x141414 >>> 0; } items.push({ p, x, y }); };
  add(hallPic(), 236, 104, 62, 5); add(bannerPic(), 164, 118, 4, 2); add(bannerPic(), 300, 118, 4, 2); add(bannerPic(), 178, 108, 4, 2); add(bannerPic(), 286, 108, 4, 2); add(drumPic(), 192, 128, 11); add(drumPic(), 280, 128, 11);
  for (let y = 16; y < 240; y += 6) for (const x of [5, 10]) if (y < 126 || y > 174) add(stakePic(19), x, y + (x > 5 ? 3 : 0)); add(gatePic(), 24, 126, 16, 4); for (const [a, b] of [[16, 176], [22, 177], [28, 178], [34, 179]]) add(stakePic(17), a, b); add(bannerPic(), 40, 180, 4, 2);
  add(homePic(5, true), 128, 206, 17, 4); add(homePic(7), 112, 80, 17, 4); add(homePic(8), 152, 64, 17, 4); add(homePic(9), 182, 232, 17, 4); add(homePic(11), 240, 230, 17, 4); add(homePic(14), 356, 206, 17, 4);
  add(storePic(), 384, 142, 13); add(storePic(), 414, 138, 13); add(storePic(), 446, 144, 13); add(storePic(), 430, 166, 13); for (let i = 0; i < 6; i++) add(jarPic(), 372 + i * 9, 170 + (i & 1) * 3, 4, 2);
  add(tentPic(), 326, 44, 18, 4); add(tentPic(), 378, 42, 18, 4); add(tentPic(), 398, 60, 18, 4); add(firePic(), 352, 50, 9, 3); add(bannerPic(true), 340, 32, 4, 2); add(bannerPic(true), 412, 44, 4, 2);
  for (const [a, b] of [[302, 58], [310, 62], [318, 66], [326, 69], [372, 74], [381, 75], [390, 76], [399, 76], [408, 74], [417, 70]]) add(stakePic(13, true), a, b);
  for (const [a, b] of [[290, 24], [310, 14], [334, 12], [362, 14], [392, 14], [420, 20], [440, 34], [448, 58], [434, 72], [296, 44], [272, 20]]) add(treePic(a + b), a, b + 8, 10);
  for (const [a, b] of [[64, 124], [58, 178], [148, 116], [324, 182], [336, 128], [462, 156], [212, 238], [268, 226], [340, 232], [396, 232], [186, 60], [96, 36], [214, 28], [460, 236]]) add(palmPic(a + b), a, b, 6);
  add(boatPic(), 336, 262, 0); add(boatPic(), 252, 264, 0); add(jarPic(), 152, 214, 4, 2); add(jarPic(), 160, 212, 4, 2);
  mapLayer = G; props = items.map(o => ({ ...o, x: Math.round(o.x), y: Math.round(o.y) })).sort((a, b) => a.y - b.y); fog = new Uint8Array(TW * TH);
}
/** The Ký chủ and whoever he is after keep half their daylight colours, or the night swallows them. */
function nightPieces(cx, cy, hx, hy) {
  const night = S32.slice(), list = []; stepFoes(cx, cy, list); list.push({ y: hy, f: () => { footRing(hx, hy, C(15), C(13)); stamp(MINI.host[0], hx, hy, { flip: walk.flip }); } }); list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  for (let i = 0; i < S32.length; i++) if (S32[i] !== night[i]) S32[i] = (0xFF000000 | ((S32[i] & 0xFEFEFE) >>> 1) + ((night[i] & 0xFEFEFE) >>> 1)) >>> 0;
}
function stepFoes(cx, cy, items) { // whoever stands in the way of the order in hand
  const s = stepNow(); if (!s || s.region !== state.region || s.night && !isNight()) return;
  for (const [k, X, Y] of s.foes) { const x = X - cx, y = Y - cy, calm = k === 'duc' || k === 'mo'; if (x > -24 && x < LW + 24 && y > -4 && y < LH + 30) items.push({ y, f: () => { if (!calm) footRing(x, y, C(11), C(9)); stamp(MINI[k], x, y - (calm ? 0 : Math.floor(state.t * 2.4 + X) & 1), {}); } }); }
}
function townFolk(cx, cy, items) { // who stands where; the king and his court do not wander
  const t = state.t; stepFoes(cx, cy, items); for (const f of FOLK) { if (f.k === 'mo' && state.mq >= 3 || f.k === 'duc' && (state.mq === 3 && (state.mp || isNight()) || state.mq === 4)) continue; /* gone to the river */ const x = f.x - cx, y = f.y - cy; if (x > -20 && x < LW + 20 && y > -4 && y < LH + 24) items.push({ y, f: () => stamp(MINI[f.k], x, y, { flip: !!f.flip }) }); }
  const s = state.su, x = Math.round(s.x / 4) - cx, y = Math.round(s.y / 4) - cy; items.push({ y, f: () => { if (state.court === 0) footRing(x, y, C(15), C(13)); stamp(MINI.su, x, y - (s.path.length ? Math.floor(t * 7) & 1 : 0), { flip: s.flip }); } });
}
const TOWN_OBST = [...[[128, 200, 15], [112, 74, 15], [152, 58, 15], [182, 226, 15], [240, 224, 15], [356, 200, 15], [384, 138, 12], [414, 134, 12], [446, 140, 12], [430, 162, 12], [192, 125, 9], [280, 125, 9], [24, 122, 16], [236, 119, 5], [208, 126, 5], [264, 126, 5], [48, 133, 4], [50, 167, 4]].map(([x, y, r]) => ({ x: x * 4, y: y * 4, r: r * 4 })),
  ...[[64, 124], [58, 178], [148, 116], [324, 182], [336, 128], [462, 156], [212, 238], [268, 226], [340, 232], [396, 232], [186, 60], [96, 36], [460, 236]].map(([x, y]) => ({ x: x * 4, y: y * 4, r: 10 }))];
const CAMP_OBST = [[326, 40, 14], [378, 38, 14], [398, 56, 14], [352, 48, 5]].map(o => o.map(v => v * 4)); // tents and the fire, met once the camp is open
function townWall(x, y, pr) { // the king's hall, the stakes at the gate, the jars, and the river except the landing
  const X = x / 4, Y = y / 4, p = pr / 4, box = (a, b, c, d) => X > a - p && X < c + p && Y > b - p && Y < d + p;
  if (state.mq < 2 ? Math.hypot(X - 358, Y - 44) < 56 + p : CAMP_OBST.some(o => Math.hypot(x - o[0], y - o[1]) < o[2] + pr)) return true;
  return box(174, 40, 298, 105) || box(0, 0, 13, 126) || box(0, 160, 13, 240) || box(12, 166, 42, 181) || box(366, 162, 422, 174) || Y > riverY(X) - 3 - p && !(X > 292 + p && X < 308 - p && Y < 260);
}
// ==== CH1 KET: Phong Châu after dark ====
// Every light of the town: [x, y, reach, strength, what it is]. win: a lit window; torch, fire: live flames that breathe.
const KET_LAMPS = [
  [210, 78, 20, 120, 'win'], [262, 78, 20, 120, 'win'], [236, 78, 34, 190, 'win'], [203, 110, 30, 165, 'torch'], [269, 110, 30, 165, 'torch'], // the king's hall
  [171, 137, 38, 175, 'torch'], [301, 137, 38, 175, 'torch'], [192, 176, 32, 150, 'torch'], [280, 176, 32, 150, 'torch'], // the court
  [37, 136, 36, 175, 'torch'], [40, 158, 36, 165, 'torch'], [289, 240, 30, 165, 'torch'], [372, 150, 26, 140, 'torch'], // the gate, the landing, the granaries
  [352, 46, 62, 235, 'fire'], // the camp
  [128, 191, 24, 150, 'win'], [138, 190, 14, 90, 'win'], [106, 64, 20, 125, 'win'], [146, 56, 22, 125, 'win'], [157, 55, 12, 70, 'win'], [182, 216, 22, 135, 'win'], [234, 223, 22, 130, 'win'], [245, 222, 14, 80, 'win'], [353, 190, 22, 135, 'win'],
];
// dark openings of the houses that glow after dark: [x0, y0, x1, y1]
const KET_PANES = [[106, 60, 112, 68], [119, 61, 123, 64], [143, 52, 149, 61], [155, 54, 159, 57], [179, 212, 185, 221], [231, 218, 237, 227], [243, 220, 247, 223], [350, 186, 356, 194], [363, 187, 367, 190]];
let ketLight = null; // built the first night: how bright each town pixel is, steady lamps and live flames apart, and one colour table per step of light
function ketLightUp() {
  const still = new Uint8Array(TW * TH), live = new Uint8Array(TW * TH), STEPS = 12, R = new Uint32Array(STEPS * 256), G = new Uint32Array(STEPS * 256), B = new Uint32Array(STEPS * 256);
  for (const [lx, ly, reach, power, kind] of KET_LAMPS) { const map = kind === 'win' ? still : live, by = kind === 'win' ? 4 : 0; for (let y = Math.max(0, ly - reach); y < Math.min(TH, ly + reach); y++) for (let x = Math.max(0, lx - reach); x < Math.min(TW, lx + reach); x++) { const d = Math.hypot(x - lx, (y - ly - by) * 1.35) / reach; if (d < 1) { const i = y * TW + x; map[i] = Math.min(255, map[i] + power * (1 - d) ** 1.25); } } }
  // night keeps a little of each colour and leans to indigo; every step of lamplight gives the warm colours back
  const night = [[0.29, 0.07, 0.02, 5], [0.10, 0.33, 0.06, 8], [0.09, 0.18, 0.44, 32]], lamp = [[0.86, 0.10, 0, 14], [0.10, 0.70, 0, 2], [0.04, 0.06, 0.44, 2]];
  for (let s = 0; s < STEPS; s++) { const k = s / (STEPS - 1), m = night.map((q, j) => q.map((v, i) => v + (lamp[j][i] - v) * k)); // rows: red, green, blue out; columns: red, green, blue in, and a constant
    for (let v = 0; v < 256; v++) { const col = c => (Math.floor(v * m[0][c]) | Math.floor(v * m[1][c]) << 8 | Math.floor(v * m[2][c]) << 16) >>> 0; R[s << 8 | v] = col(0); G[s << 8 | v] = col(1); B[s << 8 | v] = (col(2) + (Math.floor(m[0][3]) | Math.floor(m[1][3]) << 8 | Math.floor(m[2][3]) << 16)) >>> 0; } }
  return { still, live, R, G, B, STEPS };
}
const KET_FLAME = [['..1..', '..2..', '.121.', '.232.', '12321', '12332', '.232.'], ['.1...', '..1..', '.121.', '12321', '12332', '12332', '.232.'], ['...1.', '.12..', '.221.', '12321', '23321', '13321', '.232.']];
/** Night over Phong Châu: drawn over the town and its people, under the clouds. cx, cy: the camera in town art pixels. */
function townNight(cx, cy) {
  const L = ketLight || (ketLight = ketLightUp()), { still, live, R, G, B } = L, t = state.t, breathe = 236 + Math.round(Math.sin(t * 7.3) * 10 + Math.sin(t * 11.9 + 1) * 10), pane = C(1), top = L.STEPS - 1;
  for (const [a, b, c, d] of KET_PANES) for (let y = Math.max(0, b - cy); y <= Math.min(LH - 1, d - cy); y++) for (let x = Math.max(0, a - cx); x <= Math.min(LW - 1, c - cx); x++) if (S32[y * LW + x] === pane) S32[y * LW + x] = C(d - cy - y < 3 ? 15 : 14);
  for (let y = 0, i = 0; y < LH; y++) { let k = (y + cy) * TW + cx; const row = (y + cy & 3) * 4;
    for (let x = 0; x < LW; x++, i++, k++) { const light = still[k] + (live[k] * breathe >> 8), v = S32[i]; let s = 0; if (light) { s = (light + (BAYER[row + (x + cx & 3)] * 14 | 0)) / 19 | 0; if (s > top) s = top; } s <<= 8; S32[i] = (0xff000000 + R[s | v & 255] + G[s | v >>> 8 & 255] + B[s | v >>> 16 & 255]) >>> 0; } }
  // the moon in the river: short bars that come and go under where it hangs, strays along the stream, and the landing's torch
  const glint = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= LW || y >= LH) return; const v = mapLayer[(y + cy) * TW + x + cx]; if ((v === C(17) || v === C(18) || v === C(19)) && S32[y * LW + x] === (0xff000000 + R[v & 255] + G[v >>> 8 & 255] + B[v >>> 16 & 255]) >>> 0 || c === C(13)) S32[y * LW + x] = c; }; // on open water only, never across a boat
  for (let n = 0; n < 70; n++) { const wide = n < 34, warm = n > 63, wx = warm ? 283 + n % 3 : wide ? 214 + (gdHash(n, 1, 61) - 0.5) * 46 : gdHash(n, 1, 61) * TW, wy = riverY(wx) + 5 + (warm ? (n - 64) * 2 : wide ? n * 0.5 : gdHash(n, 2, 61) * 17), p = Math.sin(t * (1.1 + gdHash(n, 3, 61)) + n * 2.4); if (p < (warm ? -0.6 : -0.15)) continue;
    const len = Math.round((wide ? 2 + gdHash(n, 4, 61) * 5 : 2) * (0.5 + p * 0.6)) + 1; for (let q = -len; q <= len; q++) glint(wx - cx + q, wy - cy, C(warm ? 13 : wide && Math.abs(q) < len - 1 ? (p > 0.5 ? 7 : 5) : 19)); }
  const hx = Math.round(state.px / 4) - cx, hy = Math.round(state.py / 4) - cy, ink = C(0);
  KET_LAMPS.forEach(([lx, ly, , , kind], n) => { if (kind === 'win') return; const x = lx - cx, y = ly - cy; if (x < -12 || x > LW + 12 || y < -10 || y > LH + 30) return; const behind = hy > y && Math.abs(hx - x) < 10, put = (a, b, c) => { if (!(behind && Math.abs(a - hx) < 6 && b > hy - 19 && b <= hy)) dot(a, b, c); }; // whoever stands in front stays in front
    if (kind === 'torch') { for (let k = 0; k <= 13; k++) { put(x - 1, y - k, C(k > 10 ? 13 : 26)); put(x, y - k, C(k > 10 ? 12 : 24)); put(x - 2, y - k, ink); put(x + 1, y - k, ink); } for (let q = -2; q <= 2; q++) { put(x + q - 0.5, y - 13, C(q < 0 ? 14 : 13)); } }
    const f = KET_FLAME[Math.floor(t * 8 + n * 1.7) % 3], big = kind === 'fire' ? 2 : 1; f.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') for (let v = 0; v < big; v++) for (let u = 0; u < big; u++) put(x + (i - 2) * big + u - (big > 1 ? 0 : 1), y + (big > 1 ? 1 - (7 - j) * 2 + v : j - 20), C([0, 10, 11, 15][+c])); }));
    for (let e = 0; e < big * 2; e++) { const u = (t * 0.55 + e * 0.41 + n * 0.23) % 1; if (u < 0.75) put(x + Math.sin(u * 7 + e * 2 + n) * 3 * big, y - (big > 1 ? 14 : 20) - u * 15 * big, C(u < 0.4 ? 14 : 10)); } });
}
// everything below is in art pixels unless it says map units
const hoCurve = pts => x => { let i = 0; while (i < pts.length - 2 && x > pts[i + 1][0]) i++; const [a, b] = pts[i], [c, d] = pts[i + 1], t = clamp((x - a) / (c - a), 0, 1); return b + (d - b) * t * t * (3 - 2 * t); };
const hoShore = hoCurve([[0, 175], [18, 177], [42, 190], [74, 193], [104, 187], [134, 178], [160, 175], [186, 167], [214, 151], [246, 139], [278, 134], [312, 131], [346, 124], [378, 120], [400, 121]]); // below this, the lake
const hoWood = hoCurve([[0, 128], [26, 120], [60, 113], [96, 121], [126, 126], [160, 125], [180, 120], [190, 102], [242, 102], [254, 86], [288, 80], [318, 82], [350, 82], [372, 82], [384, 92], [400, 98]]); // above this, hill, trees and the hut
const HO_PIER = [16, 34, 203], HO_WAY = [[46, 181], [70, 178], [100, 169], [130, 156], [160, 150], [186, 139], [203, 121], [216, 110], [244, 109], [276, 106], [308, 101], [332, 97], [350, 86]];
const HO_STONES = [[321, 92], [382, 99]], HO_TREES = [[86, 137, 0], [276, 94, 1], [52, 141, 2], [292, 122, 3]];
const HO_FIRES = [[321, 62, 7], [382, 69, 7], [337, 79, 5], [365, 80, 5]], HO_HEARTH = [239, 107];
const HO_OBST = [...HO_STONES.map(([x, y]) => ({ x: x * 4, y: y * 4 - 4, r: 18 })), ...HO_TREES.map(([x, y]) => ({ x: x * 4, y: y * 4 - 4, r: 18 })), { x: 239 * 4, y: 104 * 4, r: 16 }];
/** True where the ground of Hồ Tây stops a walker: x, y, pr in map units. */
function hoWall(x, y, pr) { const X = x / 4, Y = y / 4, p = pr / 4; if (X > HO_PIER[0] + p && X < HO_PIER[1] - p && Y > 160) return Y > HO_PIER[2] - p; return Y < hoWood(X) + p || Y > hoShore(X) - 2 - p; }
const HO_GREEN = ['#2A4445', '#35564F', '#42685B', '#547A68', '#7B9A80'].map(hex32), HO_SAND = ['#5F6459', '#837F6B', '#A39D83', '#BDB799', '#D5D0B4'].map(hex32), HO_WATER = ['#3A585E', '#4B6D70', '#618583', '#7F9F98', '#A2B9AE', '#C5D2C4'].map(hex32), HO_PINE = ['#142A30', '#1E3D3F', '#2D554F', '#4A7463', '#7A9A7C'].map(hex32), HO_BANYAN = ['#182E30', '#264645', '#3C6158', '#5F806D', '#8FA78A'].map(hex32);
const HO_BARK = ['#231F24', '#3D3735', '#655A4C'].map(hex32);
const hoPine = (seed, h) => { const r = makeRng(seed); return gdCrop(paint(46, h + 14, 23, h + 8, hex32('#0E1E25'), set => { // a hill pine: bare leaning trunk, needles in ragged shelves
  const lean = (r() - 0.5) * 7, at = k => lean * (k / h) ** 1.6; for (let k = -1; k < h - 4; k++) for (let i = -1; i <= (k < h * 0.4 ? 1 : 0); i++) set(at(k) + i, -k, HO_BARK[i < 0 ? 2 : k % 5 ? 1 : 0]);
  const n = 4 + (h > 42 ? 1 : 0); for (let q = 0; q < n; q++) { const u = q / (n - 1), y = -h * (0.4 + u * 0.55), w = (13.5 - u * 10) * (0.85 + r() * 0.3), cx = at(-y) + (q & 1 ? 1 : -1) * (3 - u * 2.5); for (let i = -Math.round(w); i <= w; i++) { const e = i / w, top = y - (5 + u * 2) * Math.sqrt(1 - e * e) * (0.8 + 0.3 * gdHash(i + 40 >> 1, q, seed)), bot = y + 1 + gdHash(i + 40, q, seed + 1) * 5 * (1 - e * e) + Math.abs(e) * 1.5;
    for (let j = Math.round(top); j <= bot; j++) { const v = (bot - j) / (bot - top) * 2.6 - e * 0.7 + u * 0.5 - 0.35 + (gdHash(i + 40 >> 1, j >> 1, seed) - 0.5) * 0.9; set(cx + i, j, HO_PINE[clamp(Math.round(v), 0, 4)]); } } }
})); };
const hoBanyan = (seed, R = 15) => { const r = makeRng(seed); return gdCrop(paint(84, 80, 42, 70, hex32('#0E1E25'), set => { // a banyan: a wide low crown and a curtain of roots
  for (const [a, w] of [[0, 4], [-7, 1], [6, 1], [10, 1], [-11, 1]]) for (let y = -26; y <= 1; y++) { const q = w + (w > 1 && y > -4 ? (y + 4) * 0.7 : 0), o = a + Math.sin(y * 0.25 + a) * 1.2 + (a ? a * -0.01 * y : 0); for (let i = -q; i <= q; i++) set(o + i, y, HO_BARK[i < -q * 0.3 ? 2 : i < q * 0.4 ? 1 : 0]); }
  const leaf = []; for (const [a, b, q, d] of [[-R, -23, 0.72, 0.1], [R, -22, 0.7, -0.45], [-R * 0.45, -34, 0.78, 0.35], [R * 0.6, -33, 0.72, -0.15], [0, -25, 0.95, -0.1]]) for (let i = 0; i < 26; i++) { const t = i * 2.4 + r() * 0.3, k = Math.sqrt(i / 26) * R * q; leaf.push([a + Math.cos(t) * k, b + Math.sin(t) * k * 0.72, -(Math.cos(t) * 0.6 + Math.sin(t)) * k / (R * q) + d]); }
  leaf.sort((a, b) => a[2] - b[2]).forEach(([x, y, v]) => { const t = v > 0.95 ? 4 : v > 0.55 ? 3 : v > -0.1 ? 2 : v > -0.75 ? 1 : 0; for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if (i * i / 9 + j * j / 5 <= 1) set(x + i, y + j, HO_BANYAN[j > 0 && t ? t - 1 : t]); });
  for (let i = 0; i < 9; i++) { const x = -R * 1.4 + i * R * 0.35, l = 5 + r() * 9; for (let k = 0; k < l; k++) set(x + Math.sin(k * 0.3 + i) * 0.7, -17 + k, HO_BARK[k > l - 3 ? 2 : 0]); }
})); };
const hoHut = () => paint(104, 84, 46, 76, C(0), set => { const box = gdBox(set); // the fisherman's hut: silvered thatch, nets on the rail, the only honest fire on this shore
  box(-18, -12, 18, -1, (x, y) => (y < -6 ? C(0) : C(1))); for (const x of [-20, -8, 4, 17]) box(x, -14, x + 2, 1, (a, y) => C(y > -1 ? 4 : a === x ? 27 : a === x + 1 ? 26 : 24));
  for (let y = -8; y <= 0; y++) { const w = 3 + Math.sin((y + 9) / 9 * 2.7) * 2; for (let x = -w; x <= w; x++) set(-13 + x, y, C(y === -8 || y === -4 ? 13 : Math.round(x) + y & 1 ? 25 : 27)); } // fish trap
  for (let y = -9; y <= 1; y++) for (let x = -7; x <= 7; x++) if ((x / 7.4) ** 2 + ((y + 4) / 5.4) ** 2 <= 1) set(11 + x, y, C((x / 7.4) ** 2 + ((y + 4) / 5.4) ** 2 > 0.7 ? 27 : (x + y) & 1 ? 25 : 26)); // a coracle leaning on the post
  box(-24, -17, 24, -14, (x, y) => C(y === -17 ? 27 : y === -14 ? 24 : (x + 60) % 9 === 0 ? 24 : 26)); box(-19, -31, 19, -18, (x, y) => C((x + 60) % 10 === 0 ? 24 : ((x + 60 >> 1) + (y + 60 >> 1)) & 1 ? 26 : x > 8 ? 24 : 25)); box(-19, -31, 19, -30, C(24));
  box(-6, -30, 3, -18, (x, y) => C(x === -6 || x === 3 || y === -30 ? 27 : y > -21 ? 15 : y > -25 ? 14 : 11)); box(8, -28, 14, -23, (x, y) => C(x === 8 || x === 14 || y === -28 || y === -23 ? 27 : x === 11 ? 24 : 15));
  for (const [x, n] of [[-17, 6], [-14, 4], [-11, 5]]) { for (let k = 0; k < n; k++) { set(x, -29 + k, C(k < 1 ? 6 : 5)); set(x + 1, -29 + k, C(4)); } set(x, -29 + n, C(5)); }
  gdThatch(set, 32, -29, 21, 11, { over: 0.78, seed: 8, pal: [24, 25, 26, 4, 5] }); for (const [a, w] of [[-20, 4], [6, 5], [15, 3]]) for (let i = 0; i < w; i++) { const y = -43 - (a < 0 ? 2 : 0) + (i >> 1); set(a + i, y, HO_GREEN[3]); set(a + i, y + 1, HO_GREEN[1]); } // moss
  for (let s = 0; s <= 16; s++) { const x = -5 + s * 0.3; set(x, -15 + s, C(27)); set(x + 1, -15 + s, C(25)); set(x + 7, -15 + s, C(26)); set(x + 8, -15 + s, C(24)); if (s % 3 === 1) for (let k = 2; k < 7; k++) { set(x + k, -15 + s, C(27)); set(x + k, -14 + s, C(24)); } } // ladder
  for (const x of [32, 53]) box(x, -27, x + 1, 0, a => C(a === x ? 27 : 24)); box(30, -27, 56, -26, (x, y) => C(y < -26 ? 27 : 24)); for (let x = 32; x <= 54; x++) { const b = -8 + Math.sin(x * 0.42) * 3 - (x > 46 ? 5 : 0); for (let y = -25; y < b; y++) if ((x + y & 3) === 0 || (x - y & 3) === 0) set(x, y, C(y < -19 ? 6 : x & 4 ? 5 : 4)); if (x % 4 === 0) { set(x, b, C(3)); set(x, b + 1, C(3)); } } // nets hung to dry
});
const hoStone = flip => paint(30, 44, 15, 36, hex32('#121C22'), set => { // a marker: a leaning slab with the spiral that says turn back
  const l = flip ? -1 : 1; hoRockForm(set, [[-8, 1], [-9, -12], [-7 + l * 2, -25], [-1 + l * 2, -30], [6 + l * 2, -27], [8, -13], [9, 1]], HO_ROCK, flip ? 5 : 3, { R: 5, size: 14 }); const k = hex32('#17232B'), w = HO_ROCK[4]; hoSpiral((x, y) => set(x + 1, y + 1, w), l, -18, 6, 0, 2.1); hoSpiral((x, y) => set(x, y, k), l, -18, 6, 0, 2.1);
  for (let x = -6; x <= 6; x++) if (x % 4) { set(x, -7, k); set(x, -4, k); } for (let x = -12; x <= 12; x++) { const h = 2 + gdHash(x >> 1, 7, flip ? 3 : 1) * 4; for (let j = 0; j < h; j++) set(x, 2 - j, HO_GREEN[j > h - 2 ? 4 : 2]); } });
const hoDugout = () => paint(64, 34, 32, 26, C(0), set => { for (let x = -26; x <= 26; x++) { const e = Math.abs(x) / 26, t = -5 - 9 * e ** 3.2, b = 1 - 6 * e ** 2.6; for (let y = Math.round(t); y <= b; y++) set(x, y, C(y - t < 1.2 ? 27 : y - t < 3 && e < 0.8 ? 24 : y > b - 1.3 ? 24 : (x + 52) % 9 === 0 ? 13 : 25)); }
  for (const x of [-9, 5]) for (let i = 0; i < 5; i++) { set(x + i, -5, C(26)); set(x + i, -4, C(24)); } for (let i = 0; i < 26; i++) { set(-12 + i, -7 - i * 0.28, C(27)); set(-12 + i, -6 - i * 0.28, C(24)); } for (const [a, b] of [[27, -15], [28, -16], [29, -16], [30, -15], [27, -16], [28, -17]]) { set(a, b, C(14)); set(-a, b, C(14)); } }); // Lạc beaks at both ends
const hoHeron = () => paint(17, 20, 8, 16, hex32('#2A4248'), set => gdRows(set, -6, -14, HO_HERON, { '#': hex32('#4A5F68'), w: C(6), s: hex32('#9DAFA8'), o: C(14), l: C(3) }));
const hoReedPic = seed => { const r = makeRng(seed); return gdCrop(paint(34, 34, 17, 30, 0, set => hoReeds(set, r, 0, 1, 9 + (seed & 3), 15 + (seed & 3) * 2, [HO_PINE[1], HO_PINE[2], HO_BANYAN[3], C(25)], 17))); };
let hoGlints = null;
function buildHo() { // the shore of the lake, baked once: ground, water, the wooded hills and the lair; what a walker can pass behind goes to props
  const r = makeRng(31), G = mapLayer = new Uint32Array(HTW * HTH), big = gdNoise(41, 50), mid = gdNoise(42, 18), edge = gdNoise(43, 7), worn = gdNoise(44, 13), B = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < HTW && y < HTH) G[y * HTW + x] = c; }, get = (x, y) => (x >= 0 && y >= 0 && x < HTW && y < HTH ? G[y * HTW + x] : 0);
  const way = []; for (let i = 0; i + 1 < HO_WAY.length; i++) { const a = HO_WAY[Math.max(0, i - 1)], b = HO_WAY[i], c = HO_WAY[i + 1], d = HO_WAY[Math.min(HO_WAY.length - 1, i + 2)]; for (let k = 0; k < 4; k++) { const t = k / 4, f = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); way.push([f(0), f(1)]); } } way.push(HO_WAY[HO_WAY.length - 1]);
  const near = (x, y) => { let m = 1e9; for (let i = 0; i + 1 < way.length; i++) { const ax = way[i][0], ay = way[i][1], dx = way[i + 1][0] - ax, dy = way[i + 1][1] - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1), u = x - ax - t * dx, v = y - ay - t * dy, q = u * u + v * v; if (q < m) m = q; } return Math.sqrt(m); };
  for (let x = 0; x < HTW; x++) { const sh = hoShore(x), wo = hoWood(x); for (let y = 0; y < HTH; y++) { const b = B(x, y), e = edge(x, y), k = y - sh + (e - 0.5) * 3; let c;
    if (k > 0) { const n = big(x * 0.7, y * 2.4) * 1.9 + mid(x * 0.55, y * 3) * 1.1, v = k < 1.3 ? 5 : k < 3 ? 3 : 0.4 + Math.min(2.2, k / 22) + n * 0.8, f = Math.floor(v); c = HO_WATER[clamp(f + (v - f > 0.75 && (v - f - 0.75) * 4 > b ? 1 : 0), 0, 5)]; }
    else { const d = y > wo - 4 ? near(x, y) + (e - 0.5) * 3.2 : 99, beach = -k - mid(x, y) * 7 - 1.5;
      if (d < 6.6 || beach < 0) { const n = worn(x * 0.6 + y * 0.3, y); c = HO_SAND[k > -2.5 ? 1 : d > 5.4 && beach > -1 ? 0 : n > 0.62 ? 4 : n < 0.27 ? 2 : 3]; }
      else { const wx = x * 0.8 + y * 0.9, wy = y * 1.2 - x * 0.45, v = 0.4 + big(wx, wy) * 2.5 + mid(wx, wy) * 1.2 - (d < 8.4 || beach < 1.5 ? 0.9 : 0) - clamp((wo + 9 - y) / 9, 0, 1) * 1.4, f = v - Math.floor(v); c = HO_GREEN[clamp(Math.floor(v) + (f > 0.8 && (f - 0.8) * 5 > b ? 1 : 0), 0, 4)]; } }
    G[y * HTW + x] = c; } }
  // the lake: rings like a drum's face where something moved below, mist standing in long bars
  for (const [cx, cy, R] of [[206, 192, 26], [338, 170, 17], [120, 214, 14]]) for (let y = -R; y <= R; y++) for (let x = -R * 2; x <= R * 2; x++) { const q = Math.hypot(x / 2, y * 1.25), a = Math.atan2(y * 2.5, x), X = cx + x, Y = cy + y; if (q > R - 0.7 || Math.abs(x) > R * 1.9 || X >= HTW || Y >= HTH || Y < hoShore(X) + 5) continue; const ring = q % (R / 4), on = q < R * 0.2 ? Math.abs(Math.cos(a * 4)) > 0.7 : ring < 1.1; if (on && arnNoise(X / 9, Y / 3, 4) > 0.34) set(X, Y, HO_WATER[x + y * 2 < 0 ? 5 : 4]); else if (ring < 2.2 && q > R * 0.3) set(X, Y, HO_WATER[1]); }
  for (const [x, y, a, b] of [[250, 172, 82, 7], [360, 152, 66, 6], [160, 226, 110, 8], [330, 210, 90, 9], [92, 204, 40, 4]]) hoHaze((X, Y) => (Y > hoShore(X) + 6 ? get(X, Y) : 0), set, x, y, a, b, hex32('#CBD6CB'), 0.17);
  const lotus = (cx, cy, n, sp) => { const l = []; for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt(i / n) * sp; l.push([cx + Math.cos(a) * q * 1.9 + r() * 3, cy + Math.sin(a) * q * 0.8 + r() * 2, r()]); } l.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => { if (y < hoShore(x) + 4) return; const R = 4 + k * 2; for (let j = -2; j <= 3; j++) for (let i = -Math.round(R); i <= R; i++) if ((i / R) ** 2 + ((j < 3 ? j : 2) / 2.3) ** 2 <= 1 && !(j < 0 && Math.abs(i - 1) < 1 - j * 0.4)) set(x + i, y + j, j > 2 ? HO_WATER[0] : HO_BANYAN[j < 0 && i < R * 0.4 ? 3 : j < 2 ? 2 : 1]);
    if (k > 0.66) gdRows(set, Math.round(x) - 3, Math.round(y) - 7, ['..pp...', 'p.PPp.p', 'pPPPPpp', '.qPPpq.', '..qqq..', '...g...', '...g...'], { p: hex32('#D9A79C'), P: C(6), q: hex32('#A9696A'), g: HO_BANYAN[2] }); }); };
  lotus(150, 200, 26, 15); lotus(268, 156, 20, 11); lotus(376, 190, 30, 17); lotus(96, 222, 14, 9); lotus(262, 218, 18, 11);
  // turf
  const open = (x, y) => y > hoWood(x) + 4 && y < hoShore(x) - 6 && near(x, y) > 9; for (let i = 0; i < 150; i++) { const x = r() * HTW, y = 84 + r() * 108; if (!open(x, y)) continue; for (let k = 0; k < 3; k++) { const a = x + (r() - 0.5) * 16, b = y + (r() - 0.5) * 8; if (!open(a, b)) continue; const t = Math.max(0, HO_GREEN.indexOf(get(Math.round(a), Math.round(b)))); gdTuftAt(set, r, a, b, HO_GREEN[Math.max(0, t - 1)], HO_GREEN[Math.min(4, t + 1)]); } }
  for (let i = 0; i < 26; i++) { const x = 6 + r() * 388, y = 90 + r() * 90; if (open(x, y) && open(x, y + 5)) gdFlowers(set, r, x, y, C(6), hex32('#8FA99A'), HO_GREEN[0], HO_GREEN[3]); }
  for (let i = 0; i + 1 < way.length; i++) { const [ax, ay] = way[i], dx = way[i + 1][0] - ax, dy = way[i + 1][1] - ay, L = Math.hypot(dx, dy); if (L < 1) continue; for (const z of [-1, 1]) if (r() < 0.75) { const x = ax - dy / L * z * (6.4 + r()), y = ay + dx / L * z * (6.4 + r()); if (y < hoWood(x) + 3 || y > hoShore(x) - 6) continue; if (r() < 0.25) gdPebble(set, r, x, y); else gdTuftAt(set, r, x, y + 1, HO_GREEN[0], HO_GREEN[3]); } }
  // the hills: rows of trees from the misty back to the dark front, a breath of mist between the rows
  const pines = [0, 1, 2, 3, 4, 5].map(i => hoPine(60 + i, 34 + i * 4)), bans = [hoBanyan(71, 13), hoBanyan(74, 15), hoBanyan(78, 12)], bake = (p, x, y, m = 0) => { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const v = p.px[j * p.w + i]; if (v) set(x + i - p.ox, y + j - p.oy, m ? gdMix(v, HO_MIST, m) : v); } };
  for (let y = 0; y < 100; y++) for (let x = 0; x < HTW; x++) { const wo = hoWood(x); if (y < wo - 5) { const v = arnNoise(x / 30, 2, 8) * 20 + arnNoise(x / 9, 4, 8) * 5; G[y * HTW + x] = y < 27 - v ? hex32('#A9BAB4') : y < 31 ? hex32('#8FA5A1') : HO_PINE[y > wo - 14 ? 1 : 2]; } }
  const rows = [[24, 0.68, 13], [45, 0.48, 14], [67, 0.27, 15], [200, 0, 14]]; rows.forEach(([Y, m, gap], k) => { for (let x = -4 + k * 5; x < HTW + 8; x += gap * (0.8 + r() * 0.5)) { const wo = hoWood(clamp(x, 0, 399)) - 3, y = k === 3 ? wo - r() * 3 : Y + (r() - 0.5) * 8; if (y > wo || k < 3 && y > wo - 8 || k === 3 && (x > 186 && x < 252 || x > 262)) continue; const h = r(); bake(h < 0.68 ? pines[r() * 6 | 0] : bans[r() * 3 | 0], Math.round(x), Math.round(y), m); }
    if (k < 3) for (const [x, w] of [[-10, 90], [90, 100], [190, 90], [290, 100], [390, 90]]) hoHaze((X, Y) => (Y < hoWood(X) - 6 ? get(X, Y) : 0), set, x + k * 23, Y + 1, w, 13, HO_MIST, [0.24, 0.22, 0.17][k]); });
  // the shoulder of rock that pinches the path
  const boulder = (x, y, a, h, s) => { for (let i = -a; i <= a + 3; i++) for (let j = -1; j <= 2; j++) set(x + i, y + j, HO_GREEN[0]); hoRockForm(set, [[x - a, y + 1], [x - a * 0.95, y - h * 0.45], [x - a * 0.5, y - h * 0.9], [x + a * 0.1, y - h], [x + a * 0.65, y - h * 0.72], [x + a, y - h * 0.3], [x + a * 0.95, y + 1]], HO_ROCK, s, { R: 8, size: 8, moss: [HO_BANYAN[1], HO_BANYAN[2], HO_BANYAN[3]] }); };
  boulder(128, 124, 14, 22, 3); boulder(176, 119, 12, 24, 9); boulder(152, 124, 17, 33, 5); boulder(140, 126, 8, 11, 7); boulder(168, 125, 8, 12, 11); boulder(256, 86, 9, 13, 13); boulder(8, 128, 12, 15, 15); boulder(392, 95, 12, 18, 17);
  // the lair
  const moss = [HO_BANYAN[1], HO_BANYAN[2], HO_BANYAN[3]]; hoRockForm(set, [[330, 84], [330, 44], [350, 36], [384, 46], [400, 58], [400, 94], [386, 90], [374, 86], [369, 84]], HO_ROCK, 21, { R: 9, size: 9, dim: 1.9 }); hoHaze(get, set, 352, 34, 60, 30, HO_MIST, 0.17);
  for (let y = 58; y < 85; y++) for (let x = 330; x < 374; x++) { const w = 17.5 * Math.sqrt(Math.max(0, 1 - ((84 - y) / 27) ** 2.6)) + (gdHash(y >> 2, 3) - 0.5) * 2, d = Math.abs(x - 351) / w; if (d > 1) continue; const deep = Math.hypot((x - 351) / 17, (y - 84) / 24); set(x, y, hex32(deep > 0.86 ? '#1C2730' : deep > 0.6 ? '#121A22' : '#0A0D14')); }
  hoRockForm(set, HO_FOX, HO_ROCK, 24, { R: 13, size: 10, dim: -0.35 }); for (const [x, y, a] of [[284, 47, 6], [341, 41, 5], [292, 36, 4]]) for (let j = -2; j <= 3; j++) for (let i = -a; i <= a; i++) if (Math.abs(i) / a + Math.abs(j) / 3.5 < 1.1 - gdHash(x + i >> 1, j, 5) * 0.4 && HO_ROCK.includes(get(x + i, y + j))) set(x + i, y + j, moss[j < 0 ? 2 : j < 2 ? 1 : 0]);
  arnPoly(set, [[329, 26], [336, 35], [344, 42], [357, 46], [371, 49], [382, 52], [378, 55], [364, 54], [350, 52], [338, 45], [331, 37]], (x, y) => { hoCell(x / 9, y / 7, 5); return HO_ROCK[hoRim < 0.1 ? 2 : hoTilt > 0.6 ? 4 : 3]; }); // the bridge of the nose, where the light falls
  for (const [x, l] of [[343, 7], [349, 5], [357, 6], [363, 9], [371, 7]]) for (let k = 0; k < l; k++) { const w = (1 - k / l) * 2.2; for (let i = -w; i <= w; i++) set(x + i, 61 + k + (x > 368 ? 2 : 0), HO_ROCK[i < 0 ? 4 : 2]); } // teeth
  const k0 = hex32('#0D141B'); arnPoly(set, [[297, 11], [304, 21], [297, 25]], HO_ROCK[0]); arnPoly(set, [[318, 8], [324, 22], [315, 23]], HO_ROCK[0]); // hollow ears
  arnPoly(set, [[314, 47], [322, 40], [334, 39], [328, 46], [320, 49]], k0); for (let i = 0; i < 13; i++) set(313 + i * 1.6, 46 - i * 0.65 - Math.sin(i / 12 * 3.1) * 2.4, HO_ROCK[4]); for (const [a, b, c] of [[323, 44, 11], [324, 44, 14], [325, 43, 15], [326, 43, 14], [324, 43, 14], [325, 44, 11], [327, 42, 11]]) set(a, b, C(c)); // an eye that is only a hole, with something lit inside
  arnPoly(set, [[378, 50], [387, 54], [385, 60], [379, 58]], k0); set(380, 52, HO_ROCK[3]); set(381, 52, HO_ROCK[3]); for (let i = 0; i < 26; i++) set(345 + i, 53 + i * 0.12 + Math.sin(i * 0.5), HO_ROCK[0]); // nose; the fold of the lip
  for (const [x, y, i] of [[268, 82, 1], [280, 70, 4], [274, 84, 3], [396, 62, 3]]) bake(pines[i], x, y); for (const [x, y] of [[312, 84], [322, 85], [294, 84], [379, 88], [262, 86]]) for (let j = -4; j <= 1; j++) for (let i = -7; i <= 7; i++) if ((i / 7) ** 2 + (j / 4.5) ** 2 < 1 - gdHash(x + i >> 1, j, 2) * 0.35) set(x + i, y + j, HO_BANYAN[j < -2 ? 3 : j < 0 ? 2 : 1]);
  // the landing
  for (let y = 176; y < HO_PIER[2] + 3; y++) for (let x = HO_PIER[0]; x < HO_PIER[1]; x++) set(x, y, C(y > HO_PIER[2] ? 24 : x === HO_PIER[0] || x === HO_PIER[1] - 1 || y % 4 === 0 ? 24 : (y >> 2) * 7 % 5 === 0 ? 25 : (y >> 2) & 1 ? 26 : gdHash(x >> 2, y >> 2, 6) < 0.2 ? 26 : 27)); for (const [a, b] of [[15, 186], [33, 186], [15, 204], [33, 204]]) for (let k = -7; k < 5; k++) { set(a, b + k, C(27)); set(a + 1, b + k, C(25)); set(a + 2, b + k, C(24)); }
  props = []; const shade = hex32('#14282C'), add = (p, x, y, a = 0, b = 3, land = true) => { if (a) for (let j = -b; j <= b; j++) for (let i = -a; i <= a; i++) if ((i / a) ** 2 + (j / b) ** 2 < 1) { const X = Math.round(x + i + a * 0.15), Y = Math.round(y + j), v = get(X, Y); if (v) set(X, Y, gdMix(v, shade, (i / a) ** 2 + (j / b) ** 2 < 0.55 ? 0.45 : 0.28)); } props.push({ p, x: Math.round(x), y: Math.round(y) }); };
  const warm = (x, y, a, b, c, k) => hoHaze(get, set, x, y, a, b, c, k); warm(239, 109, 30, 11, C(14), 0.12); warm(351, 86, 30, 9, C(11), 0.13); for (const [x, y] of HO_STONES) warm(x, y + 1, 17, 6, C(11), 0.12);
  add(hoHut(), 215, 101, 30, 5); add(firePic(), HO_HEARTH[0], HO_HEARTH[1], 0); add(hoStone(false), ...HO_STONES[0], 10, 3); add(hoStone(true), ...HO_STONES[1], 10, 3); add(hoDugout(), 62, 203, 27, 3);
  HO_TREES.forEach(([x, y, k]) => add(k === 0 ? hoBanyan(83, 14) : k === 3 ? hoPine(68, 36) : hoPine(64 + k, 44), x, y, 13, 4));
  for (const [x, y] of [[4, 181], [48, 197], [84, 197], [112, 189], [128, 184], [172, 176], [190, 171], [206, 162], [232, 149], [256, 141], [300, 136], [322, 133], [356, 126], [384, 124], [398, 126]]) add(hoReedPic(x * 3 + y), x, y);
  add(hoHeron(), 178, 186); add(hoHeron(), 288, 152); add(hoHeron(), 300, 158); add(hoHeron(), 114, 206); props.sort((a, b) => a.y - b.y); fog = new Uint8Array(HTW * HTH);
  hoGlints = []; for (let i = 0; i < 90; i++) { const x = r() * HTW, y = 130 + r() * 98; if (y > hoShore(x) + 7) hoGlints.push([x | 0, y | 0, r() * 6, 2 + (r() * 4 | 0)]); }
}
const HO_WISPS = [[20, 186, 46, 5, 2.2], [150, 172, 60, 6, 1.6], [260, 148, 54, 5, 2.6], [90, 120, 44, 4, 1.4], [340, 176, 64, 7, 1.9], [230, 206, 70, 7, 2.4], [330, 104, 40, 4, 1.2]]; // x, y, half length, half height, speed
/** Mist that moves, light on the water, and the fires: cx, cy is the camera in art pixels, t in seconds. */
function hoAir(cx, cy, t) {
  for (const [x, y, p, w] of hoGlints || []) { const k = Math.sin(t * 1.3 + p); if (k < 0.55) continue; const X = x - cx, Y = y - cy; for (let i = 0; i < w; i++) dot(X + i, Y, HO_WATER[5]); }
  for (const [x, y, h] of HO_FIRES) { const k = Math.floor(t * 6 + x) % 4; hoFlame(dot, x - cx, y - cy - (Math.sin(t * 1.7 + x) > 0 ? 1 : 0), h + (k & 1), k * 0.7); }
  for (const [x0, y, a, b, v] of HO_WISPS) { const X = Math.round((x0 + t * v) % (HTW + a * 2) - a) - cx, Y = Math.round(y + Math.sin(t * 0.3 + x0)) - cy; if (X < -a || X > LW + a || Y < -b || Y > LH + b) continue;
    for (let j = -b; j <= b; j++) { const yy = Y + j; if (yy < 0 || yy >= LH) continue; const w = a * Math.sqrt(1 - (j / (b + 0.5)) ** 2) * (0.72 + 0.28 * Math.sin(j * 1.9 + x0)), o = Math.round(Math.sin(j * 1.3 + x0) * a * 0.2); for (let i = Math.max(-X - o, Math.round(-w)); i <= w; i++) { const xx = X + o + i; if (xx >= LW) break; if (1.5 - Math.abs(i) / w * 1.5 > BAYER[((yy + cy) & 3) * 4 + (xx + cx & 3)]) { const q = yy * LW + xx; S32[q] = gdMix(S32[q], HO_MIST, 0.24); } } } }
}
// ==== CH1 HO END ====
const REGION = {
  rung: { name: 'Rừng tre', w: 2560, h: 1440, sight: 1, obst: OBST, wall: null, lid: null, build: buildMap },
  chau: { name: 'Phong Châu', w: TW * 4, h: TH * 4, sight: 1.35, obst: TOWN_OBST, wall: townWall, build: buildTown,
    lid: (i, j) => state.mq >= 2 ? 1 : clamp((Math.hypot(i - 358, (j - 44) * 1.15) + Math.sin(i * 0.4) * 1.5 - 56) / 7, 0, 1) }, // cloud stays over the bandits' camp until the king sends for the drum
  ho: { name: 'Hồ Tây', w: HTW * 4, h: HTH * 4, sight: 1.1, obst: HO_OBST, wall: hoWall, lid: null, build: buildHo },
};
/** Switches the map to a region, drawing its ground the first time. */
function useRegion(id) {
  const R = REGION[id]; state.region = id; WW = R.w; WH = R.h; GW = WW / CELL; GH = WH / CELL; MW = WW / 4; MH = WH / 4; obst = R.obst; wall = R.wall;
  if (!R.layer) { R.build(); R.layer = mapLayer; R.props = props; R.fog = fog; }
  mapLayer = R.layer; props = R.props; fog = R.fog;
}
function reveal(x, y, k = 1) { // fog: how clear each pixel is, 0–255; only ever grows until a new game
  { const l = state.track[state.region] || (state.track[state.region] = []), e = l[l.length - 1]; if (!e || k !== e[2] || Math.hypot(x - e[0], y - e[1]) > 60) l.push([Math.round(x), Math.round(y), k]); } // kept in the save
  const lid = REGION[state.region].lid, R = tune.revealRadius * k * REGION[state.region].sight / 4, X = x / 4, Y = y / 4, n = Math.ceil(R) + 4;
  for (let j = Math.max(0, Math.floor(Y - n)); j < Math.min(MH, Y + n); j++) for (let i = Math.max(0, Math.floor(X - n)); i < Math.min(MW, X + n); i++) {
    const d = Math.hypot(i - X, j - Y) + Math.sin(i * 0.33) * 1.8 + Math.sin(j * 0.41 + i * 0.13) * 1.8, v = clamp((R - d) / (R * 0.13), 0, 1) * 255 * (lid ? lid(i, j) : 1); if (v > fog[j * MW + i]) fog[j * MW + i] = v; }
}
const clear01 = (x, y) => fog[clamp(Math.round(y / 4), 0, MH - 1) * MW + clamp(Math.round(x / 4), 0, MW - 1)] / 255;
const walk = { w: 0, t: -9, x: 0, flip: false, seen: new WeakMap() }; // how the pieces moved last, for the drawing only
function footRing(x, y, a, b) { for (let q = 0; q < 48; q++) { const g = q / 48 * TAU; dot(x + Math.cos(g) * 9, y + Math.sin(g) * 3, a); dot(x + Math.cos(g) * 9, y + 1 + Math.sin(g) * 3, b); } }
let cloudsDark = null;
const darkClouds = () => cloudsDark || (cloudsDark = CLOUD.map(v => { const r = v & 255, g = v >> 8 & 255, b = v >> 16 & 255; return (255 << 24 | Math.round(b * 0.62) << 16 | Math.round(g * 0.42) << 8 | Math.round(r * 0.36)) >>> 0; })); // the same mist under the moon
function drawMapPixels(c) {
  const cx = Math.round(c.x / 4), cy = Math.round(c.y / 4), hx = Math.round((state.px - c.x) / 4), hy = Math.round((state.py - c.y) / 4), t = state.t;
  for (let y = 0; y < LH; y++) S32.set(mapLayer.subarray((y + cy) * MW + cx, (y + cy) * MW + cx + LW), y * LW);
  if (state.marker) { const x = Math.round(state.marker.x / 4) - cx, y = Math.round(state.marker.y / 4) - cy, k = Math.floor(t * 4) & 1; for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { dot(x + i, y + i * s + 1, C(0)); dot(x + i, y + i * s, C(k ? 15 : 14)); } }
  if (state.walked !== walk.w) { walk.w = state.walked; walk.t = t; if (Math.abs(state.px - walk.x) > 0.3) walk.flip = state.px < walk.x; walk.x = state.px; }
  const moving = t >= walk.t && t - walk.t < 0.1, veil = [hx, hy - 9], items = [], foes = state.region === 'rung' ? state.monsters.filter(onMap).map(m => [Math.round(m.x / 4) - cx, Math.round(m.y / 4) - cy - 8]) : [], near = (x, y, w, h) => foes.find(m => y > m[1] + 8 && Math.abs(x - m[0]) < w && y - m[1] - 8 < h) || null;
  for (const p of props) { const x = p.x - cx, y = p.y - cy, w = p.p.w * 0.7, h = p.p.h; if (x > -w && x < LW + w && y > -8 && y < LH + h) items.push({ y, f: () => stamp(p.p, x, y, { veil: y > hy && Math.abs(x - hx) < w && y - hy < h ? veil : near(x, y, w, h) }) }); }
  if (state.region === 'chau') townFolk(cx, cy, items); else if (state.region === 'ho') stepFoes(cx, cy, items); else {
  if (!state.relicTaken) { const x = Math.round(PLACE.secret.x / 4) - cx, y = Math.round(PLACE.secret.y / 4) - cy; items.push({ y, f: () => { stamp(secretArt(), x, y); for (let i = 0; i < 7; i++) { const u = (t * 0.5 + i / 7) % 1; dot(x + Math.sin(i * 2.4 + t) * 8, y - 4 - u * 34, C(u < 0.5 ? 15 : 14)); } } }); }
  for (const m of state.monsters) { if (!onMap(m)) continue; const x = Math.round(m.x / 4) - cx, y = Math.round(m.y / 4) - cy, w = walk.seen.get(m) || { x: m.x, flip: false }; if (Math.abs(m.x - w.x) > 0.3) w.flip = m.x > w.x; w.x = m.x; walk.seen.set(m, w);
    if (x > -20 && x < LW + 20 && y > -4 && y < LH + 24) items.push({ y, f: () => { const tok = (k, dx, dy, n, flip) => { footRing(x + dx, y + dy, C(11), C(9)); stamp(MINI[k], x + dx, y + dy - (Math.floor(t * 3 + m.hx + n) & 1), { flip }); };
      if (m.rescue) { tok(m.g[0], -17, -2, 0, true); tok(m.g[1], 17, 2, 1, false); } else tok(m.g[0], 0, 0, 0, w.flip); } }); }
  if (state.qdone.q1 && !state.suLeft) { const x = Math.round(RESCUE.x / 4) - cx, y = Math.round(RESCUE.y / 4) - cy; if (x > -20 && x < LW + 20 && y > -4 && y < LH + 24) items.push({ y: y - 1, f: () => { if (state.rescued) footRing(x, y, C(15), C(13)); stamp(MINI.su, x, y - (state.rescued ? 0 : Math.floor(t * 6) & 1), { flip: state.px < RESCUE.x }); } }); }
  if (!state.eliteDown) { const x = Math.round(PLACE.pass.x / 4) - cx, y = Math.round(PLACE.pass.y / 4) + 3 - cy; if (x > -40 && x < LW + 40 && y < LH + 60) items.push({ y, f: () => blit(spriteOf('moc')[breath(t)], x, y, {}) }); }
  }
  items.push({ y: hy, f: () => { footRing(hx, hy, C(15), C(13)); stamp(MINI.host[moving ? [1, 0, 2, 0][Math.floor(state.walked / 22) & 3] : 0], hx, hy, { flip: walk.flip }); } });
  items.sort((a, b) => a.y - b.y).forEach(o => o.f());
  if (state.region === 'ho') hoAir(cx, cy, t); else if (state.region === 'chau' && isNight()) { townNight(cx, cy); nightPieces(cx, cy, hx, hy); }
  const clouds = state.region === 'chau' && isNight() ? darkClouds() : CLOUD, drift = Math.floor(t * 3); // clouds cover what the Ký chủ has not been near
  for (let y = 0; y < LH; y++) for (let x = 0, i = (y + cy) * MW + cx; x < LW; x++, i++) if (fog[i] < 255 && fog[i] <= BAYER[(y + cy & 3) * 4 + (x + cx & 3)] * 255) S32[y * LW + x] = clouds[(y + cy) % CH * CW + (x + cx + drift) % CW];
  if (state.region === 'rung') for (const m of state.monsters) { if (!m.alive || !m.spotted) continue; const x = Math.round(m.x / 4) - cx, y = Math.round(m.y / 4) - cy;
    if (x > 0 && x < LW && y > 0 && y < LH) { stamp(MINI.bang, x, y - 20 - (Math.floor(t * 6) & 1) * 2); continue; }
    const ex = clamp(x, 8, LW - 8), ey = clamp(y, 38, LH - 32), a = Math.atan2(y - ey, x - ex); // it is off screen: an arrow at the edge
    for (const [q, col] of [[7, C(0)], [5, C(11)]]) for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const u = i * Math.cos(a) + j * Math.sin(a), v = Math.abs(-i * Math.sin(a) + j * Math.cos(a)); if (u > -q * 0.6 && u + v * 1.5 < q) dot(ex + i, ey + j, col); } }
  showLow(lowImg);
}
let secretPx = null; const secretArt = () => secretPx || (secretPx = secretPic());

// ---- Moves: how each skill is performed. Times in seconds at fxSpeed 1: wind-up ends, blow lands, next may start
const P_FIRE = ['#2A0C10', '#7D1F26', '#B8322A', '#E0603C', '#E3A82B', '#FFDC6A', '#FFF0B4', '#FFFFFF'], P_SYS = ['#04141C', '#083243', '#12556B', '#1E9CB8', '#2EE6FF', '#8CF4FF', '#C8FAFF', '#FFFFFF'];
const P_STONE = ['#0D0B14', '#16213F', '#223763', '#2E4A7A', '#4A6A9C', '#7A98C0', '#B4C8DC', '#EFE3C8'], P_GRN = ['#0D1F1C', '#10302B', '#1F5243', '#3F8A66', '#5CB06E', '#7CC48A', '#C8F0A8', '#FFFFFF'];
const P_VENOM = ['#1A0C24', '#2E1640', '#542A6E', '#7E48A0', '#A878C8', '#D0A8E8', '#EEDCFA', '#FFFFFF'], P_SHOOT = ['#1F2A10', '#3F5A1E', '#7C9A3A', '#A8B84A', '#C9B24A', '#E3C86A', '#F4E8A8', '#FFFAE0'], G_STONE = ['#16213F', '#2E4A7A', '#5A80B8', '#B4C8DC', '#FFFAF0'];
const P_GHOST = ['#2A0C10', '#7D1F26', '#A8702A', '#E3A82B', '#FFDC6A', '#EFE3C8', '#FFFAF0', '#FFFFFF'], P_MIST = ['#4A4150', '#8F8064', '#C4B38C', '#EFE3C8', '#FFFAF0', '#FFFAF0', '#FFFFFF', '#FFFFFF'];
const tgs = c => c.beats.flatMap(b => b.tg.map(g => ({ ...seen(g.t), u: g.t }))); // everyone this cast touches, where they stand now
const back = s => ({ moc: 9, cuop: 5, hotinh: 9 }[s.u.key] || 0);
const spark = (put, d, s, dir) => put(d, 'impacts/hit-spark', s.x - dir * (4 + back(s)), s.y, { height: 20, flip: dir < 0 });
const crit = (put, d, s, dir) => put(d, 'impacts/crit-hit', s.x - dir * 2, s.y, { palette: P_FIRE, height: 20, flip: dir < 0, light: tune.fxGlow });
const chime = (put, d, s) => put(d, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_SYS, light: tune.fxGlow });
const hostAt = () => { const h = allies().find(u => u.key === 'host'); return seen(h); };
const MOVES = {
  tick: { wind: 0, hit: 0, end: 0 },
  danh: { wind: 0.22, hit: 0.3, end: 0.62, dash: 26, fx(c, put) { const s = tgs(c)[0]; put(0.24, 'melee/sword-slash', s.x - 23 - back(s), s.y, { palette: ['#4A1220', '#B8322A', '#E3A82B', '#FFDC6A', '#FFE9A0', '#FFFAF0', '#FFFFFF'], radius: 30, light: tune.fxGlow }); spark(put, 0.3, s, 1); } },
  roi: { wind: 0.3, hit: 0.64, end: 1.05, dash: 38, shake: 2, fx(c, put) { const s = tgs(c)[0]; put(0.3, 'melee/heavy-cleave', s.x - 34 - back(s), s.y, { palette: P_FIRE, stone: '#413B43', light: tune.fxGlow }); crit(put, 0.64, s, 1); } },
  nhotre: { wind: 0.42, hit: 0.62, end: 1.15, lunge: 22, shake: 3, fx(c, put) { const l = tgs(c), s = l[l.length - 1]; put(0.4, 'nature/leaf-storm', s.x - 8, s.y - 10, { stopAt: 1.2 }); put(0.62, 'impacts/ground-slam', s.x - 6, s.y, { reach: 60, palette: P_GRN, stone: '#413B43', light: 0.45 * tune.fxGlow }); l.forEach(q => crit(put, 0.62, q, 1)); } },
  dungnui: { wind: 0.3, hit: 0.5, end: 0.95, shake: 0, fx(c, put) { tgs(c).forEach((s, i) => put(0.08 + i * 0.1, 'nature/earth-spike', s.x + 28, s.y + 1, { palette: P_STONE, glow: G_STONE, height: 34, seed: 5 + i * 4, light: tune.fxGlow })); } },
  nuichong: { wind: 0.3, hit: 0.74, end: 1.15, fx(c, put) { const s = seen(c.who); [[-20, 40, 0], [22, 46, 0.12], [38, 62, 0.24]].forEach(([dx, height, d], i) => put(d, 'nature/earth-spike', s.x + dx, s.y - (i < 2 ? 5 : -1), { palette: P_STONE, glow: G_STONE, height, seed: 3 + i * 5, light: tune.fxGlow })); } },
  ban: { wind: 0.2, hit: 0.4, end: 0.62, shot: 'arrow', fx(c, put) { spark(put, 0.4, tgs(c)[0], 1); } },
  lienchau: { wind: 0.2, hit: 0.4, end: 0.62, shot: 'arrow', fx(c, put) { tgs(c).forEach((s, i) => spark(put, 0.4 + i * 0.17, s, 1)); } },
  tendong: { wind: 0.45, hit: 0.66, end: 1.05, shot: 'bronze', shake: 2, fx(c, put) { const s = tgs(c)[0], me = seen(c.who); put(0, 'pickups/collect-burst', me.x + 8, me.y + 3, { palette: P_FIRE, light: tune.fxGlow }); crit(put, 0.66, s, 1); spark(put, 0.66, s, 1); } },
  gay: { wind: 0.2, hit: 0.36, end: 0.66, fx(c, put) { const s = tgs(c)[0]; put(0.2, 'water/splash', s.x, s.y + 2, { stone: false }); } },
  gaythan: { wind: 0.25, hit: 0.5, end: 1, fx(c, put) { const s = tgs(c)[0]; put(0.1, 'holy/heal-aoe', s.x, s.y, { palette: P_GRN, reach: 34, light: tune.fxGlow }); put(0.05, 'nature/healing-bloom', s.x + 22, s.y + 2, { light: tune.fxGlow }); } },
  nonphep: { wind: 0.35, hit: 0.6, end: 1.15, fx(c, put) { put(0.05, 'holy/sunburst', 92, 22, { stopAt: 0.9, light: 0.7 * tune.fxGlow }); allies().forEach(u => { const s = seen(u); if (!s.v.dead) put(0.55, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_FIRE, light: 0.6 * tune.fxGlow }); }); } },
  ky: { wind: 0.15, hit: 0.38, end: 0.58, shot: 'stone', fx(c, put) { spark(put, 0.38, tgs(c)[0], 1); } },
  scan: { wind: 0.12, hit: 0.7, end: 0.85, start: () => SFX.scan(), fx(c, put) { chime(put, 0, hostAt()); } },
  swap: { wind: 0.1, hit: 0.2, end: 0.6, start: () => SFX.scan(), fx(c, put) { tgs(c).forEach(s => chime(put, 0, s)); } },
  hack: { wind: 0.2, hit: 0.4, end: 0.8, start: () => SFX.glitch(), fx(c, put) { chime(put, 0, hostAt()); } },
  relief: { wind: 0.3, hit: 0.55, end: 1.2, start: () => SFX.scan(), fx(c, put) { chime(put, 0, hostAt()); tgs(c).forEach((s, i) => put(0.4 + i * 0.05, 'holy/heal-aoe', s.x, s.y, { palette: P_GRN, reach: 24, seed: 6 + i, light: 0.6 * tune.fxGlow })); } },
  e_mang: { wind: 0.2, hit: 0.44, end: 0.72, lunge: 10, fx(c, put) { const s = tgs(c)[0]; put(0.06, 'nature/earth-spike', s.x + 8, s.y + 1, { palette: P_SHOOT, glow: P_SHOOT.slice(3), height: 24, light: 0.6 * tune.fxGlow }); } },
  e_khi: { wind: 0.2, hit: 0.5, end: 0.74, shot: 'torch', fx(c, put) { const s = tgs(c)[0]; crit(put, 0.5, s, -1); } },
  e_ran: { wind: 0.22, hit: 0.32, end: 0.66, dash: 22, fx(c, put) { const s = tgs(c)[0]; put(0.24, 'melee/claw-swipe', s.x + 36, s.y, { flip: true, palette: P_VENOM, light: tune.fxGlow }); } },
  e_moc: { wind: 0.25, hit: 0.5, end: 0.85, lunge: 8, shake: 1, fx(c, put) { const s = tgs(c)[0]; put(0, 'nature/vine-whip', s.x + 62, s.y + 1, { flip: true }); spark(put, 0.5, s, -1); } },
  e_giao: { wind: 0.22, hit: 0.32, end: 0.66, dash: 30, fx(c, put) { spark(put, 0.32, tgs(c)[0], -1); } },
  e_no: { wind: 0.24, hit: 0.44, end: 0.68, shot: 'arrow', fx(c, put) { spark(put, 0.44, tgs(c)[0], -1); } },
  e_ve: { wind: 0.24, hit: 0.36, end: 0.72, dash: 24, shake: 1, fx(c, put) { crit(put, 0.36, tgs(c)[0], -1); } },
  e_cuop: { wind: 0.34, hit: 0.62, end: 1.05, dash: 36, shake: 2, fx(c, put) { const s = tgs(c)[0]; put(0.3, 'melee/heavy-cleave', s.x + 34, s.y, { flip: true, palette: P_FIRE, stone: '#413B43', light: tune.fxGlow }); crit(put, 0.62, s, -1); } },
  e_bduc: { wind: 0.24, hit: 0.32, end: 0.68, dash: 28, shake: 1, fx(c, put) { const s = tgs(c)[0]; put(0.26, 'melee/sword-slash', s.x + 23, s.y, { flip: true, palette: P_GHOST, radius: 30, light: tune.fxGlow }); spark(put, 0.32, s, -1); } },
  e_bmo: { wind: 0.24, hit: 0.54, end: 0.8, shot: 'ghost', fx(c, put) { crit(put, 0.54, tgs(c)[0], -1); } },
  e_hotinh: { wind: 0.24, hit: 0.52, end: 0.8, shot: 'ghost', shake: 1, fx(c, put) { crit(put, 0.52, tgs(c)[0], -1); } },
  e_duoi: { wind: 0.2, hit: 0.44, end: 0.74, dash: 26, fx(c, put) { const s = tgs(c)[0]; put(0.3, 'melee/claw-swipe', s.x + 34, s.y, { flip: true, palette: P_GHOST, light: tune.fxGlow }); } },
  guard: { wind: 0.14, hit: 0.26, end: 0.6, fx(c, put) { tgs(c).forEach((s, i) => put(i * 0.04, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_STONE, light: tune.fxGlow })); } },
  mist: { wind: 0.3, hit: 0.5, end: 1, start: () => SFX.mist(), fx(c, put) { tgs(c).forEach((s, i) => put(0.2 + i * 0.06, 'spawn/poof', s.x, s.y + 2, { palette: P_MIST })); } },
  lure: { wind: 0.3, hit: 0.5, end: 1.05, fx(c, put) { const s = seen(c.who); put(0, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_GHOST, light: tune.fxGlow }); put(0.25, 'spawn/poof', s.x, s.y + 2, { palette: P_MIST }); } },
  charm: { wind: 0.3, hit: 0.6, end: 0.95, start: () => SFX.mist(), fx(c, put) { const s = tgs(c)[0]; put(0.3, 'spawn/poof', s.x, s.y + 2, { palette: P_MIST }); put(0.55, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_GHOST, light: tune.fxGlow }); } },
  charge_cuop: { wind: 0.2, hit: 0.4, end: 0.95, fx(c, put) { const s = seen(c.who); put(0, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_FIRE, light: tune.fxGlow }); } },
  charge_hotinh: { wind: 0.2, hit: 0.4, end: 1.05, start: () => SFX.fox(), fx(c, put) { const s = seen(c.who); put(0, 'holy/sunburst', s.x, s.y - 26, { palette: P_GHOST, stopAt: 0.8, light: 0.6 * tune.fxGlow }); } },
  big_cuop: { wind: 0.4, hit: 0.62, end: 1.2, lunge: 40, shake: 3, fx(c, put) { const l = tgs(c); put(0.62, 'impacts/ground-slam', l[0].x + 6, l[l.length - 1].y, { reach: 60, palette: P_FIRE, stone: '#413B43', light: 0.45 * tune.fxGlow }); l.forEach(q => crit(put, 0.62, q, -1)); } },
  big_hotinh: { wind: 0.45, hit: 0.74, end: 1.35, lunge: 26, shake: 3, start: () => SFX.fox(), fx(c, put) { tgs(c).forEach((s, i) => { for (let k = 0; k < 3; k++) put(0.44 + k * 0.1 + i * 0.04, 'melee/claw-swipe', s.x + 38 - k * 4, s.y - 4 + k * 4, { flip: true, palette: P_GHOST, light: tune.fxGlow }); crit(put, 0.74, s, -1); }); } },
  regrow: { wind: 0.1, hit: 0.3, end: 0.7, fx(c, put) { enemies().filter(u => u.key === 'duoi').forEach((u, i) => { const s = seen(u); if (s.v.dead) put(0.05 * i, 'spawn/poof', s.x, s.y + 2, { palette: P_MIST }); }); } },
  defend: { wind: 0.1, hit: 0.2, end: 0.5, fx(c, put) { const s = seen(c.who); put(0, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_STONE, light: tune.fxGlow }); } },
  charge: { wind: 0.2, hit: 0.4, end: 0.95, fx(c, put) { const s = seen(c.who); put(0, 'nature/leaf-storm', s.x, s.y, { stopAt: 0.9 }); } },
  big: { wind: 0.35, hit: 0.72, end: 1.25, lunge: 10, shake: 3, fx(c, put) { tgs(c).forEach((s, i) => put(0.22 + i * 0.04, 'nature/thorns', s.x + 121, s.y + 1, { flip: true, count: 4, seed: 8 + i, clip: Math.round(s.x + (s.x > 90 ? 66 : 24)), light: tune.fxGlow })); } },
};
Object.assign(MOVES, { // the four generals whose own effects are still to be drawn
  longthan: { ...MOVES.nuichong, fx(c, put) { const s = seen(c.who); put(0.1, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_GRN, light: tune.fxGlow }); put(0.3, 'water/splash', s.x, s.y + 2, { stone: false }); } },
  goinuoc: { wind: 0.35, hit: 0.6, end: 1.15, shake: 2, fx(c, put) { tgs(c).forEach((s, i) => { put(0.45 + i * 0.05, 'water/splash', s.x - 6, s.y + 2, { stone: false }); put(0.55 + i * 0.05, 'water/splash', s.x + 10, s.y + 2, { stone: false }); }); } },
  buaxa: MOVES.roi, nothan: MOVES.tendong, mongrua: MOVES.tendong, metien: MOVES.gaythan,
  danthan: { wind: 0.35, hit: 0.6, end: 1.15, fx(c, put) { const s = seen(c.who); put(0, 'pickups/collect-burst', s.x, s.y + 3, { palette: P_FIRE, light: tune.fxGlow }); tgs(c).forEach((q, i) => put(0.4 + i * 0.05, 'pickups/collect-burst', q.x, q.y + 3, { palette: P_FIRE, light: tune.fxGlow })); } },
  trungtram: { wind: 0.3, hit: 0.55, end: 1.2, fx(c, put) { tgs(c).forEach((s, i) => put(0.2 + i * 0.05, 'holy/heal-aoe', s.x, s.y, { palette: P_GRN, reach: 24, seed: 6 + i, light: 0.6 * tune.fxGlow })); } },
});
for (const [k, as] of [['veduc', 've'], ['noduc', 'no'], ['giaoma', 'giao'], ['noma', 'no']]) MOVES['e_' + k] = MOVES['e_' + as]; // same trade, other master

function drawBamboo(cx, cy, a, L) { // Thánh Gióng's uprooted clump
  for (let i = 0; i < 5; i++) { const b = a + (i - 2) * 0.15, co = Math.cos(b), si = Math.sin(b);
    for (let d = 0; d < L; d++) { const x = cx + co * d, y = cy + si * d;
      for (let w = -2; w <= 2; w++) dot(x - si * w, y + co * w, Math.abs(w) === 2 ? RIM : d % 9 === 0 ? C(20) : w < 0 ? C(23) : C(22));
      if (d > L * 0.5 && d % 6 === 0) { const q = b + (d % 12 ? 0.8 : -0.8); for (let e = 0; e < 8; e++) { dot(x + Math.cos(q) * e, y + Math.sin(q) * e, C(23)); dot(x + Math.cos(q) * e, y + Math.sin(q) * e + 1, C(21)); } } } }
}
function groundRing(s, a, b, dash) { for (let q = 0; q < 70; q++) { const g = q / 70 * TAU, k = (q + Math.floor(stage.t * 14)) % 12 < 3; if (dash && q % 6 > 3) continue; dot(s.x + Math.cos(g) * 19, s.y + Math.sin(g) * 5, k ? C(6) : a); dot(s.x + Math.cos(g) * 19, s.y + Math.sin(g) * 5 + 1, b); } }
function brackets(s, hw, top, c) { for (let i = 0; i < 6; i++) for (const [sx, y, v] of [[-1, top, 1], [1, top, 1], [-1, s.y + 3, -1], [1, s.y + 3, -1]]) { dot(s.x + sx * (hw - i), y, c); dot(s.x + sx * hw, y + v * i, c); } }
const TALL = { moc: 52, ran: 42, giao: 43, giaoma: 43, no: 41, noma: 41, noduc: 46, ve: 50, veduc: 50, cuop: 55, hotinh: 54, bduc: 52, bmo: 50, duoi: 50 }, tall = u => TALL[u.key] || 39, wide = u => (isBig(u) ? 24 : 16);
function drawShot(c, T) { // things that fly from the caster to each target
  c.beats.forEach((B, i) => { if (!B.tg.length) return; const t0 = T.wind + i * T.gap, t1 = T.hit + i * T.gap; if (c.t < t0 || c.t >= t1) return;
    const me = seen(c.who), s = seen(B.tg[0].t), dir = c.who.side === 'ally' ? 1 : -1, p = (c.t - t0) / (t1 - t0), x0 = me.x + dir * 16, y0 = me.y - 21, x1 = s.x, y1 = s.y - 19;
    const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - (['stone', 'torch', 'ghost'].includes(T.m.shot) ? Math.sin(p * Math.PI) * 22 : 0), a = Math.atan2(y1 - y0, x1 - x0);
    if (T.m.shot === 'stone') { for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (j * j + k * k < 6) dot(x + k, y + j, j * j + k * k > 3 ? RIM : k + j < 0 ? C(5) : C(4)); return; }
    const kind = T.m.shot; if (!B.shot) B.shot = PX.createFx(FXMOD(kind === 'torch' || kind === 'ghost' ? 'fire/fireball' : 'projectiles/arrow'), kind === 'ghost' ? { flip: true, palette: P_GHOST, light: tune.fxGlow } : kind === 'torch' ? { flip: true, light: tune.fxGlow } : kind === 'bronze' ? { wood: ['#6B3F16', '#A8702A', '#E3A82B', '#FFDC6A'], steel: ['#1F5243', '#3F8A66', '#7CC48A', '#FFFAF0'] } : {});
    if (kind === 'bronze') for (let q = 0; q < 60; q++) for (let w = -2; w <= 2; w++) if (Math.abs(w) < 3 - q / 20 && (q + Math.floor(stage.t * 60)) % 4) dot(x - Math.cos(a) * (q + 34) - Math.sin(a) * w, y - Math.sin(a) * (q + 34) + Math.cos(a) * w, C(q < 20 ? 15 : q < 40 ? 14 : 13));
    Object.assign(B.shot.options, { x: Math.round(x), y: Math.round(y), angle: kind === 'torch' || kind === 'ghost' ? 0 : a }); B.shot.update(1 / 60); B.shot.draw(frameFront); });
}
function drawStage(targets) {
  const b = state.b, c = stage.casts[0], T = c && castTimes(c), t = c ? c.t : 0;
  PX.clearFrame(frameBack); PX.clearFrame(frameFront);
  if (stage.amb && !['kho', 'khochay', 'trai', 'hang'].includes(stageOn)) { stage.amb.draw(frameFront); frameBack.light.set(frameFront.light); PX.clearFrame(frameFront); }
  for (const f of stage.fx) if (f.clip) { f.fx.draw(frameFront); for (let y = 0; y < LH; y++) for (let x = f.clip; x < LW; x++) frameFront.color[y * LW + x] = frameFront.light[y * LW + x] = 0; }
  for (const f of stage.fx) if (!f.clip) { f.fx.draw(frameBack, 'back'); f.fx.draw(frameFront, 'front'); }
  PX.composite(frameBack, lowImg.data, BGPX);
  const order = b.units.map((u, i) => ({ u, s: stage.u[i] })).sort((p, q) => p.s.y - q.s.y);
  for (const { u, s } of order) {
    if (u.side === 'enemy' && s.gone > 0.5 && u.key !== 'bduc') continue;
    for (let j = -3; j <= 3; j++) for (let i = -14; i <= 14; i++) if (i * i / 196 + j * j / 10 < 1) dot(s.x + i, s.y + j, hex32('#1C1B24'));
    if (b.sel === u && b.phase === 'player' && !b.over) groundRing(s, C(14), C(13));
    if (b.swapA === u) groundRing(s, C(34), C(33));
    if (s.v.shield && !s.v.dead) groundRing({ x: s.x, y: s.y + 1 }, C(19), C(17));
  }
  const at = new Map();
  for (const { u, s } of order) {
    if (u.side === 'enemy' && s.gone > 0.5 && u.key !== 'bduc') continue;
    const dir = u.side === 'ally' ? 1 : -1; let x = s.x, y = s.y;
    if (c && c.who === u && c.id !== 'tick') { const m = T.m, tw = TWEENED.has(u.key), hold = tw ? 0.18 / tune.fxSpeed : 0.18, home = tw ? Math.min(0.22 / tune.fxSpeed, T.end - T.hit - hold) : 0.22; // a tweened figure is home before its move ends
      const k = t < T.wind ? (t / T.wind) ** 3 : t < T.hit + hold ? 1 : Math.max(0, 1 - (t - T.hit - hold) / home);
      if (m.dash) { const g = tgs(c)[0]; x += (g.x - dir * (m.dash + back(g)) - s.x) * k; y += (g.y - s.y) * k; } else x += dir * ((m.lunge || 5) * k - (t < T.wind * 0.6 ? 3 : 0)); }
    if (s.hurt < 0.22) x -= dir * (s.hurt < 0.14 ? 3 : 1);
    x = Math.round(x); y = Math.round(y); at.set(u, [x, y]);
    const S = spriteOf(u.key), busy = c && c.who === u, px = S[poseOf(u, s, c, T)];
    // an ally is never tinted by a blow; a spent one is only dimmed on the player's own turn
    blit(px, x, y, { flash: u.side === 'enemy' && s.hurt < 0.07, dim: u.side === 'ally' && u.acted && !busy && !s.v.dead && b.phase === 'player' && !b.over, melt: u.side === 'enemy' && s.v.dead && u.key !== 'bduc' ? Math.min(1, s.gone / 0.45) : 0 });
    if (s.v.burn && !s.v.dead) for (const dx of [-13, 12]) { const h = 6 + (Math.floor(stage.t * 9 + dx) & 1) * 2; for (let j = 0; j < h; j++) for (let k = -Math.min(2, (h - j) >> 1); k <= Math.min(2, (h - j) >> 1); k++) dot(x + dx + k, y + 1 - j, j < 3 && !k ? C(15) : j < h - 3 ? C(14) : C(11)); }
    if (s.v.stun && !s.v.dead) for (let i = 0; i < 3; i++) { const g = stage.t * 5 + i * TAU / 3, sx = x + Math.cos(g) * 10, sy = y - tall(u) - 1 + Math.sin(g) * 3; for (const [i2, j2] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) dot(sx + i2, sy + j2, C(i2 || j2 ? 14 : 7)); }
    if (s.v.ward && !s.v.dead) for (let j = 0; j < 5; j++) for (let k = -j * 2; k <= j * 2; k++) dot(x - dir * 17 + k, y - 34 + j, Math.abs(k) === j * 2 || j === 4 ? RIM : j < 3 ? C(15) : C(14));
  }
  if (targets.length) targets.forEach(u => { const s = seen(u), on = targets[b.cursor % targets.length] === u; brackets(s, wide(u) + (Math.floor(stage.t * 4) & 1), s.y - tall(u) - 2, on ? C(15) : C(11)); });
  if (c && T.m.shot) drawShot(c, T);
  if (c && c.id === 'nhotre') { const [x, y] = at.get(c.who);
    if (t < T.wind) drawBamboo(x + 26, y - 2 - 9 * Math.floor(t / T.wind * 3), -1.5, 18 + 26 * Math.min(1, t / T.wind * 1.4));
    else if (t < T.hit + 0.45) { const g = -1.35 + 1.85 * (1 - (1 - Math.min(1, (t - T.wind) / (T.hit - T.wind))) ** 3); if (t < T.hit + 0.16) for (let q = 0; q < 26; q++) for (let R = 48; R < 62; R++) if (R - 48 > q * 0.5 && (q < 14 || R + q & 1)) dot(x + 14 + Math.cos(g - q * 0.045) * R, y - 26 + Math.sin(g - q * 0.045) * R, C(q < 5 ? 6 : q < 13 ? 23 : 22)); drawBamboo(x + 14, y - 26, g, 56); } }
  if (c && c.id === 'scan') for (const u of enemies()) { const s = seen(u); if (s.v.dead) continue; const top = s.y - tall(u); brackets(s, wide(u), top, C(34));
    if (t < T.hit) { const y = Math.round(top + 2 + (s.y - top) * t / T.hit); for (let i = -wide(u); i <= wide(u); i++) { dot(s.x + i, y, C(35)); for (let q = 1; q < 7; q++) if (y - q > 0 && i + q & 1) frameFront.light[(y - q) * LW + Math.round(s.x) + i] = hex32('#0A3A4A'); } } }
  if (c && c.id === 'hack' && t > T.hit) for (const u of allies()) { const s = seen(u); if (s.v.dead) continue; const y = s.y - 6 - (t - T.hit) * 50; for (const dx of [-17, 17]) for (let j = 0; j < 9; j++) for (let k = -Math.min(j, j < 4 ? 3 : 1); k <= Math.min(j, j < 4 ? 3 : 1); k++) dot(s.x + dx + k, y + j, j < 4 ? C(11) : C(10)); }
  PX.composite(frameFront, mixImg.data, S32); lowCtx.putImageData(mixImg, 0, 0);
}
const CARD = (() => { let p; return () => p || (p = paint(80, 62, 0, 0, 0, set => { for (let y = 0; y < 62; y++) for (let x = 0; x < 80; x++) { // the light a hero arrives in: warm, never cyan
  const a = Math.atan2(y - 34, x - 40), d = Math.hypot(x - 40, (y - 34) * 1.1), v = 3.4 - d / 13 + (Math.floor((a + Math.PI) / TAU * 16) & 1 ? 0.7 : 0), b = BAYER[(y & 3) * 4 + (x & 3)]; set(x, y, y > 52 ? C(y > 54 ? 20 : 21) : C([1, 2, 8, 12, 13][clamp(Math.floor(v + b), 0, 4)])); } })); })();
// ---- The opening: five drawings, ten seconds. The Ký chủ, his desk and his chair never move; the world behind them does
const INTRO = (() => {
  const FX = 128, FY = 156, DT = 23; // where the chair stands, the floor, the desk's height
  const fillPoly = (set, P, c) => { const ys = P.map(p => p[1]), a = Math.floor(Math.min(...ys)), b = Math.ceil(Math.max(...ys)); for (let y = a; y <= b; y++) { const xs = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) set(x, y, typeof c === 'function' ? c(x, y) : c); } };
  const limbOf = (set, pts, w, cs) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; for (let v = -w; v <= w; v++) for (let u = -w; u <= w; u++) if (u * u + v * v <= w * w + 0.3) set(x + u, y + v, C(v < -w * 0.35 ? cs[2] : v > w * 0.45 ? cs[0] : cs[1])); } } };
  const HEAD = { up: ['..K..K....', '.KjKKjKK..', 'KjjjjjjjK.', 'KKjjKjjKj.', 'KKKsSKSSs.', 'KKdsKsKKS.', 'KKdsKSKSs.', '.KddsSSss.', '..ddsKKs..', '...ddss...'], tired: ['..K..K....', '.KjKKjKK..', 'KjjjjjjjK.', 'KKjjKjjKj.', 'KKKsSSSSs.', 'KKdsKKsKK.', 'KKdsddSdd.', '.KddsSSss.', '..ddsKKs..', '...ddss...'],
    shock: ['..K.K..K..', '.KjKjKjK..', 'KjjjjjjjK.', 'KKjjKjjKj.', 'KKKsSSSSs.', 'KKdWWsWWS.', 'KKdWKSWKs.', '.KddsSSss.', '..ddKKKs..', '...dKms...'] };
  const putHead = (set, rows, x, y, turn) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') turn ? set(x - j, y + i, C(HAND.LEG[c])) : set(x + i, y + j, C(HAND.LEG[c])); }));
  const chairPic = () => paint(50, 60, 25, 50, C(0), set => { const b = boxOf(set); b(-10, -36, -7, -15, (x, y) => C(x === -10 ? 3 : 2)); b(-9, -14, 8, -11, (x, y) => C(y === -14 ? 3 : 2)); b(-1, -10, 1, -5, C(3)); b(-9, -4, 9, -3, C(2)); for (const x of [-9, -1, 8]) b(x, -2, x + 1, 0, C(1)); });
  const manPic = f => paint(76, 64, 26, 56, C(0), set => { const sh = [5, 6, 7], bk = [1, 2, 3], sk = [29, 30, 31];
    const P = { type: { n: [2, -30], hd: [-2, -41], e: [7, -22], w: [17, -25] }, type2: { n: [2, -30], hd: [-2, -41], e: [7, -22], w: [19, -26] }, nod: { n: [5, -29], hd: [2, -39], e: [9, -22], w: [18, -25] }, slump: { n: [13, -27], e: [15, -24], w: [31, -25] }, wake: { n: [1, -30], hd: [-3, -42], e: [9, -23], w: [16, -25] } }[f];
    limbOf(set, [[1, -13], [13, -14], [14, -3]], 2.6, bk); fillPoly(set, [[11, -2], [19, -2], [20, 0], [11, 0]], C(25));
    if (f === 'wake') { limbOf(set, [[4, -27], [12, -28], [15, -35]], 2, sh); limbOf(set, [[15, -39], [15, -41]], 1.6, sk); for (const x of [13, 15, 17]) { set(x, -44, C(31)); set(x, -43, C(30)); } }
    fillPoly(set, [[-4, -11], [5, -11], [P.n[0] + 5, P.n[1] + 2], [P.n[0] - 1, P.n[1] - 1], [P.n[0] - 6, P.n[1] + 4], [-6, -16]], (x, y) => C(x - (P.n[0] - 2) * ((-11 - y) / 19) < -2 ? 5 : x - P.n[0] * ((-11 - y) / 19) < 1 ? 6 : 7));
    if (f !== 'slump') { const [a, b] = P.n; for (let k = 0; k < 13; k++) for (let i = 0; i < (k > 9 ? 1 : 2); i++) set(a + 3 + i + (k > 3 ? 1 : 0) - k * 0.12, b + 1 + k, C(i ? 11 : 10)); }
    if (f === 'slump') putHead(set, HEAD.tired, 27, -34, true); else putHead(set, f === 'wake' ? HEAD.shock : f === 'nod' ? HEAD.tired : HEAD.up, P.hd[0], P.hd[1]);
    limbOf(set, [[P.n[0] - 1, P.n[1] + 4], P.e], 2.6, sh); limbOf(set, [P.e, P.w], 2, f === 'slump' ? sh : sh); limbOf(set, [P.w, [P.w[0] + 2, P.w[1]]], 1.3, sk); });
  const deskPic = o => paint(112, 74, 8, 66, C(0), set => { const b = boxOf(set); // x 0 is the desk's near-left corner
    b(0, -DT, 92, -DT + 3, (x, y) => C(y === -DT ? 27 : y > -DT + 2 ? 24 : (x * 3 + y) % 17 < 9 ? 26 : 25)); for (const x of [3, 86]) b(x, -DT + 4, x + 3, 0, a => C(a === x ? 26 : 24)); b(58, -DT + 5, 84, -5, (x, y) => C(x === 58 || y === -DT + 5 || y === -12 ? 26 : 25)); b(68, -15, 73, -14, C(14)); b(68, -9, 73, -8, C(14));
    b(8, -DT - 2, 23, -DT - 1, (x, y) => C(y === -DT - 2 ? (x & 1 ? 5 : 6) : 4)); // keyboard
    fillPoly(set, [[38, -DT - 27], [51, -DT - 24], [51, -DT - 6], [38, -DT - 5]], C(2)); fillPoly(set, [[39, -DT - 25], [47, -DT - 23], [47, -DT - 8], [39, -DT - 7]], (x, y) => C(o.screen ? ((y & 3) === 1 && (x + y * 3) % 7 < 5 ? 5 : 7) : 1)); b(46, -DT - 6, 49, -DT - 2, C(3)); b(42, -DT - 1, 53, -DT - 1, C(3));
    b(58, -DT - 5, 63, -DT - 1, (x, y) => C(y === -DT - 5 ? 24 : x < 60 ? 7 : 6)); set(64, -DT - 4, C(6)); set(65, -DT - 3, C(6)); set(64, -DT - 2, C(6)); // mug
    b(68, -DT - 8, 75, -DT - 1, (x, y) => C(y === -DT - 8 ? 7 : y > -DT - 6 && y < -DT - 3 ? 7 : x < 71 ? 11 : 10)); // noodle cup
    for (let i = 0; i < 6; i++) b(79, -DT - 1 - i * 2, 90 - (i & 1), -DT - i * 2, (x, y) => C(y & 1 ? 7 : (i % 3 ? 5 : 19))); // paperwork
    fillPoly(set, [[28, -DT - 1], [35, -DT - 1], [34, -DT - 2], [29, -DT - 2]], C(o.phone ? 35 : 1)); if (o.phone) b(30, -DT - 2, 34, -DT - 2, C(34)); });
  const B4 = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], step3 = (v, cs, x, y) => C(cs[clamp(Math.floor(v + B4(x, y)), 0, cs.length - 1)]);
  function officeBack(o = {}) { // the empty office at two in the morning
    const r = makeRng(21), put = (x, y, c) => dot(x, y, c), b = boxOf(put), blocks = []; for (let x = 0; x < 330; x += 12 + r() * 14) blocks.push([x, 34 + r() * 44, 12 + r() * 14, r() * 9999 | 0]);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { if (y < 118) dot(x, y, step3(1.1 - y / 140 - Math.abs(x - 170) / 500, [1, 1, 16, 2], x, y)); else dot(x, y, (y - 118) % 13 === 0 || (x + (y - 118) * (x < 160 ? 1 : -1) * 0.8 + 400 | 0) % 34 === 0 ? C(1) : step3(0.9 - Math.hypot((x - 176) / 130, (y - 156) / 40), [16, 2, 17], x, y)); }
    for (const [wx, ww] of [[14, 84], [104, 84], [194, 84]]) { b(wx - 2, 14, wx + ww + 1, 97, C(3)); for (let y = 16; y < 95; y++) for (let x = wx; x < wx + ww; x++) { let c = step3((y - 16) / 34, [16, 17, 17, 18], x, y); for (const [bx, by, bw, sd] of blocks) if (x >= bx && x < bx + bw && y > by) { const u = x - bx | 0, v = y - by | 0; c = C(1); if (u % 4 === 1 && v % 5 === 2 && ((sd + (u >> 2) * 7 + (v / 5 | 0) * 13) % 11 < 3)) c = C(sd % 3 ? 14 : 13); } dot(x, y, c); }
      b(wx + ww / 2 - 1, 16, wx + ww / 2, 94, C(3)); b(wx - 3, 96, wx + ww + 2, 98, (x, y) => C(y === 96 ? 19 : 2)); }
    for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y < 76) dot(256 + x, 33 + y, C((x + 3) ** 2 + (y - 1) ** 2 < 5 || (x - 4) ** 2 + (y + 3) ** 2 < 3 ? 5 : x + y > 6 ? 5 : 6)); // moon
    for (let i = 0; i < 26; i++) { const x = 16 + r() * 260 | 0, y = 17 + r() * 16 | 0; if (S32[y * LW + x] === C(16) || S32[y * LW + x] === C(17)) dot(x, y, C(5)); }
    for (const x of [10, 74, 236]) { b(x, 104, x + 50, 106, C(17)); b(x, 107, x + 50, 121, (a, y) => C(a % 25 === 0 ? 1 : 16)); b(x + 14, 90, x + 30, 101, (a, y) => C(a === x + 14 || y === 90 ? 17 : 1)); b(x + 21, 102, x + 23, 103, C(17)); b(x + 36, 98, x + 42, 103, C(2)); } // the others went home
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = Math.hypot(x, y); if (d < 10.4) dot(299 + x, 40 + y, C(d > 8.6 ? 0 : d > 7.4 ? 13 : 7)); } for (let k = 0; k < 12; k++) dot(299 + Math.sin(k / 12 * TAU) * 6, 40 - Math.cos(k / 12 * TAU) * 6, C(3)); for (let i = 0; i < 6; i++) dot(299, 40 - i, C(0)); for (let i = 0; i < 4; i++) { dot(299 + i * 0.87, 40 - i * 0.5, C(8)); dot(299 + i * 0.87, 41 - i * 0.5, C(8)); } // two o'clock
    b(289, 58, 309, 84, (x, y) => C(y < 65 ? 10 : x === 289 || x === 309 || y === 84 ? 5 : 7)); ['###..#.', '..#.##.', '.##..#.', '..#..#.', '###.###'].forEach((g, j) => [...g].forEach((c, i) => { if (c === '#') b(293 + i * 2, 69 + j * 2, 294 + i * 2, 70 + j * 2, C(10)); })); // the tear-off calendar
    b(292, 128, 306, 140, (x, y) => C(x < 296 ? 11 : 10)); for (const [a, h] of [[-5, 24], [-2, 32], [1, 27], [4, 34], [6, 20]]) for (let k = 0; k < h; k++) { const w = k > h - 6 ? (h - k) / 4 : 1.6; for (let x = -w; x <= w; x++) dot(299 + a + a * k * 0.03 + x, 127 - k, C(Math.abs(x) > 1 ? 23 : k % 5 < 2 ? 21 : 22)); }
    const dim = o.dark || 0, sx = FX + 58, sy = FY - 40; for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const i = y * LW + x, v = S32[i]; if (!o.dead && y > 98) { const d = Math.hypot((x - sx + 26) / 62, (y - sy - 18) / 40); if (d + B4(x, y) * 0.5 < 0.9) { const k = [[1, 2], [2, 3], [16, 18], [17, 18], [3, 4]].find(p => C(p[0]) === v); if (k) S32[i] = C(k[1]); } } if (dim > B4(x, y) && y > 98) S32[i] = (v >>> 1 & 0x7f7f7f | 0xff000000) >>> 0; }
  }
  function forestBack() { // first light in the bamboo, where the map begins
    const r = makeRng(9); for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) dot(x, y, y < 122 ? step3(y / 30 + Math.sin(x * 0.03) * 0.3, [22, 23, 23, 6, 6], x, y) : step3(1.1 + Math.sin(x * 0.07 + y * 0.1) * 0.5 - Math.abs(x - 170) / 260 - (y - 122) / 70, [20, 21, 22, 23], x, y));
    const cane = (x0, w, cs, base, seg, lean) => { const top = -4, off = r() * seg; for (let y = top; y < base; y++) { const x = x0 + (base - y) * lean, node = Math.floor(y + off) % seg; for (let u = -w; u <= w; u++) dot(x + u, y, C(node === 0 ? cs[0] : node === 1 ? cs[2] : u < -w * 0.3 ? cs[2] : u < w * 0.5 ? cs[1] : cs[0])); } };
    const leaf = (x, y, n, d, c) => { for (let k = 0; k < n; k++) for (let v = 0; v <= (k > 1 && k < n - 2 ? 1 : 0); v++) dot(x + k * d, y + k * 0.55 + v, C(c)); };
    for (let i = 0; i < 26; i++) cane(i * 13 + r() * 9, 1, [22, 22, 23], 122, 15, (r() - 0.5) * 0.06); for (let y = 84; y < 126; y++) for (let x = 0; x < LW; x++) if (B4(x, y) < 0.75 - Math.abs(y - 108) / 26 + Math.sin(x * 0.05) * 0.2) dot(x, y, C(6)); // mist
    for (let i = 0; i < 15; i++) cane(4 + i * 22 + r() * 10, 2, [20, 21, 22], 128 + r() * 6, 19, (r() - 0.5) * 0.07); for (const [x, l] of [[10, .05], [34, -.02], [62, .03], [262, -.03], [287, .04], [312, -.04]]) cane(x, 4, [20, 22, 23], 146 + r() * 14, 25, l);
    for (let i = 0; i < 150; i++) { const x = r() * LW, y = r() * 46 * (Math.abs(x - 165) / 200 + 0.45); leaf(x, y, 7 + r() * 6, r() < 0.5 ? -1 : 1, [20, 21, 22, 22, 23][r() * 5 | 0]); }
    for (let i = 0; i < 150; i++) { const x = r() * LW, y = 128 + r() * 50, c = C(r() < 0.6 ? 21 : 23); dot(x, y, c); dot(x + 1, y - 1, c); dot(x - 1, y - 1, c); } for (let i = 0; i < 22; i++) { const x = r() * LW, y = 130 + r() * 46, c = C([7, 15, 11][r() * 3 | 0]); dot(x, y, c); dot(x + 1, y, c); }
  }
  function closeUp(on) { // the phone wakes before he does
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const n = Math.floor(y / 36), v = y % 36, grain = (v + Math.floor(Math.sin(x * 0.018 + n * 2) * 3)) % 9 === 4 && (x + n * 47) % 120 < 74; dot(x, y, v === 0 ? C(24) : grain ? C(24) : step3(1.5 - Math.abs(x - 200) / 210, [24, 25, 25, 26], x, y)); }
    const glow = (cx, cy, R) => { for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const d = Math.hypot(x - cx, (y - cy) * 1.15); if (1 - d / R > B4(x, y)) dot(x, y, C(d < R * 0.5 && 1 - d / R > B4(x + 1, y + 2) + 0.35 ? 33 : 33)); } }; if (on) glow(222, 92, 100);
    const set = dot, L = [[188, 36], [246, 26], [268, 140], [210, 152]]; fillPoly(set, L.map(([x, y]) => [x + 3, y + 6]), C(0)); fillPoly(set, [[186, 33], [248, 23], [272, 143], [208, 156]], C(0)); fillPoly(set, L, C(2)); const Q = [[193, 41], [243, 32], [263, 135], [213, 145]]; fillPoly(set, Q, (x, y) => C(!on ? 1 : y % 4 === 0 ? 33 : 32));
    if (on) {
    const at = (u, v) => [193 + 50 * u + 20 * v, 41 - 9 * u + 104 * v], bar = (u0, u1, v0, v1, c) => fillPoly(set, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], C(c)); bar(.1, .9, .06, .12, 34); bar(.1, .9, .68, .7, 33); bar(.1, .75, .75, .78, 35); bar(.1, .6, .82, .85, 34); bar(.1, .8, .89, .92, 33);
    const [ex, ey] = at(.5, .4); for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) { const d = Math.hypot(x, y); if (d < 17 && d > 13.6) dot(ex + x, ey + y, C(34)); } for (const s of [-1, 1]) for (let y = -4; y <= 1; y++) for (let x = 0; x < 4; x++) dot(ex + s * 6 + x - 2, ey + y, C(35)); for (let x = -7; x <= 7; x++) { const y = 7 - (x * x) / 14; dot(ex + x, ey + y, C(35)); dot(ex + x, ey + y + 1, C(35)); }
    }
    // his sleeve, his hair, and one hand still reaching for the phone
    const ink = [[-1, 0], [1, 0], [0, -1], [0, 1]], blob = (cx, cy, rx, ry, cs, wob = 0) => { const f = (x, y) => { const a = Math.atan2(y - cy, x - cx), k = 1 + wob * Math.abs(Math.sin(a * 6.5)); return Math.hypot((x - cx) / rx, (y - cy) / ry) / k; }; for (let y = cy - ry * 1.3 | 0; y < cy + ry * 1.3; y++) for (let x = cx - rx * 1.3 | 0; x < cx + rx * 1.3; x++) { const q = f(x, y); if (q < 1) { const l = -(x - cx) / rx * 0.5 - (y - cy) / ry * 0.8; dot(x, y, step3(1 + l * 1.3, cs, x, y)); } else if (ink.some(([a, b]) => f(x + a, y + b) < 1 || f(x + a * 2, y + b * 2) < 1)) dot(x, y, C(0)); } };
    const sleeve = [[-4, 118], [60, 112], [122, 116], [150, 126], [150, 152], [118, 164], [40, 184], [-4, 184]]; fillPoly(set, sleeve.map(([x, y]) => [x, y + 5]), C(24)); fillPoly(set, sleeve.map(([x, y]) => [x + (x > 60 ? 2 : 0), y + (y < 140 ? -2 : 2)]), C(0)); fillPoly(set, sleeve, (x, y) => step3(2.7 - (y - 112) / 34 + Math.sin(x * 0.16 + y * 0.09) * 0.4 - Math.max(0, 40 - x) / 40, [4, 5, 6, 7], x, y));
    blob(166, 139, 19, 11, [29, 30, 31]); for (const [x, y, l] of [[180, 131, 13], [184, 138, 14], [182, 145, 11]]) blob(x, y, l, 4, [29, 30, 31]); blob(168, 128, 8, 4, [29, 30, 31]);
    fillPoly(set, [[138, 122], [153, 124], [153, 154], [138, 158]], (x, y) => C(x < 140 || x > 151 ? 5 : 7)); blob(62, 82, 46, 42, [30, 30, 31]); { const tuft = [[-8, 14], [20, 8], [30, 20], [44, 3], [56, 17], [76, 7], [80, 24], [102, 22], [97, 39], [114, 48], [102, 58], [112, 74], [98, 78], [96, 92], [84, 88], [70, 104], [58, 100], [40, 112], [20, 104], [-8, 116]]; fillPoly(set, tuft.map(([x, y]) => [x + (x > 40 ? 3 : 0), y + (y < 60 ? -3 : 3)]), C(0)); fillPoly(set, tuft, (x, y) => step3(1.6 - Math.hypot((x - 58) / 62, (y - 40) / 60) * 1.3 + (Math.sin(Math.atan2(y - 60, x - 44) * 13) > 0.55 ? 0.7 : 0), [1, 1, 2, 3], x, y)); } blob(94, 98, 5, 7, [29, 30, 30]);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (x < 60 && B4(x, y) > x / 60 + 0.25 || y < 14 && B4(x, y) > y / 14 + 0.2) S32[y * LW + x] = (S32[y * LW + x] >>> 1 & 0x7f7f7f | 0xff000000) >>> 0;
  }
  const shot = {}, bake = (k, f) => shot[k] || (f(), shot[k] = S32.slice()), pics = {}, once = (k, f) => pics[k] || (pics[k] = f());
  function cast(man, o) { // chair, man, desk
    for (let j = -5; j <= 5; j++) for (let i = -70; i <= 70; i++) if (i * i / 4900 + j * j / 25 < 1) { const k = (FY + j) * LW + FX + 42 + i, v = S32[k]; S32[k] = (v >>> 1 & 0x7f7f7f | 0xff000000) >>> 0; }
    stamp(once('chair', chairPic), FX, FY); stamp(once(man, () => manPic(man)), FX, FY); stamp(once('desk' + (o.screen || 0) + (o.phone || 0), () => deskPic(o)), FX + 9, FY);
  }
  function zzz(t) { for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1; if (t * 0.55 < 1 - i / 3) continue; const g = u < 0.4 ? ['####', '..#.', '.#..', '####'] : ['######', '....#.', '...#..', '..#...', '.#....', '######'], X = FX + 34 + u * 16 + Math.sin(u * 9) * 2, Y = FY - 42 - u * 24; if (u < 0.9) g.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') dot(X + x, Y + y, C(u > 0.7 ? 5 : 7)); })); } }
  let far = null; // how far each dot is from the phone, so the forest spreads from it
  function crossing(p) {
    const a = bake('dead', () => officeBack({ dead: true })), b = bake('forest', forestBack);
    if (!far) { far = new Float32Array(LW * LH); for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) far[y * LW + x] = Math.hypot(x - FX - 40, (y - FY + 26) * 1.2) / 200 + (B4(x, y) - 0.5) * 0.16 + Math.sin(Math.floor(y / 4) * 7.7) * 0.03; }
    for (let i = 0; i < LW * LH; i++) { const e = far[i] - p; S32[i] = e > 0.045 ? a[i] : e > 0 ? C(e > 0.022 ? 33 : 34) : e > -0.012 ? C(35) : b[i]; }
  }
  const PANELS = [
    { time: () => tune.introType, draw(t) { S32.set(bake('night', officeBack)); cast(Math.floor(t * 7) % 3 ? 'type' : 'type2', { screen: 1 }); showLow(lowImg); const s = '2 giờ sáng. Hạn nộp: hôm qua.', w = 340; pbox(W / 2 - w / 2, 640, w, 48, RAMP.ink[1], RAMP.gold[1]); ptext(s, W / 2, 664, 18, RAMP.paper[2], 'center', SM); },
      update(t, dt) { if (Math.floor(t * 7) !== Math.floor((t - dt) * 7) && Math.floor(t * 7) % 5 < 4) noise(0.02, 0.05, 2600, 'sfx', 0, 'bandpass'); } },
    { time: () => tune.introSleep, enter() { bake('dead', () => officeBack({ dead: true })); }, draw(t) { S32.set(t < 0.55 ? bake('night', officeBack) : bake('dark', () => officeBack({ dark: 0.35 }))); cast(t < 0.55 ? 'nod' : 'slump', { screen: 1 }); if (t > 0.55) zzz(t - 0.55); showLow(lowImg); },
      update(t, dt) { if (t >= 0.55 && t - dt < 0.55) SFX.mo(); } },
    { time: () => tune.introPhone, enter() { bake('forest', forestBack); }, draw(t) { const on = t > 0.4; S32.set(on ? bake('phone', () => closeUp(true)) : bake('phoneOff', () => closeUp(false)));
        if (on) { const n = Math.floor(t * 9); [[62, 70, 6], [104, 84, -7], [121, 50, 5]].forEach(([y0, w, d], i) => { if ((n + i) % 4 > 1) return; const y = y0 + (n * 7 + i * 5) % 11, row = S32.slice(y * LW, (y + 3) * LW); for (let j = 0; j < 3; j++) for (let x = 190; x < 190 + w; x++) S32[(y + j) * LW + x + d] = row[j * LW + x]; for (let x = 0; x < 12; x++) dot(190 + w + x, y + 1, hex32(GLITCH)); }); }
        showLow(lowImg); if (on) ptext('Ting!', 1010, 80, 34, RAMP.sys[3], 'center', { k: 2 }); },
      update(t, dt) { if (t >= 0.4 && t - dt < 0.4) { tone(1568, 0.5, 'sine', 0.2); tone(2093, 0.7, 'sine', 0.14, 'sfx', 0.09); SFX.glitch(); } } },
    { time: () => tune.introCross, enter() { SFX.sweep(); }, draw(t) { const u = clamp(t / tune.introCross, 0, 1); crossing(u * u * 0.6 + u * 0.75 - 0.06); cast('slump', { phone: 1 }); showLow(lowImg); } },
    { time: () => tune.introWake, enter() { setMusic('map'); say(HELLO[0]); }, draw(t) { S32.set(bake('forest', forestBack)); cast(t < 0.35 ? 'slump' : 'wake', { phone: 1 }); showLow(lowImg); drawSys(); }, update(t, dt) { sysUpdate(dt); } },
  ];
  return { PANELS };
})();
// ==== CH1 KET: the ending, same panel shape as INTRO.PANELS ====
const ENDING = (() => {
  const B4 = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], hx = a => a.map(hex32), band = (v, cs, x, y) => cs[clamp(Math.floor(v + B4(x, y)), 0, cs.length - 1)], ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const kept = {}, once = (k, f) => kept[k] || (kept[k] = f()), bake = (k, f) => kept[k] || (f(), kept[k] = S32.slice());
  const RIDGE = [[-64, 0], [-46, 7], [-37, 16], [-29, 18], [-24, 14], [-15, 17], [-7, 30], [0, 32], [5, 27], [10, 18], [17, 20], [23, 28], [29, 26], [35, 13], [47, 7], [66, 0]], tanVien = (x, c, k) => { const u = (x - c) / k; for (let i = 0; i + 1 < RIDGE.length; i++) { const [a, p] = RIDGE[i], [b, q] = RIDGE[i + 1]; if (u >= a && u < b) return (p + (q - p) * (u - a) / (b - a)) * k; } return 0; }; // the three heads of Tản Viên mountain
  const poly = (set, P, c) => { const ys = P.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); for (let x = a; x <= b; x++) set(x, y, C(typeof c === 'number' ? c : c[(x - a) / Math.max(1, b - a) < 0.3 ? 2 : (x - a) / Math.max(1, b - a) < 0.72 ? 1 : 0])); } } };
  const limb = (set, pts, w, cs) => { for (let pass = 0; pass < 2; pass++) for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; if (!pass) { for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (u * u + v * v <= w * w + 0.3) set(x + u, y + v, C(u + v > w * 0.6 ? cs[0] : cs[1])); } else set(x - w * 0.6, y - w * 0.4, C(cs[2])); } } };
  const knee = (a, b, l, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l * 2 - 0.1), g = Math.atan2(dy, dx) + s * Math.acos(clamp(d / 2 / l, -1, 1)); return [a[0] + Math.cos(g) * l, a[1] + Math.sin(g) * l]; };
  const SKIN = [29, 30, 31], SHADE = [28, 29, 30];
  const HEADS = { // seen from three quarters, looking right
    duc: ['...KK.....', '..KjjK....', '..KKKKK...', '.KjjjKKKK.', 'KjjjKKKKK.', 'NnbbbbbBBB', 'KKKdssSSSS', 'KKdsKKSKKs', 'KKdssKSKSs', '.KddsssSSs', '..ddssKKs.', '...dddss..'],
    man: ['..KK......', '.KjjK.....', '..KKKKK...', '.KjjjKKKK.', 'KjjKKKKKSs', 'KKKdssSSSS', 'KKdssKSKSs', '.KdddsSSSs', '..ddssKKs.', '...dddss..'],
    old: ['..vw......', '.vwWv.....', '..vwwww...', '.vwWWwwvv.', 'vwwwvvvssS', 'uvvdssSSSS', 'uvdssKSKSs', '.vdddsSSSs', '..dvwWWWw.', '...vwwWw..', '....vwv...'],
    hat: ['......Y.......', '.....YOo......', '....YOOoo.....', '..YYOOOooop...', '.YOOOOoooooPp.', 'YYOOoooooopPPP', '...KdssSSSs...', '...KdsKSKSs...', '...KdddSSSs...', '...KKddKKs....', '....KKdds.....'] };
  const headOn = (set, k, x, y) => HEADS[k].forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(x + i, y + j, C(HAND.LEG[c])); }));
  const basket = (set, x, y, full) => { for (let k = 1; k < 9; k++) { set(x - k * 0.5, y - 14 + k * 1.1, C(26)); set(x + k * 0.5, y - 14 + k * 1.1, C(24)); } if (full) for (let j = -3; j <= 0; j++) for (let i = -5 - j; i <= 5 + j; i++) set(x + i, y - 4 + j, C(j < -1 ? 27 : i < 0 ? 26 : 25)); for (let j = -4; j <= 2; j++) { const w = 5.5 - (j > 0 ? j * 0.8 : 0); for (let i = -w; i <= w; i++) set(x + i, y + j, C(j === -4 ? 15 : (Math.round(i) + 20 >> 1) + (j + 8 >> 1) & 1 ? (i < 0 ? 14 : 13) : i < 1 ? 13 : 12)); } };
  // one worker, foot at (0, 0), looking right. o: head, cloth, top (a bodice), how ('carry' with frame f 0-3, 'ram' f 0-1, 'dig' f 0-1)
  function worker(o) { return paint(72, 66, 36, 58, C(0), set => {
    const f = o.f, big = o.big ? 2 : 0; let hip, neck, fa, fb, ha, hb;
    if (o.how === 'carry') { const bob = f & 1; hip = [0, -17 - big - bob]; neck = [2, -31 - big * 2 - bob]; [fa, fb] = [[[8, 0], [-8, -1]], [[2, 0], [-4, -4]], [[-7, -1], [8, 0]], [[-3, -4], [2, 0]]][f]; ha = [10, -29 - big * 2 - bob]; hb = [-4, -27 - big * 2 - bob]; }
    else if (o.how === 'ram') { hip = [0, -15 - f * 2]; neck = [4 - f, -28 - f * 3]; fa = [6, 0]; fb = [-6, 0]; ha = [13, -20 - f * 7]; hb = [13, -26 - f * 7]; }
    else { hip = [-3, -16]; neck = f ? [3, -30] : [9, -25]; fa = [7, 0]; fb = [-8, 0]; ha = f ? [13, -34] : [19, -15]; hb = f ? [8, -29] : [14, -18]; }
    const L = 9.6 + big, sh = [neck[0] - 1, neck[1] + 4];
    if (o.how === 'carry') { basket(set, -21, -7 - big + (f & 1) + (f === 2 ? 1 : 0), o.full); }
    limb(set, [sh, knee(sh, hb, 6.5 + big / 2, 1), hb], 1.5, SHADE); // the far arm, the far leg
    limb(set, [hip, knee(hip, fb, L, -1), fb], 2, SHADE); limb(set, [fb, [fb[0] + 4, fb[1]]], 1.1, [24, 28, 29]);
    if (o.how === 'dig') { const [a, b] = [hb, ha], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d; for (let k = -8; k < 20; k++) { set(ha[0] + ux * k, ha[1] + uy * k, C(26)); set(ha[0] + ux * k, ha[1] + uy * k + 1, C(24)); } const ex = ha[0] + ux * 19, ey = ha[1] + uy * 19; for (let j = 0; j < 7; j++) for (let i = -2; i <= 2 - (j > 4 ? 1 : 0); i++) set(ex - uy * 0 + i - j * 0.3, ey + j, C(i < 0 ? 15 : i < 1 ? 14 : 12)); }
    limb(set, [hip, knee(hip, fa, L, -1), fa], 2.2, SKIN); limb(set, [fa, [fa[0] + 4, fa[1]]], 1.1, [25, 29, 30]); if (o.mud) for (const g of [fa, fb]) for (let j = -5; j <= 0; j++) for (let i = -2; i <= 2; i++) if (gdHash(i + g[0], j, 3) < 0.55) set(g[0] + i - 0.4, g[1] + j, C(25));
    const wide = 5.5 + big * 0.7; poly(set, [[neck[0] - wide, neck[1] + 2], [neck[0] + wide, neck[1] + 2], [neck[0] + wide - 0.5, neck[1] + 8], [hip[0] + 4, hip[1] + 1], [hip[0] - 4, hip[1] + 1], [neck[0] - wide - 0.5, neck[1] + 7]], o.top || SKIN);
    if (!o.top) { const mx = neck[0] + 1.5, my = neck[1] + 7; for (let i = -3; i <= 3; i++) set(mx + i, my + (Math.abs(i) > 1 ? 0 : 0), C(29)); for (let k = 0; k < 5; k++) set(mx + (hip[0] - neck[0]) * k / 14, my + 1 + k, C(29)); if (o.mark) for (const [i, j] of [[-3, -3], [-2, -4], [-1, -3], [-2, -2], [3, -3], [4, -4], [5, -3], [4, -2]]) set(mx + i, my + j, C(17)); }
    const c = o.cloth, sk = o.skirt ? 9 : 5; poly(set, [[hip[0] - 5, hip[1] - 1], [hip[0] + 5, hip[1] - 1], [hip[0] + 6, hip[1] + sk], [hip[0] - 6, hip[1] + sk]], c); poly(set, [[hip[0] + 1, hip[1]], [hip[0] + 5, hip[1]], [hip[0] + 5, hip[1] + sk + 4], [hip[0] + 1, hip[1] + sk + 3]], [c[0], c[1], c[2]]); for (let i = -5; i <= 5; i++) { set(hip[0] + i, hip[1] - 2, C(o.sash)); set(hip[0] + i, hip[1] - 1, C(o.sash - 1)); }
    if (o.how === 'carry') { const y = neck[1] + 1; for (let x = -23; x <= 25; x++) { const e = Math.abs(x - 1) / 24, s = y + e * e * 3; set(x, s, C(27)); set(x, s + 1, C(25)); } }
    if (o.how === 'ram') { const by = f ? -9 : -1; for (let y = by - 34; y <= by; y++) { const w = y > by - 13 ? 3 : 1; for (let x = -w; x <= w; x++) set(16 + x, y, C(y === by - 13 || y === by - 3 ? 14 : x < -w * 0.3 ? 27 : x < w * 0.5 ? 26 : 24)); } }
    headOn(set, o.head, neck[0] - (o.head === 'hat' ? 7 : 5), neck[1] - (HEADS[o.head].length - 2)); limb(set, [sh, knee(sh, ha, 6.8 + big / 2, o.how === 'carry' ? 1 : 1), ha], 1.7, SKIN);
    if (o.how === 'carry') basket(set, 23, -7 - big - (f & 1), o.full);
  }); }
  const PEOPLE0 = { duc: { head: 'duc', cloth: [16, 17, 18], sash: 19, big: 1, mark: 1, mud: 1 }, man: { head: 'man', cloth: [8, 9, 10], sash: 14, mud: 1 }, wife: { head: 'hat', cloth: [24, 25, 26], top: [4, 5, 6], sash: 11, skirt: 1 }, old: { head: 'old', cloth: [4, 5, 6], sash: 26, mud: 1 }, girl: { head: 'hat', cloth: [16, 17, 18], top: [8, 9, 10], sash: 14, skirt: 1 } };
  const man = (k, how, f, full = 1) => once(`man ${k} ${how} ${f} ${full}`, () => worker({ ...PEOPLE0[k], how, f, full }));
  const shadeAt = (x, y, w) => { for (let j = -2; j <= 2; j++) for (let i = -w; i <= w; i++) if (i * i / w / w + j * j / 5 < 1) { const X = Math.round(x + i), Y = Math.round(y + j); if (X >= 0 && X < LW && Y >= 0 && Y < LH) S32[Y * LW + X] = (S32[Y * LW + X] >>> 1 & 0x7f7f7f | 0xff000000) >>> 0; } };

  // ---- 0. The dike at dawn
  const DAWN = hx(['#2E3A66', '#4C4A74', '#7E5878', '#B56C70', '#DD8E68', '#F2B874', '#FBDD9C']), EARTH = hx(['#3A2018', '#5E3822', '#86542F', '#AD7540', '#D2A05A']), dikeY = x => 104 + Math.sin(x * 0.04) * 1.2 + (x > 236 ? (x - 236) * 0.9 : 0);
  function dikeBack() {
    const set = dot, n = gdNoise(41, 9), wide = gdNoise(42, 40), sun = [70, 58];
    for (let y = 0; y < 72; y++) for (let x = 0; x < LW; x++) { const cloud = wide(x * 0.7, y * 5) > 0.62 && y > 12 && y < 52, d = Math.hypot((x - sun[0]) / 2.1, y - sun[1]); set(x, y, band(y / 10.5 - 0.5 + Math.max(0, 1.6 - d / 22) + (cloud ? 0.75 : 0), DAWN, x, y)); }
    for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const d = Math.hypot(x, y); if (d < 12.4) set(sun[0] + x, sun[1] + y, d < 10.6 ? C(7) : C(15)); }
    for (let x = 0; x < LW; x++) { const far = Math.max(tanVien(x, 184, 1.12), 5) + n(x, 3) * 3; for (let y = 72 - far; y < 73; y++) set(x, y, hex32(y < 72 - far + 2 ? '#A06A7A' : y > 64 && B4(x, Math.round(y)) < (y - 64) / 12 ? '#A06A7A' : '#75587A')); const near = 4 + n(x * 0.5, 9) * 9 + (x > 230 ? (x - 230) * 0.05 : 0); for (let y = 73 - near; y < 74; y++) set(x, y, hex32(y < 74 - near ? '#6E5470' : '#4A4260')); }
    for (let y = 74; y < 116; y++) for (let x = 0; x < LW; x++) { const s = Math.sin(y * 1.9 + Math.sin(x * 0.045 + y) * 1.4), d = Math.abs(x - sun[0]) / (10 + (y - 74) * 0.9); set(x, y, band((d < 1 ? 5.2 : 4.1 - (y - 74) / 15 - Math.min(1.2, d * 0.13)) + (s > 0.72 ? 1 : s < -0.75 ? -0.8 : 0) - 0.4, DAWN, x, y)); }
    // the knoll where the king stands
    for (let x = 246; x < LW; x++) { const top = 77 + Math.max(0, 278 - x) ** 1.45 * 0.32 + Math.sin(x * 0.3) * 0.8; for (let y = Math.round(top); y < 152; y++) { const d = y - top; set(x, y, d < 1.5 ? hex32('#D9B45E') : d < 4 ? hex32('#8A9A48') : band(2.6 - d / 13 + n(x, y) * 1.2, hx(['#22382F', '#30503A', '#4C6B3E', '#6F8644']), x, y)); } }
    stamp(once('knollTree', () => treePic(3)), 311, 84);
    for (let y = 126; y < LH; y++) for (let x = 0; x < LW; x++) if (x < 262 || y > 151) set(x, y, EARTH[1]);
    // the dike: a trodden crown, rammed courses down its face, stakes and wattle at its foot
    for (let x = 0; x < 292; x++) { const top = Math.round(dikeY(x)), foot = 146 + Math.sin(x * 0.05) * 2; for (let y = top - 4; y < foot; y++) { const d = y - top, wv = Math.sin(x * 0.05) * 1.5 + (n(x * 0.6, 7) - 0.5) * 3, course = Math.floor((d + wv) / 6), q = (d + wv) / 6 - course, k = n(x * 0.55, y);
        set(x, y, d < -3 ? hex32('#F6D48C') : d < 0 ? EARTH[4] : d < 1.5 ? EARTH[3] : q < 0.17 && gdHash(x >> 2, course, 6) < 0.72 ? EARTH[1] : EARTH[clamp(Math.floor(3.5 - course * 0.42 + (k - 0.5) * 1.6 + (q < 0.38 ? 0.6 : 0)), 1, 4)]); } }
    for (let x = 2; x < 250; x += 11) { const y0 = 126 + (x * 7 % 5), h = 24; for (let k = 0; k < h; k++) { const w = k < 2 ? 0 : 1; for (let i = -w; i <= w + 0; i++) set(x + i, y0 + k, C(i < 0 ? 15 : i ? 25 : 13)); if (k % 8 === 5) { set(x - 1, y0 + k, C(26)); set(x, y0 + k, C(26)); } } } for (let x = 0; x < 250; x++) for (let r = 0; r < 4; r++) { const y = 133 + r * 3 + ((x / 11 | 0) + r & 1 ? 0 : 1); if ((x + 9) % 11 > 2) { set(x, y, C(13)); set(x, y + 1, C(24)); } }
    // the borrow pit in front
    for (let y = 144; y < LH; y++) for (let x = 0; x < LW; x++) { const edge = 147 + Math.sin(x * 0.05) * 2 + n(x, 5) * 3; if (y < edge) continue; set(x, y, y < edge + 1.5 ? EARTH[3] : band(2.5 - (y - 150) / 17 + (n(x, y * 2) - 0.5) * 2, EARTH, x, y)); }
    for (const [cx, cy, rx] of [[118, 156, 17], [206, 155, 13], [296, 170, 18]]) for (let j = -3; j <= 3; j++) for (let i = -rx; i <= rx; i++) { const e = i * i / rx / rx + j * j / 10; if (e < 1) set(cx + i, cy + j, e > 0.72 && j < 0 ? EARTH[0] : DAWN[j < 0 ? 3 : j === 1 && Math.abs(i) < rx * 0.6 ? 5 : 4]); } // rain still lying in the hollows
    for (const [x, y] of [[276, 158], [289, 161]]) for (let j = -9; j <= 0; j++) for (let i = -9; i <= 9; i++) if (Math.abs(i) < 9.5 + j * 0.9) set(x + i, y + j, i < -2 - j * 0.3 ? EARTH[3] : i < 4 ? EARTH[2] : EARTH[1]);
    // the king, far off, not moving
    const K = ['..kRkWkRk..', '..WRWWWRW..', '...yYYYy...', '...KsSsK...', '...KsssK...', '..krMyMrk..', '.krRryrrmk.', '.krRryrrmk.', '.krRryrrmk.', '.krRryrrmk.', 'krRrryrrrmk', 'krRrryrrrmk', 'yYyyyyyyygg']; K.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') set(282 + i, 66 + j, C(HAND.LEG[c])); }));
  }
  function drawDike(t) {
    S32.set(bake('dike', dikeBack));
    for (let i = 0; i < 26; i++) { const y = 76 + i, w = 3 + i * 0.35, p = Math.sin(t * 2.2 + i * 1.9), x = 70 + Math.sin(i * 2.7 + t * 0.7) * w; if (p > -0.2 && y < 99) for (let q = -w * p; q <= w * p; q++) dot(x + q, y, C(p > 0.6 ? 7 : 15)); }
    for (let i = 0; i < 9; i++) { const x = (110 + i * 27 + t * 3) % 230, y = 80 + (i * 7) % 18; for (let q = 0; q < 6; q++) dot(x + q, y, DAWN[5]); }
    const walkers = [['girl', 118, 1, 0.3, -1, 11.5], ['old', -20, 1, 0.1, 1, 11.5], ['man', 36, 1, 0.55, 1, 11.5], ['duc', 92, 1, 0, 1, 11.5], ['wife', 147, 1, 0.7, 1, 11.5]];
    const ram = Math.floor(t * 1.5) & 1 && (t * 1.5) % 1 < 0.8 ? 1 : 0;
    { const x = 224, y = Math.round(dikeY(x)) - 1; shadeAt(x + 4, y, 15); stamp(man('man', 'ram', ram), x, y); stamp(man('old', 'ram', ram), x + 32, y + 3, { flip: true }); if (!ram) for (let i = 0; i < 7; i++) { const u = (t * 1.5) % 1; dot(x + 16 + (i - 3) * (2 + u * 4), y - 1 - u * 4 * (1 - Math.abs(i - 3) / 4), EARTH[4]); dot(x + 17 + (i - 3) * (2 + u * 4), y - 1 - u * 4 * (1 - Math.abs(i - 3) / 4), EARTH[3]); } }
    for (const [k, x0, full, ph, dir, v] of walkers.slice(1)) { const x = Math.round(x0 + t * v), y = Math.round(dikeY(Math.min(x, 230))) - 1, f = Math.floor(t * 4.6 + ph * 4) & 3; if (x > 188 && k === 'wife') { shadeAt(188, y, 17); stamp(man(k, 'carry', 1, 1), 188, y); continue; } shadeAt(x, y, 17); stamp(man(k, 'carry', f, full), x, y, { flip: dir < 0 }); }
    const dig = (t * 0.9) % 1 < 0.45 ? 1 : 0; shadeAt(34, 169, 14); stamp(man('girl', 'dig', dig), 32, 169); if (!dig && (t * 0.9) % 1 < 0.7) for (let i = 0; i < 5; i++) { const u = ((t * 0.9) % 1 - 0.45) * 4; for (let q = 0; q < 2; q++) dot(56 + i * 3 + q, 164 - Math.sin(u * 3) * (3 + i % 3 * 2), EARTH[3]); }
    stamp(once('spare', () => paint(20, 24, 10, 18, C(0), set => basket(set, 0, -2, 1))), 72, 168);
    showLow(lowImg);
    const s = 'Dực đi đắp đê cùng dân. Không ai gọi là quan lang nữa.', w = 560; pbox(W / 2 - w / 2, 640, w, 48, RAMP.ink[1], RAMP.gold[1]); ptext(s, W / 2, 664, 18, RAMP.paper[2], 'center', SM);
  }

  // ---- 1. The land gives up its Khí Vận
  const DUSK = hx(['#141B38', '#1F2A50', '#3A3A66', '#654A70', '#9A5C68', '#CB7F5C', '#EDB066']), SKYWIN = [234, 34], HZ = 66;
  const streamAt = (u, sway) => { const a = 1 - u, X = a * a * a * 138 + 3 * a * a * u * 92 + 3 * a * u * u * 226 + u * u * u * SKYWIN[0], Y = a * a * a * 152 + 3 * a * a * u * 108 + 3 * a * u * u * 104 + u * u * u * SKYWIN[1]; return [X + Math.sin(u * 7 - sway * 2.6) * 3 * a * u * 4, Y]; };
  const HOMES = [[58, 96, 7], [76, 92, 6], [98, 95, 7], [40, 104, 9], [84, 106, 9], [186, 94, 6], [202, 91, 5], [262, 96, 7], [284, 93, 6], [300, 101, 9], [20, 118, 12], [62, 122, 13], [176, 112, 11], [256, 116, 12], [294, 124, 14], [44, 146, 19], [98, 152, 20], [272, 150, 21]];
  function landBack() {
    const set = dot, n = gdNoise(51, 11), wide = gdNoise(52, 46), grass = hx(['#16302C', '#21463A', '#34603F', '#557A42', '#7C9148']), rice = hx(['#5A4320', '#8A6526', '#B98A30', '#DDB04A']);
    for (let y = 0; y < HZ; y++) for (let x = 0; x < LW; x++) { const calm = x < 150 && y < 36; set(x, y, band(y / 10.5 - 0.35 + (!calm && y > 20 && wide(x * 0.6, y * 6) > 0.64 ? 0.7 : 0), DUSK, x, y)); }
    for (let x = 0; x < LW; x++) { const far = Math.max(tanVien(x, 86, 0.78), 4 + n(x * 0.4, 2) * 8); for (let y = Math.round(HZ - far); y <= HZ; y++) set(x, y, hex32(y < HZ - far + 1.5 ? '#8A5A72' : '#4E416A')); }
    const river = y => { const d = y - HZ; return [206 - Math.sin(d * 0.052) * 52 + d * 0.42, 2 + d * 0.21]; };
    for (let y = HZ; y < LH; y++) for (let x = 0; x < LW; x++) { const d = y - HZ + 3, u = (x - 160) / d * 26, v = 2300 / d, [rc, rw] = river(y), e = Math.abs(x - rc) / rw;
      if (e < 1) { const s = Math.sin(y * 1.7 + Math.sin(x * 0.07 + y * 0.5) * 1.6); set(x, y, e > 0.93 ? hex32('#D49A62') : band(5.4 - d / 21 + (s > 0.7 ? 1 : s < -0.7 ? -0.9 : 0), DUSK, x, y)); continue; }
      if (e < 1 + 2.4 / rw) { set(x, y, hex32('#8C6A42')); continue; }
      const gu = Math.floor(u / 17 + Math.floor(v / 26) * 0.4), gv = Math.floor(v / 26), fu = (u / 17 + gv * 0.4) - gu, fv = v / 26 - gv, field = gdHash(gu, gv, 8), bu = 1.3 / d * 26 / 17, bv = d > 14 ? 0.05 + 1.2 / d : 0.1;
      if (field < 0.52 && d > 5 && n(x * 0.3, y * 0.6) > 0.25) { if (fu < bu || fv < bv) set(x, y, grass[1]); else { const row = d > 24 ? y >> 1 : Math.floor(fv * 5), k = gdHash(d > 50 ? x >> 2 : x >> 1, row + gv * 9, 4); set(x, y, field < 0.36 ? rice[clamp((row & 1 ? 1 : 2) + (k > 0.8 ? 1 : 0) + (d < 20 ? 1 : 0) - (k < 0.15 ? 1 : 0), 0, 3)] : grass[row & 1 ? 2 : k > 0.6 ? 4 : 3]); } }
      else set(x, y, band(2.7 + (wide(x, y * 2) - 0.5) * 2.6 - d / 75, grass, x, y)); }
    const house = ([x, y, w]) => { for (let i = -w; i <= w; i++) for (let j = 0; j < 2 + w / 8; j++) { const X = Math.round(x + i + 2), Y = Math.round(y + j), k = Y * LW + X; if (X >= 0 && X < LW && Y < LH) S32[k] = (S32[k] >>> 1 & 0x7f7f7f | 0xff000000) >>> 0; }
      stamp(paint(w * 3 + 16, w * 3 + 16, (w * 3 + 16) >> 1, w * 3 + 8, C(0), s => { const b = Math.round(w * 0.62), st = Math.max(1, Math.round(w * 0.22)), wall = Math.round(w * 0.5); for (let i = -b; i <= b; i++) { for (let j = -st - wall; j < -st; j++) s(i, j, C(i % 4 === 0 ? 24 : 25)); s(i, -st, C(26)); if (i % Math.max(3, b - 1) === 0) for (let j = -st; j <= 0; j++) s(i, j, C(24)); } const dw = Math.max(1, w >> 3); for (let i = -dw; i <= dw; i++) for (let j = -st - wall + 1; j < -st; j++) s(i, j, C(j > -st - 3 ? 15 : 14));
        if (w > 11) gdThatch(s, w, -st - wall + 1, Math.round(w * 0.72), Math.round(w * 0.42), { seed: x, over: 0.74, birds: w > 17 }); else for (let i = -w; i <= w; i++) { const e = Math.abs(i) / w, top = Math.round(-st - wall - w * 0.62 - w * 0.5 * e ** 2.2), bot = -st - wall + 1 - Math.round(w * 0.2 * e ** 3); for (let j = top; j <= bot; j++) if (Math.abs(i) <= w * 0.76 + w * 0.24 * (bot - j) / (bot - top)) s(i, j, C(j === top ? 27 : (j - top) % 3 === 2 ? 25 : i < -w * 0.1 ? 14 : 13)); } }), x, y); };
    const bush = (x, y, r) => { const q = makeRng(Math.round(x * 13 + y * 7)); for (let i = -r; i <= r; i++) dot(x + i, y + 1, grass[0]); const tufts = []; for (let i = 0; i < 16; i++) { const a = i * 2.4, k = Math.sqrt(i / 16) * r; tufts.push([Math.cos(a) * k * 1.15, -r * 0.75 + Math.sin(a) * k * 0.8, q()]); } tufts.sort((a, b) => b[1] - a[1]).forEach(([a, b, k]) => { const lit = -(a * 0.6 + (b + r * 0.75)) / r, w = r * 0.36 + 0.6, c = clamp(Math.round(1.7 + lit * 1.5 + (k - 0.5) * 0.7), 0, 4); for (let j = -w; j <= w; j++) for (let i = -w * 1.2; i <= w * 1.2; i++) if (i * i / 1.44 + j * j <= w * w) set(x + a + i, y + b + j, grass[j > w * 0.3 ? Math.max(0, c - 1) : c]); }); };
    const all = [...HOMES.map(h => [h[1], () => house(h)])]; const r = makeRng(77); for (let i = 0; i < 90; i++) { const y = HZ + 6 + r() ** 1.5 * 100, x = r() * LW, [rc, rw] = river(y), s = (y - HZ) * 0.055 + 1.6; if (Math.abs(x - rc) < rw + s * 2.4 || HOMES.some(h => Math.abs(h[0] - x) < h[2] + s * 1.5 && y > h[1] - h[2] * 0.6 && y < h[1] + 16) || Math.abs(x - 138) < 34 && y > 100 && y < 142) continue; all.push([y, () => bush(x, y, s)]); }
    all.push([130, () => { const m = once('hall', hallPic), s = 0.5; for (let j = 0; j < 52; j++) for (let i = 0; i < 75; i++) { let v = 0; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = m.px[(j * 2 + b) * m.w + i * 2 + a]; if (q && (!v || q !== C(0) && (a ^ b) === 0)) v = q; } if (v) set(138 - 37 + i, 130 - 46 + j, v); } for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i, j); if (d < 4.4) set(138 + i, 109 + j, C(d > 3.4 ? 0 : d > 2.3 ? 15 : d > 1.2 ? 9 : 15)); } }]);
    for (const [bx, by, l] of [[206, 116, 9], [232, 141, 13], [170, 84, 4]]) all.push([by, () => { for (let i = -l; i <= l; i++) { const e = Math.abs(i) / l; for (let j = Math.round(-1 - l * 0.4 * e ** 3); j <= 1.6 - e * e * 2; j++) set(bx + i, by + j, C(j < 0 ? 26 : 24)); } }]);
    all.push([178, () => { stamp(palmPic(4), 12, 186); stamp(palmPic(12), 310, 184); }]); all.sort((a, b) => a[0] - b[0]).forEach(o => o[1]());
    for (let i = 0; i < LW * LH; i++) if (i >= HZ * LW) { const v = S32[i], q = s => (v >>> s & 255); S32[i] = (0xff000000 | Math.round(q(16) * 0.72 + 18) << 16 | Math.round(q(8) * 0.76) << 8 | Math.round(Math.min(255, q(0) * 0.86 + 6))) >>> 0; }
  }
  const BIRD_DN = ['................', '................', '................', '###.........##..', '.#########.####.', '.....###########', '....####..#####.', '...####...#...##', '...###..........'];
  function drawGold(t) {
    const base = bake('land', landBack), greed = ease((t - 2.7) / 3), dim = Math.round(ease((t - 3) / 2.6) * 16 * 0.62); S32.set(base);
    if (dim) { const k = 256 - dim * 13; for (let i = HZ * LW; i < LW * LH; i++) { const v = S32[i]; S32[i] = (0xff000000 | ((v & 0xff00ff) * k >>> 8 & 0xff00ff) | ((v >>> 8 & 255) * k >>> 8) << 8) >>> 0; } }
    const up = ease(t / 1.6); // shafts of light stand up from the roofs and the fields, then bend away to the window
    [...HOMES.map(h => [h[0], h[1] - h[2], h[2] * 0.5]), [138, 104, 20]].forEach(([x, y, w], n) => { const h = (22 + w * 1.7) * up * (1 - greed * 0.85) * (0.85 + Math.sin(t * 1.7 + n * 2.1) * 0.15); for (let i = -Math.floor(w); i <= w; i += 2) { const tall = h * (0.45 + 0.55 * gdHash(n, i, 12)) * (0.85 + 0.15 * Math.sin(t * 2.3 + i * 1.7 + n)) * (1 - Math.abs(i / w) * 0.4); for (let j = 0; j < tall; j++) { const Y = Math.round(y - j), a = j < 2 + (i / w) ** 2 * 4 ? 0.14 : j < tall * 0.3 ? 0.4 : j < tall * 0.62 ? 0.27 : 0.14; if (Y >= 0) for (let v = 0; v < 2; v++) { const X = Math.round(x + i) + v; if (X >= 0 && X < LW) S32[Y * LW + X] = gdMix(S32[Y * LW + X], C(15), a); } } } });
    // dust the shape of rice grains
    const many = Math.round(210 + greed * 170); for (let i = 0; i < many; i++) { const h1 = gdHash(i, 1, 71), h2 = gdHash(i, 2, 71), h3 = gdHash(i, 3, 71), y0 = HZ + 8 + h2 ** 0.8 * 104, x0 = h1 * LW, near = (y0 - HZ) / 110, per = 2.6 + h3 * 2, u = (t / per * (1 + greed * 0.7) + h3 * 7) % 1; if (t < 1.4 && u > t / 1.1 + 0.1) continue;
      let x = x0 + Math.sin(u * 5 + i) * 4, y = y0 - u * (30 + near * 58), vx = 0, vy = -1; if (greed) { const g = greed * clamp(1.25 - h3 * 0.5, 0, 1), p = u ** 1.4, [sx, sy] = streamAt(Math.min(1, p * 1.04), t), k = ease(p * 2.1) * g, w = (1 - p) * (h1 - 0.5) * 34; const nx = x0 + (sx - x0) * k + w * k, ny = (y0 - u * 26) * (1 - k) + sy * k; vx = 0.6 * k; x = nx; y = ny; }
      if (x < 148 && y < 36) continue; const c = C(u < 0.15 ? 13 : u < 0.7 ? 15 : 14); dot(x, y, c); if (near > 0.25) { dot(x + vx, y - 1, c); if (near > 0.6) { dot(x + vx, y + 1, C(14)); dot(x + 1, y, C(14)); } } }
    [[92, 128, 0.2, 10], [150, 150, 0.5, 13], [52, 140, 0.9, 11], [196, 132, 1.1, 9], [120, 118, 1.5, 12], [248, 142, 0.7, 8]].forEach(([x0, y0, t0, vx], n) => { const s = t - t0; if (s < 0) return; let x = x0 + s * vx, y = y0 - s * 17; const g = ease((t - 2.9 - n * 0.28) / 1.5); if (g >= 1) return; x += (SKYWIN[0] - x) * g ** 1.5; y += (SKYWIN[1] + 6 - y) * g ** 1.5; if (x < 158 && y < 44) return; const rows = Math.floor(t * 5 + n * 0.7) & 1 ? GD_BIRD : BIRD_DN; if (s < 0.25) return; for (const [ox, oy] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) gdRows(dot, Math.round(x) - 8 + ox, Math.round(y) - 4 + oy, rows, { '#': C(12) }); gdRows(dot, Math.round(x) - 8, Math.round(y) - 4, rows, { '#': C(15) }); });
    if (t > 2.5) { // the window: a line, then a pane that will not stop growing
      const o = clamp((t - 2.5) / 0.16, 0, 1), v = clamp((t - 2.66) / 0.16, 0, 1), gulp = Math.sin(t * 11) > 0.3 ? greed : 0, hw = Math.round((40 + greed * 12) * o + gulp), hh = Math.round((17 + greed * 5) * v + gulp * 0.6), [mx, my] = SKYWIN;
      for (let y = -hh; y <= hh; y++) for (let x = -hw; x <= hw; x++) { const cut = x - y > hw + hh - 5, edge = Math.abs(x) >= hw - 1 || Math.abs(y) >= hh - 1 || x - y > hw + hh - 7; if (cut) continue; const X = mx + x, Y = my + y, d = Math.hypot(x / 1.9, y - 2) / (4 + greed * 11), a = Math.atan2(y - 2, x / 1.9); if (edge) dot(X, Y, C(34)); else if (y < -hh + 6) dot(X, Y, C(y === -hh + 5 ? 33 : x < -hw + 14 && y > -hh + 2 && y < -hh + 5 && (x + hw) % 4 > 1 ? 34 : 32)); else if (d < 1 && t > 2.95) dot(X, Y, C(d < 0.42 ? 7 : d < 0.72 ? 15 : Math.sin(a * 3 + d * 6 - t * 12) > 0 ? 14 : 13)); else dot(X, Y, C((Y & 3) === 0 ? 33 : 32)); }
      if (v >= 1) { const w = hw - 6, y = my + hh - 5, n = Math.round(w * 2 * clamp((t - 3) / 3, 0, 1)); for (let x = 0; x < w * 2; x++) for (let j = 0; j < 2; j++) dot(mx - w + x, y + j, C(x < n ? 15 : 33)); }
    }
    if (greed > 0.02) { // the stream itself, thicker every second, with small ones running in from every side
      const mouth = 3 + greed * 9, foot = 5 + greed * 24, len = ease((t - 2.8) / 0.9);
      [[62, 112, 0.34], [34, 150, 0.2], [176, 104, 0.6], [256, 108, 0.66], [214, 160, 0.3], [286, 140, 0.55], [92, 172, 0.12]].forEach(([x0, y0, j], n) => { const g = ease((t - 3 - n * 0.22) / 1.3); if (!g) return; const [ex, ey] = streamAt(j, t), w = 0.6 + greed * (n % 3 === 0 ? 2.2 : 1.4); for (let k = 0; k <= 170 * g; k++) { const u = k / 170, x = x0 + (ex - x0) * u + Math.sin(u * Math.PI) * (ex - x0) * 0.18, y = y0 + (ey - y0) * u ** 1.5 + Math.sin(u * 9 - t * 6 + n) * 1.2; const v = w * (0.4 + u * 0.8); for (let q = -v; q <= v; q++) dot(x, y + q, C(gdHash(Math.round(q), Math.floor(u * 15 - t * 9), n) > 0.35 ? 15 : Math.abs(q) < 0.8 ? 14 : 13)); } });
      for (let k = 0; k <= 280 * len; k++) { const u = k / 290, [x, y] = streamAt(u, t), w = (foot * (1 - u) ** 1.6 + mouth * 0.5) * (0.35 + 0.65 * ease(u * 5)) + Math.sin(u * 16 - t * 9) * (1 + greed), born = clamp(u * 7, 0, 1); for (let q = -w; q <= w; q++) { const e = Math.abs(q) / w, lane = gdHash(Math.round(q * 0.8), Math.floor(u * 26 - t * (9 + greed * 9)), 5); if (lane > born || e > 0.45 && lane < e * (1 - u * 0.4)) continue; dot(x + q, y + (1 - e * e) * 7 * (1 - u) ** 3, e < 0.28 && lane > 0.35 && born > 0.7 ? C(7) : e < 0.6 ? C(lane > 0.3 ? 15 : 14) : C(lane > 0.8 ? 14 : 13)); } } }
    showLow(lowImg);
  }

  // ---- 2. Home
  const EVE = hx(['#10162E', '#18224A', '#27315E', '#40406E', '#66507A', '#94647A']), MOON = [188, 48], WL = 98, bank = x => 143 + Math.sin(x * 0.03 + 1) * 3 - ease((x - 170) / 80) * 9;
  const TOWERS = [[-50, 9, 12], [-38, 8, 19], [-27, 8, 13], [-16, 8, 27], [-5, 10, 39], [8, 7, 17], [17, 8, 29], [28, 9, 14], [40, 8, 22], [51, 7, 11]]; // left edge from the moon's centre, width, height
  function homeBack() {
    const set = dot, n = gdNoise(61, 12), wide = gdNoise(62, 50);
    for (let y = 0; y < WL; y++) for (let x = 0; x < LW; x++) { const calm = x < 152 && y < 38, d = Math.hypot(x - MOON[0], y - MOON[1]); set(x, y, band(y / 19 - 0.3 + (d < 50 ? (50 - d) / 26 : 0) + (!calm && y > 40 && wide(x * 0.5, y * 5) > 0.66 ? 0.6 : 0), EVE, x, y)); }
    for (const [x, y] of [[236, 14], [262, 32], [288, 11], [304, 44], [274, 58], [240, 66], [160, 10], [312, 24], [20, 52], [58, 46], [104, 54]]) { set(x, y, C(5)); set(x + 1, y, C(5)); }
    for (let y = -28; y <= 28; y++) for (let x = -28; x <= 28; x++) { const d = Math.hypot(x, y); if (d > 27.4) continue; const sea = [[-9, -8, 7], [2, -13, 5], [7, 2, 8], [-6, 10, 5], [14, -9, 4]].some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.15) < r + Math.sin(x * 0.9 + y) * 0.7); set(MOON[0] + x, MOON[1] + y, sea ? C(6) : d > 25 && x + y > 6 ? C(6) : C(7)); }
    for (let x = 0; x < LW; x++) { const h = 5 + n(x * 0.35, 4) * 14 * 0.5 + tanVien(x, 62, 0.95); for (let y = Math.round(WL - h); y < WL; y++) set(x, y, hex32(y > WL - 3 ? '#1A2244' : '#2B2F58')); }
    const hut = (x, w, s) => { for (let i = -w; i <= w; i++) { const e = Math.abs(i) / w, top = Math.round(WL - 5 - w * 0.55 - w * 0.55 * e ** 2.2), bot = WL - 4 - Math.round(w * 0.2 * e ** 3); for (let y = top; y <= bot; y++) if (Math.abs(i) <= w * 0.76 + w * 0.24 * (bot - y) / (bot - top)) set(x + i, y, C(y === top && i < w * 0.4 ? 17 : 1)); if (Math.abs(i) < w * 0.6) for (let y = bot; y < WL; y++) set(x + i, y, C(1)); } if (s) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) set(x - 1 + i, WL - 4 + j, C(j ? 14 : 15)); };
    [[16, 8, 1], [34, 10, 1], [50, 7, 0], [66, 13, 1], [86, 8, 1], [101, 9, 1], [118, 7, 0], [252, 8, 1], [270, 11, 1], [290, 8, 0], [308, 9, 1]].forEach(h => hut(...h));
    for (const [x, h] of [[26, 13], [78, 15], [110, 12], [262, 14], [298, 15]]) { for (let k = 0; k < h; k++) set(x, WL - k, C(1)); for (let k = -5; k <= 5; k++) { set(x + k, WL - h + Math.abs(k) * 0.5 - 1, C(1)); set(x + k, WL - h + Math.abs(k) * 0.9, C(1)); } }
    for (let y = WL; y < LH; y++) for (let x = 0; x < LW; x++) { const s = Math.sin(y * 1.6 + Math.sin(x * 0.05 + y * 0.8) * 1.5); set(x, y, y === WL ? C(0) : band(2.9 - (y - WL) / 17 + (s > 0.75 ? 0.9 : s < -0.8 ? -0.7 : 0) - Math.abs(x - MOON[0]) / 190, EVE, x, y)); }
    const g = hx(['#0C1A1E', '#132A2A', '#1E403A', '#34604A', '#5C8A5E']); for (let x = 0; x < LW; x++) { const top = Math.round(bank(x)); for (let y = top; y < LH; y++) { const d = y - top; set(x, y, d < 1 ? g[4] : d < 3 ? g[3] : band(2.4 - d / 13 + (n(x, y * 1.6) - 0.5) * 1.6, g, x, y)); } }
    const r = makeRng(5); for (let i = 0; i < 150; i++) { const x = r() * LW, k = r() ** 0.7, y = bank(x) + 1 + k * 38; for (let b = -1; b <= 1; b++) { const h = 3 + r() * 4 + k * 3; for (let q = 0; q < h; q++) set(x + b * (1 + q * 0.4), y - q, g[clamp((b < 0 ? 3 : 2) + (q > h - 2 ? 1 : 0) - (k > 0.5 ? 1 : 0), 0, 4)]); } }
    for (let i = 0; i < 13; i++) { const x = 3 + i * 5 + r() * 3, h = 34 + r() * 26 - i * 1.8, lean = 0.1 + r() * 0.12; for (let k = 0; k < h; k++) { const X = x + lean * k * k / h; set(X, 180 - k, g[k > h * 0.45 ? 4 : 3]); if (k > h - 9) { set(X - 1, 180 - k, C(k > h - 3 ? 26 : 25)); set(X, 180 - k, C(24)); set(X + 1, 180 - k, C(24)); } if (k === Math.round(h * 0.4)) for (let q = 0; q < 14; q++) { set(X + q * (i & 1 ? 1 : -1), 180 - k - q * 0.7 + q * q * 0.06, g[2]); } } }
  }
  const hero = () => paint(104, 74, 46, 62, C(0), set => { // the Ký chủ from behind, knees drawn up, the phone in his left hand
    const ell = (cx, cy, rx, ry, cs) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) { const l = -(a * 0.75 + b * 0.65); set(x, y, C(l > 0.45 ? cs[2] : l > -0.4 ? cs[1] : cs[0])); } } };
    ell(-13, -8, 8, 8, [1, 2, 3]); ell(14, -8, 8, 8, [0, 1, 2]); ell(0, -4, 15, 6, [1, 2, 2]); // knees to both sides, the seat
    limb(set, [[-10, -28], [-19, -20], [-21, -26]], 2.8, [5, 6, 7]); limb(set, [[-21, -27], [-21, -30]], 1.6, SKIN);
    poly(set, [[-8, -35], [6, -35], [12, -31], [14, -22], [12, -4], [-11, -4], [-13, -22], [-12, -31]], [5, 6, 7]);
    for (let k = 0; k < 22; k++) { if (k > 3 && k < 18) set(1 + Math.sin(k * 0.2) * 1, -30 + k, C(5)); if (k < 9) { set(-9 + k * 0.7, -10 + k * 0.4, C(5)); set(10 - k * 0.6, -15 + k * 0.7, C(4)); } } // the shirt hangs in folds
    for (let x = -11; x <= 12; x++) { set(x, -5, C(5)); set(x, -4, C(0)); }
    limb(set, [[11, -28], [17, -18], [14, -11]], 2.8, [4, 5, 6]); 
    for (let y = -38; y <= -34; y++) for (let x = -4; x <= 2; x++) set(x, y, C(x < -2 ? 31 : x < 1 ? 30 : 29)); for (let x = -6; x <= 5; x++) { set(x, -34, C(7)); set(x, -33, C(x < 1 ? 7 : 6)); } for (let x = -5; x <= 4; x++) set(x, -32, C(5));
    ell(-9, -43, 2, 3, SKIN); ell(6, -43, 1.6, 2.6, SHADE); // ears, then hair that has not met a comb for days
    poly(set, [[-9, -50], [-8, -53], [-5, -54], [-4, -57], [0, -56], [3, -57], [4, -55], [7, -54], [8, -50], [10, -48], [8, -46], [8, -42], [4, -37], [1, -39], [-1, -36], [-3, -39], [-6, -37], [-8, -42], [-10, -47]], [1, 1, 2]); for (const [x, y, l] of [[-6, -51, 6], [-3, -54, 8], [1, -53, 7], [-7, -46, 5], [4, -50, 6]]) for (let k = 0; k < l; k++) { set(x + k * 0.25, y + k, C(3)); if (k < l - 2) set(x + 1 + k * 0.25, y + k, C(2)); }
    poly(set, [[-26, -39], [-19, -40], [-17, -30], [-24, -29]], 1); poly(set, [[-25, -38], [-20, -39], [-18, -31], [-23, -30]], 34); for (const y of [-36, -34]) for (let x = -23; x <= -20; x++) set(x, y, C(35)); set(-18, -30, C(31)); set(-19, -29, C(30)); set(-24, -30, C(30)); set(-24, -31, C(31)); // the phone, thumb and finger on it
    for (let y = -34; y <= -12; y++) for (let x = -14; x <= -9; x++) if ((x + 14) / 5 + Math.abs(y + 25) / 14 < 0.75) set(x, y, C(35)); // its light down his sleeve side
    for (const [x, y] of [[33, 2], [42, 0]]) { for (let j = -3; j <= 0; j++) for (let i = -3; i <= 4; i++) if (!(j < -1 && i > 1)) set(x + i, y + j, C(j === -3 ? 3 : i < 0 ? 2 : 1)); } // his office shoes, side by side
  });
  function drawHome(t) {
    S32.set(bake('home', homeBack)); const [mx] = MOON;
    for (let y = WL + 2; y < 142; y++) { const e = (y - WL) / 44, wob = Math.sin(y * 0.5 + t * 1.6) * (0.4 + e * 1.3) + Math.sin(y * 0.31 - t * 0.9) * 0.8, half = 25 * Math.sqrt(Math.max(0, 1 - ((y - 121) / 21) ** 2)) + Math.sin(y * 2.3 + t * 2) * 2, gap = Math.sin(y * 1.27 + t * 1.1) > 0.95 - e * 0.13; // the moon lies on the water, and in it stands a city that is not there
      for (let x = -52; x <= 58; x++) { const X = Math.round(mx + x + wob), inMoon = Math.abs(x) < half && !gap, d = y - WL - 2, w = TOWERS.find(([a, b, h]) => x >= a && x < a + b - 1 && d < h - (h > 25 ? Math.max(0, 7 - Math.min(x - a, a + b - 2 - x) * 3) : x === a ? 2 : 0)); if (y >= bank(X)) continue; if (w) { const u = x - w[0], lit = u % 3 === 1 && d % 4 === 2 && gdHash(u + w[0], d, 9) < 0.5; if (inMoon) dot(X, y, lit ? C(15) : hex32(d > w[2] - 3 ? '#5A6690' : '#38467A')); else if (!gap) dot(X, y, lit ? hex32('#8A7A6A') : hex32('#1C2650')); } else if (inMoon) dot(X, y, Math.abs(x) > half - 3 ? C(5) : C(6)); } }
    for (const [x, k] of [[16, 1], [34, 1], [66, 1.4], [86, 1], [101, 1], [270, 1.2], [252, 0.8], [308, 0.8]]) for (let j = 0; j < 11 * k; j++) { const s = Math.sin(j * 1.8 + t * 2.4 + x); if (s > -0.35) for (let q = -1; q <= 1; q++) dot(x + q + Math.round(Math.sin(j + t * 1.5)), WL + 2 + j * 1.6, C(j < 5 ? 14 : 13)); } // lamps of the town
    for (let i = 0; i < 12; i++) { const x = (i * 53 + t * 4) % LW, y = 112 + (i * 11) % 28; if (Math.abs(x - mx) > 34 && y < bank(x) - 2) for (let q = 0; q < 5; q++) dot(x + q, y, C(18)); }
    const X = 252, Y = 163, pulse = 0.5 + Math.sin(t * 2.1) * 0.06; for (let y = -26; y <= 14; y++) for (let x = -34; x <= 30; x++) { const d = Math.hypot(x, y * 1.35) / 36, px = X - 22 + x, py = Y - 20 + y; if (px < 0 || px >= LW || py >= LH || py < bank(px)) continue; if ((1 - d) * pulse * 1.3 > B4(px, py)) { const i = py * LW + px; S32[i] = gdMix(S32[i], C(33), 0.55); } }
    shadeAt(X, Y, 24); stamp(once('hero', hero), X, Y); if (Math.sin(t * 2.1) > 0.5) for (let x = -23; x <= -20; x++) dot(X + x, Y - 32, C(35));
    for (let i = 0; i < 9; i++) { const p = Math.sin(t * 1.3 + i * 2.1); if (p < 0.1) continue; const x = 70 + i * 27 + Math.sin(t * 0.5 + i) * 7, y = 150 + (i * 13) % 20 + Math.sin(t * 0.8 + i * 3) * 4; if (Math.abs(x - X) < 24) continue; dot(x, y, C(p > 0.6 ? 15 : 14)); dot(x + 1, y, C(p > 0.6 ? 15 : 13)); }
    showLow(lowImg);
  }

  // ---- 3. The line
  const LINE = 'Tiến độ thu hoạch: 1/6.', T0 = 1.2, CPS = 17, T1 = T0 + LINE.length / CPS, T2 = T1 + 0.35, T3 = T2 + 2, T4 = T3 + 0.2, THIN = { k: 1, bold: false, rim: null };
  function drawLine(t) {
    S32.fill(C(0)); const on = t >= T0 && t < T4, bad = t >= T3, w = on ? ptext(LINE, 0, -200, 26, RAMP.sys[2], 'left', THIN) : 0, x0 = Math.round((W - w) / 8), cy = 101; // measured off screen, so the line never shifts while it types
    if (on && t >= T1 + 0.12) for (let c = 0; c < 6; c++) for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) { const edge = !x || !y || x === 10 || y === 4, full = c === 0 && t >= T2 - 0.05; if (edge || full) dot(x0 + 1 + c * 12 + x + (bad ? [5, -7, 3, -4, 8, -2][c + (t * 30 | 0) & 3] : 0), cy + y, C(full && !edge ? 34 : c === 0 ? 34 : 33)); }
    showLow(lowImg); if (!on) return; const n = Math.min(LINE.length, Math.floor((t - T0) * CPS) + 1), s = LINE.slice(0, n), y = 360;
    if (!bad) { const q = ptext(s, x0 * 4, y, 26, RAMP.sys[2], 'left', THIN); if (n < LINE.length || t < T2) { ctx.fillStyle = RAMP.sys[2]; ctx.fillRect(x0 * 4 + q - 4, y - 14, 4, 28); } }
    else for (let i = 0; i < 6; i++) { ctx.save(); ctx.beginPath(); ctx.rect(0, y - 24 + i * 8, W, 8); ctx.clip(); ptext(s, x0 * 4 + [0, 24, -16, 0, -36, 12][(i + Math.floor((t - T3) * 24)) % 6], y, 26, i & 1 ? RAMP.sys[1] : RAMP.sys[2], 'left', THIN); ctx.restore(); }
  }
  return { PANELS: [
    { time: () => tune.endDike, enter() { bake('dike', dikeBack); }, draw: drawDike },
    { time: () => tune.endGold, enter() { bake('land', landBack); }, draw: drawGold },
    { time: () => tune.endHome, enter() { bake('home', homeBack); }, draw: drawHome },
    { time: () => tune.endDark, draw: drawLine, update(t, dt) { const at = s => t >= s && t - dt < s; if (t >= T0 && t < T1 && Math.floor((t - T0) * CPS) !== Math.floor((t - dt - T0) * CPS)) noise(0.012, 0.03, 3200, 'sfx', 0, 'bandpass'); if (at(T3)) SFX.glitch(); } },
  ] };
})();
// ==== CH1 KET END ====
/** Plays the opening, then hands over to the map with the System still talking. */
// ---- Title picture: baked once into layers, then a few small things move -----------------------
const TTL = { x: 160, y: 91, R: 77, pic: null };
const ttlLayer = fn => { const px = new Uint32Array(LW * LH); fn(arnSet(px), px); return px; };
function ttlLay(px, dx = 0, dy = 0) { for (let y = Math.max(0, dy); y < Math.min(LH, LH + dy); y++) for (let x = Math.max(0, dx); x < Math.min(LW, LW + dx); x++) { const v = px[(y - dy) * LW + x - dx]; if (v) S32[y * LW + x] = v; } }
function ttlBird(set, x, y, ang, k, flap, c) { // a Lạc bird from above and aside: long beak, crest, pointed wings, streaming tail. c: body, light, dark
  const ca = Math.cos(ang), sa = Math.sin(ang), T = pts => pts.map(([u, v]) => [x + (u * ca - v * sa) * k, y + (u * sa + v * ca) * k]);
  arnPoly(set, T([[2, 0.4], [-4, 0.6], [-6, 8 * flap], [-3, 9 * flap], [1, 6 * flap]]), c[2]); // far wing
  for (const v of [-1.6, 0.2, 2]) arnPoly(set, T([[-4, v * 0.4 - 0.6], [-15, v * 1.7 - 0.7], [-15, v * 1.7 + 0.5], [-4, v * 0.4 + 0.8]]), c[v > 1 ? 2 : 0]); // three tail streamers
  arnPoly(set, T([[4.5, -0.8], [1, -2.2], [-3.5, -1.8], [-5.5, 0], [-3, 1.9], [2, 1.7], [4.5, 0.8]]), c[0]); arnPoly(set, T([[3, -0.4], [-4, 0], [-7.5, -8 * flap], [-5, -11 * flap], [-1, -11 * flap], [2, -7 * flap]]), c[1]); for (const u of [-4.5, -2, 0.4]) arnLine(set, ...T([[u, -3 * flap]])[0], ...T([[u - 1.6, -9 * flap]])[0], 1, c[2]);
  arnPoly(set, T([[4, -0.9], [8, -1.9], [9.6, -0.9], [18, 0.4], [9.6, 1], [7.5, 1.1], [4, 0.9]]), c[0]); arnPoly(set, T([[8.4, -1.5], [5, -2.6], [1.5, -5.4], [2.4, -3.2], [6, -1]]), c[1]); // long straight beak, crest
}
function ttlDrum(set) { // the drum face is the moon: bright metal, its figures engraved dark
  const { x: X, y: Y, R } = TTL, D = ['#2B1710', '#4A2914', '#6E431A', '#976022', '#C0852C', '#E3AE42', '#FFD974', '#FFF6D2'].map(hex32), B4 = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const base = (x, y) => { const d = Math.hypot(x, y), v = d < 40 ? 6 - d / 18 : 4.1 - (d - 40) / 60; return clamp(Math.floor(v - Math.max(0, (x + y) / R - 0.45) * 1.5 + (x + y < -R * 0.75 ? 0.5 : 0) + 0.25 + B4(x + 200, y + 200) * 0.5), 1, 6); };
  const circles = (x, y, rm, rc) => { const n = Math.round(TAU * rm / (2 * rc + 1)), i = Math.round(Math.atan2(y, x) / TAU * n) / n * TAU, q = Math.hypot(x - Math.cos(i) * rm, y - Math.sin(i) * rm); return q < 1.1 || q > rc - 0.9 && q < rc + 0.4; };
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const x = i + 0.5, y = j + 0.5, d = Math.hypot(x, y); if (d > R) continue; let t = base(i, j), a = Math.atan2(y, x);
    const cut = d > R - 1.2 ? 2 : d > R - 3.4 ? -2 : d > R - 5 ? 2 : d > 63 && d < 71.5 && circles(x, y, 67.2, 3.4) ? 2 : d > 61.2 && d < 62.4 || d > 41.6 && d < 42.8 ? 2 : d > 34 && d < 41 && circles(x, y, 37.6, 2.6) ? 2 : d > 32 && d < 33.2 ? 2 : d > 26.5 && d < 31 && Math.floor((a + Math.PI) / TAU * 60) & 1 ? 1 : d > 24.8 && d < 26 ? 2 : 0; t -= cut;
    if (d < 24.8) { const u = Math.abs(((a / TAU * 14 + 3.5) % 1 + 1) % 1 - 0.5) * 2, s = 23.5 - u * 17; t = d < 5 ? 7 : d < s - 5 ? 7 : d < s ? 6 : d < s + 2 ? 3 : 4; if (d > 17 && u > 0.8 && d < 22) t = 6; }
    set(X + i, Y + j, D[clamp(t, 0, 7)]); }
  for (let k = 0; k < 9; k++) { const a = -2.28 + k * TAU / 9; ttlBird(set, X + Math.cos(a) * 52, Y + Math.sin(a) * 52, a - Math.PI / 2, 1, 0.75, [D[2], D[3], D[3]]); } // they fly counter-clockwise; three have already left
}
function ttlCloud(set, x, y, s, cs, dir = 1) { // Đông Sơn cloud: rolling spirals on one flat foot. cs: body, light, line
  const pts = [[-17, -4, 5], [-7, -8, 8], [7, -6, 6.5], [17, -3, 4]].map(([a, b, q]) => [x + a * s * dir, y + b * s, q * s]);
  for (const [a, b, q] of pts) for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const d = Math.hypot(i, j); if (d <= q && b + j <= y) set(a + i, b + j, d > q - 1.5 && j < q * 0.2 ? cs[1] : cs[0]); }
  for (let i = -26 * s; i <= 26 * s; i++) for (let j = 0; j < 3; j++) if (Math.abs(i) < 26 * s - (j === 1 ? 0 : 3)) set(x + i, y - 2 + j, cs[0]);
  for (const [a, b, q] of pts) if (q > 4.5) for (let k = 0; k < 90; k++) { const u = k / 90, an = -Math.PI * 0.9 + u * TAU * 1.45, d = (q - 2.6) * (1 - u * 0.88); set(a + Math.cos(an) * d * dir, b + Math.sin(an) * d, cs[2]); }
}
// The four on the ridge: black shapes first, then one gold rim on whatever faces the drum. (x, y) is the ground between the feet.
const TTL_HERO = {
  sontinh(s, P, L, O) { // straight plumes on a band, bare shoulders, square plate, drum shield, the loincloth flying behind
    L(-13, -47, -12, 1, 2); O(-13, -48, 2.6, 2.6); P([[-5, -18], [-2, -16], [-9, -5], [-16, -1], [-15, -6], [-10, -11]]);
    P([[-8, -32], [8, -32], [10, -27], [6, -17], [-6, -17], [-10, -27]]); L(-8, -30, -12, -24, 4); P([[-6, -18], [6, -18], [7, 0], [2, 0], [1, -9], [-2, -9], [-3, 0], [-8, 0]]); P([[-2, -17], [3, -17], [3, -3], [-2, -3]]); O(0, -37, 3.6, 4.4);
    for (const [x, d, l] of [[-3.4, -2.2, 12], [3.4, 2.2, 12], [-1.8, -1, 16], [1.8, 1, 16], [0, 0, 19]]) { L(x, -40, x + d, -40 - l, 2); L(x + d * 0.8, -40 - l * 0.55, x + d, -40 - l, 3); L(x, -42, x + d * 0.8, -38 - l, 1, 2); } L(-4, -40, 4, -40, 1, 2); P([[-4, -29], [2, -29], [2, -23], [-4, -23]], 2); P([[-3, -28], [1, -28], [1, -24], [-3, -24]], 3); L(-6, -18, 6, -18, 1, 2);
    O(9, -20, 9, 9); O(9, -20, 5.4, 5.4, 2); O(9, -20, 3.4, 3.4, 3); O(9, -20, 1.4, 1.4, 2);
  },
  giong(s, P, L, O) { // two long feathers, plates of iron, the rod taller than he is
    L(14, -49, 11, 2, 3); for (let i = -48; i < -26; i += 6) L(12, i, 16, i, 2);
    for (const [x1, y1, x2, y2] of [[-9, -56, -21, -49], [-4, -60, -15, -60]]) for (let k = 0; k <= 24; k++) { const u = k / 24, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; O(-1 * a + x1 * b + x2 * c, -43 * a + y1 * b + y2 * c, 1.5 - u * 0.6, 1.6 - u * 0.5); }
    P([[-8, -34], [8, -34], [9, -26], [6, -16], [-6, -16], [-9, -26]]); O(-10, -32, 5, 4); O(10, -32, 5, 4); L(-12, -30, -10, -20, 4); L(12, -30, 11, -22, 4); O(0, -39, 4.2, 4.8); P([[-4, -42], [4, -42], [1, -47], [-1, -47]]);
    P([[-7, -18], [7, -18], [10, -8], [-10, -8]]); P([[-8, -10], [-2, -10], [-4, 0], [-11, 0]]); P([[2, -10], [8, -10], [11, 0], [4, 0]]); for (const y of [-29, -24, -19]) L(-6, y, 5, y, 1, 2); L(-4, -40, 3, -40, 1, 2);
  },
  caolo(s, P, L, O) { // conical hat, the great crossbow resting on the shoulder
    P([[-13, -36], [13, -36], [1, -46], [-1, -46]]); O(0, -34, 3.6, 4); P([[-6, -31], [6, -31], [8, -14], [9, -9], [-9, -9], [-8, -14]]); P([[-6, -10], [-1, -10], [-2, 0], [-7, 0]]); P([[1, -10], [6, -10], [7, 0], [2, 0]]);
    L(8, -14, 18, -43, 3); for (let k = -12; k <= 12; k++) { const u = k / 12, X = 16.5 + k * 0.95 + (1 - u * u) * 2, Y = -40 + k * 0.33 - (1 - u * u) * 5; O(X, Y, 1.5, 1.4); } L(5, -44, 12, -28, 1); L(28, -36, 12, -28, 1);
    L(6, -28, 11, -20, 3); L(-7, -29, -10, -18, 3); P([[-12, -32], [-7, -33], [-5, -15], [-9, -14]]); L(-7, -18, 7, -18, 1, 2);
  },
  chudt(s, P, L, O) { // his nón hung on his staff, bare legs, a long cloth in the wind
    L(-12, -46, -10, 1, 2); P([[-24, -41], [0, -41], [-11, -52], [-13, -52]]); O(1, -36, 3.4, 4.2); O(2, -42, 2.2, 2); P([[-5, -32], [6, -32], [6, -16], [-4, -16]]); L(-5, -30, -11, -25, 3); L(6, -30, 9, -20, 3);
    P([[-5, -17], [7, -17], [8, -9], [-6, -9]]); P([[-5, -10], [-1, -10], [-3, 0], [-7, 0]]); P([[3, -10], [7, -10], [8, 0], [4, 0]]);
    for (let k = 0; k <= 26; k++) { const u = k / 26; O(5 + u * 20, -29 + Math.sin(u * 5.4) * 4 + u * 7, 1, 2.6 - u * 1.2); } L(-4, -28, 5, -20, 1, 2);
  },
};
function ttlHero(set, key, X, Y) {
  const W0 = 80, m = new Uint8Array(W0 * W0), s = (x, y, v) => { x = Math.floor(x) + 40; y = Math.floor(y) + 70; if (x >= 0 && y >= 0 && x < W0 && y < W0) m[y * W0 + x] = v; };
  const P = (p, v = 1) => arnPoly(s, p, v), L = (a, b, c, d, w, v = 1) => arnLine(s, a, b, c, d, w, v), O = (x, y, rx, ry, v = 1) => { for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) s(x + i, y + j, v); };
  TTL_HERO[key](s, P, L, O); const at = (x, y) => x < 0 || y < 0 || x >= W0 || y >= W0 ? 0 : m[y * W0 + x], T = ['#0B0914', '#221A2C', '#5E3B18', '#C8862B', '#FFDC6A'].map(hex32);
  for (let y = 0; y < W0; y++) for (let x = 0; x < W0; x++) { const v = at(x, y); if (!v) continue; const wx = X + x - 40, wy = Y + y - 70, dx = Math.sign(TTL.x - wx), dy = wy - TTL.y > 26 ? -1 : 0;
    const e1 = !at(x + dx, y) || !at(x, y - 1) && wy > TTL.y - 40, e2 = !at(x + dx * 2, y) || dy && !at(x, y - 2); set(wx, wy, T[e1 ? (wy < Y - 6 ? 4 : 3) : e2 && at(x - dx, y) ? 2 : v === 2 ? 3 : v === 3 ? 0 : arnNoise(x / 5, y / 4, 12) > 0.62 ? 1 : 0]); }
}
function ttlWorker(set) { // seen from behind: a tired man, his office chair, his desk; the phone is his only light
  const K = ['#07070F', '#11111F', '#1E1E33', '#30304C'].map(hex32), cy = [32, 33, 34, 35].map(C), X = 153, Y = 165, b = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  b(118, 142, 13, 13, K[1]); b(119, 141, 11, 1, K[2]); b(130, 143, 1, 11, K[3]); b(120, 144, 9, 9, K[0]); b(116, 156, 17, 3, K[1]); b(117, 156, 15, 1, K[2]); b(114, 151, 2, 5, K[1]); b(133, 151, 2, 5, K[1]); b(124, 159, 2, 4, K[0]); b(117, 163, 16, 1, K[0]); for (const x of [115, 124, 132]) b(x, 164, 3, 2, K[0]); // chair
  b(169, 149, 38, 2, K[2]); b(169, 149, 16, 1, cy[1]); b(169, 151, 38, 2, K[0]); b(171, 153, 2, 13, K[0]); b(203, 153, 2, 13, K[0]); b(189, 153, 13, 10, K[1]); b(193, 157, 5, 1, K[3]); // desk
  b(185, 135, 16, 11, K[0]); b(186, 136, 14, 9, K[1]); b(185, 135, 1, 11, cy[0]); b(191, 146, 4, 2, K[0]); b(188, 148, 10, 1, K[0]); b(175, 145, 4, 4, K[2]); b(175, 145, 1, 4, cy[1]); b(179, 146, 1, 2, K[2]); // screen and mug
  b(X - 5, 150, 5, 14, K[0]); b(X + 1, 150, 5, 14, K[0]); b(X - 7, 164, 7, 2, K[0]); b(X + 1, 164, 7, 2, K[0]); b(X + 5, 152, 1, 11, cy[0]); // legs
  const Wh = ['#5C5668', '#8D8590', '#C9BFB4', '#F2E8D0'].map(hex32); arnPoly(set, [[X - 7, 136], [X - 3, 133], [X + 4, 133], [X + 8, 136], [X + 7, 152], [X - 6, 152]], (x, y) => x > X + 5 ? cy[2] : x > X + 2 ? Wh[3] : x < X - 4 ? Wh[0] : y > 147 ? Wh[1] : Wh[2]); b(X, 138, 1, 11, Wh[1]); arnLine(set, X + 3, 134, X + 7, 139, 2, C(10)); arnLine(set, X + 7, 139, X + 11, 146, 3, C(9)); b(X + 11, 146, 2, 2, C(8)); b(X - 6, 151, 12, 1, K[0]); // shirt
  arnLine(set, X - 7, 137, X - 9, 144, 3, Wh[1]); arnLine(set, X - 9, 144, X - 8, 151, 3, Wh[0]); b(X - 9, 151, 3, 3, K[2]); // hanging arm
  arnLine(set, X + 7, 137, X + 12, 142, 3, Wh[2]); arnLine(set, X + 12, 142, X + 15, 135, 3, cy[1]); b(X + 14, 133, 3, 3, cy[2]);
  b(X - 1, 131, 4, 3, K[2]); for (let j = -5; j <= 4; j++) for (let i = -5; i <= 5; i++) if ((i / 4.8) ** 2 + (j / 5) ** 2 < 1) set(X + i, 127 + j, i > 3 ? cy[1] : i > 2 && j > -3 ? cy[0] : K[i < -1 && j < 0 ? 1 : 0]); b(X - 5, 123, 3, 2, K[0]); b(X - 1, 121, 4, 2, K[0]); b(X + 3, 127, 2, 2, cy[1]);
}
// The name of the game, letter by letter from bars and bowls; every Vietnamese mark has its own clear row.
function ttlLogo(set) {
  const S = new Uint8Array(LW * 48), p = (x, y, v = 1) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < LW && y < 48) S[y * LW + x] = v; }, R = (x, y, w, h, v = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, v); };
  const O = (cx, cy, rx, ry, v = 1) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (Math.abs((x + 0.5 - cx) / rx) ** 2.6 + Math.abs((y + 0.5 - cy) / ry) ** 2.6 <= 1) p(x, y, v); };
  const bowl = x => { O(x + 7.5, 26, 7.5, 7, 1); O(x + 7.5, 26, 2.6, 3.4, 0); }, foot = x => R(x - 1, 31, 7, 2), stem = (x, y, h) => R(x, y, 5, h);
  const hat = x => { for (let i = -6; i <= 6; i++) R(x + i, 11 + Math.round(Math.abs(i) * 0.6), 1, 3); }, breve = x => { for (let i = -5; i <= 5; i++) R(x + i, 14 - Math.round((Math.abs(i) / 5) ** 2 * 3), 1, 3); }, slash = (x, y, d) => { for (let i = 0; i < 6; i++) R(x + d * i - 1, y - i, 4, 2); };
  const arch = (x, w) => { R(x + 4, 19, w - 5, 4); R(x + w - 5, 20, 5, 13); };
  const G = {
    H: [17, x => { stem(x, 12, 21); stem(x + 12, 12, 21); R(x + 5, 20, 7, 4); foot(x); foot(x + 12); R(x - 1, 12, 7, 2); R(x + 11, 12, 7, 2); }],
    e: [15, x => { bowl(x); R(x + 4, 25, 11, 2); R(x + 5, 27, 10, 3, 0); R(x + 9, 29, 5, 2); hat(x + 7); R(x + 5, 36, 5, 4); }],
    T: [17, x => { R(x, 12, 17, 5); stem(x + 6, 12, 21); R(x, 12, 3, 8); R(x + 14, 12, 3, 8); foot(x + 6); }],
    h: [14, x => { stem(x, 12, 21); arch(x, 14); R(x - 1, 12, 6, 2); }],
    n: [14, x => { stem(x, 19, 14); arch(x, 14); }],
    o1: [15, x => { bowl(x); hat(x + 7); slash(x + 11, 9, 1); }], o2: [15, x => { bowl(x); hat(x + 7); slash(x + 2, 9, -1); }],
    g: [14, x => { O(x + 7, 26, 7, 7); O(x + 7, 26, 2.4, 3.4, 0); stem(x + 9, 19, 19); R(x + 2, 37, 11, 4); R(x + 1, 35, 4, 4); }],
    L: [14, x => { stem(x, 12, 21); R(x, 28, 14, 5); R(x + 11, 25, 3, 5); R(x - 1, 12, 7, 2); }],
    a: [14, x => { O(x + 7, 26, 7, 7); O(x + 6.5, 26, 2.4, 3.4, 0); stem(x + 9, 19, 14); breve(x + 7); slash(x + 7, 9, 1); }],
    m: [23, x => { stem(x, 19, 14); arch(x, 14); arch(x + 9, 14); }],
    M: [21, x => { stem(x, 12, 21); stem(x + 16, 12, 21); arnPoly((a, b) => p(a, b), [[x + 3, 12], [x + 7, 12], [x + 10.5, 20], [x + 14, 12], [x + 18, 12], [x + 12.5, 28], [x + 8.5, 28]], 1); foot(x); foot(x + 16); }],
  };
  let x = 24; for (const w of [['H', 'e'], ['T', 'h', 'o1', 'n', 'g'], ['L', 'a', 'm'], ['M', 'o2', 'm']]) { for (const g of w) { G[g][1](x); x += G[g][0] + 2; } x += 10; }
  const at = (a, b) => a >= 0 && b >= 0 && a < LW && b < 48 && S[b * LW + a], near = (a, b, q) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) if (Math.abs(i) + Math.abs(j) < q * 2 && at(a + i, b + j)) return true; return false; };
  const F = ['#5A2E12', '#9A5A1E', '#D08E2C', '#F2BC4A', '#FFE08A', '#FFF8DC'].map(hex32), band = y => (y < 11 ? 4 : y < 17 ? 4 : y < 19 ? 3 : y < 24 ? 4 : y < 29 ? 3 : y < 36 ? 2 : 3);
  for (let b = 0; b < 48; b++) for (let a = 0; a < LW; a++) { if (at(a, b)) { const up = !at(a, b - 1), left = !at(a - 1, b), dn = !at(a, b + 1), rt = !at(a + 1, b); set(a, b, F[up || left && !dn ? 5 : dn || rt ? 1 : band(b)]); } else if (at(a, b - 1) || at(a, b - 2)) set(a, b, F[0]); else if (near(a, b, 2) || near(a, b - 2, 2) || near(a, b - 3, 1)) set(a, b, C(0)); }
}
function ttlBuild() {
  const H = a => a.map(hex32), B4 = (x, y) => BAYER[(y & 3) * 4 + (x & 3)], { x: X, y: Y, R } = TTL, r = makeRng(77), t = { };
  t.bg = ttlLayer(set => {
    const sky = H(['#0F0E22', '#17152F', '#211C42', '#2F2552', '#43305F', '#5E3F68', '#80546A']);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const d = Math.hypot(x - X, y - Y) - R, v = 0.4 + y / 180 * 3 + Math.max(0, 2.8 * (1 - d / 62)); set(x, y, sky[clamp(Math.floor(v + 0.25 + B4(x, y) * 0.5), 0, 6)]); }
    ttlDrum(set);
  });
  t.back = [[70, 116, 1.1, 1], [262, 112, 1.25, -1], [20, 92, 0.8, 1], [312, 84, 0.7, -1]].map(([x, y, s, d]) => ttlLayer(set => ttlCloud(set, x, y, s, H(['#4A3A66', '#8A668A', '#2E2650']), d)));
  t.front = ttlLayer((set, px) => {
    const mist = H(['#2A2348', '#3B2F58', '#553F64', '#7A5566']), dark = H(['#0C0A18', '#141226', '#1F1A36']);
    const ridge = x => 127 + Math.abs(x - X) ** 1.5 * -0.004 + (arnNoise(x / 9, 0, 4) - 0.5) * 3 + Math.max(0, 1 - Math.abs(x - X) / 46) * 9;
    for (let x = 0; x < LW; x++) { const h = Math.round(ridge(x)); for (let y = h; y < LH; y++) { const m = (y - h - 7) / 8; let c = m > B4(x, y) * 0.8 + 0.2 ? null : dark[y < h + 2 ? 2 : 1]; if (y === h && Math.abs(x - X) < 105 && arnNoise(x / 4, 2, 9) > 0.35) c = hex32('#B9782B'); if (c === null) { const v = 2.9 - Math.abs(x - X) / 52 - Math.abs(y - 153) / 26; c = mist[clamp(Math.floor(v + 0.2 + B4(x, y) * 0.6), 0, 3)]; } set(x, y, c); } }
    for (const [k, x] of [['sontinh', 105], ['giong', 215], ['caolo', 54], ['chudt', 264]]) ttlHero(set, k, x, Math.round(ridge(x)) + 2);
    for (const [x, y, s, d] of [[30, 137, 1, 1], [78, 139, 0.95, -1], [122, 143, 0.6, 1], [198, 143, 0.65, -1], [240, 139, 1, 1], [292, 136, 1.05, -1]]) ttlCloud(set, x, y, s, H(['#3D3159', '#A06F78', '#221C3E']), d);
    for (let x = 0; x < LW; x++) { const h = 164 + Math.round((arnNoise(x / 17, 5, 6) - 0.5) * 5 - Math.max(0, Math.abs(x - X) - 70) / 9); for (let y = h; y < LH; y++) set(x, y, dark[y === h ? 1 : 0]); }
    for (let x = 6; x < LW; x += 9) if (x < 105 || x > 215) arnTuft(set, x + r() * 6, 164 - Math.max(0, Math.abs(x - X) - 70) / 9, 5 + r() * 4, [dark[0], dark[1]]);
    const ink = H(['#06060E', '#0B0A16', '#1B1930']); // black bamboo: what we look through
    for (const [x, w, l] of [[-3, 9, 0], [12, 5, 0.012], [26, 3, 0.02], [313, 9, 0], [302, 5, -0.012], [291, 3, -0.02]]) arnStalk(set, x, w < 3 ? 40 : -2, w < 3 ? 134 : LH, w, l, ink, w > 6 ? 31 : 22);
    for (const [x, y, d, n, l] of [[10, 50, 1, 6, 20], [18, 74, 1, 5, 16], [4, 108, 1, 5, 14], [28, 44, 1, 5, 18], [310, 52, -1, 6, 20], [303, 96, -1, 5, 15], [318, 118, -1, 5, 14], [12, 2, 1, 6, 18], [308, 2, -1, 6, 18], [0, 150, 1, 6, 16], [320, 150, -1, 6, 16]]) arnSpray(set, r, x, y, d, n, l, 3, ink[0]);
    ttlWorker(set); ttlLogo(set);
    for (let y = 43; y < 52; y++) for (let x = 84; x < 237; x++) if (px[y * LW + x] === 0 || y > 43) set(x, y, C(y === 43 || y === 51 ? 13 : 0)); // the plate under the chapter line
  });
  const gold = H(['#E3A83A', '#FFE08A', '#8A5520']); t.birds = [1, 0.45, -0.5].map(f => [[212, 68, -1, 0.95], [244, 57, -0.6, 0.95], [277, 47, -0.3, 0.8]].map(([x, y, a, k]) => ttlLayer((set, px) => { const w = f > 0.9 ? 0 : f > 0 ? 1 : 6, u = Math.cos(a), v = 0; DS_LAC.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; let J = j; if (i > 11 && j < 6) { if (j < w) return; if (f < 0) J = 13 - j; } const p = 13 - i, X = Math.round(x + p), Y = Math.round(y + J - 7 + p * v * 0.8); set(X, Y, gold[c === '3' ? 1 : c === '2' ? 0 : 2]); })); const o = px.slice(); for (let i = LW; i < LW * 90; i++) if (!o[i] && (o[i - 1] || o[i + 1] || o[i - LW] || o[i + LW])) px[i] = hex32('#1B1024'); })));
  return t;
}
function ttlDraw(t) {
  const q = TTL.pic || (TTL.pic = ttlBuild()); S32.set(q.bg);
  q.back.forEach((l, i) => ttlLay(l, Math.round(Math.sin(t * 0.13 + i * 1.7) * 9), 0));
  for (let i = 0; i < 3; i++) { const n = [0, 1, 2, 1][Math.floor(t * 5 + i * 1.3) & 3]; ttlLay(q.birds[n][i], Math.round(Math.sin(t * 0.5 + i) * 3), Math.round(Math.cos(t * 0.8 + i * 2) * 2)); }
  ttlLay(q.front); const low1 = Math.floor(t * 9) % 23 === 7 || Math.floor(t * 9) % 41 === 9, px = 169, py = 131; // the phone, and the air it lights
  for (let j = -11; j <= 11; j++) for (let i = -11; i <= 13; i++) { const d = Math.hypot(i, j); const k = d < 5 ? 0.42 : d < 8 ? 0.24 : d < 11.5 ? 0.11 : 0; if (!k) continue; const n = (py + j) * LW + px + i, v = S32[n], m = k * (low1 ? 0.45 : 1), g = C(34), f = h => Math.round((v >>> h & 255) * (1 - m) + (g >>> h & 255) * m); S32[n] = (255 << 24 | f(16) << 16 | f(8) << 8 | f(0)) >>> 0; }
  for (let j = -4; j <= 3; j++) for (let i = -2; i <= 2; i++) dot(px + i, py + j, C(i === -2 || j === -4 || j === 3 ? 0 : low1 ? 33 : j < 0 ? 35 : 34));
  showLow(lowImg);
}
