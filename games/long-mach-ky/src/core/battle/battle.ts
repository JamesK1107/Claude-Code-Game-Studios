import { Rng } from '../rng';
import { ECO, TALES, TRAITS, type Trait } from '../config';
import { HEIR, enemyDef } from '../content';
import type { EraseDef, Effect, Motion, Passive, RootsDef, WeaponKind, SkillDef, Stats, StatusId, TargetKind, Trigger } from '../types';

export type Side = 'ally' | 'enemy';
export interface Status { id: StatusId; turns: number; src: number; v: number }
export interface UnitSetup {
  ref: string; name: string; art: string; level: number; stats: Stats; skills: SkillDef[]; skillLv?: number[];
  passives?: Passive[]; weapon?: Partial<Record<WeaponKind | 'undyingHp', number>>; tags?: string[]; motion: Motion; color: string; glyph: string;
  /** Folder of the cut-in portrait when it differs from `art`. */ face?: string; /** Glow in the hero's color behind the figure. */ aura?: boolean;
  boss?: boolean; heir?: boolean; scale?: number; roots?: RootsDef; erase?: EraseDef;
}
export interface Unit extends UnitSetup {
  uid: number; side: Side; slot: number; hp: number; shield: number; gauge: number; dead: boolean; gone: boolean;
  statuses: Status[]; stacks: Record<string, number>; cds: Record<string, number>; uses: Record<string, number>;
  fired: Record<string, boolean>; delayed: number[]; ccTaken: number; undyingUsed: boolean;
  /** Boss state */
  /** Name wiped away: off the field, and asked about again once the ally turn count reaches this. */ erased?: number;
  role?: 'root' | 'illusion' | 'seed'; charging?: string; core?: boolean; swallowed?: { by: number; need: number; turns: number }; hatch?: number;
}
export interface BattleSetup { allies: UnitSetup[]; waves: UnitSetup[][]; seed: number; traits?: string[]; rule?: string; /** Lasting this many ally turns wins the fight. */ survive?: number }
export interface Command { skill: string; target: number }
/** Which of the three answers the player picked. A move of the fight like any other, so it is part of a replay. */
export interface Answer { answer: number }
/** The question the fight is waiting on. */
export interface Asking { uid: number; ref: string; options: string[]; right: number; again: boolean }
export type BattleEvent =
  | { e: 'wave'; n: number; total: number; units: Unit[] }
  | { e: 'spawn'; unit: Unit }
  | { e: 'turn'; uid: number }
  | { e: 'skill'; uid: number; skill: SkillDef; targets: number[]; counter?: boolean }
  | { e: 'dmg'; uid: number; src: number; v: number; crit: boolean; shield: number; hp: number; kind: 'hit' | 'burn' | 'poison' | 'stake' | 'delay' }
  | { e: 'heal'; uid: number; v: number; hp: number }
  | { e: 'shield'; uid: number; v: number }
  | { e: 'status'; uid: number; s: StatusId; turns: number }
  | { e: 'unstatus'; uid: number; s: StatusId }
  | { e: 'resist'; uid: number }
  | { e: 'gauge'; uid: number; v: number }
  | { e: 'fire'; v: number; fire: number; ring: number; cap: number }
  | { e: 'stack'; uid: number; k: string; n: number }
  | { e: 'death'; uid: number }
  | { e: 'revive'; uid: number; hp: number }
  | { e: 'skip'; uid: number; why: StatusId }
  | { e: 'note'; uid: number; text: string; /** A boss starts charging. */ charge?: boolean }
  | { e: 'morph'; uid: number; art: string; name: string }
  | { e: 'swallow'; uid: number; by: number }
  | { e: 'release'; uid: number }
  | { e: 'erase'; uid: number }
  | { e: 'recall'; uid: number }
  | { e: 'named'; uid: number }
  | { e: 'end'; win: boolean };

export const FIRE_CAP = 8;
const BAD: StatusId[] = ['stun', 'sleep', 'silence', 'taunt', 'slow', 'burn', 'poison', 'defbreak', 'atkdown', 'mark', 'stake'];
const CC: StatusId[] = ['stun', 'sleep', 'silence', 'taunt'];
export const isBad = (s: StatusId): boolean => BAD.includes(s);
const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

/**
 * Turn order of effects (also in docs/BATTLE_RULES.md):
 * reach 100% -> stake, burn, poison, delayed damage -> regen -> seal and passive turnStart -> stun/sleep check ->
 * fire ring -> action -> passive turnEnd -> cooldowns and durations of the acting unit.
 */
export class Battle {
  units: Unit[] = []; fire = 4; ring = 0; /** Turns saved up for the next pip while the drum is silent. */ beat = 0; fills = 0; cap = FIRE_CAP; nails = 0;
  wave = 0; playerTurns = 0; turns = 0; over: null | 'win' | 'lose' = null; /** Lost because the ally turns ran out. */ timeout = false;
  current: Unit | null = null; log: (Command | Answer)[] = [];
  /** Set while a wiped name waits for an answer; `advance` stays put until `answer` is called. */ asking: Asking | null = null;
  private wiping: { queue: Unit[]; away: number; named: boolean } | null = null; private orders = new Map<number, string[]>();
  private out: BattleEvent[] = []; private rng: Rng; private uid = 1; private depth = 0;

  constructor(public setup: BattleSetup) {
    this.rng = new Rng(setup.seed);
    setup.allies.forEach((u, i) => this.add(u, 'ally', i));
    this.fire = this.trait('startFire') || this.fire;
  }
  /** Sum of one number over the heir's traits. */
  private trait(k: 'startFire' | 'fallFire'): number { return TRAITS.filter((t: Trait) => this.setup.traits?.includes(t.id)).reduce((a, t) => a + (t[k] ?? 0), 0); }
  drain(): BattleEvent[] { const o = this.out; this.out = []; return o; }
  private emit(ev: BattleEvent): void { this.out.push(ev); }
  unit(uid: number): Unit { const u = this.units.find((x) => x.uid === uid); if (!u) throw new Error(`Không có đơn vị ${uid}`); return u; }
  private add(s: UnitSetup, side: Side, slot: number): Unit {
    const u: Unit = { ...s, uid: this.uid++, side, slot, hp: s.stats.hp, shield: 0, gauge: 0, dead: false, gone: false, statuses: [], stacks: {}, cds: {}, uses: {}, fired: {}, delayed: [], ccTaken: 0, undyingUsed: false };
    this.units.push(u);
    return u;
  }
  /** Living units that are on the field. */
  living(side: Side): Unit[] { return this.units.filter((u) => u.side === side && !u.dead && !u.gone && !u.swallowed && u.erased === undefined); }
  fighters(side: Side): Unit[] { return this.living(side); }
  /** True while the drummer is down: the ring fills more slowly until someone revives them. */
  get muted(): boolean { return this.units.some((u) => u.heir && u.dead); }
  st(u: Unit, id: StatusId): Status | undefined { return u.statuses.find((s) => s.id === id); }

  start(): void { this.nextWave(); }
  private nextWave(): void {
    const w = this.setup.waves[this.wave++];
    const units = w.map((s, i) => this.add(s, 'enemy', i));
    this.emit({ e: 'wave', n: this.wave, total: this.setup.waves.length, units: units.map((u) => structuredClone(u)) });
    const starters = this.wave === 1 ? this.units : units;
    for (const u of starters) this.onStart(u);
    for (const u of units) if (u.boss) this.bossSetup(u);
    if (this.wave === 1) this.fireEvent(0);
  }
  private onStart(u: Unit): void {
    const s = u.weapon ?? {};
    if (s.startGauge) this.gauge(u, s.startGauge);
    if (s.startShield) this.shield(u, u.stats.hp * s.startShield);
    this.trigger(u, 'battleStart');
  }

  // ---------- stats ----------
  spd(u: Unit): number { let v = u.stats.spd; if (this.st(u, 'slow')) v *= 0.7; if (this.st(u, 'haste')) v *= 1.3; return v; }
  atk(u: Unit): number { let v = u.stats.atk; if (this.st(u, 'atkup')) v *= 1.3; if (this.st(u, 'atkdown')) v *= 0.7; return v; }
  def(u: Unit): number { let v = u.stats.def; if (this.st(u, 'defup')) v *= 1.5; if (this.st(u, 'defbreak')) v *= 0.55; return v; }

  /** Moves time to the next unit that can act. Returns it when it waits for a command, or null when the battle is over or a name is asked for (`asking`). */
  advance(): Unit | null {
    if (this.over || this.names()) return null;
    for (let guard = 0; guard < 500; guard++) {
      const pool = this.units.filter((u) => !u.dead && !u.gone && !u.swallowed && u.erased === undefined);
      let best: Unit | null = null, bt = Infinity;
      for (const u of pool) {
        const t = Math.max(0, 1 - u.gauge) / this.spd(u);
        if (!best || t < bt - 1e-12 || (Math.abs(t - bt) <= 1e-12 && this.before(u, best))) { best = u; bt = t; }
      }
      if (!best) { this.finish(false); return null; }
      for (const u of pool) u.gauge = Math.min(1, u.gauge + this.spd(u) * bt);
      best.gauge = 0;
      this.turns++;
      this.current = best;
      this.emit({ e: 'turn', uid: best.uid });
      if (this.beginTurn(best)) return best;
      if (this.over) return null;
    }
    this.finish(false);
    return null;
  }
  private before(a: Unit, b: Unit): boolean {
    const d = this.spd(a) - this.spd(b);
    if (Math.abs(d) > 1e-9) return d > 0;
    if (a.side !== b.side) return a.side === 'ally';
    return a.slot < b.slot;
  }
  private beginTurn(u: Unit): boolean {
    if (u.side === 'ally' && ++this.playerTurns > ECO.battle.maxTurns) { this.timeout = true; this.finish(false); return false; }
    const stake = this.st(u, 'stake');
    if (stake) this.hurt(u, stake.v, stake.src, 'stake');
    const burn = this.st(u, 'burn');
    if (burn && !u.dead) this.hurt(u, burn.v, burn.src, 'burn');
    const poison = this.st(u, 'poison');
    if (poison && !u.dead) this.hurt(u, Math.min(u.stats.hp * (u.boss ? 0.015 : 0.05), poison.v * 2), poison.src, 'poison');
    if (u.delayed.length && !u.dead) this.hurt(u, u.delayed.shift()!, u.uid, 'delay');
    if (this.checkEnd()) return false;
    if (u.dead) { this.checkEnd(); return false; }
    if (this.st(u, 'regen')) this.heal(u, u.stats.hp * 0.07);
    if (u.weapon?.fireOnTurn && this.rng.chance(u.weapon.fireOnTurn)) this.gainFire(1);
    this.trigger(u, 'turnStart');
    if (u.dead || this.checkEnd()) return false;
    if (u.side === 'ally') this.ringPip();
    const cc = this.st(u, 'stun') ?? this.st(u, 'sleep');
    if (cc) { this.emit({ e: 'skip', uid: u.uid, why: cc.id }); this.endTurn(u); return false; }
    if (u.side === 'enemy' && this.bossTurn(u)) { this.endTurn(u); return false; }
    return true;
  }
  private endTurn(u: Unit): void {
    if (!u.dead) this.trigger(u, 'turnEnd');
    for (const k of Object.keys(u.cds)) if (u.cds[k] > 0) u.cds[k]--;
    for (const s of [...u.statuses]) if (--s.turns <= 0) this.unstatus(u, s.id);
    if (!this.checkEnd() && u.side === 'ally' && this.setup.survive && this.playerTurns >= this.setup.survive) this.finish(true);
  }

  // ---------- fire ----------
  private fireEvent(v: number): void { this.emit({ e: 'fire', v, fire: this.fire, ring: this.ring, cap: this.cap }); }
  gainFire(v: number): void { const b = this.fire; this.fire = Math.max(0, Math.min(this.cap, this.fire + v)); this.fireEvent(this.fire - b); }
  private ringPip(): void {
    if (this.muted && ++this.beat < HEIR.downRing) return;
    this.beat = 0;
    this.ring++;
    if (this.ring >= 5) { this.ring = 0; const g = Math.min(5, 3 + this.fills++); this.gainFire(g); } else this.fireEvent(0);
  }

  // ---------- commands ----------
  skillOf(u: Unit, id: string): SkillDef { const s = u.skills.find((x) => x.id === id); if (!s) throw new Error(`${u.name} không có chiêu ${id}`); return s; }
  targetKind(u: Unit, s: SkillDef): TargetKind { return s.when && (u.stacks[s.when.k] ?? 0) >= s.when.n ? s.when.target : s.target ?? 'enemy'; }
  /** Why a skill cannot be used now, or null when it can. */
  blocked(u: Unit, s: SkillDef): string | null {
    if (!s.effects) return 'Nội tại';
    const basic = u.skills.find((x) => x.effects)!.id === s.id;
    if (!basic && this.st(u, 'silence')) return 'Bị câm lặng';
    if (!basic && this.st(u, 'taunt')) return 'Bị khiêu khích';
    if ((u.cds[s.id] ?? 0) > 0) return `Hồi chiêu ${u.cds[s.id]}`;
    if (s.uses && (u.uses[s.id] ?? 0) >= s.uses) return 'Đã dùng hết';
    if (u.side === 'ally' && (s.cost ?? 0) > this.fire) return 'Thiếu Linh Hỏa';
    if (this.targets(u, s).length === 0) return 'Không có mục tiêu';
    return null;
  }
  /** Units the player may pick for this skill. */
  targets(u: Unit, s: SkillDef): Unit[] {
    const foe: Side = u.side === 'ally' ? 'enemy' : 'ally';
    switch (this.targetKind(u, s)) {
      case 'self': return [u];
      case 'ally': case 'allies': return this.fighters(u.side);
      case 'dead_ally': return this.units.filter((x) => x.side === u.side && x.dead && !x.gone).sort((a, b) => Number(!!b.heir) - Number(!!a.heir));
      default: {
        const all = this.fighters(foe);
        const t = this.st(u, 'taunt');
        if (t) { const src = all.filter((x) => x.uid === t.src); if (src.length) return src; }
        const seen = all.filter((x) => !this.st(x, 'hidden'));
        return seen.length ? seen : all;
      }
    }
  }
  act(cmd: Command): void {
    const u = this.current;
    if (!u || this.over) throw new Error('Chưa tới lượt');
    const s = this.skillOf(u, cmd.skill);
    const why = this.blocked(u, s);
    if (why) throw new Error(`Không dùng được ${s.name}: ${why}`);
    const legal = this.targets(u, s);
    const target = legal.find((x) => x.uid === cmd.target) ?? legal[0];
    if (u.side === 'ally') this.log.push({ skill: cmd.skill, target: target.uid });
    if (u.side === 'ally' && s.cost) this.gainFire(-s.cost);
    if (s.cd) u.cds[s.id] = s.cd + 1;
    if (s.uses) u.uses[s.id] = (u.uses[s.id] ?? 0) + 1;
    this.use(u, s, target);
    this.current = null;
    if (!this.checkEnd()) this.endTurn(u);
  }
  private use(u: Unit, s: SkillDef, target: Unit): void {
    const kind = this.targetKind(u, s);
    const all = kind === 'enemies' ? this.fighters(target.side) : kind === 'allies' ? this.fighters(u.side) : kind === 'random_enemies' ? this.targets(u, s) : [target];
    this.emit({ e: 'skill', uid: u.uid, skill: s, targets: all.map((x) => x.uid) });
    const lv = 1 + 0.06 * ((u.skillLv?.[u.skills.indexOf(s)] ?? 1) - 1);
    const attacked = new Set<Unit>();
    this.run(u, s.effects!, all, { mult: lv, random: kind === 'random_enemies', attacked, skill: s });
    this.afterAttack(u, attacked);
  }
  private afterAttack(u: Unit, attacked: Set<Unit>): void {
    if (!attacked.size || this.depth > 0) return;
    this.depth++;
    for (const v of attacked) {
      if (this.over) break;
      if (!v.dead) {
        this.trigger(v, 'hit', u);
        const p = this.st(v, 'counter') ? 1 : v.weapon?.counter ?? 0;
        if (p && !u.dead && !v.dead && !this.st(v, 'stun') && !this.st(v, 'sleep') && this.rng.chance(p)) this.counter(v, u);
      }
      for (const a of this.fighters(v.side)) if (a !== v && !u.dead && !this.st(a, 'stun') && !this.st(a, 'sleep')) this.trigger(a, 'allyHit', u);
    }
    this.depth--;
  }
  private counter(v: Unit, u: Unit): void {
    const s = v.skills.find((x) => x.effects)!;
    this.emit({ e: 'skill', uid: v.uid, skill: s, targets: [u.uid], counter: true });
    this.run(v, s.effects!.filter((x) => x.t === 'dmg'), [u], { mult: 0.8 });
  }

  // ---------- effects ----------
  private scope(u: Unit, to: NonNullable<Effect['to']>, targets: Unit[], attacker?: Unit): Unit[] {
    const foes = this.fighters(u.side === 'ally' ? 'enemy' : 'ally');
    const mates = this.fighters(u.side);
    switch (to) {
      case 'self': return [u];
      case 'allies': return mates;
      case 'enemies': return foes;
      case 'attacker': return attacker && !attacker.dead ? [attacker] : [];
      case 'random_enemy': return foes.length ? [this.rng.pick(foes)] : [];
      case 'lowest_ally': return mates.length ? [mates.reduce((a, b) => (b.hp / b.stats.hp < a.hp / a.stats.hp ? b : a))] : [];
      case 'fastest_ally': { const o = mates.filter((x) => x !== u); return o.length ? [o.reduce((a, b) => (b.gauge > a.gauge ? b : a))] : []; }
      default: return targets;
    }
  }
  private run(u: Unit, effects: Effect[], targets: Unit[], o: { mult?: number; random?: boolean; attacked?: Set<Unit>; attacker?: Unit; skill?: SkillDef } = {}): void {
    const stacks = { ...u.stacks };
    const mult = o.mult ?? 1;
    for (const f of effects) {
      if (this.over) return;
      const live = f.t === 'toggle' || !f.need ? null : f.need;
      if (live) { const have = (f.t === 'stack' ? stacks : u.stacks)[live.k] ?? 0; if (f.t === 'stack' || o.skill ? (stacks[live.k] ?? 0) < live.n : have !== live.n) continue; }
      const list = this.scope(u, f.to ?? 'target', targets, o.attacker);
      if (f.t === 'dmg') {
        const hits = f.hits ?? 1;
        for (let h = 0; h < hits; h++) {
          const now = o.random ? (() => { const a = list.filter((x) => !x.dead); return a.length ? [this.rng.pick(a)] : []; })() : list;
          for (const v of now) if (!v.dead && !v.gone) { this.strike(u, v, f, mult); o.attacked?.add(v); }
        }
        continue;
      }
      if (f.t === 'fire') { if (u.side === 'ally') this.gainFire(f.v); continue; }
      if (f.t === 'nail') { this.nails = Math.min(4, this.nails + f.v); this.cap = FIRE_CAP - this.nails; this.fire = Math.min(this.fire, this.cap); this.fireEvent(0); this.emit({ e: 'note', uid: u.uid, text: 'Đinh trấn khóa một ô Linh Hỏa!' }); continue; }
      if (f.t === 'seed') { this.plantSeeds(u, f.n); continue; }
      if (f.t === 'copyStatus') { this.copyStatus(u, targets[0]); continue; }
      for (const v of list) {
        if (f.t === 'revive') { this.revive(v, f.hp); continue; }
        if (v.dead) continue;
        switch (f.t) {
          case 'heal': this.heal(v, (f.of === 'atk' ? this.atk(u) : u.stats.hp) * f.m * mult, u); break;
          case 'shield': this.shield(v, (f.of === 'targetHp' ? v.stats.hp : u.stats.hp) * f.m * mult); break;
          case 'status': this.afflict(u, v, f.s, f.ch, f.turns, f.v); break;
          case 'gauge': if (f.ch !== undefined && !this.rng.chance(f.ch)) break; if (f.v < 0 && u.side !== v.side) { if (v.boss) this.gauge(v, f.v * 0.5); else this.gauge(v, f.v); } else this.gauge(v, f.v); break;
          case 'cleanse': for (const s of v.statuses.filter((x) => isBad(x.id)).slice(0, f.n)) this.unstatus(v, s.id); break;
          case 'stack': { const n = Math.max(0, Math.min(f.max, (v.stacks[f.k] ?? 0) + f.v)); if (n !== (v.stacks[f.k] ?? 0)) { v.stacks[f.k] = n; this.emit({ e: 'stack', uid: v.uid, k: f.k, n }); } break; }
          case 'toggle': v.stacks[f.k] = v.stacks[f.k] ? 0 : 1; break;
          case 'swallow': this.swallow(u, v, f.m, f.turns); break;
        }
      }
    }
  }
  private strike(u: Unit, v: Unit, f: Extract<Effect, { t: 'dmg' }>, mult: number): void {
    let m = f.m * mult;
    const sd = u.skills.find((s) => s.stackDmg)?.stackDmg;
    if (sd) m *= 1 + sd.v * (u.stacks[sd.k] ?? 0);
    if (this.st(v, 'mark')) m *= 1.2 * (f.vsMark ?? 1);
    if (f.vsTag && v.tags?.includes(f.vsTag.tag)) m *= f.vsTag.x;
    if (u.weapon?.vsHealthy && v.hp / v.stats.hp > 0.7) m *= 1 + u.weapon.vsHealthy;
    if (u.role === 'illusion') m *= 0.08;
    if (v.roots && this.units.some((x) => x.role === 'root' && !x.dead)) m *= v.roots.guard;
    const pierce = Math.min(0.9, (f.pierce ?? 0) + (u.weapon?.pierce ?? 0));
    const def = this.def(v) * (1 - pierce);
    const crit = this.rng.chance(clamp01(u.stats.crit));
    const dmg = this.atk(u) * m * (300 / (300 + def)) * (crit ? u.stats.critDmg : 1) * this.rng.range(0.97, 1.03);
    this.hurt(v, dmg, u.uid, 'hit', crit);
    if (v.dead) return;
    if (u.weapon?.burnOnHit && this.rng.chance(u.weapon.burnOnHit)) this.afflict(u, v, 'burn', 1, 2);
    if (u.weapon?.slowOnHit && this.rng.chance(u.weapon.slowOnHit)) this.afflict(u, v, 'slow', 1, 1);
  }
  private hurt(v: Unit, raw: number, src: number, kind: Extract<BattleEvent, { e: 'dmg' }>['kind'], crit = false): void {
    if (v.dead || v.gone) return;
    let n = Math.max(1, Math.round(raw));
    const delay = kind === 'hit' ? v.skills.find((s) => s.delay)?.delay ?? 0 : 0;
    if (delay) { const d = Math.round(n * delay); n -= d; v.delayed[0] = (v.delayed[0] ?? 0) + Math.round(d / 2); v.delayed[1] = (v.delayed[1] ?? 0) + Math.round(d / 2); }
    const absorbed = Math.min(v.shield, n);
    v.shield -= absorbed;
    let hp = v.hp - (n - absorbed);
    if (hp <= 0 && v.weapon?.undying && !v.undyingUsed) { hp = Math.max(1, Math.round(v.stats.hp * (v.weapon.undyingHp ?? 0))); v.undyingUsed = true; this.emit({ e: 'note', uid: v.uid, text: 'Cây Đa che chở!' }); }
    // Nobody gets past the moment the names are wiped: he holds at that share of his health until every name is back.
    if (v.erase && !this.wiping?.named) hp = Math.max(hp, Math.min(v.hp, Math.floor(v.stats.hp * v.erase.at)));
    v.hp = Math.max(0, hp);
    this.emit({ e: 'dmg', uid: v.uid, src, v: n, crit, shield: v.shield, hp: v.hp, kind });
    if (kind === 'hit' && this.st(v, 'sleep')) this.unstatus(v, 'sleep');
    if (v.boss && kind === 'hit') for (const s of this.units) if (s.swallowed?.by === v.uid) { s.swallowed.need -= n; if (s.swallowed.need <= 0) this.release(s); }
    if (v.role === 'seed' && v.hatch && v.hp > 0) this.hatchSeed(v, false);
    if (v.hp <= 0) { this.die(v); return; }
    if (v.hp / v.stats.hp < 0.35) this.trigger(v, 'lowHp');
    if (v.boss) this.bossHurt(v);
  }
  private heal(v: Unit, n: number, by?: Unit): void {
    if (v.dead) return;
    const r = Math.min(v.stats.hp - v.hp, Math.round(n));
    v.hp += r;
    this.emit({ e: 'heal', uid: v.uid, v: r, hp: v.hp });
    if (by?.weapon?.healCleanse && this.rng.chance(by.weapon.healCleanse)) { const b = v.statuses.find((s) => isBad(s.id)); if (b) this.unstatus(v, b.id); }
  }
  private shield(v: Unit, n: number): void { if (v.dead) return; v.shield = Math.min(v.stats.hp * 0.5, v.shield + Math.round(n)); this.emit({ e: 'shield', uid: v.uid, v: v.shield }); }
  private gauge(v: Unit, d: number): void { if (v.dead) return; v.gauge = clamp01(v.gauge + d); this.emit({ e: 'gauge', uid: v.uid, v: d }); }
  private unstatus(v: Unit, id: StatusId): void { v.statuses = v.statuses.filter((s) => s.id !== id); this.emit({ e: 'unstatus', uid: v.uid, s: id }); }
  /** Chance shown to the player and used by the roll. */
  chance(u: Unit, v: Unit, s: StatusId, base: number): number {
    if (u.side === v.side) return 1;
    let c = base * (1 + u.stats.hit) / (1 + v.stats.res);
    if (v.boss && CC.includes(s)) c *= 0.7 * Math.pow(0.6, v.ccTaken);
    return clamp01(c);
  }
  private afflict(u: Unit, v: Unit, s: StatusId, ch: number, turns: number, val?: number): void {
    if (v.dead) return;
    const bad = isBad(s);
    if (bad && this.st(v, 'immunity')) { this.emit({ e: 'resist', uid: v.uid }); return; }
    if (!this.rng.chance(this.chance(u, v, s, ch))) { if (ch >= 0.5) this.emit({ e: 'resist', uid: v.uid }); return; }
    if (v.boss && CC.includes(s)) v.ccTaken++;
    // The acting unit loses a turn of duration at the end of this turn, so self buffs get one more.
    const t = u === v && this.current === u ? turns + 1 : turns;
    const value = s === 'stake' ? this.atk(u) * (val ?? 0.6) * (300 / (300 + this.def(v))) : s === 'burn' ? this.atk(u) * 0.35 : s === 'poison' ? this.atk(u) * 0.3 : 0;
    const old = this.st(v, s);
    if (old) { old.turns = Math.max(old.turns, t); old.src = u.uid; old.v = Math.max(old.v, value); } else v.statuses.push({ id: s, turns: t, src: u.uid, v: value });
    this.emit({ e: 'status', uid: v.uid, s, turns: t });
    if (v.charging && (s === 'stun' || s === 'sleep')) v.charging = undefined;
  }
  private copyStatus(u: Unit, from: Unit): void {
    const bad = from.statuses.filter((s) => isBad(s.id) && s.id !== 'taunt');
    if (!bad.length) return;
    const s = this.rng.pick(bad);
    for (const v of this.fighters(from.side)) if (v !== from) this.afflict(u, v, s.id, 0.8, s.turns);
  }
  private die(v: Unit): void {
    v.dead = true; v.hp = 0; v.shield = 0; v.statuses = []; v.delayed = []; v.gauge = 0; v.charging = undefined;
    this.emit({ e: 'death', uid: v.uid });
    if (v.heir) this.emit({ e: 'note', uid: v.uid, text: 'Mất tiếng trống!' });
    for (const s of this.units) if (s.swallowed?.by === v.uid) this.release(s);
    this.trigger(v, 'death');
    if (!v.dead) return;
    if (v.side === 'ally' && !v.heir && this.trait('fallFire')) this.gainFire(this.trait('fallFire'));
    if (v.role === 'root') this.rootDown(v);
    if (v.boss) for (const m of this.units) if (m.side === 'enemy' && !m.dead && m.role) { m.dead = true; m.hp = 0; this.emit({ e: 'death', uid: m.uid }); }
  }
  private revive(v: Unit, frac: number): void {
    if (!v.dead || v.gone) return;
    v.dead = false; v.hp = Math.round(v.stats.hp * frac); v.gauge = 0;
    this.emit({ e: 'revive', uid: v.uid, hp: v.hp });
    if (v.heir) this.emit({ e: 'note', uid: v.uid, text: 'Tiếng trống trở lại!' });
  }
  private trigger(u: Unit, on: Trigger, attacker?: Unit): void {
    const list = [...(u.passives ?? []), ...u.skills.flatMap((s) => s.passive ?? [])];
    list.forEach((p, i) => {
      if (p.on !== on || (u.dead && on !== 'death')) return;
      const key = `${on}${i}`;
      if (p.once && u.fired[key]) return;
      if (p.ch !== undefined && !this.rng.chance(p.ch)) return;
      if (p.once) u.fired[key] = true;
      if (on === 'allyHit' && p.effects.some((f) => f.t === 'dmg')) this.emit({ e: 'skill', uid: u.uid, skill: u.skills.find((s) => s.passive?.includes(p)) ?? u.skills[0], targets: attacker ? [attacker.uid] : [], counter: true });
      this.run(u, p.effects, [u], { attacker });
    });
  }
  private checkEnd(): boolean {
    if (this.over) return true;
    if (this.fighters('ally').length === 0 && !this.units.some((u) => u.erased !== undefined)) { this.finish(false); return true; }
    if (this.units.every((u) => u.side !== 'enemy' || u.dead || u.gone)) {
      if (this.wave < this.setup.waves.length) { this.units = this.units.filter((u) => u.side === 'ally'); this.nextWave(); return false; }
      this.finish(true);
      return true;
    }
    return false;
  }
  private finish(win: boolean): void { if (this.over) return; this.over = win ? 'win' : 'lose'; this.current = null; this.emit({ e: 'end', win }); }

  // ---------- bosses ----------
  private minion(ref: string, boss: Unit, over: Partial<UnitSetup>, k: { hp: number; atk: number }): Unit {
    const d = enemyDef(ref);
    const f = boss.stats.atk / enemyDef(boss.ref).stats.atk;
    const used = new Set(this.living('enemy').map((u) => u.slot));
    let slot = 1; while (used.has(slot)) slot++;
    const u = this.add({ ref, name: d.name, art: `enemies/${ref}`, level: boss.level, motion: d.motion, color: d.color, glyph: d.glyph, tags: d.tags, skills: d.skills,
      stats: { ...d.stats, hp: Math.round(d.stats.hp * f * k.hp), atk: Math.round(d.stats.atk * f * k.atk), def: Math.round(d.stats.def * f), critDmg: 1.5, hit: 0, res: 0 }, ...over }, 'enemy', slot);
    return u;
  }
  private spawnRoots(b: Unit, k: RootsDef): void {
    for (let i = 0; i < 2; i++) { const r = this.minion(k.minion, b, { name: `${k.name} ${i ? 'Phải' : 'Trái'}`, scale: k.scale }, { hp: k.hp, atk: k.atk }); r.role = 'root'; this.emit({ e: 'spawn', unit: structuredClone(r) }); }
  }
  private bossSetup(b: Unit): void { if (b.roots) this.spawnRoots(b, b.roots); }
  private rootDown(r: Unit): void {
    const b = this.units.find((x) => x.boss && !x.dead);
    if (!b) return;
    if (r.core && b.charging) {
      const stopped = b.charging; b.charging = undefined;
      this.emit({ e: 'note', uid: b.uid, text: `Rễ chính gãy! ${stopped} bị chặn.` });
      b.statuses.push({ id: 'stun', turns: 1, src: r.uid, v: 0 }, { id: 'defbreak', turns: 2, src: r.uid, v: 0 });
      this.emit({ e: 'status', uid: b.uid, s: 'stun', turns: 1 }); this.emit({ e: 'status', uid: b.uid, s: 'defbreak', turns: 2 });
    }
    if (!this.units.some((x) => x.role === 'root' && !x.dead)) b.stacks.regrow = 0;
  }
  /** Boss-only behaviour before its normal skills. Returns true when it used up the turn. */
  private bossTurn(b: Unit): boolean {
    if (b.role === 'seed' && b.hatch) { if (--b.hatch <= 0) { this.hatchSeed(b, true); } else this.emit({ e: 'note', uid: b.uid, text: `Đang ủ (${b.hatch})` }); return true; }
    if (b.roots) {
      const k = b.roots, s = this.skillOf(b, k.charge);
      if (b.charging) { b.charging = undefined; this.units.forEach((x) => { x.core = false; }); this.use(b, s, this.fighters('ally')[0]); return true; }
      const roots = this.units.filter((x) => x.role === 'root' && !x.dead);
      b.stacks.beat = (b.stacks.beat ?? 0) + 1;
      if (!roots.length) { b.stacks.regrow = (b.stacks.regrow ?? 0) + 1; if (b.stacks.regrow >= k.regrow) { this.units = this.units.filter((x) => x.role !== 'root'); this.spawnRoots(b, k); this.emit({ e: 'note', uid: b.uid, text: 'Rễ mới mọc lên!' }); return true; } }
      else if (b.stacks.beat % k.every === 0) {
        b.charging = s.name;
        roots.forEach((r) => { r.core = false; });
        const c = this.rng.pick(roots); c.core = true;
        this.emit({ e: 'note', uid: b.uid, text: `${b.name} gồng ${s.name}! Phá rễ đang phát sáng.`, charge: true });
        this.emit({ e: 'note', uid: c.uid, text: 'RỄ CHÍNH' });
        return true;
      }
    }
    for (const s of this.units) if (s.swallowed?.by === b.uid && --s.swallowed.turns <= 0) { s.swallowed = undefined; s.gone = true; s.dead = true; s.hp = 0; s.shield = 0; this.emit({ e: 'death', uid: s.uid }); this.emit({ e: 'note', uid: b.uid, text: `${s.name} không kịp thoát ra.` }); }
    return this.checkEnd();
  }
  private bossHurt(b: Unit): void {
    if (b.erase && !this.wiping && b.hp / b.stats.hp <= b.erase.at) this.wiping = { queue: this.fighters('ally').filter((u) => !u.heir && TALES.heroes[u.ref]), away: b.erase.away, named: false };
    if (b.ref !== 'ho_tinh') return;
    const n = b.stacks.split ?? 0, f = b.hp / b.stats.hp;
    if ((n === 0 && f < 0.7) || (n === 1 && f < 0.35)) {
      b.stacks.split = n + 1;
      const team = this.fighters('ally'), heroes = team.some((x) => !x.heir) ? team.filter((x) => !x.heir) : team;
      if (!heroes.length) return;
      const h = this.rng.pick(heroes);
      const face = { art: h.art, name: `${h.name}?`, color: h.color, glyph: h.glyph };
      this.units = this.units.filter((x) => x.role !== 'illusion' || !x.dead);
      const made: Unit[] = [];
      for (let i = 0; i < 2; i++) { const r = this.minion('cao_con', b, { ...face, skills: b.skills.filter((s) => s.id !== '3') }, { hp: 0.35, atk: 1 }); r.stats.atk = b.stats.atk; r.stats.spd = b.stats.spd - 2 - i; r.role = 'illusion'; made.push(r); }
      const slots = this.rng.shuffle([b.slot, ...made.map((m) => m.slot)]);
      [b, ...made].forEach((x, i) => { x.slot = slots[i]; });
      Object.assign(b, face);
      this.emit({ e: 'morph', uid: b.uid, art: b.art, name: b.name });
      made.forEach((m) => this.emit({ e: 'spawn', unit: structuredClone(m) }));
      this.emit({ e: 'note', uid: b.uid, text: 'Ba người giống hệt nhau! Ai đánh đau thật là cáo.' });
    }
  }
  private swallow(b: Unit, v: Unit, m: number, turns: number): void {
    if (this.fighters('ally').length <= 1 || this.units.some((x) => x.swallowed)) return;
    v.swallowed = { by: b.uid, need: b.stats.hp * m, turns };
    v.statuses = [];
    this.emit({ e: 'swallow', uid: v.uid, by: b.uid });
    this.emit({ e: 'note', uid: b.uid, text: `${v.name} bị nuốt! Đánh mạnh để cứu.` });
  }
  private release(v: Unit): void { v.swallowed = undefined; v.gauge = 0.5; this.emit({ e: 'release', uid: v.uid }); }
  private plantSeeds(b: Unit, n: number): void {
    const free = 4 - this.units.filter((x) => x.role === 'seed' && !x.dead).length;
    for (let i = 0; i < Math.min(n, free); i++) {
      const s = this.minion('binh_dau', b, { name: 'Hạt Đậu Ủ', scale: 0.5 }, { hp: 1.3, atk: 1.7 }); s.role = 'seed'; s.hatch = 3;
      this.emit({ e: 'spawn', unit: structuredClone(s) });
    }
  }
  private hatchSeed(s: Unit, ripe: boolean): void {
    s.hatch = undefined; s.scale = ripe ? 1.1 : 0.7; s.name = ripe ? 'Binh Đậu Chín' : 'Binh Đậu Non';
    if (!ripe) { s.stats = { ...s.stats, atk: Math.round(s.stats.atk * 0.35), def: Math.round(s.stats.def * 0.5) }; s.hp = Math.max(1, Math.round(s.hp * 0.4)); s.stats.hp = Math.round(s.stats.hp * 0.4); }
    this.emit({ e: 'morph', uid: s.uid, art: s.art, name: s.name });
    this.emit({ e: 'note', uid: s.uid, text: ripe ? 'Đậu chín, binh mạnh!' : 'Tỉnh non, chân run lẩy bẩy.' });
  }

  // ---------- wiped names ----------
  /** Takes the next step of the wiping, between two turns. Returns true while a question waits. */
  private names(): boolean {
    if (this.asking) return true;
    const w = this.wiping; if (!w || w.named) return false;
    for (let u = w.queue.shift(); u; u = w.queue.shift()) if (!u.dead) { u.erased = Infinity; this.emit({ e: 'erase', uid: u.uid }); this.ask(u, false); return true; }
    const lost = this.units.filter((u) => u.erased !== undefined);
    // With nobody left standing there are no turns to wait for, so the question comes back at once.
    const next = this.fighters('ally').length ? lost.find((u) => u.erased! <= this.playerTurns) : lost[0]; if (next) { this.ask(next, true); return true; }
    if (lost.length) return false;
    // Last he wipes the player's own name. The team calls it back, and the drum is whole again.
    w.named = true; this.nails = 0; this.cap = FIRE_CAP; this.emit({ e: 'named', uid: this.units.find((u) => u.heir)?.uid ?? 0 }); this.gainFire(FIRE_CAP);
    return false;
  }
  private ask(u: Unit, again: boolean): void {
    const t = TALES.heroes[u.ref]; let l = this.orders.get(u.uid); if (!l) this.orders.set(u.uid, (l = this.rng.shuffle([t.right, ...t.wrong])));
    this.asking = { uid: u.uid, ref: u.ref, options: l, right: l.indexOf(t.right), again };
  }
  /** Answers the waiting question. Right: the hero is back as they were. Wrong: they stay away for a while. */
  answer(i: number): boolean {
    const a = this.asking; if (!a || !a.options[i]) throw new Error('Không có câu hỏi nào');
    const u = this.unit(a.uid), ok = i === a.right; this.asking = null; this.log.push({ answer: i });
    if (ok) { u.erased = undefined; this.emit({ e: 'recall', uid: u.uid }); } else u.erased = this.playerTurns + this.wiping!.away;
    return ok;
  }

  // ---------- AI, used by enemies and by auto-battle ----------
  choose(u: Unit, focus?: number): Command {
    const usable = u.skills.filter((s) => s.effects && !this.blocked(u, s));
    const basic = usable[0] ?? u.skills.find((s) => s.effects)!;
    const mates = this.fighters(u.side), foes = this.targets(u, basic);
    const pickFoe = (): Unit => {
      const marked = focus ? foes.find((x) => x.uid === focus) : undefined;
      if (marked) return marked;
      if (u.side === 'enemy') { const w = foes.map((f) => 1.4 - f.hp / f.stats.hp); let r = this.rng.next() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < foes.length; i++) { r -= w[i]; if (r <= 0) return foes[i]; } return foes[0]; }
      return foes.find((x) => x.core) ?? foes.filter((x) => x.role === 'root')[0] ?? foes.reduce((a, b) => (b.hp + b.shield < a.hp + a.shield ? b : a));
    };
    const hurt = mates.length ? mates.reduce((a, b) => (b.hp / b.stats.hp < a.hp / a.stats.hp ? b : a)) : u;
    const avg = mates.reduce((a, b) => a + b.hp / b.stats.hp, 0) / Math.max(1, mates.length);
    const score = (s: SkillDef): number => {
      if (s === basic) return 1;
      const kind = this.targetKind(u, s);
      const has = (t: Effect['t']): boolean => s.effects!.some((f) => f.t === t);
      let v = 1 + (s.cost ?? 0) * 0.6 + (s.cd ? 1.2 : 0);
      if (kind === 'dead_ally') return 9;
      if (has('heal') && !has('dmg')) v = kind === 'ally' ? (hurt.hp / hurt.stats.hp < 0.6 ? 6 : 0) : avg < 0.72 ? 5.5 : 0;
      if (has('fire')) v = this.fire <= this.cap - 2 ? 4 : 0;
      if (has('cleanse') && !has('heal') && !has('fire')) v = mates.some((m) => m.statuses.some((x) => isBad(x.id))) ? 2.4 : 0;
      if (has('shield') && u.heir) v = avg < 0.95 ? 2.6 : 1.2;
      if ((kind === 'enemies' || kind === 'random_enemies') && foes.length < 2 && !has('dmg')) v *= 0.7;
      return v;
    };
    let best = basic, bv = score(basic);
    for (const s of usable) { const v = score(s); if (v > bv + 1e-9) { best = s; bv = v; } }
    const kind = this.targetKind(u, best);
    const t = kind === 'ally' ? (best.effects!.some((f) => f.t === 'heal') ? hurt : mates.reduce((a, b) => (b.stats.atk > a.stats.atk ? b : a)))
      : kind === 'allies' || kind === 'self' || kind === 'dead_ally' ? this.targets(u, best)[0] : pickFoe();
    return { skill: best.id, target: t.uid };
  }
  /** Plays the rest of the battle without input, remembering every name. */
  autoRun(): 'win' | 'lose' { if (!this.units.some((u) => u.side === 'enemy') && !this.wave) this.start(); while (!this.over) { const u = this.advance(); if (u) this.act(this.choose(u)); else if (this.asking) this.answer(this.asking.right); } return this.over; }
}
