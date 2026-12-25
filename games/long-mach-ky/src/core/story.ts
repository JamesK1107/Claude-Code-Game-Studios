import { CAST, NPCS, STORY, TALKS, type Cond, type Panel, type Scene, type Talk } from './config';
import { ENEMIES, ALL_HEROES } from './content';
import { addHero, autoTeam, type FightCtx, type GameState } from './game';

type State = Pick<GameState, 'heroes' | 'flags' | 'choices'>;
export const seen = (s: Pick<GameState, 'flags'>, id: string): boolean => !!s.flags[`story_${id}`];
/** Whether a panel shows. Choices made in the running scene count before they are saved. */
export function holds(c: Cond | undefined, s: State, picks: Record<string, string> = {}): boolean {
  if (!c) return true;
  if (c.hero && !s.heroes[c.hero]) return false;
  if (c.noHero && s.heroes[c.noHero]) return false;
  if (c.flag && !s.flags[c.flag]) return false;
  if (c.noFlag && s.flags[c.noFlag]) return false;
  return !c.choice || (picks[c.choice[0]] ?? s.choices[c.choice[0]]) === c.choice[1];
}
/** Walks through one scene. It changes nothing in the save; `finish` does that once at the end. */
export class StoryRun {
  readonly picks: Record<string, string> = {}; current: Panel | null = null; private left: Panel[];
  constructor(scene: Scene, private s: State) { this.left = [...scene.panels]; }
  /** Next panel that shows, or null at the end. A choice stays until it is answered. */
  next(): Panel | null {
    if (this.current?.choice) return this.current;
    let p = this.left.shift(); while (p && !holds(p.when, this.s, this.picks)) p = this.left.shift();
    return (this.current = p ?? null);
  }
  /** Answers the current choice and goes on with its branch. */
  choose(option: string): Panel | null {
    const c = this.current?.choice, o = c?.options.find((x) => x.id === option); if (!c || !o) throw new Error(`Không có lựa chọn ${option}`);
    this.picks[c.id] = option; this.left.unshift(...o.then); this.current = null; return this.next();
  }
  /** Jumps to the next choice, or to the end when none is left. */
  skip(): Panel | null { for (let p = this.next(); p; p = this.next()) if (p.choice) return p; return null; }
}
/** Marks a scene as seen, keeps its choices and gives its heroes, all together so one save holds everything. */
export function finish(s: GameState, id: string, picks: Record<string, string> = {}): void {
  if (seen(s, id)) return;
  const c = STORY[id]; s.flags[`story_${id}`] = true; Object.assign(s.choices, picks);
  for (const f of c?.flags ?? []) s.flags[f] = true;
  for (const h of c?.heroes ?? []) if (!s.heroes[h]) addHero(s, h);
  if (c?.heroes) autoTeam(s);
}
/** Name over a speech bubble. Voices without a face carry their own name in the data. */
export function speaker(p: Pick<Panel, 'who' | 'name'>, s: Pick<GameState, 'name' | 'flags'>): string {
  if (p.name !== undefined) return fill(p.name, s.name);
  if (!p.who) return '';
  if (p.who === 'heir') return s.name;
  const c = CAST.find((x) => x.id === p.who); if (c) return c.alias && c.until && !s.flags[c.until] ? c.alias : c.name;
  const id = p.who.replace(/^npc:/, ''); return [...ALL_HEROES, ...ENEMIES, ...NPCS].find((x) => x.id === id)?.name ?? '';
}
/** Puts the player's name into story text. */
export const fill = (t: string, name: string): string => t.replaceAll('{heir}', name).replaceAll('{HEIR}', name.toLocaleUpperCase('vi'));
/** Splits story text into plain, bold and stage-direction parts. */
export function rich(t: string): { text: string; kind: 'plain' | 'bold' | 'aside' }[] {
  return t.split(/(\*\*.+?\*\*|\*\(.+?\)\*)/).filter(Boolean).map((x) => (x.startsWith('**') ? { text: x.slice(2, -2), kind: 'bold' } : x.startsWith('*(') ? { text: x.slice(2, -2), kind: 'aside' } : { text: x, kind: 'plain' }));
}
/** Lines this fight can have, or none. */
export const talksOf = (f: Pick<FightCtx, 'kind' | 'region'>): Talk[] => TALKS[f.kind === 'prologue' ? 'prologue' : f.kind === 'nail' ? f.region : f.kind === 'final' ? 'dai_la' : ''] ?? [];
