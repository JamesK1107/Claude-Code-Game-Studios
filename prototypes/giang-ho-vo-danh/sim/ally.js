// PROTOTYPE - NOT FOR PRODUCTION
// Kiều Phong kề vai: không ai đánh trúng, tìm địch gần nhất rồi vỗ một chưởng, xong lại chờ một nhịp.
import { radiusOf } from './kinds.js';
import { EPS, circleInStrip, clampToArena } from './geometry.js';
import { hurtEnemy } from './combat.js';
import { coast, halt, steer, walk as go } from './motion.js';

export function addAlly(s, x, z) {
  s.ally = { x, z, px: x, pz: z, vx: 0, vz: 0, dir: 0, mode: 'move', t: 0, wait: 0 };
}

export function stepAlly(s, cfg, dt) {
  const a = s.ally;
  if (!a) return;
  const c = cfg.ally;
  a.t += dt;
  a.wait -= dt;
  const walk = (x, z, stop) => {
    const d = Math.hypot(x - a.x, z - a.z);
    if (d <= stop) { steer(s, cfg, a, 0, 0, c.speed.value, dt); coast(a, dt); return; }
    a.dir = Math.atan2(z - a.z, x - a.x);
    go(s, cfg, a, x, z, c.speed.value, dt);
  };
  if (a.mode !== 'move') halt(a);
  if (a.mode === 'windup') {
    if (a.t < c.windup.value - EPS) return;
    a.mode = 'strike';
    a.t = 0;
    s.events.push({ type: 'allyPalm', x: a.x, z: a.z, dir: a.dir });
    for (const e of s.enemies) {
      if (e.mode === 'dead' || e.boss || !circleInStrip(a.x, a.z, a.dir, c.length.value, c.width.value, e.x, e.z, radiusOf(cfg, e))) continue;
      hurtEnemy(s, cfg, e, c.damage.value, c.knockback.value, { ally: true }, { dir: a.dir, time: cfg.palm.knockTime.value, soft: true });
    }
  } else if (a.mode === 'strike') {
    if (a.t >= c.recover.value) { a.mode = 'move'; a.wait = c.wait.value; }
  } else {
    let foe = null;
    let best = Infinity;
    for (const e of s.enemies) {
      const d = Math.hypot(e.x - a.x, e.z - a.z);
      if (e.mode !== 'dead' && !e.idle && d < best) { best = d; foe = e; }
    }
    if (!foe) walk(s.player.x - 1.6, s.player.z - 0.6, 1);
    else if (a.wait > 0) walk(foe.x, foe.z, c.keep.value);
    else {
      walk(foe.x, foe.z, c.reach.value);
      if (best <= c.reach.value + 0.3) { a.mode = 'windup'; a.t = 0; a.dir = Math.atan2(foe.z - a.z, foe.x - a.x); }
    }
    clampToArena(a, cfg.player.radius.value, cfg);
  }
}
