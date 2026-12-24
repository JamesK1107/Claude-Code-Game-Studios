// PROTOTYPE - NOT FOR PRODUCTION
// Machine players for the simulator. basic: plain blows only. auto: the game's own Auto. good: reads what the enemy is about to do.
const PLAYERS = (() => {
  const by = k => allies().find(u => u.key === k && !u.dead && !u.acted), main = () => alive(enemies()).find(e => isBig(e));
  const use = (k, id, t = null) => { const u = typeof k === 'string' ? by(k) : k; if (!u || u.acted || u.dead || state.b.over || SK[id].cost > state.b.lk) return false; if (SK[id].target !== 'none' && !t) return false; doSkill(u, id, t); stage.casts.length = 0; return true; };
  const sys = id => { useSys(id); stage.casts.length = 0; }, r = u => u.hp / u.maxHp, hurt = p => alive(allies()).filter(u => r(u) < p).sort((a, b) => r(a) - r(b));
  const val = e => e.hp + e.shield - (e.ranged ? 40 : 0) + (e.guard ? 60 : 0), low = l => l.reduce((a, e) => (!a || val(e) < val(a) ? e : a), null);
  const aim = id => { const T = validTargets(id).filter(e => e.key !== 'bmo'), m = main(); if (!T.length) return null; const k = T.find(e => e.hp + e.shield < 60); if (k) return k; if (m && m.key === 'bduc' && T.includes(m)) return m; if (m && T.includes(m) && !(m.key === 'hotinh' && tailsUp()) && T.length < 3) return m; return low(T.filter(e => !(e.key === 'hotinh' && tailsUp())).length ? T.filter(e => !(e.key === 'hotinh' && tailsUp())) : T); };
  function plain() { for (const u of alive(allies())) { const id = HEROES[u.key].skills[0]; use(u, id, aim(id)); } }
  function good() {
    const b = state.b, I = alive(enemies()).map(e => e.intent || {}), big = I.some(i => i.type === 'big'), charm = I.some(i => i.type === 'charm'), soon = I.some(i => i.type === 'charge' || i.type === 'lure'), front = () => alive(enemies()).filter(e => e.slot < 2);
    if (by('host') && b.se >= 3 && !b.reliefUsed && hurt(0.45).length >= 2) sys('relief');
    if (charm && !(by('chudt') && use('chudt', 'nonphep')) && !use('thachsanh', 'danthan') && !use('laclong', 'longthan')) use('sontinh', 'nuichong');
    if (big && !use('sontinh', 'nuichong') && !(by('laclong') && r(by('laclong')) > 0.5 && use('laclong', 'longthan')) && !use('laclong', 'longthan')) use('thachsanh', 'danthan');
    const dead = allies().find(u => u.dead && u.key !== 'host'); if (dead) use('auco', 'metien', dead);
    if (hurt(0.55).length) use('chudt', 'gaythan', hurt(0.55)[0]); if (hurt(0.7).length >= 2) use('auco', 'trungtram');
    if (by('host') && b.se >= 2 && b.reliefUsed && b.lk >= 4) sys('hack');
    const hold = soon ? (by('sontinh') || by('thachsanh') ? 1 : 0) : 0, ok = c => b.lk - hold >= c;
    if (hurt(0.8).length && ok(1) && !big) { use('sontinh', 'dungnui'); if (by('laclong') && r(by('laclong')) > 0.6) use('laclong', 'longthan'); }
    if (front().length === 2 && ok(4)) use('giong', 'nhotre'); const m = main();
    if (ok(4) && m && (m.shield > 0 || m.key === 'bduc') && !(m.key === 'hotinh' && tailsUp())) use('caolo', 'tendong', m);
    if (ok(3)) { const t = validTargets('buaxa').find(e => isBig(e)) || aim('buaxa'); use('thachsanh', 'buaxa', t); }
    if (ok(2)) use('giong', 'roi', aim('roi'));
    if (ok(3)) { const lane = [0, 1].map(k => alive(enemies()).filter(e => e.slot % 2 === k && e.key !== 'bmo')).sort((x, y) => y.length - x.length)[0]; if (lane.length) use('anduong', 'nothan', lane[0]); }
    if (ok(2)) use('caolo', 'lienchau'); plain();
  }
  function auto() { let p, n = 0; while (!state.b.over && n++ < 30 && (p = autoPlan())) { autoDo(p); stage.casts.length = 0; } }
  /** One battle by rule only, no waiting. Returns 'win', 'lose', 'phase' or 'long'. */
  function fight(kind) { let n = 0; stage.casts.length = 0; state.auto = kind === 'auto';
    while (!state.b.over && n++ < 60) { ({ basic: plain, auto, good })[kind](); if (state.b.over) break; autoHand = true; endTurn(); autoHand = false; stage.casts.length = 0; const Q = state.b.queue; state.b.queue = []; for (const q of Q) { if (state.b.over) break; q.fn(); stage.casts.length = 0; } }
    state.auto = false; return state.b.over || 'long'; }
  return { fight };
})();
globalThis.simGear = null; // what the team has found; null: nothing
const geared = () => { if (globalThis.simGear) { state.gear = globalThis.simGear.slice(); dress(); } };
/** Puts a team of this level into an empty game. slots: three keys, front, front, back. */
function simTeam(lv, slots, s) { reset(); seed = s; scene = 'play'; for (const k of slots) if (k) state.roster[k] = { lv, xp: 0, hp: stat(k, lv, 0).hp, relic: 0, fought: 0, capped: false }; state.slots = slots.slice(); state.hostLv = lv; state.hostHp = stat('host', lv).hp; state.court = 2; geared(); }
function simRate(name, kind, N) { // name: foes and options, or a step 'q.i', or 'boss'
  const [lv, slots, what] = name; let w = 0, T = 0, left = 0, q = 0, T1 = 0; const qs = {};
  for (let i = 0; i < N; i++) { simTeam(lv, slots, 1000 + i * 77); const start = what.g ? what : STEPS[what.q][what.i]; startBattle(start.g, { ...start.opt, step: start.id }); const Q = state.b.quest; let res = PLAYERS.fight(kind); T += state.b.turn;
    if (res === 'phase') { T1 += state.b.turn; const alive0 = state.slots.filter(Boolean); state.slots = [0, 1, 2].map(j => alive0[j] || null); if (what.bench) for (const k of what.bench) { if (state.slots.includes(k)) continue; if (!state.roster[k]) state.roster[k] = { lv, xp: 0, hp: stat(k, lv, 0).hp, relic: 0, fought: 0, capped: false }; let j = state.slots.indexOf(null); if (j < 0) { const f = state.slots.map((x, y) => [state.roster[x].hp / stat(x, lv, 0).hp, y]).sort((a, b) => a[0] - b[0])[0]; if (f[0] < 0.6) j = f[1]; } if (j >= 0) state.slots[j] = k; }
      state.slots.sort((a, b) => (HEROES[b]?.front ? 1 : 0) - (HEROES[a]?.front ? 1 : 0)); state.b = null; geared(); startBoss2(); res = PLAYERS.fight(kind); T += state.b.turn; }
    if (res === 'win') { w++; const al = allies(); left += al.reduce((a, u) => a + Math.max(0, u.hp), 0) / al.reduce((a, u) => a + u.maxHp, 0); } const o = qs[Q.id] = qs[Q.id] || [0, 0]; o[1]++; if (Q.st === 'done') { o[0]++; q++; } }
  return { win: w / N, turns: T / N, first: T1 / N, left: w ? left / w : 0, quest: q / N, qs };
}
