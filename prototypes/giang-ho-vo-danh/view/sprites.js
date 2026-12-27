// PROTOTYPE - NOT FOR PRODUCTION
// Hình nhân vật theo id của docs/ART.md: hình thật trong assets/art.json, không có thì bóng vẽ bằng canvas.
// Một nhân vật hoặc dùng toàn hình thật, hoặc dùng toàn hình tạm, không trộn.
import * as THREE from 'three';
import { toTexture } from './art.js';

const W = 400;
const H = 336;
const SCALE = 110; // điểm ảnh mỗi mét
const FOOT = 26; // chân cách mép dưới

const canvasCard = new THREE.PlaneGeometry(W / SCALE, H / SCALE).translate(0, (H / 2 - FOOT) / SCALE, 0);

const LOOK = {
  'nguoi-choi': { body: '#26414a', dark: '#152830', trim: '#8fb7ad', skin: '#d9b28c', rim: '#d8fff2' },
  'cuop-dao': { body: '#4a3a34', dark: '#251d1b', trim: '#92705a', skin: '#c99872', rim: '#f0cda4' },
  'cuu-ma-tri': { body: '#6e2a1a', dark: '#33110b', trim: '#b9702f', skin: '#c99468', rim: '#ffcfa8' },
  'kieu-phong': { body: '#6b5334', dark: '#35281a', trim: '#c9a35f', skin: '#d0a07a', rim: '#ffe2a6' },
  'cuop-cung': { body: '#403d5c', dark: '#211f35', trim: '#7d78ab', skin: '#c99872', rim: '#c8c0ff' },
};

for (const [id, like] of [['de-tu-cai-bang', 'cuop-dao'], ['vo-tang', 'kieu-phong'], ['hao-khach', 'nguoi-choi']]) LOOK[id] = LOOK[like];

const STAND = { lean: 0, hand: [0.46, 1.3], aim: 0, step: 0.24 };

// Chân lúc chạy: hông, gối, bàn chân của từng bên.
const RUN = [[[0.06, 0.62], [0.42, 0.56], [0.4, 0.14]], [[-0.06, 0.62], [-0.22, 0.32], [-0.66, 0.4]]];

// lean: nghiêng cả khối (dương là ngả ra sau); hand: bàn tay cầm vũ khí; hand2: tay kia; aim: góc vũ khí, độ;
// legs: chân chạy, vạt áo bay về sau; bare: không cầm gì.
const MOVES = {
  'nguoi-choi': {
    dung: { lean: 0, hand: [0.36, 1.0], aim: -38, step: 0.16 },
    chay: { lean: -9, hand: [-0.4, 1.02], hand2: [0.44, 1.12], aim: 197, legs: RUN },
    da: { lean: 9, hand: [-0.42, 1.42], aim: 152, step: 0.26 },
    danh: { lean: -17, hand: [0.62, 1.2], aim: 4, step: 0.42 },
    'danh-2': { lean: -12, hand: [0.6, 1.36], aim: 34, step: 0.36 },
    chuong: { lean: -14, hand: [0.78, 1.34], hand2: [0.72, 1.14], aim: 0, step: 0.46, bare: true },
    trung: { lean: 21, hand: [-0.36, 0.9], aim: -140, step: 0.22 },
  },
  'cuop-dao': {
    dung: { lean: 0, hand: [0.4, 1.02], aim: 62, step: 0.2 },
    chay: { lean: -8, hand: [-0.46, 1.06], hand2: [0.44, 1.18], aim: 165, legs: RUN },
    da: { lean: 10, hand: [-0.12, 1.86], aim: 118, step: 0.3 },
    danh: { lean: -20, hand: [0.62, 0.95], aim: -28, step: 0.44 },
    trung: { lean: 23, hand: [-0.44, 1.1], aim: 165, step: 0.24 },
  },
  'cuu-ma-tri': {
    dung: { lean: 0, hand: [0.2, 1.26], hand2: [0.14, 1.22], aim: 0, step: 0.12 }, // chắp tay
    chay: { lean: -8, hand: [0.56, 1.2], hand2: [-0.56, 1.08], aim: 0, legs: RUN },
    da: { lean: 9, hand: [-0.5, 1.5], hand2: [-0.62, 1.12], aim: 0, step: 0.34 },
    danh: { lean: -15, hand: [0.88, 1.32], hand2: [-0.5, 1.06], aim: 0, step: 0.46 },
    dap: { lean: -12, hand: [0.62, 0.62], hand2: [-0.3, 0.62], aim: 0, step: 0.5 },
    dam: { lean: -22, hand: [0.94, 1.26], hand2: [-0.42, 1.2], aim: 0, step: 0.56 },
    goi: { lean: 0, hand: [0.62, 1.96], hand2: [-0.6, 1.96], aim: 0, step: 0.3 },
    trung: { lean: 20, hand: [-0.45, 1.0], hand2: [-0.6, 1.3], aim: 0, step: 0.28 },
  },
  'kieu-phong': { dung: STAND, chay: { ...STAND, lean: -5, legs: RUN } }, // mới chỉ bước ra trò chuyện
  'cuop-cung': {
    dung: { lean: 0, hand: [0.4, 0.98], aim: 75, step: 0.16, pull: 0 },
    chay: { lean: -8, hand: [0.4, 1.02], hand2: [-0.44, 1.12], aim: 12, legs: RUN, pull: 0 },
    da: { lean: 5, hand: [0.62, 1.36], aim: 90, step: 0.28, pull: 0.5 },
    danh: { lean: -7, hand: [0.66, 1.36], aim: 90, step: 0.3, pull: 0 },
    trung: { lean: 21, hand: [-0.3, 0.9], aim: 30, step: 0.22, pull: 0 },
  },
};

MOVES['vo-tang'] = MOVES['de-tu-cai-bang'] = MOVES['hao-khach'] = MOVES['cuop-dao'];

function shape(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
function limb(c, color, width, points) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

/** Đường viền lưỡi vũ khí; `color` để vẽ lại lưỡi đang lóe sáng. */
function blade(c, kind, color) {
  if (kind === 'nguoi-choi') shape(c, color ?? '#eef8f4', [[0.06, -0.035], [1.02, -0.02], [1.12, 0], [1.02, 0.02], [0.06, 0.035]]);
  if (kind === 'cuop-dao') {
    c.fillStyle = color ?? '#d9d6cc';
    c.beginPath();
    c.moveTo(0.08, -0.05);
    c.quadraticCurveTo(0.6, -0.16, 0.98, 0.2);
    c.quadraticCurveTo(0.6, 0.16, 0.08, 0.07);
    c.fill();
  }
}

function weapon(c, kind, m) {
  if (m.bare || kind === 'cuu-ma-tri') return;
  c.save();
  c.translate(...m.hand);
  c.rotate((m.aim * Math.PI) / 180);
  if (kind === 'de-tu-cai-bang' || kind === 'vo-tang') limb(c, '#b98a4e', 0.07, [[-1, 0], [1.1, 0]]);
  else if (kind === 'nguoi-choi' || kind === 'hao-khach') {
    blade(c, 'nguoi-choi');
    limb(c, '#c79a4a', 0.07, [[-0.16, 0], [0.05, 0]]);
    limb(c, '#c79a4a', 0.05, [[0.06, -0.1], [0.06, 0.1]]);
  } else if (kind === 'kieu-phong') { // bát rượu
    c.fillStyle = '#efe6d2';
    c.beginPath();
    c.arc(0.08, 0.1, 0.17, Math.PI, 0);
    c.fill();
    limb(c, '#8a3f24', 0.05, [[-0.07, 0.1], [0.23, 0.1]]);
  } else if (kind === 'cuop-dao') {
    blade(c, kind);
    limb(c, '#6b4028', 0.08, [[-0.2, 0], [0.05, 0]]);
  } else {
    c.strokeStyle = '#b98a4e';
    c.lineWidth = 0.06;
    c.beginPath();
    c.moveTo(-0.66, 0.24);
    c.quadraticCurveTo(-0.3, -0.12, 0, -0.03);
    c.quadraticCurveTo(0.3, -0.12, 0.66, 0.24);
    c.stroke();
    const pull = 0.24 + m.pull;
    limb(c, '#f1ead9', 0.016, [[-0.66, 0.24], [0, pull], [0.66, 0.24]]);
    if (m.pull) {
      limb(c, '#f1ead9', 0.03, [[0, pull], [0, -0.24]]);
      shape(c, '#f1ead9', [[-0.06, -0.22], [0, -0.38], [0.06, -0.22]]);
    }
  }
  c.restore();
}

function person(c, kind, m, low) {
  const k = LOOK[kind];
  const monk = kind === 'cuu-ma-tri';
  const wide = { 'cuop-dao': 1.22, 'kieu-phong': 1.5 }[kind] ?? 1;
  c.rotate((m.lean * Math.PI) / 180);
  // chân
  if (m.legs) {
    for (const leg of [...m.legs].reverse()) {
      limb(c, k.dark, 0.16, leg);
      const [x, y] = leg[2];
      limb(c, '#0e1216', 0.13, x > 0 ? [[x, y - 0.04], [x + 0.13, y]] : [[x, y], [x - 0.04, y - 0.13]]);
    }
  } else {
    limb(c, k.dark, 0.15, [[-0.08, 0.6], [-m.step, 0.08]]);
    limb(c, k.dark, 0.15, [[0.08, 0.6], [m.step, 0.08]]);
    limb(c, '#0e1216', 0.13, [[-m.step, 0.06], [-m.step + 0.1, 0.06]]);
    limb(c, '#0e1216', 0.13, [[m.step, 0.06], [m.step + 0.12, 0.06]]);
  }
  if (kind === 'cuop-cung') { // ống tên sau lưng
    limb(c, '#5b3d26', 0.17, [[-0.3, 0.95], [-0.42, 1.5]]);
    for (const x of [-0.5, -0.43, -0.36]) limb(c, '#e8dcc0', 0.035, [[x, 1.55], [x - 0.04, 1.8]]);
  }
  // áo
  const back_ = m.legs ? 0.24 : 0; // chạy thì vạt áo bay về sau
  if (monk) { // áo cà sa rộng, phủ gần chạm đất; nổi giận thì tung lên hai bên
    const f = low ? 0.34 : 0;
    if (low) shape(c, k.trim, [[-0.2, 1.4], [-0.95, 1.2], [-1.12, 0.62], [-0.8, 0.74], [-0.72, 0.42], [-0.2, 0.7]]);
    shape(c, k.body, [[-0.24, 1.5], [0.24, 1.5], [0.24, 1.0], [0.5 - back_ + f, 0.2 + f * 0.5], [0.2 + f * 0.5, 0.14], [-0.16, 0.2], [-0.52 - back_ - f, 0.16 + back_ + f * 0.7], [-0.26, 1.0]]);
    shape(c, k.dark, [[0.0, 1.5], [0.1, 1.5], [0.08, 1.0], [0.22 + f * 0.5, 0.18], [-0.02, 0.2], [-0.02, 1.0]]);
  } else {
    shape(c, k.body, [[-0.25 * wide, 1.5], [0.25 * wide, 1.5], [0.18 * wide, 1.02], [0.36 - back_ * 0.8, 0.42 + back_ * 0.4], [-0.4 - back_ * 1.2, 0.4 + back_], [-0.18 * wide, 1.02]]);
    shape(c, k.dark, [[-0.05, 1.5], [0.12, 1.5], [0.04, 1.04], [0.1 - back_, 0.42 + back_ * 0.4], [-0.12 - back_, 0.41 + back_ * 0.6], [-0.03, 1.04]]);
  }
  limb(c, k.trim, 0.08, [[-0.17 * wide, 1.02], [0.17 * wide, 1.02]]);
  // tay sau, đầu
  const back = m.hand2 ?? (m.pull ? [0.1, 1.36] : [-0.32, 1.06]);
  limb(c, k.dark, monk ? 0.22 : 0.13, [[-0.18, 1.4], back]);
  if (m.hand2) limb(c, k.skin, 0.12, [back, back]);
  c.fillStyle = k.skin;
  c.beginPath();
  c.arc(0.02, 1.68, 0.155, 0, Math.PI * 2);
  c.fill();
  if (kind === 'nguoi-choi') { // nón lá, quai nón, áo choàng bay
    shape(c, '#e0c078', [[-0.54, 1.7], [0.02, 2.1], [0.58, 1.7], [0.02, 1.76]]);
    shape(c, '#b08c48', [[0.02, 2.1], [0.58, 1.7], [0.02, 1.76]]);
    shape(c, k.trim, m.legs ? [[-0.16, 1.5], [-0.72, 1.42], [-1.08, 1.18], [-0.78, 1.16], [-0.86, 0.92], [-0.2, 1.05]] : [[-0.2, 1.48], [-0.6, 0.98], [-0.52, 0.66], [-0.2, 1.05]]);
  } else if (kind === 'cuop-dao') { // khăn đầu và búi tóc
    shape(c, '#1c1512', [[-0.16, 1.7], [-0.1, 1.86], [0.12, 1.86], [0.18, 1.74]]);
    limb(c, '#1c1512', 0.12, [[-0.03, 1.88], [-0.05, 1.96]]);
    limb(c, '#b5633b', 0.06, [[0.17, 1.74], [-0.15, 1.72], [-0.4, 1.6]]);
  } else if (monk) { // đầu trọc, tai dài, vạt chéo vai, chuỗi hạt to
    limb(c, k.skin, 0.07, [[-0.12, 1.66], [-0.12, 1.56]]);
    shape(c, k.trim, [[-0.26, 1.5], [-0.1, 1.53], [0.26, 1.08], [0.2, 0.94]]);
    for (let i = 0; i < 11; i++) {
      const a = Math.PI * (0.06 + 0.88 * (i / 10));
      c.fillStyle = '#f0d9a0';
      c.beginPath();
      c.arc(0.02 + Math.cos(a) * 0.23, 1.48 - Math.sin(a) * 0.36, 0.042, 0, Math.PI * 2);
      c.fill();
    }
  } else if (kind === 'kieu-phong') { // tóc xoã, râu quai nón, khăn vai lông
    shape(c, '#17110d', [[-0.2, 1.42], [-0.22, 1.76], [-0.06, 1.94], [0.14, 1.9], [0.19, 1.76], [0.0, 1.76], [-0.05, 1.5]]);
    shape(c, '#17110d', [[-0.04, 1.62], [0.17, 1.62], [0.1, 1.49], [0.0, 1.5]]);
    limb(c, '#a88f6b', 0.17, [[-0.36, 1.44], [-0.05, 1.5], [0.34, 1.43]]);
  } else { // mũ trùm nhọn
    shape(c, k.body, [[0.2, 1.82], [-0.06, 2.08], [-0.24, 1.66], [-0.2, 1.44], [0.04, 1.52], [-0.03, 1.72]]);
  }
  weapon(c, kind, m);
  limb(c, k.body, monk ? 0.25 : 0.15, [[0.16, 1.4], [(0.16 + m.hand[0]) / 2 + 0.04, (1.4 + m.hand[1]) / 2 - 0.08], m.hand]);
  c.fillStyle = k.skin;
  c.beginPath();
  c.arc(...m.hand, monk ? 0.1 : 0.075, 0, Math.PI * 2);
  c.fill();
}

function canvas(zoom) {
  const el = document.createElement('canvas');
  el.width = W * zoom;
  el.height = H * zoom;
  return el;
}

const LIT = { white: '#ffffff', gold: '#fff0b0' };
const HALO = { white: '#bfe6ff', gold: '#ffb21e' };

/** Vẽ một tư thế. `lit`: 'white' hoặc 'gold' thì vẽ thêm vũ khí (hay hai bàn tay) đang rực sáng. */
function draw(kind, pose, { zoom = 1, low = false, lit = null } = {}) {
  const m = MOVES[kind][pose];
  const place = (c) => { c.scale(zoom, zoom); c.translate(W / 2, H - FOOT); c.scale(SCALE, -SCALE); };
  const figure = canvas(zoom);
  const c = figure.getContext('2d');
  place(c);
  person(c, kind, m, low);

  const tint = canvas(zoom);
  const t = tint.getContext('2d');
  t.drawImage(figure, 0, 0);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = LOOK[kind].rim;
  t.fillRect(0, 0, W * zoom, H * zoom);

  const out = canvas(zoom);
  const o = out.getContext('2d');
  const turns = 16 * zoom;
  for (let i = 0; i < turns; i++) o.drawImage(tint, Math.cos((i / turns) * Math.PI * 2) * 3.5 * zoom, Math.sin((i / turns) * Math.PI * 2) * 3.5 * zoom);
  o.drawImage(figure, 0, 0);
  if (!lit) return out;
  place(o);
  o.rotate((m.lean * Math.PI) / 180);
  o.shadowColor = HALO[lit];
  o.shadowBlur = 22;
  if (kind === 'cuu-ma-tri') for (const h of [m.hand, m.hand2]) limb(o, LIT[lit], 0.26, [h, h]);
  else {
    o.translate(...m.hand);
    o.rotate((m.aim * Math.PI) / 180);
    for (let i = 0; i < 3; i++) blade(o, kind, LIT[lit]); // vẽ chồng cho quầng sáng đậm
  }
  return out;
}

/** Chỗ lóe sáng trên tấm hình tạm: giữa lưỡi vũ khí, hoặc hai bàn tay trùm. Mét, tính từ điểm chân. */
function points(kind, m) {
  const a = (m.lean * Math.PI) / 180;
  const turn = ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  if (kind === 'cuu-ma-tri') return [turn(m.hand), turn(m.hand2)];
  const aim = (m.aim * Math.PI) / 180;
  return [turn([m.hand[0] + Math.cos(aim) * 0.7, m.hand[1] + Math.sin(aim) * 0.7])];
}

const GLOWS = { 'nguoi-choi': ['gold'], 'cuop-dao': ['white'], 'cuu-ma-tri': ['white'] };

function placeholder(kind) {
  const set = (low) => {
    const poses = {};
    for (const [pose, m] of Object.entries(MOVES[kind])) {
      const lit = {};
      const flashes = kind === 'nguoi-choi' ? !m.bare : pose === 'da' || pose === 'goi'; // địch chỉ lóe lúc lấy đà
      if (flashes) for (const color of GLOWS[kind] ?? []) lit[color] = toTexture(draw(kind, pose, { low, lit: color }));
      poses[pose] = { map: toTexture(draw(kind, pose, { low })), geometry: canvasCard, points: points(kind, m), lit };
    }
    poses.trung ??= poses.da ??= poses.danh ??= poses.dung;
    for (const p of ['danh-2', 'chuong', 'dap', 'dam', 'goi']) poses[p] ??= poses.danh;
    return poses;
  };
  return { real: false, second: 'dung', poses: set(false), low: kind === 'cuu-ma-tri' ? set(true) : null, portrait: () => draw(kind, 'da' in MOVES[kind] ? 'da' : 'dung', { zoom: 3 }) };
}

const GLINT = { 'cuu-ma-tri': [[0.25, 0.5], [0.75, 0.5]] }; // bàn tay trùm, khi art.json không ghi
const GLINT_ANY = [[0.75, 0.45]];

/**
 * Hình thật. `height` là số mét từ mép trên ảnh xuống điểm chân `foot`; `scale` chỉnh riêng từng tấm.
 * `glint` (không bắt buộc): các điểm lóe sáng, theo phần của ảnh như `foot`.
 */
function painted(id, who, cfg) {
  const v = cfg.view;
  const poses = {};
  for (const [pose, spec] of Object.entries(who.poses)) {
    if (pose.startsWith('chan-dung')) continue; // chân dung chỉ dùng ở hộp thoại
    const [fx, fy] = spec.foot ?? [0.5, 0.97];
    // Có pxPerMetre thì mọi tấm chung một tỉ lệ điểm ảnh, bỏ qua height và scale.
    const h = who.pxPerMetre ? spec.image.naturalHeight / who.pxPerMetre : (who.height * (spec.scale ?? 1)) / (fy || 1);
    const w = (h * spec.image.naturalWidth) / spec.image.naturalHeight;
    poses[pose] = {
      map: toTexture(spec.image),
      geometry: new THREE.PlaneGeometry(w, h).translate(w * (0.5 - fx), h * (fy - 0.5), 0),
      points: (spec.glint ?? GLINT[id] ?? GLINT_ANY).map(([x, y]) => [(x - fx) * w, (fy - y) * h]),
    };
  }
  const clips = {};
  for (const [name, c] of Object.entries(who.clips ?? {})) {
    const { naturalWidth, naturalHeight } = c.texture.image;
    const scale = c.pxPerMetre ?? who.pxPerMetre;
    const w = naturalWidth / c.cols / scale;
    const h = naturalHeight / c.rows / scale;
    const [fx, fy] = c.foot ?? [0.5, 0.97];
    clips[name] = {
      count: c.count, hit: c.hit ?? 0, map: c.texture, mask: c.mask,
      geometry: new THREE.PlaneGeometry(w, h).translate(w * (0.5 - fx), h * (fy - 0.5), 0),
      rect(frame) { const i = (c.from ?? 0) + frame; return [(i % c.cols) / c.cols, 1 - (Math.floor(i / c.cols) + 1) / c.rows, 1 / c.cols, 1 / c.rows]; },
    };
  }
  const tilted = (lean) => ({ ...poses.dung, lean });
  poses.chay ??= poses.dung;
  poses.da ??= tilted(() => v.artLeanWindup.value);
  poses.danh ??= tilted(() => -v.artLeanStrike.value);
  poses.trung ??= tilted(() => v.artLeanHurt.value);
  for (const p of ['danh-2', 'chuong', 'dap', 'dam', 'goi']) poses[p] ??= poses.danh;
  const face = who.poses['chan-dung'] ?? who.poses.dung;
  return { real: true, height: who.height, second: poses['chay-2'] ? 'chay-2' : 'dung', poses, clips, low: null, portrait: () => face.image };
}

/** { id: { real, second, poses: { tư thế: { map, geometry, points, lit, lean } }, low, portrait() } } */
export function buildSprites(art, cfg) {
  const all = {};
  for (const id of new Set([...Object.keys(LOOK), ...Object.keys(art.characters)])) {
    const who = art.characters[id];
    all[id] = who?.poses.dung ? painted(id, who, cfg) : LOOK[id] ? placeholder(id) : all['kieu-phong'];
  }
  return all;
}

/** Đầu rồng tạm, quay mặt sang phải. */
export function drawDragonHead() {
  const el = document.createElement('canvas');
  el.width = 300;
  el.height = 240;
  const c = el.getContext('2d');
  c.translate(130, 125);
  c.scale(100, -100);
  c.shadowColor = '#ffb52e';
  c.shadowBlur = 18;
  for (const y of [0.1, 0.34]) limb(c, '#fff1b8', 0.07, [[-0.15, 0.4 + y * 0.3], [-0.55, 0.62 + y], [-0.95, 0.5 + y]]); // sừng
  shape(c, '#ff9d1f', [[-0.3, 0.5], [-1.1, 0.35], [-0.75, 0.15], [-1.2, -0.05], [-0.75, -0.2], [-1.0, -0.55], [-0.3, -0.42]]); // bờm
  shape(c, '#ffd257', [[-0.45, 0.42], [0.1, 0.5], [0.5, 0.28], [1.25, 0.24], [1.36, 0.06], [1.2, -0.02], [0.45, -0.04], [0.3, -0.16], [-0.45, -0.3]]); // hàm trên
  shape(c, '#f3a92c', [[-0.35, -0.22], [0.25, -0.2], [0.95, -0.42], [1.05, -0.3], [1.12, -0.5], [0.85, -0.62], [0.15, -0.52], [-0.35, -0.42]]); // hàm dưới
  c.shadowBlur = 0;
  for (const x of [0.6, 0.85, 1.1]) shape(c, '#fffbe8', [[x - 0.07, -0.01], [x + 0.07, 0], [x, -0.19]]);
  shape(c, '#7a1d05', [[0.02, 0.3], [0.3, 0.24], [0.1, 0.15]]); // mắt
  limb(c, '#fff1b8', 0.045, [[1.15, 0.2], [1.4, 0.55], [1.15, 0.8]]); // râu
  return toTexture(el);
}

/** Đao lửa tạm, mũi quay sang phải: lưỡi đao sáng trong ngọn lửa đỏ cam kéo dài về sau. */
export function drawFireBlade() {
  const el = document.createElement('canvas');
  el.width = 384;
  el.height = 192;
  const c = el.getContext('2d');
  c.translate(192, 96);
  c.shadowColor = '#ff3b0a';
  c.shadowBlur = 16;
  shape(c, '#a81400', [[178, 14], [90, -58], [10, -62], [-60, -74], [-40, -44], [-150, -50], [-90, -18], [-184, 2], [-92, 20], [-140, 54], [-40, 40], [-20, 66], [40, 44], [110, 46]]);
  shape(c, '#ff5a12', [[174, 12], [86, -40], [0, -44], [-40, -48], [-30, -26], [-110, -24], [-60, -4], [-130, 8], [-50, 18], [-60, 34], [10, 26], [100, 34]]);
  c.shadowBlur = 0;
  c.fillStyle = '#ffd9a0';
  c.beginPath();
  c.moveTo(170, 12);
  c.quadraticCurveTo(80, -34, -50, -12);
  c.quadraticCurveTo(50, 4, 170, 12);
  c.fill();
  return toTexture(el);
}
