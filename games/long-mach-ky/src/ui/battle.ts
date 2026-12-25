import { Battle, isBad, type BattleEvent, type Unit } from '../core/battle/battle';
import * as G from '../core/game';
import { ECO } from '../core/config';
import { enemyDef } from '../core/content';
import type { FxId, SkillDef, StatusId } from '../core/types';
import { stepName, stepShort } from '../core/realm';
import { art } from '../presentation/art';
import { eventFx, skillFx } from '../presentation/fx';
import { audio } from '../presentation/audio';
import { stage } from '../presentation/stage';
import { BattleScene } from '../scenes/battleScene';
import { saveSettings, settings } from '../platform/storage';
import { app, dialog, dialogsOpen, mount } from './app';
import { btn, h, icon, pic } from './dom';
import { askScene, finish, nameScene } from '../core/story';
import { playScene } from './story';
import { tip } from './tip';
import { BattleTalk } from './talk';
import { STATUS, kindText, skillText } from './text';

interface Bar { el: HTMLElement; hp: HTMLElement; ghost: HTMLElement; sh: HTMLElement; st: HTMLElement; tx: HTMLElement; stack: HTMLElement; v: { hp: number; sh: number; max: number; st: Map<StatusId, number>; stacks: Record<string, number>; name: string; art: string; masked: boolean } }
export const skillKey = (u: { ref: string; heir?: boolean }, s: SkillDef, all: SkillDef[]): string => (u.heir ? (s.id === '0' ? 'ui/drum' : `icons/skills/heir_${s.id}`) : `icons/skills/${u.ref}_${all.indexOf(s) + 1}`);
export const skillGlyph = (s: SkillDef, g: string): string => (!s.effects ? '🌀' : s.effects.some((f) => f.t === 'heal') ? '💚' : s.effects.some((f) => f.t === 'shield') ? '🛡️' : s.effects.some((f) => f.t === 'revive') ? '🕊️' : s.effects.some((f) => f.t === 'gauge' && f.v > 0) ? '💨' : (s.cost ?? 0) >= 3 ? '💥' : (s.cost ?? 0) > 0 ? '✴️' : g);

/** Runs one battle on screen. The rules already happened in Battle; this only shows its events and asks for commands. */
/** How a fight ended on screen. `timeout`: lost with the ally turns used up. */
export interface BattleEnd { won: boolean; timeout: boolean }
export async function playBattle(f: G.FightCtx, o: { tutorial?: boolean } = {}): Promise<BattleEnd> {
  const s = app.s, b = new Battle(G.setupFight(s, f)), scene = new BattleScene(f.region);
  const bars = new Map<number, Bar>(), orig = new Map<number, { art: string; name: string; scale?: number }>(); let auto = settings.auto && !o.tutorial, focus: number | undefined, quit = false, pick: ((c: { skill: string; target: number } | null) => void) | null = null, boss: number | null = null, choosing: { u: Unit; skill: SkillDef } | null = null, lasted = 0, turnOf: number | null = null;
  const heirId = b.units.find((u) => u.heir)?.uid;
  const W = (): number => root.clientWidth, H = (): number => root.clientHeight;
  // ---------- layout ----------
  const field = h('div', { class: 'bfield' }), order = h('div', { class: 'border', 'aria-label': 'Thứ tự lượt' }), fire = h('div', { class: 'fire', 'aria-label': 'Linh Hỏa' }), skills = h('div', { class: 'skills' }), info = h('div', { class: 'skillinfo' }), banner = h('div', { class: 'bbanner' }), bossBar = h('div', { class: 'bossbar', hidden: true }), wave = h('span', {}, ''), count = h('span', { class: 'bcount', hidden: true }), hint = h('div', { class: 'bhint', hidden: true });
  const autoB = btn('Tự động', () => { auto = !auto; settings.auto = auto; saveSettings(); paintAuto(); if (auto && pick) pick(null); }, 'ghost sm'), speedB = btn('×1', () => { settings.speed = settings.speed >= 3 ? 1 : settings.speed + 1; saveSettings(); paintAuto(); }, 'ghost sm');
  const paintAuto = (): void => { autoB.classList.toggle('on', auto); autoB.setAttribute('aria-pressed', String(auto)); speedB.textContent = `×${settings.speed}`; stage.speed = settings.speed * (auto ? 1.15 : 1); };
  const root = mount('battle', () => { quit = true; stage.speed = 1; stage.finishAll(); }, field, h('div', { class: 'btop' }, h('div', { class: 'btitle' }, h('b', {}, f.title), wave, count), order, h('div', { class: 'bmenu' }, speedB, autoB, btn('☰', () => void menu(), 'ghost sm', { 'aria-label': 'Menu trận đấu' }))), bossBar, banner, hint, h('div', { class: 'bbottom' }, fire, h('div', { class: 'bright' }, info, skills)));
  const menu = async (): Promise<void> => { const w = stage.speed; stage.speed = 0; const r = await dialog<string>('Tạm dừng', (c) => [f.hint && h('p', { class: 'note' }, f.hint), h('div', { class: 'col' }, btn('Đánh tiếp', () => c('go')), !o.tutorial && btn('Rút lui (tính là thua)', () => c('quit'), 'ghost'))]); stage.speed = w; if (r === 'quit') { quit = true; stage.finishAll(); pick?.(null); } };
  paintAuto(); if (f.hint && f.kind !== 'tower' && f.kind !== 'trial') { hint.textContent = f.hint; hint.hidden = false; setTimeout(() => { hint.hidden = true; }, 9000); }

  // ---------- unit bars ----------
  const addBar = (u: Unit): void => {
    const hp = h('i', { class: 'hp' }), ghost = h('i', { class: 'ghost' }), sh = h('i', { class: 'sh' }), st = h('div', { class: 'sts' }), tx = h('b', {}), stack = h('em', {}); const el = h('button', { class: `ubar ${u.side}${u.boss ? ' boss' : ''}`, 'aria-label': u.name, on: { click: () => tap(u.uid) } }, h('div', { class: 'bars' }, h('div', { class: 'tags' }, h('small', {}, stepShort(u.level)), tx), h('div', { class: 'track' }, ghost, hp, sh), stack), st);
    if (u.heir) el.classList.add('heir'); field.append(el); const bar: Bar = { el, hp, ghost, sh, st, tx, stack, v: { hp: u.hp, sh: u.shield, max: u.stats.hp, st: new Map(u.statuses.map((q) => [q.id, q.turns])), stacks: { ...u.stacks }, name: u.name, art: u.art, masked: false } }; bars.set(u.uid, bar); draw(u.uid);
  };
  const draw = (uid: number): void => {
    const q = bars.get(uid); if (!q) return; const v = q.v; q.el.classList.toggle('masked', v.masked); const p = v.masked ? 1 : v.hp / v.max; q.hp.style.transform = `scaleX(${p})`; q.ghost.style.transform = `scaleX(${p})`; q.sh.style.transform = `scaleX(${Math.min(1, v.sh / v.max)})`; q.hp.classList.toggle('low', p < 0.35); q.tx.textContent = v.masked ? '???' : settings.numbers ? String(Math.max(0, Math.round(v.hp))) : '';
    q.st.replaceChildren(...[...v.st].slice(0, 6).map(([id, t]) => h('span', { class: `st ${isBad(id) ? 'bad' : 'good'}`, title: `${STATUS[id].n}: ${STATUS[id].d}` }, icon(`ui/status_${id}`, STATUS[id].g, 'sti'), h('sub', {}, String(t)))));
    const k = Object.entries(v.stacks).filter(([n, c]) => c > 0 && /[A-ZÀ-Ỹ ]/.test(n)); q.stack.textContent = k.length ? k.map(([n, c]) => `${n} ${c}`).join(' · ') : '';
    if (uid === boss) { bossBar.hidden = v.masked || v.hp <= 0; bossBar.replaceChildren(h('b', {}, v.name), h('div', { class: 'track' }, h('i', { class: 'hp', style: `transform:scaleX(${v.hp / v.max})` }), h('i', { class: 'sh', style: `transform:scaleX(${Math.min(1, v.sh / v.max)})` })), h('small', {}, `${Math.ceil((v.hp / v.max) * 100)}%`)); }
  };
  const float = (uid: number, text: string, cls: string): void => { const p = scene.project(scene.center(uid, 0.8), W(), H()), e = h('div', { class: `fl ${cls}`, style: `left:${p.x + (Math.random() - 0.5) * 46}px;top:${p.y + (Math.random() - 0.5) * 22}px;animation-duration:${1 / Math.max(1, Math.sqrt(stage.speed || 1))}s` }, text); field.append(e); setTimeout(() => e.remove(), 1000); };
  const say = (t: string): void => { banner.textContent = t; banner.classList.remove('go'); void banner.offsetWidth; banner.classList.add('go'); };
  const baseUpdate = scene.update.bind(scene); scene.update = (dt, t): void => { baseUpdate(dt, t); lines.place(); const w = W(), hh = H(); for (const [uid, q] of bars) { const v = scene.units.get(uid); if (!v || v.dead || v.hidden) { q.el.style.visibility = 'hidden'; continue; } const p = scene.project(v.group.position.clone().setY(v.group.position.y + v.height + 0.18), w, hh); q.el.style.visibility = 'visible'; q.el.style.transform = `translate(-50%,-100%) translate(${p.x.toFixed(1)}px,${Math.max(p.y, hh * 0.15).toFixed(1)}px)`; q.el.style.zIndex = String(Math.round(v.group.position.z * 10) + 100); } };
  field.addEventListener('pointerup', (e) => { if ((e.target as HTMLElement).closest('.ubar')) return; const r = field.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best: number | null = null, d = Infinity; for (const [uid, v] of scene.units) { if (v.dead || v.hidden) continue; const a = scene.project(v.group.position, W(), H()), c = scene.project(scene.center(uid, 1), W(), H()), hw = (a.y - c.y) * 0.38; if (x < a.x - hw || x > a.x + hw || y > a.y + 8 || y < c.y - 6) continue; const q = Math.abs(x - a.x); if (q < d) { d = q; best = uid; } } if (best !== null) tap(best); });
  const lines = new BattleTalk(f, field, scene, (who) => b.units.find((u) => (who === 'heir' ? u.heir : u.ref === who)));
  // ---------- turn order and fire ----------
  const drawOrder = (): void => {
    const sim = b.units.filter((u) => !u.dead && !u.gone && !u.swallowed && u.erased === undefined).map((u) => ({ u, g: u.gauge, sp: b.spd(u) })), out: Unit[] = turnOf !== null && b.current ? [b.current] : [];
    for (let i = out.length; i < 9 && sim.length; i++) { const n = sim.reduce((a, c) => ((1 - c.g) / c.sp < (1 - a.g) / a.sp ? c : a)), t = Math.max(0, 1 - n.g) / n.sp; sim.forEach((q) => { q.g += q.sp * t; }); n.g = 0; out.push(n.u); }
    order.replaceChildren(...out.map((u, i) => h('span', { class: `ord ${u.side} ${i === 0 && turnOf !== null ? 'now' : ''}`, title: u.name }, pic(`${bars.get(u.uid)?.v.art ?? u.art}/${/^enemies/.test(u.art) ? 'idle' : /^bosses/.test(u.art) ? 'portrait' : 'icon'}`, 'crop'), art.has('ui/node_frame') && h('img', { src: art.url('ui/node_frame'), class: 'nf', alt: '' }))));
  };
  const drawFire = (n: number, ring: number, cap: number, need = 0): void => { fire.replaceChildren(h('div', { class: 'ring', title: 'Mỗi lượt phe ta thêm một vạch. Đủ 5 vạch hồi Linh Hỏa.' }, ...Array.from({ length: 5 }, (_, i) => h('i', { class: i < ring ? 'on' : '' })), h('b', {}, String(n))), h('div', { class: 'flames' }, ...Array.from({ length: 8 }, (_, i) => h('span', { class: `flame ${i >= cap ? 'lock' : i < n ? (i >= n - need ? 'use' : 'on') : ''}` }, i >= cap ? '📌' : icon(i < n ? 'ui/fire_on' : 'ui/fire_off', '🔥'))))); };

  // ---------- playing events ----------
  /** The skill being played, so its blows know which picture to use. */
  let now: { skill: SkillDef; uid: number } | null = null;
  const hasFx = (k: string): boolean => scene.fx.has(k.slice(3) as FxId);
  const apply = async (e: BattleEvent): Promise<void> => {
    const q = 'uid' in e ? bars.get(e.uid) : undefined, v = q?.v, picture = eventFx(e, now?.skill ?? null, hasFx); if (picture && v && 'uid' in e) scene.effect(picture, e.uid, e.e === 'dmg' ? e.src : now?.uid);
    switch (e.e) {
      case 'dmg': if (!v) return; v.hp = e.hp; v.sh = e.shield; draw(e.uid); if (v.hp > 0 && v.hp <= v.max / 2 && q!.el.classList.contains('enemy') && (boss === null || boss === e.uid)) lines.cue('half'); scene.hurt(e.uid, e.crit, { burn: '#FF7A2F', poison: '#A855F7', stake: '#8B5E34', delay: '#9CA3AF', hit: '#ffffff' }[e.kind]); if (settings.numbers) float(e.uid, `${e.crit ? '' : ''}${e.v}`, `dmg ${e.crit ? 'crit' : ''} ${e.kind}`); audio.fx(e.crit ? 'crit' : 'hit'); if (e.crit) stage.hitStop(0.06); break;
      case 'heal': if (!v) return; v.hp = e.hp; draw(e.uid); if (e.v > 0) { scene.buff(e.uid, '#3EE08F'); float(e.uid, `+${e.v}`, 'heal'); audio.fx('heal'); } break;
      case 'shield': if (!v) return; v.sh = e.v; draw(e.uid); scene.buff(e.uid, '#8FD3FF'); audio.fx('shield'); break;
      case 'status': if (!v) return; v.st.set(e.s, e.turns); draw(e.uid); float(e.uid, STATUS[e.s].n, isBad(e.s) ? 'bad' : 'good'); scene.buff(e.uid, isBad(e.s) ? '#A855F7' : '#F2B33D'); if (isBad(e.s)) audio.fx('debuff'); break;
      case 'unstatus': if (v) { v.st.delete(e.s); draw(e.uid); } break;
      case 'resist': float(e.uid, 'Kháng', 'note'); break; case 'gauge': if (Math.abs(e.v) >= 0.1) float(e.uid, e.v > 0 ? 'Đẩy lượt' : 'Lùi lượt', e.v > 0 ? 'good' : 'bad'); drawOrder(); break;
      case 'fire': drawFire(e.fire, e.ring, e.cap); if (e.v > 0) audio.fx('fire'); break;
      case 'stack': if (v) { v.stacks[e.k] = e.n; draw(e.uid); } break;
      case 'death': { if (v) { v.hp = 0; v.sh = 0; v.st.clear(); draw(e.uid); } audio.fx('death'); if (heirId === e.uid) fire.classList.add('mute'); const u = b.units.find((x) => x.uid === e.uid); await scene.die(e.uid); if (u?.side === 'enemy' || !u) { if (u?.role || u?.boss) { scene.remove(e.uid); bars.get(e.uid)?.el.remove(); bars.delete(e.uid); } }
        if (u?.role === 'illusion' && boss !== null && !b.units.some((x) => x.role === 'illusion' && !x.dead)) { const B = scene.units.get(boss), oo = orig.get(boss), bv = bars.get(boss); if (B && oo && bv && !B.dead) { bv.v.masked = false; bv.v.name = oo.name; bv.v.art = oo.art; B.unit.scale = oo.scale; await B.morph(oo.art); slots(); scene.buff(boss, '#F2B33D'); draw(boss); say(`${oo.name} hiện nguyên hình!`); } } break; }
      case 'revive': if (v) { v.hp = e.hp; draw(e.uid); } audio.fx('bloom'); if (heirId === e.uid) fire.classList.remove('mute'); await scene.revive(e.uid); break;
      case 'skip': float(e.uid, `${STATUS[e.why].n}!`, 'bad'); await stage.wait(0.35); break;
      case 'note': if (e.charge) lines.cue('charge'); say(e.text); float(e.uid, e.text.length < 14 ? e.text : '!', 'note'); await stage.wait(0.55); break;
      case 'spawn': orig.set(e.unit.uid, { art: e.unit.art, name: e.unit.name }); addBar(e.unit); if (e.unit.role === 'illusion') { bars.get(e.unit.uid)!.v.masked = true; draw(e.unit.uid); } await scene.add(e.unit); slots(); break;
      case 'morph': { const U = scene.units.get(e.uid); if (v && U) { v.name = e.name; v.art = e.art; if (e.name.endsWith('?')) { v.masked = true; U.unit.scale = 1; } const real = b.units.find((x) => x.uid === e.uid); if (real && !e.name.endsWith('?')) { U.unit.scale = real.scale; v.max = real.stats.hp; v.hp = real.hp; } await U.morph(e.art); scene.buff(e.uid, '#ffffff'); draw(e.uid); slots(); } break; }
      case 'swallow': await scene.vanish(e.uid, true, e.by); break; case 'release': case 'recall': await scene.vanish(e.uid, false); if (e.e === 'recall') scene.buff(e.uid, '#F2B33D'); drawOrder(); break;
      case 'erase': audio.fx('debuff'); await scene.vanish(e.uid, true); drawOrder(); break;
      case 'named': await playScene(nameScene(), 'c18', () => { if (f.kind === 'final') finish(s, 'c18'); }); audio.fx('bloom'); break;
      case 'turn': turnOf = e.uid; if (bars.get(e.uid)?.el.classList.contains('ally')) lasted++; if (!f.survive && b.playerTurns >= ECO.battle.warnTurns) { count.hidden = false; count.textContent = `Lượt ${Math.min(b.playerTurns, ECO.battle.maxTurns)}/${ECO.battle.maxTurns}`; } if (f.survive) { wave.textContent = `Trụ ${Math.min(lasted, f.survive)}/${f.survive} lượt`; } scene.turnRing(e.uid); drawOrder(); if (o.tutorial) break; await stage.wait(0.1); break;
      default: break;
    }
  };
  const slots = (): void => { for (const [uid, v] of scene.units) { const u = b.units.find((x) => x.uid === uid); if (u) { v.unit.slot = u.slot; } } scene.rearrange(); };
  const HIT = new Set(['dmg', 'heal', 'shield', 'status', 'unstatus', 'resist', 'gauge', 'stack', 'fire', 'death', 'revive', 'swallow', 'release', 'spawn', 'morph']);
  const play = async (list: BattleEvent[]): Promise<void> => {
    for (let i = 0; i < list.length && !quit; i++) {
      const e = list[i];
      if (e.e === 'wave') { if (e.n > 1) { for (const [k, v] of [...scene.units]) if (v.unit.side === 'enemy') { bars.get(k)?.el.remove(); bars.delete(k); } scene.clearEnemies(); } wave.textContent = e.total > 1 ? `Đợt ${e.n}/${e.total}` : ''; if (e.total > 1) say(`Đợt ${e.n}`); for (const u of e.units) { orig.set(u.uid, { art: u.art, name: u.name, scale: u.scale }); if (u.boss) boss = u.uid; addBar(u); } await Promise.all(e.units.map((u) => scene.add(u))); if (boss !== null && f.waves[e.n - 1].length === 1) draw(boss); continue; }
      if (e.e === 'skill') {
        const grp: BattleEvent[] = []; while (i + 1 < list.length && HIT.has(list[i + 1].e)) grp.push(list[++i]); const u = b.units.find((x) => x.uid === e.uid), sk = e.skill, name = bars.get(e.uid)?.v.name ?? u?.name ?? ''; if (!e.counter && u && (sk.cost ?? 0) >= 3) lines.cue('ult', u.ref);
        if (e.counter) float(e.uid, sk.passive ? sk.name : 'Phản đòn', 'note'); else if (u && !u.heir) float(e.uid, sk.name, 'skn');
        if (!e.counter && u && settings.cutin !== 'off' && !settings.reduced && ((sk.cost ?? 0) >= 3 || sk.shout !== undefined || (sk.sfx && u.boss))) await cutin(u, sk, name);
        const dead = scene.units.get(e.uid)?.dead; const hits = grp.filter((x) => x.e === 'dmg').length;
        now = { skill: sk, uid: e.uid }; const run = async (): Promise<void> => { audio.fx('skill'); if (sk.sfx && !e.counter) { scene.shake(0.25); } let lastU = -1; for (const x of grp) { if (quit) return; const same = x.e === 'dmg' && 'uid' in x && x.uid === lastU; if (same) await stage.wait(Math.max(0.05, 0.13 - hits * 0.006)); if (x.e === 'dmg') lastU = x.uid; await apply(x); } };
        if (dead) await run(); else await scene.strike(e.uid, e.targets.length ? e.targets : [e.uid], sk.anim ?? 'cast', run, scene.fx.has(skillFx(sk))); now = null; await stage.wait(0.08); continue;
      }
      if (e.e === 'end') { await stage.wait(0.3); continue; }
      await apply(e); if (e.e === 'dmg') await stage.wait(0.16);
    }
    // The rules are the truth: correct any drift after each batch.
    if (!quit) for (const u of b.units) { const q = bars.get(u.uid); if (!q) continue; q.v.hp = u.hp; q.v.sh = u.shield; q.v.max = u.stats.hp; q.v.st = new Map(u.statuses.map((x) => [x.id, x.turns])); q.v.stacks = { ...u.stacks }; q.el.classList.toggle('core', !!u.core); draw(u.uid); }
  };
  const cutin = async (u: Unit, sk: SkillDef, name: string): Promise<void> => {
    const v = bars.get(u.uid)?.v, base = u.face ?? v?.art ?? u.art, el = h('div', { class: `cutin ${u.side}`, style: `--c:${u.color}`, on: { click: () => { el.dataset.x = '1'; stage.finishAll(); } } }, h('div', { class: 'slab' }, h('div', { class: 'lines' }), pic(`${base}/portrait`, 'face'), h('div', { class: 'cname' }, h('small', {}, name), h('b', {}, sk.name), sk.shout && h('q', {}, sk.shout))), sk.sfx && h('div', { class: 'csfx' }, sk.sfx));
    document.getElementById('overlay')!.append(el); audio.fx('drum'); await stage.wait(settings.cutin === 'full' ? 0.95 : 0.5); el.classList.add('out'); setTimeout(() => el.remove(), 180);
  };

  // ---------- commands ----------
  const skillButtons = (u: Unit): void => {
    skills.replaceChildren(...u.skills.map((k, i) => { const no = b.blocked(u, k), on = choosing?.skill === k; return h('button', { class: `sk ${on ? 'on' : ''} ${no ? 'off' : ''} ${!k.effects ? 'pas' : ''}`, 'aria-label': `${k.name}. ${skillText(k)}`, 'aria-disabled': no ? 'true' : undefined, click: () => { if (no) { info.replaceChildren(h('b', {}, k.name), h('span', {}, ` ${no}. ${skillText(k)}`)); return; } if (on) { const t = b.targets(u, k); const kind = b.targetKind(u, k); if (kind !== 'enemy' && kind !== 'ally') return pick?.({ skill: k.id, target: t[0].uid }); if (t.length === 1) return pick?.({ skill: k.id, target: t[0].uid }); } select(u, k); } }, icon(skillKey(u, k, u.skills), skillGlyph(k, u.glyph), 'ski'), (k.cost ?? 0) > 0 && h('span', { class: 'cost' }, String(k.cost)), (u.cds[k.id] ?? 0) > 0 && h('span', { class: 'cd' }, String(u.cds[k.id])), h('small', {}, k.name), h('kbd', {}, String(i + 1))); }));
  };
  const select = (u: Unit, k: SkillDef): void => {
    choosing = { u, skill: k }; const kind = b.targetKind(u, k), legal = new Set(b.targets(u, k).map((x) => x.uid)); for (const [uid, q] of bars) { q.el.classList.toggle('pick', legal.has(uid)); q.el.classList.toggle('foe', kind.startsWith('enem') || kind === 'random_enemies'); } if (kind === 'dead_ally') { const d = b.targets(u, k)[0]; if (d) legal.add(d.uid); }
    for (const [uid, v] of scene.units) v.u.rim.value = legal.has(uid) ? 1 : 0; info.replaceChildren(h('b', {}, k.name), h('span', { class: 'who' }, u.name), h('span', {}, skillText(k)), kind === 'dead_ally' ? h('span', { class: 'chips' }, b.targets(u, k).map((x) => h('button', { class: 'chip', click: () => pick?.({ skill: k.id, target: x.uid }) }, `Gọi ${x.name} dậy`))) : h('em', {}, kind === 'enemy' || kind === 'ally' ? `Chạm ${kindText(kind)} để dùng` : 'Chạm mục tiêu hoặc bấm lại chiêu để dùng')); drawFire(b.fire, b.ring, b.cap, k.cost ?? 0); skillButtons(u);
  };
  const tap = (uid: number): void => { if (choosing && pick) { const l = b.targets(choosing.u, choosing.skill); if (l.some((x) => x.uid === uid)) { audio.fx('tap'); pick({ skill: choosing.skill.id, target: uid }); } else inspect(uid); } else if (auto && bars.has(uid) && b.units.find((x) => x.uid === uid)?.side === 'enemy') { focus = focus === uid ? undefined : uid; for (const [k, q] of bars) q.el.classList.toggle('focus', k === focus); } else inspect(uid); };
  const inspect = (uid: number): void => { const u = b.units.find((x) => x.uid === uid), v = bars.get(uid)?.v; if (!u || !v) return; info.replaceChildren(h('b', {}, v.name), h('span', { class: 'who' }, stepName(u.level)), h('span', {}, v.masked ? 'Không rõ thật giả.' : `Máu ${u.hp}/${u.stats.hp} · Công ${Math.round(b.atk(u))} · Giáp ${Math.round(b.def(u))} · Tốc ${Math.round(b.spd(u))}. ${u.statuses.map((x) => `${STATUS[x.id].n} (${STATUS[x.id].d})`).join(', ')}`)); };
  const command = (u: Unit): Promise<{ skill: string; target: number } | null> => new Promise((ok) => { pick = (c): void => { pick = null; choosing = null; skills.replaceChildren(); info.replaceChildren(); for (const q of bars.values()) q.el.classList.remove('pick'); for (const v of scene.units.values()) v.u.rim.value = 0; ok(c); }; select(u, u.skills.find((k) => k.effects && !b.blocked(u, k))!); });
  const keys = (e: KeyboardEvent): void => { if (dialogsOpen() || !choosing || !pick) return; const n = Number(e.key); if (n >= 1 && n <= choosing.u.skills.length) (skills.children[n - 1] as HTMLElement).click(); else if ((e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement).closest?.('button')) { e.preventDefault(); pick({ skill: choosing.skill.id, target: b.targets(choosing.u, choosing.skill)[0].uid }); } };
  window.addEventListener('keydown', keys);

  /** A wiped name. Even auto mode stops here: remembering is the player's part. */
  let asked = false; const recall = async (): Promise<void> => { const p = await playScene(askScene(b.asking!, !asked), 'c18'); asked = true; if (quit) return; b.answer(Number(p.name)); await play(b.drain()); };

  // ---------- loop ----------
  audio.play(f.waves.some((w) => w.some((x) => enemyDef(x).boss)) ? 'boss' : 'battle'); stage.show(scene); (window as unknown as { __battle?: Battle }).__battle = b;
  await scene.load(); if (!quit) { for (const u of b.units) addBar(structuredClone(u)); void Promise.all(b.units.map((u) => scene.add(structuredClone(u)))); drawFire(b.fire, 0, b.cap); b.start(); await play(b.drain()); drawOrder(); lines.cue('start'); }
  if (f.kind !== 'prologue') tip(root, 'drum');
  if (o.tutorial) { hint.textContent = 'Chọn chiêu ở góc phải rồi chạm vào kẻ địch. Chiêu mạnh tốn Linh Hỏa 🔥.'; hint.hidden = false; }
  while (!b.over && !quit) {
    const u = b.advance(); await play(b.drain()); if (b.asking && !quit) { await recall(); continue; } if (!u || quit || b.over) { if (!u) continue; break; }
    let c: { skill: string; target: number } | null = null; if (u.side === 'ally' && !auto) { c = await command(u); if (quit) break; if (o.tutorial) hint.hidden = true; }
    c ??= b.choose(u, u.side === 'ally' ? focus : undefined); b.act(c); turnOf = null; await play(b.drain()); drawOrder();
    if (focus !== undefined && !b.units.some((x) => x.uid === focus && !x.dead)) focus = undefined;
  }
  window.removeEventListener('keydown', keys); const won = b.over === 'win' && !quit; stage.speed = 1; scene.turnRing(-1); if (won) { audio.fx('win'); say('THẮNG!'); lines.cue('win'); await scene.win(); } else { audio.fx('lose'); say(quit ? 'Rút lui' : 'Thất bại'); await stage.wait(0.8); }
  return { won, timeout: b.timeout && !quit };
}
