import type { Effect, SkillDef, Stats, StatusId, WeaponKind } from '../core/types';
export const STATUS: Record<StatusId, { n: string; g: string; d: string }> = {
  stun: { n: 'Choáng', g: '💫', d: 'Mất lượt' }, sleep: { n: 'Ngủ', g: '💤', d: 'Mất lượt, tỉnh khi bị đánh' }, silence: { n: 'Câm lặng', g: '🤐', d: 'Chỉ dùng được đòn thường' }, taunt: { n: 'Khiêu khích', g: '😡', d: 'Phải đánh kẻ khiêu khích' }, slow: { n: 'Chậm', g: '🐌', d: '−30% Tốc' }, haste: { n: 'Nhanh', g: '💨', d: '+30% Tốc' },
  burn: { n: 'Thiêu đốt', g: '🔥', d: 'Mất máu đầu lượt' }, poison: { n: 'Độc', g: '☠️', d: 'Mất máu theo máu tối đa' }, defbreak: { n: 'Vỡ giáp', g: '💔', d: '−45% giáp' }, defup: { n: 'Tăng giáp', g: '🛡️', d: '+50% giáp' }, atkup: { n: 'Tăng công', g: '⚔️', d: '+30% công' }, atkdown: { n: 'Giảm công', g: '📉', d: '−30% công' },
  mark: { n: 'Điểm Mệnh', g: '🎯', d: 'Nhận thêm 20% sát thương' }, regen: { n: 'Hồi dần', g: '💚', d: 'Hồi 7% máu mỗi lượt' }, immunity: { n: 'Miễn nhiễm', g: '✨', d: 'Chặn hiệu ứng xấu' }, hidden: { n: 'Ẩn thân', g: '🌫️', d: 'Không bị chọn làm mục tiêu' }, counter: { n: 'Phản đòn', g: '↩️', d: 'Đánh trả khi bị đánh' }, stake: { n: 'Cọc ngầm', g: '🪵', d: 'Nhận sát thương ở đầu lượt' },
};
export const STAT: Record<keyof Stats, string> = { atk: 'Công', hp: 'Máu', def: 'Giáp', spd: 'Tốc', crit: 'Tỉ lệ bạo', critDmg: 'Sát thương bạo', hit: 'Chính xác', res: 'Kháng' };
export const statVal = (k: keyof Stats, v: number): string => (['atk', 'hp', 'def', 'spd'].includes(k) ? `${Math.round(v)}` : `${(v * 100).toFixed(1).replace('.', ',')}%`);
const WEAPON: Record<WeaponKind, (v: string) => string> = {
  burnOnHit: (v) => `Đòn đánh có ${v} gây Thiêu đốt`, slowOnHit: (v) => `Đòn đánh có ${v} làm Chậm`, startShield: (v) => `Vào trận với khiên bằng ${v} máu`, startGauge: (v) => `Vào trận với +${v} thanh lượt`, pierce: (v) => `Bỏ qua ${v} giáp`,
  healCleanse: (v) => `Khi hồi máu, ${v} xoá 1 hiệu ứng xấu`, vsHealthy: (v) => `+${v} sát thương lên địch còn trên 70% máu`, fireOnTurn: (v) => `Tới lượt, ${v} nhận 1 Linh Hỏa`, counter: (v) => `${v} phản đòn khi bị đánh`, undying: (v) => `Một lần mỗi trận, sống sót với ${v} máu`,
};
/** What a weapon does with these numbers. */
export const weaponText = (e: Partial<Record<WeaponKind | 'undyingHp', number>>): string => Object.entries(e).filter(([k]) => k !== 'undyingHp').map(([k, v]) => WEAPON[k as WeaponKind](k === 'undying' ? (e.undyingHp ? pc(e.undyingHp) : '1') : pc(v))).join('. ');
const pc = (n: number): string => `${Math.round(n * 100)}%`;
const TO: Record<string, string> = { self: 'bản thân', allies: 'cả đội', enemies: 'mọi kẻ địch', attacker: 'kẻ đánh', random_enemy: 'một địch ngẫu nhiên', lowest_ally: 'đồng đội yếu nhất', fastest_ally: 'đồng đội gần tới lượt nhất' };
const KIND: Record<string, string> = { enemy: 'một kẻ địch', enemies: 'mọi kẻ địch', random_enemies: 'địch ngẫu nhiên', ally: 'một đồng đội', allies: 'cả đội', self: 'bản thân', dead_ally: 'một đồng đội đã ngã' };
export const kindText = (k: string): string => KIND[k] ?? k;
function one(f: Effect): string {
  const to = f.to ? ` lên ${TO[f.to] ?? ''}` : '', need = f.need ? `Khi có ${f.need.n} ${f.need.k}: ` : ''; let t = '';
  switch (f.t) {
    case 'dmg': t = `gây ${pc(f.m)} công${(f.hits ?? 1) > 1 ? ` × ${f.hits} lần` : ''}${f.pierce ? `, xuyên ${pc(f.pierce)} giáp` : ''}${f.vsMark ? `, ×${f.vsMark} lên mục tiêu bị Điểm Mệnh` : ''}${f.vsTag ? `, ×${f.vsTag.x} lên yêu quái` : ''}${to}`; break;
    case 'heal': t = `hồi máu ${pc(f.m)} ${f.of === 'atk' ? 'công' : 'máu tối đa'}${f.to ? ` cho ${TO[f.to]}` : ''}`; break; case 'shield': t = `tạo khiên ${pc(f.m)} máu${f.to ? ` cho ${TO[f.to]}` : ''}`; break;
    case 'status': t = `${f.ch < 1 ? `${pc(f.ch)} ` : ''}gây ${STATUS[f.s].n} ${f.turns} lượt${to}`; break; case 'gauge': t = `${(f.ch ?? 1) < 1 ? `${pc(f.ch!)} ` : ''}${f.v > 0 ? 'đẩy' : 'kéo lùi'} thanh lượt ${pc(Math.abs(f.v))}${f.to ? ` của ${TO[f.to]}` : ''}`; break;
    case 'fire': t = `${f.v > 0 ? 'nhận' : 'mất'} ${Math.abs(f.v)} Linh Hỏa`; break; case 'cleanse': t = `xóa ${f.n} hiệu ứng xấu`; break; case 'revive': t = `hồi sinh với ${pc(f.hp)} máu`; break;
    case 'stack': t = f.v > 0 ? `tích ${f.v} ${f.k} (tối đa ${f.max})` : `tiêu ${f.k}`; break; case 'toggle': t = `đổi trạng thái ${f.k}`; break; case 'copyStatus': t = 'lây một hiệu ứng xấu của mục tiêu sang địch khác'; break; case 'swallow': t = `nuốt mục tiêu ${f.turns} lượt`; break; case 'nail': t = 'khóa một ô Linh Hỏa'; break; case 'seed': t = `gieo ${f.n} hạt đậu`; break;
  }
  return need + t;
}
const ON: Record<string, string> = { battleStart: 'Vào trận', turnStart: 'Đầu lượt', turnEnd: 'Cuối lượt', hit: 'Khi bị đánh', allyHit: 'Khi đồng đội bị đánh', lowHp: 'Khi máu dưới 35%', death: 'Khi ngã xuống' };
const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
export const passiveText = (p: NonNullable<SkillDef['passive']>[number]): string => `${ON[p.on]}${p.ch !== undefined && p.ch < 1 ? `, ${pc(p.ch)}` : ''}: ${p.effects.map(one).join('; ')}${p.once ? ' (một lần mỗi trận)' : ''}.`;
export function skillText(s: SkillDef): string {
  const o: string[] = []; if (s.effects) o.push(`${cap(KIND[s.target ?? 'enemy'])}: ${s.effects.map(one).join('; ')}.`); if (s.when) o.push(`Đủ ${s.when.n} ${s.when.k} thì đánh ${KIND[s.when.target]}.`); for (const p of s.passive ?? []) o.push(passiveText(p));
  if (s.stackDmg) o.push(`Mỗi ${s.stackDmg.k} tăng ${pc(s.stackDmg.v)} sát thương.`); if (s.delay) o.push(`Hoãn ${pc(s.delay)} sát thương nhận vào sang hai lượt sau.`); if (s.uses) o.push(`Dùng ${s.uses} lần mỗi trận.`); if (s.cd) o.push(`Hồi chiêu ${s.cd} lượt.`); return o.join(' ');
}
export const effectsText = (e: Effect[]): string => cap(e.map(one).join('; ')) + '.';
