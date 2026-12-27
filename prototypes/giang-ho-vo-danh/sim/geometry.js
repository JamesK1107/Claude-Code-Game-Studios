// PROTOTYPE - NOT FOR PRODUCTION
// Hình học trên mặt sân. Góc = atan2(z, x).
export const EPS = 1e-9;
export const RAD = Math.PI / 180;

/** Độ lệch nhỏ nhất giữa hai góc, từ 0 tới PI. */
export function angleGap(a, b) {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}

/** Hình tròn (x, z, r) có chạm hình quạt đỉnh (ox, oz) không. `arc` là cả góc quạt, tính bằng độ. */
export function circleInSector(ox, oz, dir, range, arc, x, z, r) {
  const dx = x - ox;
  const dz = z - oz;
  const d = Math.hypot(dx, dz);
  if (d > range + r + EPS) return false;
  if (d <= r) return true;
  return angleGap(Math.atan2(dz, dx), dir) <= (arc * RAD) / 2 + Math.asin(r / d) + EPS;
}

/** Hình tròn (x, z, r) có chạm dải chữ nhật dài `length`, rộng `width` chạy từ (ox, oz) theo hướng dir không. */
export function circleInStrip(ox, oz, dir, length, width, x, z, r) {
  const dx = x - ox;
  const dz = z - oz;
  const along = dx * Math.cos(dir) + dz * Math.sin(dir);
  const across = Math.abs(dz * Math.cos(dir) - dx * Math.sin(dir));
  return along >= -r && along <= length + r + EPS && across <= width / 2 + r + EPS;
}

/** Khoảng cách từ điểm (x, z) tới đoạn thẳng a-b. */
export function pointToSegment(x, z, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const len2 = dx * dx + dz * dz;
  const t = len2 < EPS ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len2));
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
}

/** Vật chắn hình tròn trong sân (`cfg.blocks`, world đặt theo map): đẩy ra ngoài, hơi lệch sang bên để đi thẳng vào vẫn trượt vòng qua được. */
function pushOut(o, r, blocks) {
  for (const b of blocks) {
    const dx = o.x - b.x;
    const dz = o.z - b.z;
    const d = Math.hypot(dx, dz);
    const need = b.r + r;
    if (d >= need - EPS) continue;
    const a = (d < EPS ? 0 : Math.atan2(dz, dx)) + Math.min(0.2, ((need - d) / need) * 0.6);
    o.x = b.x + Math.cos(a) * need;
    o.z = b.z + Math.sin(a) * need;
  }
}

/** Giữ một vật trong tường bao và ngoài các vật chắn. */
export function clampToArena(o, r, cfg) {
  if (cfg.blocks?.length) pushOut(o, r, cfg.blocks);
  const w = cfg.arena.width.value / 2 - r;
  const d = cfg.arena.depth.value / 2 - r;
  o.x = Math.max(-w, Math.min(w, o.x));
  o.z = Math.max(-d, Math.min(d, o.z));
}
