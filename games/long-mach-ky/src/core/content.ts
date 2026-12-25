import heroes from '../../data/heroes.json';
import enemies from '../../data/enemies.json';
import bosses from '../../data/bosses.json';
import seals from '../../data/seals.json';
import heir from '../../data/heir.json';
import type { BaseStats, EnemyDef, HeroDef, SealEffectKind, SealStat, SkillDef } from './types';

export const HEROES = heroes as unknown as HeroDef[];
export const ENEMIES = [...enemies, ...bosses] as unknown as EnemyDef[];
/** `downRing`: how many times more turns the fire ring needs while the heir is down. `genders` lists who can be played. Chapter 1 is written for the male heir; add 'female' to bring the choice back. */
export const HEIR = heir as unknown as { downRing: number; genders: ('male' | 'female')[]; stats: BaseStats; basic: SkillDef; skills: SkillDef[] };
export interface SealSet { id: string; name: string; glyph: string; color: string; two: { stat: SealStat; v: number }; two_text: string; four: { kind: SealEffectKind; v: number }; four_text: string }
export const SEALS = seals as unknown as {
  sets: SealSet[]; slots: { slot: number; main: Partial<Record<SealStat, [number, number]>> }[];
  subs: Record<SealStat, [number, number]>; maxLevel: number; upgradeCost: number[];
};
const heroMap = new Map(HEROES.map((h) => [h.id, h]));
const enemyMap = new Map(ENEMIES.map((e) => [e.id, e]));
const setMap = new Map(SEALS.sets.map((s) => [s.id, s]));
export function heroDef(id: string): HeroDef { const d = heroMap.get(id); if (!d) throw new Error(`Không có tướng ${id}`); return d; }
export function enemyDef(id: string): EnemyDef { const d = enemyMap.get(id); if (!d) throw new Error(`Không có quái ${id}`); return d; }
export function sealSet(id: string): SealSet { const d = setMap.get(id); if (!d) throw new Error(`Không có bộ ấn ${id}`); return d; }
