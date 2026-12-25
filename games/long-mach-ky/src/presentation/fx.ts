import type { BattleEvent } from '../core/battle/battle';
import type { FxId, SkillDef } from '../core/types';
/** The seven hand-drawn effect pictures: white with a black outline, tinted by the game. */
export const FX: readonly FxId[] = ['slash', 'smash', 'shot', 'stab', 'fire', 'shield', 'heal'];
export const fxKey = (f: FxId): string => `fx/${f}`;
const BY_ANIM: Partial<Record<string, FxId>> = { melee: 'slash', smash: 'smash', ranged: 'shot' };
/** The picture a skill's blow asks for. Null when its motion has none, such as a chant. */
export const skillFx = (s: Pick<SkillDef, 'fx' | 'anim'>): FxId | null => s.fx ?? BY_ANIM[s.anim ?? ''] ?? null;
/** The picture for one battle event, or null to keep the coded effect: nothing was asked for, or the picture is not delivered yet. */
export function eventFx(e: BattleEvent, s: Pick<SkillDef, 'fx' | 'anim'> | null, has: (key: string) => boolean): FxId | null {
  const f = e.e === 'heal' ? (e.v > 0 ? 'heal' : null) : e.e === 'shield' ? 'shield' : e.e !== 'dmg' ? null : e.kind === 'burn' ? 'fire' : e.kind === 'hit' && s ? skillFx(s) : null;
  return f && has(fxKey(f)) ? f : null;
}
