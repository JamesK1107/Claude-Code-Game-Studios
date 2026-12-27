// PROTOTYPE - NOT FOR PRODUCTION
// Năm chiêu của hồi 1 (brief.md, mục Skills): lấy đà → ra chiêu (một hoặc nhiều nhịp) → thu chiêu.
import { EPS, circleInSector, circleInStrip } from './geometry.js';
import { addHitstop, dealt, heal, hurtEnemy, paySkill } from './combat.js';
import { maxHp, skillsOf, radiusOf } from './kinds.js';
import { smash } from './smash.js';

export const skillCfg = (cfg, id) => (id === 'khang-long' ? cfg.palm : cfg.skills[id]);

export function startSkill(s, cfg) {
  const p = s.player;
  const skill = skillsOf(s, cfg)[p.skillSlot];
  p.skillAge = null;
  if (!skill) return;
  if (!paySkill(s, cfg, skill.cost)) { s.events.push({ type: 'empty' }); return; }
  p.attack = null;
  p.attackAge = null;
  p.mode = 'palm';
  p.t = 0;
  p.palm = { id: skill.id, skill, cost: skill.cost, dir: p.facing, out: false, hinted: false, beat: 0, chain: null };
  s.events.push({ type: 'palmStart', id: skill.id, x: p.x, z: p.z });
}

/** Địch nằm trong vùng của chiêu đang ra. */
function reached(s, cfg) {
  return s.enemies.filter((e) => e.mode !== 'dead' && within(s, cfg, e.x, e.z, radiusOf(cfg, e)));
}
/** Điểm (x, z) bán kính `r` có nằm trong vùng của chiêu đang ra không. */
function within(s, cfg, x, z, r) {
  const p = s.player;
  const { id, dir, skill } = p.palm;
  const c = skillCfg(cfg, id);
  const wide = skill.wide ?? 1;
  return c.arc
    ? circleInSector(p.x, p.z, dir, c.range.value * wide, c.arc.value, x, z, r)
    : circleInStrip(p.x, p.z, dir, c.length.value * wide, c.width.value * wide, x, z, r);
}

function strike(s, cfg) {
  const p = s.player;
  const { id, dir, skill, beat, chain } = p.palm;
  const c = skillCfg(cfg, id);
  const strong = skill.effect; // tầng 3: thêm hiệu ứng của hệ
  const hit = reached(s, cfg);
  s.events.push({ type: 'palm', id, element: skill.element, beat, x: p.x, z: p.z, dir, wide: skill.wide ?? 1, count: hit.length });
  smash(s, cfg, (x, z, r) => within(s, cfg, x, z, r), dir);
  for (const e of hit) {
    const out = dealt(s, cfg, e, c.damage.value * (strong && c.pierce ? c.pierce.value : 1), { element: skill.element, chain, weaponMatch: skill.weaponMatch });
    const info = { palm: true, skill: id, element: skill.element, crit: out.crit };
    let push = c.knockback.value;
    let fling = null;
    if (id === 'khang-long') { fling = { dir, time: c.knockTime.value }; if (strong) push *= c.farther.value; }
    if (id === 'cam-long') { // kéo về ngay trước mặt
      push = Math.max(0, Math.hypot(e.x - p.x, e.z - p.z) - c.keep.value);
      fling = { dir: Math.atan2(p.z - e.z, p.x - e.x), time: c.knockTime.value, soft: true };
    }
    hurtEnemy(s, cfg, e, out.damage, push, info, fling);
    if (e.boss || e.mode === 'dead') continue;
    if (id === 'ly-suong') { e.slow = c.slowTime.value; if (strong) e.frozen = c.freezeTime.value; }
    if (id === 'ngu-ho' && strong) e.burn = cfg.status.burnTime.value;
  }
  if (!hit.length) return;
  if (id === 'thai-to' && strong) heal(s, cfg, maxHp(s, cfg) * c.heal.value);
  addHitstop(s, c.hitstop.value);
  s.events.push({ type: 'skillHit', id, n: hit.length });
}

export function stepSkill(s, cfg, dt) {
  const p = s.player;
  const c = skillCfg(cfg, p.palm.id);
  const beats = c.beats?.value ?? 1;
  const gap = c.gap?.value ?? 0;
  p.t += dt;
  if (!p.palm.out) {
    p.palm.dir = p.facing; // còn lấy đà thì còn chỉnh được hướng
    if (!p.palm.hinted && p.t >= c.windup.value - c.hintLead.value - EPS) {
      p.palm.hinted = true;
      s.events.push({ type: 'palmSoon', id: p.palm.id, soon: reached(s, cfg).map((e) => e.id) });
    }
    if (p.t < c.windup.value - EPS) return;
    p.palm.out = true;
    p.palm.chain = s.chain?.element ?? null; // tương sinh tính với chiêu ngay trước đó
    s.chain = { element: p.palm.skill.element, left: cfg.status.chainTime.value };
  }
  while (p.palm.beat < beats && p.t >= c.windup.value + p.palm.beat * gap - EPS) { strike(s, cfg); p.palm.beat++; }
  if (p.t >= c.windup.value + (beats - 1) * gap + c.recover.value - EPS) { p.mode = 'free'; p.palm = null; }
}
