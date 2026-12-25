import * as THREE from 'three';
import * as G from '../core/game';
import { ACHIEVEMENTS, CULTIVATION, DECREES, ECO, MATERIALS, NPCS, REALMS, REGIONS, TASKS, TRAITS, regionDef, type Goal } from '../core/config';
import { HEIR, HEROES, heroDef } from '../core/content';
import { FLOORS, realmOf, stepName, stepShort } from '../core/realm';
import { findPath, type Site } from '../core/world';
import { audio } from '../presentation/audio';
import { stage } from '../presentation/stage';
import { WorldScene } from '../scenes/worldScene';
import { app, dialog, dialogsOpen, mount, tabs, toast, touch } from './app';
import { btn, costs, gives, h, icon, matIcon, num, pic, put, type Kid } from './dom';
import { fight, traitDialog } from './flow';
import { showCodex, showHeroes, weaponPanel } from './heroes';
import { showSummon } from './summon';
import { onVisit } from '../core/story';
import { playStory } from './story';
import { mapTip } from './tip';
import { showSettings } from './title';
import { skillText } from './text';

const NAME: Record<string, string> = { village: 'Làng', market: 'Chợ', shrine: 'Miếu', altar: 'Đài trống', dungeon: 'Động thí luyện', den: 'Hang quái', nail: 'Đinh long mạch', landmark: 'Thắng cảnh', event: 'Chuyện lạ', npc: 'Người quen' };
const GLYPH: Record<string, string> = { village: '🏘️', market: '🏮', shrine: '🛖', altar: '🥁', dungeon: '🕳️', den: '💀', nail: '📍', landmark: '🏞️', event: '❓', npc: '💬' };
const money = (): HTMLElement => { const s = app.s; return h('div', { class: 'money' }, ['coins', 'ngoc', 'tokens', 'tinh_thach'].map((k) => h('span', { title: k }, matIcon(k), num(s.bag[k] ?? 0)))); };
export function header(title: string, back: () => void = () => showWorld()): HTMLElement { return h('header', { class: 'phead' }, h('button', { class: 'btn ghost back', 'aria-label': 'Quay lại', click: back }, '‹'), h('h1', {}, title), money()); }
export const goalsReady = (s: G.GameState): number => TASKS.filter((g) => G.taskReady(s, g)).length + ACHIEVEMENTS.filter((g) => G.achReady(s, g)).length;

export function showWorld(o: { bloom?: string } = {}): void {
  const s = app.s, reg = regionDef(s.region), R = s.regions[s.region], m = G.mapOf(s); audio.play(s.region as 'phong_chau'); audio.layer = R.restored.split('1').length / R.restored.length;
  const scene = new WorldScene(s); let path: { x: number; y: number }[] = [], walking = false, stop = false, gone = false;
  const pins = h('div', { class: 'pins' }), go = h('div', { class: 'gobar', hidden: true }), date = h('span', {}), cash = h('div', { class: 'cash' }), objB = h('button', { class: 'objective', click: () => { const x = G.objective(s); const q = m.sites.find((z) => z.id === x.site); if (q) { if (q.x !== R.x || q.y !== R.y) { clear(); tapTile(q.x, q.y); scene.lookAt(q.x, q.y); } else tapTile(q.x, q.y); } else void openObjective(); } });
  const nav = (g: string, n: string, f: () => void, dot = false): HTMLElement => h('button', { class: 'nav', click: () => { if (!walking) f(); } }, h('i', {}, g), n, dot && h('em', { class: 'dot' }));
  const navs = h('nav', { class: 'navs' }), site = h('div', { class: 'herebar' });
  const hud = (): void => {
    date.textContent = `${reg.name} · Tháng ${Math.floor((s.day - 1) / 30) + 1}, ngày ${((s.day - 1) % 30) + 1}`; cash.replaceChildren(money()); const x = G.objective(s); objB.replaceChildren(h('small', {}, 'Mục tiêu'), h('b', {}, x.text)); const g = goalsReady(s) > 0;
    navs.replaceChildren(nav('🗡️', 'Tướng', showHeroes), ...(G.commonOpen(s) ? [nav('🥁', 'Gọi hồn', showSummon, s.bag.calls > 0)] : []), nav('👑', G.heirTitle(s), showHeir, !G.trialBlock(s) || G.pendingTrait(s) > 0), nav('⚔️', 'Thí Luyện', showTrials), nav('📜', 'Nhiệm vụ', showGoals, g), nav('🗺️', 'Vùng đất', () => void regions()), nav('📖', 'Danh Lục', showCodex), nav('⚙️', 'Cài đặt', () => void showSettings()));
    const q = m.sites.find((z) => z.x === R.x && z.y === R.y); site.replaceChildren(); if (q && !(q.type === 'event' && G.siteDone(s, q.id))) { site.append(btn(`${GLYPH[q.type]} Vào ${NAME[q.type].toLowerCase()}`, () => void enter(q), 'big')); }
  };
  const pinEls = m.sites.map((q) => { const e = h('button', { class: `pin ${q.type}`, 'aria-label': label(q), click: () => tapTile(q.x, q.y) }, ['event', 'npc'].includes(q.type) && h('i', {}, q.type === 'npc' ? NPCS.find((n) => n.id === q.ref)!.glyph : '❓'), h('span', {})); pins.append(e); return { q, e, p: scene.at(q.x, q.y) }; });
  function label(q: Site): string { return q.type === 'npc' ? NPCS.find((n) => n.id === q.ref)!.name : NAME[q.type]; }
  const goalSite = (): string | undefined => G.objective(s).site;
  const drawPins = (): void => { const g = goalSite(); for (const { q, e } of pinEls) { const done = G.siteDone(s, q.id); e.hidden = (R.seen[q.y * m.size + q.x] !== '1' && q.id !== g) || (q.type === 'event' && done); const lv = ['shrine', 'den', 'landmark', 'nail'].includes(q.type) && !done ? ` · ${stepShort(G.siteFight(s, q).level)}` : ''; e.querySelector('span')!.textContent = `${label(q)}${done && q.type !== 'npc' ? ' ✓' : lv}`; e.classList.toggle('done', done); e.classList.toggle('aim', q.id === g); } };
  const arrow = h('div', { class: 'compass', hidden: true }, '➤');
  const world = h('div', { class: 'wpad' });
  const el = mount('world', () => { gone = true; stop = true; stage.finishAll(); }, world, pins, arrow, h('div', { class: 'wtop' }, h('button', { class: 'me', click: showHeir }, pic(`heir/${s.gender}/icon`), h('span', {}, h('b', {}, s.name), h('small', {}, stepName(s.heir.step)))), h('div', { class: 'when' }, date), cash), objB, site, go, navs);
  const upd = scene.update.bind(scene); scene.update = (dt, t): void => { upd(dt, t); const w = el.clientWidth, hh = el.clientHeight; for (const { q, e, p } of pinEls) { if (e.hidden) continue; const o2 = scene.project(p.clone().add(new THREE.Vector3(0, ['event', 'npc'].includes(q.type) ? 0.75 : q.type === 'nail' ? 1.95 : 1.35, 0)), w, hh); e.style.visibility = o2.on ? 'visible' : 'hidden'; e.style.transform = `translate(-50%,-100%) translate(${o2.x.toFixed(1)}px,${o2.y.toFixed(1)}px)`; } const g = m.sites.find((z) => z.id === goalSite()); if (g) { const a = scene.project(scene.at(g.x, g.y), w, hh), off = a.x < 40 || a.x > w - 40 || a.y < 70 || a.y > hh - 70; arrow.hidden = !off; if (off) { const dx = g.x - scene.target.x, dy = g.y - scene.target.z, an = Math.atan2(dy * 0.75, dx); arrow.style.transform = `translate(${(w / 2 + Math.cos(an) * w * 0.36).toFixed(0)}px,${(hh / 2 + Math.sin(an) * hh * 0.3).toFixed(0)}px) rotate(${an}rad)`; } } else arrow.hidden = true; };

  // ---------- moving ----------
  const clear = (): void => { path = []; scene.showPath([]); go.hidden = true; };
  const tapTile = (x: number, y: number): void => {
    if (walking) { stop = true; return; } if (x === R.x && y === R.y) { const q = G.siteAt(s, x, y); clear(); scene.follow = true; if (q) void enter(q); return; }
    const last = path[path.length - 1]; if (last && last.x === x && last.y === y) { void walk(); return; }
    const dark = R.seen[y * m.size + x] !== '1', goal = m.sites.find((z) => z.id === goalSite()); if (dark && !(goal && goal.x === x && goal.y === y)) { toast('Chưa nhìn thấy chỗ này. Đi gần thêm.'); return; }
    // The drum leads the way to the current goal, even through fog.
    const p = dark ? findPath(m, R, { x, y }, G.travel(s)) : G.route(s, x, y); if (!p) { toast('Không có đường tới đây.'); return; }
    path = p.path; scene.showPath(path); const q = G.siteAt(s, x, y); go.hidden = false; const foe = foeAt(x, y); go.replaceChildren(h('span', {}, h('b', {}, foe && !q ? foe.title : q ? label(q) : 'Đi tới đây'), ` ${p.days} ngày đường`, foe && h('small', { class: `foelv ${G.dangerous(s, foe) ? 'danger' : ''}` }, foeText(s, foe))), btn('Đi', () => void walk()), btn('✕', clear, 'ghost', { 'aria-label': 'Hủy' }));
  };
  /** The fight waiting on a tile, if any. */
  const foeAt = (x: number, y: number): G.FightCtx | null => { const r = R.roam.find((z) => z.x === x && z.y === y), q = G.siteAt(s, x, y); if (r && R.seen[y * m.size + x] === '1') return G.roamFight(s, r); return q && ['shrine', 'den', 'landmark', 'nail'].includes(q.type) && !G.siteDone(s, q.id) ? G.siteFight(s, q) : null; };
  const walk = async (): Promise<void> => {
    const list = path; clear(); walking = true; stop = false; el.classList.add('walking');
    for (const c of list) {
      const r = G.step(s, c.x, c.y); audio.fx('step'); scene.sync(); scene.syncRoam(); drawPins(); await scene.walk(c.x, c.y); if (gone) return; hud();
      if (r.report) monthly(r.report); if (r.fight) { walking = false; el.classList.remove('walking'); touch(); toast('Đụng quái!'); await fight(G.roamFight(s, r.fight)); return; } if (stop) break;
    }
    walking = false; el.classList.remove('walking'); touch(); hud(); tips(); const q = G.siteAt(s, R.x, R.y); if (q && !stop && !(q.type === 'event' && G.siteDone(s, q.id))) await enter(q);
  };
  // ---------- pointer: tap, drag, pinch ----------
  const pts = new Map<number, { x: number; y: number }>(); let moved = 0, pinch = 0;
  world.addEventListener('pointerdown', (e) => { world.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; pinch = 0; });
  world.addEventListener('pointermove', (e) => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) scene.zoom = Math.max(0.6, Math.min(1.7, scene.zoom * (pinch / d))); pinch = d; moved = 99; return; } moved += Math.abs(dx) + Math.abs(dy); if (moved > 9) scene.pan(dx, dy); });
  const up = (e: PointerEvent): void => { if (!pts.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved <= 9) { const r = world.getBoundingClientRect(), q = scene.pick(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); if (q) tapTile(q.x, q.y); } }; world.addEventListener('pointerup', up); world.addEventListener('pointercancel', up);
  world.addEventListener('wheel', (e) => { e.preventDefault(); scene.zoom = Math.max(0.6, Math.min(1.7, scene.zoom * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: false });
  const keys = (e: KeyboardEvent): void => { if (gone) { window.removeEventListener('keydown', keys); return; } if (dialogsOpen() || document.querySelector('.story,.reveal') || walking) return; const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0] }[e.key]; if (d) { e.preventDefault(); const p = G.route(s, R.x + d[0], R.y + d[1]); if (p && p.path.length === 1) { path = p.path; void walk(); } } }; window.addEventListener('keydown', keys);
  // ---------- places ----------
  const refresh = (from?: Site): void => { if (gone) return; scene.sync(false, from); scene.syncRoam(); drawPins(); hud(); tips(); touch(); };
  const enter = async (q: Site): Promise<void> => {
    const scene0 = onVisit(s, s.region, q.type); if (scene0) await playStory(scene0);
    const done = G.siteDone(s, q.id);
    if (q.type === 'shrine' || q.type === 'landmark' || q.type === 'den') { if (!done) { await fight(G.siteFight(s, q)); return; } if (q.type === 'shrine') await restDialog(); else await sweepDialog(q); }
    else if (q.type === 'nail') { if (done) { if (!R.decree) await decreeDialog(s.region); else await sweepDialog(q); } else if (!G.nailReady(s)) { const l = G.required(s).filter((id) => !R.done.includes(id)).length; await dialog('Đinh long mạch', () => [h('p', {}, `Chiếc đinh còn được ghim chặt. Khôi phục thêm ${l} nơi (miếu, thắng cảnh) trong vùng rồi quay lại.`)]); } else { await fight(G.siteFight(s, q)); return; } }
    else if (q.type === 'altar') { if (!G.commonOpen(s)) toast('Trống chưa đủ tiếng. Khôi phục Miếu ven rừng trước.'); else { showSummon(); return; } }
    else if (q.type === 'dungeon') { showTrials(); return; } else if (q.type === 'market') await shop(); else if (q.type === 'village') await restDialog();
    else if (q.type === 'event' && !done) { if (await eventDialog(q)) return; } else if (q.type === 'npc') await npcDialog(q.ref!); refresh(q);
  };
  const monthly = (g: Record<string, number>): void => toast(h('b', {}, 'Sang tháng mới. '), 'Dân nộp thuế: ', gives(g));
  const restDialog = async (): Promise<void> => { const quiet = (days: number, c: () => void): void => { const g = G.retreat(s, days); if (g.report) monthly(g.report); if (g.merit) toast(gives({ merit: g.merit })); touch(); c(); }; await dialog('Nghỉ chân', (c) => [h('p', {}, `Bế quan ${G.retreatDays(s)} ngày thì ${G.heirTitle(s)} tăng tu vi. Đi đủ 30 ngày thì sang tháng mới: thuế về, chợ có hàng, nhiệm vụ làm mới.`), h('div', { class: 'row end' }, btn(`Bế quan ${G.retreatDays(s)} ngày`, () => quiet(G.retreatDays(s), c)), btn('Bế quan tới tháng sau', () => quiet(30 - ((s.day - 1) % 30), c), 'ghost'))]); };
  /** A won stage: what it drops, the odds, and sweeping it again. */
  const sweepDialog = async (q: Site): Promise<void> => {
    const f = G.siteFight(s, q), c = ECO.sweep; await dialog(`Quét: ${f.title}`, () => {
      const box = h('div', { class: 'col' }), out = h('div', { class: 'swept' });
      const run = (n: number): void => { const sum: Record<string, number> = {}, tax: Record<string, number> = {}; let ups = 0; for (let i = 0; i < n; i++) { const r = G.sweep(s, q.id)!; for (const [k, v] of Object.entries(r.give)) sum[k] = (sum[k] ?? 0) + v; for (const [k, v] of Object.entries(r.report ?? {})) tax[k] = (tax[k] ?? 0) + v; ups += r.ups.length; } if (Object.keys(tax).length) monthly(tax); audio.fx('coin'); touch(); hud(); out.replaceChildren(h('b', {}, `Quét ${n} lần được:`), gives(sum), ups ? h('p', { class: 'ok' }, 'Có tướng lên tầng.') : ''); draw(); };
      const draw = (): void => box.replaceChildren(h('p', {}, `Nhận thưởng ngay, không phải đánh lại. Mỗi lần tốn ${c.days} ngày.`),
        h('div', { class: 'box' }, h('b', {}, 'Di vật ở đây'), h('div', { class: 'relics' }, G.stageHeroes(s, q.id).map((id) => h('div', { class: 'relic' }, h('span', { class: `mini r-${heroDef(id).rarity}` }, pic(`heroes/${id}/icon`)), h('span', {}, h('b', {}, heroDef(id).name), h('small', { class: 'muted' }, `Đang có ${s.shards[id] ?? 0}`))))), h('p', {}, `Mỗi lần quét có ${Math.round(c.chance * 100)}% ra ${c.relics} di vật của một trong số này. `, h('b', {}, G.sweepLeft(s, q.id) === 1 ? 'Lần tới chắc chắn ra.' : `Còn tối đa ${G.sweepLeft(s, q.id)} lần nữa là chắc chắn.`))),
        h('div', { class: 'row end' }, btn('Quét 1 lần', () => run(1)), btn('Quét 5 lần', () => run(5), 'big')), out);
      draw(); return box; });
  };
  const eventDialog = async (q: Site): Promise<boolean> => { const e = G.eventDef(q.ref!), i = await dialog<number>(e.title, (c) => [h('p', {}, e.text), h('div', { class: 'col' }, e.choices.map((x, k) => h('button', { class: `choice ${G.canPay(s, x.need) ? '' : 'off'}`, click: () => { if (G.canPay(s, x.need)) c(k); else toast('Chưa đủ điều kiện'); } }, h('b', {}, x.text), x.fight && h('small', {}, `⚔️ Đánh quái ${stepName(x.fight.level)}`), x.need && costs(x.need, s.bag), x.days ? h('small', {}, `Tốn ${x.days} ngày`) : null)))]); if (i === undefined) return false;
    const f = G.eventFight(s, e.id, i); if (f) { const won = await fight(f, { back: () => undefined }); if (won) { const r = G.resolveEvent(s, e.id, i); if (r) await eventResult(e.title, r); touch(); } showWorld(); return true; }
    const r = G.resolveEvent(s, e.id, i); if (r) { if (r.report) monthly(r.report); await eventResult(e.title, r); } return false; };
  const eventResult = (t: string, r: { give: Record<string, number>; result: string }): Promise<unknown> => { audio.fx('coin'); return dialog(t, (c) => [h('p', {}, r.result), gives(r.give), h('div', { class: 'row end' }, btn('Đi tiếp', () => c()))]); };

  // ---------- start ----------
  hud(); drawPins(); stage.show(scene); (window as unknown as { __world?: WorldScene }).__world = scene;
  if (o.bloom) { const q = m.sites.find((z) => z.id === o.bloom); if (q) { const full = R.restored, seen = R.seen; if (q.type === 'nail') R.restored = full.split('').map((c, i) => (Math.hypot((i % m.size) - q.x, ((i / m.size) | 0) - q.y) < 0 ? c : '0')).join(''); else R.restored = full.split('').map((c, i) => (Math.hypot((i % m.size) - q.x, ((i / m.size) | 0) - q.y) < (q.type === 'den' ? 2.9 : 4.3) ? '0' : c)).join(''); scene.sync(true); R.restored = full; R.seen = seen; void scene.load().then(() => { if (!gone) { audio.fx('bloom'); scene.sync(false, q); } }); return; } }
  const tips = (): void => { if (!gone) mapTip(el); }; tips();
  void scene.load().then(() => { if (!gone && G.pendingTrait(s)) void traitDialog(G.pendingTrait(s)).then(hud); });
}
/** Realm of a foe, with a warning when it is far above the team. */
export const foeText = (s: G.GameState, f: G.FightCtx): string => `Địch ${stepName(f.level)}${G.dangerous(s, f) ? `. Mạnh hơn đội ${Math.floor(f.level - G.teamStep(s, f.team))} tầng, thắng thì thưởng nhân ${ECO.battle.danger.reward}` : ''}`;
async function openObjective(): Promise<void> { const s = app.s, R = s.regions[s.region]; if (R.nail && !R.decree && DECREES[s.region]) { await decreeDialog(s.region); showWorld(); } else if (G.nextTrial(s) && s.regions[G.nextTrial(s)!.after]?.nail) showHeir(); else await regions(); }
export async function decreeDialog(id: string): Promise<void> { const s = app.s; if (s.regions[id].decree || !DECREES[id]) return; const d = await dialog<string>(`Sắc phong cho ${regionDef(id).name}`, (c) => h('div', { class: 'cards3' }, DECREES[id].map((x) => h('button', { class: 'card choice', click: () => c(x.id) }, h('b', {}, x.name), h('p', { class: 'ok' }, G.say(s, x.good)), h('p', { class: 'bad' }, G.say(s, x.bad))))), { lock: true, cls: 'wide' }); if (d) { s.regions[id].decree = d; touch(); toast('Đã ban sắc phong.'); } }
async function regions(): Promise<void> {
  const s = app.s; const r = await dialog<string>('Vùng đất', (c) => h('div', { class: 'cards3' }, REGIONS.map((x) => { const st = s.regions[x.id]; return h('button', { class: `card choice ${x.id === s.region ? 'on' : ''}`, style: `--c:${x.palette.forest}`, click: () => c(x.id) }, h('b', {}, x.name), h('p', {}, `${stepName(x.level[0])} tới ${stepName(x.level[1])}`), h('p', { class: 'muted' }, st ? (st.nail ? 'Đã thông long mạch' : `Đã có màu ${Math.round(((st.restored.split('1').length - 1) / st.restored.length) * 100)}%`) : 'Chưa đặt chân tới'), G.dangerous(s, { kind: 'roam', id: '', title: '', region: x.id, level: x.level[0], waves: [] }) && h('p', { class: 'bad' }, '⚠️ Quái ở đây mạnh hơn đội rất nhiều')); }), h('button', { class: `card choice ${G.finalOpen(s) ? '' : 'off'}`, style: '--c:#4C3F6E', click: () => { if (G.finalOpen(s)) c('dai_la'); else toast(s.chapterDone ? 'Cánh cổng chưa mở. Chờ Chương 2.' : 'Cần nhổ đủ 3 đinh: Phong Châu, Long Biên, Hải Môn'); } }, h('b', {}, 'Thành Đại La'), h('p', {}, s.chapterDone ? 'Cánh cổng chưa mở' : `Bóng Cao Biền, ${stepName(G.FINAL.level)}`), h('p', { class: 'muted' }, s.chapterDone ? 'Chương 2' : 'Trận cuối'))), { cls: 'wide' });
  if (r === 'dai_la') await fight(G.FINAL); else if (r && r !== s.region) { G.enterRegion(s, r); touch(); showWorld(); }
}
async function shop(): Promise<void> { const s = app.s; await dialog('Chợ', () => { const box = h('div', { class: 'grid shop' }), draw = (): void => box.replaceChildren(...ECO.shop.filter((x) => !x.region || s.regions[x.region]).map((x) => { const left = x.perMonth - (s.month.bought[x.id] ?? 0); return h('div', { class: 'card' }, h('div', { class: 'ski' }, matIcon(Object.keys(x.give)[0])), h('b', {}, x.name), h('small', { class: 'muted' }, `Còn ${left} trong tháng`), costs({ coins: G.price(s, x.coins) }, s.bag), btn('Mua', () => { const r = G.buy(s, x.id); if (r) toast(r); else { audio.fx('coin'); touch(); draw(); } }, left ? '' : 'off')); })); draw(); return [box, chestPanel()]; }, { cls: 'wide' }); }
/** Rương Văn Lang at the market. Its odds come from the data it is opened with. */
function chestPanel(): HTMLElement {
  const s = app.s, c = ECO.chest, out = h('div', { class: 'gives' }), pay = h('div', {}), pct = (p: number): string => `${Math.round(p * 100)}%`, draw = (): void => pay.replaceChildren(costs({ coins: G.chestPrice(s) }, s.bag)); draw();
  return h('div', { class: 'box chest' }, h('b', {}, '🧰 Rương Văn Lang'), h('ul', { class: 'tips' }, c.loot.map((l) => h('li', {}, l.kind === 'relic' ? `${pct(l.p)}: ${l.n} di vật của một tướng bất kỳ trong ${HEROES.length} tướng, tỉ lệ như nhau.` : `${pct(l.p)}: ${l.n} nguyên liệu của một vùng bất kỳ (${REGIONS.map((r) => MATERIALS[r.material].name).join(', ')}), tỉ lệ như nhau.`))), h('div', { class: 'row' }, pay, btn('Mở rương', () => { const g = G.openChest(s); if (!g) { toast('Thiếu Đồng Tiền'); return; } audio.fx('coin'); touch(); draw(); out.replaceChildren(gives(g)); })), out);
}
async function npcDialog(id: string): Promise<void> {
  const s = app.s, n = NPCS.find((x) => x.id === id)!; const got = G.talk(s, id); touch();
  await dialog(n.name, () => { const box = h('div', { class: 'npc' }), draw = (): void => { const rel = G.relation(s, id), asked = s.npcs[id]?.asked === s.month.n; box.replaceChildren(pic(`npcs/${id}/portrait`, 'npcpic'), h('div', {}, h('p', { class: 'muted' }, `${n.role}. ${n.trait}.`), h('p', { class: 'quote' }, `“${rel >= G.FRIEND ? n.friend : n.hello[s.month.n % n.hello.length]}”`), h('div', { class: 'track rel' }, h('i', { class: 'hp gold', style: `transform:scaleX(${Math.max(0, rel) / 100})` })), h('small', { class: 'muted' }, `Thân thiết ${rel}/100${got ? ` (+${got} vì ghé thăm tháng này)` : ''}`), h('div', { class: 'box' }, h('p', {}, n.request.text), costs({ [n.request.mat]: n.request.n }, s.bag), h('div', { class: 'row' }, gives(n.request.give), btn(asked ? 'Đã giúp tháng này' : 'Giúp', () => { const g = G.helpNpc(s, id); if (!g) { toast(asked ? 'Tháng sau quay lại nhé' : 'Thiếu nguyên liệu'); return; } audio.fx('coin'); touch(); draw(); }, asked ? 'off' : ''))))); }; draw(); return box; }, { cls: 'wide' });
}

// ---------- heir ----------
export function showHeir(): void {
  const s = app.s, at = s.heir.step, trial = G.nextTrial(s), block = G.trialBlock(s), need = G.meritNeed(at), full = at >= CULTIVATION.heirMax;
  const skills = h('div', { class: 'col' }), draw = (): void => skills.replaceChildren(...HEIR.skills.map((k) => { const on = s.heir.skills.includes(k.id); return h('button', { class: `box skill pickable ${on ? 'on' : ''}`, 'aria-pressed': String(on), click: () => { if (on) { if (s.heir.skills.length <= 1) return; s.heir.skills = s.heir.skills.filter((q) => q !== k.id); } else s.heir.skills = [...s.heir.skills, k.id].slice(-2); touch(); draw(); } }, icon(`icons/skills/heir_${k.id}`, '🥁', 'ski'), h('div', {}, h('b', {}, k.name), h('span', { class: 'tag' }, k.cost ? `${k.cost} Linh Hỏa` : 'Miễn phí'), h('p', {}, skillText(k)))); })); draw();
  mount('page hero', null, header(G.heirTitle(s)), h('div', { class: 'herowrap' }, h('div', { class: 'herofig', style: '--c:#5A67D8' }, pic(`heir/${s.gender}/card`, 'big'), h('div', { class: 'figcap' }, h('b', {}, s.name), s.flags.long_hoang && h('span', { class: 'tag' }, 'Long Hoàng'), h('small', {}, stepName(at)))), tabs([
    { id: 'r', name: 'Tu vi', body: (): Kid => [h('ol', { class: 'realms' }, REALMS.map((r, i) => h('li', { class: i < realmOf(at) ? 'past' : i === realmOf(at) ? 'now' : '' }, r.name))),
      h('div', { class: 'box' }, h('b', {}, stepName(at)), h('div', { class: 'track' }, h('i', { class: 'hp gold', style: `transform:scaleX(${full ? 1 : need ? s.heir.xp / need : 1})` })), h('p', { class: 'muted' }, full ? 'Đã tới trần của chương này.' : need ? `${s.heir.xp}/${need} tu vi để lên tầng.` : `Đủ ${FLOORS} tầng. Cần đột phá để đi tiếp.${s.heir.xp ? ` Đang tích sẵn ${s.heir.xp} tu vi.` : ''}`), h('p', {}, `Trần tu vi của tướng lúc này: ${stepName(G.stepCap(s))}.`)),
      trial && h('div', { class: 'box' }, h('b', {}, `Đột phá ${REALMS[trial.to].name}: ${trial.name}`), h('p', {}, 'Trần tu vi của tướng tăng thêm một cảnh giới, và được chọn một thiên phú.'), h('p', { class: 'muted' }, `${G.say(s, trial.rule)} Địch ${stepName(trial.level)}. Thua không mất gì.`), btn('Vào thử thách', () => { if (block) toast(block); else void fight(G.trialFight(s)!); }, block ? 'off' : 'pulse')), h('p', { class: 'muted' }, 'Tu vi có được khi thắng trận, hồi sinh đất, gặp kỳ ngộ và bế quan.')] },
    { id: 's', name: 'Chiêu trống', body: (): Kid => [h('p', { class: 'muted' }, 'Mang hai chiêu vào trận.'), skills] },
    { id: 'w', name: 'Vũ khí', body: (): Kid => { const box = h('div', {}), again = (): void => { box.replaceChildren(); put(box, weaponPanel('heir', again)); }; again(); return box; } },
    { id: 't', name: 'Thiên phú', body: (): Kid => (s.heir.traits.length ? s.heir.traits.map((id) => { const t = TRAITS.find((q) => q.id === id)!; return h('div', { class: 'box' }, h('b', {}, t.name), h('p', {}, t.text)); }) : h('p', { class: 'muted' }, 'Mỗi lần đột phá, chọn một thiên phú.')) },
    { id: 'd', name: 'Sắc phong', body: (): Kid => { const l = G.decrees(s); return l.length ? l.map((d) => h('div', { class: 'box' }, h('b', {}, d.name), h('p', { class: 'ok' }, G.say(s, d.good)), h('p', { class: 'bad' }, G.say(s, d.bad)))) : h('p', { class: 'muted' }, 'Nhổ đinh một vùng để ban sắc phong ở đó.'); } }])));
}
// ---------- trials ----------
export function showTrials(): void {
  // The Cổ Loa tower is out of this chapter. Its rules stay in core/game.ts (towerFight).
  const s = app.s;
  mount('page', null, header('Thí Luyện'), h('div', { class: 'scroll' }, h('div', { class: 'cards3' }, G.DUNGEONS.map((d) => { const best = s.dungeons[d.id], n = Math.min(10, best + 1); let pick = n; const lv = h('small', { class: 'muted' }), out = h('b', {}), set = (v: number): void => { pick = Math.max(1, Math.min(n, v)); out.textContent = `Tầng ${pick}`; lv.textContent = `Địch ${stepName(G.dungeonFight(d.id, pick).level)}`; }; set(n); return h('div', { class: 'card' }, h('div', { class: 'ski' }, d.glyph), h('b', {}, d.name), h('p', {}, d.text), h('div', { class: 'row mid' }, btn('−', () => set(pick - 1), 'ghost sm', { 'aria-label': 'Tầng thấp hơn' }), out, btn('+', () => set(pick + 1), 'ghost sm', { 'aria-label': 'Tầng cao hơn' })), lv, btn('Vào', () => void fight(G.dungeonFight(d.id, pick), { back: showTrials }))); }))));
}
// ---------- goals ----------
export function showGoals(): void {
  const s = app.s, row = (g: Goal, kind: 'task' | 'ach'): HTMLElement => { const have = (kind === 'task' ? s.month.stats : s.stats)[g.stat] ?? 0, got = (kind === 'task' ? s.month.claimed : s.achieved).includes(g.id), ok = !got && have >= g.n; return h('div', { class: `goal ${got ? 'got' : ''}` }, h('div', {}, h('b', {}, g.text), h('div', { class: 'track' }, h('i', { class: 'hp gold', style: `transform:scaleX(${Math.min(1, have / g.n)})` })), h('small', { class: 'muted' }, `${Math.min(have, g.n)}/${g.n}`)), gives(g.give), got ? h('span', { class: 'ok' }, 'Đã nhận') : btn('Nhận', () => { if (!G.claim(s, kind, g.id)) return; audio.fx('coin'); touch(); showGoals(); }, ok ? '' : 'off')); };
  const all = btn('Nhận hết', () => { for (const g of TASKS) G.claim(s, 'task', g.id); for (const g of ACHIEVEMENTS) G.claim(s, 'ach', g.id); audio.fx('coin'); touch(); showGoals(); }, goalsReady(s) ? '' : 'off'); const sort = (l: Goal[], k: 'task' | 'ach'): Goal[] => { const r = (g: Goal): number => ((k === 'task' ? G.taskReady : G.achReady)(s, g) ? 0 : (k === 'task' ? s.month.claimed : s.achieved).includes(g.id) ? 2 : 1); return [...l].sort((a, b) => r(a) - r(b)); };
  mount('page', null, header('Nhiệm vụ'), h('div', { class: 'scroll cols' }, h('section', {}, h('div', { class: 'row' }, h('h2', {}, 'Tháng này'), all), sort(TASKS, 'task').map((g) => row(g, 'task'))), h('section', {}, h('h2', {}, 'Thành tựu'), sort(ACHIEVEMENTS, 'ach').map((g) => row(g, 'ach')))));
}
