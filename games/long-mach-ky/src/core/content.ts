import heroes from '../../data/heroes.json';
import economy from '../../data/economy.json';
import enemies from '../../data/enemies.json';
import bosses from '../../data/bosses.json';
import weapons from '../../data/weapons.json';
import heir from '../../data/heir.json';
import type { BaseStats, EnemyDef, HeroDef, SkillDef, WeaponDef } from './types';

/** Every hero ever written, later chapters included. */
export const ALL_HEROES = heroes as unknown as HeroDef[];
/** Heroes of the chapters open now. Nothing in the game may show or give anyone else. */
export const HEROES = ALL_HEROES.filter((h) => (h.chapter ?? 1) <= economy.chapter);
export const ENEMIES = [...enemies, ...bosses] as unknown as EnemyDef[];
/** `downRing`: how many times more turns the fire ring needs while the heir is down. `genders` lists who can be played. Chapter 1 is written for the male heir; add 'female' to bring the choice back. */
export const HEIR = heir as unknown as { downRing: number; genders: ('male' | 'female')[]; stats: BaseStats; basic: SkillDef; skills: SkillDef[] };
/** One weapon per hero, and `heir` for the player. */
export const WEAPONS = weapons as unknown as Record<string, WeaponDef>;
const heroMap = new Map(ALL_HEROES.map((h) => [h.id, h]));
const enemyMap = new Map(ENEMIES.map((e) => [e.id, e]));
export function heroDef(id: string): HeroDef { const d = heroMap.get(id); if (!d) throw new Error(`Không có tướng ${id}`); return d; }
export function enemyDef(id: string): EnemyDef { const d = enemyMap.get(id); if (!d) throw new Error(`Không có quái ${id}`); return d; }

