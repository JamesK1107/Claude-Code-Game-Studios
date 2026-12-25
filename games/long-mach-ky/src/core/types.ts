export type StatusId = 'stun' | 'sleep' | 'silence' | 'taunt' | 'slow' | 'haste' | 'burn' | 'poison' | 'defbreak' | 'defup'
  | 'atkup' | 'atkdown' | 'mark' | 'regen' | 'immunity' | 'hidden' | 'counter' | 'stake';
export type Scope = 'target' | 'self' | 'allies' | 'enemies' | 'attacker' | 'random_enemy' | 'lowest_ally' | 'fastest_ally';
export type TargetKind = 'enemy' | 'enemies' | 'random_enemies' | 'ally' | 'allies' | 'self' | 'dead_ally';
export interface Need { k: string; n: number }
interface Base { to?: Scope; need?: Need }
export type Effect = Base & (
  | { t: 'dmg'; m: number; hits?: number; pierce?: number; vsMark?: number; vsTag?: { tag: string; x: number } }
  | { t: 'heal'; of: 'hp' | 'atk'; m: number }
  | { t: 'shield'; of: 'hp' | 'targetHp'; m: number }
  | { t: 'status'; s: StatusId; ch: number; turns: number; v?: number }
  | { t: 'gauge'; v: number; ch?: number }
  | { t: 'fire'; v: number }
  | { t: 'cleanse'; n: number }
  | { t: 'revive'; hp: number }
  | { t: 'stack'; k: string; v: number; max: number }
  | { t: 'toggle'; k: string }
  | { t: 'copyStatus' }
  | { t: 'swallow'; m: number; turns: number }
  | { t: 'nail'; v: number }
  | { t: 'seed'; n: number });
export type Trigger = 'battleStart' | 'turnStart' | 'turnEnd' | 'hit' | 'allyHit' | 'lowHp' | 'death';
export interface Passive { on: Trigger; ch?: number; once?: boolean; effects: Effect[] }
/** Hand-drawn battle effect, a picture under `fx/`. */
export type FxId = 'slash' | 'smash' | 'shot' | 'stab' | 'fire' | 'shield' | 'heal';
export interface SkillDef {
  /** Replaces the effect picture its motion would use. Looks only. */
  fx?: FxId;
  id: string; name: string; key?: string; cost?: number; cd?: number; uses?: number; target?: TargetKind;
  anim?: 'melee' | 'ranged' | 'cast' | 'smash'; sfx?: string; /** Line called out in the cut-in. Any skill that has one gets a cut-in. */ shout?: string; effects?: Effect[]; passive?: Passive[];
  stackDmg?: { k: string; v: number }; delay?: number; when?: { k: string; n: number; target: TargetKind };
}
export interface Stats { hp: number; atk: number; def: number; spd: number; crit: number; critDmg: number; hit: number; res: number }
export type BaseStats = Pick<Stats, 'hp' | 'atk' | 'def' | 'spd' | 'crit'>;
export type Rarity = 'N' | 'R' | 'SR' | 'SSR';
export type Motion = 'light' | 'heavy' | 'floating' | 'mounted';
export interface HeroDef {
  /** First chapter this hero can appear in, 1 when left out. */
  chapter?: number;
  id: string; name: string; rarity: Rarity; role: string; motion: Motion; color: string; glyph: string; stats: BaseStats;
  lore: { mark: string; text: string; src: string }; voice: string[]; skills: SkillDef[];
  /** The form worn below the last tier: its motion, and the share of the base stats at tiers 0, 1 and 2. */
  young?: { motion: Motion; mult: number[] };
  /** Tier 1 adds `stats`, tier 2 adds `passive` and `skill`, tier 3 the new name, look and `ultimate`, which replaces skill 3. `art`: a full new set, or only a new portrait. */
  awaken: { name: string; stats?: Partial<Stats>; passive?: Passive[]; skill?: Record<string, Effect[]>; art?: 'full' | 'portrait'; rarity?: Rarity; ultimate?: SkillDef };
}
export interface EnemyDef {
  id: string; name: string; region: string; tags: string[]; boss?: boolean; motion: Motion; color: string; glyph: string;
  stats: BaseStats; skills: SkillDef[]; hint?: string; roots?: RootsDef; erase?: EraseDef;
}
/** A boss that grows two guards. While one stands, hits on the boss are multiplied by `guard`. Every `every` turns it winds up skill `charge`, which breaking the marked guard cancels. */
/** Boss that wipes names away once, at `at` of its health. A hero answered wrongly stays away for `away` ally turns. */
export interface EraseDef { at: number; away: number }
export interface RootsDef { minion: string; name: string; hp: number; atk: number; scale: number; guard: number; every: number; regrow: number; charge: string }
export type WeaponKind = 'fireOnTurn' | 'startGauge' | 'vsHealthy' | 'startShield' | 'pierce' | 'healCleanse' | 'burnOnHit' | 'slowOnHit' | 'counter' | 'undying';
/** A hero's own weapon. The effect opens at `v5` and grows to `v10` at the last level. `hp10`: health kept by `undying` at the last level. `after`: new name once a story flag is set. */
export interface WeaponDef { name: string; kind: WeaponKind; v5: number; v10: number; hp10?: number; after?: { flag: string; name: string } }
