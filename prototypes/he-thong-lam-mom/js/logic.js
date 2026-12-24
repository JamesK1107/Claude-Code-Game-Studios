// PROTOTYPE - NOT FOR PRODUCTION
// The rules of the game: data, map walking, battles, summoning, the chapter, the save. Draws nothing.
// It runs without a page (tests/). What it asks of the picture side: useStage, useRegion, reveal, fog, MOVES, SFX, setMusic.
'use strict';

// Hệ Thống Lắm Mồm — Chương 1: Rừng tre, Phong Châu, Hồ Tây.
// Every screen is pixel art (art bible): 320 × 180 drawn 4×, effects by pixelfx; cyan belongs to the System only.

// ---- Built to be checked ----------------------------------------------------------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }); // live: tune.x is CONFIG.x.value
const STEP = 1 / 60;
const W = 1280, H = 720;
const PIXEL = true;
const TITLE = 'Hệ Thống Lắm Mồm';
const CONTROLS = [
  'Bản đồ: chạm hoặc bấm chuột chỗ muốn đến (phím mũi tên cũng đi được)',
  'Trận: chọn người (1–4), chọn chiêu (Q W E), chọn mục tiêu (bấm, hoặc Tab rồi Enter)',
  'Kỹ năng Hệ thống: Z X C V · Kết thúc lượt: Space · Hủy: Esc',
  'P: tạm dừng · M: tắt tiếng · A trong trận: tự đánh',
];
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
const CHEAP = params.get('render') === 'cheap';
let seed;
function rng() { // mulberry32; every gameplay random call reads this, never Math.random
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function makeRng(s) { // a separate fixed stream for the map's layout, so ?seed= never moves the forest
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = a => a[Math.floor(rng() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const events = [];

// ---- Data: heroes, enemies, skills (design/quick-specs/combat.md) -----------------------
const HEROES = {
  giong:   { name: 'Thánh Gióng', role: 'Mãnh tướng', hp: 200, atk: 60, def: 30, ranged: false, front: true, skills: ['danh', 'roi', 'nhotre'] },
  sontinh: { name: 'Sơn Tinh', role: 'Hộ vệ', hp: 260, atk: 40, def: 60, ranged: false, front: true, skills: ['danh', 'dungnui', 'nuichong'] },
  caolo:   { name: 'Cao Lỗ', role: 'Xạ thủ', hp: 140, atk: 54, def: 15, ranged: true, front: false, skills: ['ban', 'lienchau', 'tendong'] },
  chudt:   { name: 'Chử Đồng Tử', role: 'Quân sư', hp: 150, atk: 34, def: 20, ranged: true, front: false, skills: ['gay', 'gaythan', 'nonphep'] },
  laclong: { name: 'Lạc Long Quân', role: 'Hộ vệ', hp: 250, atk: 46, def: 50, ranged: false, front: true, skills: ['danh', 'longthan', 'goinuoc'] },
  thachsanh: { name: 'Thạch Sanh', role: 'Mãnh tướng', hp: 215, atk: 56, def: 34, ranged: false, front: true, skills: ['danh', 'buaxa', 'danthan'] },
  anduong: { name: 'An Dương Vương', role: 'Xạ thủ', hp: 145, atk: 52, def: 18, ranged: true, front: false, skills: ['ban', 'nothan', 'mongrua'] },
  auco:    { name: 'Âu Cơ', role: 'Quân sư', hp: 155, atk: 32, def: 22, ranged: true, front: false, skills: ['gay', 'trungtram', 'metien'] },
  host:    { name: 'Ký chủ', role: 'Ký chủ', hp: 120, atk: 22, def: 10, ranged: true, skills: ['ky'] },
};
const ROSTER_KEYS = ['giong', 'sontinh', 'caolo', 'chudt', 'laclong', 'thachsanh', 'anduong', 'auco'];
const ROLES = ['Hộ vệ', 'Mãnh tướng', 'Xạ thủ', 'Quân sư'];
const roleOf = k => HEROES[k].role, hasRole = (keys, role) => keys.some(k => k && k !== 'host' && roleOf(k) === role);
/** One relic for one general: +relicPct on every stat, and one skill of theirs works better. Found before its owner, it calls them. */
const RELICS = {
  giong: { name: 'Roi sắt gãy', fx: () => `Roi sắt đánh ${pct(tune.roiRelicMult)}`, quest: 'q4', body: 'Trong thân tre viền mực có một đoạn roi sắt gỉ.' },
  chudt: { name: 'Khăn của Tiên Dung', fx: () => 'Gậy thần giải luôn hiệu ứng xấu', quest: 'q11', body: 'Một chiếc khăn lụa gấp gọn trong hốc đá, còn thơm mùi trầm. Dân kể công chúa Tiên Dung từng dừng chân ở đây.' },
  laclong: { name: 'Vảy rồng cũ', fx: () => `Long thân phản ${pct(tune.thornRelicPct)} sát thương`, quest: 'q12', body: 'Một chiếc vảy to bằng bàn tay cắm trong đá ven hồ, vẫn còn ấm. Người xưa kể Lạc Long Quân từng dâng nước diệt cáo ở chính nơi này.' },
};
// Gear: one of each. w: held, by the roles named; a: worn by anybody. from: the fight that gives it; without one, it is a gift for an absurd quest.
const GEAR = {
  aovocay: { name: 'Áo vỏ cây', slot: 'a', from: 'w2', fx: () => `+${pct(tune.gearAo)} Máu`, hp: () => tune.gearAo },
  gaytram: { name: 'Gậy lõi trầm', slot: 'w', who: ['Quân sư'], from: 'elite', fx: () => `hồi máu mạnh thêm ${pct(tune.gearGay)}`, heal: () => tune.gearGay },
  giaodong: { name: 'Giáo đồng', slot: 'w', who: ['Hộ vệ', 'Mãnh tướng'], from: 'kho1', fx: () => `+${pct(tune.gearGiao)} Công và Thủ`, atk: () => tune.gearGiao, def: () => tune.gearGiao },
  khienmay: { name: 'Khiên mây', slot: 'a', from: 'kho2', fx: () => `vào trận có khiên ${tune.gearKhien}`, shield: () => tune.gearKhien },
  layno: { name: 'Lẫy nỏ đồng', slot: 'w', who: ['Xạ thủ'], from: 'trai1', fx: () => `+${pct(tune.gearLay)} Công`, atk: () => tune.gearLay },
  dacop: { name: 'Áo da cọp', slot: 'a', from: 'trai2', fx: () => `+${pct(tune.gearDa)} Máu và Công`, hp: () => tune.gearDa, atk: () => tune.gearDa },
  tamnguc: { name: 'Tấm che ngực đồng', slot: 'a', from: 'ben', fx: () => `+${pct(tune.gearTam)} Thủ`, def: () => tune.gearTam },
  khuyentai: { name: 'Khuyên tai hai đầu thú', slot: 'a', from: 'bo', fx: () => `vào trận +${tune.gearKhuyen} Linh khí`, lk: () => tune.gearKhuyen },
  riuxeo: { name: 'Rìu lưỡi xéo', slot: 'w', who: ['Mãnh tướng'], fx: () => `+${pct(tune.gearRiu)} Công`, atk: () => tune.gearRiu },
  nagoi: { name: 'Ná gỗ ổi', slot: 'w', who: ['Ký chủ'], fx: () => `+${pct(tune.gearNa)} Công`, atk: () => tune.gearNa },
  vongluclac: { name: 'Vòng đồng lục lạc', slot: 'a', fx: () => 'không dính Yếu và Bỏng', calm: () => 1 },
  tuingai: { name: 'Túi ngải cứu', slot: 'a', fx: () => `hồi ${pct(tune.gearNgai)} máu mỗi lượt`, regen: () => tune.gearNgai },
  nanhcop: { name: 'Bùa nanh cọp', slot: 'a', fx: () => `+${pct(tune.gearNanh)} đòn lên địch lớn`, big: () => tune.gearNanh },
};
const GEAR_KEYS = Object.keys(GEAR), GEAR_SLOT = { w: 'Vũ khí', a: 'Hộ thân' };
const pct = v => `${Math.round(v * 100)}%`, relicOf = k => (state.roster[k] ? state.roster[k].relic || 0 : 0);
const ENEMIES = {
  mang: { name: 'Măng Tinh', hp: 110, atk: 30, def: 20, ranged: false, verb: 'Đâm măng' },
  khi:  { name: 'Khỉ Đốt Tre', hp: 95, atk: 30, def: 8, ranged: true, burn: true, verb: 'Ném đuốc' },
  ran:  { name: 'Rắn Tre', hp: 130, atk: 34, def: 15, ranged: false, weak: true, verb: 'Cắn độc' },
  giao: { name: 'Giáo binh', hp: 180, atk: 55, def: 15, ranged: false, verb: 'Đâm giáo', ch: 1 },
  no:   { name: 'Nỏ binh', hp: 150, atk: 50, def: 8, ranged: true, verb: 'Bắn nỏ', ch: 1 },
  ve:   { name: 'Cận vệ', hp: 230, atk: 40, def: 40, ranged: false, guard: true, verb: 'Đập khiên', ch: 1 },
  veduc: { name: 'Cận vệ phủ Dực', hp: 230, atk: 40, def: 40, ranged: false, guard: true, verb: 'Đập khiên', ch: 1 },
  noduc: { name: 'Nỏ binh phủ Dực', hp: 150, atk: 50, def: 8, ranged: true, verb: 'Bắn nỏ', ch: 1 },
  giaoma: { name: 'Tay sai cầm giáo', hp: 180, atk: 55, def: 15, ranged: false, verb: 'Đâm giáo', ch: 1 },
  noma: { name: 'Tay sai bắn nỏ', hp: 150, atk: 50, def: 8, ranged: true, verb: 'Bắn nỏ', ch: 1 },
  cuop: { name: 'Thủ lĩnh cướp', tune: 'chief', ranged: false, big: true, verb: 'Bổ rìu', ch: 1 }, // tune: numbers come from config.js, <name>Hp, <name>Atk, <name>Def
  bduc: { name: 'Quan lang Dực', tune: 'duc', ranged: false, big: true, verb: 'Chém', ch: 1 },
  bmo:  { name: 'Bà Mo Bạch', tune: 'mo', ranged: true, verb: 'Ném lửa ma', ch: 1 },
  hotinh: { name: 'Hồ Tinh', tune: 'fox', ranged: true, big: true, verb: 'Lửa ma', ch: 1 },
  duoi: { name: 'Đuôi cáo', tune: 'tail', ranged: false, verb: 'Quật đuôi', ch: 1 },
  moc:  { name: 'Mộc Tinh', hp: 0, atk: 0, def: 0, ranged: false, big: true, verb: 'Quất cành' },
};
// target: melee (enemy front first) · enemy (any) · ally · none (no pick)
const SK = {
  danh:     { name: 'Đánh thường', cost: 0, target: 'melee', get desc() { return 'Đánh gần 100% một địch hàng trước'; } },
  ban:      { name: 'Bắn thường', cost: 0, target: 'enemy', get desc() { return `Bắn ${pct(tune.banMult)} một địch bất kỳ`; } },
  gay:      { name: 'Gõ gậy', cost: 0, target: 'enemy', get desc() { return `Phép ${pct(tune.goMult)} một địch bất kỳ`; } },
  ky:       { name: 'Ném đá', cost: 0, target: 'enemy', get desc() { return 'Đánh xa, yếu. Định ném điện thoại nhưng Hệ thống cấm'; } },
  roi:      { name: 'Roi sắt', cost: 2, target: 'melee', get desc() { return `Đánh gần ${pct(relicOf('giong') ? tune.roiRelicMult : tune.roiMult)} một địch`; } },
  nhotre:   { name: 'Nhổ tre đánh giặc', cost: 4, target: 'none', get desc() { return `${pct(tune.treMult)} vào cả hàng trước của địch`; } },
  dungnui:  { name: 'Dựng núi', cost: 1, target: 'none', get desc() { return `Khiên ${tune.nuiShield} cho cả hàng trước, 2 lượt`; } },
  nuichong: { name: 'Núi chồng núi', cost: 4, target: 'none', get desc() { return `Khiêu khích, chịu thay chiêu lớn, giảm ${pct(1 - tune.tauntCut)} sát thương nhận, 1 lượt`; } },
  lienchau: { name: 'Nỏ liên châu', cost: 2, target: 'none', get desc() { return `${tune.lienHits} phát × ${pct(tune.lienMult)} vào địch ngẫu nhiên`; } },
  tendong:  { name: 'Tên đồng', cost: 4, target: 'enemy', get desc() { return `${pct(tune.dongMult)}, xuyên khiên`; } },
  gaythan:  { name: 'Gậy thần', cost: 2, target: 'ally', get desc() { return `Hồi ${pct(tune.gayHeal)} máu một đồng đội${relicOf('chudt') ? ', giải hiệu ứng xấu' : ''}`; } },
  nonphep:  { name: 'Nón phép', cost: 4, target: 'none', get desc() { return 'Giải hiệu ứng xấu, chắn đòn kế tiếp cho cả đội'; } },
  longthan: { name: 'Long thân', cost: 1, target: 'none', get desc() { return `Khiêu khích, giảm ${pct(1 - tune.thornCut)} sát thương nhận, phản ${pct(relicOf('laclong') ? tune.thornRelicPct : tune.thornPct)} đòn đánh gần, 1 lượt`; } },
  goinuoc:  { name: 'Gọi nước', cost: 4, target: 'none', get desc() { return 'Hàng trước địch mất lượt đánh gần. Địch lớn chỉ bị Yếu'; } },
  buaxa:    { name: 'Búa xả', cost: 3, target: 'melee', get desc() { return `Đánh gần ${pct(tune.buaMult)} một địch, gấp ${tune.buaBig} lên địch lớn`; } },
  danthan:  { name: 'Đàn thần', cost: 4, target: 'none', get desc() { return `Choáng mọi địch 1 lượt. Nghe rồi thì ${tune.luteDeaf} lượt sau mới dính lại`; } },
  nothan:   { name: 'Nỏ thần', cost: 3, target: 'enemy', get desc() { return `${pct(tune.thanMult)}, xuyên cả hàng trước lẫn hàng sau`; } },
  mongrua:  { name: 'Móng rùa vàng', cost: 4, target: 'enemy', get desc() { return `${pct(tune.ruaMult)}. Địch còn dưới ${pct(tune.ruaPct)} máu gục luôn, trừ địch lớn`; } },
  trungtram: { name: 'Bọc trăm trứng', cost: 3, target: 'none', get desc() { return `Hồi ${pct(tune.trungHeal)} máu cả đội`; } },
  metien:   { name: 'Mẹ Tiên', cost: 4, target: 'fallen', get desc() { return `Đỡ một tướng đã gục đứng dậy với ${pct(tune.tienHeal)} máu`; } },
};
const SYS = [
  { id: 'scan', name: 'Quét dữ liệu', cost: 1, key: 'KeyZ', k: 'Z', desc: 'Lộ mục tiêu và sát thương của địch lượt này' },
  { id: 'swap', name: 'Hoán đổi', cost: 1, key: 'KeyX', k: 'X', desc: 'Đổi chỗ 2 tướng, không tốn lượt' },
  { id: 'hack', name: 'Hack chỉ số', cost: 2, key: 'KeyC', k: 'C', desc: '+30% sức đánh cả đội lượt này' },
  { id: 'relief', name: 'Gói cứu trợ', cost: 3, key: 'KeyV', k: 'V', desc: 'Hồi 30% máu cả đội, 1 lần mỗi trận' },
];

// ---- The System's voice -----------------------------------------------------------------
function say(s, glitch = false) { emit(() => { const q = state.sys.q; if (q.length >= 3) q.shift(); q.push(s); if (glitch) { state.sys.glitch = 0.7; SFX.glitch(); } }); }
function sysTalking() { return !!(state && state.sys && state.sys.cur && state.sys.shown < state.sys.cur.length); }
function sysUpdate(dt) {
  const s = state.sys; if (s.glitch > 0) s.glitch -= dt; if (s.wait > 0) { s.wait -= dt; return; }
  if (s.cur && s.shown < s.cur.length) {
    const prev = Math.floor(s.shown); s.shown = Math.min(s.cur.length, s.shown + dt * 46);
    if (Math.floor(s.shown) !== prev && prev % 3 === 0) SFX.blip();
  } else if (s.q.length) {
    s.hold -= dt;
    if (!s.cur || s.hold <= 0) { s.cur = s.q.shift(); s.shown = 0; s.hold = 1.4 + s.cur.length * 0.022; }
  }
}
// ---- Stats and growth ---------------------------------------------------------------------
function stat(key, lv, relic = 0) {
  const h = HEROES[key], m = (1 + tune.levelStatPct * (lv - 1)) * (1 + tune.relicPct * relic);
  return { hp: Math.round(h.hp * m * (1 + gearSum(key, 'hp'))), atk: Math.round(h.atk * m * (1 + gearSum(key, 'atk'))), def: Math.round(h.def * m * (1 + gearSum(key, 'def'))) };
}
// ---- Gear ---------------------------------------------------------------------------------
/** What a fighter's two pieces add up to for one effect (hp, atk, def, heal, shield, lk, calm, regen, big). */
function gearSum(key, what) { const g = state && state.worn && state.worn[key]; let n = 0; if (g) for (const s in g) if (g[s] && GEAR[g[s]][what]) n += GEAR[g[s]][what](); return n; }
const gearRole = key => (key === 'host' ? 'Ký chủ' : roleOf(key)), gearFits = (key, id) => !GEAR[id].who || GEAR[id].who.includes(gearRole(key));
const wearerOf = id => Object.keys(state.worn).find(k => state.worn[k][GEAR[id].slot] === id) || null;
/** Changes what a fighter has on; wounds keep their share of the HP, so swapping never heals. */
function setWorn(key, slot, id) {
  const max = () => (key === 'host' ? stat('host', state.hostLv) : stat(key, state.roster[key].lv, state.roster[key].relic)).hp, was = max(), hp = key === 'host' ? state.hostHp : state.roster[key].hp;
  (state.worn[key] = state.worn[key] || {})[slot] = id; const now = hp <= 0 ? 0 : hp >= was ? max() : Math.max(1, Math.floor(hp * max() / was));
  if (key === 'host') state.hostHp = now; else state.roster[key].hp = now;
}
/** Puts a piece on, taking it off whoever had it; on its own wearer it comes off. False if this fighter cannot use it. */
function wear(key, id) {
  if (!state.gear.includes(id) || key !== 'host' && !state.roster[key] || !gearFits(key, id)) return false;
  const old = wearerOf(id), slot = GEAR[id].slot; if (old) setWorn(old, slot, null); if (old !== key) setWorn(key, slot, id); return true;
}
/** "Tự mặc": fills the empty places of those going out, from the bag and from those staying home. Never moves what a person chose. */
const GEAR_TASTE = { 'Hộ vệ': ['tamnguc', 'khienmay', 'aovocay'], 'Mãnh tướng': ['nanhcop', 'dacop', 'khienmay'], 'Xạ thủ': ['nanhcop', 'dacop', 'khuyentai'], 'Quân sư': ['tuingai', 'aovocay', 'khuyentai'], 'Ký chủ': ['khuyentai', 'vongluclac', 'aovocay'] };
function dress() {
  const out = [...state.slots.filter(Boolean), 'host']; let n = 0;
  for (const slot of ['w', 'a']) for (const key of out) {
    if (state.worn[key] && state.worn[key][slot]) continue;
    const l = state.gear.filter(id => GEAR[id].slot === slot && gearFits(key, id) && !out.includes(wearerOf(id))), like = slot === 'w' ? ['riuxeo'] : GEAR_TASTE[gearRole(key)];
    const id = like.find(i => l.includes(i)) || l[0]; if (id) { wear(key, id); n++; }
  }
  return n;
}
/** A new piece for the bag; returns its line for the result panel. */
function gainGear(id) { if (!id || state.gear.includes(id)) return null; state.gear.push(id); state.gearNew = true; return `Trang bị: ${GEAR[id].name} (${GEAR[id].fx()})`; }
const gearFrom = tag => GEAR_KEYS.find(id => GEAR[id].from === tag), giftLeft = () => GEAR_KEYS.filter(id => !GEAR[id].from && !state.gear.includes(id));
/** For a save from before there was gear: what the fights already won would have given. */
function gearCatchUp() {
  const past = []; if (state.wins >= 2) past.push('w2'); if (state.eliteDown) past.push('elite');
  for (const q in STEPS) STEPS[q].forEach((s, i) => { if (state.mq > q || state.mq === Number(q) && (state.mp > i)) past.push(s.id); });
  past.forEach(tag => gainGear(gearFrom(tag)));
}
const xpNeed = lv => tune.xpPerLevel * lv;
function levelLoop(key, ups) {
  const r = state.roster[key];
  while (r.xp >= xpNeed(r.lv) && r.lv < state.hostLv) {
    const before = stat(key, r.lv, r.relic).hp; r.xp -= xpNeed(r.lv); r.lv++;
    r.hp += stat(key, r.lv, r.relic).hp - before; if (ups) ups.push(`${HEROES[key].name} lên cấp ${r.lv}`);
  }
  r.capped = r.lv >= state.hostLv && r.xp >= xpNeed(r.lv);
}
function hostLevelUp(why) {
  const before = stat('host', state.hostLv).hp; state.hostLv++;
  state.hostHp += stat('host', state.hostLv).hp - before;
  const ups = []; for (const k in state.roster) levelLoop(k, ups);
  SFX.levelUp();
  say(`Nhiệm vụ chính xong: ${why}. Ký chủ lên cấp ${state.hostLv}. Tướng giờ được lên tới cấp ${state.hostLv}.${ups.length ? ' ' + ups.join(', ') + '.' : ''}`);
}
const MAINQ = [
  { id: 'q1', text: 'Sống sót qua trận đầu tiên', lv: true },
  { id: 'q2', text: 'Tìm chỗ ngủ: nhà sàn giữa rừng', side: true },
  { id: 'q3', text: 'Thắng thêm 3 trận', need: 3, lv: true },
  { id: 'q4', text: 'Tìm bí mật trong rừng: một thân tre viền mực', side: true },
  { id: 'q5', text: 'Qua đèo: hạ Mộc Tinh' },
  { id: 'q6', text: 'Đem mảnh ấn vào triều, gặp vua Hùng' },
  { id: 'q11', text: 'Tìm chiếc khăn bỏ quên đâu đó ở Phong Châu', side: true, order: 1 },
  { id: 'q7', order: 1, text: 'Cứu kho lúa ở phía đông thành', lv: true },
  { id: 'q8', order: 2, text: 'Tìm trống đồng trong trại cướp phía bắc', lv: true },
  { id: 'q9', order: 3, text: 'Bắt quả tang ở bến sông, lúc trời tối', lv: true },
  { id: 'q12', text: 'Tìm chiếc vảy lạ bên bờ Hồ Tây', side: true, order: 4 },
  { id: 'q10', order: 4, text: 'Đưa Dực về từ hang Hồ Tây' },
];
function questDone(id) {
  if (state.qdone[id]) return; state.qdone[id] = true;
  const q = MAINQ.find(x => x.id === id), why = q.text.split(':')[0];
  if (q.lv) hostLevelUp(why);
  else if (q.side) { state.khiVan += tune.khiVanSide; SFX.levelUp(); say(`Xong việc: ${why}. +${tune.khiVanSide} Khí Vận. Lên cấp thì không, cái đó phải đánh mới có.`); }
}

// ---- Map: Rừng tre, about 2 × 2 screens -------------------------------------------------
const CELL = 40; let WW = 2560, WH = 1440, GW = WW / CELL, GH = WH / CELL; // the region the Ký chủ is in; useRegion() changes them
const PATHPTS = [300, 1180, 700, 1110, 1150, 935, 1500, 800, 1900, 560, 2250, 335, 2470, 190];
const PLACE = { desk: { x: 250, y: 1150 }, nha: { x: 1150, y: 860 }, nhaDoor: { x: 1150, y: 935 }, secret: { x: 420, y: 300 }, pass: { x: 2250, y: 335 }, exit: { x: 2470, y: 180 } };
const MON = [
  { x: 650, y: 1150, g: ['mang'], first: true },
  { x: 900, y: 640, g: ['mang', 'mang'] },
  { x: 1450, y: 1160, g: ['ran', 'mang'] },
  { x: 700, y: 430, g: ['khi', 'mang'] },
  { x: 1720, y: 930, g: ['ran', 'khi', 'mang'] },
  { x: 1250, y: 360, g: ['mang', 'khi', 'khi'] },
  { x: 1980, y: 1160, g: ['ran', 'ran', 'khi'] },
  { x: 1830, y: 400, g: ['ran', 'mang', 'khi'] },
];
const RESCUE = { x: 940, y: 1020, g: ['khi', 'khi'], rescue: true }; // they hold still around him until the first battle is won
const onMap = m => m.alive && (!m.rescue || state.qdone.q1);
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function pathDist(x, y) { let m = 1e9; for (let i = 0; i < PATHPTS.length - 2; i += 2) m = Math.min(m, segDist(x, y, PATHPTS[i], PATHPTS[i + 1], PATHPTS[i + 2], PATHPTS[i + 3])); return m; }
const OBST = [], CLUMPS = [], ROCKS = [], RIDGE = [];
(function layout() {
  const r = makeRng(7);
  const keep = [PLACE.desk, PLACE.nha, PLACE.secret, PLACE.pass, PLACE.exit, ...MON];
  // the ridge that makes the pass: only way east is through Mộc Tinh's gap
  const lines = [[2050, -40, 2250, 335], [2250, 335, 2620, 780]];
  for (const [ax, ay, bx, by] of lines) {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 70);
    for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (Math.hypot(x - PLACE.pass.x, y - PLACE.pass.y) < 80) continue; RIDGE.push({ x, y, r: 62 }); }
  }
  for (let tries = 0; tries < 900 && CLUMPS.length < 80; tries++) {
    const x = 40 + r() * (WW - 80), y = 60 + r() * (WH - 100);
    if (pathDist(x, y) < 95) continue;
    if (keep.some(p => Math.hypot(p.x - x, p.y - y) < 120)) continue;
    if (RIDGE.some(p => Math.hypot(p.x - x, p.y - y) < 110)) continue;
    if (CLUMPS.some(p => Math.hypot(p.x - x, p.y - y) < 70)) continue;
    CLUMPS.push({ x, y, r: 26 + r() * 10, n: 4 + Math.floor(r() * 4), seed: Math.floor(r() * 1e6) });
  }
  for (let i = 0; i < 14; i++) { const x = r() * WW, y = r() * WH;
    if (pathDist(x, y) < 80 || keep.some(p => Math.hypot(p.x - x, p.y - y) < 100)) continue; ROCKS.push({ x, y, r: 16 + r() * 12 }); }
  OBST.push(...CLUMPS, ...ROCKS, ...RIDGE, { x: PLACE.nha.x, y: PLACE.nha.y - 20, r: 58 }, { x: PLACE.desk.x, y: PLACE.desk.y - 10, r: 30 });
})();
let obst = OBST, wall = null; // what stops a walker in this region: circles, and a test for anything that is not a circle
const BLOCKER = { x: PLACE.pass.x, y: PLACE.pass.y, r: 52 }; // Mộc Tinh, until beaten
function blockedAt(x, y, pr = 14) {
  if (x < pr || y < pr + 20 || x > WW - pr || y > WH - pr) return true;
  if (wall && wall(x, y, pr)) return true;
  for (const o of obst) if ((x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + pr) ** 2) return true;
  if (state.region === 'rung' && !state.eliteDown && (x - BLOCKER.x) ** 2 + (y - BLOCKER.y) ** 2 < (BLOCKER.r + pr) ** 2) return true;
  return false;
}
function findPath(sx, sy, tx, ty) { // A* on a 40 px grid: "chạm đâu đi đó, tự tìm đường"
  const cx = x => clamp(Math.floor(x / CELL), 0, GW - 1), cy = y => clamp(Math.floor(y / CELL), 0, GH - 1);
  const strict = true, free = (i, j) => !blockedAt(i * CELL + CELL / 2, j * CELL + CELL / 2);
  const s = cy(sy) * GW + cx(sx), goal = cy(ty) * GW + cx(tx);
  const g = new Map([[s, 0]]), from = new Map(), open = [s], closed = new Set();
  const h = n => Math.hypot(n % GW - goal % GW, Math.floor(n / GW) - Math.floor(goal / GW));
  let best = s, bestH = h(s), guard = 0;
  while (open.length && guard++ < 3000) {
    let bi = 0; for (let i = 1; i < open.length; i++) if (g.get(open[i]) + h(open[i]) < g.get(open[bi]) + h(open[bi])) bi = i;
    const n = open.splice(bi, 1)[0]; if (n === goal) { best = n; break; }
    closed.add(n); const ni = n % GW, nj = Math.floor(n / GW);
    if (h(n) < bestH) { bestH = h(n); best = n; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const i = ni + di, j = nj + dj;
      if (i < 0 || j < 0 || i >= GW || j >= GH) continue; const m = j * GW + i;
      if (closed.has(m) || !free(i, j) || strict && [0.25, 0.5, 0.75].some(q => blockedAt((ni + di * q + 0.5) * CELL, (nj + dj * q + 0.5) * CELL))) continue; // nor a stone between two free cells
      if (di && dj && (!free(ni + di, nj) || !free(ni, nj + dj))) continue;
      const ng = g.get(n) + (di && dj ? 1.414 : 1);
      if (!g.has(m) || ng < g.get(m)) { g.set(m, ng); from.set(m, n); if (!open.includes(m)) open.push(m); }
    }
  }
  const out = []; let n = best;
  while (n !== s && from.has(n)) { out.unshift({ x: (n % GW) * CELL + CELL / 2, y: Math.floor(n / GW) * CELL + CELL / 2 }); n = from.get(n); }
  if (best === goal && !blockedAt(tx, ty)) out.push({ x: tx, y: ty });
  return out;
}

let mapLayer = null, fog = null; // both one number per art pixel: the ground, and how clear of cloud it is

// ---- Game state ---------------------------------------------------------------------------
let scene, state;
function newGame() {
  state = {
    t: 0, gained: '', khiVan: 0, hostLv: 1, hostHp: HEROES.host.hp, roster: {}, slots: [null, null, null],
    px: 330, py: 1195, path: [], walked: 0, sinceEvent: 0, day: 1, hourBase: 0,
    rescued: false, suLeft: false, monsters: [...MON, RESCUE].map(m => ({ ...m, hx: m.x, hy: m.y, wx: m.x, wy: m.y, alive: true, spotted: false })),
    region: 'rung', intro: { i: 0, t: 0 }, fade: 0, court: 0, su: null, mq: 0, mp: 0, mnext: 1, mreport: false, carry: null, track: {}, eliteDown: false, relicTaken: false, qdone: {}, q3base: 0, battles: 0, wins: 0, summons: 0, freeSummon: 0,
    modal: null, sys: { q: [], cur: '', shown: 0, hold: 0, glitch: 0 }, lastRest: { x: 330, y: 1195, name: 'chỗ tỉnh dậy' },
    eventsLeft: ROAD.map((_, i) => i), relics: {}, gear: [], worn: {}, gearNew: false, bossLosses: 0, auto: false, bonusLk: 0, marker: null, b: null, sm: null, inPlace: {}, spottedOnce: false, lastReveal: { x: -999, y: 0 },
  };
}
function reset() {
  seed = Number(params.get('seed')) || CONFIG.seed;
  newGame(); for (const k in REGION) if (REGION[k].fog) REGION[k].fog.fill(0); useRegion('rung');
  reveal(state.px, state.py, 2.6);
}
const GIO = ['Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần'];
function hourIdx() { return (state.hourBase + Math.floor(state.walked / tune.canhGioPx)) % 12; }
function dayNow() { return state.day + Math.floor((state.hourBase + Math.floor(state.walked / tune.canhGioPx)) / 12); }
// People talk in a wood-framed box at the foot of the screen; the System keeps its own cyan window.
const PEOPLE = { hung: 'Vua Hùng', su: 'Lạc hầu Sứ', duc: 'Quan lang Dực', mo: 'Bà Mo Bạch', ho: 'Hồ Tinh', host: 'Ký chủ' };
/** Plays lines [[who, text], …] one tap at a time, then calls after(). */
function openTalk(lines, after) { state.sys.shown = state.sys.cur.length; openModal({ kind: 'talk', lines, i: 0, n: 0, t: 0, after }); }
function talkUpdate(m, dt) { m.t += dt; m.n = Math.min(m.lines[m.i][1].length, m.n + dt * tune.talkCps); }
function talkNext(skip) { // first tap finishes the line, the next one moves on
  const m = state.modal; if (!skip && m.n < m.lines[m.i][1].length) { m.n = m.lines[m.i][1].length; return; }
  SFX.click(); if (!skip && m.i + 1 < m.lines.length) { m.i++; m.n = 0; return; }
  state.modal = null; if (m.after) m.after();
}
function openModal(m) { state.modal = m; state.path = []; SFX.mo(); }

// ---- Road events: each happens once, in its own region (forest unless at says otherwise) ------
const ROAD = [
  { title: 'Bà cụ gánh củi', body: 'Một bà cụ gánh củi bị kẹt chân trong bụi tre. Hệ thống: "Giúp đi, quốc vận nó tính KPI đấy."',
    opts: [['Giúp bà (mất một canh giờ)', () => { state.walked += tune.canhGioPx; state.khiVan += 8; say('Ting! +8 Khí Vận. Việc tốt quy ra điểm, tôi hút một ít thôi. Ít thật mà.'); }],
           ['Đi tiếp', () => say('Ok. Vô cảm. Tôi ghi sổ rồi nhé.')]] },
  { title: 'Tay nải lạ', body: 'Một tay nải nằm giữa đường, không ai trông. Hệ thống: "Hàng không rõ nguồn gốc. Mở là tự chịu."',
    opts: [['Mở ra', () => { if (rng() < 0.5) { healAll(0.3); SFX.heal(); say('Trong có xôi với thuốc nam. Cả đội hồi 30% máu. Hên thôi, đừng tập thành thói quen.'); }
                              else { say('Bẫy. Ai bảo mở. Tôi nói rồi mà.', true); startBattle(['mang', 'mang'], { ambush: true }); } }],
           ['Kệ nó', () => say('Khôn. Lần đầu tiên tôi thấy ông khôn.')]] },
  { title: 'Hệ thống mất sóng', body: 'Bảng Hệ thống nhấp nháy. "Đang cập nhật bản vá... 3%... 2%... ơ sao lại lùi."',
    opts: [['Đợi nó (nhận Khí Vận bồi thường)', () => { state.khiVan += 5; say('Cập nhật xong. Bồi thường 5 Khí Vận. Đừng review 1 sao nhé.', true); }],
           ['Lắc điện thoại', () => say('ĐỪNG LẮC. Chóng mặt. Tôi là Hệ thống chứ không phải ly trà sữa.', true)]] },
  { title: 'Tổ ong trên cành', body: 'Tổ ong to bằng cái nón, mật nhỏ từng giọt. Hệ thống: "Có mật thì có ong. Tôi chỉ nói vậy thôi."',
    opts: [['Trèo lên lấy mật (Ký chủ bị đốt)', () => { healAll(0.25); state.hostHp = Math.max(1, state.hostHp - Math.round(stat('host', state.hostLv).hp * 0.4)); SFX.heal(); say('Cả đội hồi 25% máu. Riêng ông thì sưng. Hy sinh vì tập thể, đáng ghi nhận.'); }],
           ['Đi vòng', () => say('Sợ ong mà dám đánh yêu quái. Tôi không phán xét. Tôi chỉ ghi sổ.')]] },
  { title: 'Ông lão ra câu đố', body: 'Một ông lão ngồi bên đường, vuốt râu hỏi: "Bốn cột trụ biết đi, một vòi hút cạn ao, hai cái quạt chẳng ai cầm. Là con gì?"',
    opts: [['Con voi', () => { state.khiVan += 12; SFX.levelUp(); say('Đúng! +12 Khí Vận. Tôi có nhắc bài đâu, ông tự nghĩ đấy. Tôi tự hào một chút.'); }],
           ['Con trâu', () => say('Trâu nào có vòi hả ông. Ông lão cười, còn tôi thì không cười nổi.')],
           ['Cái máy bơm có quạt', () => say('Ở đây chưa có điện. Ông lão nhìn ông rất lâu. Tôi xin phép giả vờ không quen.')]] },
  { title: 'Khuyến mãi giờ vàng', body: 'Bảng Hệ thống nháy liên tục: "Đổi 10 Khí Vận lấy 3 Linh khí cho trận sau. Chỉ hôm nay. Ngày nào cũng chỉ hôm nay."',
    opts: [['Đổi (−10 Khí Vận)', () => { if (state.khiVan < 10) { say('Không đủ 10 Khí Vận mà cũng bấm mua. Tôi đánh giá cao sự tự tin.'); SFX.denied(); return; } state.khiVan -= 10; state.bonusLk = 3; SFX.gold(); say('Chốt đơn. Trận sau vào với thêm 3 Linh khí. Miễn đổi trả.'); }],
           ['Không mua', () => say('Khách khó tính. Tôi lại phải chạy quảng cáo tiếp.')]] },
  { title: 'Người thợ săn lạc đường', body: 'Một người thợ săn đi vòng quanh từ sáng, hỏi đường ra khỏi rừng. Hệ thống: "Ông cũng lạc mà. Hai người lạc gặp nhau gọi là đoàn."',
    opts: [['Đưa ra đường mòn (mất một canh giờ)', () => { state.walked += tune.canhGioPx; reveal(PLACE.secret.x, PLACE.secret.y, 1.2); state.khiVan += 5; say('+5 Khí Vận. Ông ấy kể phía tây bắc có một thân tre lạ, tôi đã vén mây chỗ đó rồi.'); }],
           ['Chỉ hướng rồi đi', () => say('Ông chỉ về hướng đông. Tôi mong là đúng. Thật lòng đấy.')]] },
  { at: 'chau', title: 'Bà hàng bánh', body: 'Mùi lá dong và gạo nếp thơm cả góc đường. Hệ thống: "Một cặp bánh, năm Khí Vận. Tôi không ăn được, ông ăn rồi tả lại nhé."',
    opts: [['Mua một cặp (−5 Khí Vận)', () => { if (state.khiVan < 5) { say('Năm Khí Vận cũng không có. Bà ấy cho ông ngửi miễn phí kìa.'); SFX.denied(); return; } state.khiVan -= 5; healAll(0.35); SFX.heal(); say('Cả đội hồi 35% máu. Ông tả "ngon". Bốn nghìn năm văn hiến, ông tả "ngon".'); }],
           ['Đi tiếp', () => say('Nhịn. Được. Bụng ông vừa kêu, tôi có ghi âm.')]] },
  { at: 'chau', title: 'Trâu nằm giữa đường', body: 'Một con trâu nằm ngang lối, chú bé chăn trâu kéo mãi không nhúc nhích. Hệ thống: "Kẹt xe. Đi đâu cũng gặp."',
    opts: [['Giúp chú bé (mất một canh giờ)', () => { state.walked += tune.canhGioPx; state.khiVan += 12; say('+12 Khí Vận. Con trâu đứng dậy vì nó chán, nhưng tôi vẫn tính công cho ông.'); }],
           ['Trèo qua lưng nó', () => { state.hostHp = Math.max(1, state.hostHp - Math.round(stat('host', state.hostLv).hp * 0.2)); say('Nó hất ông xuống ruộng. Ký chủ mất 20% máu. Trâu: một, Ký chủ: không.', true); }]] },
  { at: 'chau', title: 'Lính tuần hỏi chuyện', body: 'Hai người lính tuần chặn lại, nhìn bộ quần áo lạ của ông: "Ông từ đâu tới?" Hệ thống: "Đừng nói thật. À mà nói thật họ cũng không tin."',
    opts: [['"Tôi giúp việc cho Lạc hầu Sứ."', () => { state.khiVan += 6; say('+6 Khí Vận. Quen biết quan chức, đi đâu cũng dễ. Thời nào cũng vậy.'); }],
           ['"Từ bốn nghìn năm sau."', () => { SFX.glitch(); say('Họ cười, rồi chỉ ông tới nhà Bà Mo xem bói. Đừng tới. Tôi nói nghiêm túc đấy.', true); }]] },
  { at: 'chau', title: 'Gà trống gáy trưa', body: 'Một con gà trống đậu trên cọc rào, gáy giữa trưa, nhìn thẳng vào ông. Hệ thống: "Đừng nhìn tôi. Con này không phải do tôi triệu hồi."',
    opts: [['Cho nó nắm thóc', () => { state.khiVan += 8; say('+8 Khí Vận. Nó gáy thêm một tiếng. Tôi nghĩ đó là đánh giá năm sao.'); }],
           ['Gáy lại nó', () => say('Ông gáy. Cả xóm nhìn. Tôi tạm ngắt kết nối năm phút.', true)]] },
];
function healAll(p) {
  state.hostHp = Math.min(stat('host', state.hostLv).hp, state.hostHp + Math.round(stat('host', state.hostLv).hp * p));
  for (const k in state.roster) { const r = state.roster[k], m = stat(k, r.lv, r.relic).hp; r.hp = Math.min(m, r.hp + Math.round(m * p)); }
}
function restFull() { healAll(1); }

// ---- Scene: play (the map) ----------------------------------------------------------------
function camera() { return { x: clamp(state.px - W / 2, 0, WW - W), y: clamp(state.py - H / 2 - 30, 0, WH - H) }; }
function mapUpdate(dt) {
  state.fade = Math.max(0, state.fade - dt * 1.2);
  if (!state.modal || state.modal.kind !== 'talk') sysUpdate(dt); // the System holds its tongue while people talk
  if (state.modal) {
    const m = state.modal;
    if (m.kind === 'talk') { talkUpdate(m, dt); if (pressed('Escape')) talkNext(true); else if (pressed('Enter') || pressed('Space')) talkNext(); }
    else if (m.opts) { m.opts.forEach((o, i) => { if (pressed('Digit' + (i + 1))) chooseOpt(i); }); if (pressed('Enter')) chooseOpt(0); if (pressed('Escape')) chooseOpt(m.opts.length - 1); }
    else if (m.kind === 'team' && pressed('KeyE')) { gearTab(m); SFX.click(); }
    else if (pressed('Escape') || pressed('Enter')) { if (m.kind === 'team') closeTeam(); else state.modal = null; }
    return;
  }
  if (pressed('KeyP') || pressed('Escape')) { scene = 'pause'; return; }
  if (pressed('KeyT')) openTeam(); if (pressed('KeyE')) openGear();  if (pressed('KeyJ')) openModal({ kind: 'quests' });
  if (pressed('KeyG')) trySummon();
  saveTick(dt); if (state.region === 'chau') suWalk(dt);
  let vx = 0, vy = 0;
  if (down.has('ArrowLeft') || down.has('KeyA')) vx -= 1; if (down.has('ArrowRight') || down.has('KeyD')) vx += 1;
  if (down.has('ArrowUp') || down.has('KeyW')) vy -= 1; if (down.has('ArrowDown') || down.has('KeyS')) vy += 1;
  if (vx || vy) { state.path = []; state.marker = null; }
  else if (state.path.length) {
    const p = state.path[0], dx = p.x - state.px, dy = p.y - state.py, d = Math.hypot(dx, dy);
    if (d < 8) state.path.shift(); else { vx = dx / d; vy = dy / d; }
    if (!state.path.length) state.marker = null;
  }
  let moved = 0;
  if (vx || vy) {
    const l = Math.hypot(vx, vy), sp = tune.walkSpeed * dt, ox = state.px, oy = state.py;
    const nx = state.px + vx / l * sp, ny = state.py + vy / l * sp;
    if (!blockedAt(nx, state.py)) state.px = nx; if (!blockedAt(state.px, ny)) state.py = ny;
    moved = Math.hypot(state.px - ox, state.py - oy);
    if (moved < sp * 0.2 && state.path.length) state.path.shift();
  }
  if (moved > 0) {
    const h0 = hourIdx(); state.walked += moved; state.sinceEvent += moved;
    if (hourIdx() !== h0) { const h = GIO[hourIdx()]; say(h === 'Tuất' && state.region === 'rung' ? 'Trời tối rồi. Rừng tre ban đêm, wifi vẫn không có, ma thì có thể có.' : `Giờ ${h} rồi. Đi bộ không có xe ôm, tôi hiểu nỗi đau.`); }
    if (Math.floor(state.walked / 26) !== Math.floor((state.walked - moved) / 26)) SFX.step();
    if (Math.hypot(state.px - state.lastReveal.x, state.py - state.lastReveal.y) > 14) { reveal(state.px, state.py); state.lastReveal = { x: state.px, y: state.py }; }
    if (state.region !== 'rung') { herePlaces(); if (!state.modal && scene === 'play') roadEvent(); return; } // nothing prowls outside the forest
    // wandering monsters move only while the Ký chủ walks
    for (const m of state.monsters) {
      if (!m.alive || m.rescue) continue;
      const d = Math.hypot(state.px - m.x, state.py - m.y), msp = tune.monsterSpeed * moved;
      if (d < tune.monsterSight || m.spotted && d < tune.monsterSight * 1.6) {
        if (!m.spotted) { m.spotted = true; m.bang = 1.2; SFX.mo(); if (!state.spottedOnce) { state.spottedOnce = true; say('Ủa alo, có quái nhìn thấy ông rồi. Dấu chấm than đỏ đó. Chạy hay đánh tùy ông.'); } }
        m.x += (state.px - m.x) / d * msp; m.y += (state.py - m.y) / d * msp;
      } else {
        m.spotted = false;
        if (Math.hypot(m.wx - m.x, m.wy - m.y) < 6) { m.wx = m.hx + (rng() - 0.5) * 220; m.wy = m.hy + (rng() - 0.5) * 160; }
        const wd = Math.hypot(m.wx - m.x, m.wy - m.y); m.x += (m.wx - m.x) / wd * msp * 0.5; m.y += (m.wy - m.y) / wd * msp * 0.5;
      }
      if (Math.hypot(state.px - m.x, state.py - m.y) < 40) { startBattle(m.g, { monster: m, first: m.first }); return; }
    }
    if (roadEvent()) return;
  }
  herePlaces();
}
/** Now and then, after enough walking, something happens on the road. True when it does. */
function roadEvent() {
  if (state.sinceEvent <= tune.eventEveryPx) return false; state.sinceEvent = 0;
  if (!state.qdone.q1 || state.region === 'ho' || state.region === 'chau' && (state.court < 2 || isNight() || state.su.path.length)) return false;
  const l = state.eventsLeft.filter(i => ROAD[i] && (ROAD[i].at || 'rung') === state.region); if (!l.length || rng() >= tune.eventChance) return false;
  const i = pick(l), e = ROAD[i]; state.eventsLeft = state.eventsLeft.filter(j => j !== i);
  openModal({ title: e.title, body: e.body, opts: e.opts.map(([label, fn]) => ({ label, fn })) }); return true;
}
/** Picks a relic up: its general grows a tier, or, not here yet, will answer the next summon. */
function takeRelic(k) {
  const R = RELICS[k], r = state.roster[k]; if (r) { const was = stat(k, r.lv, r.relic).hp; r.relic = (r.relic || 0) + 1; r.hp += stat(k, r.lv, r.relic).hp - was; } else state.relics[k] = 1;
  questDone(R.quest); SFX.stamp(); const n = HEROES[k].name;
  openModal({ title: 'Di vật: ' + R.name, body: `${R.body} ${r ? `${n} nhận ra ngay, lên Bậc 1` : `Đây là vật của ${n}. Lần triệu hồi tới, người ấy sẽ đáp lời và vào đội ở Bậc 1`}: +${pct(tune.relicPct)} chỉ số, ${R.fx()}. Thêm ${tune.khiVanSide} Khí Vận.`, opts: [{ label: 'Nhận', fn: () => {} }] });
}
const herePlaces = () => (state.region === 'chau' ? townPlaces() : state.region === 'ho' ? hoPlaces() : places());
function near(p, r) { return Math.hypot(state.px - p.x, state.py - p.y) < r; }
function passMissing() { // the Ký chủ leaves the forest at level 3, with Lạc hầu Sứ saved
  const out = [], need = MAINQ.find(q => q.id === 'q3').need, left = state.qdone.q1 ? need - (state.wins - state.q3base) : need + 1;
  if (!state.qdone.q3) out.push(`thắng thêm ${left} trận`); if (!state.rescued) out.push('cứu người đang kêu trong rừng');
  return out;
}
const passOpen = () => !passMissing().length;
function enter(name, inside) { const was = state.inPlace[name]; state.inPlace[name] = inside; return inside && !was; }
function places() {
  if (enter('nha', near(PLACE.nhaDoor, 70))) openModal({ title: 'Nhà sàn', body: 'Một nhà sàn bỏ trống, bếp còn tro ấm. Nghỉ ở đây thì cả đội hồi đầy máu, sang sáng hôm sau, và đây thành điểm nghỉ: thua trận thì về đây.',
    opts: [{ label: 'Nghỉ lại đến sáng', fn: () => { restFull(); const passed = 12 - hourIdx(); state.walked += passed * tune.canhGioPx; state.lastRest = { x: PLACE.nhaDoor.x, y: PLACE.nhaDoor.y + 20, name: 'nhà sàn' };
      if (!state.qdone.q2) questDone('q2'); else say('Ngủ ngon. Tôi thì không ngủ, tôi đếm Khí Vận.'); SFX.heal(); } },
      { label: 'Đi tiếp', fn: () => { if (!state.qdone.q2) say('Không nghỉ à? Tôi vẫn tính nhiệm vụ là xong khi ông nghỉ ở đây nhé.'); } }] });
  if (!state.relicTaken && enter('secret', near(PLACE.secret, 60))) {
    state.relicTaken = true; takeRelic('giong'); return;
  }
  const cap = state.monsters.find(m => m.rescue); if (onMap(cap) && enter('su', near(cap, 80))) { askRescue(cap); return; }
  if (state.eliteDown && enter('exit', near(PLACE.exit, 100))) { openModal({ title: 'Đường sang Phong Châu', body: 'Bên kia đèo là ruộng lúa chín, xa nữa là mái cong của kinh đô. Hệ thống: "Từ đây có đường, có nhà, có vua. Có wifi thì chưa."',
    opts: [{ label: 'Đi Phong Châu', fn: toTown }, { label: 'Ở lại rừng thêm', fn: () => {} }] }); return; }
  if (!state.eliteDown && enter('pass', near(PLACE.pass, 110))) if (!passOpen()) openModal({ title: 'Đèo: chưa qua được', body: `Mộc Tinh to bằng cái nhà, đứng chắn giữa đèo. Hệ thống: "Khoan. Ông còn phải ${passMissing().join(' và ')}. Lên đó bây giờ là đi nộp mạng, mà tôi thì chưa có Ký chủ dự bị."`,
    opts: [{ label: 'Quay lại rừng', fn: () => { state.px -= 60; state.py += 40; state.inPlace.pass = false; } }] });
  else openModal({ title: 'Đèo: Mộc Tinh chặn đường', body: 'Một cây cổ thụ thành tinh đứng chắn giữa đèo, rễ quét qua lại. Hệ thống: "Tinh anh. Nó gồng chiêu đấy, đọc kỹ ý đồ trước khi chơi dại."',
    opts: [{ label: 'Vào trận', fn: () => startBattle(['moc', 'mang', 'khi'], { elite: true }) }, { label: 'Lui lại', fn: () => { state.px -= 60; state.py += 40; state.inPlace.pass = false; } }] });
}
// ---- Phong Châu: the road in, the court, the first order --------------------------------
/** Leaves the forest for the capital; the walk over the pass takes until next morning. */
function toTown() {
  const h = hourIdx(); state.walked += (13 - h) * tune.canhGioPx; state.fade = 1.6; state.path = []; state.marker = null; state.inPlace = {}; state.sinceEvent = 0;
  useRegion('chau'); state.px = TOWN.start.x; state.py = TOWN.start.y; state.su = { ...TOWN.suGate, path: [], flip: true };
  state.lastReveal = { x: state.px, y: state.py }; reveal(state.px, state.py, 1.3); reveal(TOWN.suGate.x, TOWN.suGate.y);
  state.lastRest = { x: TOWN.guest.x, y: TOWN.guest.y, region: 'chau', name: 'nhà khách' }; setMusic(mapMusic()); SFX.drum(); say('Phong Châu. Kinh đô nước Văn Lang. Giờ cao điểm: ba con trâu. Lạc hầu Sứ kìa, ra chào người ta đi.', true);
}
function suWalk(dt) { // Lạc hầu Sứ leads the way to the court on his own feet
  const s = state.su; if (!s || !s.path.length) return; const p = s.path[0], d = Math.hypot(p.x - s.x, p.y - s.y), sp = tune.walkSpeed * tune.guideSpeed * dt;
  if (d <= sp) { s.x = p.x; s.y = p.y; s.path.shift(); if (!s.path.length) s.flip = true; return; }
  s.x += (p.x - s.x) / d * sp; s.y += (p.y - s.y) / d * sp; if (Math.abs(p.x - s.x) > 1) s.flip = p.x < s.x;
}
function townPlaces() {
  if (stepCheck()) return;
  if (!state.qdone.q11 && state.court >= 2 && enter('khan', near(TOWN.secret, 56))) { takeRelic('chudt'); return; }
  if (state.court === 0 && enter('suGate', near(state.su, 130))) {
    state.court = 1; openTalk([['su', 'Ông tới rồi. Tôi đã tâu chuyện lũ khỉ cầm đuốc, vua đang đợi ở sân triều.'], ['su', 'Ông đem theo mảnh ấn thì tốt quá. Đi theo tôi.']],
      () => { state.su.path = findPath(state.su.x, state.su.y, TOWN.suCourt.x, TOWN.suCourt.y); }); return; }
  if (enter('court', near(TOWN.court, 120))) {
    if (state.court >= 2) { if (state.mreport) report(); else if (state.mnext > state.mq) takeOrder(); else say(state.mq === 4 ? 'Vua không nói gì, chỉ nhìn ra phía hồ. Đi thôi.' : 'Vua đang đợi tin. Bảng nhiệm vụ (J) ghi chỗ phải tới đấy.'); return; }
    state.court = 2; Object.assign(state.su, TOWN.suCourt, { path: [], flip: true }); reveal(TOWN.court.x, TOWN.court.y - 160, 1.5); SFX.drum();
    openTalk([['su', 'Tâu vua, đây là người đã cứu thần trong rừng. Vật này rơi ra từ thân Mộc Tinh.'], ['hung', 'Mảnh ấn của triều đình. Vì sao nó nằm trong bụng yêu quái?'],
      ['duc', 'Ấn này bị trộm từ tháng trước, thưa cha. Con đã cho người đi tìm.'], ['mo', 'Người lạ đến cùng điềm gở, thưa vua. Tre trong rừng cũng đã bật gốc rồi.'],
      ['hung', 'Người lạ hay người quen, ta xem việc họ làm.'], ['hung', 'Kho lúa phía đông đang bị cướp chiếm, dân sắp đứt bữa. Ngươi giữ được lúa cho dân, ta sẽ nghe ngươi nói.']], takeOrder); return; }
  if (enter('khach', near(TOWN.guest, 64))) { openModal({ title: 'Nhà khách', body: 'Nhà sàn cạnh sân triều, chiếu mới, bếp ấm. Nghỉ ở đây thì cả đội hồi đầy máu và sang sáng hôm sau.',
    opts: [...(state.mq === 3 && !state.mreport && !isNight() ? [{ label: 'Nghỉ tới trời tối', fn: () => { restFull(); state.walked += (20 - hourIdx()) % 12 * tune.canhGioPx; state.fade = 1.4; SFX.heal(); setMusic(mapMusic()); say('Trời tối rồi. Ra bến sông đi. Đi nhẹ thôi, giày da của ông kêu lắm.'); } }] : []), { label: 'Nghỉ lại đến sáng', fn: () => { restFull(); state.walked += (13 - hourIdx()) * tune.canhGioPx; state.fade = 1.4; SFX.heal(); setMusic(mapMusic()); say('Ngủ ngon. Khách sạn không sao, nhưng nhìn thấy cả trời sao.'); } }, { label: 'Đi tiếp', fn: () => {} }] }); return; }
  if (state.mq < 1 && enter('kho', near(TOWN.store, 110))) say('Kho lúa đóng im ỉm, bên trong có tiếng gươm. Có lệnh vua hẵng vào, tôi không bảo lãnh đâu.');
  if (state.mq < 2 && enter('trai', near(TOWN.camp, 300))) say('Phía trước mù mịt mây. Tôi không thấy gì, mà tôi không thấy gì thì ông đừng vào.');
  if (enter('ben', near(TOWN.dock, 90))) {
    if (state.mq === 4) openModal({ title: 'Thuyền của vua', body: 'Người lái đò cúi chào rồi nhìn về phía hồ, nơi sương chưa bao giờ tan. Hệ thống: "Đi rồi vẫn quay lại được. Cái này tôi hứa thật."', opts: [{ label: 'Sang Hồ Tây', fn: toHo }, { label: 'Chưa đi', fn: () => {} }] });
    else say(state.mq === 3 && !state.mreport ? 'Còn sáng quá, chẳng ai làm việc mờ ám giờ này. Về nhà khách nghỉ tới tối đi.' : 'Bến sông. Ban ngày chỉ có thuyền chở lúa. Ban đêm thì tôi chưa biết.'); }
}
function askRescue(m) {
  openModal({ title: 'Có người kêu cứu', body: 'Hai con Khỉ Đốt Tre cầm đuốc vây một ông áo chàm. Hệ thống: "Người của vua Hùng đấy. Cứu đi, sau này còn có chỗ nhờ. Hai con này ném lửa từ xa, dính là Bỏng."',
    opts: [{ label: 'Xông vào cứu', fn: () => startBattle(m.g, { monster: m, rescue: true }) }, { label: 'Lui lại chuẩn bị', fn: () => {} }] });
}
function chooseOpt(i) { const m = state.modal; state.modal = null; SFX.click(); m.opts[i].fn(); }
function mapClick(x, y) {
  if (state.modal) return;
  const c = camera(), wx = x + c.x, wy = y + c.y;
  state.path = findPath(state.px, state.py, wx, wy); state.marker = { x: wx, y: wy, t: 0 };
}
function trySummon() {
  if (state.freeSummon > 0) { state.freeSummon--; startSummon(true); return; }
  if (ROSTER_KEYS.every(k => state.roster[k])) { say('Hết anh linh ở Chương 1 rồi. Tám người là đủ ồn rồi.'); SFX.denied(); return; }
  if (state.khiVan < tune.summonCost) { say(`Thiếu Khí Vận. Cần ${tune.summonCost}, ông có ${state.khiVan}. Đi làm việc tốt đi, tôi hút hộ cho.`); SFX.denied(); return; }
  state.khiVan -= tune.summonCost; startSummon(false);
}
/** Opens the line-up; then() runs when it closes. boss: the pause between the boss's two halves. */
function openTeam(then, boss) { openModal({ kind: 'team', tab: 'team', pickSlot: null, then: typeof then === 'function' ? then : null, boss: !!boss }); }
/** A tap on a general in the line-up: shows what they do, and puts them in the chosen or first free slot. */
function teamPick(m, k) {
  const r = state.roster[k]; m.info = k;
  if (r.hp <= 0) { say(`${HEROES[k].name} gục rồi, để người ta nghỉ.`); SFX.denied(); return; }
  let s = m.pickSlot; if (s === null) { if (state.slots.includes(k)) { SFX.click(); return; } s = state.slots.indexOf(null); }
  if (s < 0) { say('Đội đủ 3 người. Bấm một ô trước, rồi bấm tướng muốn đưa vào ô đó.'); SFX.click(); return; }
  const old = state.slots.indexOf(k); if (old >= 0) state.slots[old] = state.slots[s]; state.slots[s] = k; m.pickSlot = null; SFX.mo();
}
/** The line-up on its gear page. */
function openGear() { openTeam(); gearTab(state.modal); }
/** Turns the line-up between its two pages. */
function gearTab(m) { m.tab = m.tab === 'gear' ? 'team' : 'gear'; m.pickSlot = null; state.gearNew = false; m.who = m.info && state.roster[m.info] ? m.info : m.who && (m.who === 'host' || state.roster[m.who]) ? m.who : state.slots.find(Boolean) || 'host'; }
/** A tap on a piece: on, moved here from someone else, or off again. */
function gearPick(m, id) {
  if (wear(m.who, id)) { SFX.mo(); return; }
  SFX.denied(); say(GEAR[id].who[0] === 'Ký chủ' ? 'Cái ná này của ông. Tướng người ta có đồ thật rồi.' : `${GEAR[id].name} chỉ hợp với ${GEAR[id].who.join(', ')}. Đừng ép.`);
}
function closeTeam() { const m = state.modal; state.modal = null; SFX.click(); if (m.then) m.then(); }

const SLOT_NAME = ['Hàng trước, trên', 'Hàng trước, dưới', 'Hàng sau, trên', 'Hàng sau, dưới'];
// ---- Battle: side turns, partial intent, shared Linh khí (combat.md) ------------------
const POS = { ally: [[470, 290], [470, 510], [260, 290], [260, 510]], enemy: [[810, 290], [810, 510], [1030, 290], [1030, 510]] };
const allies = () => state.b.units.filter(u => u.side === 'ally');
const enemies = () => state.b.units.filter(u => u.side === 'enemy');
const alive = l => l.filter(u => !u.dead);
function unit(side, slot, key, name, st, hp, ranged) {
  return { side, slot, key, name, maxHp: st.hp, hp: Math.max(0, hp), atk: st.atk, def: st.def, ranged,
    shield: 0, shieldT: 0, taunt: 0, guard: 0, ward: 0, thorn: 0, deaf: 0, burn: 0, weak: 0, stun: 0, acted: false, dead: hp <= 0, intent: null };
}
function startBattle(g, opt = {}) {
  const b = { turn: 0, units: [], phase: 'player', sel: null, pending: null, pendSys: null, swapA: null, queue: [], clock: 0,
    lk: Math.min(tune.linhKhiMax, tune.linhKhiStart + state.bonusLk), se: 0, down: 0, used: {}, autoNext: null, scanned: false, hack: false, reliefUsed: false, over: null, overT: 0, opt, g, tally: null,
    firstDead: null, cursor: 0, lastKillBy: null, lkFlash: 0 };
  state.bonusLk = 0; b.snap = JSON.stringify({ roster: state.roster, hostHp: state.hostHp, slots: state.slots });
  state.b = b; state.path = []; state.marker = null; state.modal = null;
  state.slots.forEach((k, s) => { if (!k) return; const r = state.roster[k]; b.units.push(unit('ally', s, k, HEROES[k].name, stat(k, r.lv, r.relic), r.hp, HEROES[k].ranged)); });
  b.units.push(unit('ally', 3, 'host', 'Ký chủ', stat('host', state.hostLv), state.hostHp, true));
  for (const u of b.units) { b.lk = Math.min(tune.linhKhiMax, b.lk + gearSum(u.key, 'lk')); const s = gearSum(u.key, 'shield'); if (s && !u.dead) { u.shield = s; u.shieldT = 3; } } // the first turn's tick takes one
  const front = [0, 1], back = [2, 3];
  for (const kind of g) {
    const e = ENEMIES[kind]; let st = { hp: e.hp, atk: e.atk, def: e.def };
    if (kind === 'moc') st = { hp: tune.eliteHp, atk: tune.eliteAtk, def: tune.eliteDef };
    if (opt.first) st = { hp: 72, atk: 32, def: 20 };
    if (e.tune) st = { hp: tune[e.tune + 'Hp'], atk: tune[e.tune + 'Atk'], def: tune[e.tune + 'Def'] }; else if (opt.mult) st = { hp: Math.round(st.hp * tune[opt.mult]), atk: Math.round(st.atk * tune[opt.mult] * tune.soldierAtk), def: st.def };
    const slot = e.ranged ? (back.length ? back.shift() : front.shift()) : (front.length ? front.shift() : back.shift());
    b.units.push(unit('enemy', slot, kind, e.name, st, kind === 'hotinh' && state.carry ? st.hp - state.carry.mo : st.hp, e.ranged));
  }
  if (opt.boss === 2 && state.carry) { b.se = Math.min(tune.sysEnergyMax, state.carry.se); b.reliefUsed = state.carry.relief; }
  b.quest = pickQuest(b); state.sys.q = []; if (state.sys.cur) state.sys.shown = state.sys.cur.length; state.sys.hold = 0;
  scene = 'battle'; setMusic(opt.music || (opt.elite ? 'elite' : 'battle')); useStage(opt.stage || 'rung'); SFX.drum();
  if (opt.boss === 2) { state.sys.cur = ''; state.sys.wait = tune.sysSilence; say('...Nó nói xấu tôi. Đánh tiếp đi.'); }
  say(opt.line ? opt.line : opt.first ? 'Cảnh báo: Măng Tinh hoang dã. Ông đánh một mình. Đừng lo, tôi cổ vũ tinh thần.'
    : opt.elite ? 'Mộc Tinh đánh theo nhịp: quất, gồng, rồi Rễ quét cả một hàng. Quét dữ liệu để biết nó quét hàng nào.'
    : opt.rescue ? 'Hai con đều đứng xa ném đuốc, thích nhắm vào ông. Hạ từng con một, đừng chia lửa.'
    : opt.ambush ? 'Phục kích! Tôi đã bảo đừng mở rồi mà.' : pick(['Vào trận. Linh khí dùng chung, đừng để một ông xài hết.', 'Quái kìa. Đánh đi, tôi lo phần bình luận.', 'Trận mới. Nhớ đọc ý đồ trên đầu địch, tôi vẽ cho rồi đấy.']));
  say(opt.lost ? b.quest.text : 'Nhiệm vụ oái oăm: ' + b.quest.text);
  if (opt.boss && state.bossLosses) say(`Gói an ủi: đòn của địch yếu đi ${pct(mercy())}. Đừng cảm ơn, tôi trừ vào lương mình.`);
  stageReset(); startPlayerTurn();
}
function pickQuest(b) {
  const back = enemies().filter(u => u.slot >= 2);
  if (b.opt.lost) return { id: 'lost', text: 'Đánh lại thì mất nhiệm vụ oái oăm. Tôi cũng có nguyên tắc chứ.', st: 'fail' };
  if (b.opt.first) return { id: 'tut', text: 'Dùng 1 kỹ năng Hệ thống. Chưa cần nạp VIP.', st: 'on' };
  if (b.opt.boss === 1) return { id: 'noCharm', text: 'Đừng để ai bị mê hồn. Tình công sở, tôi cấm.', st: 'on' };
  if (b.opt.boss === 2) return { id: 'threeTails', text: 'Hạ cả ba đuôi trong một lượt. Mua 3 tính tiền 1.', st: 'on' };
  if (b.opt.ban) { const k = bannedKey(), used = k && state.slots.includes(k); return { id: 'ban', text: k ? `Cho ${HEROES[k].name} nghỉ phép hôm nay.` : 'Đội thiếu người, miễn nghỉ phép. Thắng là được.', st: used ? 'fail' : 'on' }; }
  if (b.opt.elite) return { id: 'scanElite', text: 'Quét Mộc Tinh lúc nó đang gồng chiêu.', st: 'on' };
  const pool = [{ id: 'noHostBasic', text: 'Thắng mà Ký chủ không đánh thường lần nào.' }, { id: 'noHeal', text: 'Không hồi máu, mà thắng thì ai cũng phải còn quá nửa máu.' }];
  const n = enemies().length, lim = b.opt.mult ? n : n - 1; if (n > 2) pool.push({ id: 'fast', n: lim, text: `Thắng trong ${lim} lượt. Tôi có hẹn.` });
  if (back.length) pool.push({ id: 'firstKill', target: back[0], text: `Hạ ${back[0].name} trước tiên.` }, { id: 'firstKill', target: back[0], text: `Hạ ${back[0].name} trước tiên.` });
  const bow = state.slots.find(k => k && roleOf(k) === 'Xạ thủ'), gens = state.slots.filter(Boolean).length;
  if (bow) pool.push({ id: 'archerKill', who: bow, text: `Kết liễu con cuối cùng bằng Xạ thủ (${HEROES[bow].name}).` });
  pool.push({ id: 'hostKill', text: 'Ký chủ phải tự tay hạ một con. Bằng đá. Tôi tin ông.' });
  if (gens) pool.push({ id: 'noSkill', text: 'Hai lượt đầu không tướng nào dùng chiêu tốn Linh khí.' }, { id: 'saveUp', text: `Để dành Linh khí cho đầy ${tune.linhKhiMax}. Tiết kiệm là quốc sách.` });
  if (gens && enemies().length > 1) pool.push({ id: 'twoInOne', text: 'Hạ hai con trong cùng một lượt. Mua một tặng một.' });
  if (gens === 3) pool.push({ id: 'useAll', text: 'Cả ba tướng đều phải ra một chiêu tốn Linh khí.' });
  const q = { ...pick(pool) }; q.st = 'on'; return q;
}
function questSet(st) {
  const b = state.b, q = b.quest; if (q.st !== 'on') return; q.st = st;
  if (st === 'done') { b.se = Math.min(tune.sysEnergyMax, b.se + tune.sysEnergyQuest); SFX.levelUp(); say(`Nhiệm vụ xong! +${tune.sysEnergyQuest} năng lượng Hệ thống, +${tune.khiVanQuest} Khí Vận sau trận. Thấy chưa, tin tôi là đúng.`); }
  else say('Nhiệm vụ hỏng. Không phạt đâu. Chỉ là tôi thất vọng thôi.', true);
}
function meleeReach(list) { const l = alive(list), f = l.filter(u => u.slot < 2); return f.length ? f : l; }
function lowest(l) { return l.reduce((a, u) => (!a || u.hp / u.maxHp < a.hp / a.maxHp ? u : a), null); }
function pickTarget(e) {
  const al = alive(allies()); if (!al.length) return null;
  if (e.ranged) { const w = al.map(u => u.key === 'host' ? tune.rangedPicksHost : 1), sum = w.reduce((a, x) => a + x, 0); let r = rng() * sum;
    for (let i = 0; i < al.length; i++) { r -= w[i]; if (r <= 0) return al[i]; } return al[al.length - 1]; }
  const tau = al.filter(u => u.taunt > 0); if (tau.length) return tau[0];
  return pick(meleeReach(al));
}
function chooseIntent(e) {
  const b = state.b; e.intent = null; if (e.dead) return;
  if (e.stun > 0) { e.intent = { type: 'stun' }; return; }
  if (e.key === 'moc') {
    const ph = (b.turn - 1) % 3;
    if (ph === 0) e.intent = { type: 'attack', target: pickTarget(e), mult: 1 };
    else if (ph === 1) { e.row = rng() < 0.5 ? 'front' : 'back'; e.intent = { type: 'charge', row: e.row }; }
    else e.intent = { type: 'big', row: e.row, mult: tune.bigHitMult };
    return;
  }
  const D = ENEMIES[e.key];
  if (D.guard && b.turn % 2) { e.intent = { type: 'guard' }; return; }
  if (e.key === 'cuop') { const ph = (b.turn - 1) % 3; e.intent = ph === 0 ? { type: 'attack', target: pickTarget(e), mult: 1 } : { type: ph === 1 ? 'charge' : 'big', row: 'front', mult: tune.chiefBigMult }; return; }
  if (e.key === 'bmo') { const ph = (b.turn - 1) % 3; if (ph === 0) { e.intent = { type: 'mist' }; return; }
    if (ph === 1 || !e.prey || e.prey.dead) e.prey = alive(allies()).filter(u => u.key !== 'host').reduce((a, u) => (!a || u.atk > a.atk ? u : a), null);
    e.intent = e.prey ? { type: ph === 1 ? 'lure' : 'charm', target: e.prey } : { type: 'attack', target: pickTarget(e), mult: 1 }; return; }
  if (e.key === 'hotinh') { const ph = (b.turn - 1) % 4; e.intent = ph < 2 ? { type: 'attack', target: pickTarget(e), mult: 1, weak: ph === 1 } : { type: ph === 2 ? 'charge' : 'big', row: 'front', mult: tune.nineMult }; return; }
  if (D.guard || e.key === 'bduc' || e.key === 'duoi') { e.intent = { type: 'attack', target: pickTarget(e), mult: 1 }; return; }
  if (!b.opt.first && rng() < tune.enemyDefendChance) { e.intent = { type: 'defend' }; return; }
  e.intent = { type: 'attack', target: pickTarget(e), mult: 1 };
}
function tickStatus(side) {
  for (const u of state.b.units) {
    if (u.side !== side || u.dead) continue;
    if (u.burn > 0) { const d = Math.max(1, Math.round(u.maxHp * tune.burnPct)); u.hp = Math.max(0, u.hp - d); u.burn--; popU(u, `-${d} Bỏng`, '#FFB070', 22); if (u.hp <= 0) kill(u, null); }
    if (u.shieldT > 0) { u.shieldT--; if (!u.shieldT) u.shield = 0; }
    if (u.taunt > 0) u.taunt--; if (u.thorn > 0) u.thorn--; if (u.deaf > 0) u.deaf--; if (u.guard > 0) u.guard--; if (u.weak > 0) u.weak--;
  }
}
function startPlayerTurn() {
  const b = state.b; if (b.over) return;
  b.turn++; b.phase = 'player';
  if (b.turn > 1) b.lk = Math.min(tune.linhKhiMax, b.lk + tune.linhKhiPerTurn);
  b.se = Math.min(tune.sysEnergyMax, b.se + tune.sysEnergyPerTurn);
  b.scanned = false; b.hack = false; b.tailsDown = 0; b.down = 0; b.autoNext = null;
  if (b.quest.id === 'saveUp' && b.lk >= tune.linhKhiMax) questSet('done'); if (b.quest.id === 'noSkill' && b.turn > 2) questSet('done');
  if (b.opt.boss) { const n = Math.floor((b.turn - 1) / (b.opt.boss === 1 ? 3 : 4)); if (n > (b.rage || 0)) say(`Nó đánh mạnh lên rồi: +${Math.round(n * tune.rageStep * 100)}% sát thương. Dây dưa nữa là tôi mất khách.`, true); b.rage = n; }
  if (b.opt.fire && b.turn === tune.granaryTurns + 1) say('Hết giờ vàng. Kho cháy mất một góc rồi. Vẫn phải thắng đấy nhé.');
  cast('tick', null, () => {
    tickStatus('ally');
    for (const u of allies()) { const g = u.dead ? 0 : gearSum(u.key, 'regen'), h = Math.min(u.maxHp - u.hp, Math.round(u.maxHp * g)); if (h > 0) { u.hp += h; popU(u, `+${h}`, '#A8F0A8', 20); } } // not a healing move: the no-healing quest lets it pass
    for (const u of allies()) { u.acted = u.dead; if (!u.dead && u.stun > 0) { u.stun--; u.acted = true; popU(u, 'Choáng, mất lượt', RAMP.gold[2], 20); } }
  });
  for (const e of enemies()) chooseIntent(e);
  if (b.quest.id === 'fast' && b.turn > b.quest.n) questSet('fail');
  autoSelect(); checkEnd();
}
function autoSelect() { const b = state.b; b.sel = allies().filter(u => !u.acted && !u.dead).sort((a, c) => a.slot - c.slot)[0] || null; b.pending = null; b.cursor = 0; }
let popId = 0;
function popU(u, s, c, size = 26) { rng(); emit(() => stage.pops.push({ id: ++popId, u, s, c, t: 0, big: size >= 26 })); } // the rng() draw is kept: a seed must replay the same battle
function giveShield(u, amt, turns) { u.shield = Math.max(u.shield, amt); u.shieldT = turns; castTarget(u); popU(u, `Khiên ${amt}`, '#9FC3E8', 22); SFX.shield(); }
function healU(t, h) { castTarget(t); t.hp = Math.min(t.maxHp, t.hp + h); popU(t, `+${h}`, '#A8F0A8'); SFX.heal(); if (state.b.quest.id === 'noHeal') questSet('fail'); }
function estDmg(src, t, mult) { let a = src.atk * (src.weak > 0 ? 1 - tune.weakPct : 1) * gearBig(src, t); let d = Math.max(1, Math.round(a * mult * rageOf(src) * 100 / (100 + t.def))); if (t.guard > 0) d = Math.round(d * tune.tauntCut); else if (t.thorn > 0) d = Math.round(d * tune.thornCut); return d; }
/** What an enemy's blows are worth now: more with every cycle of the boss, less with every defeat the Ký chủ has taken there. */
const mercy = () => Math.min(tune.mercyMax, state.bossLosses * tune.mercyStep), rageOf = src => (src.side === 'enemy' ? (1 + (state.b.rage || 0) * tune.rageStep) * (state.b.opt.boss ? 1 - mercy() : 1) : 1), tailsUp = () => enemies().some(u => u.key === 'duoi' && !u.dead);
const gearBig = (src, t) => (src.side === 'ally' && isBig(t) ? 1 + gearSum(src.key, 'big') : 1), gearHeal = (u, h) => Math.round(h * (1 + gearSum(u.key, 'heal')));
function hitUnit(src, t, mult, o) {
  const b = state.b; if (!t || t.dead) return 0;
  let atk = src.atk; if (src.weak > 0) atk *= 1 - tune.weakPct; if (src.side === 'ally' && b.hack && !o.charm) atk *= 1 + tune.hackPct; atk *= rageOf(src) * gearBig(src, t);
  let dmg = Math.max(1, Math.round(atk * mult * 100 / (100 + t.def)));
  if (t.guard > 0) dmg = Math.round(dmg * tune.tauntCut); else if (t.thorn > 0) dmg = Math.round(dmg * tune.thornCut);
  if (t.key === 'hotinh' && tailsUp()) dmg = Math.round(dmg * tune.tailCut);
  if (t.ward > 0) { castTarget(t); t.ward = 0; popU(t, 'Nón phép chắn!', RAMP.gold[2], 22); SFX.shield(); return 0; }
  let hpd = dmg;
  if (!o.pierce && t.shield > 0) { const a = Math.min(t.shield, hpd); t.shield -= a; hpd -= a; popU(t, `-${a} khiên`, '#9FC3E8', 20); if (t.shield <= 0) t.shieldT = 0; }
  castTarget(t, hpd > 0);
  if (hpd > 0) {
    if (t.key === 'bmo') { if (!b.moDmg) say('Bà ấy không gục đâu. Nhưng tôi ghi sổ, trừ sẵn vào trận sau.'); b.moDmg = Math.min(tune.moHp, (b.moDmg || 0) + hpd); }
    t.hp = Math.max(t.key === 'bmo' ? 1 : 0, t.hp - hpd); popU(t, `-${hpd}`, t.side === 'ally' ? '#FFB0A0' : '#FFFFFF', mult >= 1.8 ? 36 : 28);
    const calm = t.side === 'ally' && gearSum(t.key, 'calm'); if (calm && (o.burn || o.weak)) popU(t, 'Lục lạc xua đi', RAMP.gold[2], 18);
    if (o.burn && !calm) { t.burn = 3; popU(t, 'Bỏng', '#FFB070', 18); } if (o.weak && !calm) { t.weak = 2; popU(t, 'Yếu', '#D8B0F0', 18); } if (o.stun) t.stun = 1;
  }
  if (t.thorn > 0 && src.side !== t.side && !src.ranged && !src.dead) { // Long thân throws part of a melee blow back
    const d = Math.max(1, Math.round(dmg * (relicOf('laclong') ? tune.thornRelicPct : tune.thornPct))); src.hp = Math.max(0, src.hp - d); popU(src, `-${d} phản`, '#FFFFFF', 24); if (src.hp <= 0) kill(src, t); }
  if (t.hp <= 0 && !t.dead) kill(t, src);
  return hpd;
}
function kill(t, src) {
  const b = state.b; t.dead = true; t.shield = 0; t.burn = 0; t.weak = 0; t.taunt = 0; t.thorn = 0; t.intent = null;
  if (t.side === 'enemy') {
    SFX.stamp(); if (!b.firstDead) { b.firstDead = t; if (b.quest.id === 'firstKill') questSet(t.key === b.quest.target.key ? 'done' : 'fail'); } // two of the same name count as one
    if (t.key === 'duoi' && ++b.tailsDown === 3 && b.quest.id === 'threeTails') questSet('done');
    b.lastKillBy = src ? src.key : null; if (b.quest.id === 'hostKill' && b.lastKillBy === 'host') questSet('done'); if (++b.down === 2 && b.quest.id === 'twoInOne') questSet('done');
  } else { popU(t, 'Gục', '#FFB0A0', 24); if (b.quest.id === 'archerKill' && t.key === b.quest.who) questSet('fail');
    if (t.key === 'host') say('Ký chủ gục. Tôi mất kết nối với... ông. Kỹ năng Hệ thống khóa cho tới hết trận.', true); }
}
function checkEnd() {
  const b = state.b; if (b.over) return true;
  if (b.opt.boss === 1 && enemies()[0].dead) { phaseEnd(); return true; }
  if (!alive(enemies()).length) { victory(); return true; }
  if (!alive(allies()).length) { defeat(); return true; }
  return false;
}
function chooseSkill(u, i) {
  const b = state.b, id = HEROES[u.key].skills[i]; if (!id || u.acted || u.dead || b.over || autoHolds()) return;
  const sk = SK[id];
  if (sk.cost > b.lk) { b.lkFlash = 0.8; SFX.denied(); say(`Thiếu Linh khí. Cần ${sk.cost}, đội còn ${b.lk}. Dùng chung mà, chia nhau mà xài.`); return; }
  if (sk.target === 'none') { doSkill(u, id, null); return; }
  if (!validTargets(id).length) { SFX.denied(); say('Chưa có ai gục cả. Cất chiêu này đi, mong là không phải dùng.'); return; }
  b.pending = { u, id }; b.cursor = 0; b.pendSys = null; SFX.click();
}
function validTargets(id) { const t = SK[id].target, en = enemies();
  if (t === 'melee') return meleeReach(en); if (t === 'enemy') return alive(en); if (t === 'ally') return alive(allies()); if (t === 'fallen') return allies().filter(u => u.dead && u.key !== 'host'); return []; }
function doSkill(u, id, t) { cast(id, u, () => resolveSkill(u, id, t)); }
function resolveSkill(u, id, t) {
  const b = state.b, sk = SK[id]; b.lk -= sk.cost; u.acted = true; b.pending = null;
  if (sk.cost) { if (b.quest.id === 'noSkill' && b.turn < 3) questSet('fail'); b.used[u.key] = 1; if (b.quest.id === 'useAll' && Object.keys(b.used).length === 3) questSet('done'); }
  const en = () => alive(enemies());
  switch (id) {
    case 'danh': SFX.hit(); hitUnit(u, t, 1, {}); break;
    case 'ban': SFX.hit(); hitUnit(u, t, tune.banMult, {}); break;
    case 'gay': SFX.mo(); hitUnit(u, t, tune.goMult, {}); break;
    case 'ky': SFX.hit(); hitUnit(u, t, 1, {}); if (b.quest.id === 'noHostBasic') questSet('fail'); break;
    case 'roi': SFX.drum(); hitUnit(u, t, relicOf('giong') ? tune.roiRelicMult : tune.roiMult, {}); break;
    case 'nhotre': { SFX.bigHit(); let f = en().filter(e => e.slot < 2); if (!f.length) f = en(); f.forEach(e => hitUnit(u, e, tune.treMult, {})); say('Nhổ cả bụi tre mà quật. Đây mới gọi là xanh, sạch, đẹp.'); break; }
    case 'dungnui': alive(allies()).filter(a => a.slot < 2).forEach(a => giveShield(a, tune.nuiShield, 2)); break;
    case 'nuichong': u.taunt = 1; u.guard = 1; popU(u, 'Khiêu khích', RAMP.gold[2], 24); SFX.drum(); break;
    case 'lienchau': for (let i = 0; i < tune.lienHits; i++) { const l = en(); if (!l.length) break; if (i) castMark(); SFX.hit(); hitUnit(u, pick(l), tune.lienMult, {}); } break;
    case 'tendong': SFX.bigHit(); hitUnit(u, t, tune.dongMult, { pierce: true }); break;
    case 'gaythan': healU(t, gearHeal(u, t.maxHp * tune.gayHeal)); if (relicOf('chudt')) { t.burn = 0; t.weak = 0; t.stun = 0; } break;
    case 'nonphep': SFX.shield(); alive(allies()).forEach(a => { a.burn = 0; a.weak = 0; a.stun = 0; a.ward = 1; popU(a, 'Nón phép', RAMP.gold[2], 20); }); break;
    case 'longthan': u.taunt = 1; u.thorn = 1; popU(u, 'Long thân', RAMP.gold[2], 24); SFX.drum(); break;
    case 'goinuoc': SFX.water(); en().filter(e => e.slot < 2).forEach(e => { castTarget(e, true); if (isBig(e)) { e.weak = 2; popU(e, 'Yếu', '#D8B0F0', 20); } else if (!e.ranged) { e.stun = 1; e.intent = { type: 'stun' }; popU(e, 'Bị đẩy lùi', '#9FC3E8', 22); } }); break;
    case 'buaxa': SFX.bigHit(); hitUnit(u, t, tune.buaMult * (isBig(t) ? tune.buaBig : 1), {}); break;
    case 'danthan': SFX.bau(); en().forEach(e => { castTarget(e); if (e.deaf > 0) { popU(e, 'Đã quen tiếng đàn', RAMP.paper[2], 18); return; } e.deaf = tune.luteDeaf; e.stun = 1; e.intent = { type: 'stun' }; popU(e, 'Choáng', RAMP.gold[2], 24); }); break;
    case 'nothan': SFX.bigHit(); en().filter(e => e.slot % 2 === t.slot % 2).sort((p, q) => p.slot - q.slot).forEach(e => hitUnit(u, e, tune.thanMult, {})); break;
    case 'mongrua': SFX.bigHit(); hitUnit(u, t, tune.ruaMult, {}); if (!t.dead && !isBig(t) && t.key !== 'bmo' && t.hp < t.maxHp * tune.ruaPct) { t.hp = 0; popU(t, 'Móng rùa vàng!', RAMP.gold[2], 26); kill(t, u); } break;
    case 'trungtram': alive(allies()).forEach(a => healU(a, gearHeal(u, a.maxHp * tune.trungHeal))); break;
    case 'metien': t.dead = false; t.acted = true; healU(t, Math.round(t.maxHp * tune.tienHeal)); popU(t, 'Đứng dậy!', RAMP.gold[2], 24); break;
  }
  if (!checkEnd()) autoSelect();
}
function useSys(id) {
  const b = state.b; if (b.phase !== 'player' || b.over || autoHolds()) return;
  const host = allies().find(u => u.key === 'host'), s = SYS.find(x => x.id === id);
  if (!host || host.dead) { say('Ký chủ gục rồi, tôi mất kết nối. Tự lo nhé.', true); SFX.denied(); return; }
  if (b.se < s.cost) { SFX.denied(); say(`Năng lượng Hệ thống thiếu. Cần ${s.cost}, có ${b.se}. Mỗi lượt tôi sạc 1, làm nhiệm vụ thì sạc nhanh.`); return; }
  if (id === 'relief' && b.reliefUsed) { SFX.denied(); say('Gói cứu trợ mỗi trận một lần. Khuyến mãi chứ có phải từ thiện đâu.'); return; }
  if (id === 'swap') {
    if (allies().filter(u => u.key !== 'host').length < 2) { SFX.denied(); say('Cần ít nhất 2 tướng mới hoán đổi được. Ông định đổi chỗ với tôi à?'); return; }
    b.pendSys = 'swap'; b.swapA = null; b.pending = null; SFX.scan(); say('Chọn 2 tướng để đổi chỗ. Kéo thả thôi mà, dễ như xếp file.'); return;
  }
  b.se -= s.cost; cast(id, host, () => resolveSys(id));
}
function resolveSys(id) {
  const b = state.b;
  if (id === 'scan') { b.scanned = true; say('Đã quét. Nó định đánh ai, bao nhiêu, ghi trên đầu nó cả rồi đấy.');
    if (b.quest.id === 'scanElite' && alive(enemies()).some(e => e.key === 'moc' && e.intent && (e.intent.type === 'charge' || e.intent.type === 'big'))) questSet('done'); }
  if (id === 'hack') { b.hack = true; say(`Hack chỉ số: +${Math.round(tune.hackPct * 100)}% sức đánh lượt này. Đừng hỏi tôi lấy chỉ số ở đâu ra.`, true); }
  if (id === 'relief') { b.reliefUsed = true; alive(allies()).forEach(u => healU(u, Math.round(u.maxHp * tune.reliefPct))); say('Gói cứu trợ! Khuyến mãi duy nhất hôm nay.'); }
  if (b.quest.id === 'tut') questSet('done');
}
function endTurn() {
  const b = state.b; if (b.phase !== 'player' || b.over || autoHolds()) return;
  b.phase = 'enemy'; b.sel = null; b.pending = null; b.pendSys = null; SFX.mo();
  cast('tick', null, () => tickStatus('enemy'));
  let d = 0.3; b.clock = 0; b.queue = [];
  for (const e of [...enemies()].sort((p, q) => (q.key === 'bmo') - (p.key === 'bmo'))) if (!e.dead) { d += tune.enemyActDelay; /* Bà Mo first, before the prince can break the Nón phép */ b.queue.push({ at: d, fn: () => enemyAct(e) }); }
  b.queue.push({ at: d + tune.enemyActDelay, fn: () => { if (!checkEnd()) startPlayerTurn(); } });
}
function enemyAct(e) {
  const I = e.intent; if (e.dead || state.b.over || !I) return;
  if (I.type === 'charm') { charm(e, I); return; }
  const own = I.type + '_' + e.key;
  cast(I.type === 'attack' ? 'e_' + e.key : I.type === 'stun' ? 'tick' : typeof MOVES !== 'undefined' && MOVES[own] ? own : I.type, e, () => resolveEnemy(e, I));
  if (I.type === 'big' && e.key === 'hotinh' && !state.b.over) cast('regrow', e, () => { let n = 0; for (const u of enemies()) if (u.key === 'duoi' && u.dead) { u.dead = false; u.hp = u.maxHp; u.shield = 0; n++; popU(u, 'Mọc lại', RAMP.gold[2], 22); } if (n) { SFX.fox(); say('Đuôi mọc lại rồi. Chính sách đổi trả của yêu quái tốt hơn của tôi.'); } });
}
/** Mê hồn: the strongest general strikes the weakest friend, then loses a turn. Nón phép stops it whole. */
function charm(e, I) {
  const t = I.target; if (!t || t.dead) return; let held = false;
  cast('charm', e, () => { castTarget(t); SFX.lure(); if (t.ward > 0) { t.ward = 0; popU(t, 'Nón phép chắn!', RAMP.gold[2], 24); SFX.shield(); say('Nón phép chặn được Mê hồn. Bà Mo ghi thù ông Chử rồi đấy.'); return; } held = true; popU(t, 'Bị mê hồn!', '#FFB0D0', 26); });
  if (!held) return; const mates = alive(allies()).filter(u => u !== t), v = mates.find(u => u.taunt > 0) || mates.reduce((a, u) => (!a || u.hp < a.hp ? u : a), null); // a taunt draws this blow too
  if (v) cast('danh', t, () => { SFX.hit(); hitUnit(t, v, tune.charmMult, { charm: true }); });
  t.stun = 1; if (state.b.quest.id === 'noCharm') questSet('fail'); say(`${t.name} bị mê hồn, đánh cả người nhà. Lượt sau còn choáng nữa.`, true);
}
function resolveEnemy(e, I) {
  if (I.type === 'guard') { alive(enemies()).forEach(u => giveShield(u, tune.guardShield, 1)); return; }
  if (I.type === 'mist') { alive(enemies()).forEach(u => giveShield(u, tune.mistShield, 2)); if (state.b.turn === 1) say('Khiên sương phủ cả bọn. Tên đồng của Cao Lỗ xuyên được đấy.'); return; }
  if (I.type === 'lure') { popU(e, 'Gồng Mê hồn...', '#FFB0D0', 26); SFX.lure(); if (state.b.turn < 4) say('Lượt sau Mê hồn, nhắm vào tướng Công cao nhất. Nón phép chặn được.'); return; }
  if (I.type === 'stun') { e.stun--; popU(e, 'Choáng', RAMP.gold[2], 22); return; }
  if (I.type === 'defend') { giveShield(e, tune.defendShield, 1); return; }
  if (I.type === 'charge') { popU(e, 'Gồng chiêu...', RAMP.gold[2], 26); SFX.drum(); return; }
  const al = alive(allies()); if (!al.length) return;
  if (I.type === 'big') {
    const tau = al.filter(u => u.taunt > 0);
    let tg = tau.length ? tau : al.filter(u => I.row === 'front' ? u.slot < 2 : u.slot >= 2); if (!tg.length) tg = al;
    SFX.bigHit(); tg.forEach(t => hitUnit(e, t, I.mult, { stun: e.key === 'moc' }));
    if (e.key !== 'moc') { say(tau.length ? `${tau[0].name} chịu thay cả đội. Thế mới là Hộ vệ.` : e.key === 'cuop' ? 'Bổ đôi cả hàng trước! Lần sau có người khiêu khích thì chỉ một người chịu.' : 'Cửu vĩ quét cả hàng trước! Chín cái đuôi, đếm đủ cả chín.', !tau.length); return; }
    say(tau.length ? `${tau[0].name} chịu thay cả đội. Thế mới là Hộ vệ.` : `Rễ quét hàng ${I.row === 'front' ? 'trước' : 'sau'}! Lần sau Quét dữ liệu trước đi, gói đó rẻ mà.`, !tau.length);
    return;
  }
  let t = I.target;
  if (!e.ranged) { const tau = al.filter(u => u.taunt > 0), reach = meleeReach(al); if (tau.length) t = tau[0]; else if (!t || t.dead || !reach.includes(t)) t = lowest(reach); }
  else if (!t || t.dead) t = lowest(al);
  SFX.hit(); const en = ENEMIES[e.key]; hitUnit(e, t, I.mult, { burn: en.burn, weak: en.weak || I.weak });
}
// ---- Auto (combat.md): plays by the same rules and costs, but reads neither intent nor quest ----
let autoHand = false, autoNag = -9;
/** True, with a word from the System, when a person's order comes while Auto is on. */
function autoHolds() { if (!state.auto || autoHand) return false; if (state.t - autoNag > 3) { autoNag = state.t; SFX.denied(); say('Đang tự đánh. Bấm A để lấy lại quyền. Tôi có giành đâu.'); } return true; }
function setAuto(on) { const b = state.b; state.auto = on; SFX.click(); if (b) { b.autoNext = null; b.pending = null; b.pendSys = null; b.swapA = null; if (b.phase === 'player' && !b.over) autoSelect(); }
  say(on ? 'Tự đánh: bật. Tôi không đọc ý đồ địch, cũng không làm nhiệm vụ hộ. Ông đi pha trà đi.' : 'Tự đánh: tắt. Trả ông vô lăng.'); }
/** What Auto does next: { sys, a, b }, { u, id, t }, or null to end the turn. */
function autoPlan() {
  const b = state.b, al = alive(allies()), host = al.find(u => u.key === 'host'), r = u => u.hp / u.maxHp, low = p => al.filter(u => r(u) <= p).sort((x, y) => r(x) - r(y));
  if (host) {
    if (b.se >= 3 && !b.reliefUsed && low(0.4).length) return { sys: 'relief' };
    const f = al.find(u => u.slot < 2 && u.key !== 'host' && r(u) <= 0.25), k = al.find(u => u.slot === 2 && r(u) >= 0.7); if (b.se >= 1 && f && k) return { sys: 'swap', a: f, b: k };
    if (b.se >= 2 + (b.reliefUsed ? 0 : 3) && b.lk >= 4 && !b.hack) return { sys: 'hack' };
    if (b.se >= tune.sysEnergyMax && !b.scanned) return { sys: 'scan' };
  }
  const can = id => SK[id].cost <= b.lk, front = al.filter(u => u.slot < 2), hurt = p => front.some(u => r(u) <= p);
  for (const u of al.filter(x => !x.acted).sort((x, y) => x.slot - y.slot)) {
    const [base, s1, s2] = HEROES[u.key].skills, fallen = allies().find(x => x.dead && x.key !== 'host');
    if (u.key === 'sontinh') { if (hurt(0.35) && can(s2)) return { u, id: s2 }; if (hurt(0.6) && can(s1) && !u.shield) return { u, id: s1 }; }
    if (u.key === 'laclong') { if (hurt(0.35) && can(s2)) return { u, id: s2 }; if (front.some(x => x !== u && r(x) <= 0.6) && r(u) > 0.4 && can(s1)) return { u, id: s1 }; }
    if (u.key === 'chudt' && low(0.5).length && can(s1)) return { u, id: s1, t: low(0.5)[0] };
    if (u.key === 'auco') { if (fallen && can(s2)) return { u, id: s2, t: fallen }; if (low(0.6).length > 1 && can(s1)) return { u, id: s1 }; }
    const T = validTargets(base).filter(e => e.key !== 'bmo'); if (!T.length) continue; // Bà Mo never falls: not even Auto hits her
    const t = T.filter(e => r(e) <= 0.5).sort((x, y) => x.hp - y.hp)[0] || T[0], kills = estDmg(u, t, base === 'ban' ? tune.banMult : base === 'gay' ? tune.goMult : 1) >= t.hp + t.shield;
    if (!kills) {
      if (u.key === 'giong') { if (can(s2) && alive(enemies()).filter(e => e.slot < 2).length > 1) return { u, id: s2 }; if (can(s1)) return { u, id: s1, t }; }
      if (u.key === 'thachsanh' && can(s1)) return { u, id: s1, t };
      if (u.key === 'caolo') { if (can(s2) && (t.shield > 0 || isBig(t))) return { u, id: s2, t }; if (can(s1)) return { u, id: s1 }; }
      if (u.key === 'anduong') { if (can(s2) && !isBig(t) && r(t) <= 0.5) return { u, id: s2, t }; if (can(s1)) return { u, id: s1, t }; }
    }
    return { u, id: base, t };
  }
  return null;
}
function autoDo(p) { // the same doors a person's taps go through
  const b = state.b; autoHand = true;
  try { if (!p) endTurn(); else if (p.sys) { useSys(p.sys); if (p.sys === 'swap') { unitClick(p.a); unitClick(p.b); } } else doSkill(p.u, p.id, p.t || null); b.autoNext = null; } finally { autoHand = false; }
}
function autoUpdate(dt) {
  const b = state.b; if (stageBusy()) return;
  if (!b.autoNext) { const p = autoPlan(); if (!p) { autoDo(null); return; } b.autoNext = { p, t: tune.autoPreview }; if (p.u) { b.sel = p.u; b.pending = p.t ? { u: p.u, id: p.id } : null; b.cursor = p.t ? Math.max(0, validTargets(p.id).indexOf(p.t)) : 0; } return; }
  b.autoNext.t -= dt; if (b.autoNext.t <= 0) autoDo(b.autoNext.p);
}
function victory() {
  const b = state.b; b.over = 'win'; b.overT = 0; emit(() => setMusic('none')); SFX.win();
  const q = b.quest;
  if (q.id === 'noHeal' && q.st === 'on' && allies().some(u => u.dead || u.hp <= u.maxHp / 2)) q.st = 'fail';
  if (q.st === 'on') { if (['noHostBasic', 'fast', 'noHeal', 'ban', 'noSkill'].includes(q.id)) q.st = 'done'; else if (q.id === 'archerKill') q.st = b.lastKillBy === q.who ? 'done' : 'fail'; else q.st = 'fail'; }
  const saved = b.opt.fire && b.turn <= tune.granaryTurns, kv = tune.khiVanWin + (q.st === 'done' ? tune.khiVanQuest : 0) + (saved ? tune.granaryReward : 0); state.khiVan += kv;
  const xp = tune.xpWin + tune.xpPerEnemy * enemies().length, ups = [], capped = [];
  state.slots = [null, null, null];
  for (const u of allies()) {
    const hp = u.dead ? Math.max(1, Math.round(u.maxHp * tune.reviveAfterWinPct)) : u.hp;
    if (u.key === 'host') { state.hostHp = hp; continue; }
    const r = state.roster[u.key]; r.fought = (r.fought || 0) + 1; r.hp = hp; state.slots[u.slot] = u.key; r.xp += xp; levelLoop(u.key, ups); if (r.capped) capped.push(u.name);
  }
  for (const k in state.roster) { const r = state.roster[k]; if (r.hp <= 0) r.hp = Math.max(1, Math.round(stat(k, r.lv, r.relic).hp * tune.reviveAfterWinPct)); } // fell in the boss's first half
  state.battles++; state.wins++;
  if (b.opt.monster) b.opt.monster.alive = false;
  const tag = b.opt.first ? '' : b.opt.elite ? 'elite' : b.opt.step || (state.wins === 2 ? 'w2' : ''), gifts = giftLeft();
  const found = [gainGear(tag && gearFrom(tag)), q.st === 'done' && !b.opt.first && !b.opt.boss && gifts.length ? gainGear(pick(gifts)) : null].filter(Boolean);
  b.tally = { found, saved, fire: b.opt.fire, kv, xp, ups, capped, q: q.st, gens: allies().filter(u => u.key !== 'host').length };
  if (ups.length) SFX.levelUp();
  if (found.length && state.gear.length === found.length) say('Nhặt được đồ rồi. Bấm Trang bị (E) mà mặc, để trong túi thì nó chỉ nặng túi thôi.');
  say(q.st === 'done' ? 'Thắng, lại còn xong nhiệm vụ. Ông được khen, tôi được Khí Vận. Win-win.' : 'Thắng. Nhiệm vụ thì... thôi, thắng là được.');
}
function defeat() { const b = state.b; b.over = 'lose'; b.overT = 0; emit(() => setMusic('none')); SFX.lose(); say('Toang. Cả đội nằm hết rồi. Tôi đề nghị làm lại, lần này đọc ý đồ địch giùm tôi.', true); if (!b.opt.boss) return; state.bossLosses++;
  const has = k => allies().some(u => u.key === k), own = r => ROSTER_KEYS.find(k => state.roster[k] && roleOf(k) === r), team = allies().map(u => u.key);
  const lack = r => !hasRole(team, r) && own(r) ? HEROES[own(r)].name : '', heal = lack('Quân sư'), hit = lack('Mãnh tướng'), wall = lack('Hộ vệ');
  say(!has('chudt') && state.roster.chudt ? 'Thử đưa Chử Đồng Tử vào: Nón phép chặn được Mê hồn, Gậy thần giữ máu cả đội.' : heal ? `Thử đưa ${heal} vào: đội không ai hồi máu thì khó mà trụ.` : hit ? `Thử đưa ${hit} vào. Không ai dọn hàng trước nhanh bằng.` : wall ? `Thử đưa ${wall} vào: có người chịu thay cả hàng trước.` : 'Để dành 4 Linh khí cho lượt chúng tung chiêu lớn. Tiết kiệm là quốc sách.'); }
function afterWin() {
  const b = state.b, o = b.opt; state.b = null; scene = 'play'; setMusic(mapMusic());
  if (o.step) { const s = STEPS[state.mq][state.mp]; state.mp++; state.inPlace.step = false; s.won(b); return; }
  if (o.first) { questDone('q1'); state.q3base = state.wins; state.freeSummon = 1; trySummon(); return; }
  if (!state.qdone.q3 && state.qdone.q1 && state.wins - state.q3base >= 3) questDone('q3');
  if (o.rescue) { state.rescued = true; openTalk([['su', 'Quái trong rừng xưa nay sợ lửa. Nay chúng lại cầm đuốc. Có kẻ dạy chúng.'], ['su', 'Tôi là Lạc hầu, sứ của vua Hùng. Việc này phải tâu lên vua ngay.'], ['su', 'Qua đèo là tới Phong Châu. Tôi đợi ông ở cổng thành.']],
    () => { state.suLeft = true; say('Ông ấy hẹn ở cổng thành. Nhớ là cổng. Ở đây chưa có lễ tân đâu.'); }); }
  if (o.elite) { state.eliteDown = true; questDone('q5'); SFX.stamp();
    openModal({ title: 'Mảnh ấn của triều đình', body: 'Thân Mộc Tinh nứt ra, một mảnh ấn đồng rơi xuống chân ông. Trên mặt ấn còn nửa hình chim Lạc. Hệ thống: "Đồ công ty mà rơi ở nhà đối thủ. Tôi ngửi thấy mùi nội gián."',
      opts: [{ label: 'Cất mảnh ấn', fn: () => say('Đường qua đèo mở rồi. Đi tới tấm biển Phong Châu, đem mảnh ấn cho vua Hùng.') }] }); return; }
  if (state.khiVan >= tune.summonCost && !ROSTER_KEYS.every(k => state.roster[k])) say(`Đủ ${tune.summonCost} Khí Vận rồi. Bấm Triệu hồi (G) đi. Tôi hút hộ, à nhầm, giữ hộ.`);
  else if (state.hostHp < stat('host', state.hostLv).hp * 0.4) say('Máu không tự hồi đâu nhé. Nhà sàn giữa rừng có chỗ nghỉ.');
}
function retry(home) {
  const b = state.b, s = JSON.parse(b.snap), o = b.opt, g = b.g;
  state.roster = s.roster; state.hostHp = s.hostHp; state.slots = s.slots; state.b = null;
  if (!home) { if (o.boss === 2) { scene = 'play'; state.carry.lost = true; bossBreak(); } else startBattle(g, o.first ? o : { ...o, lost: true }); return; }
  state.carry = null; if (state.lastRest.region && state.lastRest.region !== state.region) useRegion(state.lastRest.region);
  restFull(); state.px = state.lastRest.x; state.py = state.lastRest.y; state.walked += 4 * tune.canhGioPx; state.inPlace = { nha: true, pass: false, khach: true, hut: true, boat: true };
  if (o.monster) { o.monster.x = o.monster.hx; o.monster.y = o.monster.hy; o.monster.spotted = false; }
  scene = 'play'; setMusic(mapMusic()); reveal(state.px, state.py); say(`Về ${state.lastRest.name}. Cả đội hồi đầy, ${o.step ? 'địch' : 'quái'} vẫn ở đó chờ. Mất bốn canh giờ, coi như học phí.`);
}
function battleUpdate(dt) {
  const b = state.b; state.t += dt; sysUpdate(dt);
  stageUpdate(dt); b.lkFlash = Math.max(0, b.lkFlash - dt);
  if (b.over) {
    if (stageBusy()) return; // the last blow lands before the result shows
    b.overT += dt; if (b.over === 'phase') { if (b.overT > 1.6) afterPhase(); return; } if (b.overT < 0.8) return;
    if (b.over === 'win' && (pressed('Enter') || pressed('Space'))) afterWin();
    if (b.over === 'lose') { if (pressed('Digit1') || pressed('Enter') || pressed('KeyR')) retry(false); else if (pressed('Digit2')) retry(true); }
    return;
  }
  if (pressed('KeyA')) setAuto(!state.auto);
  if (b.phase === 'enemy') { if (stageBusy()) return; b.clock += dt; while (b.queue.length && b.queue[0].at <= b.clock) b.queue.shift().fn(); return; }
  if (pressed('KeyP')) { scene = 'pause'; return; }
  if (state.auto) { autoUpdate(dt); return; }
  for (let i = 0; i < 4; i++) if (pressed('Digit' + (i + 1))) { const u = allies().find(x => x.slot === i); if (u) unitClick(u); }
  ['KeyQ', 'KeyW', 'KeyE'].forEach((k, i) => { if (pressed(k) && b.sel) chooseSkill(b.sel, i); });
  SYS.forEach(s => { if (pressed(s.key)) useSys(s.id); });
  if (b.pending) {
    const tg = validTargets(b.pending.id), n = tg.length;
    if (pressed('Tab') || pressed('ArrowRight') || pressed('ArrowDown')) b.cursor = (b.cursor + 1) % n;
    if (pressed('ArrowLeft') || pressed('ArrowUp')) b.cursor = (b.cursor + n - 1) % n;
    if (pressed('Enter') && n) doSkill(b.pending.u, b.pending.id, tg[b.cursor % n]);
  } else if (pressed('Enter') && b.sel) chooseSkill(b.sel, 0);
  if (pressed('Escape')) { b.pending = null; b.pendSys = null; }
  if (pressed('Space')) endTurn();
}
function unitClick(u) {
  const b = state.b; if (b.phase !== 'player' || b.over || autoHolds()) return;
  if (b.pendSys === 'swap') {
    if (u.side !== 'ally' || u.key === 'host') return;
    if (!b.swapA) { b.swapA = u; SFX.click(); return; }
    if (u === b.swapA) { b.swapA = null; return; }
    const a = b.swapA; b.se -= 1; b.pendSys = null; b.swapA = null;
    cast('swap', allies().find(x => x.key === 'host'), () => { castTarget(a); castTarget(u); [a.slot, u.slot] = [u.slot, a.slot]; SFX.mo(); });
    if (b.quest.id === 'tut') questSet('done'); return;
  }
  if (b.pending) { if (validTargets(b.pending.id).includes(u)) { doSkill(b.pending.u, b.pending.id, u); return; } }
  if (u.side === 'ally' && !u.dead && !u.acted) { b.sel = u; b.pending = null; SFX.click(); }
}
// ---- Battle stage: rules resolve at once; what the player sees waits for the blow to land ----
// A cast records its pops, sounds, lines and a snapshot of every unit, then plays them back beat by beat.
// Nothing here is read by the rules, and nothing here calls rng().
const stage = { casts: [], fx: [], pops: [], u: [], t: 0, freeze: 0, shakeT: 0, shakeA: 0, amb: null };
let CAST = null;
function emit(fn) { if (CAST) CAST.beat.ev.push(fn); else fn(); }
const viewOf = u => ({ hp: u.hp, dead: u.dead, slot: u.slot, shield: u.shield, burn: u.burn, weak: u.weak, stun: u.stun, taunt: u.taunt, ward: u.ward, thorn: u.thorn });
const slotPx = (side, slot) => { const [x, y] = POS[side][slot]; return [Math.round(x / 4), Math.round((y < 400 ? y - 14 : y) / 4)]; }; // feet, on the 320 × 180 grid
function stageReset() {
  Object.assign(stage, { casts: [], fx: [], pops: [], t: 0, freeze: 0, shakeT: 0, shakeA: 0 });
  stage.u = state.b.units.map(u => { const [x, y] = slotPx(u.side, u.slot); return { v: viewOf(u), x, y, hurt: 9, gone: u.dead ? 9 : 0, ghost: u.hp }; });
}
const seen = u => stage.u[state.b.units.indexOf(u)];
function cast(id, who, run) {
  if (CAST) { run(); return; }
  const c = CAST = { id, who, t: 0, n: 0, q: null, beats: [], beat: { ev: [], tg: [] } }; c.beats.push(c.beat);
  try { run(); } finally { CAST = null; }
  if (!SELF_MOVES.has(id) && !c.beats.some(B => B.tg.length)) c.id = 'tick'; // nobody was reached: play no move
  if (c.beats.length > 1 && !c.beat.tg.length) { const l = c.beats.pop(); c.beat = c.beats[c.beats.length - 1]; c.beat.ev.push(...l.ev); }
  c.beat.snap = state.b.units.map(viewOf); stage.casts.push(c);
}
function castTarget(t, hurt) { if (CAST) CAST.beat.tg.push({ t, hurt }); }
function castMark() { if (!CAST) return; CAST.beat.snap = state.b.units.map(viewOf); CAST.beats.push(CAST.beat = { ev: [], tg: [] }); }
const SELF_MOVES = new Set(['lure', 'regrow', 'charge_cuop', 'charge_hotinh', 'tick', 'nuichong', 'longthan', 'nonphep', 'scan', 'hack', 'charge']);
const stageBusy = () => stage.casts.length > 0;
const TOWN = { start: { x: 70, y: 586 }, suGate: { x: 330, y: 572 }, court: { x: 944, y: 632 }, suCourt: { x: 1016, y: 650 }, guest: { x: 552, y: 858 }, store: { x: 1590, y: 632 }, camp: { x: 1432, y: 176 }, dock: { x: 1200, y: 930 }, secret: { x: 220, y: 180 } };
// ==== CH1 KET NIGHT END ====
// ==== CH1 HO: the shore of Hồ Tây, 400 × 230 art pixels ====
const HTW = 400, HTH = 230, HOTAY = { start: { x: 190, y: 720 }, boat: { x: 100, y: 780 }, foes: { x: 640, y: 600 }, hut: { x: 860, y: 430 }, cave: { x: 1400, y: 350 }, secret: { x: 140, y: 500 } }; // map units, 4 to a pixel
// ---- Chapter 1 after the forest: the king's three orders, Hồ Tây, the ending ------------
// state.mq is the order being carried out (1–3 the king's, 4 Hồ Tây, 5 done), state.mp the step inside it,
// state.mnext the order the king is ready to give, state.mreport true when only the report is left.
const isNight = () => { const h = hourIdx(); return h >= 7 && h <= 10; };
const mapMusic = () => (state.region === 'rung' ? 'map' : state.region === 'ho' ? 'lake' : isNight() && state.mq === 3 ? 'night' : 'town');
const TOWN_XY = (x, y) => ({ x: x * 4, y: y * 4 });
const STEPS = {
  1: [
    { id: 'kho1', region: 'chau', at: TOWN.store, r: 120, g: ['giao', 'giao', 'no'], opt: { mult: 'soldierQ1', stage: 'kho', place: 'Kho lúa' }, title: 'Kho lúa: toán cướp',
      foes: [['giao', 402, 152], ['giao', 414, 159], ['no', 425, 151]],
      body: () => 'Ba tên bịt mặt đang khuân thóc ra ngoài. Hệ thống: "Hai giáo đứng trước, một nỏ núp sau. Nỏ thích nhắm vào ông. Cũng phải, trông ông dễ trúng nhất."',
      line: 'Lính cầm giáo đánh gần, lính cầm nỏ bắn xa. Đánh gần chỉ với tới hàng trước thôi nhé.',
      won() { askStep(stepNow()); } },
    { id: 'kho2', region: 'chau', at: TOWN.store, r: 120, g: ['giao', 'giao', 'no', 'no'], opt: { mult: 'soldierQ1', stage: 'khochay', place: 'Kho lúa cháy', fire: true }, title: 'Kho lúa bốc cháy',
      foes: [['giao', 402, 152], ['giao', 414, 159], ['no', 425, 151], ['no', 391, 157]],
      body: () => `Bọn còn lại châm lửa để chạy. Hạ hết trong ${tune.granaryTurns} lượt thì cứu được lúa: +${tune.granaryReward} Khí Vận. Hệ thống: "Cháy cơm theo đúng nghĩa đen luôn."`,
      line: 'Kho đang cháy! Đánh nhanh lên. Cháy hết thì dân ăn gì, mà tôi hút phần trăm của cái gì.',
      won(b) { const saved = b.turn <= tune.granaryTurns; toReport();
        openTalk([['su', saved ? 'Lửa tắt kịp rồi. Lúa còn nguyên!' : 'Cháy mất một góc kho, nhưng phần lớn lúa vẫn còn.'], ['su', 'Giáp này... tôi từng thấy ở phủ quan lang Dực.'], ['su', 'Xin ông về sân triều, tâu với vua một tiếng.']],
          () => say('Cướp mà mặc đồng phục. Chuyên nghiệp ghê.')); } },
  ],
  2: [
    { id: 'trai1', region: 'chau', at: TOWN_XY(340, 82), r: 100, g: ['ve', 'giao', 'no', 'no'], opt: { mult: 'soldierQ2', stage: 'trai', place: 'Trại cướp' }, title: 'Trại cướp: cổng rào',
      foes: [['ve', 344, 72], ['giao', 353, 76], ['no', 337, 66], ['no', 360, 69]],
      body: () => `Bốn tên giữ cổng, một tên vác khiên to bằng cánh cửa. Hệ thống: "Lượt lẻ nó dựng khiên ${tune.guardShield} cho cả bọn, lượt chẵn mới đánh. Tên đồng xuyên khiên, tôi nhắc thế thôi."`,
      line: 'Cận vệ dựng khiên ở lượt lẻ, đánh ở lượt chẵn. Đồng nghiệp chăm chỉ nhất tôi từng thấy, tiếc là ở phe kia.',
      won() { say('Qua cổng rồi. Lều trong cùng có tiếng trống. Nghỉ thì về nhà khách, tôi không tính phí.'); } },
    { id: 'trai2', region: 'chau', at: TOWN_XY(352, 60), r: 74, g: ['cuop', 'giao', 'no'], opt: { mult: 'soldierQ2', stage: 'trai', place: 'Thủ lĩnh cướp', music: 'elite', ban: true }, title: 'Trại cướp: thủ lĩnh',
      foes: [['cuop', 352, 47], ['giao', 340, 52], ['no', 364, 52]],
      body: () => { const k = bannedKey(); return `Thủ lĩnh cướp ngồi trên chiếc trống đồng. Hệ thống: "${k ? `Tướng mạnh nhất hôm nay nghỉ phép: ${HEROES[k].name}. Luật lao động, tôi không đùa. Cho nghỉ mà vẫn thắng: +${tune.banReward} Khí Vận."` : `Đội ông thiếu người, tôi miễn vụ nghỉ phép. Thắng là +${tune.banReward} Khí Vận."`}`; },
      line: 'Thủ lĩnh đánh theo nhịp: chém, gồng, rồi Bổ đôi cả hàng trước. Có người khiêu khích thì người đó chịu thay.',
      won(b) { toReport(); if (b.quest.st === 'done') state.khiVan += tune.banReward - tune.khiVanQuest; SFX.drum();
        openModal({ title: 'Trống đồng và thẻ lệnh', body: 'Trống còn nguyên dưới lớp bao gai. Trong lòng trống có một thẻ tre: lệnh lấy trống, đóng dấu của quan lang Dực. Hệ thống: "Ký tên, đóng dấu đầy đủ. Làm trộm mà đúng quy trình."',
          opts: [{ label: 'Mang trống về triều', fn: () => { say('Trống về rồi. Nặng lắm, nhưng người vác là tướng của ông, không phải ông. Ra sân triều đi.'); if (bannedKey()) say('Ai nghỉ phép thì hết phép rồi. Mở Đội hình (T) xếp lại cho đủ người đi.'); } }] }); } },
  ],
  3: [
    { id: 'ben', region: 'chau', at: TOWN.dock, r: 110, night: true, g: ['veduc', 'veduc', 'noduc', 'noduc'], opt: { mult: 'soldierQ3', stage: 'ben', place: 'Bến sông đêm', music: 'elite' }, title: 'Bến sông: thuyền không đèn',
      foes: [['veduc', 292, 226], ['veduc', 309, 227], ['noduc', 284, 233], ['noduc', 317, 233], ['duc', 296, 246], ['mo', 304, 250]],
      body: () => 'Một chiếc thuyền không treo đèn. Bốn lính mặc áo phủ quan lang, và hai bóng người quen. Hệ thống: "Hẹn hò bến sông lúc nửa đêm. Phim nào cũng thế, chỉ khác là ở đây có nỏ."',
      line: 'Hai cận vệ thay phiên dựng khiên, hai nỏ bắn sau lưng. Phá khiên trước rồi dồn từng người.',
      pre: [['duc', 'Nhanh lên. Thuyền phải sang Hồ Tây trước khi trời sáng.'], ['mo', 'Quan lang cứ bình tĩnh. Ở đó, ai cũng sẽ nghe lời quan lang.'], ['duc', 'Ai đứng đó? Là ngươi... Lính đâu, giữ chân nó lại!']],
      won() { toReport(); openTalk([['duc', 'Ta là con trưởng, mà cha chỉ nhìn thấy dân.'], ['duc', 'Bà Mo là người duy nhất nhìn thấy ta.'], ['mo', 'Đi thôi, quan lang. Hồ Tây đang đợi.']],
        () => { SFX.water(); say('Thuyền trôi ngược dòng mà không ai chèo. Tôi không thích chi tiết đó. Về tâu vua đi.', true); }); } },
  ],
  4: [
    { id: 'bo', region: 'ho', at: HOTAY.foes, r: 130, g: ['giaoma', 'giaoma', 'noma', 'noma'], opt: { mult: 'soldierQ3', stage: 'hotay', place: 'Bờ Hồ Tây', music: 'battle' }, title: 'Bờ hồ: tay sai mắt vàng',
      foes: [['taysai', 144, 147], ['taysai', 160, 154], ['taysai', 177, 148], ['taysai', 162, 138]],
      body: () => 'Bốn người lính đứng im giữa lối đi, mắt sáng như lửa ma, không ai chớp. Hệ thống: "Mắt mở mà hồn đi đâu rồi. Giống ông lúc hai giờ sáng."',
      line: 'Họ bị mê hồn chứ không ác. Đánh cho tỉnh là được. Đánh cho tỉnh, nghe hợp lý ghê.',
      won() { openTalk([['host', 'Họ tỉnh lại cả rồi. Vừa tỉnh là chạy thẳng về phía thuyền.'], ['host', 'Hang ở cuối bờ hồ. Có cái chòi chài còn lửa, chắc nghỉ được.']], () => say('Nghỉ ở chòi đi đã. Trong hang không có chỗ nghỉ giữa giờ đâu.')); } },
    { id: 'hang', region: 'ho', at: HOTAY.cave, r: 120, g: ['bduc', 'giaoma', 'noma', 'bmo'], opt: { boss: 1, mult: 'soldierBoss', stage: 'hang', place: 'Hang Hồ Tây', music: 'boss' }, title: 'Hang Hồ Tây',
      foes: [], body: () => 'Miệng hang há như đầu cáo. Bên trong có tiếng Dực, và một giọng rất dịu. Hệ thống: "Hai chặng liền nhau, giữa chặng được xếp lại đội nhưng máu không hồi. Đầy máu hẵng vào."',
      line: 'Hạ Dực là đủ, đừng phí sức với Bà Mo. Bà ấy đếm ba nhịp: khiên sương, gồng, rồi Mê hồn.',
      pre: [['duc', 'Về nói với cha ta: đứa con cha cần tìm không còn ở đây nữa.'], ['mo', 'Khách quý tới rồi. Quan lang, đừng để họ đưa ngài về làm cái bóng.']], won() { bossWon(); } },
  ],
};
/** The fight the Ký chủ is heading for, or null when there is nobody to fight. */
function stepNow() { return state.mreport || !state.mq || !STEPS[state.mq] ? null : STEPS[state.mq][state.mp] || null; }
function toReport() { state.mreport = true; }
/** The general the System sends on leave for the bandit chief's fight: highest level, then most battles. */
function bannedKey() {
  const l = ROSTER_KEYS.filter(k => state.roster[k]); if (l.length < 3) return null; const f = k => state.roster[k].fought || 0;
  return l.reduce((a, k) => (!a || state.roster[k].lv > state.roster[a].lv || state.roster[k].lv === state.roster[a].lv && f(k) > f(a) ? k : a), null);
}
const banShown = () => { const s = stepNow(); return s && s.opt.ban ? bannedKey() : null; };
function askStep(s) {
  const go = () => startBattle(s.g, { ...s.opt, step: s.id, line: s.line }), warn = s.opt.ban && bannedKey() && state.slots.includes(bannedKey());
  openModal({ title: s.title, body: s.body(), opts: [{ label: warn ? `Vào trận (${HEROES[bannedKey()].name} đang trong đội)` : 'Vào trận', fn: () => { if (s.pre) openTalk(s.pre, go); else go(); } },
    { label: 'Xếp lại đội hình', fn: () => openTeam(() => askStep(s)) }, { label: 'Lui lại chuẩn bị', fn: () => {} }] });
}
/** Asks about the current fight when the Ký chủ comes near it. */
function stepCheck() {
  const s = stepNow(), on = !!s && s.region === state.region && (!s.night || isNight());
  if (enter('step' + (s ? s.id : ''), on && near(s.at, s.r))) { askStep(s); return true; } return false;
}
const ORDERS = {
  1: { title: 'Lệnh vua: Cứu kho lúa', body: 'Đánh đuổi toán cướp đang giữ kho lúa ở phía đông thành. Hệ thống: "Nhiệm vụ đầu tiên có chữ ký của vua. Tôi vẫn hút phần trăm như thường."' },
  2: { title: 'Lệnh vua: Tìm trống đồng', body: 'Trống đồng của nước bị trộm, dấu chân dẫn về trại cướp phía bắc thành. Hệ thống: "Mây ở đó tan rồi. Lần trước tôi bảo đừng vào, lần này tôi rút lại lời khuyên."' },
  3: { title: 'Lệnh vua: Bắt quả tang', body: 'Đêm nay có người lén ra bến sông phía nam. Đến bến lúc trời tối. Hệ thống: "Về nhà khách ngủ tới tối đi. Lần đầu tiên có việc bắt ông ngủ, trân trọng nhé."' },
  4: { title: 'Lời vua nhờ: Đưa Dực về', body: 'Dực theo Bà Mo sang Hồ Tây. Thuyền của vua đợi ở bến sông. Hệ thống: "Lần này không phải lệnh vua. Là một người cha nhờ. Đi thôi."' },
};
function takeOrder() {
  const n = state.mnext, o = ORDERS[n];
  openModal({ title: o.title, body: o.body, opts: [{ label: n === 4 ? 'Nhận lời' : 'Nhận lệnh', fn: () => { state.mq = n; state.mp = 0; state.mreport = false; if (n === 1) questDone('q6'); SFX.drum();
    say(['', 'Kho lúa ở phía đông, theo con đường bên phải sân. Đi nhanh kẻo hết gạo.', 'Trại cướp ở phía bắc, đường mòn bên phải điện vua. Đầy máu hẵng đi.', 'Chờ trời tối rồi ra bến sông phía nam. Nhà khách cho nghỉ tới tối đấy.', 'Ra bến sông, lên thuyền. Đội hình nhớ đủ người đỡ, người đánh, người bắn, người cứu.'][n]); } },
    { label: 'Đi xem Phong Châu đã', fn: () => say('Cứ đi dạo đi. Quay lại sân triều lúc nào thì nhận lệnh lúc đó.') }] });
}
const REPORTS = {
  1: [['su', 'Tâu vua, kho lúa giữ được rồi. Bọn cướp mặc giáp của lính phủ quan lang.'], ['duc', 'Giáp trong phủ con mất trộm đã lâu. Kẻ gian muốn cha nghi con.'], ['mo', 'Quan lang nói phải. Giặc khôn thì hay mượn áo người ngay.'],
    ['hung', 'Ta nghe cả hai. Dân có gạo ăn, công này ta ghi.'], ['hung', 'Đêm qua trống đồng của nước bị lấy mất. Dấu chân đi về phía bắc, vào trại cướp.'], ['hung', 'Tìm trống về đây. Không có tiếng trống, dân không còn tin vào mùa tới.']],
  2: [['su', 'Tâu vua, trống đã về. Trong lòng trống có thẻ lệnh mang dấu quan lang.'], ['duc', 'Con không viết thẻ này!'], ['mo', 'Dấu cũng có thể bị trộm, thưa vua.'],
    ['hung', 'Ấn bị trộm. Giáp bị trộm. Nay đến con dấu cũng bị trộm.'], ['hung', 'Có người báo đêm nay một chiếc thuyền sẽ rời bến không đèn. Ngươi ra đó xem là ai.'], ['hung', 'Dù là ai, ta cũng phải biết.']],
  3: [['su', 'Tâu vua... người ở bến đêm qua là quan lang. Bà Mo cũng ở đó.'], ['hung', 'Ta đã ngờ từ lúc thấy mảnh ấn. Ta chỉ mong mình sai.'], ['su', 'Chỗ Bà Mo đứng, trên bùn chỉ có dấu chân cáo. Thuyền đi về phía Hồ Tây.'], ['hung', 'Đưa nó về. Nó có tội, nhưng vẫn là con ta.']],
};
function report() { // the king hears it, the Ký chủ grows a level, every general shares the lesson
  const n = state.mq; openTalk(REPORTS[n], () => {
    for (const k in state.roster) state.roster[k].xp += tune.xpMainQuest;
    state.mreport = false; state.mp = STEPS[n].length; state.mnext = n + 1; questDone(['', 'q7', 'q8', 'q9'][n]); if (n === 3) fullTeam(); takeOrder(); });
}
function fullTeam() { // the boss asks for all four roles at level 6, so nobody arrives short
  const missing = ROLES.filter(r => !hasRole(Object.keys(state.roster), r)).map(r => ROSTER_KEYS.find(k => roleOf(k) === r)); let late = 0;
  for (const k of missing) { const relic = state.relics[k] || 0; state.roster[k] = { lv: state.hostLv, xp: 0, hp: stat(k, state.hostLv, relic).hp, relic, capped: false, fought: 0 }; const free = state.slots.indexOf(null); if (free >= 0) state.slots[free] = k; }
  for (const k in state.roster) { const r = state.roster[k]; if (r.lv < state.hostLv) { late++; const was = stat(k, r.lv, r.relic).hp; r.lv = state.hostLv; r.xp = 0; r.hp += stat(k, r.lv, r.relic).hp - was; r.capped = false; } }
  if (missing.length) say(`${missing.map(k => HEROES[k].name).join(', ')} đã đáp lời gọi, vào đội. Lần này tôi không thu phí.`); if (late) say(`Đào tạo bù: cả đội lên cấp ${state.hostLv}. Tôi chưa bao giờ tốt thế này, ông nên lo.`);
}
/** Crosses the lake. The mist holds the light at dawn. */
function toHo() {
  state.walked += (12 - hourIdx()) * tune.canhGioPx; state.fade = 1.6; state.path = []; state.marker = null; state.inPlace = { boat: true };
  useRegion('ho'); state.px = HOTAY.start.x; state.py = HOTAY.start.y; state.lastReveal = { x: state.px, y: state.py }; reveal(state.px, state.py, 1.3); setMusic(mapMusic()); SFX.water();
  state.lastRest = { x: HOTAY.start.x, y: HOTAY.start.y, region: 'ho', name: 'thuyền' };
  say(state.mp ? 'Lại Hồ Tây. Sương vẫn thế, giá thuê đất chắc cũng thế.' : 'Hồ Tây. Sau này đất ở đây đắt lắm. Bây giờ thì chỉ có sương, và thứ ở trong sương.', !state.mp);
}
function backToTown() {
  state.fade = 1.6; state.path = []; state.marker = null; state.inPlace = { ben: true, boatTown: true }; useRegion('chau'); state.px = TOWN.dock.x; state.py = TOWN.dock.y; state.lastReveal = { x: state.px, y: state.py }; reveal(state.px, state.py);
  state.lastRest = { x: TOWN.guest.x, y: TOWN.guest.y, region: 'chau', name: 'nhà khách' }; setMusic(mapMusic()); SFX.water();
}
function hoPlaces() {
  if (stepCheck()) return;
  if (!state.qdone.q12 && enter('vay', near(HOTAY.secret, 56))) { takeRelic('laclong'); return; }
  if (enter('hut', near(HOTAY.hut, 70))) { openModal({ title: 'Chòi chài', body: 'Chòi của người đánh cá, lưới còn ướt, bếp còn lửa. Nghỉ ở đây thì cả đội hồi đầy máu, và đây thành điểm nghỉ.',
    opts: [{ label: 'Nghỉ lại', fn: () => { restFull(); state.walked += 4 * tune.canhGioPx; state.fade = 1.4; SFX.heal(); state.lastRest = { x: HOTAY.hut.x, y: HOTAY.hut.y, region: 'ho', name: 'chòi chài' }; say('Ngủ ngon. Có con cáo ngồi ngoài cửa nhìn ông cả đêm, nhưng tôi không muốn làm ông lo.'); } }, { label: 'Đi tiếp', fn: () => {} }] }); return; }
  if (enter('boat', near(HOTAY.boat, 110))) { openModal({ title: 'Thuyền của vua', body: 'Thuyền vẫn đợi. Cần nghỉ ở nhà khách thì quay về Phong Châu.', opts: [{ label: 'Ở lại Hồ Tây', fn: () => {} }, { label: 'Về Phong Châu', fn: backToTown }] }); return; }
  if (state.mp === 0 && enter('cave', near(HOTAY.cave, 130))) say('Còn người đứng chặn ngoài bờ hồ. Đừng để họ ở sau lưng.');
}
// Between the boss's two halves: wounds and the fallen stay as they are, the line-up may change.
function phaseEnd() {
  const b = state.b; b.over = 'phase'; b.overT = 0; for (const e of enemies()) { e.dead = true; e.intent = null; }
  if (b.quest.st === 'on') { questSet('done'); state.khiVan += tune.khiVanQuest; }
  state.slots = [null, null, null]; for (const u of allies()) { if (u.key === 'host') { state.hostHp = u.dead ? 0 : u.hp; continue; } const r = state.roster[u.key]; r.hp = u.dead ? 0 : u.hp; r.fought = (r.fought || 0) + 1; if (!u.dead) state.slots[u.slot] = u.key; }
  state.carry = { se: b.se, relief: b.reliefUsed, mo: b.moDmg || 0 }; state.wins++; state.battles++; emit(() => setMusic('none')); SFX.bau();
}
function afterPhase() {
  state.b = null; scene = 'play';
  openTalk([['duc', 'Cha... con đã làm gì thế này?'], ['mo', 'Khỉ cầm đuốc, Mộc Tinh giữ ấn, đều do ta bày ra. Suýt nữa thì ta có cả nước Văn Lang.'], ['ho', 'Thôi được. Để ta tự tiếp khách.'], ['ho', 'Ta chỉ nói điều nó muốn nghe. Thứ trong đầu ngươi cũng làm vậy đấy.']], bossBreak);
}
function bossBreak() { openTeam(startBoss2, true); }
function startBoss2() { startBattle(['duoi', 'duoi', 'duoi', 'hotinh'], { boss: 2, lost: !!(state.carry && state.carry.lost), step: 'hang', stage: 'hang', place: 'Hồ Tinh chín đuôi', music: 'boss2', line: 'Còn đuôi là còn che cho nó. Dọn đuôi trước. Lượt thứ tư nó quất cả chín đuôi.' }); }
function bossWon() {
  state.carry = null; questDone('q10'); const kv = tune.khiVanBoss; state.khiVan += kv;
  openTalk([['ho', 'Đuôi ta gãy hết rồi... Nhưng kẻ đói nhất vẫn ngồi trong đầu ngươi kia.'], ['duc', 'Nó đi rồi... Lâu lắm rồi, đầu tôi mới yên lặng thế này.'], ['duc', 'Đưa tôi về. Tôi sẽ tự nói với cha.']], () => {
    state.mq = 5; state.fade = 1.6; state.walked += (13 - hourIdx()) * tune.canhGioPx; useRegion('chau'); state.px = TOWN.court.x; state.py = TOWN.court.y; state.inPlace = { court: true }; state.path = []; reveal(state.px, state.py, 1.5); Object.assign(state.su, TOWN.suCourt, { path: [], flip: true }); setMusic('town');
    openTalk([['duc', 'Con nghe lời ngọt mà quên lời cha. Con xin chịu tội.'], ['hung', 'Ngươi lấy lúa của dân, lấy trống của nước. Tội đó ta không bỏ qua.'], ['hung', 'Từ nay ngươi đi đắp đê cùng dân, đến khi dân gọi ngươi là người nhà.'], ['duc', 'Con... cảm ơn cha.'],
      ['hung', 'Người lạ hay người quen, ta đã thấy việc ngươi làm. Văn Lang nhớ ơn ngươi.']], openEnding);
  });
}
// ---- The ending: four drawings, the last one is not for the Ký chủ to see -------------------
function openEnding() { state.end = { i: -1, t: 0 }; scene = 'ending'; clearSave(); endNext(); }
function endNext() {
  const s = state.end; s.i++; s.t = 0; const p = ENDING.PANELS[s.i]; if (!p) { endResults(); return; } if (p.enter) p.enter();
  if (s.i === 0) setMusic('ending');
  if (s.i === 1) { SFX.gold(); state.sys.cur = ''; state.sys.q = []; say('Quốc vận Văn Lang: ổn định. Khí Vận đang dâng khắp Phong Châu.'); say('Tôi xin phép thu phí dịch vụ. Lần này hơi nhiều. Khách quen mà.'); }
  if (s.i === 2) { state.sys.cur = ''; state.sys.q = []; state.sys.wait = 2.6; say('Đang xử lý... Lỗi. Thiếu Khí Vận. Còn vài thời kỳ nữa thôi.', true); }
  if (s.i === 3) setMusic('none');
}
function endResults() { scene = 'results'; useRegion('chau'); setMusic('town'); state.sys.cur = ''; state.sys.q = []; state.gained = `Hết Chương 1 ngày ${dayNow()}, ${state.wins} trận thắng, Ký chủ cấp ${state.hostLv}`; }
function endingUpdate(dt) {
  const s = state.end, p = ENDING.PANELS[s.i]; state.t += dt; s.t += dt; if (p.update) p.update(s.t, dt); if (s.i === 1 || s.i === 2) sysUpdate(dt);
  if (s.i === 3 && s.t >= 1.2 && s.t - dt < 1.2) SFX.scan();
  if (s.t >= p.time() || s.t > 0.8 && s.i < 3 && (pressed('Enter') || pressed('Space') || pressed('Escape'))) endNext();
}
// ---- Keeping the game: one save, written while the Ký chủ is free to walk ---------------------
const SAVE = 'he-thong-lam-mom', SAVES = params.get('manual') !== '1' || params.get('save') === '1';
let saveT = 0;
function clearSave() { try { if (SAVES) localStorage.removeItem(SAVE); } catch (e) { /* a browser may forbid storage: play on without it */ } }
function hasSave() { try { return SAVES && !!localStorage.getItem(SAVE); } catch (e) { return false; } }
function saveGame() { try { if (SAVES) localStorage.setItem(SAVE, JSON.stringify({ v: 1, seed, state: { ...state, modal: null, b: null, sm: null, path: [], marker: null } })); } catch (e) { /* as above */ } }
function saveTick(dt) { saveT += dt; if (saveT > tune.saveEvery && !state.modal && !state.b) { saveT = 0; saveGame(); } }
/** Picks the game up where the last save left it; false if there is none that can be read. */
function loadGame() {
  try { const s = JSON.parse(localStorage.getItem(SAVE)); if (!s || s.v !== 1 || !REGION[s.state.region]) return false;
    reset(); Object.assign(state, s.state); seed = s.seed; state.sys = { q: [], cur: '', shown: 0, hold: 0, glitch: 0 };
    const now = state.region, seen_ = state.track; state.track = {}; for (const id in seen_) { useRegion(id); state.region = id; for (const [x, y, k] of seen_[id]) reveal(x, y, k); }
    if (!s.state.gear) gearCatchUp(); // from before there was gear
    if (s.state.relicHeld) state.relics.giong = 1; // a save from before there were three relics
    useRegion(now); reveal(state.px, state.py); state.inPlace = {}; state.fade = 1; scene = 'play'; setMusic(mapMusic()); say('Ting! Đã khôi phục dữ liệu. Trong lúc ông đi vắng, tôi không hề đọc trộm gì cả.'); return true;
  } catch (e) { clearSave(); return false; }
}

// ---- Summon: the System's cyan sweep, silence, then the wooden block's "cộp" ---------------
const HERO_QUOTE = { giong: '"Giặc đến thì ta lớn. Đưa roi sắt đây."', sontinh: '"Nước dâng bao nhiêu, núi cao bấy nhiêu."',
  caolo: '"Nỏ đã lên dây, chỉ chờ hiệu lệnh."', chudt: '"Gậy với nón này, cứu người là chính."',
  laclong: '"Có việc gì khó, cứ gọi: Bố ơi, về với chúng con."', thachsanh: '"Búa này đốn củi, cũng trừ được chằn tinh."', anduong: '"Thành đã xây, nỏ đã sẵn. Giặc cứ đến."', auco: '"Con ta ở đâu, ta ở đó."', ga: '"Ò ó o."' };
const HERO_SYS = { giong: 'Thánh Gióng vào đội. Từ giờ ông bớt phải ném đá rồi.', sontinh: 'Sơn Tinh vào đội. Có người đỡ đòn rồi, ông đứng sau mà bấm nút.',
  caolo: 'Cao Lỗ vào đội. Người ta bắn nỏ, ông ném đá. Học hỏi đi.', chudt: 'Chử Đồng Tử vào đội. Có người hồi máu rồi, ông bớt khóc.',
  laclong: 'Lạc Long Quân vào đội. Rồng thật đấy. Ông đứng thẳng lên, đừng chụp ảnh.', thachsanh: 'Thạch Sanh vào đội. Người ta có búa với đàn, ông có điện thoại hết pin.',
  anduong: 'An Dương Vương vào đội. Nỏ thần đi kèm, bản đầy đủ, không cần mở khóa.', auco: 'Âu Cơ vào đội. Có người lo cho cả đội rồi, ông cũng được tính vào đấy.' };
function startSummon(free) {
  const pool = ROSTER_KEYS.filter(k => !state.roster[k]); let key, insured = false;
  if (!state.summons) key = 'giong';
  else { // a missing role first (the wall before the rest), then whoever's relic the Ký chủ carries
    const own = Object.keys(state.roster), lack = tune.roleInsurance ? ROLES.filter(r => !hasRole(own, r) && hasRole(pool, r)) : []; let l = pool;
    if (lack.length) { insured = true; l = pool.filter(k => (lack[0] === 'Hộ vệ' ? roleOf(k) === 'Hộ vệ' : lack.includes(roleOf(k)))); }
    const called = l.filter(k => state.relics[k]); key = pick(called.length ? called : l); }
  state.sm = { t: 0, key, troll: state.summons > 0 && rng() < tune.trollChance, insured, stamps: 0 };
  state.summons++; scene = 'summon'; setMusic('none'); SFX.sweep();
  say(free ? 'Gói tân thủ: triệu hồi anh linh. Đang kết nối với... lịch sử. Vui lòng không tắt máy.' : `Đốt ${tune.summonCost} Khí Vận. Đang triệu hồi. Không phải quay gacha đâu nhé, khác nhau lắm.`);
}
function summonUpdate(dt) {
  const m = state.sm; m.t += dt; state.t += dt; sysUpdate(dt);
  const first = 1.4, real = m.troll ? 3.6 : first;
  if (m.stamps === 0 && m.t >= first) { m.stamps = 1; SFX.stamp(); if (m.troll) say('Chúc mừng Ký chủ nhận được: Gà Trống. Công 1, Thủ 1, gáy rất to.'); else { if (m.insured) say(`Đội thiếu ${roleOf(m.key)}, tôi châm chước cho một người. Đừng quen.`); say(HERO_SYS[m.key]); } }
  if (m.troll && m.stamps === 1 && m.t >= 3.0) { m.stamps = 1.5; say('Đùa thôi. Lag tí. Đây mới là hàng thật:', true); }
  if (m.troll && m.stamps === 1.5 && m.t >= real) { m.stamps = 2; SFX.stamp(); if (m.insured) say(`Đội thiếu ${roleOf(m.key)}, tôi châm chước cho một người. Đừng quen.`); say(HERO_SYS[m.key]); }
  if (m.t > real + 0.6 && (pressed('Enter') || pressed('Space'))) finishSummon();
}
function finishSummon() {
  const k = state.sm.key, relic = state.relics[k] || 0;
  const lv = Math.max(1, state.hostLv - tune.newGeneralGap);
  state.roster[k] = { lv, xp: 0, hp: stat(k, lv, relic).hp, relic, capped: false };
  const pref = HEROES[k].front ? [0, 1, 2] : [2, 0, 1], free = pref.find(s => !state.slots[s]);
  if (free !== undefined) state.slots[free] = k; else say('Đội đủ 3 người rồi. Vào Đội hình (T) để thay người nếu muốn.');
  state.sm = null; scene = 'play'; setMusic(mapMusic());
}
// ---- Scenes -------------------------------------------------------------------------------
const HELLO = [
  'Ting! Chúc mừng Ký chủ xuyên không thành công. Đây là rừng tre, năm... trước Công nguyên. Wifi: không có.',
  'Tôi là Hệ thống. Nhiệm vụ đầu: sống sót. Phần thưởng: được sống tiếp. Hời chưa.',
  'Có con Măng Tinh bên phải đang nhìn ông kìa. Chạm vào đâu thì đi tới đó.',
];
function startGame() { reset(); scene = 'play'; setMusic('map'); HELLO.forEach(l => say(l)); } // straight to the map
function openIntro() { reset(); scene = 'intro'; setMusic('none'); }
function introNext() {
  const s = state.intro; if (s.i + 1 < INTRO.PANELS.length) { s.i++; s.t = 0; const p = INTRO.PANELS[s.i]; if (p.enter) p.enter(); return; }
  scene = 'play'; HELLO.slice(1).forEach(l => say(l));
}

const isBig = u => !!ENEMIES[u.key] && !!ENEMIES[u.key].big;
