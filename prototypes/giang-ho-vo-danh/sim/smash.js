// PROTOTYPE - NOT FOR PRODUCTION
// Đồ vỡ được trong sân (chum rượu, bàn ghế) và người bị đánh văng xô ngã người khác. Chỉ là luật, view/ vẽ mảnh vỡ.
import { EPS } from './geometry.js';

/** Đập vỡ mọi món mà `covers(x, z, r)` trả về đúng; `dir` là hướng mảnh văng. Trả về số món vỡ. */
export function smash(s, cfg, covers, dir) {
  const hit = (s.breaks ?? []).filter((b) => covers(b.x, b.z, cfg.smash.radius.value));
  if (!hit.length) return 0;
  s.breaks = s.breaks.filter((b) => !hit.includes(b));
  for (const b of hit) s.events.push({ type: 'smash', id: b.id, x: b.x, z: b.z, dir: dir ?? Math.atan2(b.z - s.player.z, b.x - s.player.x) });
  return hit.length;
}

/**
 * `e` đang bay nhanh: đụng ai thì người đó trúng đòn và văng theo, đụng đồ thì vỡ.
 * `hurt(other, damage, push, fling)` do combat.js đưa vào để hai file không gọi vòng nhau.
 */
export function bowl(s, cfg, e, hurt) {
  const c = cfg.smash;
  const speed = Math.hypot(e.knockX, e.knockZ);
  if (speed < c.speed.value) return;
  const dir = Math.atan2(e.knockZ, e.knockX);
  smash(s, cfg, (x, z, r) => Math.hypot(x - e.x, z - e.z) < c.reach.value + r, dir);
  for (const o of s.enemies) {
    if (o === e || o.boss || o.trainee || o.mode === 'dead' || (e.bowled ?? 0) >= c.max.value) continue;
    const [dx, dz] = [o.x - e.x, o.z - e.z];
    if (Math.hypot(dx, dz) > c.reach.value + EPS || dx * e.knockX + dz * e.knockZ < 0) continue; // chỉ người ở phía trước đường bay
    if (o.bowledBy === e.flight) continue;
    e.bowled = (e.bowled ?? 0) + 1;
    o.bowledBy = e.flight;
    hurt(o, c.damage.value, c.push.value, { dir: Math.hypot(dx, dz) < EPS ? dir : Math.atan2(dz, dx), time: c.time.value, soft: true });
  }
}
