// PROTOTYPE - NOT FOR PRODUCTION
// Cưu Ma Trí. Vòng lặp: tới gần → báo trước (tell) → ra đòn (act) → đứng nghỉ (rest).
import { EPS, circleInStrip, clampToArena, pointToSegment } from './geometry.js';
import { easeOut, halt, walk } from './motion.js';
import { strikePlayer } from './combat.js';

/** Hỏa Diễm Đao, Bát Nhã Chưởng, Đại Kim Cương Quyền, Ngũ Hỏa Liên Trảm (chỉ khi máu thấp). */
export const MOVES = ['hoaDiemDao', 'batNha', 'kimCuong', 'lienTram'];
/** Chiêu theo loại: trùm, và Kiều Phong lúc tỷ thí. */
const SETS = { boss: MOVES, kieu: ['kieuQuyen', 'kieuQuet', 'kieuLong'] };
/** Cách ra đòn của từng chiêu; đao bay và mưa đao xử lý riêng. */
export const FORM = { batNha: 'circle', kieuQuet: 'circle', kimCuong: 'lunge', kieuQuyen: 'lunge', kieuLong: 'line' };

/** Máu thấp thì chiêu này có thể nối liền sang chiêu kia. Cặp cố định để người chơi học được. */
export const NEXT = { hoaDiemDao: 'kimCuong', kimCuong: 'batNha', batNha: 'hoaDiemDao' };

/** Đưa trùm (hoặc 'kieu' để tỷ thí) vào sân, đứng cách người chơi một quãng. `grow`: { hp, damage, element }. */
export function spawnBoss(s, cfg, kind = 'boss', grow = { hp: 1, damage: 1, element: null }, level = 1) {
  const c = cfg[kind];
  const p = s.player;
  const e = {
    id: s.nextId++, kind, boss: true, vx: 0, vz: 0, level, element: grow.element, power: grow.damage,
    x: p.x + (p.x > 0 ? -1 : 1) * c.enterDistance.value, z: p.z, px: 0, pz: 0,
    hp: Math.round(c.hp.value * grow.hp), maxHp: Math.round(c.hp.value * grow.hp),
    mode: 'rest', // rest | walk | tell | act | dead
    move: null, last: null, repeat: 0,
    second: false, // đang ở chiêu nối, hoặc đang nghỉ sau chiêu nối
    t: 0, dir: 0,
    turn: false, knockT: 0, slam: false,
  };
  clampToArena(e, c.radius.value, cfg);
  e.px = e.x; e.pz = e.z;
  e.dir = Math.atan2(p.z - e.z, p.x - e.x);
  s.enemies.push(e);
  s.boss = e;
  s.stats = { time: 0, maxCombo: 0, counters: 0 };
  return e;
}

const own = (cfg, e) => cfg[e.kind ?? 'boss'];
export const isLow = (cfg, e) => e.hp < (e.maxHp ?? own(cfg, e).hp.value) * own(cfg, e).lowAt.value;
/** Thời gian đứng nghỉ sau mỗi chiêu; vừa nối hai chiêu thì nghỉ lâu hơn. */
export const restTime = (cfg, e) => (e.second ? cfg.boss.comboRest : isLow(cfg, e) ? own(cfg, e).restLow : own(cfg, e).rest).value;

/** Chọn chiêu theo khoảng cách, bằng bộ sinh số có seed, không lặp quá số lần cho phép. */
export function chooseMove(s, cfg, e) {
  const d = Math.hypot(s.player.x - e.x, s.player.z - e.z);
  const zone = d <= own(cfg, e).near.value ? 'near' : d >= own(cfg, e).far.value ? 'far' : 'mid';
  const open = SETS[e.kind].filter((m) => (m !== 'lienTram' || isLow(cfg, e)) && !(m === e.last && e.repeat >= own(cfg, e).maxRepeat.value));
  const weight = (m) => cfg[m][zone].value;
  let roll = s.rng() * open.reduce((a, m) => a + weight(m), 0);
  let pick = open[0];
  for (const m of open) {
    if (weight(m) <= 0) continue;
    pick = m;
    roll -= weight(m);
    if (roll < 0) break;
  }
  e.repeat = pick === e.last ? e.repeat + 1 : 1;
  e.last = pick;
  return pick;
}

/** Bắt đầu báo trước một chiêu. `second`: chiêu nối, vào thẳng đoạn cuối của phần báo trước. */
export function startMove(s, cfg, e, move, second = false) {
  const p = s.player;
  e.mode = 'tell';
  e.move = move;
  e.second = second;
  e.t = second ? Math.max(0, cfg[move].tell.value - cfg.boss.comboTell.value) : 0;
  e.dir = Math.atan2(p.z - e.z, p.x - e.x);
  if (move === 'lienTram') {
    const c = cfg.lienTram;
    for (let i = 0; i < c.count.value; i++) {
      const spot = { x: p.x, z: p.z }; // vòng đầu nhắm vào người chơi
      if (i > 0) {
        const a = s.rng() * Math.PI * 2;
        const r = c.radius.value + s.rng() * c.spread.value;
        spot.x += Math.cos(a) * r;
        spot.z += Math.sin(a) * r;
        clampToArena(spot, c.radius.value / 2, cfg);
      }
      s.circles.push({ ...spot, r: c.radius.value, t: 0, fall: c.tell.value + i * c.gap.value });
    }
  }
  s.events.push({ type: 'tell', move, x: e.x, z: e.z, second });
}

/** Ra xong một chiêu: máu thấp thì có khi nối thêm một chiêu, không thì đứng nghỉ. */
function rest(s, cfg, e) {
  const next = NEXT[e.move];
  if (next && !e.second && s.phase === 'fight' && isLow(cfg, e) && s.rng() < cfg.boss.comboChance.value) {
    e.last = next;
    e.repeat = 1;
    startMove(s, cfg, e, next, true);
    return;
  }
  e.mode = 'rest'; e.move = null; e.t = 0;
}

function release(s, cfg, e) {
  const c = cfg[e.move];
  s.events.push({ type: 'bossHit', move: e.move, x: e.x, z: e.z, dir: e.dir });
  e.t = 0;
  if (e.move === 'hoaDiemDao') {
    e.mode = 'act';
    s.blades.push({ x: e.x, z: e.z, px: e.x, pz: e.z, dir: e.dir, gone: 0, back: false, spent: false });
  } else if (FORM[e.move] === 'circle') {
    const { x: ox, z: oz } = e;
    strikePlayer(s, cfg, (x, z) => Math.hypot(x - ox, z - oz) <= c.radius.value, c.damage.value * e.power, ox, oz);
    rest(s, cfg, e);
  } else if (FORM[e.move] === 'lunge' || FORM[e.move] === 'line') {
    const { x: ox, z: oz } = e;
    strikePlayer(s, cfg, (x, z) => circleInStrip(ox, oz, e.dir, c.length.value, c.width.value, x, z, 0), c.damage.value * e.power, ox, oz);
    if (FORM[e.move] === 'line') rest(s, cfg, e);
    else e.mode = 'act';
  } else e.mode = 'act'; // liên trảm: các đao lửa tự bổ xuống
}

function stepBlades(s, cfg, e, dt) {
  const c = cfg.hoaDiemDao;
  const wall = { w: cfg.arena.width.value / 2, d: cfg.arena.depth.value / 2 };
  for (const r of s.blades) {
    const go = c.speed.value * dt;
    r.gone = r.back ? r.gone - go : Math.min(c.length.value, r.gone + go);
    r.x = e.x + Math.cos(r.dir) * Math.max(0, r.gone);
    r.z = e.z + Math.sin(r.dir) * Math.max(0, r.gone);
    if (!r.spent) {
      const reach = c.radius.value + cfg.player.radius.value;
      const result = strikePlayer(s, cfg, (x, z) => pointToSegment(x, z, r.px, r.pz, r.x, r.z) <= reach, c.damage.value * e.power, r.px, r.pz);
      if (result !== 'miss') r.spent = true; // mỗi lượt chỉ tính một lần
    }
    if (!r.back && (r.gone >= c.length.value - EPS || Math.abs(r.x) >= wall.w || Math.abs(r.z) >= wall.d)) { r.back = true; r.spent = false; }
  }
  s.blades = s.blades.filter((r) => !r.back || r.gone > 0);
}

function stepCircles(s, cfg, dt) {
  for (const c of s.circles) {
    c.t += dt;
    if (c.t < c.fall - EPS) continue;
    c.done = true;
    s.events.push({ type: 'circleFall', x: c.x, z: c.z, r: c.r });
    strikePlayer(s, cfg, (x, z) => Math.hypot(x - c.x, z - c.z) <= c.r, cfg.lienTram.damage.value * s.boss.power, c.x, c.z);
  }
  s.circles = s.circles.filter((c) => !c.done);
}

/** Trùm đi một bước luật chơi. */
export function stepBoss(s, cfg, dt) {
  const e = s.boss;
  if (!e || e.mode === 'dead') return;
  const p = s.player;
  e.t += dt;
  stepBlades(s, cfg, e, dt);
  stepCircles(s, cfg, dt);
  if (s.phase !== 'fight') return;

  if (e.mode !== 'walk') halt(e);
  if (e.mode === 'rest') {
    if (e.t >= restTime(cfg, e) - EPS) { e.mode = 'walk'; e.t = 0; }
  } else if (e.mode === 'walk') {
    const d = Math.hypot(p.x - e.x, p.z - e.z);
    e.dir = Math.atan2(p.z - e.z, p.x - e.x);
    if (d <= own(cfg, e).near.value || e.t >= own(cfg, e).walkTime.value) startMove(s, cfg, e, chooseMove(s, cfg, e));
    else {
      walk(s, cfg, e, p.x, p.z, own(cfg, e).speed.value, dt);
    }
  } else if (e.mode === 'tell') {
    const c = cfg[e.move];
    if (c.aimLock && e.t < c.tell.value - c.aimLock.value) e.dir = Math.atan2(p.z - e.z, p.x - e.x);
    if (e.t >= c.tell.value - EPS) release(s, cfg, e);
  } else if (e.mode === 'act') {
    if (FORM[e.move] === 'lunge') {
      const c = cfg[e.move];
      const k = c.length.value * (easeOut(e.t, c.lungeTime.value) - easeOut(e.t - dt, c.lungeTime.value));
      e.x += Math.cos(e.dir) * k;
      e.z += Math.sin(e.dir) * k;
      clampToArena(e, own(cfg, e).radius.value, cfg);
      if (e.t >= c.lungeTime.value - EPS) rest(s, cfg, e);
    } else if (!s.blades.length && !s.circles.length) rest(s, cfg, e);
  }
}
