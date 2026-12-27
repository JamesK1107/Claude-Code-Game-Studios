// PROTOTYPE - NOT FOR PRODUCTION
// Sáu map của hồi 1 (docs/HOI-1.md). Toạ độ là mét, gốc ở giữa sân, x sang đông, z xuống nam. Sân đi được: 30 x 22.
// spawns: lính thường, ra lại mỗi lần vào map; `chief`: loại của một đầu lĩnh đi cùng nhóm. npcs: có mặt từ bước `from` tới bước `until`; `quest`: chỉ khi đang làm việc đó; `flag`: chỉ khi đã có cờ đó.
// blocks: vật chắn trong sân, bán kính r (m); draw là khối trong BUILD của data/decor.js. Đặt xa chỗ diễn truyện và lối mòn.
// props: vật ở rìa sân, `id` là id trong art.json (objects). Thêm map chỉ cần thêm một mục ở đây.

const row = (id, list) => list.map(([x, z, scale = 1]) => ({ id, x, z, scale }));
/** Viền ba phía bằng một loại vật; `gaps`: chừa lối ở [x, z]. */
const border = (id, step, gaps = []) => {
  const out = [];
  const add = (x, z, i) => {
    if (gaps.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 3.4)) return;
    out.push({ id, x: x + ((i * 37) % 10) / 10 - 0.5, z: z + ((i * 53) % 10) / 12 - 0.4, scale: 0.9 + ((i * 29) % 10) / 28 });
  };
  for (let x = -16, i = 0; x <= 16; x += step, i++) add(x, -12.6, i); // phía nam để trống cho khỏi che người chơi
  for (let z = -9, i = 0; z <= 11; z += step, i++) { add(-18.4, z, i + 2); add(18.4, z, i + 7); }
  return out;
};

/** Chum rượu, bàn ghế vỡ được khi đánh trúng: [id, x, z]. */
const breaks = (list) => list.map(([id, x, z]) => ({ id, x, z }));

export const MAPS = {
  'vo-tich': {
    ground: 'san-nen', color: '#3f5059', start: [0, -4],
    blocks: [{ x: 1.4, z: 7, r: 1.25, draw: ['sap', 1.25, 0] }, { x: -7.4, z: 8.4, r: 1.25, draw: ['sap', 1.25, 1] }, { x: -11.6, z: 2, r: 1.25, draw: ['sap', 1.25, 2] }, { x: 12.4, z: 8.6, r: 1.25, draw: ['sap', 1.25, 1] }, { x: -4.6, z: 2.2, r: 1.05, draw: ['gieng', 1.05] }, { x: 5.6, z: 3.6, r: 1.15, draw: ['dong', 1] }, { x: -9.2, z: 5.8, r: 0.35, draw: ['cot', 1.9] }, { x: 9.8, z: 6.4, r: 0.35, draw: ['cot', 1.9] }],
    exits: [{ to: 'duong-nui', x: 14.2, z: 0 }],
    npcs: [
      { id: 'chu-quan', x: -1.6, z: -9.6, from: 1 }, { id: 'ke-chuyen', x: 4.6, z: -9.4, from: 1 },
      { id: 'tho-ren', x: -10.4, z: -7.6, from: 1 }, { id: 'thay-thuoc', x: 10.6, z: -7.8, from: 1 },
      { id: 'doan-du', x: 7.6, z: -7.2, from: 6 },
      { id: 'tieu-thao', x: 12.6, z: -6, from: 1, flag: 'xong:hai-thuoc' }, { id: 'thach-luc', x: 1.6, z: -8.2, from: 4, flag: 'tha-thach-luc' },
    ],
    spawns: [],
    props: [
      { id: 'quan-ruou', x: 0, z: -11.8, scale: 1 },
      ...row('den-long', [[-10.6, -11.5], [10.6, -11.5], [-15.4, -4], [-15.4, 6], [15.4, -4], [15.4, 5], [-7, 12.6], [7, 12.6]]),
      ...row('vo-ruou', [[-12.6, -11.5], [-13.5, -11.3], [-13, -10.9], [12.6, -11.5], [13.4, -11.2], [-15.6, 1], [-15.8, 1.9], [15.6, 8]]),
      ...row('ban-ghe', [[-7.6, -11.4], [7.6, -11.4], [-15.6, 9]]),
      ...row('cay-lieu', [[-16.1, -4.6], [16.2, -5.4, 0.95], [-16.2, 6.2, 1.05], [16.3, 7.4]]), ...row('cay-hanh', [[-18.6, -9], [18.6, -9], [-19, 5], [19, 5]]),
    ],
    breaks: breaks([['vo-ruou', -4.8, -7.4], ['vo-ruou', -5.5, -6.9], ['vo-ruou', 5.2, -5.6], ['ban-ghe', -5.6, -2.2], ['ban-ghe', 6.4, -2.6], ['vo-ruou', 8.8, 3.4], ['vo-ruou', -9.2, 4.6], ['ban-ghe', 3.6, 1.6]]),
    // Khách giang hồ qua lại trên phố, chỉ để nhìn: đi tới đi lui giữa hai chỗ.
    strollers: [
      { id: 'hao-khach', a: [-12, -1.6], b: [11, 2.4], speed: 3.6 }, { id: 'tieu-thao', a: [-9.4, -4.6], b: [-3.4, 4.8], speed: 3.4 }, { id: 'de-tu-cai-bang', a: [10.4, 9.2], b: [-10.8, 7.2], speed: 3.6 },
      ...[['de-tu-cai-bang', 8, -2.7], ['tieu-thao', -8.2, 4.2]].map(([id, x, z]) => ({ id, a: [x, z], b: [x, z], speed: 1 })),
    ],
  },
  'duong-nui': {
    ground: 'nen-nui', color: '#4a4c46', start: [-12, 0],
    blocks: [{ x: -11, z: -5.2, r: 0.6, draw: ['lua', 0.6] }, { x: -12.6, z: -8.6, r: 1.35, draw: ['leu', 1.35] }, { x: -7.9, z: -8.7, r: 1.35, draw: ['leu', 1.35] }, { x: 1.8, z: 7.6, r: 1.3, draw: ['xe', 1.3] }, { x: 9.6, z: -7.4, r: 1.3, draw: ['xe', 1.3] }, { x: -11.6, z: 8.2, r: 0.6, draw: ['mo', 0.6] }, { x: -8.6, z: 9.2, r: 0.6, draw: ['mo', 0.6] }, { x: -13.4, z: 6.4, r: 0.6, draw: ['mo', 0.6] }, { x: 10.8, z: 7.4, r: 0.3, draw: ['co', 2.8, 0] }, { x: -8.6, z: -3.4, r: 1.15, draw: ['da', 1.25, 1.5] }, { x: -6.4, z: 6, r: 0.95, draw: ['da', 1.05, 1.15] }, { x: 5.4, z: -4.6, r: 1.25, draw: ['da', 1.35, 1.7] }, { x: 6.2, z: 3.9, r: 0.8, draw: ['da', 0.9, 0.95] }, { x: -1.6, z: 3.4, r: 0.5, draw: ['chong', 0.55] }],
    exits: [{ to: 'vo-tich', x: -14.2, z: 0 }, { to: 'rung-hanh', x: 0, z: -10.2 }, { to: 'tu-hien-trang', x: 14.2, z: 0 }, { to: 'thieu-that', x: -6.6, z: 10.2 }],
    breaks: breaks([['vo-ruou', -9.4, -5.8], ['vo-ruou', -10, -6.6], ['vo-ruou', 3.8, 6.2], ['vo-ruou', 11.4, -5.4]]),
    npcs: [{ id: 'kieu-phong', x: 11.8, z: -2.4, from: 4, until: 4, flag: 'chon:a-chau' }, { id: 'a-chau', x: 12.9, z: -2.8, from: 4, until: 4, flag: 'chon:a-chau' }, { id: 'tieu-thao', x: 11.8, z: -8.9, from: 1, quest: 'hai-thuoc' }], basket: [-10.4, -7], level: [1, 4],
    spawns: [
      { dao: 3, x: -4, z: -5 }, { dao: 3, cung: 1, x: 2, z: 5 }, { dao: 2, cung: 2, x: 9, z: -5 }, { dao: 2, cung: 1, chief: 'dao', x: 10.5, z: 6 },
    ],
    props: [...border('thong-da', 4.6, [[-18.4, 0], [0, -12.6], [18.4, 0]]), ...row('den-long', [[-15.3, -2.8], [15.3, -2.8], [-2.8, -11.5]])],
  },
  'rung-hanh': {
    ground: 'nen-rung', color: '#3f4a3c', start: [0, 8.5],
    blocks: [{ x: 0, z: -6.6, r: 1.1, draw: ['an'] }, { x: 6, z: -4.6, r: 0.6, draw: ['lua', 0.6] }, { x: -7.8, z: -7.6, r: 0.6, draw: ['gay', 0.6] }, { x: 9.6, z: -6.4, r: 0.6, draw: ['gay', 0.6] }, { x: -12, z: -3, r: 0.5, draw: ['goc', 0.45] }, { x: 11.6, z: -1.8, r: 0.5, draw: ['goc', 0.45] }, { x: -3.6, z: 7.6, r: 0.5, draw: ['goc', 0.45] }, { x: -9.8, z: -9.2, r: 0.3, draw: ['co', 3, 3] }, { x: 12.6, z: 8.4, r: 0.6, draw: ['gay', 0.6] }, { x: -6.6, z: 2.4, r: 1.1, draw: ['da', 1.2, 1.35] }, { x: 6, z: 2, r: 0.6, draw: ['goc', 0.6] }, { x: 8.6, z: 4.3, r: 0.4, draw: ['goc', 0.42] }, { x: -11.4, z: 7, r: 0.9, draw: ['da', 1, 1.1] }, { x: 5.2, z: -7.6, r: 0.9, draw: ['da', 1, 1.2] }],
    exits: [{ to: 'duong-nui', x: 0, z: 10.2 }],
    npcs: [{ id: 'kieu-phong', x: 0, z: -3, from: 3, until: 3 }, { id: 'thach-luc', x: -12.4, z: 1.2, from: 4, quest: 'thach-luc' }],
    level: [3, 6],
    spawns: [{ gay: 3, x: -8, z: -4 }, { gay: 2, cung: 1, x: 3, z: -8.6 }, { gay: 3, dao: 1, x: 8.5, z: -3 }, { gay: 1, cung: 1, chief: 'gay', x: 9, z: 6 }],
    breaks: breaks([['vo-ruou', 3.2, -5.4], ['vo-ruou', -3.4, -5], ['vo-ruou', -4.4, -4.2]]),
    props: [{ id: 'cay-hanh-co', x: 0, z: -6.2, scale: 1 }, ...border('cay-hanh', 4), ...[[-12, -3], [11.6, -1.8], [-3.6, 7.6]].map(([x, z]) => ({ id: 'cay-hanh', x, z, scale: 0.85 })), ...row('den-long', [[-2.8, 11.8], [2.8, 11.8]])],
  },
  'tu-hien-trang': {
    ground: 'nen-trang', color: '#4c4a4a', start: [-12, 0],
    blocks: [{ x: -3.4, z: 7.8, r: 1, draw: ['ban', 1, 0] }, { x: 3.4, z: 7.6, r: 1, draw: ['ban', 1, 1] }, { x: -11.4, z: 4.8, r: 1, draw: ['ban', 1, 0] }, { x: 11.2, z: 4.6, r: 1, draw: ['ban', 1, 0] }, { x: 10.8, z: -6.4, r: 1, draw: ['ban', 1, 1] }, { x: 13, z: -8.8, r: 1.1, draw: ['quan', 1.1] }, ...[[-6.4, -3.4], [6.4, -3.4], [-6.4, 4.4], [6.4, 4.4]].map(([x, z]) => ({ x, z, r: 0.45, draw: ['tru', 2.5] }))],
    exits: [{ to: 'duong-nui', x: -14.2, z: 0 }],
    npcs: [], level: [5, 8],
    breaks: breaks([['ban-ghe', -5.6, -4.4], ['ban-ghe', 5.6, -4.2], ['ban-ghe', -6.2, 3.2], ['ban-ghe', 6.4, 3.6], ['vo-ruou', -4.2, -5.4], ['vo-ruou', 4.4, -5.6], ['vo-ruou', -7.4, 2.2], ['vo-ruou', 7.6, 2.6], ['ban-ghe', 0.4, 6], ['vo-ruou', -8.6, -3.4], ['vo-ruou', 8.8, -2.6]]),
    spawns: [{ kiem: 3, x: -3, z: -5 }, { kiem: 3, cung: 1, x: 3, z: 5 }, { kiem: 2, gay: 1, x: 9, z: -6 }, { kiem: 2, gay: 1, chief: 'kiem', x: 10, z: 4 }],
    props: [
      { id: 'cong-trang', x: 0, z: -11.8, scale: 1 },
      ...row('den-long', [[-9.5, -11.5], [9.5, -11.5], [-15.4, -4], [15.4, -4], [15.4, 5], [-7, 12.6], [7, 12.6]]),
      ...row('ban-ghe', [[-12.6, -11.4], [12.6, -11.4], [15.6, 0.5], [-15.6, 7]]),
      ...row('vo-ruou', [[-11, -11.5], [11, -11.5], [15.6, 2], [-15.6, 8.6]]),
      ...row('thong-da', [[-18.8, -8], [18.8, -8], [18.8, 7]]),
    ],
  },
  'thieu-that': {
    landmark: [-3, -5], ground: 'nen-rung', color: '#3a443c', start: [0, 8.5],
    blocks: [{ x: 5.6, z: -7.8, r: 0.6, draw: ['lua', 0.6] }, { x: -10.8, z: 3.4, r: 1.3, draw: ['da', 1.3, 1] }, { x: 11.2, z: 4.4, r: 1.2, draw: ['da', 1.2, 1] }, { x: -4.6, z: -6, r: 2.2, draw: ['an'] }],
    exits: [{ to: 'duong-nui', x: 0, z: 10.2 }, { to: 'thieu-lam', x: 9.6, z: -10.2 }],
    npcs: [], level: [4, 6],
    spawns: [{ kiem: 2, x: -8, z: 1 }, { dao: 2, cung: 1, x: 3, z: 2 }, { kiem: 2, cung: 1, x: 9, z: -3 }, { kiem: 1, dao: 1, chief: 'kiem', x: 6, z: 6.4 }],
    breaks: breaks([['vo-ruou', -0.8, -7.6], ['vo-ruou', -0.2, -8.3], ['ban-ghe', 1.2, -3.6]]),
    props: [
      { id: 'nha-tranh', x: -4.6, z: -5.6, scale: 1 },
      ...border('bui-truc', 2.7, [[0, 11], [9.6, -12.6]]), ...row('bui-truc', [[-12.4, -4.6, 0.9], [-13, 7, 1.05], [12.6, -5.4, 0.95], [13.2, 8.2, 1.05], [2.6, -11.2, 0.85]]),
      ...row('den-long', [[-9.4, -7.4], [0.6, -8.8], [12.4, -10.6], [-2.8, 11.6], [2.8, 11.6]]),
    ],
  },
  'thieu-lam': {
    ground: 'nen-trang', color: '#4a4842', start: [0, 8.5],
    blocks: [{ x: 0, z: -4.8, r: 1.3, draw: ['an'] }, ...[[-9, -3], [9, -3], [-9, 4.6], [9, 4.6]].map(([x, z]) => ({ x, z, r: 0.35, draw: ['an'] }))],
    exits: [{ to: 'thieu-that', x: 0, z: 10.2 }],
    npcs: [], level: [4, 7],
    spawns: [{ kiem: 3, x: -6, z: -1 }, { kiem: 2, cung: 1, x: 6, z: -2 }, { kiem: 2, dao: 2, x: 0, z: 2 }, { kiem: 2, cung: 1, chief: 'kiem', x: 9, z: 1 }],
    breaks: breaks([['vo-ruou', -12.6, -5.6], ['vo-ruou', 12.6, -5.4], ['vo-ruou', -12.8, 6.8]]),
    props: [
      { id: 'chua-thieu-lam', x: 0, z: -10.4, scale: 1 }, { id: 'lu-huong', x: 0, z: -4.4, scale: 1 },
      ...row('den-long', [[-9, -3], [9, -3], [-9, 4.6], [9, 4.6], [-3.4, -7.4], [3.4, -7.4], [-15.4, 1], [15.4, 1], [-3.2, 12.4], [3.2, 12.4]]),
      ...row('thong-da', [[-18.8, -9], [18.8, -9], [-19, 3], [19, 3]]), ...row('bui-truc', [[-15.8, -9.6], [15.8, -9.6], [-16, 10.6], [16, 10.6]]),
    ],
  },
};
// Đá trong sân vẽ bằng tranh, không dựng khối.
for (const m of Object.values(MAPS)) {
  for (const b of m.blocks) if (b.draw[0] === 'da') { b.draw = ['an']; m.props.push({ id: 'da-lon', x: b.x, z: b.z + b.r * 0.45, scale: b.r / 1.25 }); }
}

/** Trận theo cốt truyện: các đợt lính ở mỗi map (`chief`: loại của một đầu lĩnh đi cùng đợt), cấp của trùm và của Kiều Phong lúc tỷ thí. */
export const FIGHTS = {
  'rung-hanh': [{ gay: 4, cung: 1 }, { gay: 4, dao: 2, chief: 'gay' }], // nhiệm vụ cần hạ 8 đệ tử Cái Bang
  'tu-hien-trang': [{ kiem: 4, cung: 1 }, { kiem: 4, gay: 1 }, { kiem: 4, cung: 1, chief: 'kiem' }], // cần hạ 12 hào khách
  'thieu-that': [{ tang: 4 }, { tang: 4, cung: 1 }, { tang: 4, kiem: 1, chief: 'tang' }],
  'thieu-lam': [{ tang: 5 }, { tang: 4, kiem: 2 }, { tang: 8, ring: true }], // La Hán Trận
  'trom-kinh': [{ tang: 5 }, { tang: 5, kiem: 1, chief: 'tang' }],
  basket: { dao: 3, cung: 2, x: -4.5, z: -5.5 }, // nhặt giỏ thuốc trong trại thì bọn cướp ập tới
  bossLevel: 5,
  sparLevel: 3,
};

/** Việc chính của từng bước nằm ở map nào. */
const GOALS = { 1: 'duong-nui', 2: 'rung-hanh', 3: 'rung-hanh', 4: 'tu-hien-trang', 5: 'tu-hien-trang' };
/** Từ map `from`, phải ra cổng nào để tới chỗ làm việc chính. Đã ở đó rồi, hoặc không có việc, thì null. */
export function nextExit(from, step, flags = null) {
  const goal = step === 4 && flags && !flags['chon:a-chau'] ? (flags['xong:thieu-that'] ? 'thieu-lam' : 'thieu-that') : GOALS[step];
  if (!goal || !MAPS[from] || from === goal) return null;
  const seen = new Set([from]);
  let line = MAPS[from].exits.map((e) => [e.to, e.to]); // [đang ở, cổng đầu tiên]
  while (line.length) {
    const next = [];
    for (const [at, first] of line) {
      if (at === goal) return first;
      if (seen.has(at)) continue;
      seen.add(at);
      for (const e of MAPS[at].exits) next.push([e.to, first]);
    }
    line = next;
  }
  return null;
}
