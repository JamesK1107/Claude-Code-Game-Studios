import { audio } from '../presentation/audio';
import { stage } from '../presentation/stage';
import type { GameState } from '../core/game';
import { save, saveSettings, settings, type Saved } from '../platform/storage';
import { btn, h, put, type Kid } from './dom';

/** Shared UI shell: one full screen at a time, stacked dialogs, toasts and saving. */
export const app = { s: null as unknown as GameState, slot: '1', busy: false, /** Set by the developer pages: nothing is ever saved. */ preview: false };
export const root = (): HTMLElement => document.getElementById('ui')!;
let leave: (() => void) | null = null;
export function mount(cls: string, onLeave: (() => void) | null, ...kids: Kid[]): HTMLElement { leave?.(); leave = onLeave; closeAll(); const e = h('main', { class: `screen ${cls}` }, ...kids); root().replaceChildren(e); return e; }

interface Dialog { el: HTMLElement; done: (v: unknown) => void; lock: boolean }
const open: Dialog[] = [];
export function dialog<T = void>(title: Kid, body: (close: (v?: T) => void) => Kid, o: { cls?: string; lock?: boolean } = {}): Promise<T | undefined> {
  return new Promise((done) => {
    const back = document.activeElement as HTMLElement | null; let ended = false;
    const close = (v?: T): void => { if (ended) return; ended = true; const i = open.findIndex((d) => d.el === el); if (i >= 0) open.splice(i, 1); el.remove(); back?.focus?.({ preventScroll: true }); done(v); };
    const box = h('section', { class: `dialog panel ${o.cls ?? ''}`, role: 'dialog', 'aria-modal': 'true', tabindex: '-1' }, h('header', {}, h('h2', {}, title), !o.lock && h('button', { class: 'x', 'aria-label': 'Đóng', click: () => close() }, '✕')), h('div', { class: 'body' }, body(close)));
    const el = h('div', { class: 'veil', on: { pointerdown: (e: PointerEvent) => { if (e.target === el && !o.lock) close(); } } }, box);
    open.push({ el, done: close as (v: unknown) => void, lock: !!o.lock }); document.getElementById('dialogs')!.append(el); box.focus({ preventScroll: true });
  });
}
export function closeAll(): void { for (const d of [...open]) d.done(undefined); }
export const dialogsOpen = (): boolean => open.length > 0;
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open.length && !open[open.length - 1].lock) { open[open.length - 1].done(undefined); e.stopPropagation(); } });
export const confirmBox = async (title: string, text: Kid, yes = 'Đồng ý', cls = ''): Promise<boolean> => !!(await dialog<boolean>(title, (c) => [h('p', {}, text), h('div', { class: 'row end' }, btn('Thôi', () => c(false), 'ghost'), btn(yes, () => c(true), cls))]));
export function toast(...k: Kid[]): void { const e = h('div', { class: 'toast', role: 'status' }, ...k), box = document.getElementById('toasts')!; box.append(e); while (box.children.length > 3) box.firstChild!.remove(); setTimeout(() => e.classList.add('out'), 2300); setTimeout(() => e.remove(), 2700); }

let timer = 0, chain: Promise<Saved> = Promise.resolve('ok'), warned: Saved = 'ok', since = performance.now();
export function touch(): void { clearTimeout(timer); timer = window.setTimeout(() => void flush(), 500); }
const WARN = { memory: 'Trình duyệt không lưu được. Hãy vào Cài đặt, bấm Xuất file save trước khi đóng trang.', kept: 'Ô này đang giữ một save của bản game khác nên không lưu đè. Hãy xuất file save rồi tải lại trang.' };
/** Saves now. Resolves to how it went, and warns once each time saving starts to fail. */
export function flush(): Promise<Saved> { clearTimeout(timer); if (!app.s || app.preview) return Promise.resolve('ok'); const n = performance.now(); app.s.playMs += Math.min(n - since, 600000); since = n; const s = app.s, slot = app.slot; chain = chain.then(() => save(slot, s)).then((r) => { if (r !== 'ok' && r !== warned) toast(WARN[r]); warned = r; return r; }); return chain; }
document.addEventListener('visibilitychange', () => { if (document.hidden) void flush(); else since = performance.now(); });

export function applySettings(): void { audio.volume(settings.music, settings.sfx); stage.reduced = settings.reduced; document.documentElement.classList.toggle('reduced', settings.reduced); document.documentElement.classList.toggle('big', settings.big); saveSettings(); }
export function tabs(list: { id: string; name: string; body: () => Kid }[], start = 0): HTMLElement { const body = h('div', { class: 'tabbody' }), bar = h('nav', { class: 'tabs', role: 'tablist' }); const show = (i: number): void => { [...bar.children].forEach((c, k) => { c.classList.toggle('on', k === i); c.setAttribute('aria-selected', String(k === i)); }); body.replaceChildren(); put(body, list[i].body()); body.scrollTop = 0; }; list.forEach((t, i) => bar.append(h('button', { role: 'tab', click: () => show(i) }, t.name))); show(start); return h('div', { class: 'tabwrap' }, bar, body); }
