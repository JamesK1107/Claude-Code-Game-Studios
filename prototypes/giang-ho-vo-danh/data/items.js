// PROTOTYPE - NOT FOR PRODUCTION
// Tên và mô tả: ngũ hành, đồ, chiêu, map. Số nằm ở balance.js.
export const ELEMENTS = {
  kim: { name: 'Kim', color: '#dfe6ee', counters: 'moc', feeds: 'thuy', branch: 'Chí mạng', rune: 'Tăng chí mạng' },
  moc: { name: 'Mộc', color: '#7fc77a', counters: 'tho', feeds: 'hoa', branch: 'Hồi máu khi hạ địch', rune: 'Hồi máu khi hạ địch' },
  thuy: { name: 'Thủy', color: '#6fb4ea', counters: 'hoa', feeds: 'moc', branch: 'Nạp Thế, lướt', rune: 'Nạp thêm Thế' },
  hoa: { name: 'Hỏa', color: '#ff8a55', counters: 'kim', feeds: 'tho', branch: 'Sát thương', rune: 'Thiêu đốt' },
  tho: { name: 'Thổ', color: '#e6c15a', counters: 'thuy', feeds: 'kim', branch: 'Máu, giảm sát thương', rune: 'Đẩy lùi xa hơn' },
};
export const SKILLS = {
  'khang-long': { name: 'Kháng Long Hữu Hối', element: 'tho', weapon: 'quyen', great: true, text: 'Thổi bay cả đám trước mặt.', effect: 'đẩy lùi rất xa', how: 'Kiều Phong truyền lúc đầu' },
  'ly-suong': { name: 'Lý Sương Băng Chí', element: 'thuy', weapon: 'quyen', great: true, text: 'Khí lạnh làm chậm địch.', effect: 'đóng băng', how: 'Thắng tỷ thí với Kiều Phong' },
  'cam-long': { name: 'Cầm Long Công', element: 'kim', weapon: 'quyen', great: true, text: 'Kéo địch lại gần.', effect: 'xuyên thấu', how: 'Kết giao sâu với Kiều Phong' },
  'thai-to': { name: 'Thái Tổ Trường Quyền', element: 'moc', weapon: 'quyen', great: false, text: 'Đánh nhiều nhịp liền.', effect: 'hồi máu', how: 'Tìm bí tịch' },
  'ngu-ho': { name: 'Ngũ Hổ Đoạn Môn Đao', element: 'hoa', weapon: 'dao', great: false, text: 'Nhát chém bùng nổ.', effect: 'thiêu đốt', how: 'Tìm bí tịch' },
};
export const WEAPONS = { dao: 'Đao', quyen: 'Quyền', giap: 'Giáp' };
export const QUALITY = ['Thường', 'Tốt', 'Thần binh'];
/** Tên theo loại và phẩm chất; id của món là `${type}-${quality}`. */
export const GEAR = {
  dao: { names: ['Phác Đao', 'Nhạn Linh Đao', 'Huyền Thiết Đao'], text: ['Đao cán dài của dân làng, nặng tay.', 'Lưỡi mỏng cong như cánh nhạn, nhẹ và nhanh.', 'Sắt đen rèn ngàn lần, chém ra đao khí.'] },
  quyen: { names: ['Bao Tay Vải', 'Thiết Quyền Sáo', 'Bách Luyện Thủ Sáo'], text: ['Vải quấn tay, đánh cả bằng chân.', 'Bao tay bọc sắt, đấm thủng giáp.', 'Kim loại trăm lần tôi, dồn được nội lực ra ngoài.'] },
  giap: { names: ['Áo Vải Thô', 'Giáp Da', 'Kim Ty Giáp'], text: ['Áo vải xanh đã sờn, nhẹ người.', 'Da trâu thuộc, đỡ được đao kiếm.', 'Dệt bằng tơ vàng, đao thương khó vào.'] },
};
/** Tuyệt kỹ của từng món vũ khí: số liệu ở `arts` trong config.js. */
export const ARTS = {
  'dao-0': { third: ['Bổ Sơn', 'bổ thẳng một đường nặng'], hold: ['Xông Trận', 'lao tới chém xuyên hàng địch'] },
  'dao-1': { third: ['Hồi Nhạn', 'xoay người quét gần trọn vòng'], hold: ['Lạc Nhạn', 'lướt rất xa, chém mọi người trên đường'] },
  'dao-2': { third: ['Đao Khí', 'chém ra luồng đao khí bay xa'], hold: ['Đoạn Nhạc', 'quét trọn vòng, đánh bật mọi thứ quanh người'] },
  'quyen-0': { third: ['Đảo Sơn Cước', 'đá văng địch ra xa'], hold: ['Chấn Địa', 'dậm đất làm choáng xung quanh'] },
  'quyen-1': { third: ['Băng Quyền', 'đấm xuyên thẳng, choáng lâu'], hold: ['Thiết Sơn Kháo', 'húc vai lao tới, đẩy cả hàng'] },
  'quyen-2': { third: ['Bài Vân', 'chưởng lực tỏa rộng phía trước'], hold: ['Vạn Quân', 'dồn lực xuống đất, choáng cả vùng rộng'] },
};
/** Ngoại hình theo đồ: cloth áo, scarf khăn và đai, arm lưỡi đao hoặc bao tay. null là giữ màu gốc của hình. */
export const LOOKS = {
  'giap-0': { cloth: null, scarf: null },
  'giap-1': { cloth: '#b06a38', scarf: '#8f2f26' },
  'giap-2': { cloth: '#f2b93c', scarf: '#c8281f' },
  'dao-0': null, 'dao-1': '#c4efff', 'dao-2': '#75797f',
  'quyen-0': '#cdbb98', 'quyen-1': '#76838e', 'quyen-2': '#f0b23e',
};
/** Màu quầng sáng ở vũ khí khi món chưa có hệ. */
export const AURA = ['#e8dcc0', '#8fd6ff', '#ffb52e'];
export const RES = { bac: 'Bạc', sat: 'Sắt', 'thao-duoc': 'Thảo dược', 'tan-trang': 'Tàn trang bí tịch', 'ngu-hanh-thach': 'Ngũ hành thạch' };
/** Lời chào ở bảng của người trong làng; tên lấy từ NAMES của story.js. */
export const HELLO = {
  'chu-quan': 'Mưa thế này, khách quan nghỉ chân đã. Rượu còn ấm.',
  'tho-ren': 'Sắt tốt thì đao tốt. Đưa đây ta xem.',
  'thay-thuoc': 'Có thảo dược thì ta sắc giúp, không lấy công.',
  'ke-chuyen': 'Khách quan muốn nghe chuyện gì trên giang hồ?',
};
/** Biểu tượng nào còn là hình vẽ bằng code; còn lại là tranh .webp. */
const DRAWN = ['ket-giao'];
const ALIAS = { dao: 'dao-1', quyen: 'quyen-1', giap: 'giap-1' };
/** Đường dẫn biểu tượng của một món, chiêu hay hệ. */
export const iconSrc = (id) => `assets/icons/${ALIAS[id] ?? id}.${DRAWN.includes(ALIAS[id] ?? id) ? 'svg' : 'webp'}`;
/** Đúng các biểu tượng cần có, xem iconSrc. */
export const ICONS = [...Object.keys(RES), 'binh-thuoc', ...Object.keys(WEAPONS), ...Object.entries(GEAR).flatMap(([t, g]) => g.names.map((_, q) => `${t}-${q}`)), ...Object.keys(SKILLS), ...Object.keys(ELEMENTS), 'ket-giao'];
