// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Bộ phát thoại. Chữ nằm ở thoai.js. Nạp sau thoai.js, index.html và portraits.js.
//
// CH1.phatThoai(id, xong): phát một cảnh, hoặc một danh sách cảnh theo thứ tự, rồi trả lại màn cũ và gọi xong().
// - Mỗi id chỉ phát một lần trong ván (state.daPhat). Không có id, đã phát hoặc sai điều kiện thì bỏ qua cảnh đó.
//   Không còn cảnh nào thì gọi xong() ngay, không đổi màn. Sai điều kiện thì chưa tính là đã phát.
// - Muốn đổi màn (vào trận, về bản đồ) thì nên đổi trong xong(). Lỡ đổi state.mode ngay sau lời gọi thì thoại
//   vẫn chạy trước rồi mới sang màn đó. Riêng `scene` (màn kết) PHẢI đổi trong xong().
// - Gọi khi đang có thoại thì xếp hàng, phát tiếp sau.
// CH1.dauVet(so): các câu tả dấu vết ở hồi `so`, chỉ của tướng chưa triệu hồi.
'use strict';
window.CH1 = window.CH1 || {};
(() => {
  const cfg = (k, d) => window.CONFIG?.[k]?.value ?? d;
  const da = () => (state.daPhat = state.daPhat || {});
  const co = id => !!state.owned[id];
  const trong = id => co(id) && state.team.includes(id);
  const phaAn = () => state.realm >= cfg('giong_free_realm', 3);
  const giongThan = () => (CH1.hao?.('thanhgiong') ?? 100) >= cfg('giong_cut_hao', 70);
  const NEU = { // khớp với CH1.thoai.dieuKien
    co_nghe: () => co('nghe'),
    co_tiendung: () => trong('tiendung'),
    co_giong: () => co('thanhgiong'),
    co_giong_than: () => trong('thanhgiong') && phaAn() && giongThan(),
    co_giong_chua_than: () => trong('thanhgiong') && phaAn() && !giongThan(),
    co_giong_phong_an: () => trong('thanhgiong') && !phaAn(),
    co_giong_ngoai_doi: () => co('thanhgiong') && !trong('thanhgiong'),
    chua_co_giong: () => !co('thanhgiong'),
    chua_kim_dan: () => state.realm < 3,
    da_thang_ly_thong: () => !!da().thang_ly_thong,
    chua_thang_ly_thong: () => !da().thang_ly_thong,
    da_cuu_sach: () => !!da().cuu_sach,
    chu_van_an_theo: () => !!da().chu_van_an_theo,
    chu_van_an_chua_theo: () => !da().chu_van_an_theo,
    qua_han: () => !!state.raged,
  };
  const COCHE = { ngu_hanh: () => !!CH1.nguHanh }; // cơ chế phải có trước

  // Tên người nói sang id có ảnh. Ai không có trong bảng thì hiện khung tên.
  const idOf = who => Object.keys(HEROES).find(k => HEROES[k].name === who) || Object.keys(ENEMIES).find(k => ENEMIES[k].name === who) || '';
  const duocNoi = who => { const id = idOf(who); return !HEROES[id] || co(id) || id === 'lacquan'; };
  const dien = s => s.replace('{han}', cfg('ch1_deadline', 48)).replace('{mat}', cfg('ch1_lose_months', 3)).replace('{than}', cfg('giong_cut_hao', 70));

  function hopLe(id) {
    const c = CH1.thoai?.canh[id];
    if (!c || da()[id]) return null;
    if (c.neu && !NEU[c.neu]?.()) return null;
    if (c.cho && !COCHE[c.cho]?.()) return null;
    const cau = c.thoai.filter(([who]) => duocNoi(who)).map(([who, s]) => [who, dien(s)]);
    return cau.length ? cau : null;
  }

  let hang = [], chay = null; // chay: { van, ids, id, cau, i, ve, xong }
  /** Mở cảnh kế tiếp hợp lệ của lượt đang chạy; false là đã hết. */
  function moCanh() {
    while (chay.ids.length) {
      const id = chay.ids.shift(), cau = hopLe(id);
      if (cau) { da()[id] = true; chay.id = id; chay.cau = cau; chay.i = 0; return true; }
    }
    return false;
  }
  function hienThoai() { state.mode = 'thoai'; buttons = []; } // bỏ nút của màn cũ, kẻo phím Enter bấm nhầm
  function batDau({ ids, xong }) {
    chay = { van: state, ids: [...ids], cau: null, i: 0, ve: state.mode, xong };
    if (moCanh()) hienThoai(); else ketThuc();
  }
  function ketThuc() {
    const { ve, xong } = chay;
    chay = null;
    if (state.mode === 'thoai') state.mode = ve;
    xong?.();
    if (!chay && hang.length) batDau(hang.shift());
  }
  function tiep() {
    if (++chay.i >= chay.cau.length && !moCanh()) ketThuc();
  }
  function boQua() { // bỏ tới cảnh dạy cơ chế kế tiếp, không có thì hết lượt; cảnh bị bỏ vẫn tính là đã phát
    while (moCanh()) if (CH1.thoai.canh[chay.id].coChe) return;
    ketThuc();
  }
  CH1.phatThoai = (id, xong) => {
    const luot = { ids: (Array.isArray(id) ? id : [id]).filter(Boolean), xong };
    if (chay && chay.van !== state) { chay = null; hang = []; } // ván mới
    if (chay) hang.push(luot); else batDau(luot);
  };
  const baseUpdate = updatePlay;
  updatePlay = function (dt) { // có ai đổi màn khi thoại đang chạy thì nói xong mới sang màn đó
    if (chay && chay.van === state && state.mode !== 'thoai') { chay.ve = state.mode; hienThoai(); }
    baseUpdate(dt);
  };
  CH1.dauVet = so => (CH1.thoai?.hoi.find(h => h.so === so)?.dauVet || []).filter(([id]) => !co(id)).map(v => v[1]);

  // ---- Vẽ ----------------------------------------------------------------------------------
  function xuongDong(s, w, size) {
    ctx.font = `${size}px ${FONT}`;
    const out = []; let cur = '';
    for (const tu of s.split(' ')) {
      const thu = cur ? cur + ' ' + tu : tu;
      if (cur && ctx.measureText(thu).width > w) { out.push(cur); cur = tu; } else cur = thu;
    }
    return [...out, cur];
  }
  function nguoi(who, cx, sang) { // ảnh 300x330, chưa có thì khung tên
    const w = 300, h = 330, x = cx - w / 2, y = 84, id = idOf(who);
    ctx.save();
    if (!sang) ctx.globalAlpha = .4;
    if (!(id && CH1.portrait?.(ctx, id, state.realm, x, y, w, h))) {
      if (who === 'Hệ Thống') { box(x, y + 50, w, 220, C.indigo); text('THẦN THOẠI', cx, y + 132, 32, '#ffd76a'); text('HỆ THỐNG', cx, y + 188, 32, '#ffd76a'); }
      else { box(x, y + 50, w, 220, C.paper2); xuongDong(who, w - 30, 32).forEach((l, i, a) => text(l, cx, y + 160 + (i - (a.length - 1) / 2) * 42, 32, C.red)); }
    } else if (sang) { ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h); }
    ctx.restore();
  }
  MODES.thoai = function () {
    if (!chay || chay.van !== state) { chay = null; hang = []; state.mode = 'map'; return MODES.map(); }
    const { cau, i } = chay, [who, line] = cau[i];
    paper();
    // Lạc Quân đứng trái. Bên phải là người khác nói gần nhất, chưa có thì người sắp nói.
    const khac = cau.slice(0, i + 1).reverse().find(l => l[0] !== 'Lạc Quân') || cau.slice(i).find(l => l[0] !== 'Lạc Quân');
    const coLQ = cau.some(l => l[0] === 'Lạc Quân');
    if (coLQ) nguoi('Lạc Quân', khac ? 330 : W / 2, who === 'Lạc Quân');
    if (khac) nguoi(khac[0], coLQ ? 950 : W / 2, who === khac[0]);
    box(80, 450, 1120, 160, C.white);
    text(who, 110, 484, 26, C.red, 'left');
    xuongDong(line, 1050, 25).forEach((l, k) => text(l, 110, 530 + k * 36, 25, C.ink, 'left'));
    text(`${i + 1}/${cau.length}`, 1176, 484, 16, C.ink, 'right');
    buttons.push({ x: 0, y: 0, w: W, h: H, fn: tiep }); // bấm chỗ nào cũng sang câu
    btn(980, 634, 220, 50, 'Tiếp (Enter)', tiep, { primary: true });
    btn(80, 634, 220, 50, 'Bỏ qua (phím 1)', boQua, { key: 1, size: 18 });
  };
})();
