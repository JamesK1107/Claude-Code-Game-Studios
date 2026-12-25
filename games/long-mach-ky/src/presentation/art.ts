import * as THREE from 'three';
import { HEROES, ENEMIES } from '../core/content';
import { CAST, NPCS, REGIONS } from '../core/config';
import scales from '../../data/art_scale.json';

/** One delivered image. px, py: pivot as a share of the canvas. k: extra scale for characters drawn off the contract canvas. */
export interface ArtEntry { u: string; w: number; h: number; px: number; py: number; k?: number; nine?: number[]; face?: 'left' | 'right'; draft?: number }
export interface Sprite { tex: THREE.Texture; px: number; py: number; k: number; aspect: number; real: boolean; face?: 'left' | 'right' }
/** The picture a key ends up showing. from: the delivered key it came from, or null for a stand-in. */
export interface Look { key: string; url: string; from: string | null; px: number; py: number; k: number; aspect: number; face?: 'left' | 'right' }
/** How tall a character is drawn next to an adult, by art folder such as `heroes/thanh_giong`. Looks only: battle rules never read it. */
export const artScale = (base: string): number => (scales as Record<string, number>)[base] ?? 1;

const info = new Map<string, { color: string; glyph: string; name: string }>();
for (const h of HEROES) info.set(h.id, h);
for (const e of ENEMIES) info.set(e.id, e);
for (const n of NPCS) info.set(n.id, { color: '#8B7355', glyph: n.glyph, name: n.name });
for (const c of CAST) info.set(c.id, c);
info.set('male', { color: '#5A67D8', glyph: '🥁', name: 'Hoàng tự' }); info.set('female', { color: '#B794F4', glyph: '🥁', name: 'Hoàng tự' });
const SITE_GLYPH: Record<string, string> = { village: '🏘️', market: '🏮', shrine: '🛖', altar: '🥁', dungeon: '🕳️', den: '💀', nail: '📍', landmark: '🏞️', village_dike: '🧱', village_wharf: '⚓', village_both: '⛩️' };
const PROP_GLYPH: Record<string, string> = { tree_a: '🌳', tree_b: '🌴', bush: '🌿', rock_a: '🪨', rock_b: '🪨', grass: '🌱', flower: '🌸', lantern: '🏮', boat: '🛶', sign: '🪧' };

export function shade(hex: string, f: number): string { const c = new THREE.Color(hex); if (f > 0) c.lerp(new THREE.Color('#fff'), f); else c.lerp(new THREE.Color('#1B1A26'), -f); return `#${c.getHexString()}`; }

/** Neutral stand-in figures: right size, right pivot, clearly labelled as temporary. */
function drawFigure(c: CanvasRenderingContext2D, S: number, id: string, pose: string, boss: boolean): void {
  const i = info.get(id) ?? { color: '#888', glyph: '?', name: id }, u = S / 100, ground = boss ? 93.75 : 93.75;
  c.save(); c.translate(50 * u, ground * u); c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 1.6 * u; c.strokeStyle = '#1B1A26';
  const lean = { idle: 0, ready: -0.14, attack: 0.26, cast: -0.04, hit: -0.3, down: 0 }[pose] ?? 0, drop = pose === 'down' ? 22 : pose === 'ready' ? 4 : 0;
  c.rotate(lean); const wide = boss ? 1.35 : 1;
  const limb = (x0: number, y0: number, x1: number, y1: number, w: number, f: string): void => { c.lineWidth = (w + 2.4) * u; c.strokeStyle = '#1B1A26'; c.beginPath(); c.moveTo(x0 * u, y0 * u); c.lineTo(x1 * u, y1 * u); c.stroke(); c.lineWidth = w * u; c.strokeStyle = f; c.stroke(); };
  const dark = shade(i.color, -0.35), lite = shade(i.color, 0.45), step = pose === 'attack' ? 9 : 4;
  limb(-5 * wide, -30 + drop, (-6 - step) * wide, 0, 7 * wide, dark); limb(5 * wide, -30 + drop, (6 + step) * wide, 0, 7 * wide, dark);
  const arm = { idle: [12, -34, -12, -34], ready: [-14, -58, -18, -46], attack: [32, -50, 14, -44], cast: [18, -76, -18, -76], hit: [-16, -62, -20, -50], down: [16, -8, -16, -8] }[pose] ?? [12, -34, -12, -34];
  limb(-9 * wide, -52 + drop, arm[2] * wide, arm[3], 6 * wide, dark);
  c.lineWidth = 1.6 * u; c.strokeStyle = '#1B1A26'; c.fillStyle = i.color;
  c.beginPath(); c.moveTo(-11 * wide * u, (-58 + drop) * u); c.lineTo(11 * wide * u, (-58 + drop) * u); c.lineTo(15 * wide * u, (-24 + drop) * u); c.lineTo(-15 * wide * u, (-24 + drop) * u); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(27,26,38,.22)'; c.beginPath(); c.moveTo(2 * u, (-57 + drop) * u); c.lineTo(10.5 * wide * u, (-57 + drop) * u); c.lineTo(14 * wide * u, (-25 + drop) * u); c.lineTo(5 * u, (-25 + drop) * u); c.fill();
  c.fillStyle = boss || pose === 'x' ? lite : '#F7D9BE'; if (ENEMIES.some((e) => e.id === id)) c.fillStyle = lite;
  c.beginPath(); c.ellipse(0, (-69 + drop) * u, 11 * wide * u, 12 * u, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = shade(i.color, -0.6); c.beginPath(); c.ellipse(-1 * u, (-75 + drop) * u, 11.5 * wide * u, 8 * u, -0.1, Math.PI, 7); c.fill(); c.stroke();
  c.fillStyle = '#1B1A26'; for (const x of [1, 7]) { c.beginPath(); c.ellipse(x * wide * u, (-68 + drop) * u, 1.4 * u, pose === 'hit' || pose === 'down' ? 0.5 * u : 2.4 * u, 0, 0, 7); c.fill(); }
  limb(9 * wide, -52 + drop, arm[0] * wide, arm[1], 6 * wide, lite);
  c.font = `${(boss ? 22 : 17) * u}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(i.glyph, 0, (-41 + drop) * u);
  if (pose === 'attack' || pose === 'cast') { c.font = `${13 * u}px serif`; c.fillText(i.glyph, arm[0] * wide * u, (arm[1] - 6) * u); }
  c.restore();
}
function rand(seed: string): () => number { let h = 7; for (const x of seed) h = (Math.imul(h, 31) + x.charCodeAt(0)) >>> 0; return () => { h = (Math.imul(h ^ (h >>> 15), 2246822519) + 1) >>> 0; return h / 4294967296; }; }
function ridge(c: CanvasRenderingContext2D, W: number, H: number, y: number, amp: number, col: string, r: () => number, karst = false): void { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); let x = 0; c.lineTo(0, y); while (x < W) { const w = W * (karst ? 0.05 + r() * 0.06 : 0.12 + r() * 0.14), t = y - amp * (0.4 + r() * 0.6); if (karst) { c.bezierCurveTo(x + w * 0.1, t, x + w * 0.25, t, x + w * 0.5, t); c.bezierCurveTo(x + w * 0.8, t, x + w * 0.9, y, x + w, y - amp * 0.1); } else c.quadraticCurveTo(x + w / 2, t * 2 - y, x + w, y - amp * 0.1 * r()); x += w; } c.lineTo(W, H); c.fill(); }
function drawBackdrop(c: CanvasRenderingContext2D, W: number, H: number, region: string, layer: string): void {
  const p = REGIONS.find((r) => r.id === region)?.palette ?? { ground: '#7A6A9A', forest: '#4C3F6E', hill: '#5B4E85', river: '#8F7BC0', mountain: '#3B3158', sky: '#C9B8E8', fog: '#E3D9F5', road: '#A99BC9' }, r = rand(region + layer), karst = region === 'hai_mon' || region === 'dai_la';
  if (layer === 'far') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(p.sky, -0.12)); g.addColorStop(0.65, p.fog); g.addColorStop(1, p.ground); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(W * 0.7, H * 0.22, H * 0.09, 0, 7); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(r() * W, H * (0.12 + r() * 0.25), W * 0.08, H * 0.022, 0, 0, 7); c.fill(); } ridge(c, W, H, H * 0.62, H * 0.3, shade(p.mountain, 0.5), r, karst); ridge(c, W, H, H * 0.7, H * 0.2, shade(p.forest, 0.45), r, karst); }
  if (layer === 'mid') { ridge(c, W, H, H * 0.76, H * 0.16, shade(p.forest, 0.18), r); for (let i = 0; i < 26; i++) { const x = i < 13 ? r() * W * 0.3 : W - r() * W * 0.3, y = H * (0.7 + r() * 0.12), h = H * (0.14 + r() * 0.14); c.fillStyle = shade(p.hill, -0.3); c.fillRect(x - 3, y - h, 6, h); c.fillStyle = shade(p.forest, r() * 0.25); c.beginPath(); c.ellipse(x, y - h, h * 0.28, h * 0.38, 0, 0, 7); c.fill(); } }
  if (layer === 'near') { c.fillStyle = shade(p.forest, -0.5); for (let i = 0; i < 40; i++) { const x = i < 20 ? r() * W * 0.22 : W - r() * W * 0.22, h = H * (0.08 + r() * 0.2); c.beginPath(); c.moveTo(x - 9, H); c.quadraticCurveTo(x + (r() - 0.5) * 60, H - h, x + (r() - 0.5) * 90, H - h * 1.1); c.quadraticCurveTo(x + 6, H - h * 0.6, x + 12, H); c.fill(); } }
}
function drawTerrain(c: CanvasRenderingContext2D, S: number, region: string, t: string): void {
  const p = REGIONS.find((r) => r.id === region)!.palette, r = rand(region + t), base = { plain: p.ground, road: p.road, forest: shade(p.forest, 0.25), hill: p.hill, river: p.river, mountain: p.mountain }[t] ?? p.ground;
  c.fillStyle = base; c.fillRect(0, 0, S, S);
  const blob = (x: number, y: number, a: number, b: number, col: string): void => { c.fillStyle = col; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { c.beginPath(); c.ellipse(x + dx, y + dy, a, b, 0, 0, 7); c.fill(); } };
  for (let i = 0; i < 16; i++) blob(r() * S, r() * S, S * (0.03 + r() * 0.07), S * (0.02 + r() * 0.03), shade(base, i % 2 ? 0.16 : -0.09));
  if (t === 'river') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = S / 60; for (let i = 0; i < 7; i++) { const x = r() * S * 0.7, y = r() * S; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + S * 0.08, y - S * 0.03, x + S * 0.17, y); c.stroke(); } }
}
function drawGlyph(c: CanvasRenderingContext2D, W: number, H: number, g: string, size: number, y: number): void { c.font = `${size}px serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#222'; c.fillText(g, W / 2, y); }

function placeholder(key: string): { cv: HTMLCanvasElement; px: number; py: number } {
  const p = key.split('/'), cv = document.createElement('canvas'), last = p[p.length - 1]; let W = 256, H = 256, px = 0.5, py = 1;
  const ctx = (w: number, h: number): CanvasRenderingContext2D => { W = cv.width = w; H = cv.height = h; return cv.getContext('2d')!; };
  const id = p[0] === 'heir' ? p[1] : p[1]?.replace('_awakened', '') ?? '';
  if (['heroes', 'enemies', 'bosses', 'heir', 'npcs', 'cast'].includes(p[0])) {
    if (last === 'portrait' || last === 'card') { const c = ctx(320, 480), col = info.get(id)?.color ?? '#888', g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `${shade(col, 0.5)}00`); g.addColorStop(1, `${shade(col, 0.2)}`); c.save(); c.translate(-70, 42); drawFigure(c, 460, id, 'idle', p[0] === 'bosses'); c.restore(); }
    else if (last === 'icon') { const c = ctx(128, 128), col = info.get(id)?.color ?? '#888'; c.fillStyle = shade(col, 0.62); c.fillRect(0, 0, W, H); c.save(); c.translate(-64, -30); drawFigure(c, 256, id, 'idle', false); c.restore(); }
    else if (last.startsWith('map_')) { drawFigure(ctx(192, 192), 192, id, 'idle', false); py = 0.9375; }
    else { const S = p[0] === 'bosses' ? 512 : 384, c = ctx(S, S); drawFigure(c, S, id, last, p[0] === 'bosses'); py = 0.9375; }
  } else if (p[0] === 'battle_bg') drawBackdrop(ctx(960, 405), 960, 405, p[1], last);
  else if (p[0] === 'map' && p[2] === 'terrain') drawTerrain(ctx(128, 128), 128, p[1], last);
  else if (p[0] === 'map') { const c = ctx(160, 160), site = p[2] === 'sites'; if (site) { c.fillStyle = 'rgba(250,246,236,.95)'; c.strokeStyle = '#1B1A26'; c.lineWidth = 4; c.beginPath(); c.ellipse(80, 138, 54, 14, 0, 0, 7); c.fill(); c.stroke(); } if (last.startsWith('village_')) drawGlyph(c, 160, 160, SITE_GLYPH.village, 60, 78); drawGlyph(c, 160, 160, (site ? SITE_GLYPH : PROP_GLYPH)[last] ?? '❔', last.startsWith('village_') ? 60 : site ? 96 : 104, site ? 132 : 134); py = site ? 0.9 : 0.94; }
  else if (key === 'key/title' || key === 'key/summon_scene' || p[0] === 'story') { const c = ctx(960, 405), R = ({ prologue_storehouse: 'dai_la', museum: 'dai_la', nail_long_bien: 'long_bien', market_long_bien: 'long_bien', lake: 'long_bien', nail_hai_mon: 'hai_mon', hai_mon_shore: 'hai_mon', ancestors: 'hai_mon', dai_la_fall: 'dai_la', summon_scene: 'dai_la' } as Record<string, string>)[last] ?? 'phong_chau'; for (const l of ['far', 'mid']) drawBackdrop(c, 960, 405, R, l); if (last === 'summon_scene' || last === 'prologue_storehouse') { c.fillStyle = 'rgba(27,20,46,.72)'; c.fillRect(0, 0, W, H); drawDrum(c, 480, 210, 130); } }
  else { const c = ctx(96, 96); drawGlyph(c, 96, 96, '❔', 60, 70); }
  return { cv, px, py };
}
/** Bronze drum face: a fourteen-rayed star inside rings. */
export function drawDrum(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.save(); c.translate(x, y); const g = c.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r); g.addColorStop(0, '#F6CF7A'); g.addColorStop(1, '#9A6320'); c.fillStyle = g; c.strokeStyle = '#1B1A26'; c.lineWidth = r * 0.04; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(60,34,8,.65)'; c.lineWidth = r * 0.02; for (const q of [0.92, 0.8, 0.62, 0.5]) { c.beginPath(); c.arc(0, 0, r * q, 0, 7); c.stroke(); }
  for (let i = 0; i < 36; i++) { c.save(); c.rotate((i * Math.PI) / 18); c.beginPath(); c.moveTo(-r * 0.05, -r * 0.81); c.lineTo(0, -r * 0.91); c.lineTo(r * 0.05, -r * 0.81); c.stroke(); c.restore(); }
  for (let i = 0; i < 10; i++) { c.save(); c.rotate((i * Math.PI) / 5); c.translate(0, -r * 0.71); c.beginPath(); c.moveTo(-r * 0.11, 0); c.lineTo(r * 0.02, -r * 0.02); c.lineTo(-r * 0.02, -r * 0.07); c.lineTo(r * 0.06, -r * 0.01); c.lineTo(r * 0.13, 0); c.stroke(); c.restore(); }
  c.fillStyle = '#FFE8AE'; c.beginPath(); for (let i = 0; i < 28; i++) { const a = (i * Math.PI) / 14, q = i % 2 ? 0.17 : 0.44; c.lineTo(Math.sin(a) * r * q, -Math.cos(a) * r * q); } c.closePath(); c.fill(); c.stroke(); c.restore();
}

/** Where to look next when an image has not been delivered yet. Partial sets still look right. */
export function fallbacks(key: string): string[] {
  const out = [key], p = key.split('/'), last = p[p.length - 1], dir = p.slice(0, -1).join('/');
  if (['ready', 'attack', 'cast', 'hit', 'down'].includes(last)) { if (last === 'ready') out.push(`${dir}/cast`); if (last === 'cast') out.push(`${dir}/attack`); if (last === 'attack') out.push(`${dir}/cast`); out.push(`${dir}/idle`); }
  if (last === 'icon') out.push(`${dir}/portrait`, `${dir}/idle`);
  if (last === 'card') out.push(`${dir}/portrait`, `${dir}/idle`);
  if (last === 'portrait') out.push(`${dir}/idle`);
  if (last === 'map_back') out.push(`${dir}/map_front`); if (last.startsWith('map_')) out.push(`${dir}/idle`);
  if (dir.endsWith('_awakened')) out.push(...fallbacks(key.replace('_awakened', '')));
  if (p[0] === 'heir' && p[1] === 'female') out.push(...fallbacks(key.replace('/female/', '/male/')));
  if (last.startsWith('village_')) out.push(`${dir}/village`);
  if (p[0] === 'story') out.push('key/title');
  return out;
}

class ArtRegistry {
  index: Record<string, ArtEntry> = {}; base = 'art/';
  private tex = new Map<string, { t: THREE.Texture; users: number }>(); private urls = new Map<string, string>(); private missing = new Set<string>(); private loader = new THREE.TextureLoader();
  async init(): Promise<void> { try { const r = await fetch(`${this.base}index.json`, { cache: 'no-cache' }); if (r.ok) this.index = (await r.json()) as Record<string, ArtEntry>; } catch { /* every image falls back to a placeholder */ } }
  find(key: string): { key: string; e: ArtEntry } | null { for (const k of fallbacks(key)) if (this.index[k]) return { key: k, e: this.index[k] }; if (!this.missing.has(key)) { this.missing.add(key); console.debug(`Chưa có art: ${key}`); } return null; }
  has(key: string): boolean { return !!this.index[key]; }
  get missingKeys(): string[] { return [...this.missing]; }
  /** URL for HTML images. */
  url(key: string): string { const f = this.find(key); if (f) return this.base + f.e.u; let u = this.urls.get(key); if (!u) { u = placeholder(key).cv.toDataURL(); this.urls.set(key, u); } return u; }
  /** True when the best image for an icon or portrait is a full standing pose and should be cropped. */
  cropped(key: string): boolean { const f = this.find(key); return !!f && f.key.endsWith('/idle'); }
  /** True when a delivered card is shown. It has its own backdrop, so it fills its frame. */
  full(key: string): boolean { return !!this.find(key)?.key.endsWith('/card'); }
  /** Everything needed to show a character picture outside the battle, and where it came from. */
  look(key: string): Look { const f = this.find(key); if (f) return { key, url: this.base + f.e.u, from: f.key, px: f.e.px, py: f.e.py, k: f.e.k ?? 1, aspect: f.e.w / f.e.h, face: f.e.face }; const p = placeholder(key); return { key, url: p.cv.toDataURL(), from: null, px: p.px, py: p.py, k: 1, aspect: p.cv.width / p.cv.height }; }
  private keep(id: string, make: () => THREE.Texture): THREE.Texture { let o = this.tex.get(id); if (!o) { const t = make(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; o = { t, users: 0 }; this.tex.set(id, o); } o.users++; return o.t; }
  async sprite(key: string): Promise<Sprite> {
    const f = this.find(key);
    if (f) { const id = f.e.u, had = this.tex.get(id); if (had) { had.users++; return this.of(had.t, f.e); }
      try { const t = await this.loader.loadAsync(this.base + f.e.u); const old = this.tex.get(id); if (old) { t.dispose(); old.users++; return this.of(old.t, f.e); } return this.of(this.keep(id, () => t), f.e); } catch { console.warn(`Không tải được ${f.e.u}`); } }
    let pv = { px: 0.5, py: 1 }; const id = `ph:${key}`;
    const t = this.keep(id, () => { const p = placeholder(key), x = new THREE.CanvasTexture(p.cv); x.userData = { px: p.px, py: p.py }; return x; }); pv = t.userData as typeof pv;
    const im = t.image as HTMLCanvasElement; return { tex: t, px: pv.px, py: pv.py, k: 1, aspect: im.width / im.height, real: false };
  }
  private of(t: THREE.Texture, e: ArtEntry): Sprite { return { tex: t, px: e.px, py: e.py, k: e.k ?? 1, aspect: e.w / e.h, real: true, face: e.face }; }
  /** Gives a texture back. It leaves GPU memory when nobody uses it. */
  release(t: THREE.Texture): void { for (const [k, o] of this.tex) if (o.t === t) { if (--o.users <= 0) { o.t.dispose(); this.tex.delete(k); } return; } }
  get loaded(): number { return this.tex.size; }
}
export const art = new ArtRegistry();
