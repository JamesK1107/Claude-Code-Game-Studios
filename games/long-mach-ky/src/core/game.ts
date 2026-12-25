import { Rng, hashSeed } from './rng';
import { HEIR, HEROES, WEAPONS, enemyDef, heroDef } from './content';
import { ACHIEVEMENTS, CULTIVATION, DECREES, ECO, EVENTS, NPCS, REALMS, REGIONS, STAGES, TASKS, TRAITS, TRIALS, regionDef, type Decree, type Fight, type Give, type Goal } from './config';
import { FLOORS, heroCap, realmOf, stepOf } from './realm';
import { findPath, generate, tileCost, type Site, type Travel, type WorldMap } from './world';
import type { BattleSetup, UnitSetup } from './battle/battle';
import type { Rarity, Stats } from './types';

export const SAVE_VERSION = 8;
/** Name of the player's character until they change it. */
export const HEIR_NAME = 'An';
export type AwakenTier = 0 | 1 | 2 | 3;
export const TOP: AwakenTier = 3;
export interface Hero { id: string; step: number; xp: number; awaken: AwakenTier; /** Weapon level, 0 to 10. */ wp: number }
export interface Roam { x: number; y: number; lead: string; id: number }
export interface RegionState { seed: number; seen: string; restored: string; done: string[]; decree?: string; nail: boolean; roam: Roam[]; x: number; y: number }
export interface GameState {
  version: number; seed: number; name: string; gender: 'male' | 'female'; day: number; bag: Give; shards: Give;
  heroes: Record<string, Hero>; team: string[];
  heir: { step: number; xp: number; wp: number; skills: string[]; traits: string[] };
  /** `common`: calls since the last R. */ summon: { common: number; divine: DivineState; total: number; history: { id: string; r: Rarity; at: number }[] };
  region: string; regions: Record<string, RegionState>; npcs: Record<string, { rel: number; asked: number }>;
  /** Sweeps in a row without a relic, by `region:site`. */ sweeps: Record<string, number>;
  /** Last chapter whose end page was closed. */ chapterDone: number;
  /** Story choices, by choice id. */ choices: Record<string, string>;
  flags: Record<string, boolean>; dungeons: Record<string, number>; tower: number; stats: Give; month: { n: number; bought: Give; stats: Give; claimed: string[] };
  achieved: string[]; rng: { battle: number; map: number; event: number; summon: number }; playMs: number;
}
export type FightKind = 'prologue' | 'shrine' | 'den' | 'nail' | 'roam' | 'event' | 'trial' | 'dungeon' | 'tower' | 'landmark' | 'final';
export interface FightCtx { kind: FightKind; id: string; title: string; level: number; waves: string[][]; region: string; hint?: string; choice?: number; realm?: number; rule?: string; /** Heroes the player picks for this fight only, and who they are. */ picks?: number; team?: string[]; survive?: number }
export interface Reward { give: Give; xp: number; ups: { id: string; from: number; to: number }[]; /** The foe was far above the team, so the reward was doubled. */ double: boolean }

/** What the interface calls the player: their own name until scene 21 gives them the title. */
export const heirTitle = (s: GameState): string => (s.flags.long_hoang ? 'Long Hoàng' : s.name);
/** Puts that name into a line of rules text. */
export const say = (s: GameState, t: string): string => t.replaceAll('{heir}', heirTitle(s));
export function newGame(seed: number, name = HEIR_NAME, gender = HEIR.genders[0]): GameState {
  const s: GameState = {
    version: SAVE_VERSION, seed, name, gender: HEIR.genders.includes(gender) ? gender : HEIR.genders[0], day: 1, bag: { ...ECO.start, tinh_thach: 0, linh_moc: 0, linh_thuy: 0, linh_hai: 0 }, shards: {},
    heroes: {}, team: [], heir: { step: 1, xp: 0, wp: 0, skills: ['1', '2'], traits: [] },
    summon: { common: 0, divine: { pity: 0, guaranteed: false, featured: 'thanh_giong' }, total: 0, history: [] }, region: 'phong_chau', regions: {}, npcs: {}, sweeps: {}, choices: {}, chapterDone: 0, flags: {}, dungeons: { forge: 0, awaken: 0, gold: 0 }, tower: 0,
    stats: {}, month: { n: 0, bought: {}, stats: {}, claimed: [] }, achieved: [],
    rng: { battle: hashSeed(seed, 'b'), map: hashSeed(seed, 'm'), event: hashSeed(seed, 'e'), summon: hashSeed(seed, 's') }, playMs: 0,
  };
  addHero(s, 'thach_sanh');
  s.team = ['thach_sanh'];
  enterRegion(s, 'phong_chau');
  return s;
}
export function useRng<T>(s: GameState, k: keyof GameState['rng'], f: (r: Rng) => T): T { const r = new Rng(s.rng[k]); const v = f(r); s.rng[k] = r.state; return v; }
export function bump(s: GameState, k: string, n = 1): void { s.stats[k] = (s.stats[k] ?? 0) + n; s.month.stats[k] = (s.month.stats[k] ?? 0) + n; }
export function give(s: GameState, g: Give): void {
  for (const [k, n] of Object.entries(g)) {
    if (k.startsWith('shard:')) addShards(s, k.slice(6), n);
    else if (k === 'merit') gainMerit(s, n);
    else s.bag[k] = Math.max(0, (s.bag[k] ?? 0) + n);
  }
}
/**
 * Merit is the heir's cultivation. A gain can climb several floors, a loss only eats what is stored on this floor.
 * At the top of a realm it keeps piling up until the breakthrough. Returns what was really added.
 */
export function gainMerit(s: GameState, n: number): number {
  const h = s.heir, add = Math.round(n > 0 ? n * mod(s, 'merit') : n);
  if (h.step >= CULTIVATION.heirMax) { h.xp = 0; return 0; }
  const was = h.xp; h.xp = Math.max(0, h.xp + add); const got = h.xp - was;
  while (h.step < CULTIVATION.heirMax && h.step % FLOORS !== 0 && h.xp >= meritNeed(h.step)) { h.xp -= meritNeed(h.step); h.step++; }
  if (h.step >= CULTIVATION.heirMax) h.xp = 0;
  return got;
}
/** Merit that fills one heir step. 0 means only a breakthrough leads on. */
export const meritNeed = (step: number): number => CULTIVATION.merit[step - 1] ?? 0;
export const heirRealm = (s: GameState): number => realmOf(s.heir.step);
export const canPay = (s: GameState, c: Give = {}): boolean => Object.entries(c).every(([k, n]) => (s.bag[k] ?? 0) >= n);
export function pay(s: GameState, c: Give): boolean { if (!canPay(s, c)) return false; for (const [k, n] of Object.entries(c)) s.bag[k] -= n; return true; }

// ---------- decrees and traits ----------
export function decrees(s: GameState): Decree[] { return Object.entries(s.regions).flatMap(([id, r]) => DECREES[id]?.filter((d) => d.id === r.decree) ?? []); }
export function mod(s: GameState, k: 'coins' | 'xp' | 'merit' | 'price' | 'roam' | 'stone'): number { return decrees(s).reduce((a, d) => a * (d[k] ?? 1), 1); }
export const hasTrait = (s: GameState, id: string): boolean => s.heir.traits.includes(id);
export function travel(s: GameState): Travel { return { mountain: TRAITS.find((t) => t.mountain && hasTrait(s, t.id))?.mountain, river: decrees(s).find((d) => d.river)?.river }; }
export const price = (s: GameState, n: number): number => Math.round(n * mod(s, 'price'));

// ---------- heroes ----------
export function addHero(s: GameState, id: string): { fresh: boolean; note: string } {
  const d = heroDef(id), have = s.heroes[id];
  if (!have) { s.heroes[id] = { id, step: 1, xp: 0, awaken: 0, wp: 0 }; s.stats.heroes = Object.keys(s.heroes).length; return { fresh: true, note: 'Tướng mới' }; }
  const n = ECO.summon.dupShards[d.rarity]; addShards(s, id, n); return { fresh: false, note: `+${n} Di vật` };
}
export function addShards(s: GameState, id: string, n: number): void { s.shards[id] = (s.shards[id] ?? 0) + n; }
/** Highest step the team may reach under this heir. */
export const stepCap = (s: GameState): number => heroCap(s.heir.step);
/** Experience to leave a step. Famous heroes need less. */
export const xpNeed = (id: string, step: number): number => Math.round(ECO.xp.base * Math.pow(ECO.xp.growth, step - 1) * ECO.xp.rarity[heroDef(id).rarity]);
export const levelCost = (step: number): number => Math.round(ECO.levelCost.base * Math.pow(ECO.levelCost.growth, step - 1));
/** Buys the next step with coins. Returns why not, or null when done. */
export function levelUp(s: GameState, id: string): string | null {
  const h = s.heroes[id];
  if (h.step >= stepCap(s)) return `Đã chạm trần, chờ ${heirTitle(s)} lên cảnh giới mới`;
  if (!pay(s, { coins: levelCost(h.step) })) return 'Thiếu Đồng Tiền';
  h.step++; bump(s, 'levelUps'); return null;
}
/** Price of reaching a tier: region materials, and relics of that hero. */
export const awakenCost = (tier: number): { mats: Give; relics: number } => ECO.awaken.cost[tier - 1];
/** Raises a hero one tier. Returns why not, or null when done. */
export function awaken(s: GameState, id: string): string | null {
  const h = s.heroes[id];
  if (h.awaken >= TOP) return 'Đã ở bậc cao nhất';
  const c = awakenCost(h.awaken + 1);
  if ((s.shards[id] ?? 0) < c.relics) return 'Thiếu di vật của tướng này';
  if (!pay(s, c.mats)) return 'Thiếu nguyên liệu';
  if (c.relics) s.shards[id] -= c.relics;
  h.awaken++; bump(s, 'awakens'); return null;
}
/** Rarity to show. One hero earns a new one at the last tier. */
export const rarityOf = (s: GameState, id: string): Rarity => { const d = heroDef(id); return (s.heroes[id]?.awaken === TOP && d.awaken.rarity) || d.rarity; };
/** Name to show, new at the last tier. */
export const nameOf = (s: GameState, id: string): string => { const d = heroDef(id); return s.heroes[id]?.awaken === TOP ? d.awaken.name : d.name; };
/** Picture folder with the newest look. Missing pictures fall back to the normal folder. */
export const lookOf = (s: GameState, id: string): string => (s.heroes[id]?.awaken === TOP && heroDef(id).awaken.art ? `${id}_awakened` : id);
/** Quality expected at a step. It took the place of hero stars, for both sides. */
const starFor = (step: number): number => (ECO.strength.stars.find(([to]) => step <= to) ?? ECO.strength.stars[ECO.strength.stars.length - 1])[1];
/** Share of the base stats a unit has at a step. */
export const growth = (step: number): number => { const g = ECO.strength; return (g.low + ((g.high - g.low) * (step - 1)) / g.steps) * (0.8 + 0.05 * (starFor(step) - 2)); };
export function heroStats(_s: Pick<GameState, 'heroes'>, h: Hero): Stats {
  const d = heroDef(h.id), g = growth(h.step) * (1 + ECO.awaken.bonus[h.awaken]) * (d.young?.mult[h.awaken] ?? 1) * weaponMult(h.wp), w = h.awaken >= 1 ? d.awaken.stats ?? {} : {};
  return {
    hp: Math.round(d.stats.hp * g * (1 + (w.hp ?? 0))), atk: Math.round(d.stats.atk * g * (1 + (w.atk ?? 0))), def: Math.round(d.stats.def * g * (1 + (w.def ?? 0))),
    spd: Math.round(d.stats.spd + (w.spd ?? 0)), crit: d.stats.crit + (w.crit ?? 0), critDmg: 1.5, hit: w.hit ?? 0, res: w.res ?? 0,
  };
}
export function power(st: Stats): number { return Math.round(st.atk * 2.2 * (1 + Math.min(1, st.crit) * (st.critDmg - 1)) + st.hp * 0.32 + st.def * 3 + st.spd * 12); }
export const teamPower = (s: GameState, team = s.team): number => team.reduce((a, id) => a + power(heroStats(s, s.heroes[id])), 0);

// ---------- weapons ----------
export const WEAPON_MAX = ECO.weapon.cost.length;
/** What a weapon level multiplies health, attack and defence by. */
const weaponMult = (lv: number): number => 1 + ECO.weapon.perLevel * lv;
/** Weapon level of a hero, or of the player for `heir`. */
export const weaponLevel = (s: GameState, id: string): number => (id === 'heir' ? s.heir.wp : s.heroes[id].wp);
const renamed = (s: GameState, id: string): boolean => !!WEAPONS[id]?.after && !!s.flags[WEAPONS[id].after!.flag];
/** Name of the weapon. The heir's changes once the story reaches it. */
export const weaponName = (s: GameState, id: string): string => (renamed(s, id) ? WEAPONS[id].after!.name : WEAPONS[id]?.name ?? '');
export const weaponIcon = (s: GameState, id: string): string => `icons/weapons/${WEAPONS[id]?.after ? `${id}_${renamed(s, id) ? 2 : 1}` : id}`;
/** Effect a weapon has at a level, in the form the battle reads. Empty before it opens. */
export function weaponEffect(id: string, lv: number): NonNullable<UnitSetup['weapon']> {
  const w = WEAPONS[id]; if (!w || lv < ECO.weapon.open) return {};
  const top = lv >= WEAPON_MAX; return { [w.kind]: top ? w.v10 : w.v5, ...(top && w.hp10 ? { undyingHp: w.hp10 } : {}) };
}
/** Raises a weapon one level. Returns why not, or null when done. */
export function upgradeWeapon(s: GameState, id: string): string | null {
  const o = id === 'heir' ? s.heir : s.heroes[id];
  if (o.wp >= WEAPON_MAX) return 'Vũ khí đã ở cấp cao nhất';
  const c = ECO.weapon.cost[o.wp];
  if ((s.bag.tinh_thach ?? 0) < c.tinh_thach) return 'Thiếu Tinh Thạch';
  if (!pay(s, c)) return 'Thiếu Đồng Tiền';
  o.wp++; bump(s, 'weaponUps'); if (o.wp === WEAPON_MAX) bump(s, 'weapon10'); return null;
}

// ---------- summoning ----------
export interface Pull { id: string; r: Rarity; fresh: boolean; note: string }
/** Memory of the Gọi Thần banner: calls since the last SSR, whether the next SSR is the chosen one, and who that is. */
export interface DivineState { pity: number; guaranteed: boolean; featured: string }
type Roll = { id: string; r: Rarity };
const pool = (r: Rarity): string[] => HEROES.filter((h) => h.rarity === r).map((h) => h.id);
/** Pure rule for one Gọi Thường. `pity` counts calls since the last R. */
export function rollCommon(pity: number, rng: Rng): Roll & { pity: number } {
  const c = ECO.summon.common, r: Rarity = rng.next() < c.rates.R || pity + 1 >= c.pity ? 'R' : 'N';
  return { r, id: rng.pick(pool(r)), pity: r === 'R' ? 0 : pity + 1 };
}
/** Pure rule for one Gọi Thần. Used by the game, the rates screen and the tests. */
export function rollDivine(st: DivineState, rng: Rng): Roll & { st: DivineState } {
  const c = ECO.summon.divine;
  if (rng.next() >= c.rates.SSR && st.pity + 1 < c.pity) return { r: 'SR', id: rng.pick(pool('SR')), st: { ...st, pity: st.pity + 1 } };
  const hit = st.guaranteed || rng.chance(c.featuredShare);
  return { r: 'SSR', id: hit ? st.featured : rng.pick(pool('SSR').filter((id) => id !== st.featured)), st: { ...st, pity: 0, guaranteed: !hit } };
}
/** Gọi Thường opens with the first shrine, Gọi Thần with the end of the chapter. */
export const commonOpen = (s: GameState): boolean => s.regions[REGIONS[0].id].done.includes('shrine0');
export const divineOpen = (s: GameState): boolean => s.chapterDone >= 1;
function call(s: GameState, n: number, one: (r: Rng) => Roll): Pull[] {
  return useRng(s, 'summon', (r) => {
    const rolls = Array.from({ length: n }, () => one(r)), out = rolls.map((p) => ({ ...p, ...addHero(s, p.id) }));
    s.summon.total += n; bump(s, 'pulls', n); s.flags.called = true;
    s.summon.history = [...rolls.map((p) => ({ ...p, at: s.day })).reverse(), ...s.summon.history].slice(0, 200);
    autoTeam(s); return out;
  });
}
export function summonCommon(s: GameState, n: number): Pull[] | null {
  if (!commonOpen(s) || !pay(s, { calls: n })) return null;
  return call(s, n, (r) => { const { pity, ...p } = rollCommon(s.summon.common, r); s.summon.common = pity; return p; });
}
export function summonDivine(s: GameState, n: number): Pull[] | null {
  if (!divineOpen(s) || !pay(s, { tokens: n })) return null;
  return call(s, n, (r) => { const { st, ...p } = rollDivine(s.summon.divine, r); s.summon.divine = st; return p; });
}
/** Gọi Thường calls still for sale this month. */
export const callsLeft = (s: GameState): number => ECO.summon.common.buyPerMonth - (s.month.bought.call ?? 0);
/** Buys one Gọi Thường with coins. Returns why not, or null when done. */
export function buyCall(s: GameState): string | null {
  if (callsLeft(s) <= 0) return `Đã mua đủ ${ECO.summon.common.buyPerMonth} lượt tháng này`;
  if (!pay(s, { coins: ECO.summon.common.coins })) return 'Thiếu Đồng Tiền';
  s.month.bought.call = (s.month.bought.call ?? 0) + 1; give(s, { calls: 1 }); return null;
}
/** Turns Linh Ngọc into one Vé Thần. Returns why not, or null when done. */
export function exchangeTicket(s: GameState): string | null { if (!pay(s, { ngoc: ECO.summon.divine.ngoc })) return 'Thiếu Linh Ngọc'; give(s, { tokens: 1 }); return null; }
export function autoTeam(s: GameState): void { for (const id of Object.keys(s.heroes)) if (s.team.length < 5 && !s.team.includes(id)) s.team.push(id); }

// ---------- world ----------
const mapCache = new Map<string, WorldMap>();
export function mapOf(s: GameState, id = s.region): WorldMap {
  const k = `${s.regions[id].seed}:${id}`; let m = mapCache.get(k);
  if (!m) { m = generate(id, s.regions[id].seed, NPCS.filter((n) => n.region === id).map((n) => n.id), EVENTS.filter((e) => e.region === id).map((e) => e.id).slice(0, regionDef(id).sites.event)); mapCache.clear(); mapCache.set(k, m); }
  return m;
}
/** Đại La opens once every nail is out, in any order. */
export const finalOpen = (s: GameState): boolean => s.chapterDone < 1 && REGIONS.every((r) => !!s.regions[r.id]?.nail);
export function enterRegion(s: GameState, id: string): void {
  s.region = id;
  if (!s.regions[id]) {
    const n = regionDef(id).size;
    s.regions[id] = { seed: hashSeed(s.seed, id), seen: '0'.repeat(n * n), restored: '0'.repeat(n * n), done: [], nail: false, roam: [], x: 0, y: 0 };
    const m = mapOf(s, id); s.regions[id].x = m.start.x; s.regions[id].y = m.start.y; reveal(s); spawnRoam(s, 4);
  }
}
export function reveal(s: GameState, r = 2): void { paint(s, 'seen', s.regions[s.region].x, s.regions[s.region].y, r); }
/** Flags live in strings of 0 and 1: compact in the save and quick to read. */
export function paint(s: GameState, k: 'seen' | 'restored', x: number, y: number, r: number): void {
  const R = s.regions[s.region], n = regionDef(s.region).size, a = R[k].split('');
  for (let j = Math.max(0, y - Math.ceil(r)); j <= Math.min(n - 1, y + Math.ceil(r)); j++) for (let i = Math.max(0, x - Math.ceil(r)); i <= Math.min(n - 1, x + Math.ceil(r)); i++) if (Math.hypot(i - x, j - y) <= r + 0.3) a[j * n + i] = '1';
  R[k] = a.join('');
}
export const isRestored = (s: GameState, x: number, y: number, id = s.region): boolean => s.regions[id].restored[y * regionDef(id).size + x] === '1';
export const siteAt = (s: GameState, x: number, y: number): Site | undefined => mapOf(s).sites.find((q) => q.x === x && q.y === y);
export const siteDone = (s: GameState, id: string): boolean => s.regions[s.region].done.includes(id);
export function route(s: GameState, x: number, y: number): ReturnType<typeof findPath> { const R = s.regions[s.region]; return findPath(mapOf(s), R, { x, y }, travel(s), (i) => R.seen[i] === '1'); }
export interface StepResult { days: number; fight?: Roam; site?: Site; report?: Give }
export function step(s: GameState, x: number, y: number): StepResult {
  const R = s.regions[s.region], m = mapOf(s), days = tileCost(m.tiles[y * m.size + x], travel(s));
  if (!Number.isFinite(days) || Math.abs(x - R.x) + Math.abs(y - R.y) !== 1) throw new Error('Bước đi không hợp lệ');
  R.x = x; R.y = y; bump(s, 'steps'); reveal(s);
  const report = passDays(s, days);
  let hit = R.roam.find((q) => q.x === x && q.y === y);
  if (!hit) { moveRoam(s); hit = R.roam.find((q) => q.x === R.x && q.y === R.y); }
  return { days, report, fight: hit, site: siteAt(s, x, y) };
}
export function passDays(s: GameState, d: number): Give | undefined {
  const before = Math.floor((s.day - 1) / 30); s.day += d; bump(s, 'days', d);
  const after = Math.floor((s.day - 1) / 30); if (after === before) return undefined;
  const tiles = Object.values(s.regions).reduce((a, r) => a + r.restored.split('1').length - 1, 0);
  const g: Give = { coins: Math.round(tiles * ECO.month.coinsPerTile * mod(s, 'coins') * (after - before)) };
  if (commonOpen(s) && heirRealm(s) < ECO.summon.common.monthlyUntil) g.calls = ECO.summon.common.monthly * (after - before);
  give(s, g); s.month = { n: after, bought: {}, stats: {}, claimed: [] }; spawnRoam(s, 2); return g;
}
export function spawnRoam(s: GameState, n: number): void {
  const R = s.regions[s.region], m = mapOf(s), d = regionDef(s.region), cap = Math.round(6 * mod(s, 'roam'));
  if (R.nail) n = Math.ceil(n / 2);
  useRng(s, 'map', (r) => { for (let i = 0; i < n * 30 && n > 0 && R.roam.length < cap; i++) { const x = r.int(m.size), y = r.int(m.size), t = m.tiles[y * m.size + x]; if (t === 'mountain' || t === 'river' || siteAt(s, x, y) || isRestored(s, x, y) || Math.hypot(x - R.x, y - R.y) < 4 || R.roam.some((q) => q.x === x && q.y === y)) continue; R.roam.push({ x, y, lead: r.pick(d.enemies), id: r.int(1e9) }); n--; } });
}
function moveRoam(s: GameState): void {
  const R = s.regions[s.region], m = mapOf(s);
  useRng(s, 'map', (r) => { for (const q of R.roam) { const near = Math.hypot(q.x - R.x, q.y - R.y) <= 3; if (!r.chance(near ? 0.45 : 0.3)) continue; const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: q.x + a, y: q.y + b })).filter((p) => p.x >= 0 && p.y >= 0 && p.x < m.size && p.y < m.size && !['mountain', 'river'].includes(m.tiles[p.y * m.size + p.x]) && !siteAt(s, p.x, p.y) && !isRestored(s, p.x, p.y) && !R.roam.some((z) => z.x === p.x && z.y === p.y)); if (!o.length) continue; const p = near ? o.reduce((a, b) => (Math.hypot(b.x - R.x, b.y - R.y) < Math.hypot(a.x - R.x, a.y - R.y) ? b : a)) : r.pick(o); q.x = p.x; q.y = p.y; } });
}
/** Share of the way from start to nail, 0 to 1. Sets encounter levels. */
export function progressAt(m: WorldMap, x: number, y: number): number { const n = m.sites.find((q) => q.id === 'nail')!, dx = n.x - m.start.x, dy = n.y - m.start.y; return Math.max(0, Math.min(1, ((x - m.start.x) * dx + (y - m.start.y) * dy) / (dx * dx + dy * dy))); }
export function levelAt(s: GameState, x: number, y: number): number { const [a, b] = regionDef(s.region).level; return Math.round(a + (b - a) * progressAt(mapOf(s), x, y)); }

// ---------- fights ----------
/** Days one Bế quan takes. A decree can shorten it. */
export const retreatDays = (s: GameState): number => decrees(s).find((d) => d.rest)?.rest ?? CULTIVATION.retreatDays;
export const required = (s: GameState): string[] => mapOf(s).sites.filter((q) => q.type === 'shrine' || q.type === 'landmark').map((q) => q.id);
export const nailReady = (s: GameState): boolean => required(s).every((id) => siteDone(s, id));
export function siteFight(s: GameState, q: Site): FightCtx {
  const d = regionDef(s.region), lv = levelAt(s, q.x, q.y), [a, b, c, e] = d.enemies;
  const base = { id: q.id, region: s.region, level: lv };
  if (q.id === 'shrine0' && s.region === 'phong_chau') return { ...base, kind: 'shrine', title: 'Miếu ven rừng', level: 2, waves: [['binh_dau', 'binh_dau']] };
  if (q.type === 'shrine') return { ...base, kind: 'shrine', title: 'Miếu bị bỏ quên', waves: [[c, d.enemies[3], c]] };
  if (q.type === 'landmark') return { ...base, kind: 'landmark', title: 'Trấn giữ thắng cảnh', level: lv + 1, waves: [[a, c], [b, e, b]] };
  if (q.type === 'nail') return { ...base, kind: 'nail', title: enemyDef(d.boss).name, level: d.level[1], waves: [[d.boss]], hint: enemyDef(d.boss).hint };
  const i = Number(q.id.slice(3)) % 4, o = [d.enemies[i], d.enemies[(i + 1) % 4]];
  return { ...base, kind: 'den', title: `Hang ${enemyDef(o[0]).name}`, waves: lv < 8 ? [[o[0], o[1]], [o[1], o[0], o[1]]] : [[o[0], o[1], o[0]], [o[1], o[0], o[1], o[0]]] };
}
export function roamFight(s: GameState, q: Roam): FightCtx { const lv = Math.max(1, levelAt(s, q.x, q.y) - 1), n = lv < 5 ? 2 : 3; return { kind: 'roam', id: String(q.id), region: s.region, title: `Gặp ${enemyDef(q.lead).name}`, level: lv, waves: [Array.from({ length: n }, (_, i) => (i === 1 ? regionDef(s.region).enemies[(q.id >>> 3) % 4] : q.lead))] }; }
export const PROLOGUE: FightCtx = { kind: 'prologue', id: 'prologue', region: 'phong_chau', title: 'Kho cũ Phong Châu', level: 1, waves: [['ma_cay']] };
export const FINAL: FightCtx = { kind: 'final', id: 'cao_bien', region: 'dai_la', title: 'Bóng Cao Biền', level: 35, waves: [['cao_bien']], hint: enemyDef('cao_bien').hint };
export const DUNGEONS: { id: string; name: string; text: string; glyph: string }[] = [
  { id: 'forge', name: 'Lò Rèn Cổ', text: 'Rơi Tinh Thạch để nâng vũ khí', glyph: '🔨' }, { id: 'awaken', name: 'Vườn Linh Khí', text: 'Rơi nguyên liệu thức tỉnh', glyph: '🌿' }, { id: 'gold', name: 'Kho Đồng Cổ', text: 'Rơi Đồng Tiền', glyph: '🪙' }];
export function dungeonFight(id: string, floor: number): FightCtx { const r = REGIONS[Math.min(2, Math.floor((floor - 1) / 3.4))], e = r.enemies, k = DUNGEONS.findIndex((d) => d.id === id); return { kind: 'dungeon', id: `${id}:${floor}`, region: r.id, title: `${DUNGEONS[k].name}, tầng ${floor}`, level: Math.round(3 + floor * 3.4), waves: [[e[k], e[k + 1], e[k]], [e[3], e[k], e[3]]] }; }
export const towerRule = (f: number): { id: string; text: string } => [{ id: 'none', text: 'Không có luật riêng' }, { id: 'swift', text: 'Địch +25 Tốc' }, { id: 'tough', text: 'Địch +50% giáp' }, { id: 'fury', text: 'Địch +25% công, −20% máu' }][f % 4];
export function towerFight(f: number): FightCtx { const r = REGIONS[Math.min(2, Math.floor((f - 1) / 10))], e = r.enemies, boss = f % 10 === 0; return { kind: 'tower', id: String(f), region: boss && f === 30 ? 'dai_la' : r.id, title: `Tháp Cổ Loa, tầng ${f}`, level: Math.round(2 + f * 1.25), waves: boss ? [[r.boss]] : [[e[f % 4], e[(f + 1) % 4], e[(f + 2) % 4]], [e[(f + 3) % 4], e[f % 4], e[(f + 3) % 4]]], rule: towerRule(f).id, hint: boss ? enemyDef(r.boss).hint : towerRule(f).text }; }
/** The breakthrough waiting for this heir, if the chapter has one. */
export const nextTrial = (s: GameState): (typeof TRIALS)[number] | undefined => TRIALS.find((t) => t.to === heirRealm(s) + 1);
export function trialFight(s: GameState): FightCtx | null { const t = nextTrial(s); return t ? { kind: 'trial', id: REALMS[t.to].id, region: t.after, title: `Đột phá ${REALMS[t.to].name}: ${t.name}`, level: t.level, waves: t.waves, hint: say(s, t.rule), realm: t.to, survive: t.survive, picks: t.allies } : null; }
/** Why the breakthrough is closed, or null when it is open. */
export function trialBlock(s: GameState): string | null {
  const t = nextTrial(s); if (!t) return 'Chương này đã hết đột phá';
  if (s.heir.step < stepOf(t.to - 1, FLOORS)) return `${heirTitle(s)} cần tới ${REALMS[t.to - 1].name} tầng ${FLOORS}`;
  return s.regions[t.after]?.nail ? null : `Cần hạ ${enemyDef(t.boss).name}`;
}

/** Enemy strength knobs, set from the campaign simulation. */
export const TUNE = ECO.enemy;
export function enemySetup(ref: string, lv: number, rule?: string): UnitSetup {
  const d = enemyDef(ref), g = growth(lv) * 1.02, early = lv < 8 ? 0.62 + lv * 0.045 : 1, late = 1 + Math.max(0, lv - 8) * TUNE.late;
  const r = { spd: rule === 'swift' ? 25 : 0, def: rule === 'tough' ? 1.5 : 1, atk: rule === 'fury' ? 1.25 : 1, hp: rule === 'fury' ? 0.8 : 1 };
  return { ref, name: d.name, art: `${d.boss ? 'bosses' : 'enemies'}/${ref}`, level: lv, motion: d.motion, color: d.color, glyph: d.glyph, tags: d.tags, boss: d.boss, roots: d.roots, erase: d.erase, skills: d.skills, scale: d.boss ? 1.65 : 0.92,
    stats: { hp: Math.round(d.stats.hp * g * early * late * r.hp * TUNE.hp), atk: Math.round(d.stats.atk * g * early * late * r.atk * TUNE.atk), def: Math.round(d.stats.def * g * r.def), spd: d.stats.spd + r.spd, crit: d.stats.crit, critDmg: 1.5, hit: Math.max(0, lv - 10) * 0.01, res: Math.max(0, lv - 10) * 0.008 } };
}
export function heroSetup(s: GameState, id: string): UnitSetup {
  const h = s.heroes[id], d = heroDef(id), aw = h.awaken >= 2 ? d.awaken : undefined, top = h.awaken === TOP, lv = ECO.awaken.skillLv[h.awaken];
  const skills = d.skills.map((k) => (top && k.id === d.awaken.ultimate?.id ? d.awaken.ultimate : aw?.skill?.[k.id] ? { ...k, effects: [...(k.effects ?? []), ...aw.skill[k.id]] } : k));
  return { ref: id, name: nameOf(s, id), art: `heroes/${d.awaken.art === 'full' ? lookOf(s, id) : id}`, face: `heroes/${lookOf(s, id)}`, aura: top && d.awaken.art === 'portrait', level: h.step, stats: heroStats(s, h), skills, skillLv: skills.map(() => lv), passives: aw?.passive, weapon: weaponEffect(id, h.wp), tags: [], motion: top ? d.motion : d.young?.motion ?? d.motion, color: d.color, glyph: d.glyph, scale: 1 };
}
export function heirSetup(s: GameState): UnitSetup {
  const lv = s.heir.step * CULTIVATION.heirSteps, g = growth(lv) * weaponMult(s.heir.wp), b = HEIR.stats;
  return { ref: 'heir', name: s.name, art: `heir/${s.gender}`, level: s.heir.step, heir: true, weapon: weaponEffect('heir', s.heir.wp), motion: 'light', color: '#5A67D8', glyph: '🥁', tags: [], scale: 0.9, skills: [HEIR.basic, ...s.heir.skills.map((k) => HEIR.skills.find((q) => q.id === k)!)],
    stats: { hp: Math.round(b.hp * g), atk: Math.round(b.atk * g), def: Math.round(b.def * g), spd: b.spd + heirRealm(s) * 3, crit: b.crit, critDmg: 1.5, hit: 0.1 * heirRealm(s), res: 0 } };
}
export function setupFight(s: GameState, f: FightCtx): BattleSetup { const seed = useRng(s, 'battle', (r) => r.int(2 ** 31)); return { seed, traits: s.heir.traits, rule: f.rule, survive: f.survive, allies: [...(f.team ?? s.team).map((id) => heroSetup(s, id)), heirSetup(s)], waves: f.waves.map((w) => w.map((e) => enemySetup(e, f.level, f.rule))) }; }

export function gainXp(s: GameState, xp: number, team = s.team): Reward['ups'] {
  const ups: Reward['ups'] = [];
  const cap = stepCap(s);
  for (const id of team) { const h = s.heroes[id], from = h.step; h.xp += xp; while (h.step < cap && h.xp >= xpNeed(id, h.step)) { h.xp -= xpNeed(id, h.step); h.step++; } if (h.step >= cap) h.xp = 0; if (h.step > from) ups.push({ id, from, to: h.step }); }
  return ups;
}
const MAP_FIGHTS: FightKind[] = ['roam', 'event', 'den', 'shrine', 'landmark', 'nail'];
/** Average step of the team, what a foe is measured against. */
export const teamStep = (s: GameState, team = s.team): number => team.reduce((a, id) => a + s.heroes[id].step, 0) / Math.max(1, team.length);
/** True when a foe on the map is far above the team. The player may still go in, for a bigger reward. */
export const dangerous = (s: GameState, f: FightCtx): boolean => MAP_FIGHTS.includes(f.kind) && f.level - teamStep(s, f.team) >= ECO.battle.danger.gap;
/** Applies everything a victory gives. Call once per won fight. */
export function win(s: GameState, f: FightCtx, swept = false): Reward {
  const b = ECO.battle, double = !swept && dangerous(s, f), times = double ? b.danger.reward : 1, big = f.kind === 'nail' || f.kind === 'final' ? 3 : f.kind === 'landmark' || f.kind === 'trial' ? 1.6 : 1;
  const g: Give = { coins: Math.round((b.coinsBase + b.coinsPerLevel * f.level) * big) };
  let drops = useRng(s, 'event', (r) => (r.chance(b.stoneChance * mod(s, 'stone')) ? 1 : 0));
  const R = s.regions[s.region], reg = REGIONS.find((r) => r.id === f.region) ?? REGIONS[2];
  const once = (id: string): boolean => { if (R.done.includes(id)) return false; R.done.push(id); return true; };
  const add = (o: Give): void => { for (const [k, v] of Object.entries(o)) g[k] = (g[k] ?? 0) + v; };
  const q = mapOf(s).sites.find((z) => z.id === f.id);
  switch (f.kind) {
    case 'prologue': s.flags.prologue = true; add({ coins: 600 }); break;
    case 'shrine': if (q && once(f.id)) { paint(s, 'restored', q.x, q.y, 4); paint(s, 'seen', q.x, q.y, 5); add({ ngoc: 80, merit: 25, [reg.material]: 4 }); if (f.id === 'shrine0' && s.region === REGIONS[0].id) add({ calls: ECO.summon.common.gift }); drops++; } break;
    case 'den': if (q && once(f.id)) { paint(s, 'restored', q.x, q.y, 2.6); paint(s, 'seen', q.x, q.y, 4); add({ ngoc: 60, merit: 18, [reg.material]: 5, tinh_thach: 3 }); drops++; } break;
    case 'landmark': if (q && once(f.id)) { paint(s, 'restored', q.x, q.y, 4); paint(s, 'seen', q.x, q.y, 5); add({ ngoc: 120, merit: 35, [reg.material]: 6, tinh_thach: 5 }); drops++; } break;
    case 'nail': if (once(f.id)) { R.nail = true; R.restored = '1'.repeat(R.restored.length); R.seen = R.restored; R.roam = []; s.stats.nails = (s.stats.nails ?? 0) + 1; add({ ngoc: 400, tokens: 2, merit: 70, [reg.material]: 14, tinh_thach: 15 }); drops += 2; } break;
    case 'final': if (!s.flags.final) { s.flags.final = true; s.stats.nails = (s.stats.nails ?? 0) + 1; add({ ngoc: 800, tinh_thach: 60 }); drops += 3; } break;
    case 'roam': R.roam = R.roam.filter((z) => String(z.id) !== f.id); add({ merit: 4, [reg.material]: 1, ngoc: 8 }); break;
    case 'trial': if (heirRealm(s) === f.realm! - 1) { s.heir.step++; s.flags[`trait${f.realm}`] = true; gainMerit(s, 0); } break;
    case 'dungeon': { const [id, n] = f.id.split(':'), fl = Number(n), first = fl > s.dungeons[id]; if (first) { s.dungeons[id] = fl; add({ ngoc: 30 }); } if (id === 'forge') drops += 1 + (fl >= 6 ? 1 : 0); if (id === 'awaken') add({ [reg.material]: 3 + Math.floor(fl / 3) }); if (id === 'gold') add({ coins: 900 + fl * 320 }); bump(s, 'dungeons'); break; }
    case 'tower': if (Number(f.id) === s.tower + 1) { s.tower++; s.stats.tower = s.tower; add({ ngoc: s.tower % 10 === 0 ? 150 : 40, tinh_thach: 4 }); } break;
    case 'event': break;
  }
  if (drops) add({ tinh_thach: drops * ECO.weapon.stones });
  // Calls and tickets are counted gifts, so they stay as they are.
  if (double) for (const k of Object.keys(g)) if (k !== 'calls' && k !== 'tokens') g[k] *= times;
  if (g.merit) { g.merit = gainMerit(s, g.merit); if (!g.merit) delete g.merit; } give(s, { ...g, merit: 0 });
  const xp = Math.round((b.xpBase + b.xpPerLevel * f.level) * big * mod(s, 'xp') * (f.kind === 'prologue' ? 2 : 1)) * times, ups = gainXp(s, xp, f.team);
  bump(s, 'wins');
  return { give: g, xp, ups, double };
}
// ---------- sweeping ----------
/** Pure rule for one relic roll. `dry` counts sweeps of this stage since the last relic. */
export const rollRelic = (dry: number, r: Rng): boolean => r.next() < ECO.sweep.chance || dry + 1 >= ECO.sweep.pity;
const stageOf = (s: GameState, site: string): string => `${s.region}:${site}`;
/** Heroes whose relics this stage drops, empty when the site is not a stage. */
export const stageHeroes = (s: GameState, site: string): string[] => STAGES[stageOf(s, site)] ?? [];
export const canSweep = (s: GameState, site: string): boolean => stageHeroes(s, site).length > 0 && siteDone(s, site);
/** Sweeps until a relic is certain, counting the next one. */
export const sweepLeft = (s: GameState, site: string): number => ECO.sweep.pity - (s.sweeps[stageOf(s, site)] ?? 0);
/** Takes the rewards of a won stage again without fighting. Costs a day. Null when the stage is not won yet. */
export function sweep(s: GameState, site: string): (Reward & { report?: Give }) | null {
  if (!canSweep(s, site)) return null;
  const c = ECO.sweep, k = stageOf(s, site), q = mapOf(s).sites.find((z) => z.id === site)!, r = win(s, siteFight(s, q), true);
  const more: Give = { [regionDef(s.region).material]: c.materials };
  const id = useRng(s, 'event', (z) => (rollRelic(s.sweeps[k] ?? 0, z) ? z.pick(STAGES[k]) : null));
  s.sweeps[k] = id ? 0 : (s.sweeps[k] ?? 0) + 1; if (id) more[`shard:${id}`] = c.relics;
  give(s, more); bump(s, 'sweeps'); const report = passDays(s, c.days);
  return { ...r, give: { ...r.give, ...more }, report };
}
export const chestPrice = (s: GameState): number => price(s, ECO.chest.coins);
/** Opens one Rương Văn Lang. Null when coins run short. */
export function openChest(s: GameState): Give | null {
  if (!pay(s, { coins: chestPrice(s) })) return null;
  const g = useRng(s, 'event', (r): Give => { let x = r.next(); const it = ECO.chest.loot.find((l) => (x -= l.p) < 0) ?? ECO.chest.loot[0]; return { [it.kind === 'relic' ? `shard:${r.pick(HEROES).id}` : r.pick(REGIONS).material]: it.n }; });
  give(s, g); bump(s, 'chests'); return g;
}

/** Losing costs a day. On the map the team wakes at the nearest restored shrine, or where it first came in. A failed breakthrough costs nothing at all. */
export function lose(s: GameState, f: FightCtx): void { bump(s, 'losses'); if (f.kind === 'prologue' || f.kind === 'trial') return; passDays(s, 1); if (MAP_FIGHTS.includes(f.kind)) retreatToShrine(s); if (f.kind === 'roam') { const R = s.regions[s.region]; R.roam = R.roam.filter((q) => String(q.id) !== f.id); } }
function retreatToShrine(s: GameState): void {
  const R = s.regions[s.region], m = mapOf(s), to = m.sites.filter((q) => q.type === 'shrine' && R.done.includes(q.id)).sort((a, b) => Math.hypot(a.x - R.x, a.y - R.y) - Math.hypot(b.x - R.x, b.y - R.y))[0] ?? m.start;
  R.x = to.x; R.y = to.y; R.roam = R.roam.filter((q) => q.x !== to.x || q.y !== to.y); reveal(s);
}
/** Takes the talent of the breakthrough just won. It is final. */
export function pickTrait(s: GameState, id: string): void { const t = pendingTrait(s); if (!t) return; s.heir.traits.push(id); s.flags[`trait${t}`] = false; }
export const pendingTrait = (s: GameState): number => TRIALS.find((t) => s.flags[`trait${t.to}`])?.to ?? 0;

// ---------- events, NPCs, shop, goals ----------
export function eventDef(id: string): (typeof EVENTS)[number] { return EVENTS.find((e) => e.id === id)!; }
export function eventFight(s: GameState, id: string, choice: number): FightCtx | null { const f: Fight | undefined = eventDef(id).choices[choice].fight; return f ? { kind: 'event', id, choice, region: s.region, title: eventDef(id).title, level: f.level, waves: f.waves } : null; }
export function resolveEvent(s: GameState, id: string, choice: number): { give: Give; result: string; report?: Give } | null {
  const c = eventDef(id).choices[choice], R = s.regions[s.region], key = `event_${id}`;
  if (R.done.includes(key) || !canPay(s, c.need) || (c.cost && !pay(s, c.cost))) return null;
  R.done.push(key); const report = c.days ? passDays(s, c.days) : undefined; give(s, c.give); bump(s, 'events');
  const q = mapOf(s).sites.find((z) => z.id === key); if (q) paint(s, 'restored', q.x, q.y, 1);
  return { give: c.give, result: c.result, report };
}
export function relation(s: GameState, id: string): number { return s.npcs[id]?.rel ?? 0; }
export const FRIEND = 60;
export function changeRel(s: GameState, id: string, d: number): number { const n = (s.npcs[id] ??= { rel: 0, asked: -1 }), was = n.rel >= FRIEND; n.rel = Math.max(-100, Math.min(100, n.rel + d)); if (!was && n.rel >= FRIEND) s.stats.friends = (s.stats.friends ?? 0) + 1; return n.rel; }
export function talk(s: GameState, id: string): number { const n = (s.npcs[id] ??= { rel: 0, asked: -1 }); if (s.flags[`talk_${id}_${s.month.n}`]) return 0; s.flags[`talk_${id}_${s.month.n}`] = true; void n; changeRel(s, id, 10); return 10; }
export function helpNpc(s: GameState, id: string): Give | null { const d = NPCS.find((q) => q.id === id)!, n = (s.npcs[id] ??= { rel: 0, asked: -1 }); if (n.asked === s.month.n || !pay(s, { [d.request.mat]: d.request.n })) return null; n.asked = s.month.n; give(s, d.request.give); changeRel(s, id, 25); return d.request.give; }
/** Buys one item. Returns why not, or null when done. */
export function buy(s: GameState, id: string): string | null { const it = ECO.shop.find((q) => q.id === id)!; if ((s.month.bought[id] ?? 0) >= it.perMonth) return 'Hết hàng tháng này'; if (!pay(s, { coins: price(s, it.coins) })) return 'Thiếu Đồng Tiền'; s.month.bought[id] = (s.month.bought[id] ?? 0) + 1; give(s, it.give); return null; }
export const taskReady = (s: GameState, g: Goal): boolean => !s.month.claimed.includes(g.id) && (s.month.stats[g.stat] ?? 0) >= g.n;
export const achReady = (s: GameState, g: Goal): boolean => !s.achieved.includes(g.id) && (s.stats[g.stat] ?? 0) >= g.n;
export function claim(s: GameState, kind: 'task' | 'ach', id: string): Give | null { const g = (kind === 'task' ? TASKS : ACHIEVEMENTS).find((q) => q.id === id)!; if (!(kind === 'task' ? taskReady : achReady)(s, g)) return null; (kind === 'task' ? s.month.claimed : s.achieved).push(id); give(s, g.give); return g.give; }
/** Bế quan: a few quiet days that turn into cultivation for the heir. */
export function retreat(s: GameState, days = retreatDays(s)): { report?: Give; merit: number } { const report = passDays(s, days), merit = gainMerit(s, Math.floor(days / retreatDays(s)) * CULTIVATION.retreatMerit); return { report, merit }; }

/** The one thing the player should do next. Always has an answer. */
export function objective(s: GameState): { text: string; site?: string; region?: string } {
  const R = s.regions[s.region], d = regionDef(s.region), names: Record<string, string> = { shrine: 'Khôi phục miếu', landmark: 'Giải cứu thắng cảnh' };
  if (commonOpen(s) && (!s.flags.story_c6 || (!s.flags.called && s.bag.calls > 0))) return { text: `Tới đài trống gọi anh linh${s.bag.calls > 0 ? ` (tặng ${s.bag.calls} lượt)` : ''}`, site: 'altar' };
  const next = REGIONS.find((r) => !s.regions[r.id]?.nail);
  // The map is open, but the suggestion keeps the chapter's order.
  if (!R.nail && next && next.id !== s.region) return { text: `Nên tới ${next.name} trước`, region: next.id };
  if (!R.nail) { const q = mapOf(s).sites.filter((z) => required(s).includes(z.id) && !R.done.includes(z.id)).sort((a, b) => progressAt(mapOf(s), a.x, a.y) - progressAt(mapOf(s), b.x, b.y))[0]; if (q) return { text: names[q.type], site: q.id }; return { text: `Nhổ đinh long mạch: ${enemyDef(d.boss).name}`, site: 'nail' }; }
  if (!R.decree && DECREES[s.region]) return { text: 'Ban sắc phong cho vùng này', site: 'nail' };
  if (nextTrial(s) && s.regions[nextTrial(s)!.after]?.nail) return { text: trialBlock(s) ? `Tu luyện tới ${REALMS[heirRealm(s)].name} tầng ${FLOORS} để đột phá` : `Đột phá ${REALMS[heirRealm(s) + 1].name} (mục ${heirTitle(s)})` };
  if (next) return { text: `Lên đường tới ${next.name}`, region: next.id };
  return { text: s.flags.final ? 'Đất nước đã có màu. Hoàn thành Danh Lục.' : 'Tới Đại La, đối mặt bóng Cao Biền' };
}
