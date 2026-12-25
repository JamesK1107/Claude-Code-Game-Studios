import { STORY } from '../core/config';
import { newGame, type GameState } from '../core/game';
import { addHero } from '../core/game';
import { app, mount } from './app';
import { btn, h } from './dom';
import { playStory } from './story';

// Opened with ?story while `npm run dev` runs. main.ts drops this file from the build, and nothing here is saved.
/** Lists every scene. A click plays it, with or without Thánh Gióng in the team. */
export function showScenes(): void {
  app.preview = true; const state = (): GameState => { const s = newGame(1); if (giong.checked) addHero(s, 'thanh_giong'); return s; };
  const giong = h('input', { type: 'checkbox', 'aria-label': 'Đã có Thánh Gióng' });
  mount('page', null, h('header', { class: 'phead' }, h('h1', {}, 'Xem cảnh truyện')), h('div', { class: 'scroll' }, h('label', { class: 'field' }, 'Đã có Thánh Gióng', giong), h('p', { class: 'muted' }, 'Xem ở đây không đụng vào save.'), h('div', { class: 'grid' }, Object.entries(STORY).map(([id, c]) => { const first = c.panels.find((p) => p.caption || p.text); return h('div', { class: 'card', 'data-scene': id }, h('b', {}, id), h('small', { class: 'muted' }, `${c.panels.length} khung${c.panels.some((p) => p.choice) ? ' · có lựa chọn' : ''}`), h('p', {}, (first?.caption ?? first?.text ?? '').slice(0, 70)), btn('Xem', () => { app.s = state(); void playStory(id, false); }, 'sm')); }))));
}
