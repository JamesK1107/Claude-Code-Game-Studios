// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Bản đồ tổng của chương (MODES.chuong) và lưới từng khu (MODES.map). Chỉ vẽ và bắt nút; luật nằm ở chapter1.js.
// Nạp ngay sau chapter1.js. Dữ liệu hồi: CH1.hoi trong hoi.js; chưa có hoặc chỉ một khu thì vẽ một lưới, không có bản đồ tổng.
// Ảnh thật cắm qua hai hàm, chưa có thì vẽ bằng code:
//   CH1.nen(ctx, ten, x, y, w, h)  ten là 'chuong' hoặc 'hoi1'..'hoi5'; trả true khi đã vẽ
//   CH1.icon(ctx, loaiO, x, y, co)  trả true khi đã vẽ
'use strict';
window.CH1 = window.CH1 || {};
(() => {
  const hoiCua = id => (CH1.hoi || []).find(h => h.id === id);
  const hoiNay = () => hoiCua(state.hoi);
  const nhieuKhu = () => (CH1.hoi || []).length > 1; // một khu thì không cần bản đồ tổng
  const mo = k => !CH1.daMo || CH1.daMo(k);
  const xong = h => !!h?.xong?.(state);
  const khac = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; // rải cảnh vật cố định, không đụng rng()

  // ---- Hình vẽ chung -----------------------------------------------------------------------------
  function tron(x, y, w, h, r, fill, stroke, lw = 2) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function chu(s, x, y, size, color, max, align = 'left') { // như text(), nhưng dài quá thì ép vào `max`
    ctx.fillStyle = color; ctx.font = `${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y, max);
  }
  function da(pts, x, y, k, col) {
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(x + p[0] * k, y + p[1] * k) : ctx.moveTo(x + p[0] * k, y + p[1] * k)); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function may(x, y, r, a, seedling = 0) {
    ctx.save(); ctx.globalAlpha *= a;
    for (const [fill, dy] of [['#c3b893', r * .1], ['#f6efda', 0]]) {
      ctx.fillStyle = fill; ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const px = x + (i - 2) * r * .42, py = y + dy + (khac(seedling + i) - .5) * r * .25, s = r * (.36 + .16 * (2 - Math.abs(i - 2)) / 2);
        ctx.moveTo(px + s * 1.25, py); ctx.ellipse(px, py, s * 1.25, s * .8, 0, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }
  function cay(x, y, k, col) {
    ctx.fillStyle = '#5a4128'; ctx.fillRect(x - 2 * k, y - 8 * k, 4 * k, 10 * k);
    ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(x, y - 18 * k, 11 * k, 13 * k, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  function song(x, y, k, col) {
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
    ctx.arc(x - 9 * k, y, 9 * k, Math.PI, 0); ctx.arc(x + 9 * k, y, 9 * k, Math.PI, 0); ctx.stroke();
  }
  function nui(x, y, k, col) { da([[-60, 34], [-30, -14], [-12, 4], [14, -38], [40, 4], [60, 34]], x, y, k, col); }

  // ---- Biểu tượng ô --------------------------------------------------------------------------------
  const NHAN = { yeu: 'Yêu quái', elite: 'Đầu lĩnh', bicanh: 'Bí cảnh', kyngo: 'Kỳ ngộ', linh: 'Linh địa', cho: 'Chợ', lythong: 'Lý Thông',
    hang: 'Chằn Tinh', thanh: 'Cổ Loa', tram: 'Trạm nghỉ', luong: 'Dân xin lương' };
  const MACH = { elite: 'Đầu lĩnh rơi Yêu Đan', bicanh: 'Bí cảnh khó, có bí tịch và Yêu Đan', linh: 'Linh địa cho tu vi', cho: 'Chợ bán đan và bí tịch',
    thanh: 'Về thành thì hồi đầy máu', tram: 'Trạm nghỉ hồi đầy máu', kyngo: 'Kỳ ngộ có lựa chọn', yeu: 'Yêu quái cho điểm và tu vi' };
  const truyenO = c => hoiNay()?.truyen?.find(t => t.id === c.truyen);
  const nhanO = c => c.t === 'truyen' ? truyenO(c)?.ten || 'Việc của hồi' : NHAN[c.t] || '';

  window.tileIcon = function (t, x, y, c) {
    if (CH1.icon?.(ctx, t, x, y, 72)) return;
    const s = (pts, col) => da(pts, x, y, 1, col);
    if (t === 'yeu') drawFigure(ctx, 'holy', x, y, .6);
    else if (t === 'elite') drawFigure(ctx, 'hotinh', x, y, .72);
    else if (t === 'lythong') drawFigure(ctx, 'lythong', x, y, .72);
    else if (t === 'hang') { s([[-40, 30], [-20, -28], [2, -10], [20, -32], [40, 30]], '#5b4a3a'); drawFigure(ctx, 'chantinh', x, y + 8, .55); }
    else if (t === 'thanh') s([[-32, 28], [-32, -10], [-22, -10], [-22, -22], [-10, -22], [-10, -10], [10, -10], [10, -22], [22, -22], [22, -10], [32, -10], [32, 28], [9, 28], [9, 6], [-9, 6], [-9, 28]], '#b5693f');
    else if (t === 'tram') { s([[-24, 28], [-24, 0], [24, 0], [24, 28]], '#c99a5b'); s([[-34, 2], [-18, -24], [18, -24], [34, 2]], '#a8823f'); s([[-7, 28], [-7, 9], [7, 9], [7, 28]], '#5a4128'); }
    else if (t === 'linh') { s([[0, -30], [14, -4], [8, 24], [-8, 24], [-14, -4]], '#6fc6c0'); s([[18, -6], [28, 8], [22, 24], [12, 18]], '#6fc6c0'); }
    else if (t === 'bicanh') { s([[-30, 30], [-30, -8], [0, -32], [30, -8], [30, 30]], C.indigo); s([[-13, 30], [-13, 4], [0, -10], [13, 4], [13, 30]], '#9fd8ff'); }
    else if (t === 'cho') { s([[-24, -6], [24, -6], [24, 28], [-24, 28]], '#d9b25f'); s([[-32, -6], [-20, -28], [20, -28], [32, -6]], C.red); }
    else if (t === 'luong') { s([[-22, 26], [-26, 0], [-10, -16], [10, -16], [26, 0], [22, 26]], '#d9b25f'); s([[-10, -16], [-14, -28], [14, -28], [10, -16]], '#a8823f'); }
    else if (t === 'kyngo') { s([[-22, -22], [22, -22], [22, 22], [-22, 22]], C.gold); text('?', x, y + 2, 34, C.ink); }
    else if (t === 'truyen') {
      const tr = c && truyenO(c), id = tr && (tr.hinh || tr.dich?.[0]);
      if (id && (HEROES[id] || ENEMIES[id])) drawFigure(ctx, id, x, y, .72);
      else { s([[-24, -26], [24, -26], [24, 26], [-24, 26]], C.white); text('!', x, y + 2, 40, C.red); }
    }
  };

  // ---- Lưới của khu ---------------------------------------------------------------------------------
  const VUNG = { x: 34, y: 112, w: 1000, h: 490 }, TO = 158;
  /** Hình học của lưới đang mở: ô vuông, canh giữa khung cảnh. */
  CH1.luoi = () => {
    const hang = state.map.length, cot = state.map[0].length;
    const co = Math.min(TO, Math.floor((VUNG.w - 20) / cot), Math.floor((VUNG.h - 16) / hang));
    return { hang, cot, co, k: co / 90, x: VUNG.x + (VUNG.w - co * cot) / 2, y: VUNG.y + (VUNG.h - co * hang) / 2 };
  };
  /** Tâm hình của ô: hơi cao hơn giữa ô, chừa chỗ cho nhãn. */
  CH1.tamO = c => { const g = CH1.luoi(); return { x: g.x + (c.x + .5) * g.co, y: g.y + (c.y + .44) * g.co }; };
  CH1.veIcon = (c, p, k) => { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(Math.min(k, 1.35), Math.min(k, 1.35)); tileIcon(c.t, 0, 0, c); ctx.restore(); };
  const daXongO = c => c.t === 'truyen' && state.daXong?.[c.truyen];
  const mauViec = c => truyenO(c)?.tuyChon ? C.indigo : C.red; // đỏ: phải làm để xong hồi; chàm: tùy chọn
  const thayO = c => c.seen || c.t === 'hang';

  const CANH = { // đất, đất sẫm, ô, cây, cảnh vật
    0: ['#c9cf96', '#aeb878', '#e4e6bd', '#5d7f45', 'cay'], 1: ['#a9b9a6', '#7f9a98', '#dcd8b4', '#7c8a4c', 'song'],
    2: ['#b8c98a', '#8fae74', '#e6eabf', '#4f7a43', 'song'], 3: ['#d8bf85', '#bd9c5e', '#f0dfb0', '#6f7f3d', 'cay'],
    4: ['#c7a878', '#9f7a55', '#ead0a2', '#6d5a35', 'cay'], 5: ['#7f6a63', '#574647', '#c9b09a', '#4a3a35', 'nui'] };
  function veCanh(id) {
    const { x, y, w, h } = VUNG, [dat, sam, , la, vat] = CANH[id] || CANH[0];
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip();
    if (!CH1.nen?.(ctx, 'hoi' + id, x, y, w, h)) {
      const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, dat); g.addColorStop(1, sam);
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 46; i++) {
        const px = x + khac(i + id * 50) * w, py = y + 20 + (i / 46) * (h - 20), k = .8 + khac(i + 9) * .7;
        if (vat === 'song') i % 3 ? song(px, py, k, 'rgba(34,48,95,.35)') : cay(px, py, k, la);
        else if (vat === 'nui') i % 3 ? nui(px, py, k * .6, '#5b4a48') : cay(px, py, k, la);
        else cay(px, py, k, la);
      }
    }
    ctx.restore(); tron(x, y, w, h, 14, null, C.ink, 3);
  }
  function veO(c, x, y, g) {
    const px = g.x + x * g.co + 3, py = g.y + y * g.co + 3, s = g.co - 6, near = Math.abs(x - state.pos.x) + Math.abs(y - state.pos.y) === 1;
    const dich = c.t === 'truyen' && !daXongO(c), p = CH1.tamO({ x, y });
    tron(px + 2, py + 4, s, s, 12, 'rgba(29,20,16,.35)');
    if (thayO(c)) {
      tron(px, py, s, s, 12, (CANH[state.hoi || 0] || CANH[0])[2], C.ink, 1.5);
      const day = x === state.pos.x && y === state.pos.y;
      if (day) {
        tron(px, py, s, s, 12, null, C.indigo, 5);
        tron(px + 4, py + s - 23, s - 8, 19, 6, C.indigo);
        chu(c.t ? nhanO(c) + ' · đang ở đây' : 'Đang ở đây', px + s / 2, py + s - 13, 14, '#ffd76a', s - 14, 'center');
      } else if (c.t) {
        const tren = x === state.pos.x && y === state.pos.y - 1, ny = tren ? py + 6 : py + s - 23; // ô ngay trên đội: nhãn lên đầu ô, nhường chỗ cho mũi tên
        CH1.veIcon(c, tren ? { x: p.x, y: p.y + 8 * g.k } : p, g.k);
        tron(px + 6, ny, s - 12, 19, 6, dich ? mauViec(c) : 'rgba(251,245,228,.9)');
        chu(nhanO(c), px + s / 2, ny + 10, 14, dich ? C.white : C.ink, s - 18, 'center');
      }
      if (c.t && c.lost) chu(`−${Math.round(lossEase(c.lost) * 100)}%`, px + s - 6, py + 14, 15, C.red, s, 'right'); // địch ở ô này đã yếu đi vì từng thua
    } else {
      tron(px, py, s, s, 12, '#8d8368', C.ink, 1.5);
      may(px + s / 2, py + s * .5, s * .36, .75, x * 7 + y * 13);
      if (dich) { chu('!', px + s / 2, py + s * .5, s * .42, mauViec(c), s, 'center'); }
    }
    if (near) buttons.push({ x: px, y: py, w: s, h: s, fn: () => move(x - state.pos.x, y - state.pos.y) });
  }
  const VANG = '#ffc21a';
  /** Mời đi: viền vàng và mũi tên ở cạnh chung với ô của đội. Mũi tên đỏ là hướng tới việc chính. Vẽ sau mọi ô để không bị ô bên cạnh che. */
  function veLoiDi(g, dich) {
    const { x, y } = state.pos, s = g.co - 6, nhip = Math.sin(state.t * 4) * 2;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!state.map[y + dy]?.[x + dx]) continue;
      const px = g.x + (x + dx) * g.co + 3, py = g.y + (y + dy) * g.co + 3;
      tron(px + 2, py + 2, s - 4, s - 4, 10, null, C.ink, 9); tron(px + 2, py + 2, s - 4, s - 4, 10, null, VANG, 6);
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (!state.map[y + dy]?.[x + dx]) continue;
      const toi = dich && Math.sign(dich.x - x) * dx + Math.sign(dich.y - y) * dy > 0, k = toi ? 1.25 : 1;
      ctx.save();
      ctx.translate(g.x + (x + .5 + dx * .56) * g.co + dx * nhip, g.y + (y + .5 + dy * .56) * g.co + dy * nhip); ctx.rotate(Math.atan2(dy, dx));
      da([[-13, -6], [0, -6], [0, -14], [16, 0], [0, 14], [0, 6], [-13, 6]], 0, 0, k, toi ? C.red : VANG);
      ctx.restore();
    }
  }
  /** Việc nên làm tiếp: { loi, o }; `o` là ô của việc chính khi đã có dấu trên bản đồ. */
  function buocKe(h) {
    if (!h) return {};
    if (xong(h)) { const sau = hoiCua(h.id + 1); return sau ? { loi: `bấm "Bản đồ chương" (phím 5) để tới ${sau.khu}` } : {}; }
    const toi = (ten, dung) => {
      for (let y = 0; y < state.map.length; y++) for (let x = 0; x < state.map[0].length; x++) if (dung(state.map[y][x])) {
        const dx = x - state.pos.x, dy = y - state.pos.y;
        const di = [dx && `${dx > 0 ? 'sang phải' : 'sang trái'} ${Math.abs(dx)} ô`, dy && `${dy > 0 ? 'xuống' : 'lên'} ${Math.abs(dy)} ô`].filter(Boolean).join(', ');
        return { loi: `${ten}, ${di || 'ngay ô này'} (mũi tên đỏ)`, o: { x, y } };
      }
      return null;
    };
    const viec = h.truyen.find(t => !t.tuyChon && !state.daXong[t.id] && (!t.can || state.daXong[t.can]));
    const chinh = viec && toi(viec.ten, c => c.t === 'truyen' && c.truyen === viec.id);
    if (chinh) return chinh;
    if (state.realm < 3 && mo('doKiep')) {
      const lenh = REALMS[state.realm + 1];
      if (canBreak()) return { loi: `đã đủ, bấm "Độ kiếp" (phím 3) để lên ${lenh}` };
      const tv = Math.max(0, realmCost() - state.tuvi), dan = Math.max(0, state.realm - state.dan);
      const thieu = [tv && `${tv} tu vi (đánh yêu quái hoặc Bế quan)`, dan && `${dan} Yêu Đan (${state.map.flat().some(c => c.t === 'cho') ? 'đầu lĩnh, bí cảnh, hoặc mua ở chợ' : 'đánh đầu lĩnh hoặc vào bí cảnh'})`].filter(Boolean).join(' và ');
      return { loi: `còn thiếu ${thieu} để độ kiếp lên ${lenh}` };
    }
    return toi('Hang Chằn Tinh', c => c.t === 'hang') || {};
  }
  CH1.beQuan = () => {
    if (!mo('beQuan')) return;
    state.notice = ''; passMonths(2);
    say(`Bế quan hai tháng: +${gainTuvi(tune.ch1_rest_tuvi)} tu vi`); CH1.nghi?.();
  };
  function veMucTieu(h) {
    const du = h && xong(h), sau = du && hoiCua(h.id + 1);
    const loi = !h ? `Hạ Chằn Tinh trước tháng ${tune.ch1_deadline}` : sau ? `Đã xong. Mở bản đồ chương để tới ${sau.khu}` : h.mucTieu;
    tron(34, 70, 1000, 34, 8, du ? C.green : C.red, C.ink, 2);
    const dau = h ? `Hồi ${h.id}: ${h.khu}` : 'Chương 1';
    chu(dau, 50, 87, 18, '#ffd76a', 260); const rong = Math.min(260, ctx.measureText(dau).width);
    chu('Mục tiêu hồi: ' + loi, 74 + rong, 87, 18, C.white, 944 - rong);
  }
  MODES.map = function () {
    paper(); header();
    const h = hoiNay(), g = CH1.luoi();
    veMucTieu(h); veCanh(state.hoi || 0);
    state.map.forEach((row, y) => row.forEach((c, x) => veO(c, x, y, g)));
    const ke = buocKe(h);
    veLoiDi(g, ke.o);
    if (CH1.veDoi) CH1.veDoi(); else { const p = CH1.tamO(state.pos); drawFigure(ctx, 'lacquan', p.x, p.y, .72 * g.k); }

    let y = 70; const cot = 1052;
    const nut = (label, fn, o) => { btn(cot, y, 208, 60, label, fn, o); y += 68; };
    const sangHoi = h && xong(h) && hoiCua(h.id + 1);
    if (nhieuKhu()) nut('Bản đồ chương', CH1.moChuong, { key: 5, sub: sangHoi ? 'Đi hồi sau · phím 5' : 'phím 5', primary: !!sangHoi });
    if (mo('trieuHoi')) nut('Triệu hồi', () => { state.mode = 'summon'; }, { key: 1, sub: `${summonCost()} điểm · phím 1`, primary: state.points >= summonCost() });
    nut('Đội hình', () => { state.mode = 'team'; }, { key: 2, sub: `${state.team.length}/${tune.team_max} · ${state.books.length} bí tịch · phím 2` });
    if (mo('doKiep')) {
      const can = CH1.canDoKiep(), du = canBreak(), yy = y + 45;
      nut(can.length ? 'Độ kiếp' : 'Đã Kim Đan', breakthrough, { key: 3, off: !du, primary: du, sub: can.length ? ' ' : '' });
      const phan = can.map((c, i) => ({ s: `${c.ten} ${c.co}/${c.can}${i < can.length - 1 ? ', ' : ''}`, mau: du ? C.white : c.du ? C.ink : C.red }));
      ctx.font = `15px ${FONT}`; const rong = phan.map(q => ctx.measureText(q.s).width), tong = rong.reduce((a, b) => a + b, 0), k = Math.min(1, 196 / (tong || 1));
      let x = cot + 104 - tong * k / 2;
      phan.forEach((q, i) => { chu(q.s, x, yy, 15, q.mau, rong[i] * k); x += rong[i] * k; }); // phần còn thiếu tô đỏ
    }
    if (mo('beQuan')) nut('Bế quan', CH1.beQuan, { key: 4, sub: `2 tháng, hồi ${Math.round(tune.hurt_rest_heal * 100)}% máu · phím 4` });
    const menh = Object.keys(state.perks).map(k => PERKS[k].n);
    if (menh.length) chu('Thiên mệnh: ' + menh.join(', '), cot + 104, 424, 15, C.red, 206, 'center');

    tron(34, 607, 1226, 28, 8, C.paper2, C.ink, 2);
    chu(state.notice || 'Bấm ô viền vàng hoặc phím mũi tên để đi.', 647, 622, 16, C.ink, 1205, 'center');
    if (ke.loi) chu('Bước kế: ' + ke.loi, 647, 649, 17, C.red, 1205, 'center');
    const loai = new Set(state.map.flat().filter(c => thayO(c) && MACH[c.t]).map(c => c.t));
    const viec = state.map.flat().filter(c => c.t === 'truyen'), phu = viec.filter(c => truyenO(c)?.tuyChon).length;
    const mach = ['Ô viền vàng: đi được, tốn 1 tháng', ...(viec.length > phu ? ['Dấu ! đỏ: việc chính'] : []), ...(phu ? ['Dấu ! xanh: việc phụ, có thưởng'] : []), ...[...loai].map(t => MACH[t])];
    const ngat = mach.length > 5 ? Math.ceil(mach.length / 2) : mach.length; // dài thì tách hai dòng
    chu(mach.slice(0, ngat).join('  ·  '), 647, 669, 15, C.ink, 1205, 'center');
    chu(mach.slice(ngat).join('  ·  '), 647, 687, 14, C.ink, 1205, 'center');
  };

  // ---- Bản đồ tổng ------------------------------------------------------------------------------------
  // Tâm năm khu theo phần trăm màn hình, và đường đất giữa hai khu kề (px): đo trên assets/bg-chuong-1.webp. Đổi ảnh thì đo lại.
  const CHO = { 1: [.08, .76], 2: [.22, .40], 3: [.50, .51], 4: [.645, .24], 5: [.89, .53] };
  const LOI = { 1: [[140, 505], [200, 438], [215, 400], [300, 350]], 2: [[350, 335], [410, 385], [500, 410]],
    3: [[735, 300], [815, 265], [780, 235], [825, 210]], 4: [[850, 265], [900, 300], [930, 360], [960, 385], [1010, 430], [1110, 435]] };
  const noi = id => ({ x: CHO[id][0] * W, y: CHO[id][1] * H });
  let chon = null; // khu đang xem; null là khu đang đứng
  CH1.moChuong = () => { if (!nhieuKhu()) return; chon = null; state.mode = 'chuong'; };

  function duong(den, tu = 1) { // đường nối các khu, cong nhẹ
    ctx.beginPath();
    for (let i = tu; i < den; i++) {
      const a = noi(i), b = noi(i + 1), mx = (a.x + b.x) / 2;
      if (i === tu) ctx.moveTo(a.x, a.y);
      ctx.bezierCurveTo(mx, a.y, mx, b.y, b.x, b.y);
    }
  }
  function loiDaMo() { // chấm sáng dọc đường đất, từ khu 1 tới khu xa nhất đã mở
    for (let i = 1; i < 5 && CH1.moDuoc(i + 1); i++) for (let k = 1; k < LOI[i].length; k++) {
      const [ax, ay] = LOI[i][k - 1], [bx, by] = LOI[i][k], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 17));
      for (let q = k > 1 ? 1 : 0; q <= n; q++) {
        ctx.beginPath(); ctx.arc(ax + (bx - ax) * q / n, ay + (by - ay) * q / n, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd76a'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
      }
    }
  }
  function veNenChuong() {
    if (CH1.nen?.(ctx, 'chuong', 0, 0, W, H)) { loiDaMo(); return true; }
    const troi = ctx.createLinearGradient(0, 0, W, H); troi.addColorStop(0, '#d9d9a4'); troi.addColorStop(.6, '#cdbb82'); troi.addColorStop(1, '#8d6f62');
    ctx.fillStyle = troi; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) nui(60 + i * 150, 118 + khac(i) * 26, 1.3, i > 6 ? '#7a6660' : '#a5ad86');
    ctx.lineCap = 'round';
    for (const [col, lw] of [[C.ink, 62], ['#4f86a0', 56], ['#6fa3b5', 34]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-40, 600); ctx.bezierCurveTo(260, 640, 200, 330, 520, 380); ctx.bezierCurveTo(800, 420, 700, 640, 1330, 560); ctx.stroke();
    }
    for (let i = 0; i < 90; i++) {
      const x = khac(i) * W, y = 190 + khac(i + 200) * 430;
      if ([1, 2, 3, 4, 5].some(n => Math.hypot(noi(n).x - x, noi(n).y - y) < 100)) continue;
      cay(x, y, .8 + khac(i + 50) * .5, x > 980 ? '#5c5140' : '#5f8548');
    }
    duong(5); ctx.strokeStyle = C.ink; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = '#ecd9a6'; ctx.lineWidth = 10; ctx.stroke();
    return false;
  }
  function veDiaDanh(id, x, y) { // mốc vẽ tạm, bỏ khi có ảnh nền
    if (id === 1) { da([[-48, 8], [48, 8], [34, 30], [-36, 30]], x, y, 1, '#7a5230'); da([[-22, 8], [-22, -22], [20, -22], [20, 8]], x, y, 1, '#b8955a'); for (let i = -1; i < 2; i++) { ctx.fillStyle = C.ink; ctx.fillRect(x + i * 12 - 2, y - 22, 3, 30); } song(x - 30, y + 40, 1, C.indigo); song(x + 26, y + 40, 1, C.indigo); }
    else if (id === 2) for (const [dx, dy] of [[-32, 6], [30, 0], [0, 24]]) { da([[-16, 14], [-16, -4], [16, -4], [16, 14]], x + dx, y + dy, 1, '#c99a5b'); da([[-24, -2], [0, -24], [24, -2]], x + dx, y + dy, 1, '#a8823f'); }
    else if (id === 3) {
      for (const [r, col] of [[66, '#b5693f'], [48, '#cdb277'], [32, '#b5693f'], [18, '#cdb277']]) { ctx.beginPath(); ctx.ellipse(x, y + 8, r, r * .62, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke(); }
      da([[-14, 8], [-14, -12], [14, -12], [14, 8]], x, y, 1, C.white); da([[-22, -10], [0, -30], [22, -10]], x, y, 1, C.red);
    } else if (id === 4) { da([[-54, 30], [-54, -2], [54, -2], [54, 30]], x, y, 1, '#e3cf9d'); da([[-62, 0], [-40, -26], [40, -26], [62, 0]], x, y, 1, C.red); da([[-10, 30], [-10, 8], [10, 8], [10, 30]], x, y, 1, '#5a4128'); cay(x + 72, y + 30, 1.5, '#3f5a35'); }
    else { nui(x, y, 1.35, '#4a3b3a'); ctx.beginPath(); ctx.ellipse(x + 4, y + 30, 24, 26, 0, Math.PI, 0); ctx.fillStyle = '#1d1410'; ctx.fill(); ctx.strokeStyle = '#c4391f'; ctx.lineWidth = 3; ctx.stroke(); }
  }
  function veKhu(h, coAnh) {
    const { x, y } = noi(h.id), moRoi = CH1.moDuoc(h.id), dang = h.id === state.hoi, xem = h.id === (chon || state.hoi);
    if (!coAnh) veDiaDanh(h.id, x, y);
    if (!moRoi) { // hang thấy từ đầu nên mây mỏng
      const troi = Math.sin(state.t * .5 + h.id) * 6, a = h.id === 5 ? .5 : .97;
      may(x - 24 + troi, y - 14, 88, a, h.id); may(x + 26 - troi, y + 18, 88, a, h.id + 5);
    }
    if (dang) {
      const r = 78 + Math.sin(state.t * 3) * 4;
      ctx.beginPath(); ctx.ellipse(x, y + 6, r, r * .74, 0, 0, Math.PI * 2);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 5; ctx.stroke();
    }
    const cao = 46, rong = 156, ty = Math.min(y + 58, 584), mau = xem ? C.white : C.ink;
    tron(x - rong / 2, ty, rong, cao, 8, xem ? C.red : moRoi ? C.white : '#d8cba4', C.ink, 2);
    chu(h.khu, x, ty + 15, 18, mau, rong - 34, 'center');
    chu(moRoi ? `Hồi ${h.id}: ${h.ten}` : 'Chưa mở', x, ty + 34, 14, mau, rong - 12, 'center');
    if (dang) drawFigure(ctx, 'lacquan', x + rong / 2 + 26, ty + cao / 2, .5); // Lạc Quân đứng cạnh nhãn, không che cảnh
    if (moRoi && xong(h)) { // dấu tích gắn vào góc nhãn
      const tx = x - rong / 2 + 6, yy = ty + 3;
      ctx.beginPath(); ctx.arc(tx, yy, 15, 0, Math.PI * 2); ctx.fillStyle = C.green; ctx.fill(); ctx.strokeStyle = C.white; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx - 7, yy); ctx.lineTo(tx - 2, yy + 6); ctx.lineTo(tx + 8, yy - 6); ctx.lineWidth = 4; ctx.stroke();
    }
    buttons.push({ x: x - 85, y: y - 65, w: 170, h: 125 + cao, key: h.id, fn: () => { chon = h.id; } });
  }
  MODES.chuong = function () {
    const coAnh = veNenChuong(); header();
    for (const h of CH1.hoi) veKhu(h, coAnh);
    // khung dưới: khu đang xem
    const h = hoiCua(chon || state.hoi), dang = h.id === state.hoi, moRoi = CH1.moDuoc(h.id), thang = Math.abs(h.id - state.hoi);
    tron(16, 636, W - 32, 74, 10, C.paper, C.ink, 3);
    const canhBao = moRoi && h.id === 5 && state.realm < 3, rong = 720;
    chu(moRoi ? `Hồi ${h.id}: ${h.ten} · ${h.khu}${xong(h) ? ' (đã xong)' : ''}` : h.khu, 34, 660, 22, C.red, rong);
    chu(!moRoi ? 'Chưa mở: xong hồi trước thì mây tan.' : canhBao ? 'Chưa tới Kim Đan: Chằn Tinh mạnh hơn hẳn. Vẫn vào được, nhưng nên chuẩn bị thêm.' : 'Mục tiêu: ' + h.mucTieu, 34, 688, 18, C.ink, rong);
    if (dang) btn(1000, 644, 236, 58, 'Vào khu này', () => { chon = null; state.mode = 'map'; }, { primary: true, sub: 'Enter' });
    else {
      btn(770, 644, 216, 58, 'Quay lại chỗ cũ', () => { chon = null; state.mode = 'map'; }, { size: 18 });
      btn(1000, 644, 236, 58, moRoi ? 'Đi tới ' + h.khu : 'Chưa mở', () => { chon = null; CH1.vaoHoi(h.id); if (state.mode === 'chuong') state.mode = 'map'; },
        { size: 18, primary: true, off: !moRoi, sub: moRoi ? `${thang} tháng · Enter` : '' });
    }
  };
})();
