import { CAST, NPCS, STORY, TALES, TALKS, type Cond, type Panel, type Scene, type Talk } from './config';
import { ENEMIES, ALL_HEROES } from './content';
import { addHero, autoTeam, type FightCtx, type GameState } from './game';

type State = Pick<GameState, 'heroes' | 'flags' | 'choices' | 'regions'>;
export const seen = (s: Pick<GameState, 'flags'>, id: string): boolean => !!s.flags[`story_${id}`];
/** Whether a panel shows. Choices made in the running scene count before they are saved. */
export function holds(c: Cond | undefined, s: State, picks: Record<string, string> = {}): boolean {
  if (!c) return true;
  if (c.hero && !s.heroes[c.hero]) return false;
  if (c.noHero && s.heroes[c.noHero]) return false;
  if (c.flag && !s.flags[c.flag]) return false;
  if (c.noFlag && s.flags[c.noFlag]) return false;
  if (c.noNail && s.regions[c.noNail]?.nail) return false;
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
/** Scenes before the opening fight. */
export const OPENING = ['c1', 'c2', 'c3'];
const shrine = (r: string) => (s: State): boolean => !!s.regions[r]?.done.some((id) => id.startsWith('shrine'));
const nail = (r: string) => (s: State): boolean => !!s.regions[r]?.nail;
/** What each later scene waits for, in the order they play. Scenes hang on places, not on each other, since the map is open. */
const AFTER: [string, (s: State) => boolean][] = [
  ['c4', (s) => !!s.flags.prologue], ['c5', (s) => !!s.regions.phong_chau?.done.includes('shrine0')], ['c8', nail('phong_chau')], ['c9', nail('phong_chau')],
  ['c11', shrine('long_bien')], ['c13', nail('long_bien')], ['c14', shrine('hai_mon')], ['c16', nail('hai_mon')], ['c19', (s) => !!s.flags.final], ['c20', (s) => !!s.flags.final], ['c21', (s) => !!s.flags.final]];
/** Scenes the player has earned but not finished. Read from the save, so a reload in the middle of one loses nothing. */
export const due = (s: State): string[] => AFTER.filter(([id, ok]) => !seen(s, id) && ok(s)).map(([id]) => id);
const BOSS: Record<string, string[]> = { phong_chau: ['c6', 'c7'], long_bien: ['c10', 'c11', 'c12'], hai_mon: ['c14', 'c15'], dai_la: ['c17'] };
/** Scenes to play right before a boss: whatever was missed in its region, then the meeting itself. */
export const beforeBoss = (s: State, region: string): string[] => (BOSS[region] ?? []).filter((id) => !seen(s, id));
/** Scene of the first visit to a place, or null. */
export const onVisit = (s: State, region: string, type: string): string | null => { const id = type === 'altar' ? 'c6' : type === 'market' && region === 'long_bien' ? 'c10' : null; return id && !seen(s, id) ? id : null; };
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
/** The short scene that asks for one wiped name: what Cao Biền says, three answers, and what each brings. The pick is called `name`. */
export function askScene(a: { ref: string; options: string[]; right: number; again: boolean }, first: boolean): Scene {
  const all = STORY.c18, t = TALES.heroes[a.ref], part = (k: string): Panel[] => all.panels.filter((p) => p.part === k), own = part(a.ref).filter((p) => p.text), { common } = TALES;
  const ok: Panel[] = [...own, { sfx: common.right_sfx }, t.back ? { who: a.ref, text: t.back } : { caption: t.caption }], bad: Panel[] = [{ ...common.wrong, name: 'Cao Biền' }];
  return { bg: all.bg, hush: true, panels: [...(first ? part('open') : []), ...(a.again ? [common.retry] : []), { who: 'cao_bien', name: 'Cao Biền', text: t.ask, choice: { id: 'name', options: a.options.map((text, i) => ({ id: String(i), text, then: i === a.right ? ok : bad })) } }] };
}
/** The end of scene 18: the player's own name is wiped, and the team calls it back. */
export const nameScene = (): Scene => ({ ...STORY.c18, panels: STORY.c18.panels.filter((p) => p.part === 'self') });
/** Lines this fight can have, or none. */
export const talksOf = (f: Pick<FightCtx, 'kind' | 'region'>): Talk[] => TALKS[f.kind === 'prologue' ? 'prologue' : f.kind === 'nail' ? f.region : f.kind === 'final' ? 'dai_la' : ''] ?? [];
