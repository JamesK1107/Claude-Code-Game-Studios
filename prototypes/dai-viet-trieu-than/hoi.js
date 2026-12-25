// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Dữ liệu năm hồi của Chương 1, không có luật. Nạp trước chapter1.js. Thoại ở thoai.js, vẽ ở map.js.
//
// cot, hang  : cỡ lưới; tram: [x, y] trạm nghỉ, cũng là chỗ vào khu.
// bac        : độ sâu của khu. Sức địch, loại địch và thưởng tính theo bac + hoi_step * cột (hàm muc).
// rai        : ô ngẫu nhiên [loại, số ô]; co: ô cố định [x, y, loại].
// kyNgo      : kỳ ngộ được phép ra ở khu này.
// mo         : cơ chế mở khi tới hồi này; chưa có trong danh sách nào thì luôn mở.
// qua        : quà lần đầu vào khu. loiMo: thoại phát trước lời mở hồi, cho ai đã bỏ qua ô tùy chọn ở hồi trước.
// truyen     : ô cốt truyện, mỗi ô xong một lần (state.daXong[id]).
//   loai     : loại trận, quyết định thưởng (yeu, elite, bicanh, lythong). dich, suc: địch và sức, không tăng theo năm.
//   thuong   : tu vi và điểm cộng thêm khi thắng. tang: [tháng, sức]: từ tháng đó, mỗi tháng tới muộn địch mạnh thêm bấy nhiêu.
//   goi      : ô bắt triệu hồi. can: chuyện phải xảy ra trước. tuyChon: không cần để xong hồi. truoc, sau: id thoại.
'use strict';
window.CH1 = window.CH1 || {};
const HOI = CH1.hoi = [
  { id: 1, ten: 'Đi Đày', khu: 'Bến Lưu Đày', mucTieu: 'Tìm đường ra khỏi bến, hạ Hổ Tinh', cot: 4, hang: 3, tram: [0, 1], bac: 1,
    rai: [['yeu', 3]],
    truyen: [
      { id: 'hoTinh', x: 3, y: 1, ten: 'Hổ Tinh', dich: ['hotinh', 'holy'], suc: 1, truoc: ['gap_ho_tinh'], sau: ['cuu_thach_sanh'], thuong: { tuvi: 20 } },
    ],
    xong: s => !!s.daXong.hoTinh },
  { id: 2, ten: 'Yêu Triều', khu: 'Xóm Chài', mucTieu: 'Gọi thêm người, giải vây xóm chài', cot: 4, hang: 3, tram: [0, 1], bac: 2,
    rai: [['yeu', 3], ['kyngo', 2], ['linh', 1]], kyNgo: ['Ông chài bên bãi sông', 'Miếu hoang'],
    mo: ['doiTheo', 'thuongThe', 'beQuan', 'kyNgo', 'linhDia', 'trieuHoi', 'haoCam'],
    truyen: [
      { id: 'yeuVay', x: 1, y: 1, ten: 'Yêu vây hai đầu', goi: true, truoc: ['yeu_vay', 'day_le_vat', 'day_diem_bao'], sau: ['nghe_hien', 'day_pham', 'day_hang'] },
      { id: 'giaiVay', x: 3, y: 1, ten: 'Giải vây xóm chài', can: 'yeuVay', dich: ['ngutinh', 'hotinh', 'holy'], suc: 1.06, truoc: ['truoc_giai_vay'], sau: ['xong_giai_vay', 'xong_xom_chai'], thuong: { tuvi: 45, diem: 30 } },
    ],
    xong: s => !!s.daXong.giaiVay },
  { id: 3, ten: 'Thành Cổ', khu: 'Cổ Loa', mucTieu: 'Đủ tu vi và Yêu Đan rồi độ kiếp lên Trúc Cơ', cot: 5, hang: 3, tram: [0, 1], bac: 3,
    rai: [['yeu', 2], ['kyngo', 1], ['linh', 1]], co: [[2, 1, 'cho'], [2, 2, 'luong']], qua: 'biTich',
    kyNgo: ['Cây đa ngàn tuổi', 'Ông chài bên bãi sông', 'Miếu hoang', 'Nỏ gãy của An Dương Vương', 'Dân xin lương'],
    mo: ['biTich', 'cho', 'vanTrieu', 'biCanh', 'doKiep', 'thienMenh'],
    truyen: [
      { id: 'chuVanAn', x: 1, y: 0, ten: 'Trường học bị đốt', dich: ['holy', 'hotinh'], suc: 1.1, tuyChon: true, truoc: ['gap_chu_van_an'], sau: ['cuu_sach'], thuong: { tuvi: 25 } },
      { id: 'dauLinh', x: 3, y: 0, ten: 'Đầu lĩnh giữ đường', loai: 'elite', dich: ['ngutinh', 'hotinh', 'holy'], suc: 1.15, tuyChon: true, sau: ['ao_trang'], thuong: { tuvi: 35, diem: 30 } },
      { id: 'biCanh', x: 4, y: 1, ten: 'Bí cảnh nền thành cũ', loai: 'bicanh', dich: ['moctinh', 'moctinh', 'ngutinh', 'holy'], suc: 1.3, tuyChon: true, truoc: ['vao_bi_canh', 'day_ngu_hanh'], sau: ['gap_ly_thong'], thuong: { tuvi: 50 }, tang: [14, .08] },
    ],
    xong: s => s.realm >= 2 },
  { id: 4, ten: 'Nhổ Rễ', khu: 'Đất họ Lý', mucTieu: 'Tìm nơi họ Lý nộp người: thắng trận canh miếu', cot: 6, hang: 4, tram: [0, 2], bac: 5,
    rai: [['elite', 1], ['bicanh', 1], ['linh', 1], ['kyngo', 3], ['yeu', 6]], co: [[2, 0, 'cho']], loiMo: ['gap_ly_thong'],
    kyNgo: ['Cây đa ngàn tuổi', 'Ông chài bên bãi sông', 'Miếu hoang', 'Nỏ gãy của An Dương Vương', 'Dân xin lương'],
    truyen: [
      { id: 'baLao', x: 2, y: 2, ten: 'Xóm tá điền', tuyChon: true, truoc: ['ba_lao'] },
      { id: 'lyThong', x: 4, y: 0, ten: 'Phủ họ Lý', loai: 'lythong', hinh: 'lythong', dich: ['lythong', 'hotinh', 'holy'], suc: 2.8, tuyChon: true, truoc: ['cua_phu', 'truoc_ly_thong'], sau: ['thang_ly_thong'], thuong: { tuvi: 75 } },
      { id: 'canhMieu', x: 5, y: 2, ten: 'Đầu lĩnh canh miếu', loai: 'elite', dich: ['hotinh', 'hotinh', 'moctinh', 'holy'], suc: 3.2, truoc: ['truoc_canh_mieu'], sau: ['thang_canh_mieu', 'nhac_phu_ho_ly'], thuong: { tuvi: 75 } },
    ],
    xong: s => !!s.daXong.canhMieu },
  { id: 5, ten: 'Hang Chằn Tinh', khu: 'Núi phía đông', mucTieu: 'Luyện cho đủ sức, hạ Chằn Tinh', cot: 5, hang: 3, tram: [0, 1], bac: 8,
    rai: [['elite', 1], ['linh', 1], ['kyngo', 1], ['yeu', 3]], co: [[4, 1, 'hang']],
    kyNgo: ['Cây đa ngàn tuổi', 'Ông chài bên bãi sông', 'Miếu hoang', 'Nỏ gãy của An Dương Vương', 'Dân xin lương'],
    truyen: [], xong: s => s.won },
];
