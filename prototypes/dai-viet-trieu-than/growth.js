// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Mốc A: phẩm tướng, hảo cảm, tâm nguyện, phong ấn và thẻ tướng.
'use strict';
window.CH1 = window.CH1 || {};

(() => {
  const TIER = { tranhungdao: 'SSR', thanhgiong: 'SSR', batrieu: 'SR', kimquy: 'SR', nghe: 'R', tiendung: 'R', datuong: 'R', coctia: 'R' };
  const PEAK = { SSR: 'Thánh Nhân', SR: 'Kim Tiên', R: 'Địa Tiên' };
  const EDGE = { SSR: '#d99a14', SR: '#22305f', R: '#7a5230' };
  const GEAR = { thanhgiong: 'Tre Sắt', tranhungdao: 'Gươm Sát Thát', batrieu: 'Giáo Voi Trắng',
    kimquy: 'Vuốt Nỏ Thần', tiendung: 'Gậy và Nón Thần', nghe: 'Lục Lạc Đồng', datuong: 'Móc Voi', coctia: 'Trống Thiên Đình' };

  CH1.tier = id => TIER[id] || '';
  const tierMult = id => { const t = CH1.tier(id); return t ? tune['tier_' + t.toLowerCase()] : 1; };

  /** Affinity of an owned hero, filled in on first read. Lạc Quân has none. */
  CH1.hao = id => {
    const o = state.owned[id];
    if (!o || id === 'lacquan') return 100;
    if (o.hao === undefined) o.hao = id === 'tiendung' ? tune.hao_tiendung : tune.hao_new;
    return o.hao;
  };
  CH1.haoFactor = id => id === 'lacquan' ? 1 : tune.hao_floor + (1 - tune.hao_floor) * CH1.hao(id) / 100;
  CH1.gainHao = (id, n) => {
    if (!state.owned[id] || id === 'lacquan') return;
    state.owned[id].hao = Math.min(100, CH1.hao(id) + n);
  };

  // ---- Tâm nguyện ------------------------------------------------------------------------------
  const WISH = { // thứ tự khóa là thứ tự chờ kỳ ngộ
    // event: kỳ ngộ được gọi tới; choice: lựa chọn làm xong ngay khi tướng có trong đội
    nghe: { text: () => 'Cứu dân ở xóm chài' },
    kimquy: { text: () => 'Tìm lẫy nỏ gãy ở kỳ ngộ', event: 'Nỏ gãy của An Dương Vương' },
    tiendung: { text: () => 'Câu cá cùng ông chài', event: 'Ông chài bên bãi sông', choice: 'Câu cùng ông' },
    coctia: { text: () => 'Đưa lương cho dân', event: 'Dân xin lương', choice: 'Đưa lương cho dân' },
    datuong: { text: () => 'Hạ đầu lĩnh, Lạc Quân còn đứng' },
    batrieu: { text: () => `Hạ 2 đầu lĩnh, không ai gục (${state.wishCount}/2)` },
    tranhungdao: { text: () => 'Thắng khi đội ít người hơn địch' },
    thanhgiong: { text: () => `Góp gạo: ${tune.wish_rice_cost} điểm` },
  };
  CH1.wishDone = id => !!state.wish?.[id];
  CH1.wishText = id => WISH[id] ? WISH[id].text() : '';
  CH1.completeWish = id => {
    if (!WISH[id] || !state.owned[id] || CH1.wishDone(id)) return;
    state.wish = state.wish || {};
    state.wish[id] = true;
    CH1.gainHao(id, tune.hao_wish);
    state.notice = `${HEROES[id].name} được toại nguyện: hảo cảm +${tune.hao_wish}` + (state.notice ? ' · ' + state.notice : '');
  };
  /** Title of the event a pending wish needs, so the next kỳ ngộ offers it. */
  CH1.wishEvent = () => {
    const id = Object.keys(WISH).find(k => WISH[k].event && state.team.includes(k) && !CH1.wishDone(k));
    return id ? WISH[id].event : '';
  };
  /** A kỳ ngộ choice was taken: complete the wishes it answers. */
  CH1.onChoice = (event, label) => {
    if (event === WISH.kimquy.event) CH1.completeWish('kimquy');
    for (const [id, w] of Object.entries(WISH))
      if (w.choice && w.event === event && label.startsWith(w.choice) && state.team.includes(id)) CH1.completeWish(id);
  };
  /** Thánh Gióng's wish: rice bought with summon points. */
  CH1.giveRice = () => {
    if (state.points < tune.wish_rice_cost || CH1.wishDone('thanhgiong')) return;
    state.points -= tune.wish_rice_cost;
    CH1.completeWish('thanhgiong');
  };

  // ---- Hooks -----------------------------------------------------------------------------------
  const baseReset = reset;
  reset = function () { baseReset(); state.wish = {}; state.wishCount = 0; };

  const baseStats = heroStats;
  heroStats = function (id) {
    const s = baseStats(id), m = tierMult(id) * CH1.haoFactor(id);
    return { hp: Math.round(s.hp * m), atk: Math.round(s.atk * m), def: Math.round(s.def * m), spd: s.spd };
  };

  const baseJoin = join;
  join = function (id) {
    const had = !!state.owned[id], note = baseJoin(id);
    if (!had) { CH1.hao(id); return note; }
    CH1.gainHao(id, tune.hao_dup);
    return `${note} · hảo cảm +${tune.hao_dup}`;
  };

  const baseEnd = endBattle;
  endBattle = function (win) {
    if (!win) return baseEnd(win);
    const b = state.battle, stage = STAGES[b.key], team = b.units.filter(u => u.side === 0);
    const foes = b.units.filter(u => u.side === 1).length, here = id => team.some(u => u.id === id);
    team.forEach(u => CH1.gainHao(u.id, tune.hao_win));
    baseEnd(win);
    if (state.owned.nghe && stage.name === 'Giải vây xóm chài') CH1.completeWish('nghe');
    if (here('tranhungdao') && team.length < foes) CH1.completeWish('tranhungdao');
    if (here('datuong') && stage.kind === 'elite' && team.some(u => u.id === 'lacquan' && u.hp > 0)) CH1.completeWish('datuong');
    if (here('batrieu') && stage.kind === 'elite' && team.every(u => u.hp > 0) && !CH1.wishDone('batrieu')) {
      state.wishCount = Math.min(2, (state.wishCount || 0) + 1);
      if (state.wishCount >= 2) CH1.completeWish('batrieu');
    }
    if (team.length > 1 && (state.mode === 'map' || state.mode === 'summon')) state.notice += ` · hảo cảm đội +${tune.hao_win}`;
  };

  // ---- Thẻ tướng -------------------------------------------------------------------------------
  function line(s, x, y, size, color, max, align = 'left') {
    ctx.fillStyle = color; ctx.font = `${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y, max);
  }
  function lock(x, y) { // ổ khóa vẽ tay: phong ấn cảnh giới
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 5, y - 2, 4, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = C.gold; ctx.fillRect(x, y - 2, 10, 8); ctx.strokeRect(x, y - 2, 10, 8);
  }
  function figure(id, x, y, w, h) {
    if (CH1.portrait?.(ctx, id, state.realm, x, y, w, h)) return;
    drawFigure(ctx, id, x + w / 2, y + h / 2, Math.min(w, h * .8) / 100, state.realm);
  }
  function facts(id, x, y, w, step, size) {
    const s = heroStats(id), o = state.owned[id], t = CH1.tier(id);
    const gearOff = GEAR[id] && CH1.gearOn && !CH1.gearOn(id);
    let at = y;
    const next = () => (at += step);
    line(HEROES[id].name, x, at, size + 4, C.red, w);
    line(id === 'thanhgiong' ? (state.realm >= tune.giong_free_realm ? 'Đã phá phong ấn thân trẻ' : 'Thân trẻ: còn 55% sức') : HEROES[id].role, x, next(), size - 1, C.ink, w);
    if (t) { lock(x, next()); line(`${REALMS[state.realm]} · đỉnh ${PEAK[t]}`, x + 15, at, size, C.ink, w - 15); }
    else line(`${REALMS[state.realm]} · chủ phong ấn`, x, next(), size, C.ink, w);
    if (id === 'lacquan') line('Chủ tướng: đủ 100% sức', x, next(), size, C.ink, w);
    else {
      line(`Hảo cảm ${CH1.hao(id)} · sức ${Math.round(CH1.haoFactor(id) * 100)}%`, x, next(), size, C.ink, w);
      ctx.fillStyle = '#c9bd9c'; ctx.fillRect(x, at + 9, w, 4);
      ctx.fillStyle = C.red; ctx.fillRect(x, at + 9, w * CH1.hao(id) / 100, 4);
    }
    line(`Máu ${s.hp} · Công ${s.atk} · Thủ ${s.def} · ${o.star} sao`, x, next() + 4, size, C.ink, w);
    if (GEAR[id]) line(`Trang bị: ${CH1.lore?.[id]?.gear || GEAR[id]}${gearOff ? ' (chưa cầm)' : ''}`, x, next() + 4, size, C.indigo, w);
    ctx.font = `${size - 1}px ${FONT}`; // thẻ hẹp: bỏ chữ "Nguyện:" thay vì ép chữ
    const wish = CH1.wishText(id), long = 'Nguyện: ' + wish;
    if (WISH[id]) line(CH1.wishDone(id) ? 'Tâm nguyện: đã toại' : ctx.measureText(long).width > w * 1.06 ? wish : long, x, next() + 4, size - 1, CH1.wishDone(id) ? C.green : C.ink, w);
  }
  card = function (id, x, y, w, h, extra) {
    const t = CH1.tier(id);
    box(x, y, w, h, C.white, EDGE[t] || C.red, t === 'SSR' ? 6 : 4);
    if (w >= 220) {
      if (h >= 260) { figure(id, x + 8, y + 8, w - 16, h - 196); facts(id, x + 14, y + h - 168, w - 28, 22, 14); }
      else { const fw = w < 260 ? 52 : 78; figure(id, x + 6, y + 22, fw, h - 30); facts(id, x + fw + 12, y + 16, w - fw - 18, 21, 13); }
      if (t) { box(x + 4, y + 4, 36, 18, EDGE[t], C.ink, 1); text(t, x + 22, y + 14, 13, C.white); }
    }
    if (extra) extra();
  };
})();
