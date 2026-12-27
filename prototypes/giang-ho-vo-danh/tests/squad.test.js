// PROTOTYPE - NOT FOR PRODUCTION
// Đầu lĩnh, lính lì đòn, nhóm lính trộn loại, và chiêu nối của trùm.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../config.js';
import { NEXT, restTime, startMove } from '../sim/boss.js';
import { hurtEnemy } from '../sim/combat.js';
import { createBossState, createState, step, STEP } from '../sim/index.js';
import { KINDS, radiusOf } from '../sim/kinds.js';
import { spawnAt } from '../sim/state.js';
import { FIGHTS, MAPS } from '../data/maps.js';

const fresh = () => {
  const cfg = structuredClone(globalThis.CONFIG);
  const s = createState(cfg);
  s.scripted = false;
  return { cfg, s };
};
const run = (s, cfg, seconds) => { for (let i = 0; i < Math.round(seconds / STEP); i++) step(s, cfg); };
const count = (s, type) => s.events.filter((e) => e.type === type).length;
/** Một địch đang giơ vũ khí ngay cạnh người chơi, máu nhiều để chịu được cả bài. */
const winding = (s, cfg, chief) => {
  const e = spawnAt(s, cfg, 'dao', 1.4, 0, 1, false, { chief });
  Object.assign(e, { mode: 'windup', turn: true, t: 0, hp: 9999 });
  return e;
};
const slash = (s, cfg, e, info = {}, fling = null) => hurtEnemy(s, cfg, e, 1, 1, info, fling);

test('đầu lĩnh: nhiều máu, to hơn, đánh đau hơn lính cùng loại', () => {
  const { cfg, s } = fresh();
  const a = spawnAt(s, cfg, 'gay', 3, 0);
  const b = spawnAt(s, cfg, 'gay', -3, 0, 1, true, { chief: true });
  assert.equal(a.chief, false);
  assert.equal(b.chief, true);
  assert.equal(b.idle, true);
  assert.equal(b.maxHp, Math.round(cfg.gay.hp.value * cfg.chief.hp.value));
  assert.equal(radiusOf(cfg, b), cfg.gay.radius.value * cfg.chief.radius.value);
  assert.equal(b.power, a.power * cfg.chief.damage.value);
});

test('đầu lĩnh còn thế thủ: đòn thường gây đau nhưng không cắt đòn, không đẩy lùi', () => {
  const { cfg, s } = fresh();
  const e = winding(s, cfg, true);
  slash(s, cfg, e);
  assert.equal(e.hp, 9998);
  assert.equal(e.mode, 'windup');
  assert.equal(e.knockT, 0);
  run(s, cfg, cfg.dao.windup.value);
  assert.equal(e.mode, 'recover');
  assert.equal(s.player.hp, cfg.player.hp.value - cfg.dao.damage.value * cfg.chief.damage.value);
});

test('đầu lĩnh hết thế thủ: vỡ thế, choáng một lúc rồi thế thủ đầy lại', () => {
  const { cfg, s } = fresh();
  const e = winding(s, cfg, true);
  for (let i = 1; i < cfg.chief.poise.value; i++) slash(s, cfg, e);
  assert.equal(count(s, 'break'), 0);
  slash(s, cfg, e);
  assert.equal(count(s, 'break'), 1);
  assert.equal(e.mode, 'stun');
  assert.equal(e.poise, cfg.chief.poise.value);
  run(s, cfg, cfg.chief.breakStun.value - 0.1);
  slash(s, cfg, e); // đánh lúc choáng không kéo dài thêm
  assert.equal(e.mode, 'stun');
  run(s, cfg, 0.15);
  assert.notEqual(e.mode, 'stun');
  assert.equal(count(s, 'break'), 1);
});

test('phản kích và chiêu chưởng phá thế thủ ngay, chiêu nhiều nhịp chỉ phá một lần', () => {
  for (const info of [{ counter: true }, { palm: true }]) {
    const { cfg, s } = fresh();
    const e = winding(s, cfg, true);
    for (let i = 0; i < 5; i++) slash(s, cfg, e, info);
    assert.equal(e.mode, 'stun');
    assert.ok(e.knockT > 0);
    assert.deepEqual(s.events.filter((o) => o.type === 'break'), [{ type: 'break', id: e.id, x: e.x, z: e.z }]);
  }
});

test('báo đỡ được: mỗi địch nhiều nhất một lần trong mỗi khoảng', () => {
  const { cfg, s } = fresh();
  const e = winding(s, cfg, true);
  slash(s, cfg, e);
  slash(s, cfg, e);
  assert.deepEqual(s.events.filter((o) => o.type === 'armor'), [{ type: 'armor', id: e.id, x: e.x, z: e.z }]);
  s.time += cfg.chief.armorEvery.value;
  slash(s, cfg, e);
  assert.equal(count(s, 'armor'), 2);
});

test('lính thường bị cắt đòn liền quá số lần thì đánh được đòn kế tiếp', () => {
  const { cfg, s } = fresh();
  const e = winding(s, cfg, false);
  let interrupts = 0;
  let blow = false;
  for (let i = 0; i < 4 / STEP && !blow; i++) { // chém đều tay, cứ 0,25 giây một nhát
    if (i % 15 === 0) {
      slash(s, cfg, e);
      if (e.mode === 'stun' && e.t === 0) interrupts++;
    }
    step(s, cfg);
    blow = count(s, 'chop') > 0;
  }
  assert.equal(interrupts, cfg.enemies.chainMax.value);
  assert.ok(blow, 'phải chém ra được một nhát');
  assert.equal(e.firm, false);
  slash(s, cfg, e);
  assert.equal(e.mode, 'stun', 'đánh xong thì lại cắt được');
});

test('đánh thưa tay thì lính thường không lì; lính đang lì vẫn bị phản kích cắt đòn', () => {
  const { cfg, s } = fresh();
  const e = winding(s, cfg, false);
  for (let i = 0; i < cfg.enemies.chainMax.value * 2; i++) {
    slash(s, cfg, e);
    s.time += cfg.enemies.chainGap.value + STEP;
  }
  assert.equal(e.firm, false);
  Object.assign(e, { firm: true, mode: 'windup' });
  slash(s, cfg, e);
  assert.equal(e.mode, 'windup');
  slash(s, cfg, e, { counter: true });
  assert.equal(e.mode, 'stun');
});

test('bản đồ: lính trộn loại, đủ số cho nhiệm vụ, đầu lĩnh đúng loại có thật', () => {
  const total = (list, kind) => list.reduce((n, g) => n + (g[kind] ?? 0) + (g.chief === kind ? 1 : 0), 0);
  assert.ok(total(FIGHTS['rung-hanh'], 'gay') >= 8);
  assert.ok(total(FIGHTS['tu-hien-trang'], 'kiem') >= 12);
  const road = MAPS['duong-nui'].spawns;
  assert.ok(total(road, 'dao') + total(road, 'cung') >= 12);
  for (const list of [road, MAPS['rung-hanh'].spawns, MAPS['tu-hien-trang'].spawns, FIGHTS['rung-hanh'], FIGHTS['tu-hien-trang']]) {
    assert.ok(['dao', 'cung', 'gay', 'kiem'].filter((k) => total(list, k)).length >= 2);
    const chiefs = list.filter((g) => g.chief);
    assert.equal(chiefs.length, 1);
    assert.ok(chiefs[0].chief in KINDS);
  }
});

/** Trùm ra `move` với phần máu `share`, chắc chắn nối nếu được; người chơi không chết. */
const bossAt = (move, share) => {
  const cfg = structuredClone(globalThis.CONFIG);
  cfg.boss.comboChance.value = 1;
  cfg.player.hp.value = 9999;
  const s = createBossState(cfg);
  s.boss.hp = s.boss.maxHp * share;
  startMove(s, cfg, s.boss, move);
  return { cfg, s };
};
const until = (s, cfg, done) => { for (let i = 0; i < 600; i++) { if (done()) return i * STEP; step(s, cfg); } return assert.fail('chờ quá lâu'); };

test('trùm nửa sau: nối đúng chiêu kế, báo trước ngắn mà vẫn đủ đọc, xong thì hở lâu', () => {
  for (const [first, next] of Object.entries(NEXT)) {
    const { cfg, s } = bossAt(first, 0.4);
    const e = s.boss;
    until(s, cfg, () => e.second);
    assert.equal(e.mode, 'tell');
    assert.equal(e.move, next);
    const from = s.time; // giờ luật chơi, không tính lúc khựng hình
    until(s, cfg, () => e.mode !== 'tell');
    assert.ok(Math.abs(s.time - from - cfg.boss.comboTell.value) <= 2 * STEP);
    assert.ok(s.time - from >= 0.45);
    until(s, cfg, () => e.mode === 'rest'); // chỉ nối một lần
    assert.equal(restTime(cfg, e), cfg.boss.comboRest.value);
    assert.ok(cfg.boss.comboRest.value > cfg.boss.rest.value);
    until(s, cfg, () => e.mode === 'tell');
    assert.equal(e.second, false);
  }
});

test('trùm nửa đầu không nối chiêu', () => {
  for (const first of Object.keys(NEXT)) {
    const { cfg, s } = bossAt(first, 0.9);
    until(s, cfg, () => s.boss.mode === 'rest');
    assert.equal(s.boss.second, false);
    assert.equal(restTime(cfg, s.boss), cfg.boss.rest.value);
  }
});
