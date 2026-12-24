// PROTOTYPE - NOT FOR PRODUCTION
// Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
// Date: 2026-12-25
// node tools/record-golden.mjs [battles per player]: plays the battle with the web game's own rules and writes every
// move and the full state after it to tests/golden.json. tests/compare.gd replays the same moves in Godot.
import fs from 'node:fs'; import { load } from '../../he-thong-lam-mom/tests/load.mjs';
const N = Number(process.argv[2]) || 100, G = load(), players = fs.readFileSync(new URL('../../he-thong-lam-mom/tests/players.js', import.meta.url), 'utf8');
const out = G.run(players + `
;var LOG = null, idx = u => (u ? state.b.units.indexOf(u) : -1);
var snap = () => { const b = state.b; return { seed: seed >>> 0, turn: b.turn, phase: b.phase, lk: b.lk, se: b.se, hack: b.hack, scanned: b.scanned, relief: b.reliefUsed, over: b.over || '', quest: b.quest.st,
  u: b.units.map(u => [u.slot, u.hp, u.shield, u.shieldT, u.taunt, u.guard, u.ward, u.burn, u.weak, u.stun, +u.acted, +u.dead, ...(u.intent ? [u.intent.type, idx(u.intent.target), u.intent.row || ''] : ['', -1, ''])]) }; };
var rec = op => { if (LOG) LOG.push({ op, s: snap() }); };
var _skill = doSkill, _sys = useSys, _click = unitClick, _end = endTurn;
doSkill = (u, id, t) => { const op = ['skill', idx(u), id, idx(t)]; _skill(u, id, t); rec(op); };
useSys = id => { const k = () => [state.b.se, state.b.scanned, state.b.quest.st].join(), e = k(); _sys(id); if (k() !== e) rec(['sys', id]); /* a scan that finishes the quest at full energy leaves the energy as it was */ };
unitClick = u => { const a = state.b.swapA, p = state.b.pendSys; _click(u); if (p === 'swap' && a && a !== u && !state.b.pendSys) rec(['swap', idx(a), idx(u)]); };
endTurn = () => { _end(); rec(['end']); state.b.queue = state.b.queue.map(q => ({ at: q.at, fn: () => { q.fn(); rec(['enemy']); } })); };
var RS = 1, rr = () => { RS = (RS * 48271) % 2147483647; return RS / 2147483647; }, rp = a => a[Math.floor(rr() * a.length)];
function wild() { // any legal move at all, wise or not, to reach the corners the others never visit
  let n = 0; while (!state.b.over && n++ < 200) {
    const b = state.b, free = alive(allies()).filter(u => !u.acted), host = alive(allies()).find(u => u.key === 'host');
    if (host && rr() < 0.3) { const gens = allies().filter(u => u.key !== 'host'); const id = rp(['scan', 'hack', 'relief', 'swap']); if (id === 'swap') { if (b.se >= 1) { useSys('swap'); const a = rp(gens), c = rp(gens.filter(u => u !== a)); unitClick(a); unitClick(c); } } else useSys(id); }
    if (!free.length || rr() < 0.12) { endTurn(); const Q = state.b.queue; state.b.queue = []; for (const q of Q) { if (state.b.over) break; q.fn(); } stage.casts.length = 0; if (state.b.turn > 60) break; continue; }
    const u = rp(free), id = rp(HEROES[u.key].skills.filter(s => SK[s].cost <= b.lk)), T = validTargets(id); if (SK[id].target !== 'none' && !T.length) continue; doSkill(u, id, SK[id].target === 'none' ? null : rp(T)); stage.casts.length = 0; } }
var teams = [['giong', 'sontinh', 'chudt'], ['sontinh', 'giong', 'chudt'], ['chudt', 'giong', 'sontinh'], ['giong', null, 'chudt'], ['sontinh', 'chudt', 'giong']], res = [];
for (const kind of ['basic', 'auto', 'good', 'wild']) for (let i = 0; i < ${N}; i++) { const lv = 2 + i % 3, team = teams[i % teams.length], sd = 5000 + i * 131; LOG = null; simTeam(lv, team, sd); LOG = []; startBattle(['moc', 'mang', 'khi'], { elite: true }); const first = snap(); RS = 77 + i * 13;
  if (kind === 'wild') wild(); else PLAYERS.fight(kind); res.push({ kind, seed: sd, lv, team, first, log: LOG, end: state.b.over || 'long' }); }
JSON.stringify(res)`);
fs.writeFileSync(new URL('../tests/golden.json', import.meta.url), out); const r = JSON.parse(out);
for (const k of ['basic', 'auto', 'good', 'wild']) { const l = r.filter(x => x.kind === k); console.log(k, l.length, 'battles', l.reduce((a, x) => a + x.log.length, 0), 'steps', 'won', l.filter(x => x.end === 'win').length); }
const ops = {}; r.forEach(x => x.log.forEach(l => { const n = l.op.slice(0, 1) + (l.op[0] === 'skill' ? ':' + l.op[2] : l.op[0] === 'sys' ? ':' + l.op[1] : ''); ops[n] = (ops[n] || 0) + 1; })); console.log(ops);
