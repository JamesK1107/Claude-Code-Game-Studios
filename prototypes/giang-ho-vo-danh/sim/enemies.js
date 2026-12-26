// PROTOTYPE - NOT FOR PRODUCTION
import { EPS, circleInSector, clampToArena, pointToSegment } from './geometry.js';
import { strikePlayer } from './combat.js';
import { between } from './state.js';

/** Lính đang giữ suất tấn công, tính từ lúc áp sát tới lúc thu đòn. */
export const attackers = (s) => s.enemies.filter((e) => e.turn);

function endTurn(s, cfg, e) {
  e.turn = false;
  e.wait = between(s, cfg[e.kind].waitMin, cfg[e.kind].waitMax);
}

/** Chia suất: ai chờ lâu nhất và đứng đúng tầm nhất thì được đánh trước. */
function giveTurns(s, cfg) {
  let free = cfg.enemies.maxAttackers.value - attackers(s).length;
  while (free-- > 0) {
    let pick = null;
    let best = -Infinity;
    for (const e of s.enemies) {
      if (e.mode !== 'move' || e.turn || e.wait > EPS) continue;
      const d = Math.hypot(s.player.x - e.x, s.player.z - e.z);
      const home = e.kind === 'cung' ? cfg.cung.keepRange.value : cfg.dao.startRange.value;
      if (e.kind === 'cung' && d > cfg.cung.shootRange.value) continue;
      const score = -e.wait - Math.max(0, d - home); // wait âm dần khi chờ quá lượt
      if (score > best) { best = score; pick = e; }
    }
    if (!pick) return;
    pick.turn = true;
    pick.turnTime = 0;
  }
}

function walk(e, x, z, speed, dt) {
  const dx = x - e.x;
  const dz = z - e.z;
  const d = Math.hypot(dx, dz);
  if (d < EPS) return;
  const k = Math.min(speed * dt, d) / d;
  e.x += dx * k;
  e.z += dz * k;
}

function startWindup(s, e) {
  e.mode = 'windup';
  e.t = 0;
  s.events.push({ type: 'windup', id: e.id, kind: e.kind, x: e.x, z: e.z });
}

function move(s, cfg, e, dt) {
  const p = s.player;
  const c = cfg[e.kind];
  const d = Math.hypot(p.x - e.x, p.z - e.z);
  const out = Math.atan2(e.z - p.z, e.x - p.x) + (e.drift * cfg.enemies.ringDrift.value);
  e.dir = Math.atan2(p.z - e.z, p.x - e.x);
  e.wait -= dt;
  if (e.turn && (e.turnTime += dt) > cfg.enemies.turnTimeout.value) endTurn(s, cfg, e);

  if (e.kind === 'dao') {
    if (e.turn) {
      if (d <= c.startRange.value) startWindup(s, e);
      else walk(e, p.x, p.z, c.speed.value, dt);
    } else {
      const r = cfg.enemies.ringRadius.value;
      walk(e, p.x + Math.cos(out) * r, p.z + Math.sin(out) * r, d > r * 1.5 ? c.speed.value : c.ringSpeed.value, dt);
    }
    return;
  }
  if (e.turn) { startWindup(s, e); return; }
  const r = c.keepRange.value;
  if (Math.abs(d - r) > c.keepSlack.value) walk(e, p.x + Math.cos(out) * r, p.z + Math.sin(out) * r, c.speed.value, dt);
}

function windup(s, cfg, e, dt) {
  const p = s.player;
  const c = cfg[e.kind];
  e.t += dt;
  if (e.kind === 'cung' && e.t < c.windup.value - c.aimLock.value) e.dir = Math.atan2(p.z - e.z, p.x - e.x);
  if (e.t < c.windup.value - EPS) return;
  e.mode = 'recover';
  e.t = 0;
  if (e.kind === 'cung') {
    s.arrows.push({ id: s.nextId++, x: e.x, z: e.z, px: e.x, pz: e.z, dir: e.dir, left: c.arrowRange.value, spent: false });
    s.events.push({ type: 'arrow', x: e.x, z: e.z });
    return;
  }
  const r = cfg.player.radius.value;
  s.events.push({ type: 'chop', x: e.x, z: e.z, dir: e.dir });
  strikePlayer(s, cfg, (x, z) => circleInSector(e.x, e.z, e.dir, c.reach.value, c.arc.value, x, z, r), c.damage.value, e.x, e.z);
}

/** Đang bay vì Giáng Long mà chạm tường thì đau thêm, mỗi chưởng một lần. */
function slam(s, cfg, e) {
  const { x, z } = e;
  clampToArena(e, cfg[e.kind].radius.value, cfg);
  if (e.x === x && e.z === z) {
    if (e.knockT <= EPS) e.slam = false;
    return;
  }
  e.slam = false;
  e.knockT = 0;
  e.hp -= cfg.palm.wallDamage.value;
  if (e.hp <= 0 && e.mode !== 'dead') { e.mode = 'dead'; e.t = 0; }
  s.events.push({ type: 'slam', id: e.id, x: e.x, z: e.z, damage: cfg.palm.wallDamage.value });
}

/** Lính bị hất vẫn trượt và ngã nốt, cả khi trận đã xong. */
function settle(s, cfg, e, dt) {
  if (e.knockT > EPS) {
    const k = Math.min(dt, e.knockT);
    e.x += e.knockX * k;
    e.z += e.knockZ * k;
    e.knockT -= dt;
    if (e.slam) slam(s, cfg, e);
  }
  if (e.mode === 'dead') e.t += dt;
}

function separate(s, cfg) {
  const p = s.player;
  const live = s.enemies.filter((e) => e.mode !== 'dead');
  const gap = cfg.enemies.spacing.value;
  for (let i = 0; i < live.length; i++) {
    const a = live[i];
    for (let j = i + 1; j < live.length; j++) {
      const b = live[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      if (d >= gap) continue;
      const ux = d < EPS ? 1 : dx / d;
      const uz = d < EPS ? 0 : dz / d;
      // Lính đang giơ đao đứng yên để vùng báo đỏ không trôi.
      const fixed = (e) => e.boss || e.mode === 'windup';
      const wa = fixed(a) ? 0 : fixed(b) ? 1 : 0.5;
      const wb = fixed(b) ? 0 : fixed(a) ? 1 : 0.5;
      a.x -= ux * (gap - d) * wa; a.z -= uz * (gap - d) * wa;
      b.x += ux * (gap - d) * wb; b.z += uz * (gap - d) * wb;
    }
    if (p.mode === 'dash' || a.mode === 'windup') continue;
    const min = cfg.player.radius.value + cfg[a.kind].radius.value;
    const dx = a.x - p.x;
    const dz = a.z - p.z;
    const d = Math.hypot(dx, dz);
    if (d >= min) continue;
    if (a.boss) { // không ai xô được trùm, người chơi phải tránh ra
      p.x = a.x - (d < EPS ? 1 : dx / d) * min;
      p.z = a.z - (d < EPS ? 0 : dz / d) * min;
      clampToArena(p, cfg.player.radius.value, cfg);
      continue;
    }
    a.x = p.x + (d < EPS ? 1 : dx / d) * min;
    a.z = p.z + (d < EPS ? 0 : dz / d) * min;
  }
}

function stepArrows(s, cfg, dt) {
  const c = cfg.cung;
  const w = cfg.arena.width.value / 2;
  const h = cfg.arena.depth.value / 2;
  for (const a of s.arrows) {
    a.px = a.x; a.pz = a.z;
    a.x += Math.cos(a.dir) * c.arrowSpeed.value * dt;
    a.z += Math.sin(a.dir) * c.arrowSpeed.value * dt;
    a.left -= c.arrowSpeed.value * dt;
    if (!a.spent) {
      const r = c.arrowRadius.value + cfg.player.radius.value;
      const result = strikePlayer(s, cfg, (x, z) => pointToSegment(x, z, a.px, a.pz, a.x, a.z) <= r, c.damage.value, a.px, a.pz);
      if (result === 'dodge') a.spent = true; // tên bay tiếp nhưng không trúng lại nữa
      if (result === 'hit') a.left = 0;
    }
    if (Math.abs(a.x) > w || Math.abs(a.z) > h) a.left = 0;
  }
  s.arrows = s.arrows.filter((a) => a.left > EPS);
}

/** Lính và tên đi một bước luật chơi. */
export function stepEnemies(s, cfg, dt) {
  const active = s.phase === 'fight';
  if (active) giveTurns(s, cfg);
  for (const e of s.enemies) {
    settle(s, cfg, e, dt);
    if (!active || e.boss) continue;
    if (e.mode === 'move') move(s, cfg, e, dt);
    else if (e.mode === 'windup') windup(s, cfg, e, dt);
    else if (e.mode === 'recover') {
      e.t += dt;
      if (e.t >= cfg[e.kind].recover.value - EPS) { e.mode = 'move'; endTurn(s, cfg, e); }
    } else if (e.mode === 'stun') {
      e.t += dt;
      if (e.t >= e.stun - EPS) { e.mode = 'move'; endTurn(s, cfg, e); }
    }
  }
  if (active) {
    separate(s, cfg);
    stepArrows(s, cfg, dt);
  }
  for (const e of s.enemies) clampToArena(e, cfg[e.kind].radius.value, cfg);
  s.enemies = s.enemies.filter((e) => e.boss || e.mode !== 'dead' || e.t < cfg.enemies.deathTime.value);
}
