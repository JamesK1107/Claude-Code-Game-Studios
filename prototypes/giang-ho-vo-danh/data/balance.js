// PROTOTYPE - NOT FOR PRODUCTION
// Mọi con số nhập vai của hồi 1 (brief.md: Ngũ hành, Weapons, Skills, Economy).
// Chỉnh khi đang chơi: CONFIG.rpg.exp.base.value = 40
// n(giá trị, nhỏ nhất, lớn nhất, bước chỉnh, đơn vị)
const n = (value, min, max, step, unit) => ({ value, min, max, step, unit });
const P = 'tỉ lệ', XP = 'kinh nghiệm';
const drop = (sat, herb, page, stone, gear, manual) => ({
  sat: n(sat, 0, 10, 0.01, P), 'thao-duoc': n(herb, 0, 10, 0.01, P), 'tan-trang': n(page, 0, 10, 0.01, P),
  'ngu-hanh-thach': n(stone, 0, 10, 0.001, P), gear: n(gear, 0, 1, 0.01, P), manual: n(manual, 0, 1, 0.005, P),
}); // từ 1 trở lên: phần nguyên là số chắc chắn rơi
const kind = (element, map, exp, bac, drops, manual = null, quality) => ({ element, map, exp: n(exp, 0, 999, 1, XP), bac: n(bac, 0, 999, 1, 'bạc'), drop: drops, manual, quality });

export const BALANCE = {
  element: { counter: n(0.3, 0, 1, 0.05, P), countered: n(-0.25, -0.9, 0, 0.05, P), chain: n(0.2, 0, 1, 0.05, P), weapon: n(0.15, 0, 1, 0.05, P), cap: n(0.65, 0, 2, 0.05, P) },
  exp: { base: n(60, 10, 500, 5, XP), grow: n(45, 0, 300, 5, XP + '/cấp'), maxLevel: n(20, 5, 60, 1, 'cấp'), farmGap: n(3, 1, 10, 1, 'cấp'), farmRate: n(0.25, 0, 1, 0.05, P) },
  player: { hp: n(100, 10, 500, 5, 'máu'), hpPerLevel: n(6, 0, 50, 1, 'máu'), damagePerLevel: n(0.04, 0, 0.3, 0.01, P), crit: n(0.05, 0, 1, 0.01, P) },
  meridian: { // mỗi điểm
    max: n(10, 1, 30, 1, 'điểm/nhánh'), crit: n(0.02, 0, 0.1, 0.005, P), regen: n(0.005, 0, 0.05, 0.001, 'phần máu/địch'),
    energy: n(0.04, 0, 0.2, 0.01, P), dash: n(0.02, 0, 0.09, 0.005, P), damage: n(0.03, 0, 0.2, 0.01, P), hp: n(0.04, 0, 0.2, 0.01, P), defense: n(0.015, 0, 0.09, 0.005, P),
  },
  enemy: { hp: n(0.12, 0, 1, 0.01, 'mỗi cấp'), damage: n(0.07, 0, 1, 0.01, 'mỗi cấp'), expPerLevel: n(2, 0, 20, 1, XP) },
  kinds: { // drop(sắt, thảo dược, tàn trang, ngũ hành thạch, đồ, bí tịch)
    'cuop-dao': kind('hoa', 'duong-nui', 10, 3, drop(0.35, 0.05, 0.02, 0.003, 0.06, 0.01), 'ngu-ho'),
    'cuop-cung': kind('moc', 'duong-nui', 10, 3, drop(0.05, 0.4, 0.02, 0.003, 0.05, 0)),
    'de-tu-cai-bang': kind('tho', 'rung-hanh', 14, 3, drop(0.1, 0.15, 0.05, 0.005, 0.07, 0.01), 'thai-to'),
    'hao-khach': kind('kim', 'tu-hien-trang', 16, 4, drop(0.4, 0.05, 0.05, 0.008, 0.1, 0)),
    'vo-tang': kind('kim', 'thieu-lam', 8, 3, drop(0.2, 0.25, 0.08, 0.01, 0.09, 0)),
    'kieu-phong': kind('tho', 'rung-hanh', 40, 0, drop(0, 0, 0, 0, 0, 0)),
    'cuu-ma-tri': kind('hoa', 'tu-hien-trang', 100, 0, drop(6, 0, 3, 1, 1, 0), null, 2), // 500 bạc nằm ở thưởng nhiệm vụ
  },
  gear: {
    good: n(0.22, 0, 1, 0.01, P), rare: n(0.03, 0, 1, 0.01, P), bag: n(30, 5, 99, 1, 'món'), forgeStep: n(0.04, 0, 0.2, 0.01, P), maxPlus: n(5, 1, 10, 1, 'bậc'),
    quality: [n(1, 0.5, 3, 0.01, 'lần'), n(1.06, 0.5, 3, 0.01, 'lần'), n(1.14, 0.5, 3, 0.01, 'lần')],
    armorHp: [n(0, 0, 200, 1, 'máu'), n(15, 0, 200, 1, 'máu'), n(35, 0, 200, 1, 'máu')], armorPlusHp: n(6, 0, 50, 1, 'máu/bậc'), armorDefense: n(0.02, 0, 0.1, 0.005, 'mỗi bậc'),
    weaponBac: n(100, 0, 999, 10, 'bạc x bậc'), weaponSat: n(2, 0, 50, 1, 'sắt x bậc'), armorBac: n(50, 0, 999, 10, 'bạc x bậc'), armorSat: n(1, 0, 50, 1, 'sắt x bậc'),
    sell: [n(8, 0, 999, 1, 'bạc'), n(25, 0, 999, 1, 'bạc'), n(80, 0, 999, 1, 'bạc')], salvage: [n(1, 0, 99, 1, 'sắt'), n(3, 0, 99, 1, 'sắt'), n(8, 0, 99, 1, 'sắt')],
    buy: [n(60, 0, 999, 5, 'bạc'), n(180, 0, 999, 5, 'bạc'), n(600, 0, 999, 5, 'bạc')], stock: n(3, 0, 8, 1, 'món'), changeStone: n(1, 0, 9, 1, 'viên'),
  },
  /** Nét riêng của từng món, cộng thêm vào chỉ số chung. */
  model: {
    'dao-1': { crit: n(0.04, 0, 0.5, 0.01, P), dash: n(0.08, 0, 0.5, 0.01, P) }, // nhẹ tay
    'dao-2': { crit: n(0.08, 0, 0.5, 0.01, P) },
    'quyen-0': { energy: n(0.05, 0, 1, 0.01, P) },
    'quyen-1': { energy: n(0.05, 0, 1, 0.01, P), defense: n(0.04, 0, 0.5, 0.01, P) }, // sắt che tay
    'quyen-2': { energy: n(0.15, 0, 1, 0.01, P), regen: n(0.005, 0, 0.1, 0.005, 'phần máu/địch') },
    'giap-0': { dash: n(0.05, 0, 0.5, 0.01, P) }, // áo nhẹ
    'giap-1': { defense: n(0.05, 0, 0.5, 0.01, P) },
    'giap-2': { defense: n(0.03, 0, 0.5, 0.01, P), regen: n(0.01, 0, 0.1, 0.005, 'phần máu/địch') },
  },
  rune: { crit: n(0.05, 0, 0.5, 0.01, P), regen: n(0.015, 0, 0.1, 0.005, 'phần máu/địch'), energy: n(0.1, 0, 1, 0.01, P) }, // Hỏa, Thổ do trận đánh xử lý
  skill: {
    great: n(1, 0, 3, 0.5, 'chấm'), common: n(0.5, 0, 3, 0.5, 'chấm'), wide: n(1.25, 1, 3, 0.05, 'lần tầm, từ tầng 2'),
    mastery: [n(40, 0, 999, 5, 'lần trúng'), n(120, 0, 999, 5, 'lần trúng')], bac: [n(100, 0, 999, 10, 'bạc'), n(200, 0, 999, 10, 'bạc')], page: [n(1, 0, 20, 1, 'trang'), n(2, 0, 20, 1, 'trang')],
  },
  potion: { heal: n(0.35, 0.05, 1, 0.05, 'phần máu'), free: n(3, 0, 9, 1, 'bình'), thanks: n(1, 0, 9, 1, 'bình, thầy thuốc để dành thêm nếu mang được giỏ thuốc về'), max: n(9, 1, 30, 1, 'bình'), buy: n(20, 0, 200, 1, 'bạc'), herbs: n(2, 0, 20, 1, 'thảo dược') },
  questItem: { sat: n(6, 1, 50, 1, 'sắt'), 'thao-duoc': n(4, 1, 50, 1, 'thảo dược') }, // khi thưởng không ghi số lượng
  bond: { max: n(20, 5, 100, 1, 'điểm'), deep: n(8, 1, 100, 1, 'điểm'), spar: n(2, 0, 20, 1, 'điểm'), stand: n(2, 0, 20, 1, 'điểm') },
  hidden: { x: n(10, 0, 30, 0.5, 'm từ tâm'), z: n(6.5, 0, 30, 0.5, 'm từ tâm') },
  death: { bac: n(0.1, 0, 1, 0.01, P) },
  unlock: { 'rung-hanh': n(1, 0, 6, 1, 'bước'), 'thieu-that': n(4, 0, 6, 1, 'bước'), 'thieu-lam': n(4, 0, 6, 1, 'bước'), 'tu-hien-trang': n(3, 0, 6, 1, 'bước') },
};
if (globalThis.CONFIG) globalThis.CONFIG.rpg = BALANCE;
