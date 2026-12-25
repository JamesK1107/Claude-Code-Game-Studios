// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Chương 1: bản đồ ô theo tháng, kỳ ngộ, yêu đan và độ kiếp, chọn thiên mệnh, bí tịch.
'use strict';

window.CH1 = window.CH1 || {};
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
  const roll = rng(), g = Math.max(minGrade, roll < .08 + muc(state.pos.x) * .012 ? 3 : roll < .4 ? 2 : 1);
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
/** Độ sâu của cột x trong khu đang đứng: sức địch, loại địch, thưởng và phẩm bí tịch đều theo số này. */
const muc = CH1.muc = x => hoiNay().bac + (hoiNay().buoc ?? tune.hoi_step) * x;
const tilePower = x => tune.ch1_power_base + muc(x) * tune.ch1_power_step + threat();

// ---- Hồi: mỗi khu một lưới. Dữ liệu ở hoi.js -----------------------------------------------
const hoiCua = id => HOI.find(h => h.id === id), hoiNay = () => hoiCua(state.hoi);
const tramO = () => { const [x, y] = hoiNay().tram; return { x, y }; };
/** Khu đã mở: mọi hồi trước nó đã xong. */
CH1.moDuoc = id => !!hoiCua(id) && HOI.every(h => h.id >= id || h.xong(state));
/** Cơ chế đã mở: đã tới hồi dạy nó. Triệu hồi chờ tới ô gọi người đầu tiên. */
CH1.daMo = k => {
  const h = HOI.find(q => q.mo?.includes(k));
  if (!h) return true;
  const goi = k === 'trieuHoi' && h.truyen.find(t => t.goi);
  return goi ? state.summons > 0 || state.cho === goi.id : state.hoiMax >= h.id;
};
/** Phát thoại ngay, đè lên màn đang có, xong thì trở lại màn đó. Chưa có bộ phát thì bỏ qua. */
const noi = (ids, xong) => { if (CH1.phatThoai && ids?.length) CH1.phatThoai(ids, xong); else xong?.(); };
/** Xếp thoại chờ tới lúc về bản đồ hoặc màn chọn Thiên Mệnh. */
const noiSau = (...ids) => { if (CH1.phatThoai) state.loi.push(...ids); };
const loiHoi = id => CH1.thoai?.hoi.find(h => h.so === id);
function moKhu(id) { // vào khu lần đầu thì mới rải ô
  const h = hoiCua(id);
  if (!state.vung[id]) state.vung[id] = { map: makeMap(h), pos: { x: h.tram[0], y: h.tram[1] } };
  state.hoi = id; state.map = state.vung[id].map; state.pos = { ...state.vung[id].pos };
}
/** Sang khu khác: mỗi khu đi qua mất một tháng. */
CH1.vaoHoi = id => {
  if (id === state.hoi || !CH1.moDuoc(id)) return false;
  state.vung[state.hoi].pos = { ...state.pos };
  state.notice = ''; state.mode = 'map';
  passMonths(Math.abs(id - state.hoi));
  const lanDau = id > state.hoiMax, h = hoiCua(id);
  state.hoiMax = Math.max(state.hoiMax, id);
  moKhu(id); reveal(); tone(392, .12);
  say(`Tới ${h.khu}`);
  if (lanDau) {
    if (h.qua === 'biTich') note('Thạch Sanh tặng bí tịch ' + bookName(gainBook()));
    noiSau(...(h.loiMo || []), ...(loiHoi(id)?.mo || []));
  }
  return true;
};
function xongTruyen(id) {
  state.daXong[id] = true;
  for (const c of state.map.flat()) if (c.truyen === id) { c.t = ''; delete c.truyen; }
}
function vaoTruyen(id) {
  const h = hoiNay(); let tr = h.truyen.find(t => t.id === id);
  if (tr.can && !state.daXong[tr.can]) tr = h.truyen.find(t => t.id === tr.can); // chuyện phải xảy ra trước thì xảy ra ngay ở đây
  if (tr.goi) { state.points = Math.max(state.points, summonCost()); state.cho = tr.id; state.mode = 'summon'; }
  else if (tr.dich) { const [tu, moi] = tr.tang || [0, 0]; fight(tr.loai || 'yeu', tr.ten, tr.dich, tr.suc + Math.max(0, state.month - tu) * moi); }
  else { xongTruyen(tr.id); state.notice = tr.ten; }
  noi(tr.truoc);
}
function veBanDo() { // việc chờ sẵn khi vừa về bản đồ
  if (state.cho) { // ô gọi người: chưa gọi ai thì chưa đi được
    if (!state.summons) { state.mode = 'summon'; return; }
    const tr = hoiNay().truyen.find(t => t.id === state.cho);
    xongTruyen(state.cho); state.cho = ''; noiSau(...(tr.sau || []));
  }
  if (state.daXong.chuVanAn && !state.daXong.theoPho && (state.daXong.biCanh || state.daXong.luong)) {
    state.daXong.theoPho = true; state.cleared.chuVanAn = true;
    note('Chu Văn An theo phò: Vận Triều tăng'); noiSau('chu_van_an_theo');
  }
  if (state.realm === 1 && canBreak() && CH1.daMo('doKiep') && !state.daPhat?.truoc_do_kiep) noiSau('truoc_do_kiep');
}

// ---- Map ---------------------------------------------------------------------------------
function makeMap(h) {
  const map = Array.from({ length: h.hang }, () => Array.from({ length: h.cot }, () => ({ t: '', seen: false })));
  map[h.tram[1]][h.tram[0]].t = h.oTram || 'tram';
  for (const [x, y, t] of h.co || []) map[y][x].t = t;
  for (const t of h.truyen || []) if (!state.daXong[t.id]) Object.assign(map[t.y][t.x], { t: 'truyen', truyen: t.id });
  const place = (t, n, x0, x1) => { let guard = 0; while (n > 0 && guard++ < 500) { const x = x0 + Math.floor(rng() * (x1 - x0 + 1)), y = Math.floor(rng() * h.hang); if (!map[y][x].t) { map[y][x].t = t; n--; } } };
  for (const [t, n, x0 = 1, x1 = h.cot - 1] of h.rai) place(t, n, x0, x1); // cột đầu để trống, cạnh trạm nghỉ
  return map;
}
function reveal() {
  const r = has('mat') ? 2 : 1;
  state.map.forEach((row, y) => row.forEach((c, x) => { if (Math.abs(x - state.pos.x) + Math.abs(y - state.pos.y) <= r) c.seen = true; }));
}
function move(dx, dy) {
  const x = state.pos.x + dx, y = state.pos.y + dy;
  if (!state.map[y]?.[x]) return;
  state.pos = { x, y }; state.notice = ''; passMonths(1); reveal(); tone(300, .05);
  enter();
  // Ô sát hang có thể là trận hay kỳ ngộ: xếp lời cửa hang vào hàng chờ, về bản đồ thì phát
  if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => state.map[y + b]?.[x + a]?.t === 'hang')) noiSau(...(loiHoi(state.hoi)?.o.find(o => o.id === 'cua_hang')?.canh || []));
}
function enter() {
  const c = state.map[state.pos.y][state.pos.x], x = state.pos.x, m = muc(x);
  const groups = m < 4 ? [['holy', 'holy'], ['hotinh'], ['ngutinh', 'holy']] : m < 7 ? [['hotinh', 'holy'], ['moctinh', 'ngutinh'], ['hotinh', 'hotinh']] : [['moctinh', 'hotinh', 'holy'], ['hotinh', 'hotinh', 'ngutinh'], ['moctinh', 'ngutinh', 'holy']];
  const kind = c.t;
  if (c.t === 'yeu') fight('yeu', 'Yêu quái chặn đường', pick(groups), tilePower(x));
  else if (c.t === 'elite') fight('elite', 'Đầu lĩnh yêu tộc', [...pick(groups), 'hotinh'], tilePower(x) + .1);
  else if (c.t === 'bicanh') fight('bicanh', 'Bí cảnh cổ', ['moctinh', 'moctinh', 'ngutinh', 'holy'], tilePower(x) + .1);
  else if (c.t === 'lythong') fight('lythong', 'Lý Thông chặn cướp', ['lythong', 'hotinh', 'holy'], tilePower(x) + .25);
  else if (c.t === 'hang') fight('boss', 'Hang Chằn Tinh', ['chantinh', 'moctinh', 'ngutinh'], tune.stage4_power + threat() * .5 + (state.raged ? tune.ch1_rage_power : 0));
  else if (c.t === 'truyen') return vaoTruyen(c.truyen);
  else if (c.t === 'kyngo') {
    const list = EVENTS.filter(e => !hoiNay().kyNgo || hoiNay().kyNgo.includes(e.t)), wish = CH1.wishEvent?.();
    state.event = list.find(e => e.t === wish) || pick(list); state.mode = 'event';
  }
  else if (c.t === 'luong') { state.event = EVENTS.find(e => e.t === 'Dân xin lương'); state.mode = 'event'; }
  else if (c.t === 'linh') { const v = gainTuvi(tune.ch1_linh_tuvi); passMonths(1); c.t = ''; say(`Linh địa: bế quan một tháng, +${v} tu vi`); }
  else if (c.t === 'cho') state.mode = 'market';
  noi(kind === 'hang' ? loiHoi(state.hoi)?.truoc : { kyngo: ['day_ky_ngo'], linh: ['day_linh_dia'], cho: ['day_cho'] }[kind]);
}
// Thua ở ô nào thì địch ở đúng ô đó yếu đi: ô nhớ số lần thua ở `tile.lost`, độ kiếp nhớ ở `state.kiepLost`. Chằn Tinh không đổi.
const lossEase = n => Math.min((n || 0) * tune.loss_ease_step, tune.loss_ease_max);
const lossCount = kind => kind === 'boss' ? 0 : (kind === 'kiep' ? state.kiepLost : state.map[state.pos.y][state.pos.x].lost) || 0;
function fight(kind, name, foes, power) {
  const ease = lossEase(lossCount(kind));
  power *= 1 - ease;
  STAGES.cur = { name, foes, power: 'cur_power', kind };
  CONFIG.cur_power = { value: power };
  startBattle('cur');
  if (ease) state.battle.log = `${name}: đã thua ${lossCount(kind)} lần, địch yếu đi ${Math.round(ease * 100)}%`;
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
  if (!win) {
    if (st.kind === 'kiep') state.kiepLost = (state.kiepLost || 0) + 1; else if (st.kind && st.kind !== 'boss') c.lost = (c.lost || 0) + 1;
    noiSau('thua_lan_dau');
    state.mode = 'defeat'; tone(80, .6, 'sawtooth'); return;
  }
  if (st.kind === 'kiep') state.kiepLost = 0; else c.lost = 0;
  tone(523, .15); tone(784, .35, 'triangle');
  if (st.kind === 'kiep') {
    state.tuvi -= realmCost(); state.dan -= state.realm; state.realm++;
    noiSau(...(state.realm === 2 ? ['len_truc_co', 'day_thien_menh'] : ['len_kim_dan', 'giong_pha_an']));
    const rest = Object.keys(PERKS).filter(k => !state.perks[k]);
    state.offer = []; while (state.offer.length < 3 && rest.length) state.offer.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
    state.mode = 'perk'; return;
  }
  if (st.kind === 'boss') { state.won = true; state.gained = 'Chương 1 hoàn thành: Cổ Loa bình yên!'; xoaVan(); noi(loiHoi(state.hoi)?.sau, () => { scene = 'results'; }); return; }
  const table = { yeu: [40, 25], elite: [70, 45], bicanh: [120, 60], lythong: [220, 80] }[st.kind] || [st.pts, st.tv];
  const tr = c.t === 'truyen' && hoiNay().truyen.find(t => t.id === c.truyen), them = tr?.thuong || {}; // trận cốt truyện thưởng thêm
  const pts = Math.round((table[0] + muc(x) * 4) * (st.kind ? tune.ch1_points_mult : 1)) + (them.diem || 0), tv = gainTuvi(table[1] + muc(x) * 3 + (them.tuvi || 0));
  state.points += pts;
  const got = [`+${pts} điểm`, `+${tv} tu vi`];
  if (st.kind === 'elite' || st.kind === 'bicanh') { state.dan++; state.cleared[`${state.hoi}:${x},${state.pos.y}`] = true; got.push('+1 Yêu Đan', 'Vận Triều tăng'); }
  if (st.kind === 'bicanh' || st.kind === 'lythong' || rng() < tune.ch1_book_chance && CH1.daMo('biTich')) got.push('bí tịch ' + bookName(gainBook(st.kind === 'lythong' ? 3 : st.kind === 'bicanh' ? 2 : 1)));
  if (tr) { xongTruyen(tr.id); noiSau(...(tr.sau || [])); } else if (st.kind) c.t = '';
  noiSau(...(st.kind ? ['day_diem_tu_vi', 'day_hao_cam'] : ['xong_ho_tinh', 'nhiem_vu_chinh', 'day_ban_do']));
  if (!st.kind) got.push(`Hạ Chằn Tinh ở Núi phía đông trước tháng ${tune.ch1_deadline}, trễ là nó nổi điên`);
  state.notice = got.join(' · ');
  state.mode = state.summons === 0 && state.points >= summonCost() && CH1.daMo('trieuHoi') ? 'summon' : 'map';
};

// ---- Triệu hồi, đột phá -------------------------------------------------------------------
const summonCost = () => Math.round(tune.summon_cost * (has('re') ? .75 : 1));
summon = function () {
  if (state.points < summonCost()) return;
  state.points -= summonCost(); state.pulls++; state.summons++;
  const id = pick(state.summons === 1 ? POOL.slice(0, 3) : POOL);
  state.reveal = { id, note: join(id), t: 0 }; tone(330, .1); tone(660, .4, 'triangle');
};
/** Điều kiện độ kiếp để nút vẽ từng phần: { ten, co, can, du }. Kim Đan rồi thì mảng rỗng. */
CH1.canDoKiep = () => state.realm >= 3 ? [] : [
  { ten: 'Tu vi', co: state.tuvi, can: realmCost(), du: state.tuvi >= realmCost() },
  { ten: 'Yêu Đan', co: state.dan, can: state.realm, du: state.dan >= state.realm }];
/** Trận vừa rồi phe mình có đánh mà không dùng chiêu nào ngoài đòn thường. */
CH1.chiDanhThuong = () => !!state.battle?.acts && !state.battle.chieu;
const canBreak = () => state.realm < 3 && state.tuvi >= realmCost() && state.dan >= state.realm;
breakthrough = function () {
  if (!canBreak() || !CH1.daMo('doKiep')) return;
  fight('kiep', 'Độ kiếp: thắng Tâm Ma của chính mình', state.realm === 1 ? ['tamma', 'holy'] : ['tamma', 'tamma', 'holy'], state.realm === 1 ? tune.ch1_kiep1 : tune.ch1_kiep2);
  noi(['vao_do_kiep', 'day_gong']);
};

// ---- Kỳ ngộ --------------------------------------------------------------------------------
function ambush(foes, name) { fight('yeu', name, foes, tilePower(state.pos.x) + .15); return ''; }
const EVENTS = [
  { t: 'Cây đa ngàn tuổi', d: 'Rễ đa buông xuống như rèm. Dưới gốc có linh khí.', c: [
    ['Ngồi thiền (+1 tháng)', () => { passMonths(1); return `+${gainTuvi(40)} tu vi`; }],
    ['Đào rễ linh', () => rng() < .6 ? 'Tìm được ' + bookName(gainBook(2)) : ambush(['moctinh', 'holy'], 'Mộc Tinh nổi giận')]] },
  { t: 'Ông chài bên bãi sông', d: '"Điện hạ đi đâu vội thế? Ngồi câu với lão một lát."', c: [
    ['Câu cùng ông (+2 tháng)', () => { passMonths(2); state.dan++; return 'Ông tặng một Yêu Đan'; }],
    ['Xin chỉ giáo', () => `+${gainTuvi(25)} tu vi`]] },
  { t: 'Miếu hoang', d: 'Hương tàn lạnh. Nền miếu có chỗ đất mới xới.', c: [
    ['Thắp hương', () => { state.points += 60; return 'Hệ Thống ghi công: +60 điểm'; }],
    ['Đào nền', () => rng() < .5 ? (state.dan++, 'Đào được một Yêu Đan') : ambush(['hotinh', 'holy'], 'Yêu quái phục kích')]] },
  { t: 'Dân xin lương', d: CH1.thoai?.kyNgo.dua_luong.d || 'Trẻ con ngồi quanh chiếc nồi không.', c: [
    ['Đưa lương cho dân (50 điểm)', () => { state.points -= 50; state.daXong.luong = true; return 'Khói bếp lên lại. Dân biếu ' + bookName(gainBook(1)); }, () => state.points < 50],
    ['Đi tiếp', () => CH1.thoai?.kyNgo.dua_luong.ketQua[1] || 'Ngươi đi qua.']] },
  { t: 'Nỏ gãy của An Dương Vương', d: 'Một lẫy nỏ cổ nằm trong bụi lau, còn ánh vàng.', c: [
    ['Cầm lên lĩnh ngộ', () => 'Ngộ ra ' + bookName(gainBook(2))],
    ['Dâng về thành', () => { state.points += 120; return '+120 điểm'; }]] },
];

// ---- Screens -------------------------------------------------------------------------------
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
    window.CH1?.onChoice?.(e.t, label);
    if (label.startsWith('Câu cùng ông')) noiSau('cau_ong_chai');
    if (state.mode === 'battle') here.t = 'yeu'; // thua thì ô thành ổ yêu
    else state.result = r;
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
  text(`Độ kiếp thành công, lên ${REALMS[state.realm]}! Chọn một Thiên Mệnh`, W / 2, 140, 40, C.red);
  state.offer.forEach((k, i) => btn(120 + i * 360, 250, 320, 200, PERKS[k].n, () => { state.perks[k] = true; noiSau('day_ssr'); reveal(); state.mode = 'unseal'; }, { key: i + 1, size: 30, sub: PERKS[k].d }));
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
  const ids = Object.keys(state.owned), cols = ids.length > 8 ? 5 : 4; // 9 tướng trở lên: thẻ hẹp lại cho vừa hai hàng
  const cw = cols > 4 ? 236 : 285, pitch = cols > 4 ? 248 : 305, x0 = cols > 4 ? 26 : 40, half = Math.floor((cw - 5) / 2);
  ids.forEach((id, i) => {
    const x = x0 + (i % cols) * pitch, y = 112 + Math.floor(i / cols) * 262, on = state.team.includes(id), o = state.owned[id];
    card(id, x, y, cw, 170);
    const cur = state.books.find(b => b.on === id);
    btn(x, y + 172, cw, 36, cur ? `${BOOKS[cur.k].n}: ${BOOKS[cur.k].d(BOOKS[cur.k].v[cur.g - 1])}` : 'Trang bị bí tịch', () => nextBook(id), { size: cols > 4 ? 13 : 15, off: !state.books.length });
    btn(x, y + 212, half, 36, on ? (id === 'lacquan' ? 'Chủ tướng' : 'Trong đội ✓') : 'Cho vào', () => {
      if (on) state.team = state.team.filter(t => t !== id); else if (state.team.length < tune.team_max) state.team.push(id);
    }, { off: id === 'lacquan' || (!on && state.team.length >= tune.team_max), size: 17 });
    btn(x + half + 5, y + 212, half, 36, o.row === 0 ? 'Hàng trước' : 'Hàng sau', () => { o.row = 1 - o.row; }, { size: 17 });
    if (id === 'thanhgiong' && window.CH1?.giveRice && !CH1.wishDone(id)) btn(x + 6, y + 138, cols > 4 ? 56 : 76, 28, 'Góp gạo', CH1.giveRice, { size: cols > 4 ? 12 : 14, off: state.points < tune.wish_rice_cost });
  });
  btn(520, 648, 240, 48, 'Về bản đồ (Enter)', () => { state.mode = 'map'; }, { primary: true });
};
const baseReset = reset;
reset = function () {
  baseReset();
  Object.assign(state, { month: 0, dan: 0, books: [], perks: {}, offer: [], result: '', event: null, raged: false, kiepLost: 0, hoiMax: 1, vung: {}, daXong: {}, daPhat: {}, loi: [], cho: '' });
  moKhu(1); reveal();
};
const basePlay = updatePlay;
updatePlay = function (dt) {
  if (state.mode === 'map') {
    if (pressed('ArrowRight')) return move(1, 0);
    if (pressed('ArrowLeft')) return move(-1, 0);
    if (pressed('ArrowUp')) return move(0, -1);
    if (pressed('ArrowDown')) return move(0, 1);
  }
  if (state.mode === 'story' && CH1.thoai && CH1.phatThoai) { startBattle('tut'); noi([...loiHoi(1).mo, 'day_danh']); } // thoại mới thay màn kể chuyện cũ
  const truoc = state.mode, thang = state.month;
  basePlay(dt);
  if (scene !== 'play') return;
  if (state.mode === 'map') veBanDo();
  if ((state.mode === 'map' || state.mode === 'perk') && state.loi.length) noi(state.loi.splice(0));
  if (state.mode === 'map' && (truoc !== 'map' || state.month !== thang) && params.get('manual') !== '1') CH1.luu();
};

// ---- Lưu ván: tự lưu mỗi khi về bản đồ -------------------------------------------------------
const PHIEN = 1; // đổi cấu trúc state hay khu thì tăng, bản lưu cũ sẽ bị bỏ
const KHOA = 'dai-viet-trieu-than' + (params.get('seed') || params.get('manual') ? '-thu' : ''); // chạy thử không đè ván của người chơi
CH1.luu = () => {
  state.vung[state.hoi].pos = { ...state.pos };
  try { localStorage.setItem(KHOA, JSON.stringify({ phien: PHIEN, seed, state: { ...state, map: null, battle: null, event: null, reveal: null } })); return true; } catch { return false; }
};
const xoaVan = () => { try { localStorage.removeItem(KHOA); } catch { /* không có chỗ lưu thì thôi */ } };
/** Ván đang dở, hoặc null khi không có, hỏng, hay của phiên bản khác. */
CH1.vanLuu = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KHOA)), s = v.state;
    if (v.phien !== PHIEN || !Number.isFinite(v.seed)) return null;
    if (!['month', 'points', 'tuvi', 'dan', 'realm', 'summons', 'pulls'].every(k => Number.isFinite(s[k])) || !REALMS[s.realm]) return null;
    if (!s.team.includes('lacquan') || !s.team.every(id => s.owned[id]) || !Object.keys(s.owned).every(id => HEROES[id])) return null;
    if (!s.books.every(b => BOOKS[b.k] && GRADE[b.g]) || !Object.keys(s.perks).every(k => PERKS[k])) return null;
    if (![s.loi].every(Array.isArray) || !s.daXong || !s.cleared || !hoiCua(s.hoi)) return null;
    for (const [id, k] of Object.entries(s.vung)) { const h = hoiCua(+id); if (k.map.length !== h.hang || k.map.some(r => r.length !== h.cot || r.some(c => typeof c.t !== 'string')) || !k.map[k.pos.y][k.pos.x]) return null; }
    return s.vung[s.hoi] ? v : null;
  } catch { return null; }
};
CH1.choiTiep = () => {
  const v = CH1.vanLuu();
  if (!v) return false;
  reset(); Object.assign(state, v.state, { mode: 'map' }); seed = v.seed;
  moKhu(state.hoi); scene = 'play';
  return true;
};
scenes.results.draw = function () {
  paper();
  text(state.gained, W / 2, 130, 42, C.red);
  state.team.forEach((id, i) => drawFigure(ctx, id, W / 2 + (i - (state.team.length - 1) / 2) * 200, 340, 1.8, state.realm));
  text(`${REALMS[state.realm]} · tháng ${state.month} · ${state.summons} lần quay · ${state.books.length} bí tịch`, W / 2, 500, 26, C.ink);
  text('Enter để chơi lại.', W / 2, 570, 24, C.ink);
};
reset();
