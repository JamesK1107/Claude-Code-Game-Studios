// PROTOTYPE - NOT FOR PRODUCTION
// Kim Luân Pháp Vương. Vòng lặp: tới gần → báo trước (tell) → ra đòn (act) → đứng nghỉ (rest).
import { EPS, circleInStrip, clampToArena, pointToSegment } from './geometry.js';
import { strikePlayer } from './combat.js';

export const MOVES = ['phiLuan', 'quet', 'tuong', 'loanVu'];

/** Đưa trùm vào sân, đứng cách người chơi một quãng. */
export function spawnBoss(s, cfg) {
  const p = s.player;
  const e = {
    id: s.nextId++, kind: 'boss', boss: true,
    x: p.x + (p.x > 0 ? -1 : 1) * cfg.boss.enterDistance.value, z: p.z, px: 0, pz: 0,
    hp: cfg.boss.hp.value,
    mode: 'rest', // rest | walk | tell | act | dead
    move: null, last: null, repeat: 0,
    t: 0, dir: 0,
    turn: false, knockT: 0, slam: false,
  };
  clampToArena(e, cfg.boss.radius.value, cfg);
  e.px = e.x; e.pz = e.z;
  e.dir = Math.atan2(p.z - e.z, p.x - e.x);
  s.enemies.push(e);
  s.boss = e;
  s.stats = { time: 0, maxCombo: 0, counters: 0 };
  return e;
}

const isLow = (cfg, e) => e.hp < cfg.boss.hp.value * cfg.boss.lowAt.value;
/** Thời gian đứng nghỉ sau mỗi chiêu. */
export const restTime = (cfg, e) => (isLow(cfg, e) ? cfg.boss.restLow : cfg.boss.rest).value;

/** Chọn chiêu theo khoảng cách, bằng bộ sinh số có seed, không lặp quá số lần cho phép. */
export function chooseMove(s, cfg, e) {
  const d = Math.hypot(s.player.x - e.x, s.player.z - e.z);
  const zone = d <= cfg.boss.near.value ? 'near' : d >= cfg.boss.far.value ? 'far' : 'mid';
  const open = MOVES.filter((m) => (m !== 'loanVu' || isLow(cfg, e)) && !(m === e.last && e.repeat >= cfg.boss.maxRepeat.value));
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

/** Bắt đầu báo trước một chiêu. */
export function startMove(s, cfg, e, move) {
  const p = s.player;
  e.mode = 'tell';
  e.move = move;
  e.t = 0;
  e.dir = Math.atan2(p.z - e.z, p.x - e.x);
  if (move === 'loanVu') {
    const c = cfg.loanVu;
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
  s.events.push({ type: 'tell', move, x: e.x, z: e.z });
}

function rest(e) { e.mode = 'rest'; e.move = null; e.t = 0; }

function release(s, cfg, e) {
  const c = cfg[e.move];
  s.events.push({ type: 'bossHit', move: e.move, x: e.x, z: e.z, dir: e.dir });
  e.t = 0;
  if (e.move === 'phiLuan') {
    e.mode = 'act';
    s.rings.push({ x: e.x, z: e.z, px: e.x, pz: e.z, dir: e.dir, gone: 0, back: false, spent: false });
  } else if (e.move === 'quet') {
    const { x: ox, z: oz } = e;
    strikePlayer(s, cfg, (x, z) => Math.hypot(x - ox, z - oz) <= c.radius.value, c.damage.value, ox, oz);
    rest(e);
  } else if (e.move === 'tuong') {
    const { x: ox, z: oz } = e;
    strikePlayer(s, cfg, (x, z) => circleInStrip(ox, oz, e.dir, c.length.value, c.width.value, x, z, 0), c.damage.value, ox, oz);
    e.mode = 'act';
  } else e.mode = 'act'; // loạn vũ: các vòng tự rơi
}

function stepRings(s, cfg, e, dt) {
  const c = cfg.phiLuan;
  const wall = { w: cfg.arena.width.value / 2, d: cfg.arena.depth.value / 2 };
  for (const r of s.rings) {
    const go = c.speed.value * dt;
    r.gone = r.back ? r.gone - go : Math.min(c.length.value, r.gone + go);
    r.x = e.x + Math.cos(r.dir) * Math.max(0, r.gone);
    r.z = e.z + Math.sin(r.dir) * Math.max(0, r.gone);
    if (!r.spent) {
      const reach = c.radius.value + cfg.player.radius.value;
      const result = strikePlayer(s, cfg, (x, z) => pointToSegment(x, z, r.px, r.pz, r.x, r.z) <= reach, c.damage.value, r.px, r.pz);
      if (result !== 'miss') r.spent = true; // mỗi lượt chỉ tính một lần
    }
    if (!r.back && (r.gone >= c.length.value - EPS || Math.abs(r.x) >= wall.w || Math.abs(r.z) >= wall.d)) { r.back = true; r.spent = false; }
  }
  s.rings = s.rings.filter((r) => !r.back || r.gone > 0);
}

function stepCircles(s, cfg, dt) {
  for (const c of s.circles) {
    c.t += dt;
    if (c.t < c.fall - EPS) continue;
    c.done = true;
    s.events.push({ type: 'circleFall', x: c.x, z: c.z, r: c.r });
    strikePlayer(s, cfg, (x, z) => Math.hypot(x - c.x, z - c.z) <= c.r, cfg.loanVu.damage.value, c.x, c.z);
  }
  s.circles = s.circles.filter((c) => !c.done);
}

/** Trùm đi một bước luật chơi. */
export function stepBoss(s, cfg, dt) {
  const e = s.boss;
  if (!e || e.mode === 'dead') return;
  const p = s.player;
  e.t += dt;
  stepRings(s, cfg, e, dt);
  stepCircles(s, cfg, dt);
  if (s.phase !== 'fight') return;

  if (e.mode === 'rest') {
    if (e.t >= restTime(cfg, e) - EPS) { e.mode = 'walk'; e.t = 0; }
  } else if (e.mode === 'walk') {
    const d = Math.hypot(p.x - e.x, p.z - e.z);
    e.dir = Math.atan2(p.z - e.z, p.x - e.x);
    if (d <= cfg.boss.near.value || e.t >= cfg.boss.walkTime.value) startMove(s, cfg, e, chooseMove(s, cfg, e));
    else {
      e.x += Math.cos(e.dir) * cfg.boss.speed.value * dt;
      e.z += Math.sin(e.dir) * cfg.boss.speed.value * dt;
    }
  } else if (e.mode === 'tell') {
    const c = cfg[e.move];
    if (c.aimLock && e.t < c.tell.value - c.aimLock.value) e.dir = Math.atan2(p.z - e.z, p.x - e.x);
    if (e.t >= c.tell.value - EPS) release(s, cfg, e);
  } else if (e.mode === 'act') {
    if (e.move === 'tuong') {
      const c = cfg.tuong;
      const k = Math.max(0, Math.min(dt, c.lungeTime.value - (e.t - dt)));
      e.x += (Math.cos(e.dir) * c.length.value * k) / c.lungeTime.value;
      e.z += (Math.sin(e.dir) * c.length.value * k) / c.lungeTime.value;
      clampToArena(e, cfg.boss.radius.value, cfg);
      if (e.t >= c.lungeTime.value - EPS) rest(e);
    } else if (!s.rings.length && !s.circles.length) rest(e);
  }
}
