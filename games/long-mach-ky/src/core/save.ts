import { HEROES } from './content';
import { SAVE_VERSION, type GameState } from './game';
export interface SaveFile { app: 'long-mach-ky'; version: number; sum: string; body: string }
export function checksum(t: string): string { let a = 1, b = 0; for (let i = 0; i < t.length; i++) { a = (a + t.charCodeAt(i)) % 65521; b = (b + a) % 65521; } return ((b << 16) | a).toString(16); }
export function pack(s: GameState): SaveFile { const body = JSON.stringify(s); return { app: 'long-mach-ky', version: s.version, sum: checksum(body), body }; }
/** The save was written by a newer build. It is healthy, so it must never be replaced by an older one. */
export class NewerSaveError extends Error {}
/** The save comes from the 0.1 demo. Its rules are gone, so it is kept as it is and never replaced. */
export class DemoSaveError extends Error {}
/** First save version of the chapter rules. Anything older is a demo save. */
const FIRST = 2;
/** Steps that bring an older save to the current version, keyed by the version they start from. */
const MIGRATIONS: Record<number, (s: Record<string, unknown>) => void> = {
  // S04: awakening has three tiers and sets the skill levels.
  2: (s) => { for (const h of Object.values(s.heroes as Record<string, Record<string, unknown>>)) { h.awaken = h.awake ? 2 : 0; delete h.awake; delete h.sk; } },
  // S11: every seal becomes 3 Tinh Thạch, and heroes hold their own weapon.
  3: (s) => {
    const x = s as { seals?: unknown[]; nextSeal?: number; bag: Record<string, number>; heroes: Record<string, Record<string, unknown>>; heir: Record<string, unknown>; dungeons: Record<string, number> };
    x.bag.tinh_thach = (x.bag.tinh_thach ?? 0) + (x.seals?.length ?? 0) * 3; delete x.seals; delete x.nextSeal;
    for (const h of Object.values(x.heroes)) { h.wp = 0; delete h.seals; } x.heir.wp = 0;
    x.dungeons.forge = x.dungeons.seal ?? 0; delete x.dungeons.seal;
  },
  // S05: two kinds of calls, and only heroes of the open chapters.
  4: (s) => {
    const x = s as { summon: { pity: number; guaranteed: boolean; total: number; featured: string; history: unknown[] }; bag: Record<string, number>; heroes: Record<string, unknown>; team: string[]; flags: Record<string, boolean> };
    const o = x.summon, known = new Set(HEROES.map((h) => h.id));
    s.summon = { common: 0, divine: { pity: o.pity, guaranteed: o.guaranteed, featured: known.has(o.featured) ? o.featured : 'thanh_giong' }, total: o.total, history: o.history };
    x.bag.calls = 0; if (x.flags.freeTen) x.flags.called = true; delete x.flags.freeTen;
    for (const id of Object.keys(x.heroes)) if (!known.has(id)) delete x.heroes[id];
    x.team = x.team.filter((id) => known.has(id)); if (!x.team.length) x.team = Object.keys(x.heroes).slice(0, 1);
  },
  // S06: misses in a row, per swept stage.
  5: (s) => { s.sweeps = {}; },
  // S14: story choices are kept.
  // S08 replaced every scene: only the opening counts as seen, the rest plays again where it belongs and gives its heroes.
  6: (s) => { s.choices = {}; const f = s.flags as Record<string, boolean>; for (const k of Object.keys(f)) if (k.startsWith('story_')) delete f[k]; if (f.prologue) for (const k of ['c1', 'c2', 'c3', 'c4']) f[`story_${k}`] = true; },
  // S15: a save that already beat Cao Biền was given its tickets then, so its chapter counts as closed.
  7: (s) => { s.chapterDone = (s.flags as Record<string, boolean>).final ? 1 : 0; },
};
export function unpack(f: unknown): GameState {
  const x = f as SaveFile;
  if (!x || x.app !== 'long-mach-ky' || typeof x.body !== 'string') throw new Error('Đây không phải file save của Long Mạch Ký');
  if (checksum(x.body) !== x.sum) throw new Error('File save bị hỏng');
  const s = JSON.parse(x.body) as GameState;
  if (!Number.isInteger(s?.version) || !s.heir || !s.heroes) throw new Error('File save bị hỏng');
  if (s.version > SAVE_VERSION) throw new NewerSaveError('File save từ phiên bản mới hơn');
  if (s.version < FIRST) throw new DemoSaveError('Save của bản demo không dùng được với luật mới');
  while (s.version < SAVE_VERSION) { MIGRATIONS[s.version]?.(s as unknown as Record<string, unknown>); s.version++; }
  return s;
}

/** What one slot holds on disk: the current save, the one before it, and unreadable saves set aside. */
export interface SlotFiles { main?: unknown; bak?: unknown; bad?: unknown[] }
export type SlotRead =
  | { kind: 'empty' }
  | { kind: 'ok'; s: GameState; restored: boolean; bad: unknown[] }
  | { kind: 'broken'; why: Kept | 'damaged'; files: unknown[] };
/** Healthy saves this build cannot play, and must not write over. */
type Kept = 'newer' | 'demo';
type Check = { kind: 'none' } | { kind: 'ok'; s: GameState } | { kind: Kept | 'damaged' };
const kept = (k: Check['kind']): k is Kept => k === 'newer' || k === 'demo';
function check(f: unknown): Check { if (f === undefined) return { kind: 'none' }; try { return { kind: 'ok', s: unpack(f) }; } catch (e) { return { kind: e instanceof NewerSaveError ? 'newer' : e instanceof DemoSaveError ? 'demo' : 'damaged' }; } }
/** Decides what a slot holds. Only a slot with nothing stored counts as empty. */
export function readSlot(d: SlotFiles): SlotRead {
  const main = check(d.main), bak = check(d.bak), bad = d.bad ?? [];
  if (main.kind === 'ok') return { kind: 'ok', s: main.s, restored: false, bad };
  if (kept(main.kind)) return { kind: 'broken', why: main.kind, files: [d.main] };
  if (bak.kind === 'ok') return { kind: 'ok', s: bak.s, restored: true, bad: main.kind === 'damaged' ? [...bad, d.main] : bad };
  const files = [d.main, d.bak, ...bad].filter((f) => f !== undefined);
  return files.length ? { kind: 'broken', why: kept(bak.kind) ? bak.kind : 'damaged', files } : { kind: 'empty' };
}
/** Plans one write without losing anything: unreadable saves move to `bad`, a good backup stays, and a newer or demo save blocks the write (null). */
export function planWrite(d: SlotFiles, next: SaveFile): SlotFiles | null {
  const main = check(d.main).kind, bak = check(d.bak).kind, bad = [...(d.bad ?? [])];
  if (kept(main)) return null;
  if (main === 'damaged') bad.push(d.main);
  if (kept(bak) || bak === 'damaged') bad.push(d.bak);
  const out: SlotFiles = { main: next, bad };
  if (main === 'ok') out.bak = d.main; else if (bak === 'ok') out.bak = d.bak;
  return out;
}
