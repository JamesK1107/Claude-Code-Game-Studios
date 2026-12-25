// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Sân đấu: chỗ đứng, tư thế, nhịp ra đòn. Chỉ là trình diễn: luật tính xong ngay lúc ra chiêu, file này chỉ
// giữ lại máu, trạng thái và số sát thương tới đúng lúc đòn chạm. Không gọi rng(). Nạp sau summon.js, trước anim.js.
'use strict';
window.CH1 = window.CH1 || {};
(() => {
  const DA = .2, CHAM = .45, NHANH = .5, FLASH = .3; // hết lấy đà và lúc đòn chạm (phần của cả đòn); tự đánh nhanh gấp đôi; giây chớp khi trúng
  const CAO_TRUM = 340, DAY = 530; // chiều cao Chằn Tinh; mép dưới sân
  const VOC = { holy: .78, hotinh: 1.12, moctinh: 1.2 }, RONG = { holy: 1.12, hotinh: 1.5, ngutinh: 1.25, moctinh: .86, chantinh: .75 }; // vóc so với một người đứng; không ghi là bằng người. RONG: bề ngang so với chiều cao
  const NGANG = { ...RONG, nghe: 1, kimquy: 1.1, coctia: 1 }, be = u => u.h * (NGANG[u.id] || .76); // bề ngang thân, để lúc đánh gần không đè lên nhau
  const XA = 338, XA_DONG = 314, GAN = 504, GAN_DONG = 512, GIUA = 440; // _DONG: đội đông, hai lượt người cách xa hơn để bảng tên không che chân; bàn chân: người xa, người gần, người đứng một mình trong cột
  const tyLe = foot => .86 + .14 * (foot - 290) / 210; // đứng xa thì nhỏ hơn

  const dat = (u, x, foot, cao) => { if (u.id !== 'chantinh') cao = Math.min(cao, foot - 124); /* chừa chỗ cho tên và nhãn hàng dưới thanh thứ tự */ u.x = x; u.foot = foot; u.h = cao; u.y = foot - cao / 2; };
  /** Chiều cao một người đứng gần: sân càng vắng người càng to. dai: số người trong cột đông nhất phe ta. */
  function coNguoi(units, dai) {
    const n = Math.max(...[0, 1].map(s => units.filter(u => u.side === s).length)), trum = units.some(u => u.id === 'chantinh');
    return Math.min(dai > 1 ? 235 : 240, n > 5 ? 166 : n > 3 ? 178 : 240, trum ? 190 : 240);
  }
  /** Mỗi cột hai người. Đủ chỗ thì hàng sau bắt đầu ở cột mới; đông quá thì nối liền, vì so le nên hàng trước vẫn luôn gần địch hơn. */
  const chiaCot = (units, side) => {
    const hang = [0, 1].map(row => units.filter(u => u.side === side && u.row === row)), doi = l => l.map((_, i) => i % 2 ? null : l.slice(i, i + 2)).filter(Boolean);
    const rieng = hang.flatMap(doi);
    return rieng.length <= 3 - side ? rieng : doi(hang.flat());
  };
  /** Chỗ đứng: hàng trước gần giữa sân; mỗi cột tối đa hai người. u.x, u.y là tâm thân người. */
  function choDung(units) {
    const cao = coNguoi(units, Math.max(1, ...chiaCot(units, 0).map(c => c.length))), to = cao > 200;
    for (const side of [0, 1]) {
      const cot = chiaCot(units, side), gap = side ? (cot[0]?.length > 1 ? 365 : 270) : cot.length > 2 ? 170 : to ? 235 : 205; // địch bốn chân rộng ngang nên đứng thưa hơn
      cot.forEach((list, c) => list.forEach((u, i) => {
        const foot = (i ? to ? GAN : GAN_DONG : list.length > 1 || cot.length > 2 ? to ? XA : XA_DONG : GIUA) - (c % 2) * 8;
        const x = (to ? 480 : side ? 520 : 535) - c * gap - (side ? (i % 2) * (to ? 190 : 145) : (i % 2) * (to ? 90 : gap / 2)); // so le nửa cột: tên, máu người gần rơi vào khoảng trống giữa hai người xa
        dat(u, side ? Math.min(1150, 1280 - x) : x, foot, cao * (VOC[u.id] || 1) * tyLe(foot));
      }));
      const trum = units.find(u => u.side === side && u.id === 'chantinh');
      if (trum) { // trùm chiếm giữa sân, hai yêu đứng hai bên
        dat(trum, 930, 470, CAO_TRUM);
        units.filter(u => u.side === side && u !== trum).forEach((u, i) => { const foot = u.row ? 484 : 508; dat(u, u.row ? 1165 - i * 6 : 728, foot, cao * (VOC[u.id] || 1) * tyLe(foot)); });
      }
    }
  }

  // ---- Nhịp một đòn ------------------------------------------------------------------------------
  const chup = b => b.units.map(u => ({ u, hp: u.hp, shield: u.shield, rage: u.rage, charging: !!u.charging, status: statusOf(u, b) }));
  /** Đòn đã chạm: hiện máu, trạng thái, số sát thương. */
  function cham(b) {
    const a = b?.act; if (!a || a.daCham) return;
    a.daCham = true;
    for (const u of b.units) u.view = null;
    a.trung.forEach(u => { u.flash = FLASH; });
    b.pops.push(...a.pops); b.shake = Math.max(b.shake, a.shake);
  }
  function dien(u, chieu, run, target) {
    const b = state.battle; cham(b);
    const truoc = chup(b), cat = b.cut, cu = b.pops, shake = b.shake; b.pops = []; b.shake = 0;
    for (const q of b.units) q.flash = 0;
    const r = run();
    const k = chieu >= 0 ? skillsOf(u)[chieu] : null, dur = tune.turn_delay * (k?.ult ? 1.06 : 1) * (state.auto ? NHANH : 1);
    const trung = b.units.filter(q => q.flash > 0);
    const giup = truoc.filter(v => v.u.hp > v.hp || v.u.shield > v.shield).map(v => v.u).filter(q => !trung.includes(q));
    const dich = target && trung.includes(target) ? target : trung[0]; // quét thêm người khác thì vẫn lao vào mục tiêu chính
    const gan = !!dich && dich.side !== u.side && (k ? k.t === 'melee' : trung.length === 1 && u.id !== 'chantinh');
    b.act = { u, chieu, k, trung, dich, muc: trung.length ? trung : giup, gan, t: 0, dur, daCham: false, pops: b.pops, shake: b.shake };
    b.pops = cu; b.shake = shake;
    if (b.cut && b.cut !== cat) b.cut.tre = dur * CHAM;
    truoc.forEach(({ u: q, ...v }) => { q.view = v; q.flash = 0; });
    b.timer = dur;
    return r;
  }
  const baseSkill = useSkill;
  useSkill = function (u, i, target) { return dien(u, i, () => baseSkill(u, i, target), target); };
  const baseFoe = foeTurn;
  foeTurn = function (u) { return dien(u, -1, () => baseFoe(u)); };
  const baseEnd = endBattle;
  endBattle = function (win) { cham(state.battle); state.battle.act = null; return baseEnd(win); };

  // Chữ "CẮT GỒNG" của gear.js cũng chờ đòn chạm; b.cut thật giữ nguyên, chỉ đổi lúc vẽ.
  const baseBattle = MODES.battle;
  MODES.battle = function () {
    const b = state.battle, c = b.cut, tre = c?.tre || 0;
    if (tre) b.cut = state.t - c.at < tre ? null : { ...c, at: c.at + tre };
    try { baseBattle(); } finally { if (tre) b.cut = c; }
  };

  // ---- Tư thế --------------------------------------------------------------------------------------
  const em = p => p * p * (3 - 2 * p);
  /** Tư thế và chỗ đứng lúc này của một người; anim.js đọc để vẽ. st: dung, danh, trung-don, guc, gong. */
  function tuThe(u) {
    const tt = tinhTuThe(u), goc = { x: u.x, y: u.foot, h: u.h, p: 0, da: 0 };
    for (const k in goc) if (!Number.isFinite(tt[k])) tt[k] = goc[k]; // số hỏng thì đứng tại chỗ, không để nhân vật biến mất
    return tt;
  }
  function tinhTuThe(u) {
    const b = state.battle, a = b.act, v = u.view || u, dir = u.side ? -1 : 1;
    const tt = { st: 'dung', p: 0, x: u.x, y: u.foot, h: u.h, dir, chieu: null, k: null, muc: [], cham: CHAM, da: 0, hetDa: DA };
    if (v.hp <= 0) { u.nga ??= state.t; return { ...tt, st: 'guc', p: Math.min(1, (state.t - u.nga) / .55) }; }
    u.nga = null;
    if (a && a.u === u) {
      // Mốc p khớp với chỗ chọn ảnh trong anim.js: đổi bên này thì báo bên kia.
      const p = Math.min(1, a.t / a.dur), m = a.dich, doan = (tu, den) => Math.max(0, Math.min(1, (p - tu) / (den - tu)));
      if (a.gan && m) { // lấy đà tại chỗ, lao nhanh dần, đứng khựng lúc chạm, rồi về
        const toi = p < .43 ? doan(DA, .43) ** 3 : 1 - em(doan(.57, 1)), lui = 12 * em(doan(0, .12)) * (1 - doan(DA, .26));
        tt.x += (m.x - dir * (be(m) * (u.side ? .4 : .32) + be(u) * .42) - u.x) * toi - dir * lui; tt.y += (m.foot + 3 - u.foot) * toi;
        if (p > CHAM && p < .55) tt.x += Math.sin((p - CHAM) * 190) * 2.5;
      } else tt.x += dir * (p < DA ? -8 * em(p / DA) : p < .3 ? -8 + 18 * em(doan(DA, .3)) : 10 * (1 - em(doan(.6, 1)))); // đánh xa, hỗ trợ: gần như đứng yên
      return { ...tt, st: 'danh', p, gan: a.gan, da: Math.min(1, p / DA), chieu: a.chieu, k: a.k, muc: a.muc };
    }
    if (u.flash > 0) { const p = 1 - u.flash / FLASH; return { ...tt, st: 'trung-don', p, x: tt.x - dir * 16 * (1 - p) + Math.sin(p * 30) * 4 * (1 - p) }; }
    return v.charging ? { ...tt, st: 'gong', x: tt.x + Math.sin(state.t * 40) * 2 } : tt;
  }

  // ---- Vẽ ------------------------------------------------------------------------------------------
  /** Nền sân: ảnh khu nếu đã duyệt, không thì đồi và mặt đất vẽ bằng code theo màu khu. */
  const MAU = { 1: ['#cfe0dc', '#9fb8a6', '#c9b184'], 2: ['#d6e2d2', '#93b08c', '#c4ad7a'], 3: ['#ecd9b4', '#b99a6c', '#cbb083'], 4: ['#e6cfae', '#a98a62', '#bd9f70'], 5: ['#b9a7a4', '#6f5d62', '#8d7a70'] };
  function nen() {
    ctx.save(); ctx.beginPath(); ctx.rect(20, 64, 1240, DAY - 64); ctx.clip();
    if (!CH1.nen?.(ctx, 'hoi' + state.hoi, 20, 64, 1240, DAY - 64)) {
      const [troi, doi, dat2] = MAU[state.hoi] || MAU[1], g = ctx.createLinearGradient(0, 64, 0, 260);
      g.addColorStop(0, troi); g.addColorStop(1, '#f3e6c4'); ctx.fillStyle = g; ctx.fillRect(20, 64, 1240, 220);
      ctx.fillStyle = doi; ctx.beginPath(); ctx.moveTo(20, 262);
      for (let x = 20; x <= 1260; x += 20) ctx.lineTo(x, 206 + Math.sin(x / 130) * 22 + Math.sin(x / 47) * 8);
      ctx.lineTo(1260, 262); ctx.fill();
      const d = ctx.createLinearGradient(0, 236, 0, DAY); d.addColorStop(0, doi); d.addColorStop(.18, dat2); d.addColorStop(1, dat2);
      ctx.fillStyle = d; ctx.fillRect(20, 236, 1240, DAY - 236);
      ctx.fillStyle = 'rgba(60,40,20,.14)';
      for (let i = 0; i < 70; i++) { const y = 262 + (i * 71) % 262, k = (y - 220) / 300; ctx.beginPath(); ctx.ellipse(30 + (i * 173) % 1220, y, 16 * k, 3 * k, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }
  /** Tướng chưa có hình toàn thân: tranh chân dung cắt gọn, dựng trên mặt đất. */
  function tranh(u, tt, chop = 0) {
    const h = tt.h * .9, w = Math.min(h * .74, 200), guc = tt.st === 'guc';
    ctx.save(); ctx.translate(tt.x, tt.y);
    if (guc && u.id === 'thanhgiong' && state.realm < tune.giong_free_realm) ctx.globalAlpha *= 1 - .65 * em(tt.p); // cậu bé còn phong ấn: không ngã, chỉ mờ dần
    else if (guc) { ctx.translate(tt.dir * h * .4 * em(tt.p), -w * .42 * em(tt.p)); ctx.rotate(-tt.dir * 1.35 * em(tt.p)); ctx.globalAlpha *= .75; } else if (tt.st === 'danh') ctx.rotate(tt.dir * .16 * Math.sin(Math.min(1, tt.p / .6) * Math.PI)); else if (tt.st === 'trung-don') ctx.rotate(-tt.dir * .12 * (1 - tt.p));
    const s = tt.st === 'dung' ? 1 + Math.sin(state.t * 2.4 + u.x) * .01 : 1; ctx.scale(1, s);
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, [w * .3, w * .3, 6, 6]); ctx.clip();
    if (!CH1.portrait?.(ctx, u.id, state.realm, -w / 2, -h, w, h)) { ctx.fillStyle = C.paper2; ctx.fillRect(-w / 2, -h, w, h); drawFigure(ctx, u.id, 0, -h * .5, h / 120, state.realm); }
    if (chop > 0) { ctx.globalAlpha *= chop; ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h, w, h); }
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, [w * .3, w * .3, 6, 6]); ctx.stroke();
    ctx.restore();
  }
  // Chớp trúng đòn: phủ bóng trắng của chính ảnh đó. Không dùng ctx.filter vì tốn máy và có thể vẽ hụt.
  const bongTrang = new WeakMap();
  function trang(img) {
    let c = bongTrang.get(img);
    if (!c) {
      c = document.createElement('canvas'); c.width = Math.ceil(img.naturalWidth / 2); c.height = Math.ceil(img.naturalHeight / 2);
      const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      bongTrang.set(img, c);
    }
    return c;
  }
  /** Vẽ hình của u; trả false nếu chưa có hình toàn thân. */
  const hinhThan = (u, tt) => {
    if (CH1.anim?.body?.(ctx, u, tt)) return true;
    const POSE = { dung: 'dung', gong: 'dung', danh: 'danh', 'trung-don': 'trung-don', guc: 'guc' };
    return !!(u.side === 0 && CH1.anim?.has(u.id, state.realm) && CH1.anim.pose(ctx, u.id, POSE[tt.st], tt.x, tt.y, tt.h));
  };
  function than(u, tt, sang, mo, luot) {
    ctx.save();
    if (mo) ctx.globalAlpha = .4;
    const r = u.h * (u.id === 'chantinh' ? .42 : .36), bong = tt.st === 'guc' ? .5 : 1;
    ctx.fillStyle = `rgba(30,18,10,${.34 * bong})`; ctx.beginPath(); ctx.ellipse(tt.x, tt.y, r, r * .24, 0, 0, Math.PI * 2); ctx.fill();
    if (sang || luot) { // viền vàng: có thể chọn; viền đỏ: đang tới lượt
      ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(tt.x, tt.y, r + 4, r * .24 + 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = sang ? '#ffd23f' : C.red; ctx.lineWidth = 5; ctx.stroke();
    }
    if (sang && u.side === 1 || sang && tt.st === 'guc') { ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 22; }
    const chop = .45 * Math.max(0, Math.min(1, u.flash / FLASH)) ** 2.5; // sáng nhất lúc chạm rồi tắt nhanh, để thấy tư thế trúng đòn
    if (!hinhThan(u, tt)) tranh(u, tt, chop);
    else if (chop > .01) { // vẽ lại đúng tư thế đó bằng bóng trắng
      ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.globalAlpha *= chop;
      const goc = ctx.drawImage;
      ctx.drawImage = (img, ...o) => goc.call(ctx, trang(img), ...o);
      try { hinhThan(u, tt); } finally { ctx.drawImage = goc; }
    }
    ctx.restore();
  }
  const vien = (str, x, y, size, col, max, bold = false) => {
    ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#fbf3dc'; ctx.strokeText(str, x, y, max); ctx.fillStyle = col; ctx.fillText(str, x, y, max);
  };
  // Buff, giảm công mà cả phe cùng có thì chỉ ghi một lần ở góc trên sân, không lặp trên đầu từng người.
  const ttCua = (u, b) => u.view?.status || statusOf(u, b), khoa = str => str.startsWith('Công') ? str.split(',')[0] : '', luot = str => +(/, (\d+) lượt/.exec(str)?.[1] || 0);
  function chung(b, side) {
    const con = b.units.filter(u => u.side === side && (u.view || u).hp > 0); if (con.length < 2) return [];
    return ttCua(con[0], b).filter(([str]) => khoa(str) && con.every(u => ttCua(u, b).some(q => khoa(q[0]) === khoa(str))))
      .map(([str, col]) => ({ k: khoa(str), col, n: Math.max(...con.flatMap(u => ttCua(u, b).filter(q => khoa(q[0]) === khoa(str)).map(q => luot(q[0])))) }));
  }
  const ttRieng = (u, b) => { const c = chung(b, u.side).map(q => q.k); return ttCua(u, b).filter(q => !c.includes(khoa(q[0]))); };
  /** Góc trên sân: nhãn chung của mỗi phe, rồi chữ báo vừa xảy ra cho cả phe. Phe ta bên trái, địch bên phải. */
  function gocChung(b) {
    for (const side of [0, 1]) {
      const ten = side ? 'Mọi địch: ' : 'Cả đội: ', c = chung(b, side), moi = b.pops.filter(p => p.u?.all && p.u.side === side);
      const o = [...c.map(q => ({ str: ten + q.k + (q.n ? `, ${q.n} lượt` : ''), col: q.col, sang: moi.some(p => p.str === ten + q.k) })),
        ...[...new Set(moi.map(p => p.str))].filter(str => !c.some(q => str === ten + q.k)).map(str => ({ str, col: C.ink, sang: true }))];
      let x = side ? 1254 : 26;
      for (const q of o) {
        ctx.font = `bold 15px ${FONT}`; const w = ctx.measureText(q.str).width + 14; if (side) x -= w;
        ctx.fillStyle = q.sang ? '#ffe08a' : 'rgba(251,243,220,.92)'; ctx.fillRect(x, 66, w, 20);
        ctx.fillStyle = q.col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.str, x + w / 2, 76);
        x += side ? -6 : w + 6;
      }
    }
  }
  // Đỉnh đầu nhìn thấy được: Gióng còn phong ấn là cậu bé, thấp hơn khung người lớn.
  const caoThay = u => u.h * (u.id === 'thanhgiong' && state.realm < tune.giong_free_realm && CH1.anim?.co?.(u.id, state.realm) ? .67 : 1);
  /** Tên, máu, nộ trên đầu; trạng thái trên tên. Đứng yên theo chỗ của người đó, không chạy theo đòn. */
  function bang(u, b, mo) {
    const v = u.view || u, w = u.id === 'chantinh' ? 220 : 112, no = !u.side && state.realm >= 3, x = u.x - w / 2, y = u.foot - caoThay(u) - (no ? 24 : 17);
    ctx.save(); ctx.globalAlpha = v.hp <= 0 ? .45 : mo ? .55 : 1;
    vien(u.name, u.x, y - 10, 15, C.ink, w + 24, true);
    box(x, y, w, 15, '#4a3426', C.ink, 2);
    ctx.fillStyle = u.side ? C.red : C.green; ctx.fillRect(x + 1, y + 1, (w - 2) * Math.max(0, v.hp) / u.maxhp, 13);
    text(`${v.hp}/${u.maxhp}`, u.x, y + 8, 13, C.white);
    if (no) { box(x, y + 15, w, 7, '#4a3426', C.ink, 1.5); ctx.fillStyle = v.rage >= 100 ? '#ffd23f' : C.gold; ctx.fillRect(x + 1, y + 16, (w - 2) * v.rage / 100, 5); }
    if (v.hp > 0) {
      const all = ttRieng(u, b), shown = all.length > 2 ? [...all.slice(0, 1), [`${all[1][0]} · +${all.length - 2}`, all[1][1]]] : all;
      shown.forEach(([str, col], i) => {
        ctx.font = `14px ${FONT}`; const cw = Math.min(142, ctx.measureText(str).width + 10), cy = y - 27 - i * 17;
        ctx.fillStyle = 'rgba(251,243,220,.92)'; ctx.fillRect(u.x - cw / 2, cy - 8, cw, 16);
        ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, u.x, cy, cw - 8);
      });
    }
    ctx.restore();
  }
  /** Khung bấm chọn; tâm trùng u.x, u.y. */
  const khung = u => { const w = u.h * (RONG[u.id] || .74); return { x: u.x - w / 2, y: u.y - u.h / 2, w, h: u.h }; };
  /** Ô bấm của u: khung thu lại quanh tâm cho tới khi không trùm tâm mục tiêu khác, để bấm vào ai là trúng người đó. */
  function oBam(u, list) {
    let { w, h } = khung(u);
    for (const q of list) {
      const dx = Math.abs(q.x - u.x), dy = Math.abs(q.y - u.y);
      if (q === u || dx >= w / 2 || dy >= h / 2) continue;
      if (dx / w > dy / h) w = 2 * dx - 8; else h = 2 * dy - 8;
    }
    return { x: u.x - w / 2, y: u.y - h / 2, w, h };
  }
  const CHO_ANH = 4, cho = new WeakMap(); // giây chờ ảnh tối đa; trận -> lúc bắt đầu chờ, hoặc -1 khi đã vào trận
  /** Đang chờ ảnh toàn thân của những người trong trận? Quá giờ hoặc ảnh hỏng thì vẫn vào. */
  function choAnh(b) {
    if (cho.get(b) === -1) return false;
    if (!cho.has(b)) cho.set(b, state.t);
    const anh = b.units.flatMap(u => CH1.anim?.anhCua?.(u.id, state.realm) || []);
    if (anh.some(i => i.naturalWidth === 0) && state.t - cho.get(b) < CHO_ANH) return true;
    anh.forEach(i => { if (i.naturalWidth) i.decode?.().catch(() => {}); }); // giải nén sẵn, để tư thế đầu tiên không bị khựng
    cho.set(b, -1); return false;
  }
  /** Mép trên của bảng tên và trạng thái: chữ nổi đứng trên mép này. */
  const dinh = (u, b) => u.foot - caoThay(u) - (!u.side && state.realm >= 3 ? 24 : 17) - 20 - ((u.view || u).hp > 0 ? Math.min(2, ttRieng(u, b).length) * 17 : 0);
  CH1.tran = {
    dinh, choAnh,
    choDung, tuThe, nen, khung, oBam, cham,
    /** Số giây tới lúc đòn đang diễn chạm người trúng; 0 nếu đã chạm. */
    tre: () => { const a = state.battle?.act; return a && !a.daCham ? Math.max(0, a.dur * CHAM - a.t) : 0; },
    /** Nhãn hàng của địch, chỉ khi chiêu đang xem cần biết hàng; đứng ngay trên tên người xa nhất của hàng. */
    nhanHang(b) {
      const con = b.units.filter(q => q.side && q.hp > 0), truoc = con.some(q => !q.row);
      for (const row of [0, 1]) {
        const u = con.filter(q => q.row === row).sort((p, q) => p.foot - p.h - q.foot + q.h)[0]; if (!u) continue;
        const y = Math.max(76, u.foot - u.h - 47 - Math.min(2, ttRieng(u, b).length) * 17), sau = row && truoc;
        box(u.x - 46, y - 10, 92, 20, sau ? C.indigo : C.red, C.ink, 1.5); text(sau ? 'Hàng sau' : 'Hàng trước', u.x, y, 14, C.white);
      }
    },
    /** Gọi mỗi khung hình. */
    buoc(b, dt) { const a = b.act; if (!a) return; a.t += dt; if (a.t >= a.dur * CHAM) cham(b); if (a.t >= a.dur) b.act = null; },
    /** Vẽ mọi người, xa trước gần sau, người ra đòn trên cùng, rồi tới bảng máu. lit: người được chiếu sáng; null là không chiếu ai. */
    ve(b, lit) {
      if (cho.has(b) && cho.get(b) !== -1) { box(520, 270, 240, 46, C.white, C.ink, 3); text('Đang vào trận', 640, 294, 20, C.ink); return; }
      const lop = ({ u, tt }) => tt.st === 'guc' ? 0 : tt.st === 'danh' ? 2 : tt.st === 'trung-don' && !u.side ? 3 : 1; // người ra đòn không bị ai che, trừ tướng đang trúng đòn: phải thấy được tư thế
      const list = b.units.map(u => ({ u, tt: tuThe(u) })).sort((p, q) => lop(p) - lop(q) || p.tt.y - q.tt.y);
      const mo = u => !!lit && !lit.includes(u) && lit[0]?.side === u.side;
      list.forEach(({ u, tt }) => than(u, tt, !!lit?.includes(u), mo(u), u === b.actor && tt.st !== 'guc'));
      CH1.anim?.dan?.(ctx); // đạn đang bay: trên mọi người, dưới bảng máu
      [...b.units].sort((p, q) => p.foot - q.foot).forEach(u => bang(u, b, mo(u)));
      gocChung(b);
    },
  };
})();
