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
  cung: { body: '#403d5c', dark: '#211f35', trim: '#7d78ab', skin: '#c99872', rim: '#c8c0ff' },
};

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
  if (kind === 'hiep') {
    shape(c, '#eef8f4', [[0.06, -0.035], [1.02, -0.02], [1.12, 0], [1.02, 0.02], [0.06, 0.035]]);
    limb(c, '#c79a4a', 0.07, [[-0.16, 0], [0.05, 0]]);
    limb(c, '#c79a4a', 0.05, [[0.06, -0.1], [0.06, 0.1]]);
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
  const wide = kind === 'dao' ? 1.22 : 1;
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

function canvas() {
  const el = document.createElement('canvas');
  el.width = W;
  el.height = H;
  return el;
}

function draw(kind, pose) {
  const figure = canvas();
  const c = figure.getContext('2d');
  c.translate(W / 2, H - FOOT);
  c.scale(SCALE, -SCALE);
  person(c, kind, MOVES[kind][pose]);

  const tint = canvas();
  const t = tint.getContext('2d');
  t.drawImage(figure, 0, 0);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = LOOK[kind].rim;
  t.fillRect(0, 0, W, H);

  const out = canvas();
  const o = out.getContext('2d');
  for (let i = 0; i < 16; i++) o.drawImage(tint, Math.cos((i * Math.PI) / 8) * 3.5, Math.sin((i * Math.PI) / 8) * 3.5);
  o.drawImage(figure, 0, 0);
  return out;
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
