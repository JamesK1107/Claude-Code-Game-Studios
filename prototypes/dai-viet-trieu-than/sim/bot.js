// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Người máy: nạp SAU các file của game, chạy được cả trong trình duyệt lẫn trong sim/load.js.
// Chỉ bấm nút và phím như người chơi; đọc state để quyết định, không chép luật, không sửa state.
'use strict';
window.BOT = (() => {
  // ---- Tay: bấm đúng nút trên màn --------------------------------------------------------------
  const baseBtn = btn;
  btn = function (x, y, w, h, label, fn, o) { const n = buttons.length; baseBtn(x, y, w, h, label, fn, o); if (buttons.length > n) buttons[buttons.length - 1].label = label; };
  const baseEnd = endBattle; // nhớ kết quả ngay ở trận, vì sau trận có thể là màn thoại chứ chưa phải bản đồ hay màn thua
  endBattle = function (win) { state.battle.done = win; baseEnd(win); };
  let log, opt, stuck;
  const problem = msg => { if (!log.problems.includes(msg)) log.problems.push(msg); };
  const draw = () => scenes[scene].draw();
  const key = code => { draw(); hit.add(code); step(); };
  function clickBtn(b) {
    const x = b.x + b.w / 2, y = b.y + b.h / 2;
    if (x < 0 || y < 0 || x > W || y > H) problem(`Nút nằm ngoài màn hình (màn ${state.mode}, ${Object.keys(state.owned).length} tướng)`);
    const top = [...buttons].reverse().find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
    if (top !== b) problem(`Nút bị nút khác che (màn ${state.mode}, ${Object.keys(state.owned).length} tướng)`);
    click = { x, y }; step();
  }
  const find = part => { draw(); return buttons.find(b => b.label && b.label.startsWith(part)); };
  function press(part, need = true) {
    const b = find(part);
    if (!b) { if (need && state.mode !== 'thoai') problem(`Không bấm được "${part}" ở màn ${state.mode}`); return false; }
    clickBtn(b); return true;
  }

  // ---- Đánh trận -------------------------------------------------------------------------------
  const mit = def => 100 / (100 + def * 2.2);
  const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);
  const expect = (u, t, p) => u.atk * p * (1 + (u.buffT > 0 ? u.buff : 0)) * (u.weakT > 0 ? 1 - (u.weak || .25) : 1) * (u.side ? 1 : 1 + vanTrieu()) * mit(t.def) * 1.05;
  function threat(f, n) { // sức gây hại mỗi lượt, chưa trừ thủ
    if (f.id === 'ngutinh') return f.atk * Math.min(2, n);
    if (f.id === 'hotinh') return f.atk * 1.15;
    if (f.id === 'moctinh') return f.atk * 1.6;
    if (f.id === 'chantinh') return f.atk * (1 + tune.boss_swallow_mult * n) / tune.boss_charge_every;
    return f.atk * (f.id === 'holy' ? 1.25 : 1);
  }
  function options(u) { // mọi nước đi hợp lệ kèm điểm, đơn vị là máu của phe mình
    const b = state.battle, us = alive(0), foes = alive(1), n = us.length, boss = foes.find(f => f.id === 'chantinh');
    const def = sum(us, a => mit(a.def)) / n, total = sum(foes, f => threat(f, n)) * def;
    const dps = sum(us, a => a.atk * 1.2 * .65), rounds = Math.min(6, Math.max(1, sum(foes, f => f.hp) / dps));
    const giong = us.find(a => a.id === 'thanhgiong');
    const cutter = !!(giong && usable(giong, 3) && b.queue.concat(u).includes(giong));
    const charging = !!(boss && boss.charging);
    // Gióng thân (từ giong_cut_hao) thì cắt hẳn; chưa thân thì đòn nuốt vẫn tới, chỉ nhẹ bớt, nên vẫn phải dựng khiên
    const weak = tune.giong_cut_weak ?? 0, cutTo = (state.owned.thanhgiong?.hao ?? 0) >= (tune.giong_cut_hao ?? 0) ? 0 : weak;
    const now = boss?.swallowCut ?? 1; // phần đòn nuốt còn lại lúc này
    const swallow = a => charging ? boss.atk * tune.boss_swallow_mult * mit(a.def) * 1.08 * (cutter && u !== giong ? Math.min(now, cutTo) : now) : 0;
    const incoming = a => swallow(a) + total / n * .8;
    const life = a => a.maxhp * .5 + a.atk * .7 * rounds; // giá của một người còn đứng
    const hurtVal = (t, d) => { d = Math.min(d, t.hp + t.shield); return d * (threat(t, n) * def / Math.max(t.hp, 1) * rounds * .5 + total / dps * .5) + (d >= t.hp + t.shield ? threat(t, n) * def * .5 : 0); };
    const conv = total / dps * .5 + .5;
    const save = (a, v) => { const h = a.hp + a.shield, i = incoming(a); return h < i && h + v >= i ? life(a) : 0; };
    const list = [];
    skillsOf(u).forEach((k, i) => {
      if (!usable(u, i)) return;
      const targets = targetsFor(u, k), front = foes.filter(f => f.row === 0), row = front.length ? front : foes;
      const area = who => sum(who, f => hurtVal(f, expect(u, f, k.p)) + (k.stun && f !== boss ? threat(f, n) * def * (k.t === 'row' ? .6 : 1) : 0));
      if (k.t === 'melee' || k.t === 'any') return targets.forEach(t => list.push({ i, t, v: hurtVal(t, expect(u, t, k.p)) }));
      if (k.t === 'heal1') return targets.forEach(t => { const v = Math.min(u.atk * k.p, t.maxhp - t.hp); list.push({ i, t, v: v * (t.hp < incoming(t) * 1.5 ? 1.6 : 1) + save(t, v) }); });
      let v = 0;
      if (k.t === 'row') v = area(row);
      if (k.t === 'all') v = area(foes);
      if (k.t === 'healall') v = sum(us, a => { const h = Math.min(u.atk * k.p, a.maxhp - a.hp); return h + save(a, h); });
      if (k.t === 'shield') v = sum(us, a => u.atk * k.p * (charging ? 1.4 : boss ? .6 : .8) + save(a, u.atk * k.p));
      if (k.t === 'buff') v = sum(us, a => a.buffT > 1 ? 0 : a.atk * 1.2 * .65 * k.p * 2) * conv;
      if (k.t === 'buffself') v = (u.buffT > 1 ? 0 : u.atk * 1.4 * .65 * k.p * 3 * conv) + Math.min(u.maxhp * .25, u.maxhp - u.hp);
      if (k.t === 'taunt') v = u.atk * k.p * 2 * .9 + (u.hp > u.maxhp * .4 ? total * .25 : 0);
      if (k.t === 'guard') v = u.atk * k.p * .9 + (u.hp > u.maxhp * .4 ? total * .25 : 0);
      if (k.t === 'weaken') v = sum(foes, f => f.weakT > 1 ? 0 : threat(f, n) * def * tune.coctia_weaken * 2);
      if (k.t === 'revive') { const d = b.units.find(x => x.side === 0 && x.hp <= 0); v = life(d) * 1.3; }
      if (u === giong && k.ult && boss) { // để dành tuyệt chiêu cắt gồng
        const pain = part => sum(us, a => { const s = boss.atk * tune.boss_swallow_mult * mit(a.def) * part; return Math.min(s, a.hp + a.shield) + (s >= a.hp + a.shield ? life(a) : 0); });
        if (charging) v += pain(now) - pain(Math.min(now, cutTo));
        else if (foes.some(f => expect(u, f, k.p) < f.hp)) v = 0;
      }
      list.push({ i, t: null, v });
    });
    return list.sort((a, b) => b.v - a.v);
  }
  function playout() { // đánh nốt trận trong state hiện tại (bản sao) bằng chính cách chọn nước của người máy
    const b = state.battle; let g = 0;
    while (scene === 'play' && state.mode === 'battle' && g++ < 30000) { if (b.phase === 'input') { const q = options(b.actor)[0]; useSkill(b.actor, q.i, q.t); } else step(); }
    return b;
  }
  /** Người chơi giỏi (opt.think ván thử mỗi nước): chơi thử tới hết trận trên bản sao rồi chọn nước tốt nhất. */
  function think(u) {
    const list = options(u).filter(o => o.v > 0).slice(0, 3);
    if (list.length < 2) return list[0] || options(u)[0];
    const keep = state, keepSeed = seed, keepScene = scene; keep.event = null;
    for (const o of list) {
      o.score = 0;
      for (let n = 0; n < opt.think; n++) {
        state = structuredClone(keep); seed = (keepSeed ^ Math.imul(n + 1, 0x9E3779B1)) | 0;
        const b = state.battle, first = b.units[keep.battle.units.indexOf(u)];
        useSkill(first, o.i, o.t && b.units[keep.battle.units.indexOf(o.t)]);
        playout();
        const mine = b.units.filter(a => a.side === 0), foe = b.units.filter(a => a.side === 1);
        o.score += sum(foe, f => f.hp) > 0 ? -sum(foe, f => f.hp) / sum(foe, f => f.maxhp) : 1 + .3 * sum(mine, a => a.hp) / sum(mine, a => a.maxhp);
        scene = keepScene;
      }
    }
    state = keep; seed = keepSeed; hit.clear(); click = null; events.length = 0;
    const top = list.slice().sort((a, b) => b.score - a.score)[0]; // chỉ đổi nước khi hơn rõ, vì ít ván thử thì số rất nhiễu
    return top.score - list[0].score > .25 * opt.think ? top : list[0];
  }
  function act(u) { // bấm nút chiêu, rồi bấm mục tiêu nếu cần
    if (opt.quick) return press('Đánh nhanh', false) || key('Enter'); // người chơi chỉ bấm Đánh nhanh
    const best = opt.think && STAGES[state.battle.key].kind === 'boss' ? think(u) : options(u)[0], name = skillsOf(u)[best.i].n;
    if (!press(name)) return press('Đánh nhanh', false) || key('Enter');
    if (best.t && state.battle.phase === 'input') {
      draw();
      const b = buttons.find(q => !q.label && Math.abs(q.y + q.h / 2 - best.t.y) < 2 && Math.abs(q.x + q.w / 2 - best.t.x) < 40);
      if (b) clickBtn(b); else { problem('Không bấm được mục tiêu ' + best.t.name); key('Enter'); }
    }
  }
  function battle() {
    const b = state.battle, st = STAGES[b.key], kind = st.kind || 'tut', team = b.units.filter(u => u.side === 0);
    const f = { kind, hoi: state.hoi ?? 1, x: state.pos.x, month: state.month, realm: state.realm, size: team.length, ratio: Math.round(forecast(st.foes, tune[st.power]) * 100) / 100 };
    const cell = kind !== 'kiep' && kind !== 'tut' && state.map[state.pos.y]?.[state.pos.x], tale = cell?.t === 'truyen' && hoiOf(state.hoi)?.truyen.find(t => t.ten === st.name || t.id === cell.truyen);
    if (tale) f.o = tale.id;
    if (kind === 'boss') Object.assign(f, { power: tune[st.power], raged: state.raged, team: team.map(u => u.id), hao: team.map(u => state.owned[u.id].hao ?? 100),
      giong: team.some(u => u.id === 'thanhgiong'), haoGiong: state.owned.thanhgiong?.hao ?? null, pulls: state.summons, health: sum(team, u => u.hp) / sum(team, u => u.maxhp), perks: Object.keys(state.perks), books: state.books.filter(k => k.on).map(k => k.k + k.g) });
    const boss = b.units.find(u => u.id === 'chantinh');
    const full = sum(team, u => u.maxhp); let low = 1; // máu cả đội lúc thấp nhất
    let guard = 0, was = false, gong = 0, cuts = 0, halves = 0, half = false, swallows = 0, firstDeath = 0;
    while (scene === 'play' && state.battle === b && b.done === undefined) {
      if (state.mode === 'thoai') { talk(); if (state.mode === 'thoai') break; continue; }
      if (state.mode !== 'battle') { problem('Đang đánh thì bị kéo sang màn ' + state.mode); break; }
      if (++guard > 400000 || b.round > 200) { problem(`Trận ${kind} không kết thúc (vòng ${b.round})`); log.hung = true; break; }
      if (boss) {
        if (boss.charging && !was) gong++;
        if (!boss.charging && was) { if (half && boss.hp > 0) { halves++; f.cutAt = b.cut?.at; } else if (b.cut && b.cut.at !== f.cutAt) { cuts++; f.cutAt = b.cut.at; } else if (boss.hp > 0) swallows++; }
        was = boss.charging; half = was && boss.swallowCut !== undefined;
      }
      low = Math.min(low, sum(team, u => Math.max(0, u.hp)) / full);
      if (!firstDeath && team.some(u => u.hp <= 0)) firstDeath = b.round;
      if (b.phase === 'input') act(b.actor); else step();
    }
    delete f.cutAt;
    f.low = low; f.down = team.filter(u => u.hp <= 0).length; f.left = sum(team, u => Math.max(0, u.hp)) / sum(team, u => u.maxhp); talk(); f.win = !!b.done; f.rounds = b.round;
    if (boss) Object.assign(f, { gong, cuts, halves, swallows, firstDeath, bossLeft: boss.hp / boss.maxhp, foesLeft: alive(1).length });
    log.fights.push(f);
    for (const u of b.units) for (const k of ['hp', 'maxhp', 'atk', 'shield', 'rage']) if (!Number.isFinite(u[k])) problem(`${u.id}.${k} = ${u[k]}`);
    return f;
  }
  /** Ước lượng thắng thua trước khi vào: thời gian mình trụ chia thời gian cần để hạ địch. */
  function forecast(foes, p, full = false) {
    const us = state.team.map(id => ({ id, ...heroStats(id) })), n = us.length;
    const hpMul = 1 + (state.perks.mau ? .2 : 0) + (state.perks.khien ? .2 : 0) + (state.perks.hoi ? .25 : 0), atkMul = (1 + (state.perks.cong ? .15 : 0)) * (1 + vanTrieu()) * [0, 1.15, 1.35, 1.55][state.realm];
    const hp = sum(us, u => u.hp * hpMul * (full ? 1 : CH1.health?.(u.id) ?? 1) / mit(u.def));
    const list = foes.map(id => ({ id, ...ENEMIES[id], hp: ENEMIES[id].hp * p * tune.enemy_hp_mult, atk: ENEMIES[id].atk * p * tune.enemy_atk_mult }));
    return hp / sum(list, f => threat(f, n) * .7) / (sum(list, f => f.hp / mit(f.def)) / sum(us, u => u.atk * 1.1 * atkMul));
  }

  // ---- Triệu hồi, đội hình ----------------------------------------------------------------------
  const cost = () => summonCost();
  const invited = () => opt.giong === 'avoid' ? ['tranhungdao', 'batrieu', 'kimquy', 'datuong', 'coctia', 'nghe'] : ['thanhgiong', 'tranhungdao', 'batrieu', 'kimquy', 'datuong', 'coctia', 'nghe'];
  // Trúc Cơ đã mời được R, SR, nhưng mời là mất lượt đếm; người chơi kỹ để dành tới Kim Đan cho SSR.
  const mayInvite = () => state.realm >= 3;
  const wish = () => { const list = invited(); return state.pulls >= tune.pity_pulls && mayInvite() ? list.find(id => !state.owned[id]) || list[0] : null; };
  const canInvite = () => !!wish();
  function reveal2() { // xem hết phần hiện thân rồi ghi lại
    const r = state.reveal; if (!r) return;
    let g = 0; while (state.reveal && state.reveal.phase && state.reveal.phase !== 'lore' && g++ < 5) { if (!press('Bỏ qua', false)) key('Enter'); }
    return r.id;
  }
  function summonScreen() {
    let guard = 0;
    while (state.mode === 'summon' && guard++ < 60) {
      if (state.reveal) { reveal2(); if (state.mode === 'summon' && !press('Về bàn lễ', false)) press('Về bản đồ'); continue; }
      if (canInvite()) { // mời người chưa có, theo thứ tự ưu tiên
        const want = wish(), before = state.pulls;
        if (find('') , buttons.some(b => b.key === 4)) key('Digit4');
        if (state.invite) { key('Digit' + ((CH1.summonRules.invitable?.() || POOL).indexOf(want) + 1)); if (state.reveal && state.reveal.id !== want) problem('Thẻ mời ra người khác với thẻ đã chọn'); if (state.reveal) { log.invites.push({ id: want, month: state.month }); continue; } }
        if (state.pulls === before) { problem('Đủ lượt mà không mời được đích danh'); if (state.invite) press('Quay lại', false); }
      }
      if (state.points >= cost() && !hoard()) {
        const gift = opt.giong === 'seek' ? 'huong' : !state.owned.kimquy && state.owned.batrieu ? 'huong' : 'guom';
        if (state.gift !== undefined && state.gift !== gift) key('Digit' + (gift === 'guom' ? 1 : 2));
        const realm = state.realm, had = Object.keys(state.owned).length;
        key('Enter');
        if (state.reveal) { log.pulls.push({ id: state.reveal.id, realm, n: state.summons, month: state.month, isNew: Object.keys(state.owned).length > had }); continue; }
        problem('Bấm Enter ở bàn lễ mà không quay');
      }
      if (!press('Về bản đồ')) key('Enter');
    }
  }
  // Hệ số lấy từ team-lab.js: ai giúp thắng trùm nhiều hơn chỉ số của mình thì cao hơn 1.
  const WORTH = { kimquy: 1.25, tiendung: 1.1 };
  const power = id => { const s = heroStats(id); return Math.sqrt(s.hp * s.atk) * (id === 'thanhgiong' && state.realm >= 3 ? 1.6 : WORTH[id] || 1); }; // có ngựa sắt cắt gồng thì luôn đáng mang theo
  const bestTeam = () => Object.keys(state.owned).filter(id => id !== 'lacquan' && !(id === 'thanhgiong' && (opt.bench || opt.late && !log.late))).sort((a, b) => power(b) - power(a)).slice(0, tune.team_max - 1);
  function wantBook(id, free) {
    const like = { lacquan: ['atk', 'steal', 'hp'], tranhungdao: ['atk', 'hp', 'steal'], batrieu: ['atk', 'steal', 'hp'], thanhgiong: ['rage', 'atk', 'hp'], nghe: ['hp', 'thorn'], kimquy: ['rage', 'hp', 'atk'], tiendung: ['atk', 'hp', 'rage'], datuong: ['hp', 'thorn', 'atk'], coctia: ['atk', 'rage', 'hp'] }[id] || ['atk', 'hp'];
    const val = b => { const r = like.indexOf(b.k); return b.g * 2 - (r < 0 ? 4 : r); };
    return free.slice().sort((a, b) => val(b) - val(a))[0];
  }
  function planBooks(team) { // bí tịch cho ai
    const free = state.books.slice(), plan = {};
    for (const id of ['thanhgiong', 'batrieu', 'lacquan', 'tranhungdao', 'kimquy', 'nghe', 'datuong', 'coctia', 'tiendung'].filter(id => team.includes(id))) { const b = wantBook(id, free); if (b) { plan[id] = b; free.splice(free.indexOf(b), 1); } }
    return plan;
  }
  function teamScreen() {
    if (!press('Đội hình')) return;
    const ids = Object.keys(state.owned), others = bestTeam();
    // Mỗi tướng có đúng một nút "Hàng trước/Hàng sau"; hai nút kia tìm theo vị trí so với nút đó
    const at = (id, what) => {
      draw(); const row = buttons.filter(b => /^Hàng (trước|sau)$/.test(b.label || ''))[ids.indexOf(id)];
      if (!row) return problem('Màn đội hình thiếu nút của ' + id);
      return buttons.find(b => what === 'join' ? b.y === row.y && b.x < row.x && row.x - b.x < b.w + 12 : b.y < row.y && row.y - b.y < 60 && b.x < row.x && b.x + b.w > row.x);
    };
    for (const id of state.team.slice()) if (id !== 'lacquan' && !others.includes(id)) { const b = at(id, 'join'); if (b) clickBtn(b); }
    for (const id of others) if (!state.team.includes(id)) { const b = at(id, 'join'); if (b) clickBtn(b); }
    if (others.some(id => !state.team.includes(id)) || state.team.length !== others.length + 1) problem('Không xếp được đội như ý');
    if (state.points >= tune.wish_rice_cost && opt.rice && state.owned.thanhgiong && !CH1.wishDone?.('thanhgiong')) { if (press('Góp gạo')) log.rice = state.month; }
    const plan = planBooks(state.team); // bấm vòng tới khi đúng cuốn
    for (const pass of [0, 1]) for (const id of ids) {
      const want = pass ? plan[id] : undefined; let g = 0;
      while (state.books.find(b => b.on === id) !== want && g++ < state.books.length + 2) { const b = at(id, 'book'); if (!b) break; clickBtn(b); }
      if (state.books.find(b => b.on === id) !== want) problem('Không gán được bí tịch cho ' + id);
    }
    key('Enter');
    if (state.mode === 'team') { problem('Không rời được màn đội hình bằng Enter'); press('Về bản đồ'); }
  }

  // ---- Bản đồ ----------------------------------------------------------------------------------
  const tile = (x, y) => state.map[y][x];
  const wide = () => state.map[0].length, tall = () => state.map.length;
  const cells = () => state.map.flatMap((row, y) => row.map((c, x) => ({ c, x, y })));
  const spot = f => cells().find(o => f(o.c, o.x, o.y));
  const HOME = ['thanh', 'tram'], CALM = ['', 'kyngo', 'linh', 'cho', 'luong', ...HOME]; // ô không có trận; mọi loại khác hỏi thẳng game
  const hoiOf = id => typeof HOI === 'undefined' ? null : HOI.find(h => h.id === id);
  /** Chạy thử một việc của game nhưng chặn fight(): biết địch và sức địch thật mà không vào trận, rồi trả mọi thứ về cũ. */
  function peek(act) {
    const real = fight, talk = window.CH1?.phatThoai, s0 = seed, keep = { ...state }, got = [], n = events.length;
    const grid = state.map.flat(), old = grid.map(c => ({ ...c }));
    fight = (kind, name, foes, power) => { got.push({ kind, foes, power: power * (1 - (typeof lossEase === 'function' ? lossEase(lossCount(kind)) : 0)) }); };
    if (talk) CH1.phatThoai = (id, done) => done?.();
    if (state.daXong) state.daXong = { ...state.daXong }; if (state.daPhat) state.daPhat = { ...state.daPhat };
    try { act(); } catch (e) { problem('Nhìn trước ô bị lỗi: ' + e.message); }
    fight = real; if (talk) CH1.phatThoai = talk;
    for (const k of Object.keys(state)) if (!(k in keep)) delete state[k];
    Object.assign(state, keep); grid.forEach((c, i) => { for (const k of Object.keys(c)) delete c[k]; Object.assign(c, old[i]); }); seed = s0; events.length = n;
    return got[0] || null;
  }
  let seen = new Map();
  function foesAt(x, y, as) { // địch ở ô này: vài lần tung, vì nhóm địch là ngẫu nhiên
    const c = tile(x, y), t = as || c.t, k = [state.hoi, x, y, t, c.lost, threat0(), state.raged].join();
    if (!seen.has(k)) seen.set(k, [1, 2, 3, 4].map(i => { const at = state.pos, was = c.t; state.pos = { x, y }; c.t = t; const g = peek(() => { seed = Math.imul(i, 0x9E3779B1) | 0; enter(); }); state.pos = at; c.t = was; return g; }).filter(Boolean));
    return seen.get(k);
  }
  const threat0 = () => Math.floor(state.month / 12);
  const odds = (list, full) => Math.min(...list.map(g => forecast(g.foes, g.power, full))); // người cẩn thận: tính theo nhóm khó nhất có thể gặp; không có trận thì là Infinity
  const isFight = c => !CALM.includes(c.t) && c.t !== 'hang'; // ô truyện không có trận thì foesAt rỗng, chance là vô cùng
  const chance = (x, y, as) => odds(foesAt(x, y, as));
  const needDan = () => state.realm < 3 && state.dan < state.realm;
  const needTuvi = () => state.realm < 3 && state.tuvi < realmCost();
  const hoard = () => !opt.rush && needDan() && !needTuvi() && state.summons > 3 && state.points < 150 + cost(); // chừa điểm mua Yêu Đan
  const health = () => sum(state.team, id => CH1.health?.(id) ?? 1) / state.team.length;
  function routes() { // Dijkstra theo tháng; đi ngang ô có địch thì tốn hơn
    const dist = {}, prev = {}, open = [{ ...state.pos, d: 0 }]; dist[`${state.pos.x},${state.pos.y}`] = 0;
    while (open.length) {
      open.sort((a, b) => a.d - b.d); const c = open.shift(), ck = `${c.x},${c.y}`; if (c.d > dist[ck]) continue;
      const here = tile(c.x, c.y);
      if (c.d > 0 && here.t === 'hang') continue; // không đi xuyên hang
      for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
        const x = c.x + dx, y = c.y + dy; if (x < 0 || y < 0 || x >= wide() || y >= tall()) continue;
        const t = tile(x, y), foe = t.seen && isFight(t, x, y), w = !t.seen ? 1.4 : foe ? (chance(x, y) > opt.safe ? 1.2 : 7) : t.t === 'kyngo' || t.t === 'linh' ? 1.1 : 1;
        const d = c.d + w, k = `${x},${y}`; if (d < (dist[k] ?? 1e9)) { dist[k] = d; prev[k] = ck; open.push({ x, y, d }); }
      }
    }
    return { dist, first(x, y) { let k = `${x},${y}`; const s = `${state.pos.x},${state.pos.y}`; while (prev[k] && prev[k] !== s) k = prev[k]; const [a, b] = k.split(',').map(Number); return [a - state.pos.x, b - state.pos.y]; } };
  }
  function go(dx, dy) { const p = { ...state.pos }; key(dx > 0 ? 'ArrowRight' : dx < 0 ? 'ArrowLeft' : dy > 0 ? 'ArrowDown' : 'ArrowUp'); if (p.x === state.pos.x && p.y === state.pos.y && !HOME.includes(tile(p.x, p.y).t) && state.mode === 'map') problem('Bấm mũi tên mà không đi'); }
  function towards(r, x, y) { // đang đứng đúng ô đó (vừa thua) thì bước ra rồi vào lại
    const [dx, dy] = r.first(x, y); if (dx || dy) return go(dx, dy);
    const side = [[-1, 0], [0, -1], [0, 1], [1, 0]].find(([a, b]) => state.map[state.pos.y + b]?.[state.pos.x + a]); go(...side);
  }
  /** Sang khu khác qua màn chương. Có nút thì bấm nút; không tìm thấy thì gọi hàm và ghi lại là bất thường. */
  function travel(id) {
    const from = state.hoi, name = hoiOf(id).ten;
    if (state.mode !== 'chuong') press('Bản đồ chương', false) || press('Chương', false);
    if (state.mode === 'chuong') { draw(); const b = buttons.find(b => !b.label && b.key === id); if (b) clickBtn(b); press('Đi tới'); }
    talk();
    if (state.hoi === from) { problem('Không có nút sang khu ' + name); CH1.vaoHoi(id); talk(); }
    log.sig = '';
  }
  /** Qua mọi màn thoại: bấm nút chính hoặc Enter tới khi hết. */
  function talk() { let g = 0; while (scene === 'play' && ['story', 'thoai'].includes(state.mode) && g++ < 200) { if (opt?.read || !press('Bỏ qua', false)) key('Enter'); } if (g > 199) problem('Màn thoại không hết'); }
  const boss = () => spot(c => c.t === 'hang');
  function monthsToBoss(r) { // tháng cần để tới cửa hang, tính cả các khu còn phải qua
    const h = boss(); if (h) return r.dist[`${h.x},${h.y}`] ?? 99;
    return typeof HOI === 'undefined' ? 99 : sum(HOI.filter(k => k.id > state.hoi), k => 1 + k.cot * .8) + 2;
  }
  function plan() { // một bước đi trên bản đồ
    const open = k => !CH1.daMo || CH1.daMo(k);
    if (open('trieuHoi') && (state.points >= cost() && !hoard() || canInvite() && !opt.rush)) { if (press('Triệu hồi')) { summonScreen(); return; } }
    const sig = [state.realm && bestTeam().sort().join('+'), state.books.length, state.realm, state.points >= tune.wish_rice_cost && opt.rice && !!state.owned.thanhgiong && !CH1.wishDone?.('thanhgiong')].join();
    if (sig !== log.sig) { log.sig = sig; if (find('Đội hình')) return teamScreen(); }
    const r = routes(), h = boss(), far = monthsToBoss(r), hp = health(), here = hoiOf(state.hoi), rest = () => press('Bế quan', false);
    if (canBreak() && open('doKiep')) {
      const kiep = peek(breakthrough), odd = full => kiep ? forecast(kiep.foes, kiep.power, full) : 0;
      if (odd() > opt.kiep) return press('Độ kiếp') || undefined;
      if (hp < .9 && odd(true) > opt.kiep && rest()) return;
    }
    const next = here && HOI.find(k => k.id === state.hoi + 1 && CH1.moDuoc(k.id)), goal = spot(c => c.t === 'truyen');
    const forward = () => { // việc chính của khu: ô cốt truyện, rồi khu sau, rồi hang
      if (h) return towards(r, h.x, h.y); if (next) return travel(next.id); if (goal) return towards(r, goal.x, goal.y); return null;
    };
    const waitsRealm = here && !h && !next && !goal; // khu này chỉ xong khi đột phá: phải ở lại mạnh lên
    if (opt.rush && !waitsRealm) return forward();
    const fresh = opt.fresh && state.team.includes('thanhgiong') && state.realm >= 3;
    const leave = !opt.rush && (fresh || state.month + far + (hp < .8 ? 3 : 1) >= tune.ch1_deadline - 2);
    if (leave && opt.late && !log.late) { log.late = true; return teamScreen(); } // tới lúc đi hang mới đưa Gióng vào đội
    if (leave && !waitsRealm) {
      const time = tune.ch1_deadline - state.month - far;
      if (h && hp < .97 && far <= 4 && (time > 2 || state.month >= tune.ch1_deadline) && rest()) return;
      return forward();
    }
    // Khu đã xong thì đi tiếp: khu sau thưởng nhiều hơn. Chỉ nán lại nhặt ô đáng giá ở gần; riêng trước khu có hang thì ở lại tới khi lên Kim Đan.
    const last = typeof HOI !== 'undefined' && HOI.at(-1).id, done = next && !(next.id === last && state.realm < 3);
    let best = null;
    for (const { c, x, y } of cells()) {
      if (x === state.pos.x && y === state.pos.y) continue;
      const d = r.dist[`${x},${y}`], tale = c.t === 'truyen'; let v = 0;
      if (d === undefined || c.t === 'hang') continue;
      if (!c.seen && !tale) v = 22 + x * .5;
      else if (isFight(c, x, y)) { if (chance(x, y) < opt.safe) continue; v = tale ? 200 : ({ yeu: 65, elite: 115, bicanh: 190, lythong: 320 }[c.t] || 100) + x * 6 + (needDan() && (c.t === 'elite' || c.t === 'bicanh') ? 80 : 0); }
      else if (tale) v = 200;
      else if (c.t === 'kyngo' || c.t === 'luong') v = 90; else if (c.t === 'linh') v = (needTuvi() ? 75 : 10) + (1 - hp) * 90;
      else if (c.t === 'cho') v = needDan() && state.points >= 150 ? 150 : state.points >= 60 && hp < .5 ? 70 : 0;
      else if (HOME.includes(c.t)) v = (1 - hp) * 110;
      if (done && (c.t === 'yeu' || !c.seen && !tale || (c.t === 'kyngo' || c.t === 'linh') && d > 2)) v = 0;
      const s = v / (d + (c.t === 'linh' ? 1 : 0)); if (v > 0 && (!best || s > best.s)) best = { x, y, s, d };
    }
    if (next && (!best || best.s < (done ? 35 : 24))) return travel(next.id); // khu này hết việc đáng làm
    const restVal = ((1 - hp > .5 ? .5 : 1 - hp) * 130 + (needTuvi() ? 25 : 0)) / 2;
    if ((!best || restVal > best.s) && rest()) return;
    if (!best && restVal > 0 && waitsRealm && rest()) return;
    if (!best) { const f = forward(); if (f === null) problem(`Hết đường đi ở khu ${state.hoi}`); return; }
    const [dx, dy] = r.first(best.x, best.y); go(dx, dy);
  }
  const wants = id => !!CH1.wishText?.(id) && state.team.includes(id) && !CH1.wishDone(id);
  function eventScreen() {
    if (state.result) return press('Đi tiếp');
    const t = state.event.t, strong = chance(state.pos.x, state.pos.y, 'yeu') > opt.safe + .3; let c = 1;
    if (t.startsWith('Cây đa')) c = needTuvi() ? 1 : strong ? 2 : 1;
    else if (t.startsWith('Ông chài')) c = needDan() || wants('tiendung') ? 1 : 2;
    else if (t.startsWith('Miếu')) c = needDan() && strong ? 2 : 1;
    else if (t.startsWith('Dân')) c = state.points < 50 || strong && !(wants('coctia') && !wants('nghe')) ? 1 : 2;
    else if (t.startsWith('Nỏ gãy')) c = state.books.length < state.team.length ? 1 : 2;
    if (state.event.c[c - 1][2]?.()) c = 1 + state.event.c.findIndex(o => !o[2]?.()); // lựa chọn đang mờ thì lấy lựa chọn khác
    key('Digit' + c);
  }
  function marketScreen() {
    if (needDan() && state.points >= 150) return press('Mua một Yêu Đan');
    if (health() < .6 && state.points >= tune.hurt_dan_cost && find('Mua đan')) return press('Mua đan');
    if (state.points >= 90 && state.owned.nghe && Object.keys(state.owned).length >= 6 && state.books.length < 9) return press('Mua một bí tịch');
    press('Rời chợ');
  }
  const PERK_ORDER = ['mau', 'khien', 'cong', 'hoi', 'song', 'no', 'tuvi', 'mat', 're'];

  // ---- Một ván ---------------------------------------------------------------------------------
  /** Chơi từ màn mở đầu tới khi hạ trùm lần đầu (hoặc bossTries lần đánh trùm). */
  function run(seed0, o = {}) {
    setup(o, seed0);
    params.set('seed', seed0); scene = 'title'; if (!press('Ván mới', false)) key('Enter'); // có ván cũ thì Enter là chơi tiếp
    return loop();
  }
  function setup(o, seed0) {
    opt = { rush: false, giong: 'avoid', rice: false, fresh: false, safe: 1.6, kiep: 1.25, bossTries: 1, maxMonth: 160, ...o };
    log = { seed: seed0, fights: [], pulls: [], invites: [], problems: [], realmAt: {}, hoiAt: { 1: 0 }, hoiDone: {}, rice: null }; seen = new Map();
  }
  /** Chơi tiếp từ trạng thái đang có (sau khi nạp ván đã lưu). */
  function resume(o = {}) { setup(o); return loop(); }
  function loop() {
    let guard = 0, same = 0, sig = '';
    while (scene === 'play') {
      if (++guard > 3000) { problem('Quá 3000 thao tác, coi như kẹt'); log.hung = true; break; }
      const now = JSON.stringify([state.mode, state.month, state.pos, state.hoi, state.points, state.line, state.summons, state.result, state.dan, state.tuvi, log.sig]);
      if (now === sig) { if (++same > 12) { problem(`Kẹt ở màn ${state.mode}, tháng ${state.month}`); log.hung = true; break; } } else same = 0;
      sig = now;
      if (state.hoi && log.hoiAt[state.hoi] === undefined) log.hoiAt[state.hoi] = state.month;
      if (typeof HOI !== 'undefined') for (const h of HOI) if (log.hoiDone[h.id] === undefined && h.xong(state)) log.hoiDone[h.id] = state.month;
      if (opt.stop?.()) break;
      if (state.mode === 'battle') {
        if (opt.stopAtBoss && STAGES[state.battle.key].kind === 'boss') break;
        const f = battle(); if (log.hung) break;
        if (f.kind === 'boss' && (f.win || log.fights.filter(q => q.kind === 'boss').length >= opt.bossTries)) break;
      } else if (state.mode === 'story' || state.mode === 'thoai') talk();
      else if (state.mode === 'chuong') { if (!press('Vào khu', false) && !press('Về khu', false)) key('Escape'); if (state.mode === 'chuong') key('Enter'); }
      else if (state.mode === 'summon') summonScreen();
      else if (state.mode === 'team') key('Enter');
      else if (state.mode === 'event') eventScreen();
      else if (state.mode === 'market') marketScreen();
      else if (state.mode === 'perk') { log.realmAt[state.realm] = state.month; const best = PERK_ORDER.find(k => state.offer.includes(k)); key('Digit' + (state.offer.indexOf(best) + 1)); }
      else if (state.mode === 'unseal') press('Tiếp tục');
      else if (state.mode === 'defeat') { draw(); clickBtn(buttons[0]); }
      else if (state.mode === 'map') { if (state.month > opt.maxMonth) { log.timeout = true; break; } plan(); }
      else { problem('Màn lạ: ' + state.mode); break; }
    }
    log.month = state.month; log.hoi = state.hoi ?? 1; log.realm = state.realm; log.owned = Object.keys(state.owned); log.won = scene === 'results'; delete log.sig;
    return log;
  }
  /** Cho team-lab.js: đứng trước hang trùm, thử mọi đội 5 người cùng Lạc Quân, n trận mỗi đội. */
  function lab(n) {
    const keep = state, pool = Object.keys(keep.owned).filter(id => id !== 'lacquan'), size = Math.min(pool.length, tune.team_max - 1), out = [];
    if (!keep.battle || STAGES[keep.battle.key].kind !== 'boss' || pool.length <= size) return null;
    keep.event = null; const mine = bestTeam();
    const combos = pool.reduce((all, id) => all.concat(all.map(c => [...c, id])), [[]]).filter(c => c.length === size);
    for (const c of combos) {
      let win = 0;
      for (let i = 0; i < n; i++) {
        state = structuredClone(keep); scene = 'play'; seed = Math.imul(i + 1, 0x9E3779B1) | 0;
        state.team = ['lacquan', ...c]; state.books.forEach(b => { b.on = null; }); for (const [id, b] of Object.entries(planBooks(state.team))) b.on = id;
        startBattle('cur'); playout(); if (scene === 'results') win++;
      }
      out.push({ team: c, win: win / n, mine: c.every(id => mine.includes(id)), power: c.map(power) });
    }
    state = keep; scene = 'play'; return out;
  }
  const KINDS = {
    rush: { rush: true },
    khongGiong: { giong: 'avoid' },
    giongThan: { giong: 'seek', rice: true },
    giongMoi: { giong: 'seek', fresh: true },
    giongMoiMuon: { giong: 'seek', late: true }, // Gióng chưa thân, nhưng gặp trùm cùng tháng với nhóm đi kỹ: ngồi ngoài tới lúc lên đường
    khongGiongGhe: { giong: 'avoid', bench: true }, // đối chiếu thiên lệch: ra Gióng thì cho ngồi ngoài, không bỏ ván nào
    // Kiểu phụ để biết tay nghề đổi kết quả bao nhiêu
    chiDanhNhanh: { giong: 'seek', rice: true, quick: true },
  };
  return { run, resume, talk, lab, KINDS, options, forecast };
})();
