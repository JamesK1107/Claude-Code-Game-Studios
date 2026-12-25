import { Battle } from '../../src/core/battle/battle';
import * as G from '../../src/core/game';
import { ACHIEVEMENTS, DECREES, EVENTS, NPCS, REALMS, REGIONS, TASKS, TRAITS } from '../../src/core/config';
import { HEROES, heroDef } from '../../src/core/content';
import { Rng } from '../../src/core/rng';
import { findPath } from '../../src/core/world';

export interface BotOpts { seed: number; random?: boolean; noSummon?: boolean; unlucky?: boolean; seals?: boolean }
export interface BotLog { fights: number; losses: number; grinds: number; turns: number; done: boolean; day: number; pulls: number; ssr: number; perRegion: Record<string, { fights: number; losses: number; lv: number; pulls: number }>; stuck?: string }
/** Plays the whole campaign with the same rules the player has. */
export function playCampaign(o: BotOpts): { s: G.GameState; log: BotLog } {
  const s = G.newGame(o.seed), log: BotLog = { fights: 0, losses: 0, grinds: 0, turns: 0, done: false, day: 0, pulls: 0, ssr: 0, perRegion: {} }, r = new Rng(o.seed ^ 77);
  const fight = (f: G.FightCtx): boolean => {
    prep();
    const b = new Battle(G.setupFight(s, f)); b.start();
    while (!b.over) { const u = b.advance(); if (!u) break; if (o.random && u.side === 'ally') { const k = r.pick(u.skills.filter((q) => q.effects && !b.blocked(u, q))); b.act({ skill: k.id, target: r.pick(b.targets(u, k)).uid }); } else b.act(b.choose(u)); }
    log.fights++; log.turns += b.turns; const p = (log.perRegion[f.region] ??= { fights: 0, losses: 0, lv: 0, pulls: 0 }); p.fights++;
    p.lv = Math.max(...s.team.map((id) => s.heroes[id].lv)); p.pulls = s.stats.pulls ?? 0;
    if (b.over === 'win') { G.win(s, f); return true; }
    log.losses++; p.losses++; G.lose(s, f); return false;
  };
  /** Coins held back for the next breakthrough once its merit is ready. */
  const keep = (): number => { const n = REALMS[s.heir.realm + 1]?.need; return n && s.regions[s.region]?.nail ? n.coins + 3000 : 1500; };
  const prep = (): void => {
    for (const g of TASKS) G.claim(s, 'task', g.id); for (const g of ACHIEVEMENTS) G.claim(s, 'ach', g.id);
    const t = G.pendingTrait(s); if (t) G.pickTrait(s, TRAITS.filter((q) => q.tier === t)[t === 3 ? 1 : 0].id);
    if (!o.noSummon) while (s.flags.shrineOnce && G.summonCost(s, 1)) G.summon(s, 1);
    for (const id of Object.keys(s.shards)) while (G.redeemShards(s, id));
    const val = (id: string): number => { const h = s.heroes[id], d = heroDef(id); return { N: 1, R: 2, SR: 3, SSR: 4 }[d.rarity] + h.lv * 0.12 + h.star * 0.3; };
    const heal = (id: string): boolean => /Hồi/.test(heroDef(id).role), tank = (id: string): boolean => /đòn|Khiêu/.test(heroDef(id).role);
    const all = Object.keys(s.heroes).sort((a, b) => val(b) - val(a));
    const team: string[] = []; const add = (id?: string): void => { if (id && !team.includes(id) && team.length < 5) team.push(id); };
    add(all.find(heal)); add(all.find(tank)); all.filter((id) => !heal(id)).forEach(add); all.forEach(add); s.team = team;
    for (let i = 0; i < 40; i++) { const id = [...s.team].sort((a, b) => s.heroes[a].lv - s.heroes[b].lv)[0]; if (s.bag.coins < keep() || G.levelUp(s, id)) { let ok = false; for (const t2 of s.team) if (!G.starUp(s, t2)) ok = true; if (!ok) break; } }
    for (const id of s.team) { G.starUp(s, id); G.awaken(s, id); if (o.seals !== false) { G.autoEquip(s, id); for (const u of s.heroes[id].seals) { const x = s.seals.find((q) => q.uid === u); while (x && x.lv < 6 && s.bag.coins > 6000 + keep()) if (G.upgradeSeal(s, x.uid)) break; } } }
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
  const grind = (): void => { log.grinds++; let best = 1; for (const k of ['gold', 'seal', 'awaken']) { let f = Math.min(10, s.dungeons[k] + 1); while (f > 0 && !fight(G.dungeonFight(k, f))) f--; best = Math.max(best, f); } };
  const must = (f: () => G.FightCtx): boolean => { for (let i = 0; i < 14; i++) { if (fight(f())) return true; grind(); } log.stuck = f().title; return false; };
  if (!must(() => G.PROLOGUE)) return { s, log };
  for (const reg of REGIONS) {
    G.enterRegion(s, reg.id);
    const m = G.mapOf(s), order = m.sites.filter((q) => ['shrine', 'den', 'landmark', 'event', 'npc'].includes(q.type)).sort((a, b) => (a.id === 'shrine0' ? -1 : b.id === 'shrine0' ? 1 : G.progressAt(m, a.x, a.y) - G.progressAt(m, b.x, b.y)));
    for (const q of [...order, m.sites.find((z) => z.id === 'nail')!]) {
      if (!walk(q.id)) { log.stuck = `đường tới ${q.id}`; return { s, log }; }
      if (q.type === 'event') { const e = EVENTS.find((z) => z.id === q.ref)!; const c = e.choices.findIndex((z) => G.canPay(s, z.need)); const f = G.eventFight(s, e.id, c); if (!f || fight(f)) G.resolveEvent(s, e.id, c); }
      else if (q.type === 'npc') { G.talk(s, q.ref!); G.helpNpc(s, NPCS.find((n) => n.id === q.ref)!.id); }
      else if (!must(() => G.siteFight(s, q))) return { s, log };
      if (q.id === 'shrine0') { if (!s.flags.freeTen) G.summon(s, 10); s.flags.shrineOnce = true; }
    }
    s.regions[reg.id].decree = DECREES[reg.id][1].id;
    for (let i = 0; i < 25 && G.trialBlock(s); i++) grind();
    if (G.trialBlock(s)) { log.stuck = `đột phá: ${G.trialBlock(s)}`; return { s, log }; }
    if (!must(() => G.trialFight(s)!)) return { s, log };
  }
  log.done = must(() => G.FINAL); log.day = s.day; log.pulls = s.stats.pulls ?? 0; log.ssr = Object.keys(s.heroes).filter((id) => HEROES.find((h) => h.id === id)!.rarity === 'SSR').length;
  return { s, log };
}
