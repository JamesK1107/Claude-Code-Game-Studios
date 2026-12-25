// PROTOTYPE - NOT FOR PRODUCTION
// Hiệu ứng chiêu. Bảng đầy đủ: design/art/dai-viet-hieu-ung-chieu.md. Đợt mẫu: chém, khiên, hồi máu, Vạn Kiếp.
// Nạp SAU anim.js. Chỉ vẽ: không đổi luật, số, nhịp trận, không gọi rng(). Thiếu ảnh thì vẽ nét đơn giản bằng code.
window.CH1 = window.CH1 || {};
(() => {
  'use strict';
  if (typeof MODES === 'undefined' || typeof useSkill !== 'function') return;
  const src = window.CH1_FX_SRC || (name => `assets/fx/${name}.webp`);
  const FLOOR = 530; // hiệu ứng không vẽ xuống dưới mép này, chừa dải thông báo và bảng chiêu
  const MAX = .7; // giây; hiệu ứng không được che thẻ lâu hơn
  const KINDS = { chem: { img: 'fx-chem', dur: .4 }, khien: { img: 'fx-khien', dur: .7 }, hoimau: { img: 'fx-hoi-mau', dur: .7 },
    vankiep: { img: 'fx-tuyet-van-kiep', dur: .7 },
    // Thêm cho: true cho ảnh chờ duyệt. Game thật bỏ qua loại này, chỉ trang thử (CH1_FX_THU) mới chạy.
    dam: { img: 'fx-dam', dur: .4 }, ban: { img: 'fx-ban', dur: .4 },
    va: { img: 'fx-va', dur: .5 }, lua: { img: 'fx-lua', dur: .6 },
    voitrang: { img: 'fx-voi-trang', dur: .7, som: .32 },
    voixam: { img: 'fx-voi-xam', dur: .7, som: .32 } }; // som: chạy trước lúc chạm chừng ấy giây
  for (const k of Object.keys(KINDS)) if (KINDS[k].cho && !window.CH1_FX_THU) delete KINDS[k];
  // id -> chiêu -> [loại, màu nhuộm]. Đòn đánh hiện trên người trúng, khiên và hồi máu hiện trên người nhận.
  const HERO = {
    lacquan: { 0: ['chem', '#7fb2ff'], 1: ['ban', '#ffd86b'] },
    tranhungdao: { 0: ['chem', '#ff6a4d'], 2: ['dam', '#d9a05a', 'len'], 3: ['vankiep'] },
    batrieu: { 0: ['dam', '#ffc83d'], 1: ['voitrang', '', 'va'] },
    kimquy: { 0: ['va', '#ffd34d'], 2: ['ban', '#ffd34d'] },
    datuong: { 0: ['va', '#d0a070'], 2: ['voixam', '#d0a070'], 3: ['voixam', '#d0a070'] },
    nghe: { 0: ['chem', '#e0a860'], 2: ['lua', '#ff9a3c'] },
    tiendung: { 0: ['ban', '#ff9ec4'], 1: ['hoimau', '#ff9ec4'], 2: ['hoimau', '#ff9ec4'], 3: ['hoimau', '#ffd36b'] },
    coctia: { 0: ['ban', '#a5e05a'], 2: ['hoimau', '#8fe0c0'] },
    thanhgiong: { 0: ['va', '#ff8a5a'], 1: ['hoimau', '#ffd36b'], 2: ['chem', '#a5d85a'] },
  };
  const SHIELD = { nghe: '#e0a860', kimquy: '#ffd34d', datuong: '#d0a070' };
  const FOE = { hotinh: ['chem', '#ff8a3c'], tamma: ['chem', '#b46cff'], moctinh: ['hoimau', '#9be36a'], lythong: ['dam', '#b46cff'], chantinh: ['va', '#c8d060'] };

  const images = {}, tinted = {};
  for (const k of Object.values(KINDS)) { images[k.img] = new Image(); (CH1.nap || ((i, u) => { i.src = u; }))(images[k.img], src(k.img)); }
  const now = () => performance.now() / 1000;
  /** Ảnh đã nhuộm màu; giữ nguyên độ trong suốt. Trả null khi chưa có ảnh. */
  function art(kind, color) {
    const name = KINDS[kind].img, img = images[name];
    if (!img.complete || !img.naturalWidth) return null;
    if (!color) return img;
    const key = name + color;
    if (!tinted[key]) {
      const c = tinted[key] = document.createElement('canvas'), g = c.getContext('2d');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      g.drawImage(img, 0, 0);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
    }
    return tinted[key];
  }

  let list = [];
  let tre = 0; // giây tới lúc đòn chạm (san.js)
  const add = (kind, u, color, side, huong) => list.push({ kind, color, u, side, huong, at: now() + tre });

  const VOI = ['voitrang', 'voixam']; // Bà Triệu, Dã Tượng
  const DRAW = {
    chem(g, e, p, img) { // quét dọc theo lưỡi chém rồi mờ
      const s = e.size * 1.25, cut = Math.min(1, p / .45);
      g.globalAlpha = p > .6 ? (1 - p) / .4 : 1;
      if (e.side) g.scale(-1, 1); // địch đánh từ phải sang
      g.rotate(-.45 + .75 * cut); // xoay theo đường gươm: từ trên cao bổ xuống trước mặt
      g.beginPath(); g.rect(-s, -s, s * 2, s * (.5 + 1.5 * cut)); g.clip();
      if (img) g.drawImage(img, -s / 2, -s / 2, s, s);
      else { g.lineWidth = 9; g.strokeStyle = e.color; g.beginPath(); g.arc(-s * .3, s * .3, s * .6, -1.45, -.1); g.stroke(); }
    },
    khien(g, e, p, img) {
      const s = e.size * (.75 + .3 * Math.min(1, p / .2));
      g.globalAlpha = Math.min(1, p / .1) * (p > .6 ? (1 - p) / .4 : 1) * .9;
      if (img) { g.rotate(p * .35); g.drawImage(img, -s / 2, -s / 2, s, s); }
      else { g.lineWidth = 6; g.strokeStyle = e.color; g.beginPath(); g.arc(0, 0, s / 2, 0, Math.PI * 2); g.stroke(); }
    },
    hoimau(g, e, p, img) { // mọc từ dưới lên
      const s = e.size * 1.05, up = Math.min(1, p / .45);
      g.globalAlpha = p > .6 ? (1 - p) / .4 : 1;
      g.translate(0, -s * .1 * p);
      g.beginPath(); g.rect(-s, s / 2 - s * up, s * 2, s * up); g.clip();
      if (img) g.drawImage(img, -s / 2, -s / 2, s, s);
      else { g.fillStyle = e.color; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(Math.sin(i * 2.3) * s * .35, s * .45 - i * s * .13, 5, 0, Math.PI * 2); g.fill(); } }
    },
    dam(g, e, p, img) { // lao tới rồi mờ; huong 'len': cọc trồi từ dưới lên
      const s = e.size * 1.5, go = 1 - (1 - Math.min(1, p / .4)) ** 3;
      g.globalAlpha = p > .6 ? (1 - p) / .4 : 1;
      if (e.huong === 'len') g.rotate(-Math.PI / 2); else if (e.side) g.scale(-1, 1);
      g.translate(-s * .55 * (1 - go), 0);
      if (img) g.drawImage(img, -s * .6, -s / 2, s, s);
      else { g.lineWidth = 8; g.strokeStyle = e.color; g.beginPath(); g.moveTo(-s * .5, 0); g.lineTo(s * .3, 0); g.stroke(); }
    },
    ban(g, e, p, img) {
      const s = e.size * 1.35 * (.7 + .3 * Math.min(1, p / .2));
      g.globalAlpha = p > .5 ? (1 - p) / .5 : 1;
      if (e.side) g.scale(-1, 1);
      if (img) g.drawImage(img, -s / 2, -s / 2, s, s);
      else { g.fillStyle = e.color; g.beginPath(); g.arc(0, 0, s * .14, 0, Math.PI * 2); g.fill(); }
    },
    va(g, e, p, img) { // nở nhanh ra ngoài
      const s = e.size * (.5 + .55 * (1 - (1 - p) ** 3)); // nhỏ và trong để còn thấy tư thế trúng đòn
      g.globalAlpha = .75 * (p > .4 ? (1 - p) / .6 : 1);
      if (img) g.drawImage(img, -s / 2, -s / 2, s, s);
      else { g.lineWidth = 10 * (1 - p) + 1; g.strokeStyle = e.color; g.beginPath(); g.arc(0, 0, s * .4, 0, Math.PI * 2); g.stroke(); }
    },
    lua(g, e, p, img) { // bùng từ chân lên, hơi lay
      const s = e.size * 1.25, up = 1 - (1 - Math.min(1, p / .35)) ** 2;
      g.globalAlpha = p > .6 ? (1 - p) / .4 : 1;
      g.translate(0, s * .42); g.transform(1, 0, Math.sin(p * 18) * .06, up, 0, 0);
      if (img) g.drawImage(img, -s / 2, -s * .95, s, s);
      else { g.fillStyle = e.color; g.beginPath(); g.moveTo(-s * .3, 0); g.quadraticCurveTo(-s * .2, -s * .5, 0, -s * .9); g.quadraticCurveTo(s * .2, -s * .5, s * .3, 0); g.fill(); }
    },
    voitrang(g, e, p, img) { // voi lao từ phía ta, tới địch đúng lúc đòn chạm rồi chạy qua
      if (!img) return;
      const h = Math.min(e.u.foot - 72, 300), w = h * img.naturalWidth / img.naturalHeight, moc = KINDS[e.kind].som / KINDS[e.kind].dur;
      const x = p < moc ? -w * .32 - 620 * (1 - p / moc) : -w * .32 + 560 * (p - moc) / (1 - moc);
      g.globalAlpha = Math.min(1, p / .12) * (p > .8 ? (1 - p) / .2 : 1);
      g.translate(x, e.u.foot - e.u.y - Math.abs(Math.sin(p * 14)) * 9); g.rotate(Math.sin(p * 14) * .025);
      g.drawImage(img, -w / 2, -h * .97, w, h);
    },
    voixam(...a) { DRAW.voitrang(...a); },
    vankiep(g, e, p, img) { // đoàn thuyền lướt từ giữa sân qua hàng địch
      const w = 780, h = w * 2 / 3, x = -330 + 480 * (1 - (1 - p) ** 2);
      g.globalAlpha = Math.min(1, p / .12) * (p > .7 ? (1 - p) / .3 : 1);
      g.translate(x, Math.sin(p * 9) * 8);
      if (img) g.drawImage(img, -w / 2, -h / 2, w, h);
      else { g.strokeStyle = '#ffb02e'; g.lineWidth = 4; for (let i = 0; i < 18; i++) { const y = -190 + i * 22, a = (i * 83) % 300 - 150; g.beginPath(); g.moveTo(a - 60, y - 14); g.lineTo(a, y); g.stroke(); } }
    },
  };

  function drawAll() {
    const t = now();
    list = list.filter(e => t - e.at < Math.min(MAX, KINDS[e.kind].dur));
    if (!list.length) return;
    const b = state.battle;
    for (const e of list) {
      if (e.at > t) continue;
      if (e.u) { const [x, y, w] = [e.u.x, e.u.y, e.u.h]; e.x = x; e.y = y; e.size = Math.min(230, Math.max(112, w * .95)); }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, FLOOR); ctx.clip(); ctx.translate(e.x, e.y); ctx.imageSmoothingQuality = 'high';
      DRAW[e.kind](ctx, e, (t - e.at) / Math.min(MAX, KINDS[e.kind].dur), art(e.kind, e.color));
      ctx.restore();
    }
    // Vẽ lại số sát thương để hiệu ứng không che (cùng cách vẽ với MODES.battle trong index.html).
    ctx.save();
    if (b.shake > 0) ctx.translate(Math.sin(state.t * 70) * b.shake * 18, Math.cos(state.t * 55) * b.shake * 10);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = C.ink;
    for (const p of b.pops) if (p.t >= 0) { ctx.font = `bold ${p.size}px ${FONT}`; ctx.strokeText(p.str, p.x, p.y - p.t * 40); ctx.fillStyle = p.color; ctx.fillText(p.str, p.x, p.y - p.t * 40); }
    ctx.restore();
  }

  // ---- Gắn vào trận: ghi lại ai trúng đòn, ai được hồi, ai có khiên trong một lượt ra chiêu ----------
  let act = null;
  const fxDamage = damage, fxHeal = heal;
  damage = function (from, to, p) { const r = fxDamage(from, to, p); act?.hit.add(to); return r; };
  heal = function (to, v) { const r = fxHeal(to, v); act?.healed.add(to); return r; };
  function watch(u, run, spec, shieldColor) {
    const units = state.battle.units, before = new Map(units.map(a => [a, { shield: a.shield, hp: a.hp }]));
    const mine = act = { hit: new Set(), healed: new Set() };
    let r;
    try { r = run(); } finally { act = null; }
    tre = CH1.tran?.tre() || 0;
    let [kind, color, huong] = spec || [];
    if (u.id === 'moctinh' && !mine.healed.size) kind = 'va'; // lượt đánh thường, không phải lượt hồi máu
    if (u.id === 'chantinh' && mine.hit.size > 1) kind = ''; // đòn nuốt có hiệu ứng riêng, chưa vẽ
    if (VOI.includes(kind) && !KINDS[kind]) { kind = 'va'; color ||= '#ffc83d'; } // chưa có ảnh voi thì giữ vệt va đập
    if (!KINDS[kind]) kind = '';
    if (kind === 'vankiep') { if (mine.hit.size) { const foes = units.filter(a => a.side !== u.side), mid = k => foes.reduce((s, a) => s + a[k], 0) / foes.length; list.push({ kind, x: mid('x') - 80, y: mid('y'), side: 0, at: now() + tre }); } }
    else if (['chem', 'dam', 'ban', 'va', 'lua'].includes(kind)) mine.hit.forEach(a => add(kind, a, color, u.side, huong));
    else if (VOI.includes(kind)) { const v = [...mine.hit].sort((p, q) => q.foot - p.foot)[0]; if (v) list.push({ kind, u: v, side: 0, at: now() + Math.max(0, tre - KINDS[kind].som) }); }
    else if (kind === 'hoimau') { units.forEach(a => { if (before.get(a).hp <= 0 && a.hp > 0) mine.healed.add(a); }); mine.healed.forEach(a => add(kind, a, color, u.side)); }
    if (shieldColor) units.forEach(a => { if (a.side === u.side && a.shield > before.get(a).shield) add('khien', a, shieldColor, u.side); });
    return r;
  }
  const fxSkill = useSkill;
  useSkill = function (u, i, target) { return watch(u, () => fxSkill(u, i, target), u.side ? null : HERO[u.id]?.[i], SHIELD[u.id]); };
  const fxFoe = foeTurn;
  foeTurn = function (u) { return watch(u, () => fxFoe(u), FOE[u.id]); };
  const fxStart = startBattle;
  startBattle = function (...args) { list = []; return fxStart(...args); };

  // Hiệu ứng vẽ ngay trước dòng nhật ký: trên thẻ tướng, dưới nhật ký, nút, lửa Gióng và chữ cắt gồng.
  const fxBattle = MODES.battle;
  MODES.battle = function () {
    let drawn = false;
    const once = () => { if (!drawn) { drawn = true; drawAll(); } };
    const baseBox = box;
    box = function (x, y, ...rest) { if (x === 20 && y > 500) once(); /* dải thông báo dưới sân */ return baseBox(x, y, ...rest); };
    try { fxBattle(); } finally { box = baseBox; }
    once();
  };
  CH1.fx = { kinds: KINDS, active: () => list.length };
})();
