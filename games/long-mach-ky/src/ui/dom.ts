import { art } from '../presentation/art';
import { audio } from '../presentation/audio';
import { MATERIALS, type Give } from '../core/config';
import { heroDef } from '../core/content';
import { say } from '../core/game';
import { app } from './app';
export type Kid = Node | string | number | null | undefined | false | Kid[];
type Props = { class?: string; style?: string; title?: string; id?: string; on?: Partial<Record<string, (e: never) => void>>; click?: (e: MouseEvent) => void; disabled?: boolean; [k: string]: unknown };
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, p: Props = {}, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(p)) { if (v === undefined || v === false || v === null) continue; if (k === 'class') e.className = String(v); else if (k === 'click') e.addEventListener('click', (ev) => { audio.fx('tap'); (v as (e: MouseEvent) => void)(ev as MouseEvent); }); else if (k === 'on') for (const [n, f] of Object.entries(v as Record<string, EventListener>)) e.addEventListener(n, f); else e.setAttribute(k, v === true ? '' : String(v)); }
  put(e, ...kids); return e;
}
export function put(e: Element, ...kids: Kid[]): void { for (const k of kids) { if (Array.isArray(k)) put(e, ...k); else if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k)); } }
export const btn = (t: Kid, f: () => void, cls = '', o: Props = {}): HTMLButtonElement => h('button', { class: `btn ${cls}`, click: f, ...o }, t);
/** Picture from the art set, or its placeholder. A standing pose used as a portrait or icon is cropped by CSS, and a card with its own backdrop fills the frame. */
export function pic(key: string, cls = '', alt = ''): HTMLImageElement { return h('img', { src: art.url(key), class: `${cls}${art.cropped(key) ? ' crop' : art.full(key) ? ' full' : ''}`, alt, draggable: 'false', decoding: 'async' }); }
/** Small icon: delivered image when present, otherwise a symbol. */
export function icon(key: string, glyph: string, cls = 'ic'): HTMLElement { return art.has(key) ? h('img', { src: art.url(key), class: cls, alt: '', draggable: 'false' }) : h('span', { class: cls, 'aria-hidden': 'true' }, glyph); }
export const matIcon = (k: string): HTMLElement => icon(`ui/${k}`, k.startsWith('shard:') ? '🧩' : MATERIALS[k]?.glyph ?? '❔');
export const matName = (k: string): string => (k.startsWith('shard:') ? `Di vật ${heroDef(k.slice(6)).name}` : MATERIALS[k] ? (app.s ? say(app.s, MATERIALS[k].name) : MATERIALS[k].name) : k);
export const num = (n: number): string => (n >= 100000 ? `${(n / 1000).toFixed(0)}K` : Math.round(n).toLocaleString('vi-VN'));
export function gives(g: Give, sign = true): HTMLElement { return h('div', { class: 'gives' }, Object.entries(g).filter(([, n]) => n).map(([k, n]) => h('span', { class: `give ${n < 0 ? 'neg' : ''}` }, matIcon(k), `${sign && n > 0 ? '+' : ''}${num(n)}`, h('small', {}, matName(k))))); }
export function costs(g: Give, bag: Give): HTMLElement { return h('div', { class: 'gives' }, Object.entries(g).filter(([, n]) => n).map(([k, n]) => h('span', { class: `give ${(bag[k] ?? 0) < n ? 'neg' : ''}` }, matIcon(k), `${num(bag[k] ?? 0)}/${num(n)}`, h('small', {}, matName(k))))); }
