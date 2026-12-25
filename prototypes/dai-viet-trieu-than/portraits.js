// PROTOTYPE - NOT FOR PRODUCTION
// Ảnh tướng và địch đã duyệt, cắt quanh mặt. Thiếu ảnh thì drawFigure (art.js) vẽ bằng code.
window.CH1 = window.CH1 || {};
(() => {
  'use strict';
  // Khung cắt trên ảnh 512x768: [tâm mặt x, tâm mặt y, cạnh khung vuông].
  const CROPS = {
    'tran-hung-dao': [278, 188, 235],
    'tien-dung': [224, 148, 225],
    'thanh-giong': [196, 188, 215],
    'thanh-giong-sealed': [222, 214, 250],
    'lac-quan': [232, 128, 225],
    'ba-trieu': [270, 166, 215],
    'nghe': [325, 185, 255],
    'than-kim-quy': [355, 180, 250],
    'da-tuong': [222, 130, 200],
    'coc-tia': [215, 285, 270],
    'chan-tinh': [280, 165, 330],
    'ho-tinh': [165, 340, 260],
    'ly-thong': [210, 155, 230],
    'ho-vang-tinh': [175, 190, 300],
    'ngu-tinh': [185, 185, 340],
    'moc-tinh': [200, 180, 210],
    'tam-ma': [272, 200, 230],
  };
  const FILES = { tranhungdao: 'tran-hung-dao', tiendung: 'tien-dung', thanhgiong: 'thanh-giong',
    lacquan: 'lac-quan', batrieu: 'ba-trieu', nghe: 'nghe', kimquy: 'than-kim-quy',
    datuong: 'da-tuong', coctia: 'coc-tia',
    // Địch. Chú ý: trong game 'holy' là Hồ Tinh (cáo), 'hotinh' là Hổ Tinh (hổ).
    chantinh: 'chan-tinh', holy: 'ho-tinh', hotinh: 'ho-vang-tinh', lythong: 'ly-thong',
    ngutinh: 'ngu-tinh', moctinh: 'moc-tinh', tamma: 'tam-ma' };
  // Chằn Tinh trong trận dùng ảnh toàn thân: ngậm miệng lúc thường, há họng rực lửa lúc gồng.
  const BOSS = { dung: new Image(), gong: new Image() }, BOSS_CROP = [320, 312, 540];
  for (const k of Object.keys(BOSS)) CH1.nap(BOSS[k], `assets/chan-tinh_${k}_00.webp`);
  function boss(g, x, y, w, h) {
    if (typeof state === 'undefined' || state?.mode !== 'battle') return false;
    const u = state.battle?.units.find(q => q.side && q.id === 'chantinh');
    const img = u && BOSS[u.charging ? 'gong' : 'dung'];
    if (!img || !img.complete || !img.naturalWidth) return false;
    const [cx, cy, side] = BOSS_CROP, pulse = u.charging ? 1 + Math.sin(performance.now() / 90) * .015 : 1;
    const sq = Math.min(w, h), s = sq / side * pulse;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const back = g.createRadialGradient(x + w / 2, y + h * .45, 0, x + w / 2, y + h * .45, Math.max(w, h) * .75);
    back.addColorStop(0, u.charging ? '#8f2a12' : '#5a2a24'); back.addColorStop(1, '#1c0d10');
    g.fillStyle = back; g.fillRect(x, y, w, h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, x + w / 2 - cx * s, y + h / 2 - cy * s, img.naturalWidth * s, img.naturalHeight * s);
    g.restore();
    g.strokeStyle = '#1d1410'; g.lineWidth = Math.max(1.5, sq / 50); g.strokeRect(x, y, w, h);
    return true;
  }
  const images = {};
  for (const name of Object.keys(CROPS)) {
    images[name] = new Image();
    CH1.nap(images[name], `assets/${name}.webp`);
  }

  /**
   * Vẽ chân dung cắt mặt của tướng hoặc địch phủ kín khung (x, y, w, h).
   * Thánh Gióng còn phong ấn khi realm < config giong_free_realm (mặc định 3, Kim Đan). Trả false khi chưa có ảnh.
   */
  CH1.portrait = (ctx, id, realm, x, y, w, h) => {
    if (id === 'chantinh' && boss(ctx, x, y, w, h)) return true;
    let name = FILES[id];
    if (id === 'thanhgiong' && realm < (window.CONFIG?.giong_free_realm?.value ?? 3)) name = 'thanh-giong-sealed';
    const img = images[name];
    if (!img || !img.complete || !img.naturalWidth) return false;
    const [fx, fy, side] = CROPS[name];
    // Giữ tỉ lệ khung đích, cạnh ngắn bằng cạnh khung cắt, không ra ngoài ảnh.
    let sw = side * Math.max(1, w / h), sh = side * Math.max(1, h / w);
    const fit = Math.min(1, img.naturalWidth / sw, img.naturalHeight / sh);
    sw *= fit; sh *= fit;
    const sx = Math.min(Math.max(fx - sw / 2, 0), img.naturalWidth - sw);
    const sy = Math.min(Math.max(fy - sh / 2, 0), img.naturalHeight - sh);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.strokeStyle = '#1d1410';
    ctx.lineWidth = Math.max(1.5, Math.min(w, h) / 50);
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
    return true;
  };

  // Ảnh nền đã duyệt cho map.js. Khu chưa có ảnh thì trả false và map.js vẽ bằng code.
  const NEN = { chuong: 'bg-chuong-1', hoi1: 'bg-hoi-1', hoi2: 'bg-hoi-2' }, nen = {};
  for (const [ten, file] of Object.entries(NEN)) { nen[ten] = new Image(); CH1.nap(nen[ten], `assets/${file}.webp`); }
  /** Vẽ nền `ten` phủ kín khung (x, y, w, h), giữ tỉ lệ, nền khu cắt ít ở trên để giữ cảnh, nhiều ở dưới. Trả true khi đã vẽ. */
  CH1.nen = (g, ten, x, y, w, h) => {
    const img = nen[ten];
    if (!img || !img.complete || !img.naturalWidth) return false;
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), sw = w / k, sh = h / k;
    g.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * (ten === 'chuong' ? .5 : .22), sw, sh, x, y, w, h);
    return true;
  };
})();
