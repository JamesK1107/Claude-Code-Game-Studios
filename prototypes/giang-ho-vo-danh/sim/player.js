// PROTOTYPE - NOT FOR PRODUCTION
import { EPS, circleInSector, circleInStrip, clampToArena } from './geometry.js';
import { addHitstop, dealt, dropPalm, gainForce, hurtEnemy } from './combat.js';
import { armOf, artOf, combatOf, radiusOf, strokeOf } from './kinds.js';
import { coast, easeOut, halt, steer } from './motion.js';
import { startSkill, stepSkill } from './skills.js';
import { smash } from './smash.js';

/** Ghi lại nút vừa bấm. Gọi cả khi đang khựng hình để không nuốt phím. */
export function rememberInput(p, input) {
  if (input.dash) p.dashAge = 0;
  if (input.attack) p.attackAge = 0;
  if ((input.skill || input.slot != null) && p.skill) { p.skillAge = 0; p.skillSlot = input.slot ?? 0; }
}

/** Lính nằm trong vùng đánh của đòn hiện tại, tính từ chỗ (x, z). */
function targets(s, cfg, a, x, z) {
  return s.enemies.filter((e) => e.mode !== 'dead' && inStroke(s, cfg, a, x, z, e.x, e.z, radiusOf(cfg, e)));
}
/** Vật ở (ox, oz) bán kính `r` có nằm trong nhát đánh từ chỗ (x, z) không. */
function inStroke(s, cfg, a, x, z, ox, oz, r) {
  if (a.counter) return Math.hypot(ox - x, oz - z) <= cfg.counter.radius.value + r + EPS;
  if (a.art?.radius) return Math.hypot(ox - x, oz - z) <= a.art.radius.value + r + EPS;
  if (a.art?.length) return circleInStrip(a.from.x, a.from.z, a.dir, a.art.length.value, a.art.width.value, ox, oz, r); // tính từ chỗ xuất phát: lao qua ai cũng trúng
  const c = a.art ?? armOf(s, cfg);
  return circleInSector(x, z, a.dir, c.range.value, c.arc.value, ox, oz, r);
}

function startDash(s, cfg, input) {
  const p = s.player;
  const m = Math.hypot(input.moveX, input.moveZ);
  p.dirX = m > EPS ? input.moveX / m : Math.cos(p.facing);
  p.dirZ = m > EPS ? input.moveZ / m : Math.sin(p.facing);
  if (p.attack) {
    p.beatTimer = armOf(s, cfg).comboKeep.value;
    if (!p.attack.landed) s.events.push({ type: 'cancel' });
    p.attack = null;
  }
  dropPalm(s, cfg);
  p.mode = 'dash';
  p.dodged = false;
  p.t = 0;
  p.dashFrom = { x: p.x, z: p.z };
  p.dashCooldown = cfg.dash.cooldown.value * combatOf(s).dashCooldown;
  p.invuln = cfg.dash.invuln.value;
  p.dashAge = null;
  p.attackAge = null;
  p.skillAge = null;
  s.events.push({ type: 'dash', x: p.x, z: p.z });
}

/** `held`: buông chuột sau khi vận đủ sức. */
function startAttack(s, cfg, held = false) {
  const p = s.player;
  const beats = armOf(s, cfg).beats;
  const beat = p.beatTimer > EPS ? p.beat % beats.length : 0;
  const counter = !held && p.counter > EPS;
  const art = counter ? null : held ? artOf(s, cfg)?.hold : beat === beats.length - 1 ? artOf(s, cfg)?.third : null;
  p.attack = { beat: held ? beats.length - 1 : beat, dir: p.facing, counter, landed: false, art: art ?? null, held, from: { x: p.x, z: p.z } };
  p.beat = held ? 0 : (beat + 1) % beats.length;
  p.charged = false;
  p.mode = 'attack';
  p.t = 0;
  p.attackAge = null;
  const reach = (art?.dash ?? armOf(s, cfg).lunge).value;
  // Báo trước ai sắp trúng để hiệu ứng nổ đúng lúc đòn chạm.
  const soon = targets(s, cfg, p.attack, p.x + Math.cos(p.facing) * reach, p.z + Math.sin(p.facing) * reach);
  s.events.push({ type: 'swing', beat: p.attack.beat, dir: p.facing, counter, art: art ? combatOf(s).weapon.id : null, held, x: p.x, z: p.z, soon: soon.map((e) => e.id) });
}

function land(s, cfg) {
  const p = s.player;
  const a = p.attack;
  const b = strokeOf(s, cfg, a);
  a.landed = true;
  if (a.counter) {
    p.counter = 0;
    if (targets(s, cfg, a, p.x, p.z).length) {
      s.stats.counters++;
      if (s.lesson) s.lesson.done = true;
    }
    s.events.push({ type: 'counter', x: p.x, z: p.z });
  }
  const hit = targets(s, cfg, a, p.x, p.z);
  const { element, runes } = combatOf(s).weapon;
  const count = (r) => runes.filter((o) => o === r).length;
  const base = b.damage.value * (a.counter ? cfg.counter.multiplier.value : 1);
  const push = (a.counter ? cfg.counter.knockback.value : b.knockback.value) * (1 + cfg.status.runePush.value * count('tho'));
  for (const e of hit) {
    const out = dealt(s, cfg, e, base, { element });
    hurtEnemy(s, cfg, e, out.damage, push, { counter: a.counter, beat: a.beat, crit: out.crit, held: a.held, art: !!a.art });
    if (a.art && !e.boss && e.mode === 'stun') e.stun += a.art.stun.value;
    if (count('hoa') && !e.boss && e.mode !== 'dead') e.burn = cfg.status.burnTime.value * count('hoa');
  }
  if (a.counter && hit.length) s.chain = { element, left: cfg.status.chainTime.value }; // phản kích cũng mở liên chiêu
  const broke = smash(s, cfg, (x, z, r) => inStroke(s, cfg, a, p.x, p.z, x, z, r));
  if (broke && !hit.length) addHitstop(s, cfg.weight.killStop.value / 2);
  if (!hit.length) return;
  addHitstop(s, a.counter ? cfg.counter.hitstop.value : b.hitstop.value);
  gainForce(s, cfg, a.counter ? cfg.energy.counter.value : Math.min(cfg.energy.perSwing.value, hit.length * cfg.energy.perHit.value));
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
  } else if (p.skillAge !== null && (p.mode === 'free' || p.mode === 'charge' || p.attack?.landed)) {
    startSkill(s, cfg);
  } else if (p.attackAge !== null && p.mode === 'free') {
    startAttack(s, cfg);
  } else if (input.hold && p.mode === 'free' && artOf(s, cfg)) { // đòn thường xong mà chuột còn giữ thì vận sức
    p.mode = 'charge';
    p.t = 0;
    p.charged = false;
  }

  const m = Math.hypot(input.moveX, input.moveZ);
  const top = cfg.player.speed.value;
  const run = (factor) => {
    const k = m <= EPS ? 0 : (top * factor) / m;
    steer(s, cfg, p, input.moveX * k, input.moveZ * k, top, dt);
    coast(p, dt);
    p.moving = Math.hypot(p.vx, p.vz) > EPS;
  };
  // Đi trọn `distance` trong `time` giây, kể cả khi `time` không chia hết cho bước. `soft`: vọt tới rồi chậm dần.
  const glide = (distance, time, soft = true) => {
    const d = distance * (soft ? easeOut(p.t + dt, time) - easeOut(p.t, time) : Math.max(0, Math.min(dt, time - p.t)) / time);
    p.x += p.dirX * d;
    p.z += p.dirZ * d;
  };

  if (p.mode === 'free') run(1);
  else if (p.mode === 'charge') {
    run(cfg.hold.move.value);
    const before = p.t;
    p.t += dt;
    if (before < cfg.hold.grace.value && p.t >= cfg.hold.grace.value) s.events.push({ type: 'charge', x: p.x, z: p.z });
    if (!p.charged && p.t >= cfg.hold.time.value - EPS) { p.charged = true; s.events.push({ type: 'charged', x: p.x, z: p.z }); }
    if (!input.hold) { if (p.charged) startAttack(s, cfg, true); else p.mode = 'free'; }
  }
  else if (p.mode === 'dash') {
    glide(cfg.dash.distance.value, cfg.dash.time.value, false);
    p.t += dt;
    halt(p);
    if (p.t >= cfg.dash.time.value - EPS) {
      p.mode = 'free';
      if (m > EPS) { p.vx = p.dirX * top; p.vz = p.dirZ * top; } // còn giữ phím thì chạy tiếp ngay
    }
  } else if (p.mode === 'hurt') {
    const time = cfg.player.hurtStun.value;
    halt(p);
    if (time > EPS) glide(cfg.player.hurtPush.value, time);
    p.t += dt;
    if (p.t >= time - EPS) p.mode = 'free';
  } else if (p.mode === 'attack') {
    p.dirX = Math.cos(p.attack.dir);
    p.dirZ = Math.sin(p.attack.dir);
    if (p.attack.held) glide(p.attack.art.dash.value, cfg.hold.contact.value);
    else glide((p.attack.art?.dash ?? armOf(s, cfg).lunge).value, armOf(s, cfg).lungeTime.value);
    if (p.t < EPS) halt(p);
    run(armOf(s, cfg).moveFactor.value);
    p.t += dt;
  } else if (p.mode === 'palm') { run(0); stepSkill(s, cfg, dt); }
  clampToArena(p, cfg.player.radius.value, cfg);

  if (p.mode === 'attack') {
    const b = strokeOf(s, cfg, p.attack);
    if (!p.attack.landed && p.t >= b.contact.value - EPS) land(s, cfg);
    if (p.t >= b.duration.value - EPS) {
      p.mode = 'free';
      p.attack = null;
      p.beatTimer = armOf(s, cfg).comboKeep.value;
    }
  }
}
