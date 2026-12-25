// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Trang bị riêng của tám tướng và đòn cắt gồng của Thánh Gióng. Số nằm ở các khóa gear_* trong config.js.
'use strict';
window.CH1 = window.CH1 || {};
(() => {
  const GEAR = { thanhgiong: 'Tre Sắt', tranhungdao: 'Gươm Sát Thát', batrieu: 'Giáo Voi Trắng', kimquy: 'Vuốt Nỏ Thần', tiendung: 'Gậy và Nón Thần', nghe: 'Lục Lạc Đồng', datuong: 'Móc Voi', coctia: 'Trống Thiên Đình' };
  const cfg = (k, none = 0) => CONFIG[k]?.value ?? none; // khóa chưa có trong config.js thì coi như không tác dụng
  // Tre Sắt chờ phá ấn (khóa giong_free_realm, mặc định Kim Đan); các trang bị khác theo tướng từ đầu.
  CH1.gearOn = id => !!GEAR[id] && (id !== 'thanhgiong' || state.realm >= cfg('giong_free_realm', 3));
  const wields = (u, id) => u.side === 0 && u.id === id && CH1.gearOn(id);
  const pct = v => Math.round(v * 100) + '%';
  // Chữ nổi nằm dưới số sát thương. Không gọi pop() vì pop() rút rng(), làm lệch kết quả trận.
  // Chữ bay lên 40 px; thẻ thấp (đội đông) thì chữ nhỏ hơn và bắt đầu thấp hơn để không chạm tên.
  const tag = (u, str, color = C.gold) => {
    const low = u.h < 120;
    state.battle.pops.push({ x: u.x, y: u.y + (low ? 27 : 16), str, color, size: low || str.length > 14 ? 16 : 20, t: 0 });
  };
  const addLog = msg => { const b = state.battle; if (!b.log.includes(msg)) b.log += ' · ' + msg; };

  const gearStart = startBattle;
  startBattle = function (...args) {
    gearStart(...args);
    const b = state.battle, team = b.units.filter(u => u.side === 0);
    const gains = new Map(team.map(u => [u, []])); // gộp thành một dòng chữ mỗi tướng
    for (const u of team) {
      if (!wields(u, 'nghe')) continue;
      u.shield += Math.round(u.maxhp * tune.gear_nghe_shield);
      gains.get(u).push('Khiên'); addLog(`${GEAR.nghe}: Nghê có khiên`);
    }
    const startRage = (u, v) => {
      if (!u || !v) return;
      u.rage = Math.min(100, u.rage + v);
      if (state.realm >= 3) gains.get(u).push('Nộ +' + v); // trước Kim Đan chưa có tuyệt chiêu để dùng nộ
    };
    // Ba lượt đầu Gióng chỉ được 75 nộ, thiếu đúng phần này để kịp cắt lần gồng đầu.
    startRage(team.find(u => u.id === 'thanhgiong'), cfg('gear_giong_rage'));
    const coc = team.find(u => wields(u, 'coctia')), drum = cfg('gear_trong_rage');
    startRage(coc, drum);
    if (coc && drum && state.realm >= 3) addLog(`${GEAR.coctia}: ${coc.name} có ${drum} nộ`);
    b.satThat = team.some(u => wields(u, 'tranhungdao'));
    if (b.satThat) {
      team.forEach(u => gains.get(u).push('Công +' + pct(tune.gear_thd_atk)));
      addLog(`${GEAR.tranhungdao}: cả đội +${pct(tune.gear_thd_atk)} công, ${tune.gear_thd_turns} lượt`);
    }
    gains.forEach((list, u) => { if (list.length) tag(u, list.join(' · ')); });
  };

  const gearDamage = damage;
  damage = function (from, to, p) {
    const b = state.battle;
    // Mỗi vòng ai cũng đi một lượt, nên đếm theo vòng. Cộng dồn được với Hịch Tướng Sĩ.
    if (b.satThat && from.side === 0 && b.round <= tune.gear_thd_turns) p *= 1 + tune.gear_thd_atk;
    if (to.taunt > 0 && wields(to, 'datuong') && cfg('gear_moc_voi')) {
      p *= 1 - cfg('gear_moc_voi');
      tag(to, GEAR.datuong + ' đỡ bớt'); addLog(`${GEAR.datuong}: giảm ${pct(cfg('gear_moc_voi'))} sát thương`);
    }
    if (!wields(from, 'batrieu') || to.side === 0 || to.row !== 0) return gearDamage(from, to, p);
    const def = to.def;
    to.def = def * (1 - tune.gear_trieu_pierce);
    try { gearDamage(from, to, p); } finally { to.def = def; }
    tag(to, 'Xuyên giáp'); addLog(GEAR.batrieu + ' xuyên giáp');
  };

  let healer = null; // người đang ra chiêu; heal() không cho biết ai hồi
  const gearHeal = heal;
  heal = function (to, v) { gearHeal(to, healer && wields(healer, 'tiendung') ? v * (1 + tune.gear_dung_heal) : v); };

  const gearSkill = useSkill;
  useSkill = function (u, i, target) {
    const b = state.battle, k = skillsOf(u)[i];
    const charging = b.units.filter(f => f.side !== u.side && f.hp > 0 && f.charging);
    const shields = b.units.map(a => a.shield);
    healer = u;
    try { gearSkill(u, i, target); } finally { healer = null; }

    if (wields(u, 'tiendung') && (k.t === 'heal1' || k.t === 'healall')) addLog(`${GEAR.tiendung}: hồi thêm ${pct(tune.gear_dung_heal)}`);
    if (wields(u, 'kimquy') && k.t === 'shield') {
      b.units.forEach((a, n) => {
        const extra = Math.round((a.shield - shields[n]) * tune.gear_quy_shield);
        if (extra > 0) { a.shield += extra; tag(a, 'Khiên dày +' + extra, '#9fd8ff'); }
      });
      addLog(`${GEAR.kimquy}: khiên dày thêm ${pct(tune.gear_quy_shield)}`);
    }
    if (wields(u, 'thanhgiong') && i === 0 && target) sweep(u, k, target);
    if (u.side === 0 && u.id === 'thanhgiong' && k.ult) charging.filter(f => f.hp > 0).forEach(f => cut(u, f)); // trùm chết vì đòn này thì không báo cắt
  };
  // Quét đúng một địch: gọi damage() thẳng, không qua useSkill, nên không tự lặp.
  function sweep(u, k, target) {
    const near = f => (f.row === target.row ? 0 : 10000) + Math.abs(f.y - target.y);
    const next = alive(1 - u.side).filter(f => f !== target).sort((a, b) => near(a) - near(b))[0];
    if (!next || u.hp <= 0) return;
    damage(u, next, k.p * tune.gear_giong_sweep);
    tag(next, GEAR.thanhgiong + ' quét'); addLog(`${GEAR.thanhgiong} quét thêm ${next.name}`);
  }
  // Thánh Gióng đủ thân thì cắt hẳn; chưa đủ thì trùm vẫn gồng, đòn nuốt chỉ yếu đi (index.html nhân swallowCut).
  const cutNeed = () => cfg('giong_cut_hao', 70), giongHao = () => CH1.hao?.('thanhgiong') ?? 100;
  const less = () => pct(1 - cfg('giong_cut_weak', .5));
  function cut(u, boss) {
    const b = state.battle, full = giongHao() >= cutNeed();
    if (full) {
      boss.charging = false; b.warn = '';
      b.log = 'Ngựa Sắt Phun Lửa CẮT GỒNG! Đòn nuốt lần này bị hủy.';
    } else {
      boss.swallowCut = cfg('giong_cut_weak', .5);
      b.log = `Ngựa Sắt Phun Lửa làm đòn nuốt yếu đi ${less()}.`;
      b.warn = `Đòn nuốt yếu đi ${less()} nhưng vẫn tới lượt sau! Thánh Gióng hảo cảm ${giongHao()}, cần ${cutNeed()} mới cắt hẳn.`;
    }
    b.cut = { str: full ? 'CẮT GỒNG!' : `ĐÒN NUỐT YẾU ĐI ${less()}`, big: full ? 84 : 52, at: state.t, x: boss.x, y: boss.y, fromX: u.x, fromY: u.y };
    b.shake = .7; b.timer += .7; // đủ lâu để nhìn thấy
    tone(70, .7, 'sawtooth', .4); tone(660, .3, 'triangle');
    events.push({ type: full ? 'cut' : 'weaken', round: b.round });
  }

  const gearFoe = foeTurn;
  foeTurn = function (u) {
    gearFoe(u);
    const b = state.battle, giong = b.units.find(a => a.side === 0 && a.id === 'thanhgiong' && a.hp > 0);
    if (u.charging && b.warn && giong && state.realm >= 3)
      b.warn = giongHao() >= cutNeed()
        ? `${u.name} đang gồng, lượt sau nuốt cả đội! Ngựa Sắt Phun Lửa của Thánh Gióng cắt được, cần đủ 100 nộ.`
        : `${u.name} đang gồng, lượt sau nuốt cả đội! Ngựa Sắt chỉ giảm ${less()}: Thánh Gióng hảo cảm ${giongHao()}, cần ${cutNeed()} mới cắt hẳn.`;
  };

  // ---- Hiệu ứng cắt gồng: lửa phun từ Thánh Gióng tới trùm, rồi chữ lớn ----------------------
  const CUT_TIME = 1.3;
  function flame(x, y, s, col) {
    ctx.beginPath(); ctx.moveTo(x - 16 * s, y + 18 * s);
    ctx.quadraticCurveTo(x - 24 * s, y - 8 * s, x - 4 * s, y - 34 * s);
    ctx.quadraticCurveTo(x + 2 * s, y - 14 * s, x + 14 * s, y - 22 * s);
    ctx.quadraticCurveTo(x + 24 * s, y + 2 * s, x + 16 * s, y + 18 * s); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  }
  const gearScreen = MODES.battle;
  MODES.battle = function () {
    gearScreen();
    const c = state.battle.cut, t = c ? state.t - c.at : CUT_TIME;
    if (t >= CUT_TIME) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (CUT_TIME - t) / .35);
    const reach = Math.min(1, t / .3);
    for (let i = 0; i <= 12 * reach; i++) {
      const k = i / 12, y = c.fromY + (c.y - c.fromY) * k + Math.sin(i * 2.1 + t * 14) * 14;
      flame(c.fromX + 50 + (c.x - c.fromX - 50) * k, y, .8 + k * .9, i % 2 ? C.gold : C.red);
    }
    if (reach === 1) for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2, r = 50 + 70 * Math.min(1, (t - .3) / .5);
      flame(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 1.1, i % 2 ? C.gold : C.red);
    }
    const size = Math.round(c.big + 50 * Math.max(0, 1 - t / .25));
    text(c.str, W / 2, 200, size, C.red); // đo chữ một lần để đặt font, viền vẽ sau
    ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.strokeText(c.str, W / 2, 200);
    text(c.str, W / 2, 200, size, C.gold);
    ctx.restore();
  };
})();
