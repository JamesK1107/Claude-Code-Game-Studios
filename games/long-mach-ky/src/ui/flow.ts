import * as G from '../core/game';
import { ECO, TRAITS } from '../core/config';
import { stepShort } from '../core/realm';
import { audio } from '../presentation/audio';
import { heroDef } from '../core/content';
import { beforeBoss, due } from '../core/story';
import { chapterOver } from '../core/guide';
import { chapterEnd } from './chapter';
import { app, dialog, flush, touch } from './app';
import { btn, gives, h, pic } from './dom';
import { prepare } from './heroes';
import { playBattle } from './battle';
import { playStory } from './story';
import { decreeDialog, showWorld } from './world';

/** Prepares a fight, plays it, gives the rewards and goes back to the map. */
export async function fight(f: G.FightCtx, o: { tutorial?: boolean; prep?: boolean; back?: () => void } = {}): Promise<boolean> {
  const s = app.s, before = f.kind === 'nail' ? f.region : f.kind === 'final' ? 'dai_la' : ''; for (const id of before ? beforeBoss(s, before) : []) await playStory(id);
  if (o.prep !== false && !o.tutorial) { if (!(await prepare(f))) return false; }
  await flush(); const { won, timeout } = await playBattle(f, o); let again = false;
  if (won) { const r = G.win(s, f); touch(); await results(f, r); }
  else { G.lose(s, f); touch(); again = !!(await dialog<boolean>('Thất bại', (c) => [timeout && h('p', { class: 'why' }, `Hết ${ECO.battle.maxTurns} lượt. Đội cần thêm sát thương.`), h('p', {}, f.kind === 'prologue' ? 'Thử lại nhé. Trống vẫn còn kêu.' : f.kind === 'trial' ? 'Đột phá chưa thành. Không mất gì cả, chuẩn bị rồi thử lại.' : ['dungeon', 'final'].includes(f.kind) ? 'Cả đội rút về nghỉ, mất 1 ngày. Không mất gì khác.' : 'Cả đội rút về miếu gần nhất đã hồi sinh, mất 1 ngày. Không mất gì khác.'), f.hint && h('p', { class: 'note' }, f.hint), h('ul', { class: 'tips' }, h('li', {}, 'Nâng Tu vi, Thức tỉnh và Vũ khí cho tướng ở mục Tướng.'), h('li', {}, 'Mang theo một tướng hồi máu và một tướng chịu đòn, giữ cho người gõ trống còn đứng.'), h('li', {}, 'Quét lại ải đã thắng và vào Thí Luyện để kiếm tiền, Tinh Thạch, nguyên liệu và di vật.')), h('div', { class: 'row end' }, f.kind !== 'prologue' && btn('Về bản đồ', () => c(false), 'ghost'), f.kind !== 'roam' && btn('Đánh lại', () => c(true)))], { lock: true })); }
  if (again) return fight(f, o);
  if (won && f.kind === 'prologue') return true;
  if (o.back) o.back(); else showWorld(won && ['shrine', 'den', 'landmark', 'nail'].includes(f.kind) ? { bloom: f.id } : {});
  if (won) await afterWin(f); return won;
}
let playing = false;
/** Plays every scene the save still owes, in order. A choice can change the land, so the map is drawn again after one. */
export async function playDue(): Promise<void> {
  if (playing) return; playing = true; const s = app.s, was = JSON.stringify(s.choices);
  try { for (let l = due(s); l.length; l = due(s)) await playStory(l[0]); } finally { playing = false; }
  const over = chapterOver(s); if (over) await chapterEnd();
  if ((over || JSON.stringify(s.choices) !== was) && document.querySelector('.world')) showWorld();
}
async function afterWin(f: G.FightCtx): Promise<void> {
  const s = app.s; if (f.id === 'shrine0' || f.kind === 'nail') await new Promise((r) => setTimeout(r, s && f.kind === 'nail' ? 2600 : 1700));
  await playDue(); if (f.kind === 'nail') await decreeDialog(f.region);
  const t = G.pendingTrait(s); if (t) await traitDialog(t);
}
let choosingTrait = false;
/** Both the map and the end of a fight may ask for a talent; only the first one shows. */
export async function traitDialog(tier: number): Promise<void> { if (choosingTrait) return; choosingTrait = true; audio.fx('level'); const id = await dialog<string>('Chọn một thiên phú, không đổi lại được', (c) => h('div', { class: 'cards3' }, TRAITS.filter((t) => t.tier === tier).map((t) => h('button', { class: 'card choice', click: () => c(t.id) }, h('b', {}, t.name), h('p', {}, t.text)))), { lock: true, cls: 'wide' }); choosingTrait = false; if (id) { G.pickTrait(app.s, id); touch(); } }
function results(f: G.FightCtx, r: G.Reward): Promise<unknown> {
  if (r.ups.length) setTimeout(() => audio.fx('level'), 350);
  return dialog(h('span', { class: 'win' }, 'Chiến thắng'), (c) => [h('p', { class: 'muted' }, f.title), r.double && h('p', { class: 'ok' }, `Thắng địch mạnh hơn hẳn: thưởng nhân ${ECO.battle.danger.reward}!`), gives(r.give), h('div', { class: 'team' }, (f.team ?? app.s.team).map((id) => { const x = app.s.heroes[id], u = r.ups.find((q) => q.id === id); return h('div', { class: `mini r-${heroDef(id).rarity}` }, pic(`heroes/${id}/icon`), h('small', {}, stepShort(x.step)), u ? h('b', { class: 'up' }, `+${u.to - u.from}`) : h('i', { class: 'xp', style: `--p:${x.step >= G.stepCap(app.s) ? 1 : x.xp / G.xpNeed(id, x.step)}` })); })), h('p', { class: 'muted' }, `Mỗi tướng nhận ${r.xp} kinh nghiệm.`), h('div', { class: 'row end' }, btn('Tiếp tục', () => c()))], { lock: true });
}
