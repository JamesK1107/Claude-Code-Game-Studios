// PROTOTYPE - NOT FOR PRODUCTION
import { EPS } from './geometry.js';
import { KINDS, combatOf, maxHp } from './kinds.js';

const FLIGHT = { n: 0 }; // đánh số mỗi lần văng, để một người không bị cùng một cú văng xô hai lần
const PATH_SAMPLES = 12; // số điểm dò trên đường lướt

/** Khựng hình: lấy cái dài nhất, không cộng dồn. */
export function addHitstop(s, seconds) {
  s.hitstop = Math.max(s.hitstop, seconds);
}

/** Bậc Khí thế theo số liên trảm đang giữ. */
export const heatOf = (s, cfg) => Math.min(cfg.heat.max.value, Math.floor(s.combo / cfg.heat.every.value));

function countCombo(s, cfg) {
  const was = heatOf(s, cfg);
  s.combo++;
  if (heatOf(s, cfg) > was) s.events.push({ type: 'heat', tier: heatOf(s, cfg), x: s.player.x, z: s.player.z });
  s.comboTimer = cfg.combo.keep.value;
  s.stats.maxCombo = Math.max(s.stats.maxCombo, s.combo);
}

/** Nạp Thế; đủ thì đổi thành chấm khí, đầy chấm thì thôi. */
export function gainForce(s, cfg, amount) {
  const p = s.player;
  if (!p.skill) return;
  p.force += amount * combatOf(s).energyGain;
  while (p.force >= cfg.energy.perDot.value && p.dots < cfg.energy.maxDots.value) {
    p.force -= cfg.energy.perDot.value;
    p.dots++;
    s.events.push({ type: 'dot' });
  }
  if (p.dots >= cfg.energy.maxDots.value) p.force = 0;
}

/** Trả `cost` chấm khí, có thể là nửa chấm (lấy cả vào Thế). Không đủ thì trả về false. */
export function paySkill(s, cfg, cost) {
  const p = s.player;
  const per = cfg.energy.perDot.value;
  const left = p.dots * per + p.force - cost * per;
  if (left < -EPS) return false;
  p.dots = Math.floor((left + EPS) / per);
  p.force = Math.max(0, left - p.dots * per);
  return true;
}

export function heal(s, cfg, amount) {
  const p = s.player;
  const before = p.hp;
  p.hp = Math.min(maxHp(s, cfg), p.hp + amount);
  if (p.hp - before >= 1) s.events.push({ type: 'heal', x: p.x, z: p.z, amount: p.hp - before });
}

/** Sát thương cuối: hệ số nhân vật, ngũ hành, chí mạng. */
export function dealt(s, cfg, e, base, { element = null, chain = null, weaponMatch = false } = {}) {
  const c = combatOf(s);
  let damage = base * c.damage * (1 + heatOf(s, cfg) * cfg.heat.damage.value) * (s.rules?.hit({ element, targetElement: e.element, chain, weaponMatch }) ?? 1);
  const crit = c.crit > 0 && s.rng() < c.crit;
  if (crit) damage *= cfg.status.crit.value;
  return { damage: s.combat ? Math.max(1, Math.round(damage)) : damage, crit };
}

/** Gọi đúng một lần khi một địch gục. */
export function fell(s, cfg, e) {
  const { regenOnKill } = combatOf(s);
  if (regenOnKill > 0 && s.player.mode !== 'dead') heal(s, cfg, maxHp(s, cfg) * regenOnKill);
  s.events.push({ type: 'kill', kind: KINDS[e.kind], level: e.level ?? 1, x: e.x, z: e.z });
  if (!e.boss && s.enemies.every((o) => o.mode === 'dead')) { s.slowmo = cfg.weight.lastSlow.value; s.events.push({ type: 'lastKill', x: e.x, z: e.z }); }
}

/** Bỏ dở lúc lấy đà thì trả lại chấm khí; chưởng đã ra thì không. */
export function dropPalm(s, cfg) {
  const p = s.player;
  if (p.palm && !p.palm.out) {
    const per = cfg.energy.perDot.value;
    const total = Math.min(cfg.energy.maxDots.value * per, (p.dots + p.palm.cost) * per + p.force);
    p.dots = Math.floor((total + EPS) / per);
    p.force = Math.max(0, total - p.dots * per);
    s.events.push({ type: 'cancel' });
  }
  p.palm = null;
}

/**
 * Địch có gồng qua nhát này không (chỉ mất máu, không bị cắt đòn hay đẩy lùi).
 * Đầu lĩnh gồng tới khi hết thế thủ; lính thường chỉ gồng khi đã bị cắt đòn liền quá nhiều lần.
 * Phản kích và chiêu chưởng luôn xuyên qua.
 */
function endures(s, cfg, e, info) {
  const heavy = info.counter || info.palm || info.held;
  if (e.chief) {
    if (e.mode === 'stun') return !heavy; // đang choáng thì ăn đòn, không choáng thêm vì đòn thường
    if (!heavy && --e.poise > 0) return true;
    e.poise = e.maxPoise;
    s.events.push({ type: 'break', id: e.id, x: e.x, z: e.z });
    return false;
  }
  if (heavy || info.ally) return false;
  if (e.firm) return true;
  e.chain = s.time - e.chainAt <= cfg.enemies.chainGap.value ? e.chain + 1 : 1;
  e.chainAt = s.time;
  e.firm = e.chain >= cfg.enemies.chainMax.value; // nhát này vẫn cắt được, từ nhát sau thì không
  return false;
}

/**
 * Gây sát thương cho một lính: trừ máu, cắt đòn, đẩy lùi, khựng lại.
 * `fling` = {dir, time}: hất theo một hướng cố định và đập tường thì đau thêm (Giáng Long); có `soft` thì tường không gây đau.
 */
export function hurtEnemy(s, cfg, e, damage, knockback, info, fling = null) {
  const p = s.player;
  if (e.boss) { // trùm không bị đẩy lùi, không khựng
    const floor = s.spar ? e.maxHp * cfg.kieu.stopAt.value : 0; // tỷ thí thì dừng, không ai chết
    e.hp = Math.max(floor, e.hp - damage);
    countCombo(s, cfg);
    s.events.push({ type: 'hit', id: e.id, x: e.x, z: e.z, damage, killed: e.hp <= 0, boss: true, ...info });
    if (!e.raged && e.hp > 0 && e.hp < e.maxHp * cfg[s.spar ? 'kieu' : 'boss'].lowAt.value) { // khựng một nhịp cho thấy trận đổi thế
      e.raged = true;
      addHitstop(s, cfg.boss.rageStop.value);
      s.events.push({ type: 'rage', x: e.x, z: e.z });
    }
    if (s.spar && e.hp <= floor) endSpar(s, true);
    if (e.hp <= 0) {
      e.mode = 'dead';
      e.t = 0;
      s.blades = [];
      s.circles = [];
      s.phase = 'finish';
      s.phaseTimer = cfg.boss.slowTime.value * cfg.boss.slowRate.value;
      s.events.push({ type: 'bossDead', x: e.x, z: e.z });
      fell(s, cfg, e);
    }
    return;
  }
  if (e.trainee && !info.counter) { // lính tập không gục và không bị cắt đòn, để người chơi còn né được
    e.hp = Math.max(1, e.hp - damage);
    countCombo(s, cfg);
    s.events.push({ type: 'hit', id: e.id, x: e.x, z: e.z, damage, killed: false, ...info });
    return;
  }
  e.idle = false;
  let dx = e.x - p.x;
  let dz = e.z - p.z;
  const d = Math.hypot(dx, dz);
  if (d < EPS) { dx = Math.cos(p.facing); dz = Math.sin(p.facing); } else { dx /= d; dz /= d; }
  if (fling) { dx = Math.cos(fling.dir); dz = Math.sin(fling.dir); }
  e.hp -= damage;
  if (e.hp <= 0 && !info.ally) { knockback += cfg.weight.killPush.value; addHitstop(s, cfg.weight.killStop.value); }
  const wasStun = e.mode === 'stun';
  if (e.hp > 0 && endures(s, cfg, e, info)) {
    if (!info.ally) countCombo(s, cfg);
    s.events.push({ type: 'hit', id: e.id, x: e.x, z: e.z, damage, killed: false, ...info });
    if (!wasStun && s.time - e.armorAt >= cfg.chief.armorEvery.value - EPS) {
      e.armorAt = s.time;
      s.events.push({ type: 'armor', id: e.id, x: e.x, z: e.z });
    }
    return;
  }
  e.turn = false;
  e.mode = e.hp <= 0 ? 'dead' : 'stun';
  if (!(e.chief && wasStun) || e.hp <= 0) e.t = 0; // đầu lĩnh đang choáng thì không choáng lại từ đầu
  e.knockT = fling?.time ?? cfg.enemies.knockTime.value;
  e.slam = !!fling && !fling.soft;
  e.stun = (e.chief ? cfg.chief.breakStun : cfg.enemies.hitStun).value + (fling?.time ?? 0);
  e.knockX = (dx * knockback) / e.knockT;
  e.knockZ = (dz * knockback) / e.knockT;
  e.flight = ++FLIGHT.n;
  e.bowled = 0;
  if (!info.ally) countCombo(s, cfg);
  s.events.push({ type: 'hit', id: e.id, x: e.x, z: e.z, damage, killed: e.hp <= 0, ...info });
  if (e.hp <= 0) fell(s, cfg, e);
}

/** Hết trận tỷ thí. */
function endSpar(s, won) {
  s.phase = 'pause';
  s.circles = [];
  s.events.push({ type: won ? 'sparWin' : 'sparLose' });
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
    if (!p.dodged) { // một cú lướt xuyên nhiều đòn chỉ khựng một lần
      p.dodged = true;
      addHitstop(s, cfg.counter.dodgeHitstop.value);
      s.events.push({ type: 'dodge', x: p.x, z: p.z });
    }
    return 'dodge';
  }
  if (!covers(p.x, p.z)) return 'miss';
  damage *= combatOf(s).defense;
  if (s.combat) damage = Math.round(damage);
  const floor = s.spar ? maxHp(s, cfg) * cfg.kieu.stopAt.value : 0;
  p.hp = Math.max(floor, p.hp - damage);
  s.events.push({ type: 'playerHit', x: p.x, z: p.z, damage, dir: Math.atan2(p.z - fromZ, p.x - fromX) });
  if (p.mode === 'charge' && p.hp > floor) return 'hit'; // đang vận sức thì gồng chịu đòn, không bị ngắt
  p.attack = null;
  dropPalm(s, cfg);
  p.t = 0;
  if (s.spar && p.hp <= floor) { p.mode = 'free'; endSpar(s, false); return 'hit'; }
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
