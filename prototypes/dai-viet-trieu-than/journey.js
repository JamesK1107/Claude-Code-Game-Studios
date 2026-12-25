// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Hành trình: đội đi theo trên bản đồ, thương thế và cách hồi, màn thua. Số nằm ở các khóa hurt_* trong config.js.
'use strict';
window.CH1 = window.CH1 || {};
(() => {
  const pct = v => Math.round(v * 100) + '%';

  // ---- Thương thế: chỉ giữ tỉ lệ máu, nên máu tối đa đổi (đột phá, thêm sao, hảo cảm) không làm lệch ----
  const wounds = () => state.hurt || (state.hurt = {});
  /** Share of health a hero has left, 0 to 1. */
  CH1.health = id => wounds()[id] ?? 1;
  const setHealth = (id, v) => { if (v >= 1) delete wounds()[id]; else wounds()[id] = Math.max(0, v); };
  const anyHurt = () => Object.keys(wounds()).length > 0;
  /** Heals every owned hero, on the team or not, by a share of full health. */
  CH1.healAll = ratio => { for (const id of Object.keys(wounds())) setHealth(id, CH1.health(id) + ratio); };

  const baseReset = reset;
  reset = function () { baseReset(); state.hurt = {}; walkers = {}; at = null; };

  const baseStart = startBattle;
  startBattle = function (...args) {
    baseStart(...args);
    for (const u of state.battle.units) if (u.side === 0) u.hp = Math.max(1, Math.round(u.maxhp * CH1.health(u.id)));
  };

  const baseEnd = endBattle;
  endBattle = function (win) {
    for (const u of state.battle.units) if (u.side === 0) setHealth(u.id, Math.max(tune.hurt_revive, u.hp / u.maxhp)); // sống hay gục đều còn ít nhất mức này
    if (win && !mo('thuongThe')) CH1.healAll(1); // chưa dạy thương thế thì hết trận là khỏe
    baseEnd(win);
  };

  const mo = k => !CH1.daMo || CH1.daMo(k);
  /** Hồi máu của một lần bế quan; map.js gọi. */
  CH1.nghi = () => {
    if (!anyHurt()) return;
    CH1.healAll(tune.hurt_rest_heal); note(`cả đội hồi ${pct(tune.hurt_rest_heal)} máu`);
  };
  const baseEnter = enter;
  enter = function () {
    const kind = state.map[state.pos.y][state.pos.x].t;
    baseEnter();
    if (kind === 'linh') CH1.nghi(); // linh địa là bế quan một tháng
    if ((kind === 'thanh' || kind === 'tram') && anyHurt()) { CH1.healAll(1); say(`Nghỉ ở ${noiNghi()}: cả đội hồi đầy máu`); }
  };

  const hoiNay = () => (CH1.hoi || []).find(h => h.id === state.hoi);
  const noiNghi = () => { const h = hoiNay(); return h ? 'trạm nghỉ ' + h.khu : 'thành Cổ Loa'; };

  // ---- Chợ: mua đan ----------------------------------------------------------------------------
  const baseMarket = MODES.market;
  MODES.market = function () {
    const draw = btn; // nhường chỗ cho nút đan
    btn = (x, y, w, h, label, fn, o = {}) => draw(x, o.key === 1 ? 300 : o.key === 2 ? 384 : o.primary ? 572 : y, w, h, label, fn, o);
    try { baseMarket(); } finally { btn = draw; }
    const cost = tune.hurt_dan_cost;
    btn(360, 468, 560, 70, `Mua đan dưỡng thương (${cost} điểm)`, () => {
      state.points -= cost; CH1.healAll(tune.hurt_dan_heal);
      state.result = `Cả đội uống đan: hồi ${pct(tune.hurt_dan_heal)} máu`;
    }, { key: 3, off: state.points < cost || !anyHurt(), sub: anyHurt() ? `Cả đội hồi ${pct(tune.hurt_dan_heal)} máu` : 'Cả đội đang đầy máu' });
  };

  // ---- Màn thua: về chỗ nghỉ là đủ sức đánh lại, kể cả thua độ kiếp. Thua trận mở đầu thì đánh lại ngay. ----
  const thangMat = () => CONFIG.defeat_months?.value ?? 3;
  function veNghi() {
    const [x, y] = hoiNay()?.tram || [0, 2];
    CH1.healAll(1); walkers = {}; at = null;
    state.pos = { x, y }; state.notice = 'Dưỡng thương xong.'; passMonths(thangMat()); reveal(); state.mode = 'map';
  }
  function doiGuc(cx, cy) { // cả đội nằm trên bãi chiến lúc chạng vạng; vẽ hình code, không dùng ảnh chân dung đang cười
    const x = cx - 470, y = cy - 150, w = 940, h = 300, chan = CH1.portrait, anim = CH1.anim?.has;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const troi = ctx.createLinearGradient(0, y, 0, y + h); troi.addColorStop(0, '#1b2245'); troi.addColorStop(.55, '#7a3a34'); troi.addColorStop(.56, '#4a3a30'); troi.addColorStop(1, '#2a211c');
    ctx.fillStyle = troi; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#e9c98a'; ctx.beginPath(); ctx.arc(cx + 300, y + 70, 30, 0, Math.PI * 2); ctx.fill();
    const ids = [...new Set([...state.battle.units.filter(u => u.side === 0).map(u => u.id), ...state.team])], n = ids.length, gap = Math.min(180, 850 / n);
    CH1.portrait = null; if (CH1.anim) CH1.anim.has = () => false;
    try {
      ids.forEach((id, i) => {
        const px = cx + (i - (n - 1) / 2) * gap, py = cy + 62 + (i % 2) * 30;
        ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(px, py + 30, 72, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(px, py); ctx.rotate(i % 2 ? -1.45 : 1.45); ctx.filter = 'brightness(.72) saturate(.6)'; drawFigure(ctx, id, 0, 0, 1.25, state.realm); ctx.restore();
      });
    } finally { CH1.portrait = chan; if (CH1.anim) CH1.anim.has = anim; }
    ctx.lineCap = 'round'; // cờ rách nghiêng sau lưng đội
    for (const [dx, d] of [[-420, 1], [400, -1]]) {
      const bx = cx + dx, by = cy + 26;
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 34 * d, by - 128); ctx.stroke();
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(bx + 33 * d, by - 124);
      for (const [fx, fy] of [[86, -104], [70, -92], [92, -78], [66, -70], [76, -54], [20, -72]]) ctx.lineTo(bx + fx * d, by + fy);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  }
  // Đếm lượt đánh nhanh và tự đánh, để màn thua nhắc người chơi thử chiêu.
  const baseAuto = autoHero;
  autoHero = function (u) { const b = state.battle; b.nhanh = (b.nhanh || 0) + 1; return baseAuto(u); };
  const quenChieu = b => CH1.chiDanhThuong?.() || !tune.quick_uses_skills && b.nhanh > (b.acts || 0) / 2; // cả trận chỉ đòn thường, hoặc phần lớn lượt là đánh nhanh
  const NHAC = 'Đánh nhanh chỉ dùng đòn thường. Hãy thử chọn chiêu ở bảng dưới.';
  MODES.defeat = function () {
    const key = state.battle.key, kind = STAGES[key].kind, ease = kind ? lossEase(lossCount(kind)) : 0, nhac = quenChieu(state.battle);
    paper(); text('Cả đội đã gục', W / 2, 76, 52, C.red); doiGuc(W / 2, 276);
    if (key === 'tut') {
      text('Trận đầu tiên, chưa mất gì cả. Hồ Tinh yếu máu: dồn đánh từng con một.', W / 2, 474, 22, C.ink);
      if (nhac) text(NHAC, W / 2, 514, 20, C.indigo);
      btn(510, 556, 260, 62, 'Đánh lại', () => { CH1.healAll(1); startBattle('tut'); }, { key: 1, primary: true, sub: 'Enter' });
      return;
    }
    let y = 452; const dong = (s, c, size = 20) => { text(s, W / 2, y, size, c); y += 28; };
    dong(`Về ${noiNghi()} dưỡng thương mất ${thangMat()} tháng, cả đội hồi đầy máu.`, C.ink, 22);
    dong(kind === 'kiep' ? 'Độ kiếp chưa thành: tu vi và Yêu Đan còn nguyên, mạnh hơn rồi thử lại.'
      : `Điểm, tu vi, Yêu Đan và tướng còn nguyên. ${mo('doKiep') && state.realm < 3 ? 'Đổi đội hoặc độ kiếp' : 'Mạnh hơn'} rồi quay lại.`, C.ink);
    if (ease) dong(`${kind === 'kiep' ? 'Tâm Ma' : 'Địch ở ô này'} lần sau yếu đi ${pct(ease)}${ease >= tune.loss_ease_max ? ' (tối đa)' : ''}.`, C.red);
    if (nhac) dong(NHAC, C.indigo);
    btn(510, 556, 260, 62, hoiNay() ? 'Về trạm nghỉ' : 'Về thành', veNghi, { key: 1, primary: true, sub: 'Enter' });
  };

  // ---- Đội đi theo -------------------------------------------------------------------------------
  // Cả đội ở chung một ô: Lạc Quân đứng trước, đồng đội nhỏ hơn xếp hàng phía sau. Đơn vị tính cho ô cạnh 90.
  const LEAD = .48, LEAD_Y = 6, SIZE = .3, MATE_Y = -20, SPAN = 54, GAP = 27, WALK = .42;
  let walkers = {}; // id -> { x, y, fx, fy, tx, ty, t }
  let at = null; // ô của Lạc Quân ở bước trước
  const scale = () => CH1.luoi().k, spot = (dx, dy) => { const p = CH1.tamO(state.pos), k = scale(); return { x: p.x + dx * k, y: p.y + dy * k }; };
  function slots(ids) {
    const gap = Math.min(GAP, SPAN / Math.max(1, ids.length - 1));
    return ids.map((id, i) => spot(ids.length === 1 ? -GAP * .8 : (i - (ids.length - 1) / 2) * gap, MATE_Y)); // một người thì đứng lệch sang bên, khỏi bị che
  }
  function walkTo(id, goal, delay) {
    const w = walkers[id];
    if (!w) { walkers[id] = { ...goal, fx: goal.x, fy: goal.y, tx: goal.x, ty: goal.y, t: 1 }; return; }
    if (w.tx !== goal.x || w.ty !== goal.y) Object.assign(w, { fx: w.x, fy: w.y, tx: goal.x, ty: goal.y, t: -delay });
  }
  let luoiCu = null;
  function updateParty(dt) {
    if (!state.map || !state.pos) return;
    if (luoiCu !== state.map) { luoiCu = state.map; walkers = {}; at = null; } // sang khu khác: cả đội hiện ngay ở đó
    if (at && Math.abs(at.x - state.pos.x) + Math.abs(at.y - state.pos.y) > 1) walkers = {}; // bị đưa về trạm: hiện ngay ở đó
    at = { ...state.pos };
    walkTo('lacquan', spot(0, LEAD_Y), 0);
    const ids = state.team.filter(id => id !== 'lacquan'), goals = slots(ids);
    ids.forEach((id, i) => walkTo(id, goals[i], (i + 1) * .12));
    for (const id of Object.keys(walkers)) {
      const w = walkers[id];
      if (!state.team.includes(id)) { delete walkers[id]; continue; }
      if (w.t >= 1) continue;
      w.t = Math.min(1, w.t + dt / WALK);
      const k = Math.max(0, w.t), e = k * k * (3 - 2 * k);
      w.x = w.fx + (w.tx - w.fx) * e; w.y = w.fy + (w.ty - w.fy) * e;
    }
  }
  const baseUpdate = updatePlay;
  updatePlay = function (dt) { baseUpdate(dt); if (scene === 'play' && state.mode === 'map') updateParty(dt); };

  const barColor = v => v > .6 ? C.green : v > .3 ? '#b8791a' : C.red;
  function bar(x, y, w, h, v) {
    ctx.fillStyle = '#4a3426'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = barColor(v); ctx.fillRect(x + 1, y + 1, (w - 2) * v, h - 2);
  }
  function drawWalker(id, size) {
    const w = walkers[id], moving = w.t > 0 && w.t < 1, hop = moving ? Math.abs(Math.sin(w.t * Math.PI * 3)) * 5 : 0;
    drawFigure(ctx, id, w.x, w.y - hop, size, state.realm);
  }
  function drawHealth() { // khung máu dưới các nút bên phải
    const x0 = 1052, y0 = 444, step = 25;
    box(x0, y0, 208, state.team.length * step + 8, C.white, C.ink, 2);
    state.team.forEach((id, i) => {
      const y = y0 + 11 + i * step, v = CH1.health(id), c = v < 1 ? C.red : C.ink;
      text(HEROES[id].name, x0 + 8, y, 14, c, 'left'); text(pct(v), x0 + 200, y, 14, c, 'right');
      bar(x0 + 8, y + 9, 192, 6, v);
    });
  }
  /** Vẽ Lạc Quân, đội đi theo và khung máu; map.js gọi sau khi vẽ lưới. */
  CH1.veDoi = () => {
    const k = scale(), ids = state.team.filter(id => id !== 'lacquan' && walkers[id]);
    ids.slice().reverse().forEach(id => drawWalker(id, SIZE * k));
    if (walkers.lacquan) drawWalker('lacquan', LEAD * k); else { const p = spot(0, LEAD_Y); drawFigure(ctx, 'lacquan', p.x, p.y, LEAD * k); }
    if (mo('thuongThe')) drawHealth();
  };

  // Màn đội hình: thanh máu ở mép dưới thẻ, để thấy cả người ngồi ngoài.
  const baseCard = card;
  card = function (id, x, y, w, h, extra) {
    baseCard(id, x, y, w, h, extra);
    if (state.mode === 'team') bar(x + 4, y + h - 10, w - 8, 7, CH1.health(id));
  };
})();
