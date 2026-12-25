// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Triệu hồi: lễ vật, tỉ lệ theo cảnh giới, điềm báo, hiện thân, trang điển tích, mời đích danh.
'use strict';
window.CH1 = window.CH1 || {};
(() => {
  const TIERS = ['SSR', 'SR', 'R'];
  const TIER_COLOR = { SSR: C.gold, SR: '#8fb4ff', R: '#c99a6b' };
  const GIFTS = {
    guom: { n: 'Gươm', d: 'Võ tướng', omen: 'Tiếng trống trận vọng về từ phía sông.' },
    huong: { n: 'Hương', d: 'Thần linh', omen: 'Khói hương bay ngược gió, tụ lại trên bàn thờ.' },
    lua: { n: 'Lúa', d: 'Linh vật, dân dã', omen: 'Lúa ngoài đồng rạp xuống, nhường lối cho ai đó.' },
  };
  // Dùng khi growth.js hoặc dientich.js chưa có.
  const BASE = { thanhgiong: ['SSR', 'huong'], tranhungdao: ['SSR', 'guom'], batrieu: ['SR', 'guom'], kimquy: ['SR', 'huong'], nghe: ['R', 'lua'], datuong: ['R', 'guom'], coctia: ['R', 'lua'] };
  const FIRST = 'nghe';
  const OMEN_TIME = 3, APPEAR_TIME = 1.7; // giây, chỉ là nhịp trình diễn

  const lore = id => CH1.lore?.[id] || {};
  const tierOf = id => CH1.tier?.(id) || BASE[id]?.[0] || 'R';
  const groupOf = id => lore(id).group || BASE[id]?.[1] || 'lua';
  /** Thánh Gióng còn thân trẻ cho tới cảnh giới phá ấn. */
  const sealed = id => id === 'thanhgiong' && state.realm < (CONFIG.giong_free_realm?.value ?? 3);
  const look = id => id === 'thanhgiong' ? (sealed(id) ? 1 : 3) : state.realm; // cảnh giới để chọn hình
  const roleOf = id => id === 'thanhgiong' && !sealed(id) ? 'Đã phá phong ấn' : HEROES[id].role;
  const str = v => Array.isArray(v) ? v.join(' ') : v || '';
  const pct = v => `${Math.round(v * 1000) / 10}%`.replace('.', ',');

  // ---- Luật quay ---------------------------------------------------------------------------
  /** Tỉ lệ phẩm ở một cảnh giới. Luyện Khí không bao giờ có SSR, dù config ghi gì. */
  function odds(realm = state.realm) {
    const SSR = realm < 2 ? 0 : Math.min(1, Math.max(0, tune[`ssr_r${realm}`]));
    const SR = Math.min(1 - SSR, Math.max(0, tune[`sr_r${realm}`]));
    return { SSR, SR, R: 1 - SSR - SR };
  }
  /** Tướng của một phẩm; phẩm trống thì lùi xuống thấp hơn, không bao giờ lên cao hơn. */
  function candidates(tier) {
    for (let i = TIERS.indexOf(tier); i < TIERS.length; i++) {
      const list = POOL.filter(id => tierOf(id) === TIERS[i]);
      if (list.length) return list;
    }
    return [FIRST];
  }
  const weight = (id, gift) => groupOf(id) === gift ? tune.offer_weight : 1;
  /** Cơ hội của từng tướng trong lần quay thường, để ghi lên màn hình và để kiểm. */
  function heroOdds(realm = state.realm, gift = state.gift) {
    const out = Object.fromEntries(POOL.map(id => [id, 0])), o = odds(realm);
    for (const t of TIERS) {
      const list = candidates(t), sum = list.reduce((a, id) => a + weight(id, gift), 0);
      list.forEach(id => { out[id] += o[t] * weight(id, gift) / sum; });
    }
    return out;
  }
  function roll(realm = state.realm, gift = state.gift) {
    const o = odds(realm), r = rng(), tier = r < o.SSR ? 'SSR' : r < o.SSR + o.SR ? 'SR' : 'R';
    const list = candidates(tier);
    let left = rng() * list.reduce((a, id) => a + weight(id, gift), 0);
    for (const id of list) { left -= weight(id, gift); if (left < 0) return id; }
    return list[list.length - 1];
  }
  const pullsLeft = () => Math.max(0, tune.pity_pulls - state.pulls);
  const tierOpen = (id, realm = state.realm) => realm >= 3 || (realm === 2 && tierOf(id) !== 'SSR');
  const invitable = () => POOL.filter(canInvite); // thứ tự thẻ, cũng là thứ tự phím 1, 2, 3...
  /** Mời đích danh được tướng này ngay bây giờ không. */
  const canInvite = id => POOL.includes(id) && pullsLeft() === 0 && tierOpen(id);

  function welcome(id) { // vào đội, hoặc trùng: +1 sao và +hảo cảm
    const had = !!state.owned[id], before = had ? state.owned[id].hao : 0;
    const notes = [join(id)], o = state.owned[id];
    if (had) {
      if (o.hao === before) CH1.gainHao?.(id, tune.hao_dup); // join bọc ngoài đã cộng thì thôi
      if (o.hao !== undefined) notes.push(o.hao === before ? `Hảo cảm đã đủ ${o.hao}` : /hảo cảm/i.test(notes[0]) ? `nay là ${o.hao}` : `Hảo cảm +${o.hao - before}, nay là ${o.hao}`);
    } else {
      if (o.hao !== undefined) notes.push(`Hảo cảm ${o.hao}`);
      if (!state.team.includes(id)) notes.push('Đội đang đủ người, vào Đội hình để xếp');
    }
    return { note: notes.join(' · '), dup: had };
  }
  function present(id) {
    state.reveal = { id, ...welcome(id), t: 0, phase: 'omen' };
    state.invite = false;
    tone(110, .5, 'triangle'); tone(165, .8, 'triangle', .2);
  }
  summon = function () {
    if (state.points < summonCost()) return;
    state.points -= summonCost(); state.pulls++; state.summons++;
    present(state.summons === 1 ? FIRST : roll());
  };
  choose = function (id) {
    if (!canInvite(id)) return;
    state.pulls = 0; present(id);
  };

  function nextPhase(r) {
    r.t = 0;
    if (r.phase === 'omen') { r.phase = 'appear'; const f = { SSR: 523, SR: 440, R: 330 }[tierOf(r.id)]; tone(f, .3, 'triangle'); tone(f * 1.5, .7, 'triangle', .2); }
    else r.phase = 'lore';
  }
  const baseUpdate = updatePlay;
  updatePlay = function (dt) {
    baseUpdate(dt);
    const r = state.reveal;
    if (state.mode !== 'summon' || !r) return;
    if (r.phase === 'omen' && r.t >= OMEN_TIME) nextPhase(r);
    if (r.phase === 'appear' && r.t >= APPEAR_TIME && !r.slam) { // tên hiện ra: phẩm cao thì vang hơn
      r.slam = true;
      const f = { SSR: [131, 523, 659, 784], SR: [131, 440, 554], R: [131, 330] }[tierOf(r.id)];
      f.forEach((q, i) => tone(q, i ? .9 : .35, 'triangle', i ? .14 : .3));
    }
  };

  // ---- Vẽ ----------------------------------------------------------------------------------
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => 1 - (1 - clamp(v)) ** 3;
  function lines(s, w, size) {
    ctx.font = `${size}px ${FONT}`;
    const out = []; let cur = '';
    for (const word of s.split(/\s+/)) {
      const next = cur ? cur + ' ' + word : word;
      if (cur && ctx.measureText(next).width > w) { out.push(cur); cur = word; } else cur = next;
    }
    if (cur) out.push(cur);
    return out;
  }
  /** Viết đoạn văn trong khung, tự thu chữ cho vừa; trả về y ngay dưới đoạn. */
  function para(s, x, y, w, maxH, size, c, align = 'left', min = 14) {
    let ls = lines(s, w, size);
    while (size > min && ls.length * size * 1.4 > maxH) ls = lines(s, w, --size);
    ls.forEach((l, i) => text(l, x, y + (i + .5) * size * 1.4, size, c, align));
    return y + ls.length * size * 1.4;
  }
  function figure(id, cx, cy, w, h) { // ảnh đã duyệt trong khung, chưa có thì hình vẽ tạm
    if (CH1.portrait?.(ctx, id, look(id), cx - w / 2, cy - h / 2, w, h)) {
      ctx.strokeStyle = TIER_COLOR[tierOf(id)]; ctx.lineWidth = 4; ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    } else drawFigure(ctx, id, cx, cy, Math.min(w, h) / 112, look(id));
  }
  // Ảnh cả người cho cảnh hiện thân; CH1.portrait chỉ cắt quanh mặt.
  const ART = { tranhungdao: 'tran-hung-dao', batrieu: 'ba-trieu', nghe: 'nghe', kimquy: 'than-kim-quy', thanhgiong: 'thanh-giong', giongnho: 'thanh-giong-sealed', datuong: 'da-tuong', coctia: 'coc-tia' };
  const art = Object.fromEntries(Object.entries(ART).map(([k, f]) => { const i = new Image(); (CH1.nap || ((m, u) => { m.src = u; }))(i, `assets/${f}.webp`); return [k, i]; }));
  function fullArt(id, cx, cy, w, h, t) {
    const x = cx - w / 2, y = cy - h / 2, img = art[sealed(id) ? 'giongnho' : id];
    if (!(CH1.anim?.has(id, state.realm) && CH1.anim.summon(ctx, id, x, y, w, h, t))) {
      if (!img?.naturalWidth) return figure(id, cx, cy, w * .8, h * .8);
      const z = 1 + .07 * (1 - ease(t / 5)), sw = img.naturalWidth / z, sh = sw * h / w; // ống kính lùi chậm
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
    }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = TIER_COLOR[tierOf(id)]; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
  }
  function fitText(s, x, y, w, size, c) { // một dòng, thu chữ cho vừa bề rộng
    while (size > 12 && lines(s, w, size).length > 1) size--;
    text(s, x, y, size, c);
  }
  function giftIcon(k, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ln = (pts, c, w) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
    if (k === 'guom') { ln([[-18, 18], [20, -20]], C.ink, 9); ln([[-18, 18], [20, -20]], '#cfd3d6', 5); ln([[-16, 4], [-4, 16]], C.gold, 5); }
    else if (k === 'huong') { for (const d of [-9, 0, 9]) { ln([[d * .5, 12], [d, -14]], C.red, 3); ln([[d, -14], [d, -16]], C.gold, 5); } ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(16, 10); ctx.lineTo(11, 24); ctx.lineTo(-11, 24); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke(); }
    else { ln([[-6, 24], [-2, 0], [10, -20]], C.green, 3.5); for (let i = 0; i < 5; i++) for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-2 + i * 3 + d * 6, 2 - i * 6, 3.4, 6.5, d * .7, 0, 7); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); } }
    ctx.restore();
  }
  function night(glow, power, x = W / 2, y = 300, tint = 0) { // nền đêm; tint 0..1: màu phẩm lộ dần
    clear('#141a33');
    for (const [col, a] of [['#8f9bc4', 1 - tint], [glow, tint]]) {
      const g = ctx.createRadialGradient(x, y, 20, x, y, 470);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(20,26,51,0)');
      ctx.save(); ctx.globalAlpha = power * a; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
    }
  }
  function frame2() { ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.strokeRect(10, 10, W - 20, H - 20); }
  function rays(x, y, len, n, color, alpha, turn) { // tia sáng xòe quanh một tâm
    ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    for (let i = 0; i < n; i++) { ctx.rotate(Math.PI * 2 / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, -len * .06); ctx.lineTo(len, len * .06); ctx.fill(); }
    ctx.restore();
  }
  function advanceAnywhere(fn) { buttons.push({ x: 0, y: 0, w: W, h: H, fn, primary: true }); }

  // Vật báo hiệu theo nhóm của người sắp tới, không theo lễ vật đã dâng.
  function omenArt(group, t) {
    ctx.save(); ctx.lineCap = 'round';
    if (group === 'guom') { // cờ trận và vòng trống
      for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; ctx.globalAlpha = (1 - k) * .7; ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(W / 2, 300, 60 + k * 330, 26 + k * 130, 0, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = clamp(t);
      for (let i = 0; i < 6; i++) { const x = 170 + i * 188, y = 150 + (i % 2) * 34; ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, 440); ctx.stroke(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y + 10 + Math.sin(t * 4 + i) * 12, x + 78, y + 22); ctx.quadraticCurveTo(x + 40, y + 40 + Math.sin(t * 4 + i) * 10, x, y + 56); ctx.fill(); }
    } else if (group === 'huong') { // khói hương cuộn lên
      for (let i = 0; i < 7; i++) { ctx.globalAlpha = .55 * clamp(t * 1.2 - i * .12); ctx.strokeStyle = i % 2 ? '#f4ecd8' : '#e8cf8e'; ctx.lineWidth = 7; ctx.beginPath(); for (let y = 440; y > 90; y -= 14) { const x = W / 2 + (i - 3) * 34 + Math.sin(y * .017 + t * 1.5 + i) * (460 - y) * .24; y === 440 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.globalAlpha = 1; giftIcon('huong', W / 2, 410, 2.4);
    } else { // lúa rẽ lối, đom đóm
      ctx.globalAlpha = clamp(t);
      for (let i = 0; i < 46; i++) { const x = 40 + i * 26.5, off = (x - W / 2) / W, bend = Math.sign(off) * 46 * ease(t / 2) * (1 - Math.abs(off)) + Math.sin(t * 2 + i) * 5; ctx.strokeStyle = i % 3 ? '#8f9a45' : '#6b7a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, 470); ctx.quadraticCurveTo(x, 390, x + bend, 330 + (i * 37) % 40); ctx.stroke(); ctx.fillStyle = C.gold; ctx.beginPath(); ctx.ellipse(x + bend, 328 + (i * 37) % 40, 5, 13, bend * .02, 0, 7); ctx.fill(); }
      for (let i = 0; i < 16; i++) { ctx.globalAlpha = .4 + .4 * Math.sin(t * 2 + i * 2); ctx.fillStyle = '#ffe48a'; ctx.beginPath(); ctx.arc(120 + (i * 271) % 1040, 130 + (i * 97) % 220 + Math.sin(t + i) * 12, 4, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  function omenScreen(r) { // không tên, không ảnh; màu phẩm chỉ lộ ở nửa sau
    const k = clamp(r.t / OMEN_TIME), show = clamp((k - .5) / .4), tier = tierOf(r.id), g = groupOf(r.id);
    night(TIER_COLOR[tier], .3 + .5 * k, W / 2, 300, show);
    if (show > 0) {
      if (tier !== 'R') rays(W / 2, 300, 760, tier === 'SSR' ? 16 : 9, TIER_COLOR[tier], .16 * show, r.t * .25);
      const w = { SSR: 210, SR: 130, R: 70 }[tier] * ease(show), b = ctx.createLinearGradient(W / 2 - w, 0, W / 2 + w, 0); // cột sáng dựng lên
      b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(.5, TIER_COLOR[tier]); b.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save(); ctx.globalAlpha = .75 * show; ctx.fillStyle = b; ctx.fillRect(W / 2 - w, 0, w * 2, 470); ctx.restore();
    }
    omenArt(g, r.t);
    ctx.fillStyle = '#0d1124'; ctx.fillRect(0, 480, W, 240); frame2();
    box(W / 2 - 90, 34, 180, 48, '#0d1124', C.gold, 3); text('Điềm báo', W / 2, 59, 28, C.gold);
    ctx.save(); ctx.globalAlpha = clamp(r.t / .6);
    para(str(lore(r.id).omen) || GIFTS[g].omen, W / 2, 516, 1120, 110, 27, C.white, 'center', 18);
    ctx.restore();
    text('Bấm hoặc Enter để tiếp', W / 2, 676, 17, '#c9c2ae');
    advanceAnywhere(() => nextPhase(r));
    skipButton(r);
  }
  function skipButton(r) { btn(1100, 650, 150, 44, 'Bỏ qua', () => { r.phase = 'lore'; r.t = 0; }, { size: 18, key: 1 }); }

  // Động tác hiện thân. k chạy 0..1; back vẽ cảnh sau lưng.
  const MOTION = {
    nghe: k => { // phóng qua cổng, đáp xuống rồi rùng bờm
      const j = clamp(k / .6), land = clamp((k - .6) / .4);
      return { dx: -620 * (1 - ease(j)), dy: -36 * Math.sin(j * Math.PI), rot: Math.sin(land * 22) * .07 * (1 - land), sy: 1 - .16 * Math.sin(land * Math.PI) * (1 - land) };
    },
    kimquy: k => ({ dy: 220 * (1 - ease(k)), alpha: clamp(k * 2.5), back: 'water' }), // chậm rãi nổi lên từ mặt nước
    batrieu: k => ({ dx: 680 * (1 - ease(k)), dy: -Math.abs(Math.sin(k * 17)) * 24 * (1 - k), back: 'dust' }), // voi xông tới, chân nện đất
    tranhungdao: k => ({ s: .72 + .28 * ease(k), alpha: clamp(k * 2), back: 'stakes' }), // bước ra điềm tĩnh, cọc dựng sau lưng
    thanhgiong: k => ({ s: .34 + .66 * ease((k - .25) / .75), dy: 110 * (1 - ease((k - .25) / .75)), back: 'fire' }), // vươn vai lớn bổng
    giongnho: k => ({ s: .7, dy: 54 + 26 * (1 - ease((k - .4) / .6)), alpha: clamp(k * 2), back: 'bamboo' }), // đứa trẻ ngồi yên, rồi ngẩng lên
    datuong: k => { // bước chậm, nặng; dừng lại rồi cúi chào, không nói thừa
      const go = clamp(k / .65), bow = clamp((k - .7) / .3);
      return { dx: -420 * (1 - go), dy: -Math.abs(Math.sin(go * Math.PI * 3)) * 9, rot: Math.sin(bow * Math.PI) * .07, back: 'dust' };
    },
    coctia: k => { // ba cú nhảy tới, phồng mình nghiến răng thì mưa đổ
      const go = clamp(k / .66), hop = (go * 3) % 1, puff = clamp((k - .66) / .34);
      return { dx: 540 * (1 - go), dy: go < 1 ? -40 * Math.sin(hop * Math.PI) : 0, s: 1 + .13 * Math.sin(puff * Math.PI), rot: Math.sin(puff * 30) * .025 * (1 - puff), back: 'rain' };
    },
  };
  function backdrop(kind, k, t) {
    ctx.save(); ctx.lineCap = 'round';
    if (kind === 'water') for (let i = 0; i < 5; i++) { ctx.globalAlpha = .75 - i * .12; ctx.strokeStyle = '#6fc6c0'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(W / 2, 452, 150 + i * 80 + Math.sin(t * 2 + i) * 8, 16 + i * 9, 0, 0, 7); ctx.stroke(); }
    else if (kind === 'dust') for (let i = 0; i < 26; i++) { const a = (k * 1.4 + (i * 7 % 26) / 26) % 1; ctx.globalAlpha = (1 - a) * .32 * (1 - k * .7); ctx.fillStyle = i % 2 ? '#c9a98a' : '#8f7a66'; ctx.beginPath(); ctx.ellipse(W / 2 - 260 + (i * 211) % 620, 496 - a * (40 + (i * 37) % 60), 18 + a * 46, 9 + a * 24, 0, 0, 7); ctx.fill(); }
    else if (kind === 'stakes') for (let i = 0; i < 12; i++) { const x = 130 + i * 93, h = (130 + (i * 53) % 90) * ease(k * 1.8 - Math.abs(i - 5.5) * .1); if (h < 2) continue; ctx.fillStyle = '#6e4526'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 11, 500); ctx.lineTo(x + 7, 500 - h); ctx.lineTo(x + 13, 500); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (kind === 'bamboo') for (let i = 0; i < 12; i++) { // lũy tre làng, lặng gió
      const x = 90 + i * 100, sway = Math.sin(t * .9 + i) * 7, top = 130 + (i * 67) % 90; ctx.globalAlpha = .75 * clamp(k * 2); ctx.strokeStyle = i % 2 ? '#4f7a4a' : '#3f6b45'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(x, 500); ctx.quadraticCurveTo(x, 300, x + sway, top); ctx.stroke(); ctx.lineWidth = 5;
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(x + sway * .6, top + 30 + j * 50); ctx.lineTo(x + sway + (j % 2 ? -34 : 34), top + 50 + j * 50); ctx.stroke(); }
    } else if (kind === 'rain') { // nghiến răng xong trời mới mưa
      const wet = clamp((k - .7) / .3); ctx.strokeStyle = '#9fc4e8'; ctx.lineWidth = 3; ctx.globalAlpha = .6 * wet;
      for (let i = 0; i < 70; i++) { const x = 30 + (i * i * 31 + i * 89) % 1220, y = 20 + ((i * 163 + t * 620) % 440); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke(); }
      ctx.globalAlpha = .55 * clamp(k * 1.6); ctx.fillStyle = '#5b6685';
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 130, 40 + (i % 2) * 18, 105, 34, 0, 0, 7); ctx.fill(); }
    } else if (kind === 'fire') for (let i = 0; i < 15; i++) { const h = (90 + (i * 71) % 110) * ease(k * 1.4) * (.85 + .15 * Math.sin(t * 6 + i * 2)), x = 290 + i * 50; ctx.globalAlpha = .85; ctx.fillStyle = i % 2 ? '#d9622b' : C.gold; ctx.beginPath(); ctx.moveTo(x - 30, 500); ctx.quadraticCurveTo(x - 24, 500 - h * .5, x + Math.sin(t * 5 + i) * 8, 500 - h); ctx.quadraticCurveTo(x + 24, 500 - h * .5, x + 30, 500); ctx.fill(); }
    ctx.restore();
  }
  const AX = 330, AY = 340, AW = 384, AH = 576; // khung ảnh hiện thân
  function appearScreen(r) {
    const k = clamp(r.t / APPEAR_TIME), id = r.id, tier = tierOf(id), after = r.t - APPEAR_TIME, col = TIER_COLOR[tier];
    const m = { dx: 0, dy: 0, s: 1, sy: 1, rot: 0, alpha: 1, back: '', ...(MOTION[sealed(id) ? 'giongnho' : id] || (q => ({ dy: 60 * (1 - ease(q)), alpha: clamp(q * 2) })))(k) };
    const shake = after > 0 && after < .35 ? { SSR: 9, SR: 5, R: 2 }[tier] * (1 - after / .35) : 0;
    ctx.save(); ctx.translate(Math.sin(r.t * 90) * shake, Math.cos(r.t * 70) * shake);
    night(col, .9, AX, AY, 1);
    rays(AX, AY, 1100, { SSR: 18, SR: 12, R: 8 }[tier], col, (tier === 'SSR' ? .2 : .11) * ease(k), r.t * .12);
    ctx.fillStyle = '#0d1124'; ctx.fillRect(-20, 610, W + 40, 130);
    ctx.save(); if (m.back !== 'rain') ctx.translate(['water', 'fire', 'dust'].includes(m.back) ? AX - W / 2 : 0, 110); // nước, lửa, bụi quanh chân tranh
     backdrop(m.back, k, r.t); ctx.restore();
    const shade = ctx.createLinearGradient(520, 0, 760, 0); shade.addColorStop(0, 'rgba(13,17,36,0)'); shade.addColorStop(1, 'rgba(13,17,36,.86)');
    ctx.save(); ctx.globalAlpha = clamp(after / .3); ctx.fillStyle = shade; ctx.fillRect(520, -20, W, H + 40); ctx.restore();
    if (after > 0 && after < .8) { ctx.save(); ctx.globalAlpha = 1 - after / .8; ctx.strokeStyle = col; ctx.lineWidth = 16 * (1 - after / .8) + 2; ctx.beginPath(); ctx.ellipse(AX, 610, 200 + after * 900, 40 + after * 170, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.globalAlpha = m.alpha;
    ctx.translate(AX + m.dx, AY + m.dy); ctx.rotate(m.rot); ctx.scale(m.s, m.s * m.sy);
    fullArt(id, 0, 0, AW, AH, r.t); ctx.restore();
    for (let i = 0; i < { SSR: 46, SR: 24, R: 10 }[tier]; i++) { // tàn sáng bay lên, phẩm cao thì dày
      const a = (r.t * (.16 + i % 5 * .04) + i * .137) % 1;
      ctx.globalAlpha = (1 - a) * .9 * k; ctx.fillStyle = i % 3 ? col : '#fff3c4';
      ctx.beginPath(); ctx.arc(AX - 330 + (i * 97) % 660 + Math.sin(r.t * 2 + i) * 14, 640 - a * 620, 2 + i % 3, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (after >= 0) {
      const inn = ease(after / .35), x = 610;
      ctx.save(); ctx.globalAlpha = inn; ctx.translate(60 * (1 - inn), 0);
      box(x, 128, 34 + tier.length * 24, 48, '#0d1124', col, 4); text(tier, x + 17 + tier.length * 12, 153, 32, col);
      ctx.font = `68px ${FONT}`; const size = Math.min(68, 68 * 590 / ctx.measureText(HEROES[id].name).width);
      text(HEROES[id].name, x, 232, size, col, 'left');
      para(str(lore(id).title) || roleOf(id), x, 280, 590, 64, 23, '#e3cf9d');
      ctx.fillStyle = col; ctx.fillRect(x, 352, 590 * ease(after / .7), 3);
      ctx.restore();
      const line = str((id === 'thanhgiong' && !sealed(id) && lore(id).lineFree) || lore(id).line).trim().replace(/^["“]|["”]$/g, '');
      if (line) { // câu nói hiện từng chữ; dàn dòng theo cả câu để chữ không nhảy
        let left = Math.floor(Math.max(0, after - .3) * 48); ctx.font = `29px ${FONT}`;
        lines(`“${line}”`, 590, 29).slice(0, 5).forEach((l, i) => { text(l.slice(0, Math.max(0, left)), x, 394 + i * 42, 29, C.white, 'left'); left -= l.length; });
      }
    }
    ctx.restore();
    const flash = 1 - r.t / .4; if (flash > 0) { ctx.save(); ctx.globalAlpha = flash * .85; clear('#fff3c4'); ctx.restore(); }
    frame2();
    text('Bấm hoặc Enter để tiếp', 905, 672, 17, '#c9c2ae');
    advanceAnywhere(() => { if (r.t < APPEAR_TIME) r.t = APPEAR_TIME; else nextPhase(r); });
    skipButton(r);
  }

  function loreScreen(r) {
    paper(); header();
    const id = r.id, l = lore(id), tier = tierOf(id), x = 430, w = 780;
    card(id, 60, 92, 330, 450);
    box(410, 92, 820, 450, C.white, C.red, 4);
    text(`${HEROES[id].name} · ${tier}`, x, 122, 28, C.red, 'left');
    let y = para(str(l.title) || roleOf(id), x, 144, w, 32, 21, C.indigo) + 8;
    y = para(str(l.story) || 'Điển tích đang được chép lại.', x, y, w, 210, 20, C.ink) + 12;
    if (l.gear) y = para(`Trang bị: ${str(l.gear)}. ${str(l.gearStory)}`, x, y, w, 72, 18, C.indigo) + 8;
    const wish = str(l.wish) || CH1.wishText?.(id);
    if (wish) para(`Tâm nguyện: ${wish}`, x, y, w, 534 - y, 18, C.green);
    text(r.note, W / 2, 582, r.note.length > 90 ? 19 : 23, C.red);
    const again = state.points >= summonCost() && state.summons > 1;
    btn(360, 626, 260, 62, 'Về bàn lễ', () => { state.reveal = null; }, { key: 1, primary: again, sub: `Còn ${state.points} điểm · phím 1` });
    btn(660, 626, 260, 62, 'Về bản đồ', () => { state.reveal = null; state.mode = 'map'; }, { key: 2, primary: !again, sub: 'phím 2' });
  }

  const stars = n => n ? `${n} sao` : 'chưa có sao';
  /** Hàng tướng đã theo; ai chưa tới thì không hiện, cũng không để ô trống. */
  function ownedRow(y) {
    const ids = Object.keys(state.owned).filter(id => id !== 'lacquan'), w = 140, gap = 10, x0 = (W - ids.length * w - (ids.length - 1) * gap) / 2;
    text('Người đã theo ngươi', W / 2, y, 19, C.ink);
    ids.forEach((id, i) => {
      const x = x0 + i * (w + gap), o = state.owned[id], tier = tierOf(id), hao = CH1.hao ? CH1.hao(id) : o.hao;
      box(x, y + 16, w, 192, C.indigo, TIER_COLOR[tier], 4);
      figure(id, x + w / 2, y + 66, 90, 90);
      box(x + 4, y + 20, 38, 21, '#141a33', TIER_COLOR[tier], 2); text(tier, x + 23, y + 31, 15, TIER_COLOR[tier]);
      fitText(HEROES[id].name, x + w / 2, y + 129, w - 10, 20, C.white);
      text(stars(o.star), x + w / 2, y + 157, 18, '#ffd76a');
      if (hao !== undefined) text(`Hảo cảm ${hao}`, x + w / 2, y + 184, 18, '#e3cf9d');
    });
  }
  /** Chọn theo điềm báo: người chưa có chỉ hiện câu gợi và phẩm. */
  function inviteScreen() {
    paper(); header();
    text('Nghe điềm báo, tự chọn một người', W / 2, 92, 30, C.red);
    const ids = invitable(), cols = Math.min(4, Math.ceil(ids.length / 2) || 1), w = 290, h = 222, gap = 14;
    ids.forEach((id, i) => {
      const row = Math.floor(i / cols), inRow = Math.min(cols, ids.length - row * cols), x = (W - inRow * w - (inRow - 1) * gap) / 2 + (i % cols) * (w + gap), y = 118 + row * (h + gap);
      const o = state.owned[id], tier = tierOf(id), omen = str(lore(id).omen) || GIFTS[groupOf(id)].omen;
      box(x, y, w, h, '#141a33', TIER_COLOR[tier], 5);
      ctx.save(); ctx.beginPath(); ctx.rect(x + 3, y + 3, w - 6, h - 6); ctx.clip(); rays(x + w / 2, y + h, 320, 14, TIER_COLOR[tier], .13, state.t * .05); ctx.restore();
      text(tier, x + 16, y + 26, 24, TIER_COLOR[tier], 'left'); text(`phím ${i + 1}`, x + w - 14, y + 26, 15, '#c9c2ae', 'right');
      if (o) {
        figure(id, x + 62, y + 98, 92, 92);
        fitText(HEROES[id].name, x + 200, y + 84, 160, 21, C.white); fitText(stars(o.star), x + 200, y + 112, 160, 16, '#e3cf9d');
        para(omen, x + w / 2, y + 152, w - 28, 62, 15, '#e3cf9d', 'center', 12);
      } else para(omen, x + w / 2, y + 58, w - 36, 146, 20, C.white, 'center', 15);
      buttons.push({ x, y, w, h, fn: () => choose(id), key: i + 1 });
    });
    text(`${state.realm === 2 ? 'Trúc Cơ mời được R và SR; SSR đợi Kim Đan. ' : ''}Không tốn điểm. Mời xong thì đếm lại từ đầu.`, W / 2, 602, 18, C.ink);
    btn(510, 626, 260, 62, 'Quay lại bàn lễ', () => { state.invite = false; }, { primary: true, sub: 'Enter' });
  }
  function altarScreen() {
    if (state.invite && pullsLeft() === 0 && state.realm > 1) return inviteScreen();
    paper(); header();
    text('Dâng lễ, chờ người đáp lời', W / 2, 90, 32, C.red);
    Object.entries(GIFTS).forEach(([k, g], i) => {
      const x = 130 + i * 345, on = state.gift === k;
      box(x, 114, 330, 122, on ? '#2f3f7d' : '#1b2344', on ? C.gold : C.ink, on ? 6 : 3);
      if (on) { ctx.save(); ctx.beginPath(); ctx.rect(x + 3, 117, 324, 116); ctx.clip(); rays(x + 72, 176, 340, 14, C.gold, .16, state.t * .15); ctx.restore(); }
      giftIcon(k, x + 72, 176 + (on ? Math.sin(state.t * 2.5) * 4 : 0), 2);
      text(g.n, x + 142, 150, 28, on ? '#ffd76a' : C.white, 'left');
      text(g.d, x + 142, 181, 18, '#e3cf9d', 'left');
      text(on ? 'Đang chọn' : `Phím ${i + 1}`, x + 142, 208, 16, on ? '#ffd76a' : '#c9c2ae', 'left');
      buttons.push({ x, y: 114, w: 330, h: 122, key: i + 1, fn: () => { state.gift = k; tone(500 + i * 80, .06); } });
    });
    const o = odds(), first = state.summons === 0;
    text(first ? 'Lần đầu dâng lễ, chắc chắn có người đáp lời.' : 'Lễ vật giúp nhóm đó dễ tới hơn trong cùng phẩm, không đổi tỉ lệ phẩm.', W / 2, 258, 18, C.ink);
    text(`${first ? 'Từ lần sau, ở' : 'Tỉ lệ ở'} ${REALMS[state.realm]}`, 130, 296, 19, C.red, 'left');
    TIERS.forEach((t, i) => {
      const x = 400 + i * 255;
      box(x, 276, 240, 40, '#1b2344', TIER_COLOR[t], 3); ctx.fillStyle = TIER_COLOR[t]; ctx.globalAlpha = .4; ctx.fillRect(x + 2, 278, 236 * o[t], 36); ctx.globalAlpha = 1;
      if (o[t] > 0) { text(t, x + 14, 297, 21, C.white, 'left'); text(pct(o[t]), x + 226, 297, 21, C.white, 'right'); }
      else text(`${t}: mở ở Trúc Cơ`, x + 120, 297, 20, C.white);
    });
    const left = pullsLeft(), need = tune.pity_pulls;
    if (left === 0 && state.realm > 1) {
      box(400, 332, 480, 60, '#ffe9a8', C.red, 5);
      text('Tự chọn một người theo điềm báo', W / 2, 353, 21, C.red); text(`${state.realm === 2 ? 'R và SR' : 'Cả SSR'} · không tốn điểm · phím 4`, W / 2, 377, 15, C.ink);
      buttons.push({ x: 400, y: 332, w: 480, h: 60, key: 4, fn: () => { state.invite = true; } });
    } else {
      const who = state.realm === 1 ? 'một người (từ Trúc Cơ)' : state.realm === 2 ? 'một người R hoặc SR' : 'một người, kể cả SSR';
      text(left === 0 ? `Đã dâng đủ ${need} lần. Lên Trúc Cơ là được tự chọn một người.` : `Dâng lễ thêm ${left} lần nữa thì được tự chọn ${who}.`, 130, 350, 21, C.red, 'left');
      for (let i = 0; i < need; i++) { ctx.beginPath(); ctx.arc(1138 - (need - 1 - i) * 30, 350, 10, 0, 7); ctx.fillStyle = i < state.pulls ? C.gold : C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke(); }
    }
    ownedRow(408);
    const can = state.points >= summonCost();
    btn(360, 626, 260, 62, `Dâng ${GIFTS[state.gift].n}, triệu hồi`, summon, { off: !can, primary: can, sub: can ? `${summonCost()} điểm · Enter` : `Cần ${summonCost()} điểm` });
    btn(660, 626, 260, 62, 'Về bản đồ', () => { state.mode = 'map'; }, { key: 5, primary: !can, sub: 'phím 5' });
  }
  MODES.summon = function () {
    const r = state.reveal;
    if (!r) altarScreen();
    else if (r.phase === 'omen') omenScreen(r);
    else if (r.phase === 'appear') appearScreen(r);
    else loreScreen(r);
  };

  const baseReset = reset;
  reset = function () { baseReset(); state.gift = 'guom'; state.invite = false; };
  CH1.summonRules = { odds, heroOdds, roll, candidates, canInvite, invitable, pullsLeft }; // cho sim/ và kiểm thử
})();
reset();
