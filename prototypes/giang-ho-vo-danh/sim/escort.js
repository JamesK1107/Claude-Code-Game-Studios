// PROTOTYPE - NOT FOR PRODUCTION
// Người được hộ tống: chạy theo người chơi, có địch gần thì ngồi thụp ôm đầu. Trúng đủ đòn thì ngã, rơi một bó thuốc, lát sau tự đứng dậy.
import { clampToArena } from './geometry.js';
import { coast, halt, steer, walk } from './motion.js';

/** Thêm người đi theo ở (x, z). */
export function addGuide(s, cfg, id, x, z) {
  s.guide = { id, x, z, px: x, pz: z, vx: 0, vz: 0, dir: Math.PI, mode: 'move', t: 0, blows: cfg.escort.blows.value, guard: 0, herbs: cfg.escort.herbs.value, basket: false };
  return s.guide;
}

/** Cung thủ này có đang nhắm vào người đi theo không. */
export const aimsAtGuide = (s, cfg, e) => !!s.guide && s.guide.mode !== 'down' && e.id % cfg.escort.aimed.value === 0;

/** Một đòn hay một mũi tên trúng người đi theo. Trả về true nếu có tác dụng. */
export function strikeGuide(s, cfg) {
  const g = s.guide;
  if (!g || g.mode === 'down' || g.guard > 0) return false;
  g.guard = cfg.escort.guard.value;
  g.blows--;
  s.events.push({ type: 'guideHit', x: g.x, z: g.z, left: g.blows });
  if (g.blows > 0) return true;
  g.mode = 'down';
  g.t = 0;
  g.herbs = Math.max(0, g.herbs - 1);
  s.events.push({ type: 'guideDown', x: g.x, z: g.z, herbs: g.herbs });
  return true;
}

export function stepEscort(s, cfg, dt) {
  const g = s.guide;
  if (!g) return;
  const c = cfg.escort;
  g.t += dt;
  g.guard = Math.max(0, g.guard - dt);
  if (g.mode === 'down') {
    halt(g);
    if (g.t < c.rest.value) return;
    Object.assign(g, { mode: 'hide', t: 0, blows: c.blows.value, guard: c.guard.value });
  }
  const scared = s.enemies.some((e) => e.mode !== 'dead' && !e.idle && Math.hypot(e.x - g.x, e.z - g.z) < c.fear.value);
  const mode = scared ? 'hide' : 'move';
  if (mode !== g.mode) { g.mode = mode; g.t = 0; }
  if (scared) { halt(g); return; }
  const p = s.player;
  const away = Math.hypot(p.x - g.x, p.z - g.z);
  g.dir = Math.atan2(p.z - g.z, p.x - g.x);
  if (away > c.follow.value) walk(s, cfg, g, p.x, p.z, c.speed.value, dt);
  else { steer(s, cfg, g, 0, 0, c.speed.value, dt); coast(g, dt); }
  clampToArena(g, cfg.player.radius.value, cfg);
}
