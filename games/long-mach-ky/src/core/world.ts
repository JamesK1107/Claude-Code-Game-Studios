import { Rng, hashSeed } from './rng';
import { regionDef, type RegionDef, type Terrain } from './config';

export type SiteType = 'village' | 'market' | 'shrine' | 'altar' | 'dungeon' | 'den' | 'nail' | 'landmark' | 'event' | 'npc';
export interface Site { id: string; type: SiteType; x: number; y: number; ref?: string }
export interface WorldMap { region: string; size: number; tiles: Terrain[]; height: number[]; sites: Site[]; start: { x: number; y: number }; attempts: number }
export const COST: Record<Terrain, number> = { road: 1, plain: 1, forest: 2, hill: 2, river: 3, mountain: Infinity };
export interface Travel { chanDat?: boolean; river?: number; flight?: boolean }
export function tileCost(t: Terrain, tr: Travel = {}): number {
  if (tr.flight) return 1;
  if (t === 'mountain') return Infinity;
  if (t === 'river') return tr.river ?? COST.river;
  return tr.chanDat && (t === 'forest' || t === 'hill') ? 1 : COST[t];
}
function noise(size: number, rng: Rng, cell: number): number[] {
  const n = Math.ceil(size / cell) + 2;
  const g = Array.from({ length: n * n }, () => rng.next());
  const out: number[] = [];
  const s = (t: number): number => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / cell, fy = y / cell, ix = Math.floor(fx), iy = Math.floor(fy), u = s(fx - ix), v = s(fy - iy);
    const a = g[iy * n + ix], b = g[iy * n + ix + 1], c = g[(iy + 1) * n + ix], d = g[(iy + 1) * n + ix + 1];
    out.push((a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v);
  }
  return out;
}
/** Marks the top share of a field, so each region gets the terrain mix its data asks for. */
function top(field: number[], share: number): boolean[] { const cut = [...field].sort((a, b) => b - a)[Math.floor(field.length * share)] ?? Infinity; return field.map((v) => v > cut); }

export function generate(regionId: string, seed: number, npcIds: string[], eventIds: string[]): WorldMap {
  const def = regionDef(regionId);
  for (let attempt = 1; attempt <= 40; attempt++) {
    const map = build(def, hashSeed(seed, regionId, attempt), npcIds, eventIds, attempt);
    if (map && reachable(map)) return map;
  }
  throw new Error(`Không tạo được bản đồ ${regionId} với seed ${seed}`);
}
function build(def: RegionDef, seed: number, npcIds: string[], eventIds: string[], attempts: number): WorldMap | null {
  const rng = new Rng(seed), n = def.size, at = (x: number, y: number): number => y * n + x;
  const h = noise(n, rng, 5), w = noise(n, rng, 6), f = noise(n, rng, 3.5);
  const ridge = w.map((v) => -Math.abs(v - 0.5));
  const mount = top(h, def.terrain.mountain), hill = top(h, def.terrain.mountain + def.terrain.hill), river = top(ridge, def.terrain.river), forest = top(f, def.terrain.forest + 0.05);
  const tiles: Terrain[] = h.map((_, i) => (mount[i] ? 'mountain' : river[i] ? 'river' : hill[i] ? 'hill' : forest[i] ? 'forest' : 'plain'));
  const start = { x: 2, y: n - 3 }, nail = { x: n - 4, y: 3 };
  const clear = (x: number, y: number, r: number): void => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n) tiles[at(X, Y)] = 'plain'; } };
  clear(start.x, start.y, 1); clear(nail.x, nail.y, 1);
  const sites: Site[] = [];
  const far = (x: number, y: number, d: number): boolean => sites.every((s) => Math.max(Math.abs(s.x - x), Math.abs(s.y - y)) >= d) && Math.hypot(x - start.x, y - start.y) >= 1.5;
  /** Places a site at a share of the way from start to nail, with sideways spread. */
  const put = (type: SiteType, id: string, along: [number, number], d: number, ref?: string): boolean => {
    for (let i = 0; i < 260; i++) {
      const t = rng.range(...along), side = rng.range(-0.62, 0.62) * n * (1 - Math.abs(t - 0.5));
      const x = Math.round(start.x + (nail.x - start.x) * t + side * 0.7), y = Math.round(start.y + (nail.y - start.y) * t + side * 0.7);
      if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1 || !far(x, y, d)) continue;
      const T = tiles[at(x, y)]; if (T === 'mountain' || T === 'river') continue;
      sites.push({ id, type, x, y, ref }); return true;
    }
    return false;
  };
  sites.push({ id: 'nail', type: 'nail', x: nail.x, y: nail.y });
  let ok = put('shrine', 'shrine0', [0.08, 0.16], 2) && put('village', 'village', [0.16, 0.28], 3) && put('altar', 'altar', [0.18, 0.34], 2) && put('market', 'market', [0.3, 0.55], 3) && put('dungeon', 'dungeon', [0.35, 0.65], 3) && put('landmark', 'landmark', [0.6, 0.8], 3);
  for (let i = 1; i < def.sites.shrine; i++) ok &&= put('shrine', `shrine${i}`, [0.3 + (0.5 * i) / def.sites.shrine, 0.55 + (0.35 * i) / def.sites.shrine], 3);
  for (let i = 0; i < def.sites.den; i++) ok &&= put('den', `den${i}`, [0.18 + (0.62 * i) / def.sites.den, 0.34 + (0.62 * i) / def.sites.den], 2);
  npcIds.forEach((id, i) => { ok &&= put('npc', `npc_${id}`, [0.12 + i * 0.4, 0.4 + i * 0.35], 2, id); });
  eventIds.forEach((id) => { ok &&= put('event', `event_${id}`, [0.08, 0.95], 2, id); });
  if (!ok) return null;
  const map: WorldMap = { region: def.id, size: n, tiles, height: h, sites, start, attempts };
  // A road links the main stops, so the critical path is always walkable and readable.
  const stops = [start, ...['shrine0', 'village', 'market', 'landmark', 'nail'].map((id) => sites.find((s) => s.id === id)!)];
  for (let i = 1; i < stops.length; i++) {
    const p = findPath(map, stops[i - 1], stops[i], {}, undefined, (t) => (t === 'mountain' ? 14 : t === 'river' ? 6 : t === 'road' ? 0.6 : COST[t]));
    for (const c of p?.path ?? []) tiles[at(c.x, c.y)] = 'road';
  }
  return map;
}
/** Every site can be walked to from the start. A flood fill, since this runs on each map the generator tries. */
export function reachable(map: WorldMap): boolean {
  const n = map.size, seen = new Uint8Array(n * n), stack = [map.start.y * n + map.start.x]; seen[stack[0]] = 1;
  while (stack.length) { const i = stack.pop()!, x = i % n, y = (i / n) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, v = Y * n + X; if (X < 0 || Y < 0 || X >= n || Y >= n || seen[v] || map.tiles[v] === 'mountain') continue; seen[v] = 1; stack.push(v); } }
  return map.sites.every((s) => seen[s.y * n + s.x] === 1);
}

export interface PathResult { path: { x: number; y: number }[]; days: number }
export function findPath(map: WorldMap, a: { x: number; y: number }, b: { x: number; y: number }, tr: Travel = {}, known?: (i: number) => boolean, costFn?: (t: Terrain) => number): PathResult | null {
  const n = map.size, S = a.y * n + a.x, T = b.y * n + b.x;
  const dist = new Float64Array(n * n).fill(Infinity), prev = new Int32Array(n * n).fill(-1), done = new Uint8Array(n * n);
  dist[S] = 0;
  const cost = costFn ?? ((t: Terrain) => tileCost(t, tr));
  for (;;) {
    let u = -1, best = Infinity;
    for (let i = 0; i < dist.length; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u < 0 || u === T) break;
    done[u] = 1;
    const x = u % n, y = (u / n) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
      const v = Y * n + X; if (known && !known(v)) continue;
      const c = best + cost(map.tiles[v]); if (c < dist[v]) { dist[v] = c; prev[v] = u; }
    }
  }
  if (!Number.isFinite(dist[T])) return null;
  const path: { x: number; y: number }[] = [];
  for (let i = T; i !== S; i = prev[i]) path.unshift({ x: i % n, y: (i / n) | 0 });
  return { path, days: dist[T] };
}
