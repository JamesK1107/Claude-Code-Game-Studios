// PROTOTYPE - NOT FOR PRODUCTION
// Nơi DUY NHẤT nạp hình nhân vật. Khi có hình thật: trả về cùng cấu trúc
// { loại: { tư thế: THREE.Texture } } từ file ảnh, phần còn lại của game không phải sửa.
import * as THREE from 'three';

/** Bốn tư thế của mỗi nhân vật. */
export const POSES = ['dung', 'da', 'danh', 'trung']; // đứng, lấy đà, đánh, trúng đòn

const W = 400;
const H = 336;
const SCALE = 110; // điểm ảnh mỗi mét
const FOOT = 26; // chân cách mép dưới

/** Cỡ tấm hình tính bằng mét, và chân cách mép dưới bao nhiêu. Hình thật phải theo đúng khung này. */
export const FRAME = { width: W / SCALE, height: H / SCALE, foot: FOOT / SCALE };

const LOOK = {
  hiep: { body: '#26414a', dark: '#152830', trim: '#8fb7ad', skin: '#d9b28c', rim: '#d8fff2' },
  dao: { body: '#4a3a34', dark: '#251d1b', trim: '#92705a', skin: '#c99872', rim: '#f0cda4' },
  boss: { body: '#5a2f45', dark: '#2b1524', trim: '#e0b04a', skin: '#c08c62', rim: '#ffd9e6' },
  kieu: { body: '#6b5334', dark: '#35281a', trim: '#c9a35f', skin: '#d0a07a', rim: '#ffe2a6' },
  cung: { body: '#403d5c', dark: '#211f35', trim: '#7d78ab', skin: '#c99872', rim: '#c8c0ff' },
};

const STAND = { lean: 0, hand: [0.46, 1.3], aim: 0, step: 0.24 };

// lean: nghiêng cả khối (dương là ngả ra sau); hand: bàn tay cầm vũ khí; aim: góc vũ khí, độ.
const MOVES = {
  hiep: {
    dung: { lean: 0, hand: [0.36, 1.0], aim: -38, step: 0.16 },
    da: { lean: 9, hand: [-0.42, 1.42], aim: 152, step: 0.26 },
    danh: { lean: -17, hand: [0.62, 1.2], aim: 4, step: 0.42 },
    trung: { lean: 21, hand: [-0.36, 0.9], aim: -140, step: 0.22 },
  },
  dao: {
    dung: { lean: 0, hand: [0.4, 1.02], aim: 62, step: 0.2 },
    da: { lean: 10, hand: [-0.12, 1.86], aim: 118, step: 0.3 },
    danh: { lean: -20, hand: [0.62, 0.95], aim: -28, step: 0.44 },
    trung: { lean: 23, hand: [-0.44, 1.1], aim: 165, step: 0.24 },
  },
  boss: {
    dung: { lean: 0, hand: [0.5, 1.1], aim: 0, step: 0.26 },
    da: { lean: 11, hand: [-0.3, 1.95], aim: 0, step: 0.34 },
    danh: { lean: -19, hand: [0.78, 1.25], aim: 0, step: 0.48 },
    trung: { lean: 20, hand: [-0.45, 1.0], aim: 0, step: 0.28 },
  },
  kieu: { dung: STAND, da: STAND, danh: STAND, trung: STAND }, // chỉ đứng trò chuyện
  cung: {
    dung: { lean: 0, hand: [0.4, 0.98], aim: 75, step: 0.16, pull: 0 },
    da: { lean: 5, hand: [0.62, 1.36], aim: 90, step: 0.28, pull: 0.5 },
    danh: { lean: -7, hand: [0.66, 1.36], aim: 90, step: 0.3, pull: 0 },
    trung: { lean: 21, hand: [-0.3, 0.9], aim: 30, step: 0.22, pull: 0 },
  },
};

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

function weapon(c, kind, m) {
  c.save();
  c.translate(...m.hand);
  c.rotate((m.aim * Math.PI) / 180);
  if (kind === 'boss') { // kim luân: vòng vàng có răng
    c.lineWidth = 0.09;
    c.strokeStyle = '#f2c14e';
    c.beginPath();
    c.arc(0, 0, 0.31, 0, Math.PI * 2);
    c.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5;
      const at = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
      shape(c, '#ffe08a', [at(0.33, -0.12), at(0.48, 0.1), at(0.33, 0.16)]);
    }
    limb(c, '#8a5a1c', 0.06, [[-0.28, 0], [0.28, 0]]);
  } else if (kind === 'hiep') {
    shape(c, '#eef8f4', [[0.06, -0.035], [1.02, -0.02], [1.12, 0], [1.02, 0.02], [0.06, 0.035]]);
    limb(c, '#c79a4a', 0.07, [[-0.16, 0], [0.05, 0]]);
    limb(c, '#c79a4a', 0.05, [[0.06, -0.1], [0.06, 0.1]]);
  } else if (kind === 'kieu') { // bát rượu
    c.fillStyle = '#efe6d2';
    c.beginPath();
    c.arc(0.08, 0.1, 0.17, Math.PI, 0);
    c.fill();
    limb(c, '#8a3f24', 0.05, [[-0.07, 0.1], [0.23, 0.1]]);
  } else if (kind === 'dao') {
    c.fillStyle = '#d9d6cc';
    c.beginPath();
    c.moveTo(0.08, -0.05);
    c.quadraticCurveTo(0.6, -0.16, 0.98, 0.2);
    c.quadraticCurveTo(0.6, 0.16, 0.08, 0.07);
    c.fill();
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

function person(c, kind, m) {
  const k = LOOK[kind];
  const wide = { dao: 1.22, kieu: 1.5, boss: 1.6 }[kind] ?? 1;
  c.rotate((m.lean * Math.PI) / 180);
  // chân
  limb(c, k.dark, 0.15, [[-0.08, 0.6], [-m.step, 0.08]]);
  limb(c, k.dark, 0.15, [[0.08, 0.6], [m.step, 0.08]]);
  limb(c, '#0e1216', 0.13, [[-m.step, 0.06], [-m.step + 0.1, 0.06]]);
  limb(c, '#0e1216', 0.13, [[m.step, 0.06], [m.step + 0.12, 0.06]]);
  if (kind === 'cung') { // ống tên sau lưng
    limb(c, '#5b3d26', 0.17, [[-0.3, 0.95], [-0.42, 1.5]]);
    for (const x of [-0.5, -0.43, -0.36]) limb(c, '#e8dcc0', 0.035, [[x, 1.55], [x - 0.04, 1.8]]);
  }
  // áo
  shape(c, k.body, [[-0.25 * wide, 1.5], [0.25 * wide, 1.5], [0.18 * wide, 1.02], [0.36, 0.42], [-0.4, 0.4], [-0.18 * wide, 1.02]]);
  shape(c, k.dark, [[-0.05, 1.5], [0.12, 1.5], [0.04, 1.04], [0.1, 0.42], [-0.12, 0.41], [-0.03, 1.04]]);
  limb(c, k.trim, 0.08, [[-0.17 * wide, 1.02], [0.17 * wide, 1.02]]);
  // tay sau, đầu
  const back = kind === 'cung' && m.pull ? [0.1, 1.36] : [-0.32, 1.06];
  limb(c, k.dark, 0.13, [[-0.18, 1.4], back]);
  c.fillStyle = k.skin;
  c.beginPath();
  c.arc(0.02, 1.68, 0.155, 0, Math.PI * 2);
  c.fill();
  if (kind === 'hiep') { // nón lá, quai nón, áo choàng bay
    shape(c, '#e0c078', [[-0.54, 1.7], [0.02, 2.1], [0.58, 1.7], [0.02, 1.76]]);
    shape(c, '#b08c48', [[0.02, 2.1], [0.58, 1.7], [0.02, 1.76]]);
    shape(c, k.trim, [[-0.2, 1.48], [-0.6, 0.98], [-0.52, 0.66], [-0.2, 1.05]]);
  } else if (kind === 'dao') { // khăn đầu và búi tóc
    shape(c, '#1c1512', [[-0.16, 1.7], [-0.1, 1.86], [0.12, 1.86], [0.18, 1.74]]);
    limb(c, '#1c1512', 0.12, [[-0.03, 1.88], [-0.05, 1.96]]);
    limb(c, '#b5633b', 0.06, [[0.17, 1.74], [-0.15, 1.72], [-0.4, 1.6]]);
  } else if (kind === 'boss') { // mũ pháp vương năm cánh, cà sa chéo vai, tràng hạt
    for (const [x, h] of [[-0.17, 0.16], [-0.08, 0.24], [0.02, 0.31], [0.12, 0.24], [0.21, 0.16]]) {
      shape(c, k.trim, [[x - 0.065, 1.77], [x, 1.8 + h], [x + 0.065, 1.77]]);
    }
    limb(c, '#8f2f4d', 0.07, [[-0.15, 1.77], [0.19, 1.77]]);
    shape(c, k.trim, [[-0.36, 1.5], [-0.2, 1.52], [0.32, 1.06], [0.24, 0.94]]);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = '#f3dfb0';
      c.beginPath();
      c.arc(-0.18 + i * 0.066, 1.42 - Math.sin((i / 6) * Math.PI) * 0.2, 0.035, 0, Math.PI * 2);
      c.fill();
    }
  } else if (kind === 'kieu') { // tóc xoã, râu quai nón, khăn vai lông
    shape(c, '#17110d', [[-0.2, 1.42], [-0.22, 1.76], [-0.06, 1.94], [0.14, 1.9], [0.19, 1.76], [0.0, 1.76], [-0.05, 1.5]]);
    shape(c, '#17110d', [[-0.04, 1.62], [0.17, 1.62], [0.1, 1.49], [0.0, 1.5]]);
    limb(c, '#a88f6b', 0.17, [[-0.36, 1.44], [-0.05, 1.5], [0.34, 1.43]]);
  } else { // mũ trùm nhọn
    shape(c, k.body, [[0.2, 1.82], [-0.06, 2.08], [-0.24, 1.66], [-0.2, 1.44], [0.04, 1.52], [-0.03, 1.72]]);
  }
  weapon(c, kind, m);
  limb(c, k.body, 0.15, [[0.16, 1.4], [(0.16 + m.hand[0]) / 2 + 0.04, (1.4 + m.hand[1]) / 2 - 0.08], m.hand]);
  c.fillStyle = k.skin;
  c.beginPath();
  c.arc(...m.hand, 0.075, 0, Math.PI * 2);
  c.fill();
}

function canvas(zoom) {
  const el = document.createElement('canvas');
  el.width = W * zoom;
  el.height = H * zoom;
  return el;
}

function draw(kind, pose, zoom = 1) {
  const figure = canvas(zoom);
  const c = figure.getContext('2d');
  c.scale(zoom, zoom);
  c.translate(W / 2, H - FOOT);
  c.scale(SCALE, -SCALE);
  person(c, kind, MOVES[kind][pose]);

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
  return out;
}

/** Hình lớn cho màn giới thiệu trùm. Có hình thật thì trả về một thẻ <img>. */
export const loadPortrait = () => draw('boss', 'da', 3);

/** Nạp hình đầu rồng (tạm), quay mặt sang phải. Có hình thật thì trả về texture từ file ở đây. */
export async function loadDragonHead() {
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
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Nạp hình mọi nhân vật. Hình luôn vẽ quay mặt sang phải. */
export async function loadSprites() {
  const all = {};
  for (const kind of Object.keys(LOOK)) {
    all[kind] = {};
    for (const pose of POSES) {
      const tex = new THREE.CanvasTexture(draw(kind, pose));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      all[kind][pose] = tex;
    }
  }
  return all;
}
