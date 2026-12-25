import { hintSeen, mapHint, takeHint, type HintId } from '../core/guide';
import { app, touch } from './app';
import { btn, h } from './dom';

/** Shows a one-time hint in the corner of a screen. It never blocks anything, and closes with its button. */
export function tip(screen: HTMLElement, id: HintId | null, after?: () => void): void {
  if (!id || hintSeen(app.s, id) || screen.querySelector('.tip')) return;
  const text = takeHint(app.s, id); touch();
  const el = h('div', { class: 'tip', role: 'status', 'data-hint': id }, h('span', {}, `🥁 ${text}`), btn('Đã hiểu', () => { el.remove(); after?.(); }, 'ghost sm')); screen.append(el);
}
/** The next hint that fits the map. The one after it waits until this one is closed. */
export function mapTip(screen: HTMLElement): void { tip(screen, mapHint(app.s), () => mapTip(screen)); }
