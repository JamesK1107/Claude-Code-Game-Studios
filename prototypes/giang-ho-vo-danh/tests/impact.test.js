// PROTOTYPE - NOT FOR PRODUCTION
// Sức nặng: người văng xô ngã người khác, đồ vỡ, chậm lại ở cú hạ cuối, La Hán Trận, đường tới Thiếu Lâm.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../config.js';
import { createState, spawnAt } from '../sim/state.js';
import { hurtEnemy } from '../sim/combat.js';
import { NO_INPUT, STEP, step } from '../sim/index.js';
import { FIGHTS, MAPS, nextExit } from '../data/maps.js';
import { SCENES } from '../data/story.js';

const config = () => structuredClone(globalThis.CONFIG);
function arena(...at) {
  const cfg = config(); cfg.blocks = [];
  const s = createState(cfg, 3);
  Object.assign(s, { scripted: false, phase: 'fight', breaks: [] });
  Object.assign(s.player, { x: 0, z: 0, px: 0, pz: 0 });
  for (const [x, z, hp] of at) Object.assign(spawnAt(s, cfg, 'dao', x, z), { hp, maxHp: Math.max(hp, 1), wait: 99 });
  return { cfg, s, run: (n) => { for (let i = 0; i < n; i++) step(s, cfg, NO_INPUT); } };
}
const kill = (s, cfg, e, extra = {}) => hurtEnemy(s, cfg, e, 999, 1, { beat: 2, ...extra });

test('người bị hạ văng vào người phía sau thì người đó trúng đòn và lùi theo', () => {
  const { cfg, s, run } = arena([1.5, 0, 10], [3, 0, 100]);
  const [a, b] = s.enemies;
  kill(s, cfg, a); run(40);
  assert.equal(b.hp, 100 - cfg.smash.damage.value);
  assert.ok(b.x > 3.5, `lùi tới ${b.x}`);
});
test('đứng sau lưng hoặc lệch hẳn đường văng thì không sao', () => {
  const { cfg, s, run } = arena([1.5, 0, 10], [2.6, 4, 100], [-3, 0, 100]);
  kill(s, cfg, s.enemies[0]); run(40);
  assert.deepEqual(s.enemies.filter((e) => e.maxHp === 100).map((e) => e.hp), [100, 100]);
});
test('một cú văng xô nhiều nhất bấy nhiêu người, và đòn thường không xô ai', () => {
  const { cfg, s, run } = arena([1.5, 0, 10], [2.7, 0, 100], [3.2, 0.3, 100], [3.6, -0.3, 100], [4, 0, 100]);
  s.enemies.slice(1).forEach((e) => { e.mode = 'recover'; e.t = -99; });
  const flight = s.enemies[0];
  kill(s, cfg, flight); run(40);
  assert.ok(flight.bowled <= cfg.smash.max.value);
  const calm = arena([1.5, 0, 100], [2.6, 0, 100]);
  hurtEnemy(calm.s, calm.cfg, calm.s.enemies[0], 5, 0.5, { beat: 0 }); calm.run(20);
  assert.equal(calm.s.enemies[1].hp, 100);
});
test('chém trúng chum thì vỡ một lần, ở ngoài tầm thì không', () => {
  const { cfg, s } = arena();
  s.breaks = [{ id: 'vo-ruou', x: 1.4, z: 0 }, { id: 'vo-ruou', x: 9, z: 0 }];
  for (let i = 0; i < 0.6 / STEP; i++) step(s, cfg, { ...NO_INPUT, aimX: 5, attack: i === 0 });
  assert.equal(s.events.filter((e) => e.type === 'smash').length, 1);
  assert.deepEqual(s.breaks.map((b) => b.x), [9]);
});
test('chỉ cú hạ người cuối cùng mới chậm lại', () => {
  const { cfg, s } = arena([1.5, 0, 10], [-6, 0, 10]);
  kill(s, cfg, s.enemies[0]);
  assert.ok(!s.slowmo);
  kill(s, cfg, s.enemies[1]);
  assert.equal(s.slowmo, cfg.weight.lastSlow.value);
});
test('chỉ đường: nhà họ Kiều, rồi Thiếu Lâm, rồi Tụ Hiền Trang', () => {
  assert.equal(nextExit('rung-hanh', 4, {}), 'duong-nui');
  assert.equal(nextExit('duong-nui', 4, {}), 'thieu-that');
  assert.equal(nextExit('thieu-that', 4, { 'xong:thieu-that': true }), 'thieu-lam');
  assert.equal(nextExit('thieu-lam', 4, { 'chon:a-chau': 'x' }), 'thieu-that');
  assert.equal(nextExit('duong-nui', 4, { 'chon:a-chau': 'x' }), 'tu-hien-trang');
});
test('La Hán Trận là vòng tám người; mọi map đi về được; cảnh mới có đủ lời', () => {
  assert.deepEqual(FIGHTS['thieu-lam'].at(-1), { tang: 8, ring: true });
  for (const [id, m] of Object.entries(MAPS)) for (const e of m.exits) assert.ok(MAPS[e.to].exits.some((o) => o.to === id), `${id} và ${e.to}`);
  for (const id of ['ve-nha', 'thieu-that', 'sau-thieu-that', 'thieu-lam', 'thieu-lam-vay', 'a-chau-lo']) assert.ok(SCENES[id].length > 1, id);
});
