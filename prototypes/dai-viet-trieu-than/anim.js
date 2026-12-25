// PROTOTYPE - NOT FOR PRODUCTION
// Chuyển động của tướng và địch: nhân vật toàn thân trong trận (body), bước đi, lửa, cảnh hiện thân tách lớp.
// Chỉ vẽ: không đổi luật, số, nhịp trận, không gọi rng().
// Nạp SAU summon.js. Thiếu bất kỳ ảnh nào thì phần đó trả false và game vẽ ảnh tĩnh như cũ.
window.CH1 = window.CH1 || {};
(() => {
  'use strict';
  // id trong game -> tên file. Tướng mới chỉ cần thêm một dòng và đủ ảnh cùng quy cách.
  const SETS = { thanhgiong: 'thanh-giong' };
  // Quy cách khung (px của ảnh web): cỡ canvas, điểm chân, chiều cao người đứng.
  const POSE = { w: 819, h: 680, fx: 409.6, fy: 624, body: 505 };
  const WALK = { w: 256, h: 320, fx: 128, fy: 305, body: 236 };
  const FRAMES = ['dung_00', 'danh_00', 'trung-don_00', 'guc_00', 'di_00', 'di_01', 'di_02', 'di_03',
    'lua_00', 'lua_01', 'lua_02', 'lua_03', 'trieu-hoi_nen', 'trieu-hoi_ngua', 'trieu-hoi_nguoi'];
  const WALK_FPS = 7, MAP_MIN = 56, FIRE_TIME = .7;
  const src = window.CH1_ANIM_SRC || (name => `assets/anim/${name}.webp`);
  const nap = CH1.nap || ((img, url) => { img.src = url; });
  const images = {};
  for (const set of Object.values(SETS)) for (const f of FRAMES) {
    const img = images[`${set}_${f}`] = new Image();
    nap(img, src(`${set}_${f}`));
  }
  const get = (id, frame) => { const i = images[`${SETS[id]}_${frame}`]; return i && i.complete && i.naturalWidth ? i : null; };
  const now = () => performance.now() / 1000;
  const unsealed = (id, realm) => id !== 'thanhgiong' || realm >= (window.CONFIG?.giong_free_realm?.value ?? 3);

  /** Vẽ một tư thế, bàn chân đặt tại (x, footY), người đứng cao `height`. state: dung | danh | trung-don | guc. */
  function pose(g, id, state, x, footY, height, t = now()) {
    const img = get(id, state + '_00');
    if (!img) return false;
    const k = height / POSE.body, breath = state === 'dung' ? 1 + Math.sin(t * 2.4) * .012 : 1;
    g.save(); g.translate(x, footY); g.scale(k / Math.sqrt(breath), k * breath);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, -POSE.fx, -POSE.fy, POSE.w, POSE.h);
    g.restore();
    return true;
  }

  /** Vẽ hình nhỏ trên bản đồ. moving=false thì đứng yên ở khung chân chống; dir=-1 thì quay trái. */
  function walk(g, id, x, footY, height, moving, dir = 1, t = now()) {
    const n = moving ? Math.floor(t * WALK_FPS) % 4 : 1, img = get(id, `di_0${n}`);
    if (!img) return false;
    const k = height / WALK.body, bob = moving && n % 2 ? height * .025 : 0;
    g.save(); g.translate(x, footY - bob); g.scale(k * dir, k);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, -WALK.fx, -WALK.fy, WALK.w, WALK.h);
    g.restore();
    return true;
  }

  /** Vẽ luồng lửa phun sang phải từ (x, y), dài `len`. p: 0 đến 1. */
  function fire(g, id, x, y, len, p) {
    if (p < 0 || p >= 1) return false;
    const img = get(id, `lua_0${Math.min(3, Math.floor(p * 4))}`);
    if (!img) return false;
    const h = len * 2 / 3;
    g.save(); g.globalAlpha *= p > .8 ? (1 - p) * 5 : 1;
    g.drawImage(img, x - len * .05, y - h / 2, len, h);
    g.restore();
    return true;
  }

  /** Cảnh hiện thân tách lớp, phủ kín khung (x, y, w, h). t: giây từ lúc hiện. */
  function summon(g, id, x, y, w, h, t) {
    const L = ['nen', 'ngua', 'nguoi'].map(n => get(id, 'trieu-hoi_' + n));
    if (L.some(i => !i)) return false;
    const inn = 1 - (1 - Math.min(1, t / .8)) ** 3, s = Math.max(w / 512, h / 768);
    const gallop = Math.sin(t * 2.2);
    // mỗi lớp: [dịch x, dịch y, xoay, phóng]
    const M = [[Math.sin(t * .35) * 5, 0, 0, 1.06],
      [-(1 - inn) * 260 + gallop * 2, (1 - inn) * 170 - gallop * 5, gallop * .012, 1.03],
      [-(1 - inn) * 260 + gallop * 2, (1 - inn) * 170 - gallop * 5 - Math.sin(t * 2.2 - .5) * 2, gallop * .012, 1.03]];
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(x + w / 2, y + h * .5); g.scale(s, s);
    g.imageSmoothingQuality = 'high';
    L.forEach((img, i) => {
      const [dx, dy, rot, z] = M[i];
      g.save(); g.translate(dx, dy); g.rotate(rot); g.scale(z, z); g.drawImage(img, -256, -384, 512, 768); g.restore();
    });
    for (let i = 0; i < 26; i++) { // tàn lửa bay lên
      const a = (t * (.18 + i % 5 * .05) + i * .137) % 1, px = ((i * 97) % 512) - 256 + Math.sin(t * 2 + i) * 12;
      g.globalAlpha = (1 - a) * .9; g.fillStyle = i % 3 ? '#ffb02e' : '#fff0a0';
      g.beginPath(); g.arc(px, 384 - a * 700, 1.5 + i % 3, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = Math.max(0, 1 - t / .45); g.fillStyle = '#fff3c4'; g.fillRect(-300, -400, 600, 800); // lóe sáng lúc hiện
    g.restore();
    return true;
  }
  // ---- Nhân vật toàn thân trong trận ----------------------------------------------------------
  // Khung ảnh web (0,4 lần PNG gốc). [rộng, cao, chân x, chân y]
  const KHUNG = { tuong: [819, 680, 409.6, 624], doc: [520, 640, 260, 620], ngang: [720, 440, 360, 420], rong: [960, 640, 660, 620] }; // rong: rắn mổ dài sang trái
  // than: số px trong ảnh ứng với chiều cao một người đứng (nhỏ hơn thì con vật to hơn người).
  // co: tư thế đã duyệt. cho: tư thế chờ duyệt, chỉ trang thử (CH1_ANIM_THU) mới nạp.
  const BO = {
    thanhgiong: { f: 'thanh-giong', khung: 'tuong', than: 505, co: ['dung', 'danh', 'trung-don', 'guc'], cho: ['lay-da'] },
    lacquan: { f: 'lac-quan', khung: 'tuong', than: 505, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc', 'ban'] }, // trung-don còn chuôi gươm cũ (ban lãnh đạo chọn giữ)
    tiendung: { f: 'tien-dung', khung: 'tuong', than: 505, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
    giongnho: { f: 'thanh-giong-sealed', khung: 'tuong', than: 800, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] }, // Gióng còn phong ấn: cậu bé, thấp hơn người lớn
    holy: { f: 'ho-tinh', khung: 'ngang', than: 400, co: ['dung', 'lay-da', 'danh', 'trung-don'] },
    hotinh: { f: 'ho-vang-tinh', khung: 'ngang', than: 400, co: ['dung'], cho: ['lay-da', 'danh', 'trung-don'] },
    ngutinh: { f: 'ngu-tinh', khung: 'ngang', than: 405, co: ['dung'], cho: ['lay-da', 'danh', 'trung-don'] },
    moctinh: { f: 'moc-tinh', khung: 'doc', than: 560, co: ['dung'], cho: ['lay-da', 'danh', 'trung-don'], rieng: { danh: 'rong' } },
    lythong: { f: 'ly-thong', khung: 'doc', than: 600, co: ['dung'], cho: ['lay-da', 'danh', 'trung-don'], rieng: { danh: 'rong' } },
    tamma: { f: 'tam-ma', khung: 'doc', than: 572, co: ['dung'], cho: ['lay-da', 'danh', 'trung-don'], rieng: { danh: 'rong' } },
    chantinh: { f: 'chan-tinh', khung: 'doc', than: 573, co: ['dung', 'gong', 'lay-da', 'danh', 'trung-don'], rieng: { danh: 'rong' } },
    nghe: { f: 'nghe', khung: 'ngang', than: 490, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
    kimquy: { f: 'than-kim-quy', khung: 'ngang', than: 455, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
    batrieu: { f: 'ba-trieu', khung: 'tuong', than: 505, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
    tranhungdao: { f: 'tran-hung-dao', khung: 'tuong', than: 505, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
    datuong: { f: 'da-tuong', khung: 'tuong', than: 505, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
    coctia: { f: 'coc-tia', khung: 'ngang', than: 400, co: ['dung', 'lay-da', 'danh', 'trung-don', 'guc'] },
  };
  const THU = !!window.CH1_ANIM_THU, bo = {};
  for (const [id, q] of Object.entries(BO)) {
    bo[id] = {};
    for (const st of [...(q.co || []), ...(THU ? q.cho || [] : [])]) {
      const key = `${q.f}_${st}_00`;
      if (!images[key]) { images[key] = new Image(); nap(images[key], src(key)); }
      bo[id][st] = images[key];
    }
  }
  const san = i => i && i.complete && i.naturalWidth ? i : null;
  /** Có hình toàn thân để đứng trên sân đấu hay chưa. */
  const ma = (id, realm = 9) => unsealed(id, realm) ? id : 'giongnho'; // Gióng chưa mở phong ấn dùng hình cậu bé
  const co = (id, realm = 9) => !!san(bo[ma(id, realm)]?.dung);

  const XA = { tiendung: [0], lacquan: [1], coctia: [0], kimquy: [2] }; // ô chiêu có vật bay ra
  const DAN = { tiendung: ['non', '#f3e2b0'], lacquan: ['dan', '#ffd86b'], coctia: ['giot', '#a5e05a'], kimquy: ['dan', '#ffd34d'], ngutinh: ['giot', '#6fc6ff'] };
  let dem = 0;
  const hinh = new WeakMap(); // đơn vị -> trạng thái hình; không ghi vào dữ liệu trận
  const nho = u => { let m = hinh.get(u); if (!m) hinh.set(u, m = { pha: dem += 1.7, lua: -9 }); return m; };
  const em = p => p < 0 ? 0 : p > 1 ? 1 : p * p * (3 - 2 * p);

  /**
   * Vẽ đơn vị u toàn thân theo tư thế tt của san.js (CH1.tran.tuThe): chỗ đứng, lao tới, giật lùi đã tính sẵn ở đó.
   * Ở đây chỉ chọn ảnh, thở, nghiêng người, ngã. Tướng quay phải, địch quay trái. Trả false khi chưa có ảnh.
   */
  function body(g, u, tt) {
    if (!co(u.id, state.realm)) return false;
    const ai = ma(u.id, state.realm), q = BO[ai], k = tt.h / q.than, t = now(), m = nho(u), anh = st => san(bo[ai][st]);
    let st = 'dung', xoay = 0, sx = 1, sy = 1, dy = 0, mo = 1;
    let xich = 0; // Gióng phong ấn: vòng xích lóe sáng đỡ đòn, không ngã
    if (ai === 'giongnho' && (tt.st === 'guc' || tt.st === 'trung-don')) {
      if (tt.st === 'guc') { xich = tt.p < .4 ? tt.p / .4 : (1 - tt.p) / .6; }
      else xich = Math.sin(Math.PI * Math.min(1, tt.p + .15));
    } else if (tt.st === 'guc') {
      const p = em(tt.p / .55);
      if (anh('guc')) { st = tt.p < .18 && anh('trung-don') ? 'trung-don' : 'guc'; sy = .93 + .07 * p; } // quỵ xuống rồi ở lại
      else { st = anh('trung-don') ? 'trung-don' : 'dung'; mo = 1 - .5 * p; if (q.khung === 'ngang') { sy = 1 - .5 * p; xoay = -tt.dir * .08 * p; } else xoay = -tt.dir * 1.3 * p; }
    } else if (tt.st === 'danh') {
      // Lấy đà -> ra đòn đúng lúc chạm, dừng hình -> về bằng tư thế đứng. Mốc khớp với tuThe() trong san.js.
      const p = tt.p, c = tt.cham, xa = !(tt.gan ?? state.battle?.act?.gan), tung = xa ? c - .21 : c - .02, xong = c + (xa ? .15 : .12);
      const don = u.id === 'lacquan' && tt.chieu === 1 && anh('ban') ? 'ban' : 'danh';
      if (p >= tung && p < xong) {
        st = anh(don) ? don : 'dung';
        const bat = Math.max(0, 1 - (p - tung) / .08); sx = 1 + .07 * bat; sy = 1 - .035 * bat; // bung ra rồi đứng hình
        if (st === 'dung') xoay = tt.dir * .2;
      } else if (p >= .04 && p < tung) {
        st = don === 'danh' && anh('lay-da') ? 'lay-da' : 'dung';
        const da = em(tt.da ?? p / .18); if (st === 'dung') xoay = -tt.dir * .13 * da; else { sy = 1 - .03 * da; sx = 1 + .015 * da; } // nhún xuống
      }
      if (tt.k?.ult && tt.p >= tt.cham - .12 && t - m.lua > 1.5) m.lua = t;
    } else if (tt.st === 'trung-don') {
      st = anh('trung-don') ? 'trung-don' : 'dung';
      if (st === 'dung') xoay = -tt.dir * .14 * (1 - tt.p);
    } else if (tt.st === 'gong' && anh('gong')) st = 'gong';
    if (tt.st === 'dung' || tt.st === 'gong') { const n = Math.sin(t * 2.4 + m.pha) * .013; sy += n; sx -= n * .5; }
    m.at = [tt.x, tt.y - tt.h * .55, tt.h / 84];
    g.save(); g.globalAlpha *= mo; g.translate(tt.x, tt.y + dy); g.rotate(xoay); g.scale(k * sx, k * sy); g.imageSmoothingQuality = 'high';
    const [w, h, fx, fy] = KHUNG[q.rieng?.[st] || q.khung]; g.drawImage(anh(st) || anh('dung'), -fx, -fy, w, h);
    g.restore();
    if (xich > 0) {
      g.save(); g.translate(tt.x, tt.y); g.lineCap = 'round'; g.shadowColor = '#ffd23f'; g.shadowBlur = 18;
      for (const [cao, rong] of [[.58, .3], [.36, .32], [.14, .28]]) for (const [day, mau] of [[7, 'rgba(255,190,40,.55)'], [2.5, '#fff6c8']]) {
        g.globalAlpha = xich; g.lineWidth = day; g.strokeStyle = mau;
        g.beginPath(); g.ellipse(0, -tt.h * cao, tt.h * rong * (1 + .12 * xich), tt.h * .055, 0, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }
    return true;
  }

  /** Mọi ảnh toàn thân của một người; san.js chờ đủ ảnh rồi mới vào trận. */
  const anhCua = (id, realm = 9) => Object.values(bo[ma(id, realm)] || {});

  /** Đạn và vật ném đang bay, tới nơi đúng lúc đòn chạm. san.js gọi sau khi vẽ xong mọi người. */
  function dan(g) {
    const a = state.battle?.act; if (!a || !CH1.tran) return;
    const u = a.u, tt = CH1.tran.tuThe(u), p = (tt.p - tt.cham + .19) / .19;
    if (tt.st !== 'danh' || p < 0 || p > 1 || !a.trung.length || !(u.side ? DAN[u.id] : XA[u.id]?.includes(a.chieu))) return;
    const [loai, mau] = DAN[u.id], x0 = tt.x + tt.dir * tt.h * .45, y0 = tt.y - tt.h * .74;
    for (const v of a.trung) {
      const x = x0 + (v.x - x0) * p, y = y0 + (v.y - y0) * p - (loai === 'dan' ? 0 : Math.sin(p * Math.PI) * 26);
      g.save(); g.translate(x, y); g.strokeStyle = '#1d1410'; g.lineWidth = 2; g.fillStyle = mau; g.lineJoin = 'round';
      if (loai === 'dan') { g.rotate(Math.atan2(v.y - y0, v.x - x0)); g.fillRect(-46, -2, 46, 4); g.beginPath(); g.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
      else if (loai === 'non') { g.rotate(p * 9); g.beginPath(); g.moveTo(-24, 9); g.lineTo(0, -15); g.lineTo(24, 9); g.quadraticCurveTo(0, 17, -24, 9); g.closePath(); g.fill(); g.stroke(); }
      else { g.rotate(Math.atan2(v.y - y0, v.x - x0)); g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(0, -14, 12, 0); g.quadraticCurveTo(0, 14, -26, 0); g.fill(); g.stroke(); }
      g.restore();
    }
  }
  CH1.anim = { pose, walk, fire, summon, has: (id, realm) => !!SETS[id] && unsealed(id, realm), body, co, dan, anhCua };

  // ---- Gắn vào game -------------------------------------------------------------------------
  if (typeof drawFigure !== 'function' || typeof MODES === 'undefined') return; // trang xem thử không có game
  const spot = {}; // vị trí lần vẽ trước trên bản đồ

  const baseFigure = drawFigure;
  drawFigure = function (g, id, cx, cy, s, realm = 1) {
    if (scene === 'play' && CH1.anim.has(id, realm)) {
      const t = now();
      if (state.mode === 'map') {
        const p = spot[id] || (spot[id] = { x: cx, y: cy, t: -9, dir: 1 });
        if (Math.hypot(cx - p.x, cy - p.y) > .2) { p.t = t; if (Math.abs(cx - p.x) > .2) p.dir = cx < p.x ? -1 : 1; }
        p.x = cx; p.y = cy;
        if (walk(g, id, cx, cy + 50 * s, Math.max(MAP_MIN, 92 * s), t - p.t < .12, p.dir, t)) return;
      }
    }
    baseFigure(g, id, cx, cy, s, realm);
  };

  // Lửa ngựa sắt: phun ra lúc tuyệt chiêu của Gióng chạm; body() ghi giờ và chỗ.
  const baseBattle = MODES.battle;
  MODES.battle = function () {
    let drawn = false;
    const flames = () => {
      if (drawn) return;
      drawn = true;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 530); ctx.clip(); // không tràn xuống dải thông báo và bảng chiêu
      for (const u of state.battle?.units || []) {
        const m = hinh.get(u);
        if (m?.at && SETS[u.id]) fire(ctx, u.id, m.at[0] + 26 * m.at[2], m.at[1], 620, (now() - m.lua) / FIRE_TIME);
      }
      ctx.restore();
    };
    // Thứ tự: trận, lửa, chữ cắt gồng. gear.js vẽ chữ đó bằng text(), nên chèn lửa ngay trước lần gọi ấy.
    const baseText = text;
    text = function (str, ...rest) {
      if (state.battle?.cut && str === state.battle.cut.str) flames();
      return baseText(str, ...rest);
    };
    try { baseBattle(); } finally { text = baseText; }
    flames(); // không có chữ cắt gồng thì lửa nằm trên trận như cũ
  };

  // Lúc tướng hiện thân dùng cảnh tách lớp; thẻ tiểu sử sau đó dùng ảnh cắt mặt.
  const basePortrait = CH1.portrait;
  CH1.portrait = (g, id, realm, x, y, w, h) => {
    const r = state?.reveal;
    if (scene === 'play' && state.mode === 'summon' && r?.id === id && r.phase === 'appear' && CH1.anim.has(id, realm)
      && summon(g, id, x, y, w, h, r.t)) return true;
    return basePortrait ? basePortrait(g, id, realm, x, y, w, h) : false;
  };
})();
