// PROTOTYPE - NOT FOR PRODUCTION
// Đo độ khó bằng người chơi mới tập. Chạy: node tools/novice.mjs [số hạt giống]
// Phản xạ 0,3 giây, né khoảng một nửa số đòn, có lúc chém bừa, uống thuốc khi máu dưới 35%, không mở hành trang.
import { nextExit } from '../data/maps.js';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import '../config.js';
import { NO_INPUT, STEP } from '../sim/index.js';
import { createWorld } from '../sim/world.js';
import { createRng } from '../sim/rng.js';
import { MAPS } from '../data/maps.js';

const { createRpg } = await import('../rpg/index.js');
// Thử số khác mà không sửa file: TUNE="boss.hp=1300 kimCuong.damage=16" node tools/novice.mjs
for (const pair of (process.env.TUNE ?? '').split(' ').filter(Boolean)) {
  const [path, value] = pair.split('=');
  path.split('.').reduce((o, k) => o[k], globalThis.CONFIG).value = +value;
}
const REACT = 0.3;
const DODGE = 0.5;
const SLOPPY = 0.2; // phần thời gian chém bừa
const GIVE_UP = 20; // chết từng ấy lần ở một bước, hoặc quá 15 phút, là kẹt

async function play(seed) {
  const { rpg: _, ...raw } = globalThis.CONFIG;
  const cfg = structuredClone(raw);
  const rpg = createRpg({ seed });
  const rng = createRng(seed * 977 + 5);
  const ui = {
    isOpen: false,
    askName: async () => rpg.setName('Mới'),
    talk: async (scene) => { for (const l of rpg.story.SCENES[scene]) if (l.choice) rpg.choose(scene, l.choice[Math.floor(rng() * l.choice.length)]); },
    openNpc: () => true, toast() {},
  };
  const world = createWorld({ cfg, rpg, ui });
  const rest = () => new Promise((r) => setImmediate(r));
  const out = Array.from({ length: 6 }, () => ({ deaths: 0, time: 0, potions: 0, spar: 0 }));
  let plans = new Map(); // địch → { blow, at }: đã quyết định né đòn này lúc nào
  let state = null;
  let wild = 0;
  let thirst = 0;
  let castAt = 0;
  let clock = 0;
  await world.start();
  for (let i = 0; rpg.state.step < 6; i++) {
    if (i % 10 === 0) await rest();
    const now = out[rpg.state.step];
    if (!now) break;
    if (now.time > 900 || now.deaths >= GIVE_UP) return { seed, stuck: rpg.state.step, out };
    if (world.lost) { now.deaths++; if (process.env.LOG && world.state.boss) console.error(seed, 'trùm còn', (world.state.boss.hp / world.state.boss.maxHp).toFixed(2), 'giây', world.state.stats.time.toFixed(0), 'cấp', rpg.state.level, rpg.state.potions); await world.retry(!!world.state.boss); await rest(); continue; }
    if (world.busy) { await rest(); continue; }
    const s = world.state;
    if (s !== state) { state = s; plans = new Map(); }
    now.time += STEP;
    clock += STEP;
    const p = s.player;
    const step = rpg.state.step;
    const foes = s.enemies.filter((e) => e.mode !== 'dead' && (!e.idle || step === 1));
    const far = (o) => Math.hypot(o.x - p.x, o.z - p.z);
    const foe = foes.sort((a, b) => far(a) - far(b))[0];
    // Uống thuốc sau khi kịp nhận ra máu thấp
    thirst = p.hp < s.combat.hpMax * 0.35 ? thirst + STEP : 0;
    if (thirst > REACT && world.potion()) { now.potions++; thirst = 0; }
    // Mỗi đòn quyết định một lần: né hay không, và né lúc nào
    let dash = false;
    for (const e of foes) {
      const c = e.boss ? cfg[e.move] : cfg[e.kind];
      const total = e.boss ? (e.mode === 'tell' ? c.tell.value : 0) : e.mode === 'windup' ? c.windup.value : 0;
      if (!total || far(e) > (e.boss ? 13 : e.kind === 'cung' ? 14 : 3.6)) { plans.delete(e.id); continue; }
      const blow = `${e.mode}${e.beat ?? 0}${e.move ?? ''}`;
      if (plans.get(e.id)?.blow !== blow) {
        const seen = e.t;
        plans.set(e.id, { blow, at: rng() < DODGE ? Math.max(seen + REACT, total - 0.04 - rng() * 0.22) : Infinity });
      }
      const plan = plans.get(e.id);
      if (e.t >= plan.at) { dash = true; plan.at = Infinity; }
    }
    if (s.circles?.length && !dash && s.circles.some((c) => Math.abs(c.fall - c.t - 0.15) < STEP / 2 && Math.hypot(c.x - p.x, c.z - p.z) < c.r)) dash = rng() < DODGE;
    // Đi đâu
    let goal = foe;
    let walk = false;
    if (!s.boss && !s.scripted && (!foe || (step !== 1 && !s.waves))) {
      const gate = nextExit(world.map, step, rpg.state.flags);
      if (gate) { goal = s.exits.find((e) => e.to === gate); walk = true; } else if ((step === 3 || step === 5) && s.npcs[0]) { [goal] = s.npcs; walk = true; }
    }
    if (walk && far(goal) < 1.8 && world.near()) { world.interact(); await rest(); continue; }
    if (i % 60 === 0) wild = rng() < SLOPPY ? 1 : 0;
    const d = goal ? far(goal) : 0;
    const dx = goal ? goal.x - p.x : 0;
    const dz = goal ? goal.z - p.z : 0;
    const go = goal && (walk || d > 1.4);
    let slot = null;
    if (!walk && foe && d < 5 && p.dots > 0 && clock > castAt) {
      const ready = s.combat.skills.map((k, n) => (k ? n : -1)).filter((n) => n >= 0);
      if (ready.length) slot = ready[Math.floor(rng() * ready.length)];
      castAt = clock + 1 + rng() * 2;
    }
    const side = rng() < 0.5 ? 1 : -1;
    const click = !walk && i % 15 === 0;
    world.tick({
      ...NO_INPUT, any: true,
      aimX: p.x + (wild ? -dz : dx || 1), aimZ: p.z + (wild ? dx : dz),
      moveX: dash ? -dz * side : go ? dx : 0, moveZ: dash ? dx * side : go ? dz : 0,
      dash, slot, hold: !walk && !!foe && d < 4 && Math.floor(i / 60) % 4 === 0, attack: click && (wild ? foes.length > 0 : !!foe && d < 2.4),
    });
    if (s.events.length > 400) { now.spar += s.events.filter((e) => e.type === 'sparLose').length; s.events.length = 0; }
  }
  return { seed, stuck: null, level: rpg.state.level, out };
}

const self = fileURLToPath(import.meta.url);
if (process.argv[2] === 'seed') console.log(JSON.stringify(await play(+process.argv[3])));
else {
  const count = +(process.argv[2] ?? 5);
  const rows = []; // lần lượt từng hạt cho nhẹ máy; sửa nhỏ thì 1 hạt, chỉnh độ khó thì 5
  for (let i = 0; i < count; i++) {
    rows.push(await new Promise((done) => {
      let text = '';
      const child = spawn(process.execPath, [self, 'seed', String(i + 1)], { stdio: ['ignore', 'pipe', 'inherit'] });
      child.stdout.on('data', (d) => { text += d; });
      child.on('close', () => done(JSON.parse(text)));
    }));
  }
  for (const r of rows) {
    console.log(`hạt ${r.seed} ${r.stuck === null ? `xong, cấp ${r.level}` : `KẸT ở bước ${r.stuck}`} | chết ${r.out.map((o) => o.deaths).join(' ')} | phút ${r.out.map((o) => (o.time / 60).toFixed(1)).join(' ')} | thuốc ${r.out.map((o) => o.potions).join(' ')}`);
  }
}
