// PROTOTYPE - NOT FOR PRODUCTION
import { EPS, circleInSector, circleInStrip, clampToArena } from './geometry.js';
import { addHitstop, dropPalm, gainForce, hurtEnemy } from './combat.js';

/** Ghi lại nút vừa bấm. Gọi cả khi đang khựng hình để không nuốt phím. */
export function rememberInput(p, input) {
  if (input.dash) p.dashAge = 0;
  if (input.attack) p.attackAge = 0;
  if (input.skill && p.skill) p.skillAge = 0;
}

/** Lính nằm trong vùng đánh của đòn hiện tại, tính từ chỗ (x, z). */
function targets(s, cfg, a, x, z) {
  return s.enemies.filter((e) => {
    if (e.mode === 'dead') return false;
    const r = cfg[e.kind].radius.value;
    if (a.counter) return Math.hypot(e.x - x, e.z - z) <= cfg.counter.radius.value + r + EPS;
    return circleInSector(x, z, a.dir, cfg.attack.range.value, cfg.attack.arc.value, e.x, e.z, r);
  });
}

function startDash(s, cfg, input) {
  const p = s.player;
  const m = Math.hypot(input.moveX, input.moveZ);
  p.dirX = m > EPS ? input.moveX / m : Math.cos(p.facing);
  p.dirZ = m > EPS ? input.moveZ / m : Math.sin(p.facing);
  if (p.attack) {
    p.beatTimer = cfg.attack.comboKeep.value;
    if (!p.attack.landed) s.events.push({ type: 'cancel' });
    p.attack = null;
  }
  dropPalm(s, cfg);
  p.mode = 'dash';
  p.t = 0;
  p.dashFrom = { x: p.x, z: p.z };
  p.dashCooldown = cfg.dash.cooldown.value;
  p.invuln = cfg.dash.invuln.value;
  p.dashAge = null;
  p.attackAge = null;
  p.skillAge = null;
  s.events.push({ type: 'dash', x: p.x, z: p.z });
}

function startAttack(s, cfg) {
  const p = s.player;
  const beats = cfg.attack.beats;
  const beat = p.beatTimer > EPS ? p.beat % beats.length : 0;
  p.attack = { beat, dir: p.facing, counter: p.counter > EPS, landed: false };
  p.beat = (beat + 1) % beats.length;
  p.mode = 'attack';
  p.t = 0;
  p.attackAge = null;
  const reach = cfg.attack.lunge.value;
  // Báo trước ai sắp trúng để hiệu ứng nổ đúng lúc đòn chạm.
  const soon = targets(s, cfg, p.attack, p.x + Math.cos(p.facing) * reach, p.z + Math.sin(p.facing) * reach);
  s.events.push({ type: 'swing', beat, dir: p.facing, counter: p.attack.counter, x: p.x, z: p.z, soon: soon.map((e) => e.id) });
}

function land(s, cfg) {
  const p = s.player;
  const a = p.attack;
  const b = cfg.attack.beats[a.beat];
  a.landed = true;
  if (a.counter) {
    p.counter = 0;
    if (targets(s, cfg, a, p.x, p.z).length) s.stats.counters++;
    s.events.push({ type: 'counter', x: p.x, z: p.z });
  }
  const hit = targets(s, cfg, a, p.x, p.z);
  const damage = b.damage.value * (a.counter ? cfg.counter.multiplier.value : 1);
  const push = a.counter ? cfg.counter.knockback.value : b.knockback.value;
  for (const e of hit) hurtEnemy(s, cfg, e, damage, push, { counter: a.counter, beat: a.beat });
  if (!hit.length) return;
  addHitstop(s, a.counter ? cfg.counter.hitstop.value : b.hitstop.value);
  gainForce(s, cfg, a.counter ? cfg.energy.counter.value : Math.min(cfg.energy.perSwing.value, hit.length * cfg.energy.perHit.value));
}

function startPalm(s, cfg) {
  const p = s.player;
  p.skillAge = null;
  if (p.dots < cfg.palm.cost.value) {
    s.events.push({ type: 'empty' });
    return;
  }
  p.dots -= cfg.palm.cost.value;
  p.attack = null;
  p.attackAge = null;
  p.mode = 'palm';
  p.t = 0;
  p.palm = { dir: p.facing, out: false, hinted: false };
  s.events.push({ type: 'palmStart', x: p.x, z: p.z });
}

/** Lính nằm trên đường chưởng. */
function palmTargets(s, cfg) {
  const p = s.player;
  const c = cfg.palm;
  return s.enemies.filter((e) => e.mode !== 'dead'
    && circleInStrip(p.x, p.z, p.palm.dir, c.length.value, c.width.value, e.x, e.z, cfg[e.kind].radius.value));
}

function stepPalm(s, cfg, dt) {
  const p = s.player;
  const c = cfg.palm;
  p.t += dt;
  if (!p.palm.out) {
    p.palm.dir = p.facing; // còn lấy đà thì còn chỉnh được hướng
    if (!p.palm.hinted && p.t >= c.windup.value - c.hintLead.value - EPS) {
      p.palm.hinted = true;
      s.events.push({ type: 'palmSoon', soon: palmTargets(s, cfg).map((e) => e.id) });
    }
    if (p.t < c.windup.value - EPS) return;
    p.palm.out = true;
    const hit = palmTargets(s, cfg);
    s.events.push({ type: 'palm', x: p.x, z: p.z, dir: p.palm.dir, count: hit.length });
    for (const e of hit) hurtEnemy(s, cfg, e, c.damage.value, c.knockback.value, { palm: true }, { dir: p.palm.dir, time: c.knockTime.value });
    if (hit.length) addHitstop(s, c.hitstop.value);
  }
  if (p.t >= c.windup.value + c.recover.value - EPS) {
    p.mode = 'free';
    p.palm = null;
  }
}

/** Người chơi đi một bước luật chơi. */
export function stepPlayer(s, cfg, input, dt) {
  const p = s.player;
  p.moving = false;
  if (p.mode === 'dead') return;

  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.counter = Math.max(0, p.counter - dt);
  if (p.mode !== 'attack') p.beatTimer = Math.max(0, p.beatTimer - dt);
  if (p.dashAge !== null && (p.dashAge += dt) > cfg.player.buffer.value + EPS) p.dashAge = null;
  if (p.attackAge !== null && (p.attackAge += dt) > cfg.player.buffer.value + EPS) p.attackAge = null;
  if (p.skillAge !== null && (p.skillAge += dt) > cfg.player.buffer.value + EPS) p.skillAge = null;
  rememberInput(p, input);

  const ax = input.aimX - p.x;
  const az = input.aimZ - p.z;
  if (p.mode !== 'attack' && p.mode !== 'dash' && !p.palm?.out && Math.hypot(ax, az) > EPS) p.facing = Math.atan2(az, ax);

  if (p.dashAge !== null && p.dashCooldown <= EPS && p.mode !== 'dash' && !p.palm?.out) {
    if (Math.hypot(ax, az) > EPS) p.facing = Math.atan2(az, ax);
    startDash(s, cfg, input);
  } else if (p.skillAge !== null && (p.mode === 'free' || p.attack?.landed)) {
    startPalm(s, cfg);
  } else if (p.attackAge !== null && p.mode === 'free') {
    startAttack(s, cfg);
  }

  const m = Math.hypot(input.moveX, input.moveZ);
  const run = (factor) => {
    if (m <= EPS || factor <= 0) return;
    p.moving = true;
    p.x += (input.moveX / m) * cfg.player.speed.value * factor * dt;
    p.z += (input.moveZ / m) * cfg.player.speed.value * factor * dt;
  };
  // Đi trọn `distance` trong `time` giây, kể cả khi `time` không chia hết cho bước.
  const glide = (distance, time) => {
    const d = (distance / time) * Math.max(0, Math.min(dt, time - p.t));
    p.x += p.dirX * d;
    p.z += p.dirZ * d;
  };

  if (p.mode === 'free') run(1);
  else if (p.mode === 'dash') {
    glide(cfg.dash.distance.value, cfg.dash.time.value);
    p.t += dt;
    if (p.t >= cfg.dash.time.value - EPS) p.mode = 'free';
  } else if (p.mode === 'hurt') {
    const time = cfg.player.hurtStun.value;
    if (time > EPS) glide(cfg.player.hurtPush.value, time);
    p.t += dt;
    if (p.t >= time - EPS) p.mode = 'free';
  } else if (p.mode === 'attack') {
    p.dirX = Math.cos(p.attack.dir);
    p.dirZ = Math.sin(p.attack.dir);
    glide(cfg.attack.lunge.value, cfg.attack.lungeTime.value);
    run(cfg.attack.moveFactor.value);
    p.t += dt;
  } else if (p.mode === 'palm') stepPalm(s, cfg, dt);
  clampToArena(p, cfg.player.radius.value, cfg);

  if (p.mode === 'attack') {
    const b = cfg.attack.beats[p.attack.beat];
    if (!p.attack.landed && p.t >= b.contact.value - EPS) land(s, cfg);
    if (p.t >= b.duration.value - EPS) {
      p.mode = 'free';
      p.attack = null;
      p.beatTimer = cfg.attack.comboKeep.value;
    }
  }
}
