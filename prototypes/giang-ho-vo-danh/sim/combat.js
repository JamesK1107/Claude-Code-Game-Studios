// PROTOTYPE - NOT FOR PRODUCTION
import { EPS } from './geometry.js';

const PATH_SAMPLES = 12; // số điểm dò trên đường lướt

/** Khựng hình: lấy cái dài nhất, không cộng dồn. */
export function addHitstop(s, seconds) {
  s.hitstop = Math.max(s.hitstop, seconds);
}

function countCombo(s, cfg) {
  s.combo++;
  s.comboTimer = cfg.combo.keep.value;
  s.stats.maxCombo = Math.max(s.stats.maxCombo, s.combo);
}

/** Nạp Thế; đủ thì đổi thành chấm khí, đầy chấm thì thôi. */
export function gainForce(s, cfg, amount) {
  const p = s.player;
  if (!p.skill) return;
  p.force += amount;
  while (p.force >= cfg.energy.perDot.value && p.dots < cfg.energy.maxDots.value) {
    p.force -= cfg.energy.perDot.value;
    p.dots++;
    s.events.push({ type: 'dot' });
  }
  if (p.dots >= cfg.energy.maxDots.value) p.force = 0;
}

/** Bỏ dở lúc lấy đà thì trả lại chấm khí; chưởng đã ra thì không. */
export function dropPalm(s, cfg) {
  const p = s.player;
  if (p.palm && !p.palm.out) {
    p.dots = Math.min(cfg.energy.maxDots.value, p.dots + cfg.palm.cost.value);
    s.events.push({ type: 'cancel' });
  }
  p.palm = null;
}

/**
 * Gây sát thương cho một lính: trừ máu, cắt đòn, đẩy lùi, khựng lại.
 * `fling` = {dir, time}: hất theo một hướng cố định và đập tường thì đau thêm (Giáng Long).
 */
export function hurtEnemy(s, cfg, e, damage, knockback, info, fling = null) {
  const p = s.player;
  if (e.boss) { // trùm không bị đẩy lùi, không khựng
    e.hp = Math.max(0, e.hp - damage);
    countCombo(s, cfg);
    s.events.push({ type: 'hit', id: e.id, x: e.x, z: e.z, damage, killed: e.hp <= 0, boss: true, ...info });
    if (e.hp <= 0) {
      e.mode = 'dead';
      e.t = 0;
      s.rings = [];
      s.circles = [];
      s.phase = 'finish';
      s.phaseTimer = cfg.boss.slowTime.value * cfg.boss.slowRate.value;
      s.events.push({ type: 'bossDead', x: e.x, z: e.z });
    }
    return;
  }
  let dx = e.x - p.x;
  let dz = e.z - p.z;
  const d = Math.hypot(dx, dz);
  if (d < EPS) { dx = Math.cos(p.facing); dz = Math.sin(p.facing); } else { dx /= d; dz /= d; }
  if (fling) { dx = Math.cos(fling.dir); dz = Math.sin(fling.dir); }
  e.hp -= damage;
  e.turn = false;
  e.mode = e.hp <= 0 ? 'dead' : 'stun';
  e.t = 0;
  e.knockT = fling?.time ?? cfg.enemies.knockTime.value;
  e.slam = !!fling;
  e.stun = cfg.enemies.hitStun.value + (fling?.time ?? 0);
  e.knockX = (dx * knockback) / e.knockT;
  e.knockZ = (dz * knockback) / e.knockT;
  countCombo(s, cfg);
  s.events.push({ type: 'hit', id: e.id, x: e.x, z: e.z, damage, killed: e.hp <= 0, ...info });
}

/**
 * Một đòn của lính rơi xuống. `covers(x, z)` cho biết điểm đó có nằm trong đòn không.
 * Đang bất tử nhờ lướt mà đòn phủ lên đường lướt thì tính là né xuyên đòn và bật phản kích.
 * Trả về 'hit', 'dodge' hoặc 'miss'.
 */
export function strikePlayer(s, cfg, covers, damage, fromX, fromZ) {
  const p = s.player;
  if (p.mode === 'dead') return 'miss';
  if (p.invuln > EPS) {
    let dodged = covers(p.x, p.z);
    for (let i = 0; i <= PATH_SAMPLES && !dodged && p.dashFrom; i++) {
      const k = i / PATH_SAMPLES;
      dodged = covers(p.dashFrom.x + (p.x - p.dashFrom.x) * k, p.dashFrom.z + (p.z - p.dashFrom.z) * k);
    }
    if (!dodged) return 'miss';
    p.counter = cfg.counter.window.value;
    s.events.push({ type: 'dodge', x: p.x, z: p.z });
    return 'dodge';
  }
  if (!covers(p.x, p.z)) return 'miss';
  p.hp = Math.max(0, p.hp - damage);
  s.events.push({ type: 'playerHit', x: p.x, z: p.z, damage });
  p.attack = null;
  dropPalm(s, cfg);
  p.t = 0;
  if (p.hp <= 0) {
    p.mode = 'dead';
    s.phase = 'lose';
    s.events.push({ type: 'lose' });
    return 'hit';
  }
  const d = Math.hypot(p.x - fromX, p.z - fromZ) || 1;
  p.dirX = (p.x - fromX) / d;
  p.dirZ = (p.z - fromZ) / d;
  p.mode = 'hurt';
  return 'hit';
}
