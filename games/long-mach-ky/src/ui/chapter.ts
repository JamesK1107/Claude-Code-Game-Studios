import { ECO } from '../core/config';
import { chapterOver, chapterSummary, closeChapter } from '../core/guide';
import { audio } from '../presentation/audio';
import { app, dialog, flush } from './app';
import { btn, gives, h, num } from './dom';

/** Last page of the chapter. The gift is handed over with the button, so a reload shows the page again and never gives twice. */
export async function chapterEnd(): Promise<void> {
  const s = app.s; if (!chapterOver(s)) return; const r = chapterSummary(s); audio.fx('win');
  const go = await dialog<boolean>('HẾT CHƯƠNG 1', (c) => [h('div', { class: 'cards3 chapnums' }, ([['Số ngày đã đi', r.days], ['Tướng đã gọi về', r.heroes], ['Ô đất đã hồi sinh', r.land]] as const).map(([t, n]) => h('div', { class: 'card' }, h('b', { class: 'big' }, num(n)), h('small', {}, t)))),
    r.choices.length > 0 && h('div', { class: 'box' }, h('b', {}, 'Bạn đã chọn'), h('ul', { class: 'tips' }, r.choices.map((x) => h('li', {}, x)))), h('div', { class: 'box' }, h('b', {}, 'Mở Gọi Thần'), gives({ tokens: ECO.summon.divine.gift })), h('div', { class: 'row end' }, btn('Đi tiếp', () => c(true), 'big'))], { cls: 'wide', lock: true });
  if (go) { closeChapter(s); audio.fx('bloom'); await flush(); }
}
