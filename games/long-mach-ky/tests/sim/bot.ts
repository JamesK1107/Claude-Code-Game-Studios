import { Battle, type BattleSetup } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { ACHIEVEMENTS, DECREES, ECO, EVENTS, NPCS, REGIONS, STAGES, TASKS, TRAITS } from '../../src/core/config';
import { HEROES, heroDef } from '../../src/core/content';
import { OPENING, beforeBoss, due, finish } from '../../src/core/story';
import { Rng } from '../../src/core/rng';
import { findPath } from '../../src/core/world';

export interface BotOpts { seed: number; random?: boolean; noSummon?: boolean; unlucky?: boolean; weapons?: boolean; /** Keeps sweeping before Đại La until one hero reaches the last tier. */ chase?: boolean; /** Sees the first fight against each boss before it is played. */ onBoss?: (region: string, setup: BattleSetup) => void }
/** What the balance targets of ticket S10 look at. `first` is the first try of each boss. */
export interface Marks { first: Record<string, { win: boolean; heir: number; team: number; wps: number[]; day: number }>; plain: [won: number, all: number]; tier3?: { sweeps: number; day: number } }
export interface BotLog { marks: Marks; fights: number; losses: number; grinds: number; sweeps: number; turns: number; done: boolean; day: number; pulls: number; ssr: number; perRegion: Record<string, { fights: number; losses: number; lv: number; pulls: number }>; stuck?: string }
/** Plays the whole campaign with the same rules the player has. */
export function playCampaign(o: BotOpts): { s: G.GameState; log: BotLog } {
  const s = G.newGame(o.seed), log: BotLog = { marks: { first: {}, plain: [0, 0] }, fights: 0, losses: 0, grinds: 0, sweeps: 0, turns: 0, done: false, day: 0, pulls: 0, ssr: 0, perRegion: {} }, r = new Rng(o.seed ^ 77);
  const fight = (f: G.FightCtx): boolean => {
    prep();
    if (f.picks) f.team = s.team.slice().sort((a, b) => s.heroes[b].step - s.heroes[a].step || G.power(G.heroStats(s, s.heroes[b])) - G.power(G.heroStats(s, s.heroes[a]))).slice(0, f.picks);
    const boss = f.kind === 'nail' || f.kind === 'final', fresh = boss && !log.marks.first[f.region]; if (fresh) log.marks.first[f.region] = { win: false, heir: s.heir.step, team: s.team.reduce((a, id) => a + s.heroes[id].step, 0) / s.team.length, wps: [s.heir.wp, ...s.team.map((id) => s.heroes[id].wp)], day: s.day };
    const set = G.setupFight(s, f); if (fresh) o.onBoss?.(f.region, structuredClone(set)); const b = new Battle(set); b.start();
    while (!b.over) { const u = b.advance(); if (!u) { if (b.asking) { b.answer(b.asking.right); continue; } break; } if (o.random && u.side === 'ally') { const k = r.pick(u.skills.filter((q) => q.effects && !b.blocked(u, q))); b.act({ skill: k.id, target: r.pick(b.targets(u, k)).uid }); } else b.act(b.choose(u)); }
    log.fights++; log.turns += b.turns; const p = (log.perRegion[f.region] ??= { fights: 0, losses: 0, lv: 0, pulls: 0 }); p.fights++;
    p.lv = Math.max(...s.team.map((id) => s.heroes[id].step)); p.pulls = s.stats.pulls ?? 0;
    if (fresh) log.marks.first[f.region].win = b.over === 'win'; if (['shrine', 'den', 'landmark', 'roam', 'event'].includes(f.kind)) { log.marks.plain[1]++; if (b.over === 'win') log.marks.plain[0]++; }
    if (b.over === 'win') { G.win(s, f); return true; }
    log.losses++; p.losses++; G.lose(s, f); return false;
  };
  const prep = (): void => {
    for (const g of TASKS) G.claim(s, 'task', g.id); for (const g of ACHIEVEMENTS) G.claim(s, 'ach', g.id);
    const t = G.pendingTrait(s); if (t) G.pickTrait(s, TRAITS.filter((q) => q.tier === t)[0].id);
    if (!o.noSummon && G.commonOpen(s)) while (s.bag.coins > 3000 && !G.buyCall(s));
    while (s.bag.calls > 0 && G.summonCommon(s, 1));
    const val = (id: string): number => { const h = s.heroes[id], d = heroDef(id); return { N: 1, R: 2, SR: 3, SSR: 4 }[d.rarity] + h.step * 0.14; };
    const heal = (id: string): boolean => /Hồi/.test(heroDef(id).role), tank = (id: string): boolean => /đòn|Khiêu/.test(heroDef(id).role);
    const all = Object.keys(s.heroes).sort((a, b) => val(b) - val(a));
    const team: string[] = []; const add = (id?: string): void => { if (id && !team.includes(id) && team.length < 5) team.push(id); };
    add(all.find(heal)); add(all.find(tank)); all.filter((id) => !heal(id)).forEach(add); all.forEach(add); s.team = team;
    // Weapons first: stones have no other use. Everyone to the first effect, then one weapon at a time to the last one.
    if (o.weapons !== false) for (let i = 0; i < 60; i++) { const l = ['heir', ...s.team].filter((id) => G.weaponLevel(s, id) < G.WEAPON_MAX), low = l.filter((id) => G.weaponLevel(s, id) < ECO.weapon.open), id = low.length ? low.sort((a, b) => G.weaponLevel(s, a) - G.weaponLevel(s, b))[0] : l.filter((x) => x !== 'heir').sort((a, b) => G.weaponLevel(s, b) - G.weaponLevel(s, a))[0]; if (!id || G.upgradeWeapon(s, id)) break; }
    for (let i = 0; i < 60; i++) { const id = [...s.team].sort((a, b) => s.heroes[a].step - s.heroes[b].step)[0]; if (s.bag.coins < 1500 || G.levelUp(s, id)) break; }
    for (const id of s.team) { G.awaken(s, id); }
  };
  const walk = (id: string): boolean => {
    for (let k = 0; k < 400; k++) {
      const m = G.mapOf(s), q = m.sites.find((z) => z.id === id)!, R = s.regions[s.region];
      if (R.x === q.x && R.y === q.y) return true;
      const p = findPath(m, R, q, G.travel(s));
      if (!p?.path.length) return false;
      const res = G.step(s, p.path[0].x, p.path[0].y); if (res.fight) fight(G.roamFight(s, res.fight));
    }
    return false;
  };
  /** Between fights: sweeps the stages of this region, most wanted relics first. */
  const sweeps = (n: number): void => { const l = G.mapOf(s).sites.filter((q) => G.canSweep(s, q.id)); if (!l.length) return; const want = (id: string): number => G.stageHeroes(s, id).filter((h) => s.team.includes(h)).length; const best = l.sort((a, b) => want(b.id) - want(a.id))[0]; for (let i = 0; i < n; i++) { G.sweep(s, best.id); log.sweeps++; } };
  const grind = (): void => { log.grinds++; sweeps(5); let best = 1; for (const k of ['gold', 'forge', 'awaken']) { let f = Math.min(10, s.dungeons[k] + 1); while (f > 0 && !fight(G.dungeonFight(k, f))) f--; best = Math.max(best, f); } };
  /** Sweeps the stages of one hero, the one closest to the last tier, until it gets there. */
  const chase = (): void => {
    const id = [...s.team].sort((a, b) => (s.heroes[b].awaken - s.heroes[a].awaken) || (s.shards[b] ?? 0) - (s.shards[a] ?? 0))[0]; let n = 0;
    while (s.heroes[id].awaken < 3 && n < 400) {
      const t = s.heroes[id].awaken + 1, c = G.awakenCost(t), poor = REGIONS.find((x) => (s.bag[x.material] ?? 0) < (c.mats[x.material] ?? 0)), short = (s.shards[id] ?? 0) < c.relics;
      const at = REGIONS.map((x) => ({ x, l: Object.keys(STAGES).filter((k) => k.startsWith(`${x.id}:`) && (short ? STAGES[k].includes(id) : x === poor)) })).filter((x) => x.l.length).sort((a, b) => Number(b.x === poor) - Number(a.x === poor))[0]; if (!at) break;
      G.enterRegion(s, at.x.id); if (!G.sweep(s, at.l[0].split(':')[1])) break; n++; G.awaken(s, id);
    }
    if (s.heroes[id].awaken === 3) log.marks.tier3 = { sweeps: n, day: s.day };
  };
  /** Story heroes join when their scenes play. */
  const story = (more: string[] = []): void => { for (const id of [...more, ...due(s)]) finish(s, id); };
  const must = (f: () => G.FightCtx): boolean => { for (let i = 0; i < 14; i++) { if (fight(f())) return true; grind(); } log.stuck = f().title; return false; };
  story(OPENING); if (!must(() => G.PROLOGUE)) return { s, log };
  for (const reg of REGIONS) {
    G.enterRegion(s, reg.id);
    const m = G.mapOf(s), order = m.sites.filter((q) => ['shrine', 'den', 'landmark', 'event', 'npc'].includes(q.type)).sort((a, b) => (a.id === 'shrine0' ? -1 : b.id === 'shrine0' ? 1 : G.progressAt(m, a.x, a.y) - G.progressAt(m, b.x, b.y)));
    for (const q of [...order, m.sites.find((z) => z.id === 'nail')!]) {
      if (!walk(q.id)) { log.stuck = `đường tới ${q.id}`; return { s, log }; }
      story(q.type === 'nail' ? beforeBoss(s, reg.id) : s.flags.story_c5 ? ['c6'] : []);
      if (q.type === 'event') { const e = EVENTS.find((z) => z.id === q.ref)!; const c = e.choices.findIndex((z) => G.canPay(s, z.need)); const f = G.eventFight(s, e.id, c); if (!f || fight(f)) G.resolveEvent(s, e.id, c); }
      else if (q.type === 'npc') { G.talk(s, q.ref!); G.helpNpc(s, NPCS.find((n) => n.id === q.ref)!.id); }
      else if (!must(() => G.siteFight(s, q))) return { s, log };
    }
    s.regions[reg.id].decree = DECREES[reg.id][1].id;
    if (G.nextTrial(s)?.after === reg.id) {
      for (let i = 0; i < 40 && G.trialBlock(s); i++) G.retreat(s);
      if (G.trialBlock(s)) { log.stuck = `đột phá: ${G.trialBlock(s)}`; return { s, log }; }
      if (!must(() => G.trialFight(s)!)) return { s, log };
    }
  }
  if (o.chase) chase();
  story(beforeBoss(s, 'dai_la')); log.done = must(() => G.FINAL); log.day = s.day; log.pulls = s.stats.pulls ?? 0; log.ssr = Object.keys(s.heroes).filter((id) => HEROES.find((h) => h.id === id)!.rarity === 'SSR').length;
  return { s, log };
}
