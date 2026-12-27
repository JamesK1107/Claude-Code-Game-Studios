// PROTOTYPE - NOT FOR PRODUCTION
// Nét đánh riêng của từng món vũ khí: đao là vệt cong sáng, quyền là nét đâm và vòng lực. Món càng quý nét càng dày, có quầng.
import { ELEMENTS } from '../data/items.js';

/** Màu riêng của từng món; hệ của món tô lên nét chính. */
const STEEL = { 'dao-0': '#e6dfcd', 'dao-1': '#a9e4ff', 'dao-2': '#ffc861', 'quyen-0': '#ecd2a0', 'quyen-1': '#cfdbe4', 'quyen-2': '#ffcf5a' };
const EARTH = '#b7a78c';

/** Góc nhìn, khung hình và cách xoay người cho tuyệt kỹ của từng món. clip: hậu tố đoạn hoạt hình. spin: số vòng quay mặt. */
export const MOVES = {
  'dao-0': { third: { clip: 'danh-dao-3' }, hold: { clip: 'danh-dao-1' }, ready: ['danh-dao-1', 0] },
  'dao-1': { third: { clip: 'danh-dao-2', spin: 1 }, hold: { clip: 'danh-dao-2' }, ready: ['danh-dao-2', 0] },
  'dao-2': { third: { clip: 'danh-dao-1' }, hold: { clip: 'danh-dao-3', spin: 1.5 }, ready: ['danh-dao-3', 0] },
  'quyen-0': { third: { clip: 'danh-quyen-3' }, hold: { clip: 'danh-quyen-3' }, ready: ['chuong-quyen', 0] },
  'quyen-1': { third: { clip: 'danh-quyen-1' }, hold: { clip: 'danh-quyen-1' }, ready: ['danh-quyen-1', 0] },
  'quyen-2': { third: { clip: 'chuong-quyen' }, hold: { clip: 'chuong-quyen' }, ready: ['chuong-quyen', 0] },
};

/** Vẽ một nhát. `e` là sự kiện swing; `at`: gốc nét; `range`: tầm (m); `delay`: lúc chạm; `art`: số của tuyệt kỹ. */
export function drawStroke(ink, weapon, e, { at, range, delay, art, color }) {
  const id = weapon.id ?? `${weapon.type}-0`;
  const q = weapon.quality ?? 0;
  const steel = STEEL[id];
  const main = ELEMENTS[weapon.element] ? color : steel;
  const { dir } = e;
  const go = (r, a = 0) => ({ x: at.x + Math.cos(dir + a) * r, z: at.z + Math.sin(dir + a) * r });
  const fly = (speed, a = 0) => [Math.cos(dir + a) * speed, Math.sin(dir + a) * speed];
  const put = (cell, o) => {
    ink.stroke(cell, { ...at, dir, color: main, delay, ...o });
    if (q === 2) ink.stroke(cell, { ...at, dir, delay: delay + 0.03, ...o, color: steel, size: o.size * 1.14, alpha: 0.45, fade: (o.fade ?? 1) * 1.5, under: true }); // thần binh: quầng sáng đuổi theo nét
  };
  const dust = (a, k) => { const p = go(k * 0.4, a); ink.dust(p.x, p.z, dir + a, k); };
  const around = (r, cell, n, o) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3; ink.stroke(cell, { x: e.x + Math.cos(a) * r, z: e.z + Math.sin(a) * r, dir: a, ...o }); } };

  if (!e.art) { // nhịp 1, nhịp 2
    const b = e.beat;
    if (id === 'dao-0') put(b ? 'chem-len' : 'chem', { size: range * (b ? 1.08 : 1.04), roll: b ? 0.45 : 0.1, reveal: 1.3, fade: 1.2 });
    else if (id === 'dao-1') { // hai nét mảnh chéo nhau
      put(b ? 'chem-len' : 'chem', { size: range * 1.1, roll: b ? 0.5 : -0.25, reveal: 0.7, fade: 0.8 });
      ink.stroke(b ? 'chem' : 'chem-len', { ...at, dir, color: steel, delay: delay + 0.05, size: range * 0.8, roll: b ? -0.3 : 0.4, reveal: 0.7, fade: 0.8, alpha: 0.8 });
    } else if (id === 'dao-2') put(b ? 'chem-len' : 'chem', { size: range * 1.22, roll: b ? 0.4 : 0.05, reveal: 1.1, fade: 1.4 });
    else if (id === 'quyen-0') { put('dam', { size: range * 0.95, y: 1.2 - b * 0.15, lie: 'face', flip: b === 1, reveal: 0.7, fade: 1.1 }); ink.stroke('no', { ...go(range * 0.8), y: 1.15 - b * 0.15, dir, size: 0.5, color: steel, lie: 'face', delay: delay + 0.03 }); }
    else if (id === 'quyen-1') { put('dam', { size: range * 1.2, y: 1.15, lie: 'face', flip: b === 1, reveal: 0.6, fade: 1.1 }); ink.stroke('no', { ...go(range), y: 1.15, dir, size: 0.8, color: '#fff3d8', lie: 'face', delay: delay + 0.03, fade: 0.7 }); }
    else put('chuong', { size: range * 0.95, y: 1.15, lie: 'face', flip: b === 1, fade: 1.2 });
    return;
  }
  const far = (art.length ?? art.range ?? art.radius).value;
  if (id === 'dao-0' && !e.held) { // Bổ Sơn: bổ thẳng, đất nứt theo
    put('chem', { size: range * 1.15, roll: 0.9, reveal: 0.8 });
    for (const r of [0.35, 0.65, 0.95]) ink.stroke('no', { ...go(far * r), y: 0.1, dir, size: 0.75, color: EARTH, lie: 'flat', delay: delay + r * 0.1, fade: 1.6, under: true });
    dust(0, 1.5);
  } else if (id === 'dao-0') { // Xông Trận
    put('dam', { size: far, y: 0.85, reveal: 1.4, fade: 1.3 });
    put('chem', { ...go(far * 0.55), size: range * 1.2, roll: 0.2, delay: delay + 0.05 });
    dust(0, 1.6); dust(0.5, 1.1);
  } else if (id === 'dao-1' && !e.held) { // Hồi Nhạn: hai vòng xoáy
    put('vong', { size: far, roll: 0.12, reveal: 1.2, fade: 1.1, y: 1 });
    ink.stroke('vong', { ...at, dir: dir + 2.4, size: far * 0.72, color: steel, delay: delay + 0.07, roll: -0.14, reveal: 1.2, y: 0.7 });
  } else if (id === 'dao-1') { // Lạc Nhạn: ba đường lướt song song và cánh nhạn ở cuối
    for (const k of [-1, 0, 1]) ink.stroke('dam', { x: e.x - Math.sin(dir) * k * 0.55, z: e.z + Math.cos(dir) * k * 0.55, y: 0.9, dir, size: far * (k ? 0.85 : 1.05), color: k ? steel : main, delay: Math.abs(k) * 0.05, reveal: 1, fade: 1.6 });
    for (const s of [0, 1]) put('chem', { ...go(far * 0.8), size: 2.1, flip: s === 1, delay: delay + 0.04 * s, roll: s ? -0.3 : 0.3 });
  } else if (id === 'dao-2' && !e.held) { // Đao Khí: hai vành trăng bay đi
    put('chem', { size: range * 1.25, roll: 0.1 });
    for (const k of [0, 1]) ink.stroke('chem', { ...go(0.6 - k * 0.5), dir, size: 2.2 - k * 0.5, color: k ? steel : main, delay: delay + k * 0.05, vel: fly(far * 2.6), reveal: 0.6, fade: 2.2 });
  } else if (id === 'dao-2') { // Đoạn Nhạc
    put('vong', { size: far, reveal: 1.4, fade: 1.6, y: 0.9 });
    ink.stroke('vong', { ...at, dir: dir + 3, size: far * 0.7, color: '#fff1c8', delay: delay + 0.06, reveal: 1.3, fade: 1.3, y: 1.2 });
    around(far * 0.75, 'no', 7, { y: 0.1, size: 0.8, color: steel, lie: 'flat', delay: delay + 0.08, fade: 1.8, under: true });
    dust(0, 1.6); dust(Math.PI, 1.6);
  } else if (id === 'quyen-0' && !e.held) { // Đảo Sơn Cước: vệt chân quét cong
    put('chem-len', { size: far, y: 1, roll: 0.3, reveal: 0.9 });
    ink.stroke('no', { ...go(far * 0.7), y: 1, dir, size: 0.9, color: '#fff0cf', lie: 'face', delay: delay + 0.04 });
    dust(Math.PI, 1);
  } else if (id === 'quyen-0') { // Chấn Địa
    ink.stroke('vong', { x: e.x, z: e.z, y: 0.06, dir, size: far, color: main, delay, reveal: 1.6, fade: 1.6, under: true });
    around(far * 0.55, 'no', 5, { y: 0.08, size: 0.7, color: EARTH, lie: 'flat', delay: delay + 0.04, fade: 1.8, under: true });
    for (const a of [0, 1.6, 3.1, 4.7]) dust(a, 1.2);
  } else if (id === 'quyen-1') { // Băng Quyền, Thiết Sơn Kháo: mũi lực xuyên và các vòng nổ dọc đường
    put('dam', { size: far * 1.05, y: 1.1, reveal: e.held ? 1.2 : 0.7, fade: 1.4 });
    for (const r of e.held ? [0.35, 0.65, 0.95] : [0.6, 0.95]) ink.stroke('no', { ...go(far * r), y: 1.1, dir, size: (e.held ? 1.3 : 0.9) * (0.7 + r * 0.4), color: r > 0.9 ? '#fff3d8' : steel, lie: 'face', delay: delay + r * 0.06, fade: 1.2 });
    if (e.held) { put('chuong', { ...go(far * 0.6), size: 1.9, y: 1.1, lie: 'face' }); dust(0, 1.7); dust(0.6, 1.1); }
  } else if (!e.held) { // Bài Vân: ba lớp chưởng lực đẩy tới
    for (const a of [-0.5, 0, 0.5]) ink.stroke('chuong', { ...go(0.4, a), y: 1.1, dir: dir + a, size: far * (a ? 0.6 : 0.8), color: a ? steel : main, delay: delay + Math.abs(a) * 0.08, lie: 'face', vel: fly(far * 1.4, a), fade: 1.7 });
  } else { // Vạn Quân
    for (const k of [1, 0.66, 0.36]) ink.stroke('vong', { x: e.x, z: e.z, y: 0.06, dir: dir + k * 5, size: far * k, color: k > 0.5 ? main : '#fff1c8', delay: delay + (1 - k) * 0.12, reveal: 1.7, fade: 1.8, under: true });
    around(far * 0.72, 'bang', 6, { y: 0.02, size: 1.2, color: steel, lie: 'stand', delay: delay + 0.07, reveal: 1.2, fade: 1.6 });
    for (const a of [0, 2.1, 4.2]) dust(a, 1.5);
  }
}
