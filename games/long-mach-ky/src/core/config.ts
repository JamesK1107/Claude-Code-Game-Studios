import economy from '../../data/economy.json';
import regions from '../../data/regions.json';
import realms from '../../data/realms.json';
import events from '../../data/events.json';
import npcs from '../../data/npcs.json';
import goals from '../../data/goals.json';
import cast from '../../data/cast.json';
import tales from '../../data/tales.json';
import talks from '../../data/talks.json';
import story from '../../data/story.json';
import stages from '../../data/stages.json';
import type { Rarity } from './types';

/** Heroes whose relics a won stage can drop, by `region:site`. */
export const STAGES = stages as Record<string, string[]>;

export type Give = Record<string, number>;
export interface Fight { level: number; waves: string[][] }
export interface EventChoice { text: string; need?: Give; cost?: Give; days?: number; fight?: Fight; give: Give; result: string }
export interface EventDef { id: string; region: string; title: string; text: string; choices: EventChoice[] }
export interface NpcDef { id: string; name: string; region: string; glyph: string; role: string; trait: string; hello: string[]; friend: string; request: { mat: string; n: number; give: Give; text: string } }
export type Terrain = 'plain' | 'road' | 'forest' | 'hill' | 'river' | 'mountain';
export interface RegionDef {
  id: string; name: string; size: number; level: [number, number]; boss: string; material: string; enemies: string[]; realm: number;
  terrain: Record<'forest' | 'hill' | 'river' | 'mountain', number>; palette: Record<string, string>; sites: { shrine: number; den: number; event: number };
}
export interface Decree { id: string; name: string; good: string; bad: string; coins?: number; xp?: number; merit?: number; price?: number; roam?: number; river?: number; stone?: number; rest?: number }
export interface Trait { id: string; tier: number; name: string; text: string; startFire?: number; fallFire?: number; mountain?: number }
export interface RealmDef { id: string; name: string }
/** `floors` per realm, `lead` realms a hero may be ahead of the heir, `heirSteps` hero steps one heir step is worth, `merit` needed to leave each heir step. */
export interface Cultivation { floors: number; lead: number; heirSteps: number; heirMax: number; retreatDays: number; retreatMerit: number; merit: number[] }
/** A breakthrough into realm `to`, open once region `after` is freed. The heir brings `allies` heroes and wins by lasting `survive` ally turns. */
export interface Trial extends Fight { to: number; after: string; boss: string; allies: number; survive: number; name: string; rule: string }
/** When a panel shows. Every condition given must hold. */
export interface Cond { hero?: string; noHero?: string; flag?: string; noFlag?: string; /** Region whose nail is still in. */ noNail?: string; choice?: [string, string] }
export interface ChoiceOption { id: string; text: string; then: Panel[] }
/** One story frame. `**bold**` and `*(direction)*` work in `text` and `caption`; `{heir}` is the player's name and `{HEIR}` the same in capitals. */
export interface Panel { bg?: string; caption?: string; shot?: 'wide' | 'close' | 'tilt'; grey?: number; who?: string; name?: string; text?: string; sfx?: string; when?: Cond; /** Quiet frame: soft music, no shaking, no big drawn sounds. */ hush?: boolean; choice?: { id: string; options: ChoiceOption[] }; /** Which moment of the last fight this frame belongs to: `open`, a hero, or `self`. */ part?: string }
/** A scene, and what watching or skipping it to the end gives. */
export interface Scene { bg?: string; hush?: boolean; heroes?: string[]; flags?: string[]; panels: Panel[] }
/** Someone who only lives in the story. `alias` shows until flag `until` is set. */
export interface CastDef { id: string; name: string; alias?: string; until?: string; glyph: string; color: string }
/** What a hero must be remembered for. Animals and stone have a `caption` where others have a line `back`. */
export interface Tale { ask: string; right: string; wrong: string[]; back?: string; caption?: string }
/** A line spoken during a fight. `by`: whose ultimate sets it off. */
export interface Talk { on: 'start' | 'half' | 'charge' | 'ult' | 'win'; by?: string; who: string; name?: string; text: string }
export interface Goal { id: string; text: string; stat: string; n: number; give: Give; hidden?: boolean }
export interface ShopItem { id: string; name: string; give: Give; coins: number; perMonth: number; region?: string }

export const ECO = economy as unknown as {
  /** Chapter this build plays. */ chapter: number;
  start: { coins: number; ngoc: number; tokens: number; calls: number };
  summon: {
    /** Gọi Thường: `coins` buys a call, `monthly` free calls a month until the heir reaches realm `monthlyUntil`, `gift` calls when it opens. */
    common: { rates: Record<'N' | 'R', number>; pity: number; coins: number; buyPerMonth: number; monthly: number; monthlyUntil: number; gift: number };
    /** Gọi Thần: `ngoc` is the price of one ticket, `gift` tickets when it opens. */
    divine: { rates: Record<'SR' | 'SSR', number>; pity: number; featuredShare: number; ngoc: number; gift: number };
    dupShards: Record<Rarity, number>;
  };
  /** Sweeping a won stage: `chance` of `relics` relics, certain on try `pity` after misses, plus `materials` of the region, for `days`. */
  sweep: { chance: number; pity: number; relics: number; materials: number; days: number };
  /** Rương Văn Lang. Each opening gives one of `loot`, picked by share `p`. */
  chest: { coins: number; loot: { kind: 'material' | 'relic'; n: number; p: number }[] };
  levelCost: { base: number; growth: number }; xp: { base: number; growth: number; rarity: Record<Rarity, number> };
  strength: { low: number; high: number; steps: number; stars: [number, number][] }; /** `bonus` and `skillLv` are indexed by tier, `cost` by the tier being left. */ awaken: { bonus: number[]; skillLv: number[]; cost: { mats: Give; relics: number }[] };
  battle: { /** Ally turns before a fight is lost. */ maxTurns: number; /** From this ally turn on the count shows. */ warnTurns: number; coinsBase: number; coinsPerLevel: number; xpBase: number; xpPerLevel: number; stoneChance: number; /** A map fight `gap` or more steps above the team is dangerous and pays `reward` times. */ danger: { gap: number; reward: number } };
  /** Each level adds `perLevel` of health, attack and defence. The effect opens at level `open`. `cost` is indexed by the level being left. `stones`: Tinh Thạch in one drop. */ weapon: { perLevel: number; open: number; stones: number; cost: Give[] };
  enemy: { hp: number; atk: number; late: number };
  month: { coinsPerTile: number }; shop: ShopItem[];
};
export const REGIONS = regions as unknown as RegionDef[];
export const REALMS = realms.realms as unknown as RealmDef[];
export const CULTIVATION = realms.cultivation as Cultivation;
export const TRIALS = realms.trials as unknown as Trial[];
export const TRAITS = realms.traits as Trait[];
export const DECREES = realms.decrees as Record<string, Decree[]>;
export const EVENTS = events as unknown as EventDef[];
export const NPCS = npcs as unknown as NpcDef[];
export const TASKS = goals.tasks as unknown as Goal[];
export const ACHIEVEMENTS = (goals.achievements as unknown as Goal[]).filter((g) => !g.hidden);
export const STORY = story as unknown as Record<string, Scene>;
export const TALES = tales as unknown as { common: { right_sfx: string; wrong: { who: string; text: string }; retry: { who: string; text: string } }; heroes: Record<string, Tale> };
export const CAST = cast as unknown as CastDef[];
/** Lines in fights, by `prologue`, region id or `dai_la`. */
export const TALKS = talks as unknown as Record<string, Talk[]>;
export const regionDef = (id: string): RegionDef => { const r = REGIONS.find((x) => x.id === id); if (!r) throw new Error(`Không có vùng ${id}`); return r; };
export const MATERIALS: Record<string, { name: string; glyph: string }> = {
  coins: { name: 'Đồng Tiền', glyph: '🪙' }, ngoc: { name: 'Linh Ngọc', glyph: '💎' }, tokens: { name: 'Vé Thần', glyph: '🎫' }, calls: { name: 'Lượt Gọi Thường', glyph: '🥁' }, tinh_thach: { name: 'Tinh Thạch', glyph: '✨' },
  linh_moc: { name: 'Linh Mộc', glyph: '🌿' }, linh_thuy: { name: 'Linh Thủy', glyph: '💧' }, linh_hai: { name: 'Linh Hải', glyph: '🐚' }, merit: { name: 'Tu vi {heir}', glyph: '☀️' },
};
