// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Chương 1: bản đồ ô theo tháng, kỳ ngộ, yêu đan và độ kiếp, chọn thiên mệnh, bí tịch.
'use strict';

const COLS = 10, ROWS = 5, TW = 100, TH = 90, MX = 34, MY = 76;
ENEMIES.tamma = { name: 'Tâm Ma', row: 1, hp: 420, atk: 58, def: 16, spd: 11, trait: 'bóng tối trong lòng' };

const PERKS = {
  mau: { n: 'Đồng Cốt', d: 'Máu cả đội +20%' }, cong: { n: 'Sát Phạt', d: 'Công cả đội +15%' },
  khien: { n: 'Kim Chung', d: 'Vào trận có khiên bằng 20% máu' }, no: { n: 'Chiến Ý', d: 'Vào trận có sẵn 60 nộ' },
  hoi: { n: 'Trường Sinh', d: 'Mỗi lượt hồi 6% máu' }, song: { n: 'Bất Khuất', d: 'Mỗi trận cứu một người khỏi gục' },
  tuvi: { n: 'Ngộ Tính', d: 'Tu vi nhận được +30%' }, mat: { n: 'Thiên Nhãn', d: 'Nhìn xa thêm một ô' },
  re: { n: 'Hữu Duyên', d: 'Quay tướng rẻ hơn 25%' },
};
const BOOKS = { // bí tịch: hiệu ứng theo phẩm 1..3
  atk: { n: 'Phá Quân Quyết', d: v => `Công +${v}%`, v: [10, 18, 30] },
  hp: { n: 'Thiết Bố Sam', d: v => `Máu +${v}%`, v: [12, 22, 35] },
  spd: { n: 'Lăng Ba Bộ', d: v => `Tốc +${v}`, v: [2, 4, 6] },
  steal: { n: 'Hấp Tinh Công', d: v => `Hút máu ${v}%`, v: [10, 18, 28] },
  thorn: { n: 'Phản Chấn Kình', d: v => `Phản đòn ${v}%`, v: [12, 20, 32] },
  rage: { n: 'Nộ Long Tâm Pháp', d: v => `Vào trận +${v} nộ`, v: [25, 45, 70] },
};
const GRADE = ['', 'Phàm', 'Linh', 'Tiên'];
const bookName = b => `${BOOKS[b.k].n} (${GRADE[b.g]}): ${BOOKS[b.k].d(BOOKS[b.k].v[b.g - 1])}`;
const has = p => !!state.perks[p];
const pick = list => list[Math.floor(rng() * list.length)];

function gainTuvi(v) { v = Math.round(v * (has('tuvi') ? 1.3 : 1)); state.tuvi += v; return v; }
function gainBook(minGrade = 1) {
  const roll = rng(), g = Math.max(minGrade, roll < .08 + state.pos.x * .012 ? 3 : roll < .4 ? 2 : 1);
  const b = { k: pick(Object.keys(BOOKS)), g, on: null };
  state.books.push(b); return b;
}
const say = msg => { state.notice = state.notice ? msg + ' · ' + state.notice : msg; };
const note = msg => { state.notice = state.notice ? state.notice + ' · ' + msg : msg; };
function respawn(n) { // mỗi năm yêu quái mới tràn vào ô trống: luôn còn chỗ để mạnh lên
  const free = [];
  state.map.forEach((row, y) => row.forEach((c, x) => { if (!c.t && x > 0 && !(x === state.pos.x && y === state.pos.y)) free.push(c); }));
  while (n-- > 0 && free.length) free.splice(Math.floor(rng() * free.length), 1)[0].t = 'yeu';
}
function passMonths(n) {
  const before = Math.floor(state.month / 12);
  state.month += n;
  if (Math.floor(state.month / 12) > before) { respawn(tune.ch1_respawn); note(before < tune.ch1_threat_years ? 'Yêu họa lan rộng: yêu quái mạnh thêm và tràn về!' : 'Yêu quái lại tràn về!'); }
  if (state.month >= tune.ch1_deadline && !state.raged) { state.raged = true; note('Chằn Tinh đã nổi điên! Nó mạnh hơn hẳn.'); }
}
const threat = () => Math.min(Math.floor(state.month / 12), tune.ch1_threat_years) * tune.ch1_threat_step;
const tilePower = x => tune.ch1_power_base + x * tune.ch1_power_step + threat();

// ---- Map ---------------------------------------------------------------------------------
function makeMap() {
  const map = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ({ t: '', seen: false })));
  map[2][0].t = 'thanh'; map[2][9].t = 'hang';
  const place = (t, n, x0, x1) => { let guard = 0; while (n > 0 && guard++ < 500) { const x = x0 + Math.floor(rng() * (x1 - x0 + 1)), y = Math.floor(rng() * ROWS); if (!map[y][x].t) { map[y][x].t = t; n--; } } };
  place('linh', 2, 1, 4); place('linh', 2, 5, 8);
  place('elite', 2, 2, 4); place('elite', 3, 5, 8);
  place('bicanh', 1, 3, 5); place('bicanh', 1, 6, 8);
  place('cho', 1, 3, 6); place('lythong', 1, 5, 7);
  place('kyngo', 4, 1, 4); place('kyngo', 4, 5, 9);
  place('yeu', 8, 1, 4); place('yeu', 9, 5, 9);
  return map;
}
function reveal() {
  const r = has('mat') ? 2 : 1;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++)
    if (Math.abs(x - state.pos.x) + Math.abs(y - state.pos.y) <= r) state.map[y][x].seen = true;
}
function move(dx, dy) {
  const x = state.pos.x + dx, y = state.pos.y + dy;
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
  state.pos = { x, y }; state.notice = ''; passMonths(1); reveal(); tone(300, .05);
  enter();
}
function enter() {
  const c = state.map[state.pos.y][state.pos.x], x = state.pos.x;
  const groups = x < 4 ? [['holy', 'holy'], ['hotinh'], ['ngutinh', 'holy']] : x < 7 ? [['hotinh', 'holy'], ['moctinh', 'ngutinh'], ['hotinh', 'hotinh']] : [['moctinh', 'hotinh', 'holy'], ['hotinh', 'hotinh', 'ngutinh'], ['moctinh', 'ngutinh', 'holy']];
  if (c.t === 'yeu') fight('yeu', 'Yêu quái chặn đường', pick(groups), tilePower(x));
  else if (c.t === 'elite') fight('elite', 'Đầu lĩnh yêu tộc', [...pick(groups), 'hotinh'], tilePower(x) + .1);
  else if (c.t === 'bicanh') fight('bicanh', 'Bí cảnh cổ', ['moctinh', 'moctinh', 'ngutinh', 'holy'], tilePower(x) + .1);
  else if (c.t === 'lythong') fight('lythong', 'Lý Thông chặn cướp', ['lythong', 'hotinh', 'holy'], tilePower(x) + .25);
  else if (c.t === 'hang') fight('boss', 'Hang Chằn Tinh', ['chantinh', 'moctinh', 'ngutinh'], tune.stage4_power + threat() * .5 + (state.raged ? tune.ch1_rage_power : 0));
  else if (c.t === 'kyngo') { state.event = EVENTS[Math.floor(rng() * EVENTS.length)]; state.mode = 'event'; }
  else if (c.t === 'linh') { const v = gainTuvi(tune.ch1_linh_tuvi); passMonths(1); c.t = ''; say(`Linh địa: bế quan một tháng, +${v} tu vi`); }
  else if (c.t === 'cho') state.mode = 'market';
}
function fight(kind, name, foes, power) {
  STAGES.cur = { name, foes, power: 'cur_power', kind };
  CONFIG.cur_power = { value: power };
  startBattle('cur');
}
const baseStart = startBattle;
startBattle = function (key) {
  baseStart(key);
  for (const u of state.battle.units) {
    if (u.side !== 0) continue;
    const b = state.books.find(k => k.on === u.id), v = b ? BOOKS[b.k].v[b.g - 1] : 0;
    let hp = 1 + (has('mau') ? .2 : 0), atk = 1 + (has('cong') ? .15 : 0);
    if (b) { if (b.k === 'hp') hp += v / 100; if (b.k === 'atk') atk += v / 100; if (b.k === 'spd') u.spd += v; if (b.k === 'steal') u.steal = v / 100; if (b.k === 'thorn') u.thorn = v / 100; if (b.k === 'rage') u.rage = v; }
    u.maxhp = u.hp = Math.round(u.maxhp * hp); u.atk = Math.round(u.atk * atk);
    if (has('khien')) u.shield = Math.round(u.maxhp * .2);
    if (has('no')) u.rage = Math.min(100, u.rage + 60);
  }
};
const baseDamage = damage;
damage = function (from, to, p) {
  const before = to.hp;
  baseDamage(from, to, p);
  const dealt = before - to.hp;
  if (from.steal && dealt > 0 && from.hp > 0) from.hp = Math.min(from.maxhp, from.hp + Math.round(dealt * from.steal));
  if (to.thorn && dealt > 0) from.hp = Math.max(0, from.hp - Math.round(dealt * to.thorn));
  if (to.side === 0 && to.hp === 0 && has('song') && !state.battle.saved) { state.battle.saved = true; to.hp = Math.round(to.maxhp * .3); pop(to, 'Bất Khuất!', C.gold, 26); }
};
const baseNext = nextTurn;
nextTurn = function () {
  const next = state.battle.queue[0], skipped = next && next.hp <= 0;
  baseNext();
  const u = state.battle.actor;
  if (!skipped && u && u.side === 0 && u.hp > 0 && has('hoi')) u.hp = Math.min(u.maxhp, u.hp + Math.round(u.maxhp * .06));
};
const baseAuto = autoHero;
autoHero = function (u) { // đánh nhanh và tự đánh: chỉ đòn thường, trừ khi config cho dùng chiêu
  if (tune.quick_uses_skills) return baseAuto(u);
  const t = targetsFor(u, skillsOf(u)[0]);
  useSkill(u, 0, weakest(t));
};

endBattle = function (win) {
  const b = state.battle, st = STAGES[b.key], c = state.map[state.pos.y][state.pos.x], x = state.pos.x;
  if (!win) { state.mode = 'defeat'; tone(80, .6, 'sawtooth'); return; }
  tone(523, .15); tone(784, .35, 'triangle');
  if (st.kind === 'kiep') {
    state.tuvi -= realmCost(); state.dan -= state.realm; state.realm++;
    const rest = Object.keys(PERKS).filter(k => !state.perks[k]);
    state.offer = []; while (state.offer.length < 3 && rest.length) state.offer.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
    state.mode = 'perk'; return;
  }
  if (st.kind === 'boss') { state.won = true; state.gained = 'Chương 1 hoàn thành: Cổ Loa bình yên!'; scene = 'results'; return; }
  const table = { yeu: [40, 25], elite: [70, 45], bicanh: [120, 60], lythong: [220, 80] }[st.kind] || [st.pts, st.tv];
  const pts = table[0] + x * 4, tv = gainTuvi(table[1] + x * 3);
  state.points += pts;
  const got = [`+${pts} điểm`, `+${tv} tu vi`];
  if (st.kind === 'elite' || st.kind === 'bicanh') { state.dan++; state.cleared[`${x},${state.pos.y}`] = true; got.push('+1 Yêu Đan', 'Vận Triều tăng'); }
  if (st.kind === 'bicanh' || st.kind === 'lythong' || rng() < tune.ch1_book_chance) got.push('bí tịch ' + bookName(gainBook(st.kind === 'lythong' ? 3 : st.kind === 'bicanh' ? 2 : 1)));
  if (st.kind) c.t = '';
  if (!st.kind) got.push(`Hạ Chằn Tinh (mép phía đông) trước tháng ${tune.ch1_deadline}, trễ là nó nổi điên`);
  state.notice = got.join(' · ');
  state.mode = state.summons === 0 && state.points >= summonCost() ? 'summon' : 'map';
};

// ---- Triệu hồi, đột phá -------------------------------------------------------------------
const summonCost = () => Math.round(tune.summon_cost * (has('re') ? .75 : 1));
summon = function () {
  if (state.points < summonCost()) return;
  state.points -= summonCost(); state.pulls++; state.summons++;
  const id = pick(state.summons === 1 ? POOL.slice(0, 3) : POOL);
  state.reveal = { id, note: join(id), t: 0 }; tone(330, .1); tone(660, .4, 'triangle');
};
const canBreak = () => state.realm < 3 && state.tuvi >= realmCost() && state.dan >= state.realm;
breakthrough = function () {
  if (!canBreak()) return;
  fight('kiep', 'Độ kiếp: thắng Tâm Ma của chính mình', state.realm === 1 ? ['tamma', 'holy'] : ['tamma', 'tamma', 'holy'], state.realm === 1 ? tune.ch1_kiep1 : tune.ch1_kiep2);
};

// ---- Kỳ ngộ --------------------------------------------------------------------------------
function ambush(foes, name) { fight('yeu', name, foes, tilePower(state.pos.x) + .15); return ''; }
const EVENTS = [
  { t: 'Cây đa ngàn tuổi', d: 'Rễ đa buông xuống như rèm. Dưới gốc có linh khí.', c: [
    ['Ngồi thiền (+1 tháng)', () => { passMonths(1); return `+${gainTuvi(40)} tu vi`; }],
    ['Đào rễ linh', () => rng() < .6 ? 'Tìm được ' + bookName(gainBook(2)) : ambush(['moctinh', 'holy'], 'Mộc Tinh nổi giận')]] },
  { t: 'Ông chài Chử Đồng Tử', d: '"Điện hạ đi đâu vội thế? Ngồi câu với lão một lát."', c: [
    ['Câu cùng ông (+2 tháng)', () => { passMonths(2); state.dan++; return 'Ông tặng một Yêu Đan'; }],
    ['Xin chỉ giáo', () => `+${gainTuvi(25)} tu vi`]] },
  { t: 'Miếu hoang', d: 'Hương tàn lạnh. Nền miếu có chỗ đất mới xới.', c: [
    ['Thắp hương', () => { state.points += 60; return 'Hệ Thống ghi công: +60 điểm'; }],
    ['Đào nền', () => rng() < .5 ? (state.dan++, 'Đào được một Yêu Đan') : ambush(['hotinh', 'holy'], 'Yêu quái phục kích')]] },
  { t: 'Dân làng kêu cứu', d: 'Một đàn yêu đang vây xóm ven sông.', c: [
    ['Cứu dân', () => ambush(['ngutinh', 'hotinh'], 'Giải vây xóm chài')],
    ['Đưa lương cho dân (50 điểm)', () => { state.points -= 50; return 'Dân biếu ' + bookName(gainBook(1)); }, () => state.points < 50]] },
  { t: 'Nỏ gãy của An Dương Vương', d: 'Một lẫy nỏ cổ nằm trong bụi lau, còn ánh vàng.', c: [
    ['Cầm lên lĩnh ngộ', () => 'Ngộ ra ' + bookName(gainBook(2))],
    ['Dâng về thành', () => { state.points += 120; return '+120 điểm'; }]] },
];

// ---- Screens -------------------------------------------------------------------------------
function tileIcon(t, x, y) {
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  const shape = (pts, col) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(x + p[0], y + p[1]) : ctx.moveTo(x + p[0], y + p[1])); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  if (t === 'yeu') drawFigure(ctx, 'holy', x, y, .52);
  else if (t === 'elite') drawFigure(ctx, 'hotinh', x, y, .68);
  else if (t === 'lythong') drawFigure(ctx, 'lythong', x, y, .66);
  else if (t === 'hang') { shape([[-40, 30], [-20, -28], [2, -10], [20, -32], [40, 30]], '#5b4a3a'); drawFigure(ctx, 'chantinh', x, y + 8, .55); }
  else if (t === 'thanh') shape([[-32, 28], [-32, -10], [-22, -10], [-22, -22], [-10, -22], [-10, -10], [10, -10], [10, -22], [22, -22], [22, -10], [32, -10], [32, 28], [9, 28], [9, 6], [-9, 6], [-9, 28]], '#b5693f');
  else if (t === 'linh') { shape([[0, -30], [14, -4], [8, 24], [-8, 24], [-14, -4]], '#6fc6c0'); shape([[18, -6], [28, 8], [22, 24], [12, 18]], '#6fc6c0'); }
  else if (t === 'bicanh') { shape([[-30, 30], [-30, -8], [0, -32], [30, -8], [30, 30]], C.indigo); shape([[-13, 30], [-13, 4], [0, -10], [13, 4], [13, 30]], '#9fd8ff'); }
  else if (t === 'cho') { shape([[-32, -6], [-20, -28], [20, -28], [32, -6]], C.red); shape([[-24, -6], [24, -6], [24, 28], [-24, 28]], '#d9b25f'); }
  else if (t === 'kyngo') { shape([[-22, -22], [22, -22], [22, 22], [-22, 22]], C.gold); text('?', x, y + 2, 34, C.ink); }
}
MODES.map = function () {
  paper();
  box(20, 18, 1240, 44, C.indigo);
  text(`Chương 1 · Tháng ${state.month}/${tune.ch1_deadline}`, 40, 40, 20, state.raged ? '#ff9a7a' : C.white, 'left');
  text(`${REALMS[state.realm]}`, 330, 40, 20, C.white, 'left');
  text(`Tu vi ${state.tuvi}${state.realm < 3 ? '/' + realmCost() : ''}`, 500, 40, 20, C.white, 'left');
  text(`Yêu Đan ${state.dan}${state.realm < 3 ? '/' + state.realm : ''}`, 720, 40, 20, C.white, 'left');
  text(`Điểm triệu hồi ${state.points}`, 1240, 40, 20, '#ffd76a', 'right');
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const c = state.map[y][x], px = MX + x * TW, py = MY + y * TH, near = Math.abs(x - state.pos.x) + Math.abs(y - state.pos.y) === 1;
    const known = c.seen || c.t === 'hang';
    box(px, py, TW - 4, TH - 4, known ? (x < 4 ? '#cfd9a6' : x < 7 ? '#d8c48c' : '#c9a98a') : '#6f6450', near ? C.red : C.ink, near ? 5 : 1.5);
    if (known && c.t) tileIcon(c.t, px + 48, py + 43);
    if (x === state.pos.x && y === state.pos.y) drawFigure(ctx, 'lacquan', px + 48, py + 42, .72);
    if (near) buttons.push({ x: px, y: py, w: TW - 4, h: TH - 4, fn: () => move(x - state.pos.x, y - state.pos.y) });
  }
  const side = 1052;
  btn(side, 76, 208, 62, 'Triệu hồi', () => { state.mode = 'summon'; }, { key: 1, sub: `${summonCost()} điểm · phím 1`, primary: state.points >= summonCost() });
  btn(side, 148, 208, 62, 'Đội hình', () => { state.mode = 'team'; }, { key: 2, sub: `${state.team.length}/${tune.team_max} · ${state.books.length} bí tịch · phím 2` });
  btn(side, 220, 208, 62, state.realm >= 3 ? 'Đã Kim Đan' : 'Độ kiếp', breakthrough, { key: 3, off: !canBreak(), primary: canBreak(), sub: state.realm >= 3 ? '' : canBreak() ? 'Lên ' + REALMS[state.realm + 1] : 'Cần đủ tu vi và Yêu Đan' });
  btn(side, 292, 208, 62, 'Bế quan', () => { state.notice = ''; passMonths(2); say(`Bế quan hai tháng: +${gainTuvi(tune.ch1_rest_tuvi)} tu vi`); }, { key: 4, sub: '2 tháng · phím 4' });
  text('Thiên mệnh đã chọn', side + 104, 378, 16, C.red);
  Object.keys(state.perks).forEach((k, i) => text(PERKS[k].n, side + 104, 402 + i * 24, 16, C.ink));
  box(34, 534, 1226, 34, C.paper2);
  text(state.notice || 'Đi từng ô bằng chuột hoặc phím mũi tên. Mỗi bước là một tháng.', 647, 551, state.notice.length > 125 ? 14 : 17, C.ink);
  const legend = [['yeu', 'Yêu quái'], ['elite', 'Đầu lĩnh: có Yêu Đan'], ['bicanh', 'Bí cảnh'], ['kyngo', 'Kỳ ngộ'], ['linh', 'Linh địa'], ['cho', 'Chợ'], ['hang', 'Chằn Tinh']];
  legend.forEach(([t, n], i) => { const x = 80 + i * 176; ctx.save(); ctx.translate(x, 622); ctx.scale(.62, .62); tileIcon(t, 0, 0); ctx.restore(); text(n, x, 668, 15, C.ink); });
};
MODES.event = function () {
  paper();
  const e = state.event;
  box(240, 140, 800, 440, C.white, C.red, 5);
  text(e.t, W / 2, 200, 34, C.red); text(e.d, W / 2, 270, 21, C.ink);
  if (state.result) {
    text(state.result, W / 2, 360, 21, C.indigo);
    btn(510, 470, 260, 62, 'Đi tiếp', () => { state.result = ''; state.map[state.pos.y][state.pos.x].t = ''; state.mode = 'map'; }, { primary: true });
  } else e.c.forEach(([label, fn, locked], i) => btn(360, 340 + i * 86, 560, 66, label, () => {
    const here = state.map[state.pos.y][state.pos.x], r = fn();
    if (state.mode === 'battle') here.t = 'yeu'; else state.result = r;
  }, { key: i + 1, sub: `phím ${i + 1}`, off: !!locked && locked() }));
};
MODES.market = function () {
  paper();
  text('Chợ phiên', W / 2, 150, 40, C.red); text(`Điểm của ngươi: ${state.points}`, W / 2, 210, 22, C.ink);
  if (state.result) text(state.result, W / 2, 270, 20, C.indigo);
  btn(360, 320, 560, 70, 'Mua một Yêu Đan (150 điểm)', () => { state.points -= 150; state.dan++; state.result = 'Đã mua một Yêu Đan'; }, { key: 1, off: state.points < 150 });
  btn(360, 410, 560, 70, 'Mua một bí tịch ngẫu nhiên (90 điểm)', () => { state.points -= 90; state.result = 'Đã mua ' + bookName(gainBook()); }, { key: 2, off: state.points < 90 });
  btn(510, 540, 260, 62, 'Rời chợ', () => { state.result = ''; state.mode = 'map'; }, { primary: true });
};
MODES.perk = function () {
  paper();
  text(`Đột phá ${REALMS[state.realm]}! Chọn một Thiên Mệnh`, W / 2, 140, 40, C.red);
  state.offer.forEach((k, i) => btn(120 + i * 360, 250, 320, 200, PERKS[k].n, () => { state.perks[k] = true; reveal(); state.mode = 'unseal'; }, { key: i + 1, size: 30, sub: PERKS[k].d }));
  text('Bấm 1, 2 hoặc 3', W / 2, 520, 20, C.ink);
};
const baseSummonScreen = MODES.summon;
MODES.summon = function () {
  const real = CONFIG.summon_cost.value;
  CONFIG.summon_cost.value = summonCost(); baseSummonScreen(); CONFIG.summon_cost.value = real;
};
header = function () {
  box(20, 18, 1240, 44, C.indigo);
  text(`Chương 1 · Tháng ${state.month}/${tune.ch1_deadline}`, 40, 40, 20, state.raged ? '#ff9a7a' : C.white, 'left');
  text(`${REALMS[state.realm]} · Tu vi ${state.tuvi}${state.realm < 3 ? '/' + realmCost() : ''} · Yêu Đan ${state.dan}`, 330, 40, 20, C.white, 'left');
  text(`Vận Triều +${Math.round(vanTrieu() * 100)}%`, 860, 40, 20, C.white, 'left');
  text(`Điểm triệu hồi ${state.points}`, 1240, 40, 20, '#ffd76a', 'right');
};
function nextBook(id) { // bấm để đổi vòng quanh các bí tịch còn rảnh
  const cur = state.books.find(b => b.on === id), free = state.books.filter(b => !b.on || b.on === id), at = free.indexOf(cur);
  if (cur) cur.on = null;
  const next = free[at + 1]; if (next) next.on = id;
}
MODES.team = function () {
  paper(); header();
  text(`Đội tối đa ${tune.team_max}. Hàng trước che cho hàng sau. Bấm ô bí tịch để đổi.`, W / 2, 92, 20, C.ink);
  Object.keys(state.owned).forEach((id, i) => {
    const x = 40 + (i % 4) * 305, y = 112 + Math.floor(i / 4) * 262, on = state.team.includes(id), o = state.owned[id];
    card(id, x, y, 285, 170);
    const cur = state.books.find(b => b.on === id);
    btn(x, y + 172, 285, 36, cur ? `${BOOKS[cur.k].n}: ${BOOKS[cur.k].d(BOOKS[cur.k].v[cur.g - 1])}` : 'Trang bị bí tịch', () => nextBook(id), { size: 15, off: !state.books.length });
    btn(x, y + 212, 140, 36, on ? (id === 'lacquan' ? 'Chủ tướng' : 'Trong đội ✓') : 'Cho vào', () => {
      if (on) state.team = state.team.filter(t => t !== id); else if (state.team.length < tune.team_max) state.team.push(id);
    }, { off: id === 'lacquan' || (!on && state.team.length >= tune.team_max), size: 17 });
    btn(x + 145, y + 212, 140, 36, o.row === 0 ? 'Hàng trước' : 'Hàng sau', () => { o.row = 1 - o.row; }, { size: 17 });
  });
  btn(520, 648, 240, 48, 'Về bản đồ (Enter)', () => { state.mode = 'map'; }, { primary: true });
};
MODES.defeat = function () {
  paper();
  text('Cả đội đã gục', W / 2, 190, 52, C.red);
  drawFigure(ctx, 'lacquan', W / 2, 320, 2);
  text('Không mất gì, nhưng dưỡng thương tốn 3 tháng. Đổi đội, quay tướng, đột phá rồi quay lại.', W / 2, 460, 22, C.ink);
  btn(510, 540, 260, 62, 'Về thành', () => { state.pos = { x: 0, y: 2 }; state.notice = 'Dưỡng thương xong.'; passMonths(3); reveal(); state.mode = 'map'; }, { primary: true });
};

const baseReset = reset;
reset = function () {
  baseReset();
  Object.assign(state, { month: 0, dan: 0, books: [], perks: {}, offer: [], result: '', event: null, raged: false, pos: { x: 0, y: 2 } });
  state.map = makeMap(); reveal();
};
const basePlay = updatePlay;
updatePlay = function (dt) {
  if (state.mode === 'map') {
    if (pressed('ArrowRight')) return move(1, 0);
    if (pressed('ArrowLeft')) return move(-1, 0);
    if (pressed('ArrowUp')) return move(0, -1);
    if (pressed('ArrowDown')) return move(0, 1);
  }
  basePlay(dt);
};
scenes.results.draw = function () {
  paper();
  text(state.gained, W / 2, 130, 42, C.red);
  state.team.forEach((id, i) => drawFigure(ctx, id, W / 2 + (i - (state.team.length - 1) / 2) * 200, 340, 1.8, state.realm));
  text(`${REALMS[state.realm]} · tháng ${state.month} · ${state.summons} lần quay · ${state.books.length} bí tịch`, W / 2, 500, 26, C.ink);
  text('Enter để chơi lại.', W / 2, 570, 24, C.ink);
};
reset();
