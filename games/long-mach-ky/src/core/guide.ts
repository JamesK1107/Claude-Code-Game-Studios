import { ECO, REGIONS, STAGES, STORY, type Give, type Panel } from './config';
import data from '../../data/hints.json';
import { TOP, WEAPON_MAX, awakenCost, canPay, canSweep, divineOpen, mapOf, nextTrial, say, stepCap, trialBlock, type GameState } from './game';

// Guidance on top of the rules: one-time hints, what a hero lacks, and the end of the chapter.
export type HintId = 'drum' | 'cap' | 'trial' | 'weapon' | 'awaken' | 'sweep';
const READY: Record<Exclude<HintId, 'drum'>, (s: GameState) => boolean> = {
  cap: (s) => !!nextTrial(s) && Object.values(s.heroes).some((h) => h.step >= stepCap(s)),
  trial: (s) => !trialBlock(s),
  weapon: (s) => [s.heir, ...Object.values(s.heroes)].some((o) => o.wp < WEAPON_MAX && canPay(s, ECO.weapon.cost[o.wp])),
  awaken: (s) => Object.values(s.heroes).some((h) => h.awaken < TOP && canPay(s, awakenCost(h.awaken + 1).mats) && (s.shards[h.id] ?? 0) >= awakenCost(h.awaken + 1).relics),
  sweep: (s) => mapOf(s).sites.some((q) => canSweep(s, q.id)),
};
export const hintSeen = (s: GameState, id: HintId): boolean => !!s.flags[`hint_${id}`];
/** The next hint to show on the map, or null. */
export const mapHint = (s: GameState): HintId | null => (Object.keys(READY) as Exclude<HintId, 'drum'>[]).find((id) => !hintSeen(s, id) && READY[id](s)) ?? null;
/** Takes a hint: marks it as seen and gives its text. Null when the player has seen it. */
export function takeHint(s: GameState, id: HintId): string | null { if (hintSeen(s, id)) return null; s.flags[`hint_${id}`] = true; return say(s, data.hints.find((x) => x.id === id)!.text); }

const KIND: Record<string, string> = { den: 'Hang quái', landmark: 'Thắng cảnh', nail: 'Đinh long mạch' };
/** Stages that drop relics of a hero, as text for the player. */
export const relicStages = (hero: string): string[] => [...new Set(Object.entries(STAGES).filter(([, l]) => l.includes(hero)).map(([k]) => { const [r, q] = k.split(':'); return `${KIND[q.replace(/\d+$/, '')]} ở ${REGIONS.find((x) => x.id === r)!.name}`; }))];
export interface Lack { id: string; n: number; from: string }
/** What is missing from a price, and where each thing comes from. `relics` are those of `hero`. */
export function lacks(s: GameState, cost: Give, relics = 0, hero = ''): Lack[] {
  const from = data.from as Record<string, string>, out = Object.entries(cost).filter(([k, n]) => (s.bag[k] ?? 0) < n).map(([k, n]) => ({ id: k, n: n - (s.bag[k] ?? 0), from: from[k] })), have = s.shards[hero] ?? 0;
  if (have < relics) out.push({ id: `shard:${hero}`, n: relics - have, from: [...relicStages(hero).map((x) => `quét ${x}`), from.relic].join(', ') });
  return out;
}
export const xpFrom: string = data.from.xp;

/** True once the last scene is over and the chapter has not been closed yet. */
export const chapterOver = (s: GameState): boolean => !!s.flags.story_c21 && s.chapterDone < ECO.chapter;
/** Closes the chapter: gives the tickets and opens Gọi Thần. Works once per save. */
export function closeChapter(s: GameState): Give | null {
  if (!chapterOver(s) || divineOpen(s)) return null;
  const g = { tokens: ECO.summon.divine.gift }; s.chapterDone = ECO.chapter; s.bag.tokens += g.tokens; return g;
}
/** Numbers and choices for the chapter's last page. */
export function chapterSummary(s: GameState): { days: number; heroes: number; land: number; choices: string[] } {
  const all: Panel[] = Object.values(STORY).flatMap((c) => c.panels), land = Object.values(s.regions).reduce((a, r) => a + r.restored.split('1').length - 1, 0);
  return { days: s.day, heroes: Object.keys(s.heroes).length, land, choices: all.flatMap((p) => p.choice?.options.filter((o) => s.choices[p.choice!.id] === o.id).map((o) => o.text) ?? []) };
}
