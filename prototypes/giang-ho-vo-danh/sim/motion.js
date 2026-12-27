// PROTOTYPE - NOT FOR PRODUCTION
// Chạy có đà: tăng tốc, hãm, và quay đầu thì hãm trước rồi mới bật đi. Dùng chung cho mọi nhân vật.
import { EPS } from './geometry.js';

/** Đổi vận tốc `o.vx, o.vz` về phía (tx, tz). `top` là tốc độ chạy tối đa của người đó. */
export function steer(s, cfg, o, tx, tz, top, dt) {
  const c = cfg.motion;
  const speed = Math.hypot(o.vx, o.vz);
  const back = o.vx * tx + o.vz * tz < -c.sharp.value * speed * Math.hypot(tx, tz);
  if (back && speed > EPS) {
    if (!o.braking && speed > top * 0.6) s.events.push({ type: 'turn', x: o.x, z: o.z, dir: Math.atan2(o.vz, o.vx) });
    o.braking = true;
    tx = tz = 0;
  } else o.braking = false;
  const time = back ? c.brake.value : Math.hypot(tx, tz) > EPS ? c.accel.value : c.stop.value;
  const dx = tx - o.vx;
  const dz = tz - o.vz;
  const d = Math.hypot(dx, dz);
  const k = d < EPS ? 0 : Math.min(1, ((top / time) * dt) / d);
  o.vx += dx * k;
  o.vz += dz * k;
}

export function halt(o) { o.vx = o.vz = 0; o.braking = false; }

export function coast(o, dt) { o.x += o.vx * dt; o.z += o.vz * dt; }

/** Đi về phía (x, z), tới gần thì chậm lại. */
export function walk(s, cfg, o, x, z, top, dt) {
  const dx = x - o.x;
  const dz = z - o.z;
  const d = Math.hypot(dx, dz);
  const v = d < EPS ? 0 : Math.min(top, d * cfg.motion.arrive.value) / d;
  steer(s, cfg, o, dx * v, dz * v, top, dt);
  coast(o, dt);
}

/** Phần quãng đường đã đi được ở thời điểm t của một cú lao dài T: vọt nhanh rồi chậm dần. */
export const easeOut = (t, T) => { const k = 1 - Math.min(1, Math.max(0, t / T)); return 1 - k * k; };
