// PROTOTYPE - NOT FOR PRODUCTION
// What each screen puts where: panels, bars, buttons, scenes.
'use strict';

function drawSys(x = 16, y = 12, w = 560, h = 118) { // the System's window outside battle; drawBattleSys is its battle form
  const s = state.sys, g = s.glitch > 0; if (g) x += (Math.floor(state.t * 60) % 3 - 1) * 4;
  pbox(x, y, w, h, RAMP.sys[0], RAMP.sys[2]);
  ptext('HỆ THỐNG v0.1 · ĐANG LẮM MỒM', x + 16, y + 20, 14, RAMP.sys[2], 'left', SM);
  ppara((s.cur ? s.cur.slice(0, Math.floor(s.shown)) : '') + (sysTalking() && Math.floor(state.t * 4) % 2 ? '_' : ''), x + 16, y + 43, w - 36, 17, RAMP.sys[3], 21, SMN);
  const bx = x + 88, by = y + h - 18, kv = state.khiVan, cost = tune.summonCost;
  ptext('Khí Vận', x + 16, by, 14, RAMP.sys[2], 'left', SM);
  ctx.fillStyle = RAMP.sys[1]; ctx.fillRect(bx, by - 6, 152, 12); ctx.fillStyle = RAMP.sys[0]; ctx.fillRect(bx + 2, by - 4, 148, 8); ctx.fillStyle = kv >= cost ? RAMP.sys[2] : '#1E9CB8'; ctx.fillRect(bx + 2, by - 4, Math.round(74 * Math.min(1, kv / cost)) * 2, 8);
  ptext(`${kv}/${cost} · Wifi: không có`, bx + 164, by, 14, RAMP.sys[2], 'left', SM);
  if (g) { ctx.fillStyle = GLITCH; for (let i = 0; i < 4; i++) ctx.fillRect(x + Math.floor((i * 137 + state.t * 900) % w / 4) * 4, y + 20 + i * 24, 40 + i * 20, 4); }
  region(x, y, w, h, () => { if (sysTalking()) s.shown = s.cur.length; else if (s.q.length) s.hold = 0; });
}

const GIO_TINT = ['rgba(255,190,120,0.10)', 'rgba(255,220,160,0.05)', null, null, null, 'rgba(255,200,120,0.07)', 'rgba(220,110,50,0.16)', 'rgba(70,60,120,0.24)',
  'rgba(25,30,70,0.36)', 'rgba(20,24,60,0.40)', 'rgba(25,30,70,0.36)', 'rgba(120,100,140,0.20)'];
function townLabels(label, L) {
  const o = { k: 1, bold: true, rim: null }, g = RAMP.gold[3], raw = label; label = (s, p, dy, col, q) => { const c = camera(); if (clear01(p.x, p.y) > 0.6) { ctx.font = `bold 14px ${PXF}`; const w = dsSnap(ctx.measureText(s).width + 20), x = Math.round((p.x - c.x) / 4) * 4, y = Math.round((p.y - c.y) / 4) * 4 + dy; ctx.fillStyle = RAMP.ink[1]; ctx.fillRect(dsSnap(x - w / 2), dsSnap(y - 12), w, 24); ctx.fillStyle = RAMP.gold[0]; ctx.fillRect(dsSnap(x - w / 2), dsSnap(y - 12) + 24, w, 4); } raw(s, p, dy, col, q); }; for (const [s, p, dy] of L || [...(state.qdone.q11 || state.court < 2 ? [] : [['Có gì lấp lánh', TOWN.secret, 24]]), ['Sân triều', TOWN.court, 122], ['Nhà khách', TOWN.guest, 34], ['Kho lúa', TOWN.store, 64], ['Bến sông', { x: TOWN.dock.x + 128, y: TOWN.dock.y }, -26], ...(state.mq >= 2 ? [['Trại cướp', TOWN.camp, 92]] : [])]) label(s, p, dy, g, o);
}
const TALKING = () => !!state.modal && state.modal.kind === 'talk'; // no buttons peeping out behind the dialogue box
function mapDraw() {
  const c = camera(); drawMapPixels(c);
  const tint = GIO_TINT[hourIdx()]; if (tint && !(state.region === 'chau' && isNight())) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
  const label = (s, p, dy, col, o) => { if (clear01(p.x, p.y) > 0.6) ptext(s, Math.round((p.x - c.x) / 4) * 4, Math.round((p.y - c.y) / 4) * 4 + dy, 14, col, 'center', o); };
  if (state.region === 'chau') townLabels(label); else if (state.region === 'ho') townLabels(label, [...(state.qdone.q12 ? [] : [['Có gì lấp lánh', HOTAY.secret, 24]]), ['Chòi chài', HOTAY.hut, 34], ['Hang cáo', HOTAY.cave, 58], ['Thuyền', HOTAY.boat, 46]]);
  else { label('Phong Châu', PLACE.exit, -55, RAMP.ink[0], SM); if (!state.eliteDown) label('Tinh anh', PLACE.pass, 34, RAMP.gold[3], { k: 1, bold: true });
  const cap = state.monsters.find(m => m.rescue); if (onMap(cap)) label('Cứu với!', cap, -104, RAMP.gold[3], { k: 1, bold: true }); }
  drawSys();
  // place panel, top-right
  pbox(1048, 12, 216, 68); ptext(REGION[state.region].name, 1252, 34, 13, RAMP.gold[3], 'right'); ptext(`Ngày ${dayNow()} · giờ ${GIO[hourIdx()]}`, 1252, 61, 15, RAMP.paper[2], 'right', SM);
  // team strip with HP carried between battles
  const rows = [{ name: `Ký chủ Lv ${state.hostLv}`, hp: state.hostHp, max: stat('host', state.hostLv).hp }];
  state.slots.forEach(k => { if (k) { const r = state.roster[k]; rows.push({ name: `${HEROES[k].name} Lv ${r.lv}`, hp: r.hp, max: stat(k, r.lv, r.relic).hp }); } });
  pbox(1048, 88, 216, 20 + rows.length * 36);
  rows.forEach((r, i) => { const y = 108 + i * 36; ptext(r.name, 1062, y, 14, RAMP.paper[2], 'left', SM); pxBar(1064, y + 13, 184, r.hp, r.max, RAMP.grn[3], r.hp); });
  // buttons
  if (!TALKING()) {
  mapButton(16, 620, 'Đội hình', 'T', ICON.team, openTeam);
  const canSum = state.freeSummon > 0 || (state.khiVan >= tune.summonCost && !ROSTER_KEYS.every(k => state.roster[k]));
  mapButton(122, 620, 'Triệu hồi', 'G', ICON.summon, trySummon, canSum);
  if (state.qdone.q1) mapButton(228, 620, 'Trang bị', 'E', dsIntent(INT_ICON.guard || 'guard', false), openGear, state.gearNew);
  mapButton(1062, 620, 'Nhiệm vụ', 'J', ICON.scroll, () => openModal({ kind: 'quests' }));
  mapButton(1168, 620, muted ? 'Bật tiếng' : 'Tắt tiếng', 'M', muted ? ICON.mute : ICON.sound, () => setMuted(!muted));
  if (!state.qdone.q1 && state.t < 14) ptext('Chạm hoặc bấm vào bản đồ để đi tới đó. Phím mũi tên cũng được.', 640, 690, 17, RAMP.paper[3], 'center', { k: 1, bold: true });
  }
  drawModal();
  if (state.fade > 0) { ctx.fillStyle = `rgba(13,11,20,${Math.min(1, state.fade)})`; ctx.fillRect(0, 0, W, H); }
}
function mapButton(x, y, label, key, icon, fn, glow) { // glow: the System has a summon ready, so the frame turns cyan
  pbox(x, y, 96, 88, RAMP.ink[2], glow ? RAMP.sys[Math.floor(state.t * 3) & 1 ? 3 : 2] : RAMP.gold[1]);
  uiPic(icon, dsSnap(x) + 48 - (icon.w >> 1) * 4, dsSnap(y + 36) - (icon.h >> 1) * 4); ptext(label, x + 48, y + 72, 14, RAMP.paper[2], 'center', SM); ptext(key, x + 86, y + 18, 13, RAMP.paper[1], 'right', SM);
  region(x, y, 96, 88, () => { SFX.click(); fn(); });
}

// ---- Modals: road events, places, team, quests ------------------------------------------
function drawModal() {
  const m = state.modal; if (!m) return;
  if (m.kind === 'talk') return drawTalk(m);
  ui = []; ctx.fillStyle = 'rgba(13,11,20,0.62)'; ctx.fillRect(0, 0, W, H);
  if (m.kind === 'team') return drawTeam(m);
  if (m.kind === 'quests') return drawQuests();
  const lines = wrap(m.body, 548, 18, PXF).length, h = 124 + lines * 25 + m.opts.length * 56, x = 340, y = Math.round((H - h) / 2);
  dsGrand(x, y, 600, h, RAMP.ink[2], RAMP.gold[2], 'crown'); ptext(m.title, W / 2, y + 40, 15, RAMP.gold[3], 'center');
  ppara(m.body, x + 24, y + 82, 548, 18, RAMP.paper[2], 25, SMN);
  m.opts.forEach((o, i) => pbutton(x + 60, y + 100 + lines * 25 + i * 56, 480, 46, `${i + 1}. ${o.label}`, () => chooseOpt(i), !i));
}
function drawTalk(m) {
  const [who, line] = m.lines[m.i], x = 60, y = 440, w = 1160, h = 256, talking = m.n < line.length; ui = [];
  ctx.fillStyle = 'rgba(13,11,20,0.3)'; ctx.fillRect(0, 0, W, H);
  dsGrand(x, y, w, h, RAMP.ink[1], RAMP.gold[2], 'talk');
  pbox(x + 20, y - 20, 256, 256, RAMP.grn[0], RAMP.gold[2]); uiPic(talkBack(), x + 28, y - 12);
  ctx.save(); ctx.beginPath(); ctx.rect(x + 28, y - 12, 240, 240); ctx.clip(); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(picCanvas(spriteOf('p_' + who)[talking && Math.floor(m.t * 7) & 1 ? 'talk' : 'idle'], SW, SH), x + 20, y - 8, SW * 4, SH * 4); ctx.restore(); dsStuds(x + 20, y - 20, 256, 256);
  pbox(x + 300, y - 26, 300, 52, RAMP.red[1], RAMP.gold[2]); ptext(PEOPLE[who], x + 450, y, 22, RAMP.gold[3], 'center', SM);
  let left = Math.floor(m.n); // wrapped whole, then revealed, so no word jumps to the next line half written
  wrap(line, 800, 27, PXF).forEach((l, i) => { if (left > 0) ptext(l.slice(0, left), x + 312, y + 74 + i * 40, 27, RAMP.paper[3], 'left', SMN); left -= l.length + 1; });
  if (!talking) { const d = Math.floor(m.t * 3) & 1 ? 4 : 0; ptext('Chạm để tiếp', x + w - 28, y + h - 30, 16, RAMP.paper[1], 'right', SM); ctx.fillStyle = RAMP.gold[3]; [5, 3, 1].forEach((a, j) => ctx.fillRect(x + w - 176 + j * 4, y + h - 40 + j * 4 + d, a * 4, 4)); }
  region(0, 0, W, H, () => talkNext());
}
let talkBg = null; const talkBack = () => talkBg || (talkBg = paint(60, 60, 0, 0, 0, set => { for (let j = 0; j < 60; j++) for (let i = 0; i < 60; i++) if (Math.hypot(i - 30, j - 26) / 34 < BAYER[(j & 3) * 4 + (i & 3)]) set(i, j, C(21)); }));
function drawQuests() { // the System's own list, so it is the System's window
  const x = 260, y = 72, w = 760, h = 576; pbox(x, y, w, h, RAMP.sys[0], RAMP.sys[2]);
  ptext('NHIỆM VỤ CHÍNH (HỆ THỐNG GIAO)', x + 24, y + 30, 18, RAMP.sys[2], 'left', SM);
  ptext('Ký chủ chỉ lên cấp khi xong việc ghi +1 cấp. Tướng không vượt cấp Ký chủ.', x + 24, y + 60, 15, RAMP.sys[3], 'left', SMN);
  MAINQ.forEach((q, i) => { const yy = y + 98 + i * 38, done = state.qdone[q.id];
    ctx.fillStyle = done ? RAMP.sys[2] : RAMP.sys[1]; const cy = dsSnap(yy - 12); ctx.fillRect(x + 24, cy, 24, 24); ctx.fillStyle = RAMP.sys[0]; ctx.fillRect(x + 28, cy + 4, 16, 16);
    if (done) { ctx.fillStyle = RAMP.sys[3]; [[0, 2], [1, 3], [2, 2], [3, 1]].forEach(([a, b]) => ctx.fillRect(x + 28 + a * 4, cy + 4 + b * 4, 4, 4)); }
    if (q.order && !done && (state.mnext < q.order || state.court < 2)) { ptext('?', x + 62, yy, 17, '#6FB6C2', 'left', SMN); return; } // orders the king has not given yet
    let t = q.text; if (q.need && !done && state.qdone.q1) t += ` (${Math.min(q.need, state.wins - state.q3base)}/${q.need})`;
    ptext(t, x + 62, yy, 17, done ? '#6FB6C2' : RAMP.sys[3], 'left', SMN); ptext(q.id === 'q5' ? 'mở đường sang Phong Châu' : q.id === 'q6' ? 'nhận lệnh vua' : q.id === 'q10' ? 'kết Chương 1' : q.lv ? 'Ký chủ +1 cấp' : `+${tune.khiVanSide} Khí Vận`, x + w - 24, yy, 14, RAMP.sys[2], 'right', SM); });
  ptext('Bấm bất kỳ đâu hoặc Esc để đóng', W / 2, y + h - 26, 14, RAMP.sys[2], 'center', SM);
  region(0, 0, W, H, () => { state.modal = null; });
}
function drawTeam(m) {
  const x = 120, y = 20, w = 1040, h = 680, P = RAMP.paper;
  dsGrand(x, y, w, h, RAMP.ink[2], RAMP.gold[2], 'zig'); uiPic(dsBird(), x + w - 224, y + 24); uiPic(dsBird(), x + w - 124, y + 24); const gear = m.tab === 'gear'; ptext(m.boss ? 'GIỮA HAI CHẶNG' : gear ? 'TRANG BỊ' : 'ĐỘI HÌNH', x + 24, y + 36, 15, RAMP.gold[3]);
  ptext(m.boss ? 'Máu giữ nguyên, người gục phải nghỉ. Được đổi người và đổi chỗ.' : `Cấp tướng không vượt cấp Ký chủ (Lv ${state.hostLv}). Kinh nghiệm thừa được giữ lại.`, x + (m.boss ? 330 : 236), y + 38, 15, P[2], 'left', SMN);
  ptext(gear ? 'Bấm một người bên trái, rồi bấm món đồ để mặc hoặc cởi. Mỗi món chỉ có một.' : 'Bấm một ô rồi bấm một tướng để xếp. Đánh gần chỉ trúng hàng trước.', x + 24, y + 72, 15, P[1], 'left', SMN);
  for (let s = 0; s < 4; s++) { // 2 × 2 slots, front row on the right like the battle
    const sx = x + 24 + (s < 2 ? 244 : 0), sy = y + 96 + (s % 2) * 284, k = s === 3 ? 'host' : state.slots[s], sel = gear ? !!k && m.who === k : m.pickSlot === s;
    pbox(sx, sy, 232, 272, sel ? RAMP.red[1] : RAMP.grn[0], sel ? RAMP.gold[3] : RAMP.gold[1]);
    ctx.fillStyle = sel ? RAMP.red[0] : RAMP.grn[1]; ctx.fillRect(sx + 48, sy + 228, 136, 8); ctx.fillRect(sx + 64, sy + 224, 104, 16);
    if (k) { ctx.save(); ctx.beginPath(); ctx.rect(sx + 8, sy + 8, 216, 256); ctx.clip(); uiFig(k, sx + 116, sy + 236, breath(state.t, s)); ctx.restore(); } else ptext('trống', sx + 116, sy + 140, 16, P[1], 'center', SM);
    dsStuds(sx, sy, 232, 272); ptext(SLOT_NAME[s], sx + 116, sy + 20, 14, RAMP.gold[3], 'center', { k: 1, bold: true });
    if (k) ptext(k === 'host' ? `Ký chủ Lv ${state.hostLv}` : HEROES[k].name, sx + 116, sy + 251, 15, P[3], 'center', { k: 1, bold: true });
    if (gear) { if (k) region(sx, sy, 232, 272, () => { m.who = k; m.info = k === 'host' ? null : k; SFX.click(); }); }
    else if (s < 3) region(sx, sy, 232, 272, () => { m.pickSlot = m.pickSlot === s ? null : s; SFX.click(); });
  }
  const lx = x + 528; [['Anh linh đã có', !gear], ['Trang bị (E)', gear]].forEach(([s, on], i) => pbutton(lx + i * 248, y + 88, 240, 36, s, () => { if (!on) { gearTab(m); SFX.click(); } }, on, 15));
  pbutton(x + w - 184, y + h - 72, 160, 48, m.boss ? 'Vào chặng 2' : 'Xong (Esc)', closeTeam); if (gear) return drawGear(m, lx, y);
  const owned = ROSTER_KEYS.filter(k => state.roster[k]);
  if (!owned.length) ptext('Chưa có ai. Sống sót qua trận đầu đi đã.', lx, y + 150, 16, P[1], 'left', SMN);
  owned.forEach((k, i) => {
    const r = state.roster[k], cx = lx + (i % 2) * 248, yy = y + 132 + (i >> 1) * 104, inSlot = state.slots.indexOf(k), max = stat(k, r.lv, r.relic).hp, tx = cx + 72, off = r.hp <= 0 || banShown() === k;
    pbox(cx, yy, 240, 96, inSlot >= 0 ? RAMP.ink[1] : RAMP.ink[2], m.info === k ? RAMP.gold[3] : inSlot >= 0 ? RAMP.gold[1] : RAMP.ink[3]);
    ctx.fillStyle = RAMP.grn[0]; ctx.fillRect(cx + 8, yy + 8, 56, 80); ctx.save(); ctx.beginPath(); ctx.rect(cx + 8, yy + 8, 56, 80); ctx.clip(); uiFig(k, cx + 36, yy + 200); ctx.restore();
    ptext(HEROES[k].name, tx, yy + 18, 15, P[3], 'left', SM);
    ptext(`${HEROES[k].role} · Lv ${r.lv}${r.relic ? ' · Bậc ' + r.relic : ''}`, tx, yy + 38, 13, P[2], 'left', SMN);
    pxBar(tx + 4, yy + 54, 84, r.hp, max, RAMP.grn[3], r.hp); ptext(`${r.hp}/${max}`, tx + 98, yy + 57, 12, P[2], 'left', SMN);
    ptext(r.hp <= 0 ? 'đã gục' : banShown() === k ? 'hôm nay NGHỈ PHÉP' : `${inSlot >= 0 ? 'trong đội' : 'ngoài đội'} · ${r.capped ? 'chạm trần cấp' : `KN ${r.xp}/${xpNeed(r.lv)}`}`, tx, yy + 79, 12, off ? '#FF9A7A' : r.capped ? RAMP.gold[3] : P[1], 'left', SMN);
    region(cx, yy, 240, 96, () => teamPick(m, k));
  });
  const K = m.info && state.roster[m.info] ? m.info : null;
  if (K) HEROES[K].skills.slice(1).forEach((id, i) => { ptext(`${SK[id].name} (${SK[id].cost})`, lx, y + 560 + i * 44, 14, RAMP.gold[3], 'left', SM); ppara(SK[id].desc, lx, y + 578 + i * 44, i ? 312 : 484, 13, P[2], 16, SMN); });
  else if (owned.length) ptext('Bấm một tướng để xem chiêu.', lx, y + 566, 14, P[1], 'left', SMN);
}
/** The gear page's right half: who, what they have on, and everything found so far. */
function drawGear(m, lx, y) {
  const P = RAMP.paper, k = m.who, r = k === 'host' ? null : state.roster[k], st = r ? stat(k, r.lv, r.relic) : stat('host', state.hostLv), on = state.worn[k] || {};
  ptext(k === 'host' ? 'Ký chủ' : HEROES[k].name, lx, y + 146, 18, RAMP.gold[3], 'left', SM); ptext(`${gearRole(k)} · Máu ${st.hp} · Công ${st.atk} · Thủ ${st.def}`, lx + 488, y + 146, 14, P[2], 'right', SMN);
  ['w', 'a'].forEach((s, i) => { const id = on[s], x = lx + i * 248; pbox(x, y + 164, 240, 60, id ? RAMP.red[1] : RAMP.ink[2], id ? RAMP.gold[2] : RAMP.ink[3]);
    ptext(id ? GEAR[id].name : `${GEAR_SLOT[s]}: trống`, x + 12, y + 183, 15, id ? P[3] : P[1], 'left', SM); if (id) { ptext(GEAR[id].fx(), x + 12, y + 206, 13, P[2], 'left', SMN); region(x, y + 164, 240, 60, () => gearPick(m, id)); } });
  ptext(`Đồ đã có (${state.gear.length}/${GEAR_KEYS.length})`, lx, y + 246, 15, RAMP.gold[3], 'left', SM);
  if (!state.gear.length) ptext('Chưa có món nào. Thắng trận và làm nhiệm vụ oái oăm thì có.', lx, y + 276, 14, P[1], 'left', SMN);
  GEAR_KEYS.filter(id => state.gear.includes(id)).forEach((id, i) => { const G = GEAR[id], x = lx + (i % 2) * 248, yy = y + 260 + (i >> 1) * 48, who = wearerOf(id), ok = gearFits(k, id);
    pbox(x, yy, 240, 48, who === k ? RAMP.red[1] : ok ? RAMP.ink[1] : RAMP.ink[2], who === k ? RAMP.gold[2] : ok ? RAMP.gold[1] : RAMP.ink[3]);
    ptext(G.name, x + 12, yy + 18, 14, ok ? P[3] : P[1], 'left', SM); ptext(G.fx(), x + 12, yy + 35, 12, ok ? P[2] : P[1], 'left', SMN);
    const tag = who ? (who === 'host' ? 'Ký chủ' : HEROES[who].name) : G.who ? G.who.join(', ') : ''; ptext(tag, x + 230, yy + (tag.length > 11 || G.name.length > 16 ? 35 : 18), 11, who ? RAMP.gold[3] : P[1], 'right', SMN);
    region(x, yy, 240, 48, () => gearPick(m, id)); });
  pbutton(lx, y + 608, 200, 48, 'Tự mặc chỗ trống', () => { const n = dress(); if (n) SFX.mo(); else SFX.denied(); say(n ? `Đã mặc ${n} món. Gu của tôi đấy, ông cứ sửa.` : 'Không còn món nào hợp chỗ trống cả.'); }, false, 15);
}

function endingDraw() {
  const s = state.end; ENDING.PANELS[s.i].draw(s.t); if (s.i === 1 || s.i === 2) drawSys();
  if (s.i === 2 && s.t > 0.5) { const l = 'Xong nhiệm vụ chính rồi. Cho tôi về.'; pbox(W / 2 - 250, 632, 500, 56, RAMP.ink[1], RAMP.gold[1]); ptext(l, W / 2, 660, 20, RAMP.paper[3], 'center', SM); }
  if (s.i < 3) region(0, 0, W, H, () => { if (s.t > 0.8) endNext(); });
}
function battleDraw() {
  const b = state.b, targets = b.pending ? validTargets(b.pending.id) : [];
  drawStage(targets);
  const sx = stage.shakeT > 0 ? Math.round(Math.sin(stage.t * 95) * stage.shakeA * stage.shakeT / 0.22) * 4 : 0;
  ctx.imageSmoothingEnabled = false; if (sx) ctx.drawImage(low, 0, 0, W, H); ctx.drawImage(low, sx, 0, W, H);
  b.units.forEach((u, i) => drawUnitHud(u, stage.u[i]));
  for (const u of enemies()) drawIntent(u);
  for (const p of stage.pops) { const s = seen(p.u), up = b.units.length && stage.pops.filter(q => q.u === p.u && q.id > p.id).length; if (s) ptext(p.s, s.x * 4 + (p.u.side === 'ally' ? -76 : 76), s.y * 4 - 112 - up * 30 - Math.min(16, p.t * 90), p.big ? 20 : 14, p.c, 'center', { bold: p.big }); }
  drawBattleSys(16, 4, 560, 76);
  const extra = b.opt.fire ? (b.turn <= tune.granaryTurns ? `Lửa: còn ${tune.granaryTurns - b.turn + 1} lượt` : 'Kho đã cháy') : b.rage ? `Địch mạnh +${Math.round(b.rage * tune.rageStep * 100)}%` : '';
  pbox(1072, 12, 192, extra ? 84 : 60); if (extra) ptext(extra, 1168, 77, 15, '#FF9A7A', 'center', { k: 1, bold: true }); ptext(`Lượt ${b.turn}`, 1168, 31, 13, RAMP.gold[3], 'center'); ptext(b.opt.place || (b.opt.elite ? 'Tinh anh: Mộc Tinh' : 'Rừng tre'), 1168, 54, 15, RAMP.paper[2], 'center', { k: 1, bold: true });
  const hint = b.over ? '' : state.auto && b.phase === 'player' ? (b.autoNext && b.autoNext.p.u ? `${b.autoNext.p.u.name}: ${SK[b.autoNext.p.id].name}${b.autoNext.p.t ? ' vào ' + b.autoNext.p.t.name : ''}` : b.autoNext ? `Ký chủ: ${SYS.find(s => s.id === b.autoNext.p.sys).name}` : 'Đang tự đánh...') : b.phase === 'enemy' ? 'Lượt địch...' : b.pendSys === 'swap' ? (b.swapA ? `Đổi ${b.swapA.name} với ai?` : 'Hoán đổi: chọn tướng thứ nhất (Esc: thôi)')
    : b.pending ? `${SK[b.pending.id].name}: chọn mục tiêu (Tab, Enter)` : b.sel ? `${b.sel.name}: chọn chiêu Q W E` : 'Hết người đánh: Kết thúc lượt (Space)';
  if (hint) { const m = enemies().some(isBig) && hint.match(/^([^:]+:) (.+)$/); if (m) { ptext(m[1], 596, 24, 17, RAMP.gold[3], 'left', { k: 1, bold: true }); ptext(m[2], 596, 48, 17, RAMP.paper[3], 'left', { k: 1, bold: true }); } else ptext(hint, 824, 26, 17, RAMP.paper[3], 'center', { k: 1, bold: true }); }
  { const on = state.auto; pbox(16, 92, 156, 40, on ? RAMP.red[1] : RAMP.ink[1], on ? RAMP.gold[3] : RAMP.gold[1]); ptext(on ? 'Tự đánh: BẬT (A)' : 'Tự đánh: tắt (A)', 94, 112, 14, on ? RAMP.gold[3] : RAMP.paper[2], 'center', { k: 1, bold: true }); if (!b.over) region(16, 88, 156, 48, () => setAuto(!state.auto)); }
  drawBar();
  if (b.over && b.overT > 0.8) drawOver();
  ctx.imageSmoothingEnabled = true;
}
function pxBar(x, y, w, v, max, c, ghost) { // three tones, a dark notch at each quarter, a bronze cap at each end
  const X = dsSnap(x - 4), Y = Math.floor((y - 4) / 4) * 4, n = Math.round(w / 4), cells = k => k <= 0 ? 0 : k >= 1 ? n : clamp(Math.round(k * n), 1, n - 1), b = Math.max(0, PAL.indexOf(c)) & ~3;
  const a = cells(v / max), g = cells(ghost / max), put = (i, j, wd, hh, col) => { ctx.fillStyle = col; ctx.fillRect(X + i * 4, Y + j * 4, wd * 4, hh * 4); };
  put(0, 0, n + 2, 5, RAMP.ink[0]); put(1, 1, n, 3, RAMP.ink[2]);
  if (g > a) { put(1, 1, g, 2, RAMP.paper[3]); put(1, 3, g, 1, RAMP.paper[1]); }
  if (a) for (let j = 0; j < 3; j++) put(1, 1 + j, a, 1, PAL[b + 3 - j]);
  for (let q = 1; q < 4; q++) put(1 + Math.round(n * q / 4), 1, 1, 3, RAMP.ink[1]);
  put(0, 1, 1, 2, RAMP.gold[2]); put(0, 3, 1, 1, RAMP.gold[0]); put(n + 1, 1, 1, 1, RAMP.gold[2]); put(n + 1, 2, 1, 2, RAMP.gold[0]);
}
function drawUnitHud(u, s) {
  const x = Math.round(s.x) * 4, y = Math.round(s.y) * 4, top = tall(u) * 4;
  if (u.side === 'enemy' && s.v.dead) return;
  region(x - 64, y - top, 128, top + 50, () => unitClick(u));
  const big = isBig(u) ? 48 : 0; pxBar(x - 56 - big, y + 22, 112 + big * 2, s.v.hp, u.maxHp, u.side === 'ally' ? RAMP.grn[3] : RAMP.red[3], s.ghost);
  if (u.side === 'enemy' && ENEMIES[u.key].ch) { ctx.font = `bold 15px ${PXF}`; const w = dsSnap(ctx.measureText(u.name).width + 12); ctx.fillStyle = 'rgba(13,11,20,0.78)'; ctx.fillRect(dsSnap(x - w / 2), dsSnap(y + 33), w, 20); }
  ptext((u.key === 'host' ? `Ký chủ Lv ${state.hostLv}` : u.side === 'ally' ? `${s.v.slot + 1}. ${u.name}` : u.name), x, y + 42, 15, s.v.dead ? RAMP.paper[1] : RAMP.paper[2], 'center', { k: 1, bold: true });
  ptext(s.v.dead ? 'Gục' : `${s.v.hp}`, x + 62 + big, y + (big ? 42 : 24), 15, s.v.dead ? RAMP.red[3] : RAMP.gold[3], 'left', { k: 1, bold: true });
  const v = s.v, chips = []; if (v.shield > 0) chips.push([`Khiên ${v.shield}`, RAMP.ind[2]]); if (v.burn) chips.push([`Bỏng ${v.burn}`, RAMP.red[2]]);
  if (v.weak) chips.push([`Yếu ${v.weak}`, '#542A6E']); if (v.stun) chips.push(['Choáng', RAMP.gold[0]]); if (v.ward) chips.push(['Nón phép', RAMP.gold[0]]); if (v.taunt) chips.push(['Khiêu khích', RAMP.red[1]]); if (v.thorn) chips.push(['Phản đòn', RAMP.grn[1]]);
  if (!v.dead) chips.forEach(([t, c], i) => { ctx.font = `bold 13px ${PXF}`; const w = Math.ceil(ctx.measureText(t).width) + 14, cx = x + 62, cy = y - (u.side === 'enemy' ? 36 : 24) - (chips.length - 1 - i) * 22;
    ctx.fillStyle = RAMP.ink[0]; ctx.fillRect(cx, cy - 10, w, 20); ctx.fillStyle = c; ctx.fillRect(cx + 2, cy - 8, w - 4, 16); ptext(t, cx + 4, cy, 13, RAMP.paper[3], 'left', { k: 1, bold: true, rim: null }); });
}
const BIGNAME = { moc: 'Rễ quét', cuop: 'Bổ đôi', hotinh: 'Cửu vĩ' }, INT_ICON = { guard: 'defend', mist: 'defend', lure: 'charge', charm: 'big' };
function drawIntent(e) {
  const b = state.b, sv = seen(e); if (e.dead || sv.v.dead || !e.intent || b.over) return;
  const x = Math.round(sv.x) * 4, I = e.intent, y = isBig(e) ? Math.round(sv.y) * 4 - (e.key === 'moc' ? 6 : e.key === 'hotinh' ? 12 : b.scanned ? 16 : 66) : Math.max(!ENEMIES[e.key].ch ? 66 : e.slot % 2 ? 344 : e.slot > 1 && b.scanned ? 92 : 66, Math.round(sv.y) * 4 - tall(e) * 4 - 12);
  let lab = { attack: e.ranged ? 'Đánh xa' : 'Đánh gần', defend: 'Phòng thủ', charge: 'Gồng chiêu', big: BIGNAME[e.key] + '!', stun: 'Choáng', guard: 'Dựng khiên', mist: 'Khiên sương', lure: 'Gồng Mê hồn', charm: 'Mê hồn!' }[I.type], cy = false;
  if (b.scanned && !stage.casts.some(q => q.id === 'scan') && ['attack', 'big', 'charge', 'lure', 'charm'].includes(I.type)) { // what the scan reveals belongs to the System: cyan
    cy = true;
    if (I.type === 'attack') { const t = I.target && !I.target.dead ? I.target : null; lab = t ? `→ ${t.name} · ${estDmg(e, t, I.mult)}` : '→ ?'; }
    else if (I.type === 'lure' || I.type === 'charm') lab = `${I.type === 'lure' ? 'Sắp mê' : 'Mê hồn'} → ${I.target.name}`;
    else { const al = alive(allies()).filter(u => I.row === 'front' ? u.slot < 2 : u.slot >= 2);
      lab = `${I.type === 'big' ? BIGNAME[e.key] : 'Gồng'} → hàng ${I.row === 'front' ? 'trước' : 'sau'}${al.length ? ' · ~' + estDmg(e, al[0], I.mult || tune.bigHitMult) : ''}${I.type === 'charge' ? ' (lượt sau)' : ''}`; }
  }
  const col = cy ? RAMP.sys[2] : ['charge', 'stun', 'lure'].includes(I.type) ? RAMP.gold[3] : ['defend', 'guard', 'mist'].includes(I.type) ? '#9CB8E0' : '#FF9A7A';
  ctx.font = `bold 15px ${PXF}`; const w = Math.ceil(ctx.measureText(lab).width) + 50, x0 = clamp(e.key === 'mang' ? x - 16 : x - w / 2 + (cy && ENEMIES[e.key].ch && !isBig(e) ? (e.slot < 2 ? -18 : 18) : ['cuop', 'bduc'].includes(e.key) ? (b.scanned ? -40 : -130) : e.key === 'hotinh' ? 36 : 0), 590, (y < 90 ? 1064 : W - 8) - w);
  pbox(x0, y - 17, w, 34, cy ? RAMP.sys[0] : RAMP.ink[2], col);
  uiPic(dsIntent(I.type === 'attack' && e.ranged ? 'far' : INT_ICON[I.type] || I.type, cy), dsSnap(x0) - 4, dsSnap(y - 18));
  ptext(lab, x0 + 34, y, 15, cy ? RAMP.sys[3] : col, 'left', { k: 1, bold: true, rim: null });
}
function drawBattleSys(x, y, w, h) { // the System's window: the one cyan thing on screen
  const s = state.sys, g = s.glitch > 0, q = state.b.quest, by = y + h - 17; if (g) x += (Math.floor(state.t * 60) % 3 - 1) * 4;
  pbox(x, y, w, h, RAMP.sys[0], RAMP.sys[2]); const o = { k: 1, bold: true, rim: null };
  ppara((s.cur ? s.cur.slice(0, Math.floor(s.shown)) : '') + (sysTalking() && Math.floor(state.t * 4) % 2 ? '_' : ''), x + 16, y + 20, w - 36, 16, RAMP.sys[3], 20, { k: 1, bold: false, rim: null });
  ctx.fillStyle = RAMP.sys[1]; ctx.fillRect(x + 12, by - 11, w - 24, 2);
  ptext('NHIỆM VỤ: ' + q.text, x + 16, by, 14, q.st === 'fail' ? '#6FB6C2' : RAMP.sys[2], 'left', o); ptext({ on: 'ĐANG LÀM', done: 'XONG', fail: 'HỎNG' }[q.st], x + w - 14, by, 14, q.st === 'done' ? RAMP.sys[3] : q.st === 'fail' ? GLITCH : RAMP.sys[2], 'right', o);
  if (g) { ctx.fillStyle = GLITCH; for (let i = 0; i < 4; i++) ctx.fillRect(x + Math.floor((i * 137 + state.t * 900) % w / 4) * 4, y + 20 + i * 24, 40 + i * 20, 4); }
  region(x, y, w, h, () => { if (sysTalking()) s.shown = s.cur.length; else if (s.q.length) s.hold = 0; });
}
const DS_DROP = ['..3..', '.332.', '33322', '34322', '33221', '.211.'];
function gourd(x, y, on, rim = true) { // one linh khí: a drop of golden light, or the empty place it leaves
  uiPic(dsBake(`drop${on}${rim}`, () => paint(7, 8, 1, 1, rim ? C(0) : 0, set => DS_DROP.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return;
    const e = j === 0 || j === 5 || i === 0 || i === 4 || r[i - 1] === '.' || r[i + 1] === '.'; set(i, j, C(on ? (c === '4' ? 7 : 12 + +c) : e ? 3 : 0)); })))), dsSnap(x) - 4, dsSnap(y) - 4);
}
function drawBar() {
  const b = state.b, sm = { k: 1, bold: true, rim: null };
  ctx.imageSmoothingEnabled = false; ctx.drawImage(dsBar(), 0, 564, W, 156);
  ptext(`Linh khí chung: ${b.lk}/${tune.linhKhiMax}`, 14, 586, 16, b.lkFlash > 0 && Math.floor(b.lkFlash * 10) % 2 ? '#FF9A7A' : RAMP.paper[2], 'left', sm);
  for (let i = 0; i < tune.linhKhiMax; i++) gourd(16 + i * 28, 604, i < b.lk);
  ptext(`Năng lượng Hệ thống: ${b.se}/${tune.sysEnergyMax}`, 14, 654, 16, RAMP.sys[2], 'left', sm);
  for (let i = 0; i < tune.sysEnergyMax; i++) { ctx.fillStyle = RAMP.sys[1]; ctx.fillRect(16 + i * 32, 672, 24, 24); ctx.fillStyle = i < b.se ? RAMP.sys[2] : RAMP.sys[0]; ctx.fillRect(20 + i * 32, 676, 16, 16); if (i < b.se) { ctx.fillStyle = RAMP.sys[3]; ctx.fillRect(20 + i * 32, 676, 16, 4); } }
  const u = b.sel && b.phase === 'player' ? b.sel : null;
  if (u) HEROES[u.key].skills.forEach((id, i) => {
    const sk = SK[id], x = 252 + i * 272, y = 574, ok = sk.cost <= b.lk, on = b.pending && b.pending.id === id;
    pbox(x, y, 264, 84, on ? RAMP.red[1] : ok ? RAMP.red[0] : RAMP.ink[1], on ? RAMP.gold[3] : ok ? RAMP.gold[2] : RAMP.ink[3]); dsKey(x + 12, y + 14, ok);
    ptext('QWE'[i], x + 24, y + 24, 16, ok ? RAMP.gold[3] : RAMP.paper[0], 'center', sm); ptext(sk.name, x + 40, y + 24, 16, ok ? RAMP.paper[3] : RAMP.paper[0], 'left', sm);
    if (sk.cost) { gourd(x + 232, y + 14, ok, false); ptext(`${sk.cost}`, x + 228, y + 24, 16, ok ? RAMP.gold[3] : '#FF9A7A', 'right', sm); } else ptext('Miễn phí', x + 252, y + 24, 14, RAMP.grn[3], 'right', sm);
    ppara(sk.desc, x + 16, y + 47, 236, 13, ok ? RAMP.paper[2] : RAMP.paper[0], 17, { k: 1, bold: false, rim: null });
    region(x, y, 264, 84, () => chooseSkill(u, i));
  });
  else ptext(b.phase === 'player' ? 'Chọn một người còn lượt (bấm vào họ hoặc phím 1–4)' : 'Địch đang ra đòn...', 660, 616, 17, RAMP.paper[1], 'center', sm);
  const host = allies().find(x => x.key === 'host');
  SYS.forEach((s, i) => { const x = 252 + i * 204, y = 664, ok = host && !host.dead && b.se >= s.cost && !(s.id === 'relief' && b.reliefUsed) && b.phase === 'player', on = b.pendSys === s.id || (s.id === 'scan' && b.scanned) || (s.id === 'hack' && b.hack);
    pbox(x, y, 196, 46, on ? RAMP.sys[1] : RAMP.sys[0], on ? RAMP.sys[3] : ok ? RAMP.sys[2] : RAMP.sys[1]);
    ptext(`${s.k}  ${s.name}`, x + 14, y + 23, 15, ok || on ? RAMP.sys[3] : '#6FA0AC', 'left', sm); ptext(`${s.cost}`, x + 180, y + 23, 15, ok ? RAMP.sys[2] : '#6FA0AC', 'right', sm);
    region(x, y, 196, 46, () => useSys(s.id)); });
  const left = allies().filter(x => !x.dead && !x.acted).length, pl = b.phase === 'player' && !b.over;
  ctx.imageSmoothingEnabled = false; ctx.drawImage(dsGong(pl, pl && !left), 1076, 576, 192, 136); ptext(pl ? 'Kết thúc lượt' : 'Lượt địch', 1172, 616, 13, RAMP.paper[3], 'center');
  if (pl) { ptext('phím Space', 1172, 648, 14, RAMP.paper[2], 'center', sm); ptext(left ? `Còn ${left} chưa đánh` : 'Cả đội đã đánh', 1172, 676, 15, RAMP.gold[3], 'center', sm); }
  region(1076, 574, 192, 136, endTurn);
}
function drawOver() {
  const b = state.b, sm = { k: 1, bold: true, rim: null }; ui = []; ctx.fillStyle = 'rgba(13,11,20,0.62)'; ctx.fillRect(0, 0, W, H);
  if (b.over === 'win') {
    const T = b.tally, k = clamp((b.overT - 0.8) / 1.2, 0, 1), lines = [];
    lines.push(`Khí Vận +${Math.round(T.kv * k)}${T.q === 'done' ? ' (có thưởng nhiệm vụ)' : ''}`);
    if (T.gens) lines.push(`Kinh nghiệm +${Math.round(T.xp * k)} cho mỗi tướng ra trận`); else lines.push('Chưa có tướng nào để nhận kinh nghiệm');
    lines.push(`Nhiệm vụ oái oăm: ${T.q === 'done' ? 'XONG' : 'hỏng'}`);
    if (T.fire) lines.push(T.saved ? `Kho lúa cứu kịp: đã cộng ${tune.granaryReward} Khí Vận` : 'Kho lúa cháy mất một góc');
    T.found.forEach(s => lines.push(s)); T.ups.forEach(s => lines.push(s)); if (T.capped.length) lines.push(...wrap(`${T.capped.join(', ')}: chạm trần cấp Ký chủ (Lv ${state.hostLv}), kinh nghiệm thừa được giữ`, 520, 18, PXF));
    const h = 158 + lines.length * 30, y = Math.round((H - h) / 2);
    dsGrand(340, y, 600, h, RAMP.ink[2], RAMP.gold[2], 'crown'); ptext('THẮNG', W / 2, y + 44, 22, RAMP.gold[3], 'center');
    lines.forEach((l, i) => ptext(l, W / 2, y + 94 + i * 30, 18, i >= 3 ? RAMP.gold[3] : RAMP.paper[2], 'center', sm));
    pbox(W / 2 - 120, y + h - 60, 240, 46, RAMP.red[1], RAMP.gold[2]); ptext('Tiếp tục (Enter)', W / 2, y + h - 37, 17, RAMP.paper[3], 'center', sm);
    region(W / 2 - 120, y + h - 60, 240, 46, afterWin);
  } else {
    dsGrand(340, 214, 600, 272, RAMP.ink[2], RAMP.red[2], 'crown'); ptext('CẢ ĐỘI GỤC', W / 2, 262, 22, '#FF9A7A', 'center');
    ptext('Thua không mất tướng, cấp, di vật hay trang bị.', W / 2, 308, 17, RAMP.paper[2], 'center', sm);
    pbox(380, 332, 520, 50, RAMP.red[1], RAMP.gold[2]); ptext(b.opt.boss === 2 ? '1. Đánh lại chặng 2 (được xếp lại đội, mất nhiệm vụ oái oăm)' : b.opt.first ? '1. Đánh lại ngay' : '1. Đánh lại ngay (mất nhiệm vụ oái oăm)', W / 2, 357, 17, RAMP.paper[3], 'center', sm); region(380, 332, 520, 50, () => retry(false));
    pbox(380, 396, 520, 50, RAMP.ink[1], RAMP.gold[1]); ptext(`2. Về ${state.lastRest.name} nghỉ (hồi đầy${b.opt.boss ? ', đánh lại từ chặng 1' : b.opt.step ? ', địch vẫn ở đó' : ', quái vẫn ở đó'})`, W / 2, 421, 17, RAMP.paper[2], 'center', sm); region(380, 396, 520, 50, () => retry(true));
  }
}

function summonDraw() {
  const m = state.sm, first = 1.4, real = m.troll ? 3.6 : first;
  if (m.t < first) { // the System's half: cyan scan, then its screen snaps shut and nothing moves for a moment
    const t = m.t, calm = t >= 1.1; S32.fill(C(calm ? 0 : 32));
    if (calm) { const n = Math.round(160 * Math.max(0, 1 - (t - 1.1) / 0.18)); for (let x = -n; x < n; x++) { dot(160 + x, 90, C(35)); if (n > 60) dot(160 + x, 91, C(34)); } }
    else {
      for (let i = 0; i < 14; i++) { const y = Math.floor(i * 13 + t * 150) % LH; for (let x = i % 3; x < LW; x += i % 3 ? 3 : 1) dot(x, y, C(33)); }
      for (let k = 0; k < 3; k++) { const R = (t * 60 + k * 26) % 78; for (let q = 0; q < 150; q++) if (q % 6 < 4) dot(160 + Math.cos(q / 150 * TAU) * R, 128 + Math.sin(q / 150 * TAU) * R * 0.3, C(R > 55 ? 33 : 34)); }
      for (let i = 0; i < 80; i++) { const a = i * 2.39, u = (t * 1.1 + i * 0.137) % 1; for (let k = 0; k < 3; k++) dot(160 + Math.cos(a) * (12 + i % 28), 130 + Math.sin(a) * 6 - u * 90 + k, C(k ? 33 : u < 0.5 ? 35 : 34)); }
    }
    showLow(lowImg); if (!calm) { pbox(440, 332, 400, 56, RAMP.sys[0], RAMP.sys[2]); ptext(`ĐANG TRIỆU HỒI... ${Math.min(99, Math.floor(t / first * 140))}%`, W / 2, 360, 20, RAMP.sys[3], 'center', SM); }
  } else { // Văn Lang's half: the wooden block comes down once
    const showGa = m.troll && m.stamps < 2, key = showGa ? 'ga' : m.key, since = m.t - (showGa ? first : real);
    drawDusk([], 0.45);
    if (since >= 0) {
      const jolt = since < 0.24 ? (Math.floor(since * 30) & 1 ? 4 : -4) * (since < 0.12 ? 2 : 1) : 0, x = 460, y = 144 + jolt;
      dsGrand(x, y, 360, 500, RAMP.ink[2], RAMP.gold[2], 'card'); ctx.fillStyle = RAMP.gold[1]; ctx.fillRect(x + 16, y + 16, 328, 256); uiPic(CARD(), x + 20, y + 20); uiPic(dsBird(true, true), x + 20, y + 28); uiPic(dsBird(false, true), x + 236, y + 28);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 20, y + 20, 320, 248); ctx.clip(); uiFig(key, x + 180, y + 244, breath(m.t)); ctx.restore();
      ptext(key === 'ga' ? 'Gà Trống' : HEROES[key].name, W / 2, y + 306, 18, RAMP.gold[3], 'center');
      const role = key === 'ga' ? 'Gà' : HEROES[key].role; pbox(W / 2 - 68, y + 334, 136, 40, RAMP.red[1], RAMP.red[2]); ptext(role, W / 2, y + 354, 16, RAMP.paper[3], 'center', SM);
      ppara(HERO_QUOTE[key], W / 2, y + 404, 316, 17, RAMP.paper[2], 24, { ...SMN, al: 'center' });
      if (since < 0.06) { ctx.fillStyle = RAMP.paper[3]; ctx.fillRect(x, y, 360, 500); }
    }
    if (m.stamps === 1.5 || (m.troll && m.stamps === 1 && m.t > 2.9)) { ctx.fillStyle = GLITCH; for (let i = 0; i < 7; i++) ctx.fillRect(Math.floor((i * 211 + m.t * 1300) % W / 4) * 4, 40 + i * 96, 120, 4); }
    if (m.t > real + 0.6) ptext('Bấm để tiếp tục', W / 2, 684, 18, RAMP.paper[3], 'center', { k: 1, bold: true });
  }
  drawSys();
  if (m.t > real + 0.6) region(0, 0, W, H, finishSummon);
}

let titleKeys = false; // the full key list is open (H or its button)
function titleGo() { if (!(hasSave() && loadGame())) openIntro(); }
const scenes = {
  intro: {
    update(dt) { state.t += dt; const s = state.intro, p = INTRO.PANELS[s.i]; if (pressed('Escape')) { startGame(); return; } s.t += dt; if (p.update) p.update(s.t, dt); if (pressed('Enter') || pressed('Space') || s.t >= p.time()) introNext(); },
    draw() { const s = state.intro; INTRO.PANELS[s.i].draw(s.t); region(0, 0, W, H, introNext);
      pbox(1112, 648, 148, 52, RAMP.ink[1], RAMP.gold[1]); ptext('Bỏ qua (Esc)', 1186, 674, 15, RAMP.paper[2], 'center', SM); region(1100, 630, 180, 90, startGame); },
  },
  figures: {
    update(dt) { state.t += dt; stage.amb.update(dt); },
    draw() {
      const row1 = ['host', 'giong', 'sontinh', 'caolo', 'chudt', 'ga'], row2 = ['mang', 'khi', 'ran', 'moc'];
      const nm = k => k === 'host' ? 'Ký chủ' : k === 'ga' ? 'Gà Trống' : HEROES[k] ? HEROES[k].name : ENEMIES[k].name;
      const figs = [...row1.map((key, i) => ({ key, x: 28 + i * 52, y: 80 })), ...row2.map((key, i) => ({ key, x: 46 + i * 74, y: 158 }))];
      drawDusk(figs); ptext('Mọi nhân vật', W / 2, 36, 14, RAMP.gold[3], 'center');
      figs.forEach(f => ptext(nm(f.key), f.x * 4, f.y * 4 + 28, 15, RAMP.paper[2], 'center', { k: 1, bold: true }));
    },
  },
  title: { // with a save the big prompt goes on from it, and N starts over
    update(dt) { state.t += dt; stage.amb.update(dt); if (pressed('KeyH')) titleKeys = !titleKeys; if (pressed('Escape')) titleKeys = false; if (hasSave() && pressed('KeyN')) { clearSave(); openIntro(); } else if (pressed('Enter') || pressed('Space')) titleGo(); },
    draw() {
      ttlDraw(state.t);
      ptext('Chương 1 · Quốc vận Văn Lang', W / 2, 190, 17, RAMP.paper[3], 'center', SM);
      if (Math.floor(state.t * 1.6) % 4 < 3) ptext(hasSave() ? 'Bấm Enter hoặc chạm để chơi tiếp' : 'Bấm Enter hoặc chạm để bắt đầu', W / 2, 683, 20, RAMP.gold[3], 'center', { k: 1, bold: true });
      ptext(CONTROLS[3], W / 2, 707, 13, RAMP.paper[0], 'center', SMN);
      { const s = 'ĐANG KHỞI ĐỘNG... WIFI: KHÔNG CÓ', n = Math.min(s.length, Math.floor(state.t * 18)); pbox(56, 600, 368, 60, RAMP.sys[0], RAMP.sys[2]); ptext('HỆ THỐNG v0.1', 72, 618, 13, RAMP.sys[2], 'left', SMN); ptext(s.slice(0, n) + (Math.floor(state.t * 2) % 2 ? '_' : ''), 72, 641, 15, RAMP.sys[3], 'left', { k: 1, bold: true, rim: null }); }
      region(0, 0, W, H, titleGo); if (hasSave()) { pbox(948, 668, 160, 44, RAMP.ink[1], RAMP.gold[0]); ptext('Chơi mới (N)', 1028, 690, 14, RAMP.paper[1], 'center', SM); region(940, 656, 172, 64, () => { clearSave(); openIntro(); }); }
      pbox(1124, 668, 144, 44, RAMP.ink[1], RAMP.gold[0]); ptext('Phím tắt (H)', 1196, 690, 14, RAMP.paper[1], 'center', SM); region(1112, 656, 168, 64, () => { titleKeys = !titleKeys; });
      if (titleKeys) { pbox(140, 516, 1000, 136, RAMP.ink[2], RAMP.gold[1]); CONTROLS.forEach((c, i) => ptext(c, W / 2, 540 + i * 29, 16, RAMP.paper[2], 'center', SMN)); region(140, 516, 1000, 136, () => { titleKeys = false; }); }
    },
  },
  ending: { update: endingUpdate, draw: endingDraw },
  play: { update(dt) { state.t += dt; mapUpdate(dt); }, draw: mapDraw, click: mapClick },
  battle: { update(dt) { battleUpdate(dt); }, draw: battleDraw },
  summon: { update: summonUpdate, draw: summonDraw },
  pause: {
    update() { if (pressed('KeyP') || pressed('Escape') || pressed('Enter')) scene = state.b ? 'battle' : 'play'; },
    draw() { (state.b ? battleDraw : mapDraw)(); ui = []; ctx.fillStyle = 'rgba(13,11,20,0.62)'; ctx.fillRect(0, 0, W, H);
      dsGrand(440, 280, 400, 140, RAMP.ink[2], RAMP.gold[2], 'crown'); ptext('Tạm dừng', W / 2, 330, 20, RAMP.gold[3], 'center'); ptext('P, Esc hoặc chạm để chơi tiếp', W / 2, 382, 17, RAMP.paper[2], 'center', SM);
      region(0, 0, W, H, () => { scene = state.b ? 'battle' : 'play'; }); },
  },
  results: {
    update(dt) { state.t += dt; sysUpdate(dt); if (pressed('Enter')) { reset(); scene = 'title'; setMusic('none'); } },
    draw() {
      const team = ['host', ...state.slots.filter(Boolean)], figs = team.map((key, i) => ({ key, x: Math.round(160 + (i - (team.length - 1) / 2) * 56), y: 124 }));
      drawMapPixels(camera()); ctx.fillStyle = 'rgba(13,11,20,0.82)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = RAMP.ink[1]; ctx.fillRect(280, 488, 720, 20); figs.forEach((f, i) => uiFig(f.key, f.x * 4, f.y * 4, breath(state.t, i)));
      ptext('HẾT CHƯƠNG 1', W / 2, 188, 15, RAMP.gold[3], 'center', { k: 4 });
      ptext(`Ngày ${dayNow()} · ${state.wins} trận thắng · ${state.summons} lần triệu hồi · Ký chủ cấp ${state.hostLv}`, W / 2, 252, 19, RAMP.paper[3], 'center', { k: 1, bold: true });
      figs.forEach(f => ptext(f.key === 'host' ? `Ký chủ Lv ${state.hostLv}` : `${HEROES[f.key].name} Lv ${state.roster[f.key].lv}`, f.x * 4, 524, 15, RAMP.paper[2], 'center', { k: 1, bold: true }));
      dsGrand(320, 560, 640, 112, RAMP.ink[2], RAMP.gold[2], 'zig'); uiPic(dsBird(true), 340, 604); uiPic(dsBird(), 836, 604); ptext('Quốc vận Văn Lang tạm yên.', W / 2, 596, 18, RAMP.paper[2], 'center', SM);
      ptext('Enter hoặc chạm: về màn hình đầu', W / 2, 636, 17, RAMP.gold[3], 'center', SM);
      region(0, 140, W, H - 140, () => { reset(); scene = 'title'; setMusic('none'); });
    },
  },
};
