// PROTOTYPE - NOT FOR PRODUCTION
// Trang trí của từng map: lối mòn, vũng nước, cỏ lá rải, khối đá gỗ ở rìa, vật tranh vẽ thêm sau.
// Chỉ có số liệu và phép tính, không đụng Three.js; view/scene.js vẽ. Khối trong DECOR nằm ngoài sân 30 x 22 m; khối trong sân lấy từ `blocks` của map.
import { createRng } from '../sim/rng.js';
import { MAPS } from './maps.js';

/** Vùng nền được tô: mét, tâm ở giữa sân. */
export const FIELD = { w: 40, d: 32, cols: 160, rows: 128 };
/** Hướng bóng đổ khi không có đèn: trăng ở tây bắc. */
export const MOON = { x: 0.62, z: 0.78 };

// ---- Số liệu từng map ----
// paths: lối mòn, w là bề rộng (m). puddles: [x, z, bán kính]. trail, patch: ảnh nền thứ hai, cỡ (m), màu nhân, độ đậm.
// scatter: [loại, số lượng, cỡ (m), chỗ]. Chỗ: 'mep' ven lối mòn, 'co' xa lối mòn, 'ria' gần biên, 'deu' khắp nơi.
// solids: khối ở rìa, xem BUILD. props: vật tranh vẽ; id chưa có trong art.json thì bỏ qua, có ảnh là tự hiện.
// mood: sắc riêng của nơi chốn. ground nhân vào nền, sat độ tươi, night màu bóng tối, rain mưa (0 tới 1.5), drift thứ bay trong gió [màu, số lượng].
// water: kênh nước [x1, z1, x2, z2]. fires: chỗ có lửa trại, cũng là một ngọn đèn.
// far: lớp xa sau mép bắc. near: [ảnh, x, z, cỡ], bóng tối gần máy quay, chỉ hiện khi đứng sát mép nam hoặc hai bên.
/** Hai tòa nhà gấp thành khối: mặt tiền dựng, mái ngả ra sau, có mái sau và tường hông. Phần của ảnh tính từ mép trên. */
export const FRONTS = {
  'quan-ruou': { wide: 0.88, eave: 0.37, ridge: 0.05, ridgeX: [0.19, 0.81], wallX: [0.055, 0.945], wall: 3.3, lean: 1.5, over: 0.35, rise: 1.5, run: 2.5 },
  'chua-thieu-lam': { wide: 0.95, eave: 0.38, ridge: 0.05, ridgeX: [0.28, 0.72], wallX: [0.05, 0.95], wall: 4.4, lean: 1.8, over: 0.35, rise: 2.2, run: 2.6 },
  'nha-tranh': { wide: 0.95, eave: 0.47, ridge: 0.05, ridgeX: [0.15, 0.85], wallX: [0.07, 0.93], wall: 2.9, lean: 1.2, over: 0.35, rise: 1.6, run: 1.9 },
  'cong-trang': { wide: 0.95, eave: 0.27, ridge: 0.02, ridgeX: [0.29, 0.71], wallX: [0.02, 0.98], wall: 4, lean: 1.7, over: 0.3, rise: 1.3, run: 1.9 },
};
export const DECOR = {
  'vo-tich': {
    seed: 11, mood: { ground: [1.2, 1.36, 1.6], sat: 1.15, night: '#0a1320', rain: 1, drift: null }, water: [[-26, 12.5, 26, 24]],
    trail: { id: 'nen-nui', size: 7, tint: [1.2, 1.08, 0.94], k: 0.62 }, patch: { id: 'nen-nui', size: 9, tint: [0.72, 0.76, 0.8], k: 0.45 },
    paths: [
      { w: 1.5, pts: [[17, 0.2], [11, 0.4], [5.5, -2.6], [0, -5.4], [-1.6, -8.4], [-0.6, -11]] },
      { w: 1, pts: [[5.5, -2.6], [5.4, -6], [4.6, -9]] },
      { w: 1, pts: [[0, -5.4], [-5.5, -5.2], [-10.2, -6.8]] },
      { w: 1, pts: [[9, -0.6], [10.8, -3.8], [10.6, -7]] },
    ],
    puddles: [[-6.8, 1.6, 1.5], [3.6, 3.4, 1.1], [12.6, 3.6, 1.4], [-12.6, -2.6, 1.3], [7.9, -8.4, 1], [-3.4, 8.6, 1.5], [-12.4, 8, 1.2], [8.6, 9.2, 1]],
    scatter: [['rom', 46, 0.95, 'ria'], ['rom', 16, 0.8, 'mep'], ['soi', 34, 0.7, 'mep'], ['la', 26, 0.7, 'deu'], ['co', 16, 0.8, 'ria'], ['nut', 14, 1.5, 'deu']],
    solids: [
      ['thuyen', -6.5, 14.4, 4.2, 0], ['thuyen', 5.4, 14.9, 4.8, 1], ['thuyen', 13.6, 14.1, 3.6, 0], ['bac', 0, 14.2, 3], ['co', -9.6, -10.7, 3.4, 1], ['co', 9.6, -10.7, 3.4, 0],
      ['nen', -8.7, -14, 8.7, -11.3, 0.3], ['nen', -2.4, -11.3, 2.4, -11.02, 0.15],
      ['tuongNgoi', -17, -12.5, -11, -12.5, 0.85], ['tuongNgoi', 11, -12.5, 17, -12.5, 0.85],
      ['tuong', -17, -11.8, -17, 11.6, 0.6], ['tuong', 17, -11.8, 17, -2.9, 0.6], ['tuong', 17, 2.9, 17, 11.6, 0.6], ['bo', -17, 11.9, 17, 11.9, 0.26],
      ['thung', -12, -11.6, 0.75, 0.2], ['thung', -11.95, -11.62, 0.5, 0.6, 0.75], ['thung', 16.1, -7.2, 0.9, 0.15], ['thung', 16.2, -8.3, 0.7, -0.2], ['thung', -16.1, -7.5, 0.85, 0.1], ['thung', -16.2, 3.6, 0.7, 0.5],
      ['cot', -16.2, 11.6, 1.5], ['cot', 16.2, 11.6, 1.5], ['cot', 16.4, -2.6, 1.6], ['cot', 16.4, 2.6, 1.6],
    ],
    props: [{ id: 'nha-dan', x: -15.6, z: -14.4, scale: 1 }, { id: 'nha-dan', x: 15.6, z: -14.4, scale: 1 }, { id: 'xe-do', x: 20.6, z: 6.8, scale: 1 }],
    far: 'mai', near: [['den-long', -13.4, 15.2, 1.5], ['cay-hanh', 14.8, 15.4, 1.2], ['cay-hanh', -20.6, 10.6, 1.2], ['cay-hanh', 20.6, 9.4, 1.2]],
  },
  'duong-nui': {
    seed: 23, mood: { ground: [2, 1.5, 1.02], sat: 1.35, night: '#1b120b', rain: 0, drift: ['#c98a45', 70] }, fires: [[-11, -5.2]],
    trail: { id: 'nen-nui', size: 5.5, tint: [1.62, 1.42, 1.18], k: 0.8 }, patch: { id: 'nen-rung', size: 8, tint: [0.92, 1.04, 0.86], k: 0.85 },
    paths: [
      { w: 2.1, pts: [[-18, 0], [-13, 0.2], [-7.5, 1.6], [-2, 0.4], [4, -0.8], [9.5, 0.9], [18, 0]] },
      { w: 1.6, pts: [[1.4, -0.4], [2.2, -3.6], [0.4, -7], [0, -14]] }, { w: 1.5, pts: [[-7.5, 1.6], [-7.8, 5], [-6.6, 9], [-6.6, 16]] },
    ],
    puddles: [[-5.4, 1.9, 1], [7.4, 0.4, 1.1], [-9.6, -6.2, 1.4], [5.8, 6.8, 1.5], [12, -6.8, 1.1], [-3, 8, 1.1]],
    scatter: [['co', 90, 1.05, 'co'], ['co', 34, 0.85, 'mep'], ['soi', 70, 0.75, 'mep'], ['soi', 22, 0.9, 'co'], ['la', 26, 0.6, 'deu']],
    solids: [
      ['coc', -15.6, -11.2, -7, -11.2, 1.5], ['coc', -16.2, -10.6, -16.2, -6.4, 1.5], ['coc', 13.8, 11.4, 16, 6, 1.3], ['co', -15.6, -7.6, 3.4, 0], ['co', 4.4, -10.8, 3, 0], ['xe', -5.4, 12.9, 1.2],
      ['tuong', -17, -11.8, -3.8, -11.8, 0.46], ['tuong', 3.8, -11.8, 17, -11.8, 0.46],
      ['da', -16.3, -9.6, 1, 0.9], ['da', -16.5, -5.2, 0.8, 0.7], ['da', -16.2, 4, 0.95, 0.85], ['da', -16.8, 8.6, 1.2, 1.1], ['da', 16.4, -8.4, 1.15, 1], ['da', 16.3, 3.9, 0.8, 0.7], ['da', 16.6, 9.4, 1.2, 1],
      ['da', -8, 12.3, 0.9, 0.6], ['da', 5, 12.4, 1, 0.6], ['da', -13.4, 12.2, 0.8, 0.55], ['da', 11.8, 12.2, 0.7, 0.5],
      ['chong', 4.6, -11.35, 0.5], ['chong', -16, 2.9, 0.42], ['chong', 16, -2.9, 0.42],
      ['rao', -16.2, -8, -16.2, -3.1], ['rao', 16.1, 4.8, 16.1, 11], ['bo', -5.8, 12, 3.2, 12, 0.24], ['bac', 0, -11.4, 3.2],
    ],
    props: [{ id: 'hang-rao', x: 12.4, z: -12.6, scale: 0.8 }, { id: 'bia-da', x: 4.4, z: -12.2, scale: 1 }, { id: 'tang-da', x: -11.6, z: -12.4, scale: 1 }, { id: 'bui-co', x: -17.2, z: -2.6, scale: 1 }, { id: 'bui-co', x: 17.4, z: 6.6, scale: 1.1 }, { id: 'bui-co', x: 9.4, z: -12.2, scale: 0.9 }],
    far: 'nui', near: [['thong-da', -11.6, 15.6, 1.3], ['thong-da', 12.4, 15.4, 1.2], ['thong-da', -20.8, 9.4, 1.3], ['thong-da', 20.8, 8.6, 1.3]],
  },
  'rung-hanh': {
    seed: 37, mood: { ground: [1.3, 1.75, 1.2], sat: 1.5, night: '#0d1812', rain: 0, drift: ['#f3b4c4', 190] }, fires: [[6, -4.6]],
    trail: { id: 'nen-nui', size: 6, tint: [1.3, 1.16, 1.02], k: 0.78 }, patch: { id: 'nen-nui', size: 9, tint: [0.66, 0.72, 0.72], k: 0.55 },
    paths: [
      { w: 1.7, pts: [[0, 16], [0.2, 10], [-1.5, 6.4], [0.6, 2.6], [0, -2.4]] },
      { w: 1, pts: [[0, -2.4], [-4, -4.6], [-8.4, -4.4]] }, { w: 1, pts: [[0, -2.4], [3.6, -4.6], [8.6, -3.4]] },
      { w: 2.7, pts: [[-1.4, -2.8], [1.6, -2.8]] },
    ],
    puddles: [[-9.6, 4.6, 1.5], [6.4, 5.2, 1.1], [11.8, -7.6, 1.3], [-5, -8.6, 1.1]],
    scatter: [['canh', 120, 0.95, 'deu'], ['canh', 40, 0.9, 'mep'], ['co', 60, 1, 'co'], ['re', 9, 1.7, 'ria'], ['la', 16, 0.6, 'deu'], ['soi', 14, 0.6, 'mep']],
    solids: [
      ['nen', -3.4, -14.4, 3.4, -11.4, 0.42], ['co', -3.9, -11.2, 3.6, 3], ['co', 3.9, -11.2, 3.6, 3], ['gay', -2.5, -12.6, 0.5], ['gay', 2.5, -12.6, 0.5],
      ['da', -15, -11.9, 0.7, 0.5], ['da', -13.8, -11.7, 0.4, 0.3], ['da', -9.4, -11.8, 0.8, 0.55], ['da', 8.6, -11.8, 0.9, 0.65], ['da', 9.8, -11.6, 0.45, 0.3], ['da', 14.4, -11.8, 0.8, 0.6],
      ['rao', -8, -11.9, -5.6, -11.9], ['rao', 10.8, -11.9, 13.4, -11.9],
      ['da', -4.6, -11.9, 1, 0.75], ['da', 3.9, -11.8, 0.8, 0.6], ['da', -16.2, -7.4, 1, 0.8], ['da', -16.4, 1.6, 0.9, 0.8], ['da', 16.3, -5, 1.1, 0.9], ['da', 16.4, 5.4, 0.9, 0.7], ['da', 15.9, 6.4, 0.45, 0.35],
      ['da', -8.4, 12.2, 0.9, 0.55], ['da', 9.6, 12.2, 1, 0.55], ['chong', -15.9, 6, 0.45], ['chong', 5.6, 12, 0.4], ['chong', 1.6, -11.6, 0.5],
      ['rao', -15.2, 12, -4.2, 12], ['rao', 4.2, 12.1, 8, 12.1], ['rao', 16.4, -3.4, 16.4, 4],
    ],
    props: [{ id: 'bui-co', x: -11.6, z: -12, scale: 1 }, { id: 'bui-co', x: 10.8, z: -12.1, scale: 1.1 }, { id: 'tang-da', x: -17.4, z: 4.4, scale: 1 }, { id: 'bia-da', x: -1.8, z: -12.3, scale: 0.9 }],
    far: 'cay', near: [['cay-hanh', -9.6, 15.6, 1.3], ['cay-hanh', 10.4, 15.6, 1.2], ['cay-hanh', -20.6, 8.8, 1.3], ['cay-hanh', 20.8, 9.6, 1.3]],
  },
  'tu-hien-trang': {
    seed: 53, mood: { ground: [1.55, 1.4, 1.5], sat: 0.8, night: '#160b10', rain: 1.4, drift: ['#e9e3d6', 45] },
    trail: { id: 'nen-nui', size: 8, tint: [1.1, 1.02, 0.94], k: 0.4 }, patch: { id: 'nen-rung', size: 9, tint: [0.7, 0.78, 0.68], k: 0.42 },
    paths: [{ w: 1.8, pts: [[-18, 0], [-12, 0.2], [-6, -1], [-1, -4], [0, -8], [0, -11.4]] }, { w: 1, pts: [[-3, -2.6], [3, 0.6], [9, 2.6]] }],
    puddles: [[4.8, -4.6, 1.3], [-8.4, 5.6, 1.5], [11.4, 7.4, 1.2], [-11.2, -6.4, 1.1], [1.4, 8, 1.2]],
    scatter: [['nut', 60, 1.7, 'deu'], ['la', 60, 0.75, 'deu'], ['la', 30, 0.8, 'ria'], ['giay', 13, 0.62, 'ria'], ['giay', 5, 0.55, 'deu'], ['soi', 24, 0.6, 'ria'], ['co', 26, 0.7, 'ria']],
    solids: [
      ['tham', -17, -0.95, -0.95, 0.95], ['tham', -0.95, -11, 0.95, 0.95], ['gia', -12.4, -11.3, 1.5], ['gia', 11, -11.3, 1.5], ['gia', 16, 1, 1.4], ['co', -9, -10.9, 3.6, 2], ['co', 9, -10.9, 3.6, 2], ['co', -15.8, 9.8, 3.2, 2], ['co', 15.8, 9.8, 3.2, 2],
      ['nen', -8.6, -14, 8.6, -11.3, 0.3], ['nen', -3, -11.3, 3, -11.02, 0.15],
      ['tuongNgoi', -17, -12.5, -9, -12.5, 0.95], ['tuongNgoi', 9, -12.5, 17, -12.5, 0.95],
      ['tuongNgoi', 17.1, -11.6, 17.1, 11.6, 0.8], ['tuongNgoi', -17.1, -11.6, -17.1, -3, 0.8], ['tuongNgoi', -17.1, 3, -17.1, 11.6, 0.8], ['bo', -17, 11.9, 17, 11.9, 0.3],
      ['cot', -16.5, -2.6, 1.7], ['cot', -16.5, 2.6, 1.7], ['thung', 16.1, -7.2, 0.9, 0.12], ['thung', 16.1, -6.2, 0.7, -0.2], ['thung', -16, -8.2, 0.85, 0.2], ['chong', 16, 8.6, 0.42], ['da', -12.2, 12.4, 0.8, 0.5],
    ],
    props: [{ id: 'xe-do', x: 20.8, z: 3.4, scale: 1 }, { id: 'bia-da', x: -15.4, z: -12, scale: 0.9 }, { id: 'hang-rao', x: 11.6, z: 12.6, scale: 0.8 }, { id: 'bui-co', x: -17.6, z: 5.4, scale: 0.8 }],
    far: 'mai', near: [['den-long', -13, 14.6, 1.5], ['thong-da', 13.4, 15.6, 1.2], ['thong-da', 20.8, 10.4, 1.2], ['thong-da', -20.6, 9.6, 1.2]],
  },
  'thieu-that': {
    seed: 71, mood: { ground: [1.1, 1.45, 1.3], sat: 1.1, night: '#0a1614', rain: 0, drift: ['#8fae7c', 90] }, fires: [[5.6, -7.8]],
    trail: { id: 'nen-nui', size: 6, tint: [1.2, 1.12, 1], k: 0.8 }, patch: { id: 'nen-nui', size: 9, tint: [0.62, 0.7, 0.68], k: 0.5 },
    paths: [{ w: 1.7, pts: [[0, 16], [0.4, 9], [-1, 4], [1.4, -1], [6, -5.6], [9.6, -9], [9.6, -14]] }, { w: 1.3, pts: [[0.6, 0.6], [-2.6, -2.8], [-4.4, -7]] }],
    puddles: [[-8.4, -1.4, 1.2], [8.4, 1.4, 1.3], [-5.6, 7, 1.2]],
    scatter: [['la', 70, 0.7, 'deu'], ['co', 80, 1, 'co'], ['co', 26, 0.8, 'mep'], ['rom', 26, 0.9, 'mep'], ['soi', 24, 0.7, 'mep']],
    solids: [
      ['rao', -13, -5.6, -9, -5.6], ['rao', -0.6, -5.8, 2.6, -5.8], ['chong', -8.6, -6.6, 0.45], ['thung', -1.4, -7, 0.7, 0.2],
      ['da', -16.4, -8, 1, 0.9], ['da', 16.4, -7, 1.1, 0.9], ['da', -16.6, 4, 0.9, 0.8], ['da', 16.6, 2, 1, 0.9], ['bac', 9.6, -11.4, 3],
    ],
    props: [{ id: 'bui-co', x: -9.6, z: -12, scale: 1 }, { id: 'bui-co', x: 5.4, z: -12.2, scale: 1 }, { id: 'bia-da', x: 12, z: -12, scale: 0.9 }],
    far: 'nui', near: [['bui-truc', -10.4, 15.8, 1.3], ['bui-truc', 11.4, 15.8, 1.3], ['bui-truc', -20.4, 8.8, 1.3], ['bui-truc', 20.6, 9.4, 1.3]],
  },
  'thieu-lam': {
    seed: 89, mood: { ground: [1.75, 1.5, 1.2], sat: 0.95, night: '#140f0a', rain: 0, drift: ['#ffb45e', 60] },
    trail: { id: 'nen-nui', size: 8, tint: [1.2, 1.08, 0.92], k: 0.35 }, patch: { id: 'nen-rung', size: 9, tint: [0.74, 0.78, 0.62], k: 0.35 },
    paths: [{ w: 2.6, pts: [[0, 16], [0, 6], [0, -1], [0, -11]] }],
    puddles: [[-6.4, 6.8, 1.1], [12, 3, 1.2]],
    scatter: [['nut', 60, 1.7, 'deu'], ['la', 60, 0.75, 'ria'], ['la', 24, 0.7, 'deu'], ['giay', 10, 0.55, 'ria'], ['soi', 20, 0.6, 'ria']],
    solids: [
      ['nen', -9.8, -13, 9.8, -10, 0.42], ['nen', -3, -10, 3, -9.6, 0.21],
      ['tuongNgoi', -17, -12.5, -10, -12.5, 1], ['tuongNgoi', 10, -12.5, 17, -12.5, 1], ['tuongNgoi', 17.1, -11.6, 17.1, 11.6, 0.85], ['tuongNgoi', -17.1, -11.6, -17.1, 11.6, 0.85],
      ['bo', -17, 11.9, -2.4, 11.9, 0.3], ['bo', 2.4, 11.9, 17, 11.9, 0.3], ['co', -7.6, -10.6, 3.6, 3], ['co', 7.6, -10.6, 3.6, 3], ['gia', -12.8, -11.2, 1.5], ['gia', 12.8, -11.2, 1.5], ['dong', -13.4, 8.4, 0.9],
    ],
    props: [],
    far: 'nui', near: [['thong-da', -11.4, 15.6, 1.2], ['thong-da', 12, 15.6, 1.2], ['thong-da', 20.8, 9.4, 1.2], ['thong-da', -20.6, 9.4, 1.2]],
  },
};
for (const [id, d] of Object.entries(DECOR)) for (const { x, z, draw: [kind, ...size] } of MAPS[id].blocks ?? []) if (kind !== 'an') d.solids.push([kind, x, z, ...size]); // 'an': chỉ chắn đường, hình là tranh
// Đá to ở rìa cũng là tranh.
for (const d of Object.values(DECOR)) {
  const big = ([kind, , , r]) => kind === 'da' && r >= 0.4;
  d.props.push(...d.solids.filter(big).map(([, x, z, r]) => ({ id: 'da-lon', x, z: z + r * 0.4, scale: r / 1.25 })));
  d.solids = d.solids.filter((o) => !big(o));
}

// ---- Lối mòn, vũng nước, mảng sáng tối ----
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/** Nhiễu mượt 0 tới 1, có seed. */
function noise(seed) {
  const rng = createRng(seed);
  const table = Float32Array.from({ length: 4096 }, () => rng());
  const at = (i, j) => table[((j & 63) << 6) | (i & 63)];
  const one = (x, y) => {
    const i = Math.floor(x); const j = Math.floor(y);
    const u = smooth(0, 1, x - i); const v = smooth(0, 1, y - j);
    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
  return (x, y) => one(x, y) * 0.55 + one(x * 2.1 + 7, y * 2.1 + 3) * 0.29 + one(x * 4.3 + 1, y * 4.3 + 9) * 0.16;
}
/** Bo tròn đường gấp khúc. */
function curve(pts) {
  for (let k = 0; k < 2; k++) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) for (const s of [0.25, 0.75]) out.push([mix(pts[i - 1][0], pts[i][0], s), mix(pts[i - 1][1], pts[i][1], s)]);
    pts = [...out, pts.at(-1)];
  }
  return pts;
}
function toSegment(x, z, [ax, az], [bx, bz]) {
  const dx = bx - ax; const dz = bz - az;
  const k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - ax - dx * k, z - az - dz * k);
}

/** Cách mép lối mòn bao xa (m), âm là đang ở trong lối. */
function trailDistance(d) {
  const lines = d.paths.map((p) => ({ w: p.w, pts: curve(p.pts) }));
  return (x, z) => {
    let best = 99;
    for (const { w, pts } of lines) for (let i = 1; i < pts.length; i++) best = Math.min(best, toSegment(x, z, pts[i - 1], pts[i]) - w / 2);
    return best;
  };
}

/** Bốn kênh 0 tới 255 cho mỗi ô: sáng tối, lối mòn, vũng nước, mảng nền thứ hai. */
export function groundField(id) {
  const d = DECOR[id];
  const { w, d: depth, cols, rows } = FIELD;
  const out = new Uint8Array(cols * rows * 4);
  const far = trailDistance(d);
  const n = noise(d.seed);
  const boxes = solidBoxes(d);
  for (let j = 0, o = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++, o += 4) {
      const x = ((i + 0.5) / cols - 0.5) * w; const z = ((j + 0.5) / rows - 0.5) * depth;
      const wob = n(x * 0.55 + 20, z * 0.55 + 5) - 0.5;
      let tone = 0.5 + (n(x * 0.13 + 3, z * 0.13 + 8) - 0.5) * 1.5 + wob * 0.3;
      let near = 9; // cách khối ở rìa, lệch theo hướng trăng
      for (const [x1, z1, x2, z2, h] of boxes) near = Math.min(near, Math.hypot(Math.max(x1 - x, x - x2 - MOON.x * h, 0), Math.max(z1 - z, z - z2 - MOON.z * h, 0)));
      tone *= mix(0.25, 1, smooth(0, 0.55, near));
      let wet = 0;
      for (const [px, pz, r] of d.puddles) wet = Math.max(wet, 1 - Math.hypot((x - px) * 0.75, (z - pz) * 1.35) / r / 1.5);
      for (const [x1, z1, x2, z2] of d.water ?? []) wet = Math.max(wet, smooth(-0.35, 0.25, Math.min(x - x1, x2 - x, z - z1, z2 - z)) * 1.4);
      out[o] = Math.min(1, Math.max(0, tone)) * 255;
      out[o + 1] = smooth(0.75, -0.75, far(x, z) + wob * 2.6) * 255;
      out[o + 2] = wet > 0 ? Math.min(1, Math.max(0, wet + wob * 1.1)) * 255 : 0;
      out[o + 3] = smooth(0.46, 0.62, n(x * 0.2 + 31, z * 0.2 + 17)) * 255;
    }
  }
  return out;
}

/** Cỏ, sỏi, rơm, cánh hoa rải sẵn: { kind, x, z, size, turn, flip, shade, pick }. `amount` nhân số lượng. */
export function scatter(id, amount = 1) {
  const d = DECOR[id];
  const rng = createRng(d.seed * 101);
  const far = trailDistance(d);
  const out = [];
  for (const [kind, count, size, where] of d.scatter) {
    for (let k = 0, tries = 0; k < count * amount && tries < count * 40; tries++) {
      const x = (rng() - 0.5) * 35; const z = (rng() - 0.5) * 26;
      const t = far(x, z);
      const rim = Math.max(Math.abs(x) / 15, Math.abs(z) / 11);
      const open = Math.max(0, 1 - Math.hypot(x, z) / 7); // giữa sân thưa cho dễ nhìn lúc đánh
      const like = { mep: t > -0.4 && t < 0.9 ? 1 : 0, co: t > 0.7 ? 0.35 + rim * 0.5 : 0, ria: smooth(0.55, 0.95, rim), deu: 0.6 }[where] * (1 - 0.65 * open);
      if (rng() > like) continue;
      if (kind !== 'canh' && kind !== 'la' && d.puddles.some(([px, pz, r]) => Math.hypot(x - px, z - pz) < r)) continue;
      out.push({ kind, x, z, size: size * (0.7 + rng() * 0.6), turn: kind === 'co' ? (rng() - 0.5) * 0.4 : rng() * 6.283, flip: rng() < 0.5, shade: 0.75 + rng() * 0.3, pick: rng() });
      k++;
    }
  }
  return out;
}

// ---- Khối ở rìa ----
const STONE = [0.5, 0.49, 0.47]; const WOOD = [0.42, 0.29, 0.19]; const PLASTER = [0.56, 0.55, 0.51]; const TILE = [0.25, 0.29, 0.32];

/** Gom mọi khối vào một bộ mảng. face: vị trí trong mặt và cỡ mặt (m) để tô viền mực; out: hướng phình của lớp viền ngoài. */
function mesh() {
  const a = { position: [], normal: [], color: [], face: [], out: [], index: [] };
  const poly = (pts, color, mid, edges = true) => {
    const [p, q, r] = pts;
    const u = q.map((v, i) => v - p[i]); const v = (pts[3] ?? r).map((c, i) => c - p[i]);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n) || 1; n = n.map((c) => c / len);
    const w = Math.hypot(...u); const h = Math.hypot(...v);
    const at = a.position.length / 3;
    pts.forEach((c, i) => {
      a.position.push(...c); a.normal.push(...n); a.color.push(...color);
      a.face.push(...(edges ? [i === 1 || i === 2 ? w : 0, i > 1 ? h : 0, w, h] : [40 + c[0], 40 + c[1] + c[2], 99, 99]));
      const o = c.map((e, k) => e - mid[k]); const l = Math.hypot(...o) || 1;
      a.out.push(...o.map((e) => (edges ? Math.sign(e) * 0.7 : e / l)));
    });
    a.index.push(at, at + 1, at + 2); if (pts[3]) a.index.push(at, at + 2, at + 3);
  };
  /** Hộp: tâm đáy (x, y, z), cỡ w h d, xoay quanh trục đứng, `top` là mặt trên thu lại. */
  const box = (x, y, z, w, h, d, turn, color, top = 1) => {
    const c = Math.cos(turn); const s = Math.sin(turn);
    const at = (i, j, k) => { const t = j > 0 ? top : 1; const px = (i * w * t) / 2; const pz = (k * d * t) / 2; return [x + px * c + pz * s, y + j * h, z - px * s + pz * c]; };
    const mid = [x, y + h / 2, z];
    poly([at(-1, 1, 1), at(1, 1, 1), at(1, 1, -1), at(-1, 1, -1)], color, mid);
    poly([at(-1, 0, 1), at(1, 0, 1), at(1, 1, 1), at(-1, 1, 1)], color, mid);
    poly([at(1, 0, -1), at(-1, 0, -1), at(-1, 1, -1), at(1, 1, -1)], color, mid);
    poly([at(1, 0, 1), at(1, 0, -1), at(1, 1, -1), at(1, 1, 1)], color, mid);
    poly([at(-1, 0, -1), at(-1, 0, 1), at(-1, 1, 1), at(-1, 1, -1)], color, mid);
  };
  return { a, poly, box };
}

const tinted = (c, rng, k = 0.22) => { const s = 1 - k / 2 + rng() * k; return c.map((v) => v * s); };
/** Đi dọc đoạn thẳng, mỗi viên dài khoảng `step`: gọi fn(x, z, dài, góc xoay). */
function along(x1, z1, x2, z2, step, rng, fn) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const turn = -Math.atan2(z2 - z1, x2 - x1);
  for (let t = 0; t < len - 0.05;) {
    let s = step * (0.75 + rng() * 0.5);
    if (len - t - s < step * 0.5) s = len - t;
    const k = (t + s / 2) / len;
    fn(mix(x1, x2, k), mix(z1, z2, k), s, turn);
    t += s;
  }
}

const RED = [0.62, 0.13, 0.1]; const WHITE = [0.8, 0.78, 0.72]; const BLUE = [0.2, 0.36, 0.5]; const BAMBOO = [0.62, 0.6, 0.3]; const JAR = [0.5, 0.28, 0.17];
const CLOTHS = [RED, BLUE, WHITE, BAMBOO];
const BUILD = {
  /** Sạp chợ: bốn cọc, mái vải dốc, bàn hàng, vò và rổ. */
  sap({ box, poly }, rng, x, z, r, dye) {
    const c = CLOTHS[dye]; const w = r * 1.05;
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(x + i * w, 0, z + j * r * 0.62, 0.09, j > 0 ? 1.5 : 2.05, 0.09, 0, tinted(WOOD, rng));
    for (let k = 0; k < 6; k++) { const a = x - w * 1.15 + (k * w * 2.3) / 6; const b = a + (w * 2.3) / 6; poly([[a, 1.42, z + r * 0.95], [b, 1.42, z + r * 0.95], [b, 2.14, z - r * 0.8], [a, 2.14, z - r * 0.8]], k % 2 ? c : WHITE, [x, 1, z]); poly([[a, 1.24, z + r * 0.96], [b, 1.24, z + r * 0.96], [b, 1.43, z + r * 0.95], [a, 1.43, z + r * 0.95]], k % 2 ? c.map((v) => v * 0.8) : WHITE.map((v) => v * 0.8), [x, 1, z]); }
    box(x, 0, z - 0.1, w * 1.8, 0.62, r * 0.8, 0, tinted(WOOD, rng));
    for (let k = 0; k < 5; k++) box(x - w * 0.7 + k * w * 0.35, 0.62, z - 0.05 + (rng() - 0.5) * 0.3, 0.26, 0.18 + rng() * 0.16, 0.26, rng(), [JAR, BAMBOO, RED, [0.35, 0.5, 0.25]][k % 4], 0.75);
    for (const i of [-0.6, 0.5]) box(x + i * w, 0, z + r * 0.75, 0.36, 0.42, 0.36, 0.4, tinted(JAR, rng), 0.7);
  },
  /** Cờ: cột tre, xà ngang và lá cờ dài có đuôi nheo. */
  co({ box, poly }, rng, x, z, h, dye) {
    const c = CLOTHS[dye]; const w = 0.62;
    box(x, 0, z, 0.3, 0.16, 0.3, 0, tinted(STONE, rng)); box(x, 0, z, 0.1, h, 0.1, 0, tinted(WOOD, rng)); box(x + w * 0.55, h - 0.24, z, w * 1.3, 0.07, 0.07, 0, WOOD);
    const a = x + 0.08; const b = a + w; const m = (a + b) / 2; const top = h - 0.24; const low = h * 0.38; const f = z + 0.04;
    poly([[a, low, f], [m, low + 0.26, f], [m, top, f], [a, top, f]], c, [x, h / 2, z - 1]); poly([[m, low + 0.26, f], [b, low, f], [b, top, f], [m, top, f]], c.map((v) => v * 0.88), [x, h / 2, z - 1]);
    box(m, top - 0.62, f + 0.02, 0.24, 0.24, 0.02, 0, dye === 2 ? [0.1, 0.1, 0.12] : WHITE); box(m, top - 1.02, f + 0.02, 0.18, 0.26, 0.02, 0, dye === 2 ? [0.1, 0.1, 0.12] : WHITE);
  },
  /** Thuyền trên kênh: thân thuôn, mui cong. */
  thuyen({ box, poly }, rng, x, z, l, dye) {
    const w = 0.62; const deck = 0.34; const mid = [x, 0.1, z];
    const rim = [[-l / 2, 0], [-l * 0.32, w], [l * 0.32, w], [l / 2, 0], [l * 0.32, -w], [-l * 0.32, -w]];
    const at = ([i, j], y, k = 1) => [x + i * k, y + (Math.abs(i) > l * 0.4 ? 0.26 * (y > 0.1) : 0), z + j * k];
    for (let i = 0; i < 6; i++) { const n = (i + 1) % 6; poly([at(rim[i], 0, 0.8), at(rim[n], 0, 0.8), at(rim[n], deck), at(rim[i], deck)], tinted(WOOD, rng), mid); }
    poly([at(rim[1], deck - 0.05), at(rim[2], deck - 0.05), at(rim[4], deck - 0.05), at(rim[5], deck - 0.05)], WOOD.map((v) => v * 1.3), mid);
    for (let i = 0; i < 5; i++) { const y = 0.3 + 0.72 * Math.sin(((i + 0.5) / 5) * Math.PI); box(x - 0.1, y, z - w + ((i + 0.5) / 5) * w * 2, l * 0.42, 0.07, (w * 2.1) / 5, 0, tinted(BAMBOO, rng).map((v) => v * 0.75)); }
    if (dye) box(x + l * 0.34, deck, z, 0.3, 0.36, 0.3, 0.3, JAR, 0.7);
    box(x - l * 0.36, 0.2, z + 0.1, 0.06, 1.9, 0.06, 0, BAMBOO);
  },
  /** Xe hàng bị cướp: gãy trục, nghiêng, một bánh nằm lăn. */
  xe({ box, poly }, rng, x, z, r) {
    const a = [[-r, 0.72, -r * 0.5], [r * 0.7, 0.2, -r * 0.5], [r * 0.7, 0.2, r * 0.5], [-r, 0.72, r * 0.5]].map(([i, j, k]) => [x + i, j, z + k]);
    poly([a[3], a[2], a[1], a[0]], tinted(WOOD, rng).map((v) => v * 1.2), [x, 0, z]);
    poly([[a[3][0], a[3][1] - 0.14, a[3][2]], [a[2][0], 0.04, a[2][2]], a[2], a[3]], WOOD, [x, 0.3, z - 1]);
    for (let i = 0; i < 4; i++) box(x - r + i * r * 0.5, 0.7 - i * 0.15, z - r * 0.5, 0.08, 0.5, 0.08, 0.1, tinted(WOOD, rng));
    const wheel = (cx, cy, cz, flat) => { for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2; if (flat) box(cx + Math.cos(t) * 0.46, 0, cz + Math.sin(t) * 0.46, 0.12, 0.1, 0.32, -t, tinted(WOOD, rng)); else box(cx + Math.cos(t) * 0.46, cy + Math.sin(t) * 0.46 - 0.08, cz, 0.24, 0.16, 0.1, 0, tinted(WOOD, rng)); } for (const t of [0, 1.05, 2.1]) if (flat) box(cx, 0.02, cz, 0.9, 0.07, 0.08, t, WOOD); };
    wheel(x - r * 0.62, 0.52, z + r * 0.56, false); wheel(x + r * 0.75, 0, z + r * 0.72, true);
    BUILD.thung({ box }, rng, x + r * 0.55, z + 0.05, 0.5, 0.5); BUILD.thung({ box }, rng, x + r * 1.1, z - r * 0.4, 0.42, 1.1); box(x - r * 0.2, 0.44, z, 0.55, 0.3, 0.4, 0.3, BAMBOO, 0.7);
  },
  /** Lều vải của bọn cướp. */
  leu({ box, poly }, rng, x, z, r) {
    const c = tinted([0.45, 0.36, 0.26], rng); const h = r * 1.25; const d = r * 0.9; const mid = [x, 0.4, z];
    poly([[x - r, 0, z + d], [x - r * 0.12, 0, z + d], [x, h, z + d]], c, mid); poly([[x + r * 0.45, 0, z + d], [x + r, 0, z + d], [x, h, z + d]], c.map((v) => v * 0.85), mid);
    poly([[x - r * 0.12, 0, z + d - 0.02], [x + r * 0.45, 0, z + d - 0.02], [x, h, z + d - 0.02]], [0.05, 0.04, 0.04], mid);
    poly([[x + r, 0, z + d], [x + r, 0, z - d], [x, h, z - d], [x, h, z + d]], c.map((v) => v * 0.8), mid); poly([[x - r, 0, z - d], [x - r, 0, z + d], [x, h, z + d], [x, h, z - d]], c.map((v) => v * 1.15), mid);
    box(x, h - 0.1, z + d, 0.07, 0.4, 0.07, 0, WOOD); box(x - r * 0.62, h * 0.38, z + d * 0.2, 0.5, 0.03, 0.4, 0, RED);
  },
  /** Hàng cọc vót nhọn. */
  coc({ box }, rng, x1, z1, x2, z2, h) { along(x1, z1, x2, z2, 0.36, rng, (x, z) => { const t = h * (0.75 + rng() * 0.4); box(x, 0, z, 0.24, t, 0.24, rng(), tinted(WOOD, rng, 0.4), 0.85); box(x, t, z, 0.2, 0.3, 0.2, rng(), WOOD.map((v) => v * 1.4), 0.05); }); },
  /** Mộ người qua đường: nấm đất và bia nghiêng. */
  mo(m, rng, x, z, r) { BUILD.da(m, rng, x, z + 0.1, r, r * 0.55, 0.002); m.box(x, 0, z - r * 0.7, 0.42, 0.85 + rng() * 0.2, 0.12, (rng() - 0.5) * 0.5, tinted(STONE, rng).map((v) => v * 1.25), 0.86); m.box(x + r * 0.5, 0, z + r * 0.7, 0.16, 0.12, 0.16, 0, JAR, 0.7); },
  /** Bếp lửa: vòng đá và củi gác chéo. Ngọn lửa vẽ ở view/scene.js theo `fires`. */
  lua(m, rng, x, z, r) { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; BUILD.da(m, rng, x + Math.cos(a) * r * 0.8, z + Math.sin(a) * r * 0.7, 0.17, 0.2, 0.001); } for (let i = 0; i < 4; i++) m.box(x, 0.04 + i * 0.05, z, r * 1.2, 0.1, 0.12, i * 0.8, WOOD.map((v) => v * 0.55)); },
  /** Bó gậy trúc của Cái Bang cắm vào đống đá, có vò rượu. */
  gay(m, rng, x, z, r) { for (let i = 0; i < 9; i++) m.box(x + (rng() - 0.5) * r, 0, z + (rng() - 0.5) * r * 0.7, 0.07, 1.5 + rng() * 0.8, 0.07, 0, tinted(BAMBOO, rng, 0.5)); BUILD.da(m, rng, x, z + 0.1, r * 0.8, 0.32, 0.001); m.box(x + r * 0.9, 0, z + 0.2, 0.36, 0.4, 0.36, 0.3, tinted(JAR, rng), 0.65); m.box(x + r * 0.9, 0.4, z + 0.2, 0.2, 0.08, 0.2, 0.3, RED); },
  /** Bàn tiệc phủ khăn đỏ; `down` là bàn bị lật. */
  ban({ box }, rng, x, z, r, down) {
    if (down) { box(x, 0, z - 0.2, r * 1.7, r * 0.95, 0.1, 0.15, tinted(WOOD, rng)); for (const i of [-1, 1]) box(x + i * r * 0.6, 0.15, z - 0.5, 0.1, 0.1, 0.6, 0.15, WOOD); box(x + 0.2, 0, z + 0.35, r * 1.3, 0.03, r * 0.8, 0.4, RED); }
    else { box(x, 0, z, r * 1.5, 0.66, r * 0.95, 0, tinted(RED, rng), 0.97); box(x, 0.66, z, r * 1.65, 0.07, r * 1.1, 0, tinted(WOOD, rng)); box(x, 0.73, z, 0.26, 0.34, 0.26, 0.4, JAR, 0.6); }
    for (let i = 0; i < 6; i++) box(x + (rng() - 0.5) * r * 1.4, down ? 0 : 0.73, z + (down ? 0.3 : 0) + (rng() - 0.5) * r * 0.7, 0.17, 0.08, 0.17, rng(), WHITE, 1.2);
    for (const i of [-0.75, 0.75]) box(x + i * r, 0, z + r * (down ? 0.75 : 0.95), 0.4, down ? 0.2 : 0.42, 0.4, rng(), tinted(WOOD, rng));
  },
  /** Giá binh khí dựa tường. */
  gia({ box }, rng, x, z, r) { for (const i of [-1, 1]) box(x + i * r, 0, z, 0.12, 1.3, 0.3, 0, tinted(WOOD, rng)); for (const y of [0.45, 1.15]) box(x, y, z, r * 2, 0.08, 0.1, 0, WOOD); for (let i = 0; i < 7; i++) { const t = 1.6 + rng() * 0.6; const u = x - r * 0.82 + (i * r * 1.64) / 6; box(u, 0, z + 0.12, 0.06, t, 0.06, 0, i % 2 ? RED : WOOD); box(u, t, z + 0.12, i % 3 ? 0.12 : 0.26, 0.36, 0.04, 0, [0.72, 0.76, 0.8], 0.25); } },
  /** Cỗ quan tài phủ khăn trắng: món quà tiễn Kiều Phong. */
  quan({ box }, rng, x, z, r) { for (const i of [-1, 1]) box(x + i * r * 0.6, 0, z, 0.16, 0.3, r * 0.8, 0, WOOD); box(x, 0.3, z, r * 1.8, 0.5, r * 0.62, 0, [0.2, 0.1, 0.09], 1.06); box(x, 0.8, z, r * 1.95, 0.14, r * 0.74, 0, [0.26, 0.13, 0.11], 0.92); box(x - r * 0.1, 0.94, z, r * 0.55, 0.03, r * 0.78, 0, WHITE); box(x - r * 0.1, 0.3, z + r * 0.38, r * 0.55, 0.65, 0.03, 0, WHITE); },
  /** Thảm đỏ trải dài. */
  tham({ box }, rng, x1, z1, x2, z2) { box((x1 + x2) / 2, 0, (z1 + z2) / 2, x2 - x1, 0.013, z2 - z1, 0, [0.5, 0.1, 0.09]); },
  /** Tường đá xếp hai hàng. */
  tuong({ box }, rng, x1, z1, x2, z2, h) {
    for (const row of [0, 1]) along(x1, z1, x2, z2, 0.95, rng, (x, z, s, a) => box(x + (rng() - 0.5) * 0.06, row * h * 0.52, z + (rng() - 0.5) * 0.06, s - 0.03, h * 0.5 * (row ? 0.85 + rng() * 0.4 : 1), 0.62 - row * 0.1, a + (rng() - 0.5) * 0.05, tinted(STONE, rng, 0.4), 0.95));
  },
  /** Bờ đá thấp. */
  bo({ box }, rng, x1, z1, x2, z2, h) {
    along(x1, z1, x2, z2, 1.3, rng, (x, z, s, a) => box(x, 0, z + (rng() - 0.5) * 0.07, s - 0.04, h * (0.8 + rng() * 0.4), 0.5, a + (rng() - 0.5) * 0.04, tinted(STONE, rng, 0.35), 0.95));
  },
  /** Tường vôi có mái ngói hai dốc. */
  tuongNgoi({ box, poly }, rng, x1, z1, x2, z2, h) {
    const len = Math.hypot(x2 - x1, z2 - z1); const ux = (x2 - x1) / len; const uz = (z2 - z1) / len;
    const turn = -Math.atan2(uz, ux);
    along(x1, z1, x2, z2, 1.1, rng, (x, z, s, a) => box(x, 0, z, s - 0.02, 0.26, 0.56, a, tinted(STONE, rng, 0.35)));
    along(x1, z1, x2, z2, 3, rng, (x, z, s, a) => box(x, 0.26, z, s, h - 0.26, 0.4, a, tinted(PLASTER, rng, 0.16)));
    for (const side of [1, -1]) {
      const at = (t, out, y) => [x1 + ux * t - uz * out * side, y, z1 + uz * t + ux * out * side];
      const order = (p) => (side > 0 ? p : [p[1], p[0], p[3], p[2]]);
      const mid = at(len / 2, 0, h);
      poly(order([at(-0.1, 0.55, h - 0.04), at(len + 0.1, 0.55, h - 0.04), at(len + 0.1, 0, h + 0.34), at(-0.1, 0, h + 0.34)]), TILE.map((c) => c * 0.62), [mid[0], h - 1, mid[2]]);
      for (let t = 0.1; t < len; t += 0.3) { // ngói ống: ba mặt và đầu ngói
        const c = tinted(TILE, rng, 0.35);
        const e = (k, up, o, y) => at(t + k, o, y + up);
        const strip = (k1, u1, k2, u2) => poly(order([e(k1, u1, 0.6, h - 0.06), e(k2, u2, 0.6, h - 0.06), e(k2, u2, 0, h + 0.34), e(k1, u1, 0, h + 0.34)]), c, at(t + 0.08, 0.3, h), false);
        strip(0, 0, 0.045, 0.08); strip(0.045, 0.08, 0.125, 0.08); strip(0.125, 0.08, 0.17, 0);
        poly(order([e(0, 0, 0.6, h - 0.06), e(0.17, 0, 0.6, h - 0.06), e(0.125, 0.08, 0.6, h - 0.06), e(0.045, 0.08, 0.6, h - 0.06)]), c.map((v) => v * 1.5), at(t + 0.08, 0.3, h), false);
      }
    }
    box((x1 + x2) / 2, h + 0.3, (z1 + z2) / 2, len + 0.24, 0.16, 0.2, turn, TILE);
  },
  /** Nền đá cao: mặt trên lát tấm lớn, mép trước xếp phiến. */
  nen({ box }, rng, x1, z1, x2, z2, h) {
    along(x1, 0, x2, 0, 1.7, rng, (x, _, s) => {
      const rows = z2 - z1 > 1 ? [[z2 - 0.28, 0.56], [(z1 + z2 - 0.56) / 2, z2 - z1 - 0.56]] : [[(z1 + z2) / 2, z2 - z1]];
      for (const [z, d] of rows) box(x, 0, z, s - 0.02, h, d - 0.02, 0, tinted(STONE, rng, 0.26));
    });
  },
  /** Bậc đá ở lối ra phía bắc. */
  bac({ box }, rng, x, z, w) { for (let i = 0; i < 4; i++) box(x + (rng() - 0.5) * 0.35, 0, z - i * 0.66, w * (0.62 + rng() * 0.2), 0.05 + i * 0.05, 0.56, (rng() - 0.5) * 0.12, tinted(STONE, rng, 0.35), 0.95); },
  /** Thùng gỗ: thân, nắp, đai góc. */
  thung({ box }, rng, x, z, s, turn, y = 0) {
    box(x, y, z, s, s * 0.8, s, turn, tinted(WOOD, rng));
    box(x, y + s * 0.8, z, s * 1.08, s * 0.1, s * 1.08, turn, tinted(WOOD, rng).map((v) => v * 1.15));
    for (const i of [-1, 1]) box(x + Math.cos(turn) * i * s * 0.42 + Math.sin(turn) * s * 0.51, y, z - Math.sin(turn) * i * s * 0.42 + Math.cos(turn) * s * 0.51, s * 0.13, s * 0.8, 0.05, turn, WOOD.map((v) => v * 0.8));
  },
  /** Cột đá đầu vuông. */
  cot({ box }, rng, x, z, h) { box(x, 0, z, 0.62, 0.2, 0.62, 0, tinted(STONE, rng)); box(x, 0.2, z, 0.4, h - 0.4, 0.4, 0, tinted(STONE, rng), 0.94); box(x, h - 0.2, z, 0.54, 0.22, 0.54, 0, tinted(STONE, rng), 0.7); },
  /** Tảng đá nhiều mặt. */
  da({ poly }, rng, x, z, r, h, y = 0) {
    if (r > 0.95 && !y) for (const [k, s] of [[2.3, 0.42], [3.3, 0.26], [0.4, 0.3]]) BUILD.da({ poly }, rng, x + Math.cos(k) * r * 1.02, z + Math.sin(k) * r * 0.86, r * s, h * s, 0.001); // đá con dưới chân
    const n = 8; const rings = [[1, 0], [0.96, 0.4], [0.68, 0.82]];
    const pts = rings.map(([k, v]) => Array.from({ length: n }, (_, i) => {
      const a = ((i + (rng() - 0.5) * 0.55) / n) * Math.PI * 2; const q = r * k * (0.82 + rng() * 0.32);
      return [x + Math.cos(a) * q, y + h * v * (v ? 0.85 + rng() * 0.3 : 1), z - Math.sin(a) * q * 0.8];
    }));
    const top = [x + (rng() - 0.5) * r * 0.3, y + h, z + (rng() - 0.5) * r * 0.3];
    const mid = [x, y + h * 0.3, z]; const base = tinted(STONE, rng, 0.3);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      for (const j of [0, 1]) { const c = tinted(base, rng, 0.6); poly([pts[j][i], pts[j][k], pts[j + 1][k]], c, mid, false); poly([pts[j][i], pts[j + 1][k], pts[j + 1][i]], c, mid, false); }
      poly([pts[2][i], pts[2][k], top], tinted(base, rng, 0.45), mid, false);
    }
  },
  /** Chồng đá cầu an. */
  chong(m, rng, x, z, r) { let y = 0; for (let i = 0; i < 4; i++) { const k = r * (1 - i * 0.2); BUILD.da(m, rng, x + (rng() - 0.5) * 0.08, z + (rng() - 0.5) * 0.06, k, k * 0.62, y); y += k * 0.52; } },
  /** Cột đá lớn trong sân: bệ hai bậc, thân, đầu cột. */
  tru({ box }, rng, x, z, h) {
    box(x, 0, z, 1.05, 0.16, 1.05, 0, tinted(STONE, rng)); box(x, 0.16, z, 0.82, 0.16, 0.82, 0, tinted(STONE, rng));
    for (let i = 0; i < 3; i++) box(x, 0.32 + ((h - 0.6) / 3) * i, z, 0.56, (h - 0.6) / 3 - 0.015, 0.56, (rng() - 0.5) * 0.05, tinted(STONE, rng, 0.3), 0.98);
    box(x, h - 0.28, z, 0.76, 0.14, 0.76, 0, tinted(STONE, rng)); box(x, h - 0.14, z, 0.6, 0.2, 0.6, 0, tinted(STONE, rng), 0.35);
  },
  /** Giếng đá tám cạnh, hai cọc và xà treo gàu. */
  gieng({ box }, rng, x, z, r) {
    for (let i = 0; i < 8; i++) for (const row of [0, 1]) { const a = ((i + row * 0.5) / 8) * Math.PI * 2; box(x + Math.cos(a) * r * 0.82, row * 0.36, z + Math.sin(a) * r * 0.82, 0.3, 0.35, r * 0.7, -a, tinted(STONE, rng, 0.35), 0.96); }
    box(x, 0, z, r * 1.3, 0.3, r * 1.3, 0.4, [0.02, 0.03, 0.04]);
    for (const s of [-1, 1]) box(x + s * r * 0.86, 0, z, 0.15, 2, 0.15, 0, tinted(WOOD, rng));
    box(x, 1.86, z, r * 2.2, 0.13, 0.17, 0, tinted(WOOD, rng)); box(x + 0.1, 1.1, z, 0.03, 0.78, 0.03, 0, WOOD); box(x + 0.1, 0.84, z, 0.3, 0.28, 0.3, 0.4, tinted(WOOD, rng), 1.15);
  },
  /** Đống thùng hàng. */
  dong(m, rng, x, z, s) { BUILD.thung(m, rng, x - 0.48 * s, z + 0.1, 0.85 * s, 0.12); BUILD.thung(m, rng, x + 0.5 * s, z - 0.1, 0.8 * s, -0.25); BUILD.thung(m, rng, x - 0.1, z - 0.05, 0.62 * s, 0.5, 0.76 * s); },
  /** Gốc cây cưa ngang, rễ chìa ra. */
  goc({ box }, rng, x, z, r) {
    for (let i = 0; i < 3; i++) box(x, 0, z, r * 1.35, r * 0.95, r * 1.35, i * 0.52, tinted(WOOD, rng).map((v) => v * 0.8), 0.86);
    box(x, r * 0.95, z, r * 0.95, 0.03, r * 0.95, 0.3, WOOD.map((v) => v * 1.7));
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + rng() * 0.5; box(x + Math.cos(a) * r * 0.85, 0, z + Math.sin(a) * r * 0.85, r * 0.75, r * 0.26, r * 0.26, -a, WOOD.map((v) => v * 0.7), 0.6); }
  },
  /** Hàng rào cọc gỗ, hai thanh ngang. */
  rao({ box }, rng, x1, z1, x2, z2) {
    const len = Math.hypot(x2 - x1, z2 - z1); const n = Math.max(2, Math.round(len / 1.5)); const turn = -Math.atan2(z2 - z1, x2 - x1);
    for (let i = 0; i <= n; i++) box(mix(x1, x2, i / n), 0, mix(z1, z2, i / n), 0.15, 0.72 + rng() * 0.2, 0.15, turn + (rng() - 0.5) * 0.3, tinted(WOOD, rng), 0.85);
    for (const y of [0.25, 0.52]) for (let i = 0; i < n; i++) box(mix(x1, x2, (i + 0.5) / n), y + (rng() - 0.5) * 0.06, mix(z1, z2, (i + 0.5) / n), len / n + 0.1, 0.07, 0.06, turn, tinted(WOOD, rng));
  },
};

/** Mảng đỉnh của mọi khối trong một map. */
export function solids(id) {
  const m = mesh();
  const rng = createRng(DECOR[id].seed * 7);
  for (const [kind, ...args] of DECOR[id].solids) BUILD[kind](m, rng, ...args);
  return m.a;
}
/** Chỗ đứng của từng khối trên đất: [x1, z1, x2, z2, cao], để tô bóng quanh chân. */
function solidBoxes(d) {
  return d.solids.filter(([k]) => !['bac', 'tham', 'thuyen'].includes(k)).map(([kind, x, z, a, b, h]) => {
    if (['tuong', 'tuongNgoi', 'bo', 'rao', 'coc'].includes(kind)) return [Math.min(x, a) - 0.25, Math.min(z, b) - 0.25, Math.max(x, a) + 0.25, Math.max(z, b) + 0.25, h ?? 0.3];
    if (kind === 'nen') return [x, z, a, b, h];
    const post = kind === 'cot' || kind === 'tru' || kind === 'co';
    const r = kind === 'thung' ? a / 2 : kind === 'cot' || kind === 'co' ? 0.25 : kind === 'tru' ? 0.5 : a * 0.85;
    return [x - r, z - r * 0.8, x + r, z + r * 0.8, post ? a * 0.6 : a * 0.8];
  });
}
/** Mặt nền ở (x, z) cao bao nhiêu: vật đặt trên nền đá phải nâng theo. */
export const floorAt = (id, x, z) => Math.max(0, ...DECOR[id].solids.filter(([k, x1, z1, x2, z2]) => k === 'nen' && x >= x1 && x <= x2 && z >= z1 && z <= z2).map((s) => s[5]));
