import { CAST, STORY, type Panel, type Scene } from '../core/config';
import { ENEMIES } from '../core/content';
import { StoryRun, fill, finish, rich, seen, speaker } from '../core/story';
import { art } from '../presentation/art';
import { audio } from '../presentation/audio';
import { app, flush } from './app';
import { btn, h, pic, type Kid } from './dom';

/** Portrait of a speaker: the player, `npc:<id>`, someone from the cast, an enemy, a boss or a hero. */
export function faceKey(who: string): string { if (who === 'heir') return `heir/${app.s.gender}/portrait`; if (who.startsWith('npc:')) return `npcs/${who.slice(4)}/portrait`; if (CAST.some((c) => c.id === who)) return `cast/${who}/portrait`; const e = ENEMIES.find((x) => x.id === who); return `${e ? (e.boss ? 'bosses' : 'enemies') : 'heroes'}/${who}/portrait`; }
/** Story text with bold words and stage directions. */
export const storyText = (t: string): Kid => rich(fill(t, app.s.name)).map((x) => (x.kind === 'bold' ? h('strong', {}, x.text) : x.kind === 'aside' ? h('i', { class: 'aside' }, `(${x.text})`) : x.text));
/** Webtoon scenes: panels come in one at a time, with captions, speech bubbles, choices and drawn sounds. Resolves once the scene is marked as seen and saved. */
export function playStory(id: string, once = true): Promise<void> {
  const scene = STORY[id]; if (!scene || (once && seen(app.s, id))) return Promise.resolve();
  return playScene(scene, id, (picks) => { if (!app.preview) { finish(app.s, id, picks); return flush(); } return undefined; }).then(() => undefined);
}
/** Shows any list of panels and resolves to the choices made. `atEnd` runs before the last panel goes away. */
export function playScene(scene: Scene, id: string, atEnd?: (picks: Record<string, string>) => unknown): Promise<Record<string, string>> {
  return new Promise((done) => {
    const run = new StoryRun(scene, app.s); let bg = scene.bg ?? 'key/title', over = false; const page = h('div', { class: 'storypage' }), hint = h('div', { class: 'storyhint' }, 'Chạm để đọc tiếp'), box = h('div', { class: 'story', role: 'dialog', 'aria-label': 'Cảnh truyện', 'data-scene': id }, page, hint, btn('Bỏ qua', () => go(run.skip()), 'ghost skip'));
    const end = async (): Promise<void> => { if (over) return; over = true; window.removeEventListener('keydown', key, true); audio.hush(false); await atEnd?.(run.picks); box.classList.add('out'); setTimeout(() => { box.remove(); done(run.picks); }, 260); };
    const show = (p: Panel): void => {
      bg = p.bg ?? bg; const g = p.grey ?? 0, side = p.who === 'heir' ? 'left' : 'right', hush = !!(p.hush ?? scene.hush), shot = hush ? 'wide' : p.shot ?? (p.who ? 'close' : 'wide'), name = speaker(p, app.s); audio.hush(hush);
      const el = h('div', { class: `panelbox ${shot}${hush ? ' hush' : ''}${p.choice ? ' haspick' : ''}` }, h('div', { class: 'pbg', style: `background-image:url("${art.url(bg)}");filter:grayscale(${g}) contrast(${1 + g * 0.35})` }), shot !== 'wide' && h('div', { class: 'speed' }), p.who && h('div', { class: `pwho ${side}`, style: g > 0.8 ? 'filter:grayscale(1) contrast(1.2)' : '' }, pic(faceKey(p.who))), p.sfx && h('div', { class: 'psfx' }, fill(p.sfx, app.s.name)), p.caption && h('p', { class: 'caption' }, storyText(p.caption)), p.text && h('div', { class: `bubble ${p.who ? side : 'voice'}` }, name && h('b', {}, name), h('p', {}, storyText(p.text))),
        p.choice && h('div', { class: 'storypick' }, p.choice.options.map((o) => h('button', { class: 'choice', click: () => go(run.choose(o.id)) }, storyText(o.text)))));
      [...page.children].slice(0, -1).forEach((c) => c.remove()); page.lastElementChild?.classList.add('old'); page.querySelector('.storypick')?.remove(); page.append(el); hint.hidden = !!p.choice; if (p.sfx && !hush) audio.fx('drum'); else audio.fx('step');
    };
    const go = (p: Panel | null): void => { if (over) return; if (!p) void end(); else if (p !== shown) { shown = p; show(p); } }; let shown: Panel | null = null;
    const key = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); go(run.skip()); } else if (e.key === 'Enter' || e.key === ' ') { if ((e.target as HTMLElement).tagName !== 'BUTTON' || !box.contains(e.target as Node)) { e.preventDefault(); e.stopPropagation(); go(run.next()); } } };
    box.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('button')) go(run.next()); }); window.addEventListener('keydown', key, true); document.getElementById('overlay')!.append(box); go(run.next());
  });
}
