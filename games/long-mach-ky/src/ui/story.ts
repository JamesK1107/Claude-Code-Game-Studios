import { STORY, type Panel } from '../core/config';
import { art } from '../presentation/art';
import { audio } from '../presentation/audio';
import { app } from './app';
import { btn, h, pic } from './dom';
import { ENEMIES } from '../core/content';

export function faceKey(who: string): string { if (who === 'heir') return `heir/${app.s.gender}/portrait`; if (who.startsWith('npc:')) return `npcs/${who.slice(4)}/portrait`; const e = ENEMIES.find((x) => x.id === who); return `${e ? (e.boss ? 'bosses' : 'enemies') : 'heroes'}/${who}/portrait`; }
/** Webtoon scenes: panels come in one at a time, with captions, speech bubbles and drawn sounds. */
export function playStory(id: string, once = true): Promise<void> {
  const list = STORY[id]; if (!list || (once && app.s.flags[`story_${id}`])) return Promise.resolve(); app.s.flags[`story_${id}`] = true;
  return new Promise((done) => {
    let i = -1, bg = 'key/title'; const page = h('div', { class: 'storypage' }), box = h('div', { class: 'story', role: 'dialog', 'aria-label': 'Cảnh truyện' }, page, h('div', { class: 'storyhint' }, 'Chạm để đọc tiếp'), btn('Bỏ qua', () => end(), 'ghost skip'));
    const end = (): void => { window.removeEventListener('keydown', key, true); box.classList.add('out'); setTimeout(() => { box.remove(); done(); }, 260); };
    const show = (p: Panel): void => {
      bg = p.bg ?? bg; const g = p.grey ?? 0, side = p.who === 'heir' ? 'left' : 'right';
      const el = h('div', { class: `panelbox ${p.shot}` }, h('div', { class: 'pbg', style: `background-image:url("${art.url(bg)}");filter:grayscale(${g}) contrast(${1 + g * 0.35})` }), p.shot !== 'wide' && h('div', { class: 'speed' }), p.who && h('div', { class: `pwho ${side}`, style: g > 0.8 ? 'filter:grayscale(1) contrast(1.2)' : '' }, pic(faceKey(p.who))), p.sfx && h('div', { class: 'psfx' }, p.sfx), p.caption && h('p', { class: 'caption' }, p.caption), p.text && h('div', { class: `bubble ${p.who ? side : ''}` }, p.name && h('b', {}, p.name.replace('{heir}', app.s.name)), h('p', {}, p.text.replaceAll('{heir}', app.s.name))));
      [...page.children].slice(0, -1).forEach((c) => c.remove()); page.lastElementChild?.classList.add('old'); page.append(el); if (p.sfx) audio.fx('drum'); else audio.fx('step');
    };
    const next = (): void => { if (++i >= list.length) end(); else show(list[i]); };
    const key = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); end(); } else if (e.key === 'Enter' || e.key === ' ') { if ((e.target as HTMLElement).tagName !== 'BUTTON' || !box.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); next(); } } };
    box.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) next(); }); window.addEventListener('keydown', key, true); document.getElementById('overlay')!.append(box); next();
  });
}
