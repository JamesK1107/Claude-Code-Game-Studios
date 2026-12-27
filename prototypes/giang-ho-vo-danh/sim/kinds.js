// PROTOTYPE - NOT FOR PRODUCTION
// Loại địch trong luật chơi (khóa trong config.js) → id dùng cho hình và phần nhập vai.
export const KINDS = {
  dao: 'cuop-dao', cung: 'cuop-cung', gay: 'de-tu-cai-bang', kiem: 'hao-khach', tang: 'vo-tang', kieu: 'kieu-phong', boss: 'cuu-ma-tri',
};

/** Hệ số khi chưa gắn phần nhập vai: mọi thứ như số trong config. Gắn rồi thì lấy rpg.combat(). */
const NEUTRAL = { damage: 1, defense: 1, crit: 0, energyGain: 1, dashCooldown: 1, regenOnKill: 0, weapon: { type: 'dao', element: null, runes: [] } };
export const combatOf = (s) => s.combat ?? NEUTRAL;
export const maxHp = (s, cfg) => s.combat?.hpMax ?? cfg.player.hp.value;
/** Bộ số đánh thường theo vũ khí đang cầm. */
export const armOf = (s, cfg) => (combatOf(s).weapon.type === 'quyen' ? cfg.fist : cfg.attack);
/** Tuyệt kỹ của món đang cầm: { third, hold }; chưa gắn phần nhập vai thì null. */
export const artOf = (s, cfg) => cfg.arts?.[combatOf(s).weapon.id] ?? null;
/** Số của nhát đang đánh: nhịp thường, đòn thứ ba riêng của vũ khí, hoặc đòn giữ chuột. */
export function strokeOf(s, cfg, a) {
  const beats = armOf(s, cfg).beats;
  if (!a.art) return beats[a.beat];
  const last = beats[beats.length - 1];
  const base = a.held ? cfg.hold : last;
  return { damage: { value: last.damage.value * a.art.damage.value }, knockback: a.art.push, contact: base.contact, duration: base.duration, hitstop: base.hitstop };
}
/** Cỡ người của một địch; đầu lĩnh to hơn lính cùng loại. */
export const radiusOf = (cfg, e) => cfg[e.kind].radius.value * (e.chief ? cfg.chief.radius.value : 1);
/** Bốn ô chiêu. */
export const skillsOf = (s, cfg) => s.combat?.skills
  ?? [s.player.skill ? { id: 'khang-long', element: null, tier: 1, cost: cfg.palm.cost.value, wide: 1 } : null];
