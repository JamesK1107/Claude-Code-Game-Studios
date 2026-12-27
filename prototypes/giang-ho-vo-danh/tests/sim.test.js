// PROTOTYPE - NOT FOR PRODUCTION
// Chạy từ gốc repo: node --test prototypes/giang-ho-vo-danh/tests/*.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import '../config.js';
import { MOVES, restTime, startMove } from '../sim/boss.js';
import { attackers, createBossState, createState, NO_INPUT, spawn, step, STEP } from '../sim/index.js';

const fresh = () => {
  const cfg = structuredClone(globalThis.CONFIG);
  const s = createState(cfg);
  s.waveTimer = Infinity; // đợt lính không tự ra
  return { cfg, s };
};
const run = (s, cfg, seconds, input) => { for (let i = 0; i < Math.round(seconds / STEP); i++) step(s, cfg, input); };
const press = (o) => ({ ...NO_INPUT, aimX: 100, ...o });
/** Đặt một lính đứng yên ở (x, z), không tự đánh. */
const put = (s, cfg, kind, x, z = 0) => {
  spawn(s, cfg, kind, 1);
  const e = s.enemies.at(-1);
  Object.assign(e, { x, z, px: x, pz: z, wait: Infinity });
  return e;
};
/** Đao khách sắp chém trong `left` giây nữa. */
const chopIn = (s, cfg, left) => {
  const e = put(s, cfg, 'dao', 1.4);
  Object.assign(e, { mode: 'windup', turn: true, dir: Math.PI, t: cfg.dao.windup.value - left });
  return e;
};

test('bấm lướt: ngay bước kế tiếp đã di chuyển và bất tử', () => {
  const { cfg, s } = fresh();
  const e = chopIn(s, cfg, STEP); // đòn rơi đúng bước đầu của cú lướt
  step(s, cfg, press({ dash: true, moveZ: 1 }));
  assert.ok(s.player.z > 0);
  assert.equal(e.mode, 'recover');
  assert.equal(s.player.hp, cfg.player.hp.value);
});

test('lướt đi đủ quãng, bất tử đúng thời gian, có hồi', () => {
  const { cfg, s } = fresh();
  let safe = 0;
  step(s, cfg, press({ dash: true, moveZ: 1 }));
  while (s.player.invuln > 1e-9) { safe++; step(s, cfg, press()); }
  assert.ok(Math.abs(s.player.z - cfg.dash.distance.value) < 1e-6);
  assert.ok(Math.abs(safe * STEP - cfg.dash.invuln.value) <= STEP);
  const z = s.player.z;
  step(s, cfg, press({ dash: true, moveZ: 1 }));
  assert.notEqual(s.player.mode, 'dash');
  assert.ok(s.player.z - z <= cfg.player.speed.value * STEP + 1e-9);
});

test('đứng yên thì lướt theo hướng chuột', () => {
  const { cfg, s } = fresh();
  step(s, cfg, press({ dash: true }));
  assert.ok(s.player.x > 0 && Math.abs(s.player.z) < 1e-9);
});

test('lướt cắt ngang đòn thường', () => {
  const { cfg, s } = fresh();
  step(s, cfg, press({ attack: true }));
  assert.equal(s.player.mode, 'attack');
  step(s, cfg, press({ dash: true }));
  assert.equal(s.player.mode, 'dash');
});

test('lướt xuyên nhát đao bật phản kích', () => {
  const { cfg, s } = fresh();
  chopIn(s, cfg, 0.1);
  step(s, cfg, press({ dash: true, moveZ: 1 }));
  run(s, cfg, 0.15, press());
  assert.ok(s.player.counter > 0);
  assert.equal(s.player.hp, cfg.player.hp.value);
});

test('lướt xuyên mũi tên bật phản kích và mũi tên không trúng lại', () => {
  const { cfg, s } = fresh();
  s.arrows.push({ id: 999, x: 1, z: 0, px: 1, pz: 0, dir: Math.PI, left: 10, spent: false });
  step(s, cfg, press({ dash: true }));
  run(s, cfg, 0.5, press());
  assert.ok(s.player.counter > 0);
  assert.equal(s.player.hp, cfg.player.hp.value);
});

test('lướt suông không bật phản kích', () => {
  const { cfg, s } = fresh();
  put(s, cfg, 'dao', 1.4);
  step(s, cfg, press({ dash: true, moveZ: 1 }));
  run(s, cfg, 0.5, press());
  assert.equal(s.player.counter, 0);
});

test('đòn rơi ở xa đường lướt không bật phản kích', () => {
  const { cfg, s } = fresh();
  const e = chopIn(s, cfg, 0.1);
  e.dir = 0; // chém về phía ngược lại
  step(s, cfg, press({ dash: true, moveX: -1 }));
  run(s, cfg, 0.2, press());
  assert.equal(s.player.counter, 0);
});

test('phản kích mất sau đúng 2 giây', () => {
  for (const [wait, expected] of [[1.95, true], [2.02, false]]) {
    const { cfg, s } = fresh();
    s.player.counter = cfg.counter.window.value;
    run(s, cfg, wait, press());
    step(s, cfg, press({ attack: true }));
    assert.equal(s.player.attack.counter, expected);
  }
});

test('phản kích: x2.5, trúng cả sau lưng, đẩy 3.5 m, chỉ một lần', () => {
  const { cfg, s } = fresh();
  const e = put(s, cfg, 'dao', -1.5);
  e.hp = 1000;
  s.player.counter = 1;
  step(s, cfg, press({ attack: true }));
  let from = { x: e.x, z: e.z }; // chỗ đứng ngay trước khi trúng
  while (!s.player.attack.landed) { from = { x: e.x, z: e.z }; step(s, cfg, press()); }
  assert.equal(e.hp, 1000 - 25);
  assert.equal(s.hitstop, cfg.counter.hitstop.value);
  assert.equal(s.player.counter, 0);
  run(s, cfg, cfg.counter.hitstop.value + cfg.enemies.knockTime.value + 2 * STEP, press());
  assert.ok(Math.abs(Math.hypot(e.x - from.x, e.z - from.z) - cfg.counter.knockback.value) < 1e-6);
});

test('ba nhịp gây 10 / 10 / 18 và chạm sau 0.08 giây', () => {
  const { cfg, s } = fresh();
  const e = put(s, cfg, 'dao', 1.8);
  e.hp = 1000;
  const damage = [];
  const contact = [];
  for (let beat = 0; beat < 3; beat++) {
    Object.assign(e, { x: s.player.x + 1.8, z: 0 });
    const hp = e.hp;
    let steps = 1;
    step(s, cfg, press({ attack: true }));
    while (!s.player.attack.landed) { step(s, cfg, press()); steps++; }
    damage.push(hp - e.hp);
    contact.push(steps * STEP);
    while (s.player.mode === 'attack') step(s, cfg, press());
  }
  assert.deepEqual(damage, [10, 10, 18]);
  for (const t of contact) assert.ok(t >= 0.08 && t < 0.08 + STEP);
});

test('vùng đánh thường chỉ ở phía trước', () => {
  const { cfg, s } = fresh();
  const back = put(s, cfg, 'dao', -1.5);
  step(s, cfg, press({ attack: true }));
  run(s, cfg, 0.3, press());
  assert.equal(back.hp, cfg.dao.hp.value);
});

test('bấm sớm trong 0.15 giây được nhớ, sớm hơn thì không', () => {
  for (const [early, expected] of [[0.13, 1], [0.2, 0]]) {
    const { cfg, s } = fresh();
    step(s, cfg, press({ attack: true }));
    while (s.player.t < cfg.attack.beats[0].duration.value - early) step(s, cfg, press());
    step(s, cfg, press({ attack: true }));
    s.events.length = 0;
    run(s, cfg, 0.25, press());
    assert.equal(s.events.filter((e) => e.type === 'swing').length, expected);
  }
});

test('khựng hình lấy cái dài nhất, dừng luật chơi và không nuốt phím', () => {
  const { cfg, s } = fresh();
  const near = [put(s, cfg, 'dao', 1.6, 0), put(s, cfg, 'dao', 1.6, 1)];
  step(s, cfg, press({ attack: true }));
  while (!s.player.attack.landed) step(s, cfg, press());
  assert.ok(near.every((e) => e.hp < cfg.dao.hp.value));
  assert.equal(s.hitstop, cfg.attack.beats[0].hitstop.value);
  const { time } = s;
  step(s, cfg, press({ dash: true }));
  assert.equal(s.time, time);
  run(s, cfg, 0.1, press());
  assert.equal(s.player.mode, 'dash');
});

test('không bao giờ có hơn 3 lính cùng tấn công, và lính nào cũng tới lượt', () => {
  const { cfg, s } = fresh();
  cfg.player.hp.value = s.player.hp = 1e9;
  spawn(s, cfg, 'dao', 24);
  spawn(s, cfg, 'cung', 6);
  const seen = new Set();
  let most = 0;
  for (let i = 0; i < 60 * 60; i++) {
    // Chạy vòng, thỉnh thoảng chém và lướt.
    const a = i / 90;
    step(s, cfg, { moveX: Math.cos(a), moveZ: Math.sin(a), aimX: 0, aimZ: 0, attack: i % 200 === 0, dash: i % 170 === 0 });
    for (const e of s.enemies) if (e.mode !== 'dead') e.hp = 30;
    const busy = s.enemies.filter((e) => e.mode === 'windup' || (e.mode === 'recover'));
    assert.ok(busy.every((e) => e.turn));
    attackers(s).forEach((e) => seen.add(e.id));
    most = Math.max(most, attackers(s).length);
  }
  assert.equal(most, 3);
  assert.equal(seen.size, 30);
});

test('mỗi đòn của lính đều báo trước đủ thời gian', () => {
  const { cfg, s } = fresh();
  cfg.player.hp.value = s.player.hp = 1e9;
  spawn(s, cfg, 'dao', 6);
  spawn(s, cfg, 'cung', 3);
  const since = new Map();
  let blows = 0;
  for (let i = 0; i < 60 * 30; i++) {
    const before = new Map(s.enemies.map((e) => [e.id, e.mode]));
    step(s, cfg, NO_INPUT);
    for (const e of s.enemies) {
      if (before.get(e.id) === 'move' && e.mode === 'windup') since.set(e.id, s.time);
      if (before.get(e.id) === 'windup' && e.mode === 'recover') {
        blows++;
        assert.ok(s.time - since.get(e.id) >= cfg[e.kind].windup.value - 1e-6);
      }
    }
  }
  assert.ok(blows > 10);
});

test('nhát đao và mũi tên đều né được: lướt muộn hoặc chạy ngang', () => {
  for (const kind of ['dao', 'cung']) {
    for (const how of ['dash', 'run']) {
      const { cfg, s } = fresh();
      const e = put(s, cfg, kind, kind === 'dao' ? 1.4 : 8);
      Object.assign(e, { mode: 'windup', turn: true, dir: Math.PI, t: 0 });
      let hit = false;
      for (let i = 0; i < 120; i++) {
        const late = how === 'dash' && Math.abs(e.t - (cfg[kind].windup.value - 0.1)) < STEP / 2;
        // Cung thủ còn xoay theo người chơi, nên chỉ chạy khi đường ngắm đã khoá.
        const go = how === 'run' && (kind === 'dao' || e.mode !== 'windup' || e.t > cfg.cung.windup.value - cfg.cung.aimLock.value);
        step(s, cfg, press({ dash: late, moveZ: late || go ? 1 : 0 }));
        e.wait = Infinity;
        hit ||= s.player.hp < cfg.player.hp.value;
      }
      assert.equal(hit, false, `${kind} / ${how}`);
    }
  }
});

test('đứng yên thì trúng đủ sát thương ghi trong config', () => {
  for (const [kind, x] of [['dao', 1.4], ['cung', 8]]) {
    const { cfg, s } = fresh();
    const e = put(s, cfg, kind, x);
    Object.assign(e, { mode: 'windup', turn: true, dir: Math.PI, t: 0 });
    for (let i = 0; i < 100; i++) { step(s, cfg, press()); e.wait = Infinity; }
    assert.equal(s.player.hp, cfg.player.hp.value - cfg[kind].damage.value);
  }
});

test('ba đợt 5 / 16 / 9+3, Kiều Phong sau đợt 1, trùm sau đợt 3', () => {
  const { cfg, s } = fresh();
  s.waveTimer = cfg.waves.gap.value;
  const counts = [];
  let talks = 0;
  for (let i = 0; i < 60 * 20 && s.phase !== 'intro'; i++) {
    if (s.phase === 'talk') {
      assert.equal(s.wave, 1);
      const { time } = s;
      step(s, cfg, NO_INPUT); // không bấm thì cứ đứng yên
      assert.equal(s.time, time);
      talks++;
      step(s, cfg, press({ next: true }));
      if (s.phase === 'fight') assert.equal(s.player.dots, 1);
      continue;
    }
    step(s, cfg, NO_INPUT);
    for (const ev of s.events.splice(0)) {
      if (ev.type !== 'wave') continue;
      counts.push(['dao', 'cung'].map((k) => s.enemies.filter((e) => e.kind === k && e.mode !== 'dead').length));
      s.enemies.forEach((e) => { e.mode = 'dead'; e.t = 0; });
    }
  }
  assert.deepEqual(counts, [[5, 0], [16, 0], [9, 3]]);
  assert.equal(talks, 2);
  assert.equal(s.phase, 'intro');
});

// ---- Phần 2: Thế, chấm khí, Giáng Long ----

/** Đã học Giáng Long và có sẵn chấm khí. */
const learned = (dots = 1) => {
  const o = fresh();
  o.s.player.skill = true;
  o.s.player.dots = dots;
  return o;
};
const swing = (s, cfg) => {
  step(s, cfg, press({ attack: true }));
  while (!s.player.attack?.landed) step(s, cfg, press());
};
const cast = (s, cfg, input = {}) => {
  step(s, cfg, press({ skill: true, ...input }));
  while (s.player.palm && !s.player.palm.out) step(s, cfg, press(input));
};

test('nạp Thế: +6 mỗi địch, trần +18 mỗi nhát, phản kích +40', () => {
  for (const [count, counter, expected] of [[0, 0, 0], [1, 0, 6], [2, 0, 12], [3, 0, 18], [5, 0, 18], [1, 1, 40], [5, 1, 40], [0, 1, 0]]) {
    const { cfg, s } = learned(0);
    for (let i = 0; i < count; i++) put(s, cfg, 'dao', 1.7, (i - (count - 1) / 2) * 0.3);
    s.player.counter = counter;
    swing(s, cfg);
    assert.equal(s.player.force, expected, `${count} địch, phản kích ${counter}`);
  }
});

test('chưa học thì không nạp Thế và bấm Q không ra gì', () => {
  const { cfg, s } = fresh();
  put(s, cfg, 'dao', 1.7);
  swing(s, cfg);
  assert.equal(s.player.force, 0);
  step(s, cfg, press({ skill: true }));
  run(s, cfg, 1, press());
  assert.ok(!s.events.some((e) => e.type === 'palmStart' || e.type === 'empty'));
});

test('100 Thế đổi thành 1 chấm, phần dư giữ lại, không vượt 3 chấm', () => {
  const { cfg, s } = learned(0);
  s.player.force = 90;
  put(s, cfg, 'dao', 1.7).hp = 1e6;
  s.player.counter = 1;
  swing(s, cfg);
  assert.deepEqual([s.player.dots, s.player.force], [1, 30]);
  for (let i = 0; i < 20; i++) {
    run(s, cfg, 0.6, press());
    Object.assign(s.enemies[0], { x: s.player.x + 1.5, z: s.player.z, wait: Infinity });
    s.player.counter = 1;
    swing(s, cfg);
    assert.ok(s.player.dots <= 3);
    if (s.player.x > 8) s.player.x = 0;
  }
  assert.deepEqual([s.player.dots, s.player.force], [3, 0]);
});

test('lướt lúc lấy đà được trả chấm khí; chưởng ra rồi thì không huỷ được', () => {
  const a = learned(1);
  step(a.s, a.cfg, press({ skill: true }));
  assert.equal(a.s.player.dots, 0);
  run(a.s, a.cfg, 0.15, press());
  step(a.s, a.cfg, press({ dash: true }));
  assert.equal(a.s.player.mode, 'dash');
  assert.equal(a.s.player.dots, 1);
  run(a.s, a.cfg, 1, press());
  assert.ok(!a.s.events.some((e) => e.type === 'palm'));

  const b = learned(1);
  cast(b.s, b.cfg);
  step(b.s, b.cfg, press({ dash: true }));
  assert.equal(b.s.player.mode, 'palm');
  assert.equal(b.s.player.dots, 0);
});

test('chưởng: 60 sát thương, thẳng 12 m rộng 3 m, đẩy 6 m, khựng một lần, không nạp Thế', () => {
  const { cfg, s } = learned(1);
  const near = put(s, cfg, 'dao', 2);
  const far = put(s, cfg, 'dao', 7, 1.4);
  const side = put(s, cfg, 'dao', 5, 2.5);
  const back = put(s, cfg, 'dao', -1.5);
  const all = [near, far, side, back];
  all.forEach((e) => { e.hp = 1000; });
  s.player.palm = null;
  step(s, cfg, press({ skill: true }));
  let at = near.x;
  let steps = 1;
  while (!s.player.palm.out) { at = near.x; step(s, cfg, press()); steps++; }
  assert.ok(Math.abs(steps * STEP - cfg.palm.windup.value) < STEP);
  assert.deepEqual(all.map((e) => 1000 - e.hp), [60, 60, 0, 0]);
  assert.equal(s.hitstop, cfg.palm.hitstop.value);
  assert.equal(s.player.force, 0);
  run(s, cfg, 0.5, press());
  assert.ok(Math.abs(near.x - at - cfg.palm.knockback.value) < 0.1);
});

test('còn lấy đà thì vẫn chỉnh được hướng', () => {
  const { cfg, s } = learned(1);
  step(s, cfg, press({ skill: true }));
  while (!s.player.palm.out) step(s, cfg, { ...NO_INPUT, aimX: 0, aimZ: 100 });
  assert.ok(Math.abs(s.player.palm.dir - Math.PI / 2) < 1e-6);
});

test('đập tường cộng đúng 20, mỗi địch một lần mỗi chưởng', () => {
  const { cfg, s } = learned(2);
  s.player.x = 8;
  const wall = put(s, cfg, 'dao', 12);
  const open = put(s, cfg, 'dao', 6);
  wall.hp = open.hp = 1000;
  cast(s, cfg);
  run(s, cfg, 1, press());
  assert.equal(wall.hp, 1000 - 60 - 20);
  assert.equal(open.hp, 1000);
  assert.equal(s.events.filter((e) => e.type === 'slam').length, 1);
  Object.assign(wall, { x: 12, z: 0, wait: Infinity });
  cast(s, cfg);
  run(s, cfg, 1, press());
  assert.equal(wall.hp, 1000 - 2 * (60 + 20));
});

test('hết khí mà bấm Q thì có báo', () => {
  const { cfg, s } = learned(0);
  step(s, cfg, press({ skill: true }));
  assert.ok(s.events.some((e) => e.type === 'empty'));
  assert.equal(s.player.mode, 'free');
});

test('chưởng đầu tiên trúng ít nhất 8 lính khi nhắm vào giữa đám', () => {
  for (const [x, z] of [[0, 0], [6, 8], [-13, -9], [12, 3]]) {
    for (const wait of [1, 2, 3]) {
      const { cfg, s } = learned(1);
      Object.assign(s.player, { x, z });
      s.wave = 1;
      s.waveTimer = 0.01;
      run(s, cfg, wait, NO_INPUT);
      s.player.hp = 100;
      const live = s.enemies;
      assert.equal(live.length, 16);
      const aim = {
        aimX: live.reduce((a, e) => a + e.x, 0) / 16,
        aimZ: live.reduce((a, e) => a + e.z, 0) / 16,
      };
      // Đám đông ở xa quá tầm thì người chơi tiến lại trước đã.
      while (Math.hypot(aim.aimX - s.player.x, aim.aimZ - s.player.z) > 9) {
        step(s, cfg, { ...press(aim), moveX: aim.aimX - s.player.x, moveZ: aim.aimZ - s.player.z });
        aim.aimX = live.reduce((a, e) => a + e.x, 0) / 16;
        aim.aimZ = live.reduce((a, e) => a + e.z, 0) / 16;
      }
      // Bị chém trúng lúc lấy đà thì chấm khí được trả, bấm lại.
      while (!s.events.some((e) => e.type === 'palm')) { s.player.hp = 100; cast(s, cfg, aim); }
      const hits = s.events.find((e) => e.type === 'palm')?.count;
      assert.ok(hits >= 8, `đứng ${x},${z}, chờ ${wait} giây: trúng ${hits}`);
    }
  }
});

// ---- Phần 3B: dạy phản kích, khựng khi né đúng, hồi máu trước trùm ----

/** Trận mới có phần dạy, chạy tới lúc lính tập ra. Lính tập đứng sát và chỉ chém khi test bảo. */
const lesson = () => {
  const cfg = structuredClone(globalThis.CONFIG);
  const s = createState(cfg, cfg.seed, true);
  while (!s.lesson) step(s, cfg, press());
  const e = s.enemies[0];
  e.wait = Infinity;
  const chop = (dodge) => {
    Object.assign(s.player, { x: 0, z: 0, mode: 'free', dashCooldown: 0, invuln: 0 });
    Object.assign(e, { x: 1.4, z: 0, mode: 'windup', turn: true, dir: Math.PI, t: cfg.dao.windup.value - 0.1 });
    step(s, cfg, press({ dash: dodge, moveZ: dodge ? 1 : 0 }));
    while (e.mode === 'windup') step(s, cfg, press());
    step(s, cfg, press());
    run(s, cfg, cfg.dao.recover.value + cfg.counter.dodgeHitstop.value, press());
    e.wait = Infinity;
  };
  return { cfg, s, e, chop };
};

test('dạy phản kích: chỉ một lính cho tới khi phản kích trúng, rồi ra nốt 4', () => {
  const { cfg, s, e, chop } = lesson();
  run(s, cfg, 1, press());
  assert.equal(s.enemies.length, 1);
  chop(true);
  assert.ok(s.player.counter > 0);
  assert.equal(s.enemies.length, 1);
  Object.assign(e, { x: s.player.x + 1.5, z: s.player.z });
  swing(s, cfg);
  assert.equal(s.lesson, null);
  assert.equal(s.taught, true);
  assert.equal(s.enemies.length, cfg.waves.list[0].dao.value);
  assert.equal(e.trainee, false);
});

test('dạy phản kích: hụt 2 lần vẫn chờ, hụt lần thứ 3 thì cho qua và chưa tính là học được', () => {
  const { cfg, s, chop } = lesson();
  chop(false);
  chop(false);
  assert.equal(s.lesson.misses, 2);
  assert.equal(s.enemies.length, 1);
  chop(false);
  assert.equal(s.lesson, null);
  assert.equal(s.taught, false);
  assert.equal(s.enemies.length, cfg.waves.list[0].dao.value);
});

test('dạy phản kích: né được mà để hết giờ thì tính một lần hụt', () => {
  const { cfg, s, chop } = lesson();
  chop(true);
  run(s, cfg, cfg.counter.window.value, press());
  assert.equal(s.lesson.misses, 1);
});

test('lính tập: đòn không trừ máu, đánh thường không giết được và không cắt đòn của nó', () => {
  const { cfg, s, e, chop } = lesson();
  chop(false);
  assert.ok(s.events.some((o) => o.type === 'playerHit'));
  assert.equal(s.player.hp, cfg.player.hp.value);
  Object.assign(e, { mode: 'windup', t: -10 });
  for (let i = 0; i < 8; i++) {
    Object.assign(e, { x: s.player.x + 1.5, z: s.player.z });
    swing(s, cfg);
    run(s, cfg, 0.5, press());
  }
  assert.equal(e.hp, 1);
  assert.equal(e.mode, 'windup');
});

test('không bật phần dạy (đã học rồi) thì đợt 1 ra đủ 5 ngay', () => {
  const cfg = structuredClone(globalThis.CONFIG);
  const s = createState(cfg);
  while (!s.wave) step(s, cfg, NO_INPUT);
  assert.equal(s.lesson, null);
  assert.equal(s.enemies.length, 5);
});

test('né đúng thì khựng 0.08 giây một lần mỗi cú lướt, lướt suông thì không', () => {
  const { cfg, s } = fresh();
  chopIn(s, cfg, 0.05);
  chopIn(s, cfg, 0.1).z = 0.5;
  step(s, cfg, press({ dash: true, moveZ: 1 }));
  let frozen = 0;
  for (let i = 0; i < 40; i++) { const { time } = s; step(s, cfg, press()); if (s.time === time) frozen++; }
  assert.ok(Math.abs(frozen * STEP - cfg.counter.dodgeHitstop.value) <= STEP, `khựng ${frozen * STEP}`);
  assert.equal(s.events.filter((e) => e.type === 'dodge').length, 1);

  const b = fresh();
  put(b.s, b.cfg, 'dao', 1.4);
  step(b.s, b.cfg, press({ dash: true, moveZ: 1 }));
  for (let i = 0; i < 40; i++) { step(b.s, b.cfg, press()); assert.equal(b.s.hitstop, 0); }
});

test('máu đầy khi trùm xuất hiện', () => {
  const { cfg, s } = fresh();
  s.player.skill = true;
  s.player.hp = 7;
  s.wave = cfg.waves.list.length;
  s.waveTimer = 0;
  step(s, cfg, press());
  assert.equal(s.phase, 'intro');
  assert.equal(s.player.hp, cfg.player.hp.value);
});

test('không còn tên trùm cũ trong code', () => {
  const root = new URL('../', import.meta.url);
  const files = ['index.html', 'main.js', 'config.js', ...['sim', 'view'].flatMap((d) => readdirSync(new URL(`${d}/`, root)).map((f) => `${d}/${f}`))];
  for (const f of files) assert.doesNotMatch(readFileSync(new URL(f, root), 'utf8').normalize('NFC'), new RegExp(['Kim', 'Luân'].join(' '), 'i'), f);
});

// ---- Phần 3: Cưu Ma Trí ----

/** Trận trùm, trùm đứng ở gốc sân và chỉ ra chiêu khi test bảo. */
const bossFight = (x = 0, z = 0) => {
  const cfg = structuredClone(globalThis.CONFIG);
  const s = createBossState(cfg);
  Object.assign(s.boss, { x: 0, z: 0, px: 0, pz: 0, mode: 'rest', t: -1e6 });
  Object.assign(s.player, { x, z, px: x, pz: z });
  return { cfg, s, boss: s.boss };
};

test('màn giới thiệu trùm dài 1.5 giây, bấm phím thì bỏ qua', () => {
  for (const skip of [false, true]) {
    const { cfg, s } = bossFight();
    s.phase = 'intro';
    s.phaseTimer = cfg.boss.introTime.value;
    let steps = 0;
    while (s.phase === 'intro') { step(s, cfg, press({ any: skip })); steps++; }
    assert.ok(skip ? steps === 1 : Math.abs(steps * STEP - 1.5) <= STEP);
  }
});

/** Cho trùm tự đánh `seconds` giây với lượng máu cố định, ghi lại chiêu, thời gian báo và nghỉ. */
const watch = (hpShare, seconds, seed) => {
  const cfg = structuredClone(globalThis.CONFIG);
  cfg.boss.comboChance.value = 0; // đòn nối có nhịp riêng, thử ở squad.test.js
  const s = createBossState(cfg, seed);
  const log = { moves: [], tells: [], rests: [] };
  let since = 0;
  let mode = s.boss.mode;
  for (let i = 0; i < seconds * 60; i++) {
    s.player.hp = 1e9;
    s.boss.hp = cfg.boss.hp.value * hpShare;
    const move = s.boss.move;
    const a = i / 240;
    if (i % 720 > 480) Object.assign(s.player, { x: s.boss.x > 0 ? s.boss.x - 2.5 : s.boss.x + 2.5, z: s.boss.z }); // lúc xa lúc gần
    step(s, cfg, press({ moveX: Math.cos(a), moveZ: Math.sin(a) }));
    if (s.boss.mode === mode && !(mode === 'tell' && s.boss.move !== move)) continue;
    if (mode === 'tell') { log.moves.push(move); log.tells.push([move, s.time - since]); }
    if (mode === 'rest') log.rests.push(s.time - since);
    since = s.time;
    mode = s.boss.mode;
  }
  return { cfg, log };
};

test('đủ 4 chiêu, chiêu thứ tư chỉ khi máu dưới 50%, không lặp quá 2 lần liền', () => {
  for (const [share, expected] of [[1, 3], [0.5, 3], [0.49, 4]]) {
    for (const seed of [1, 2, 3]) {
      const { log } = watch(share, 240, seed);
      assert.equal(new Set(log.moves).size, expected, `máu ${share}: ${[...new Set(log.moves)]}`);
      if (expected === 3) assert.ok(!log.moves.includes('lienTram'));
      log.moves.forEach((m, i) => assert.ok(i < 2 || !(m === log.moves[i - 1] && m === log.moves[i - 2])));
    }
  }
});

test('thời gian báo và nghỉ đúng config', () => {
  for (const [share, rest] of [[1, 1.2], [0.4, 0.9]]) {
    const { cfg, log } = watch(share, 120, 5);
    assert.deepEqual([cfg.hoaDiemDao, cfg.batNha, cfg.kimCuong, cfg.lienTram].map((c) => c.tell.value), [0.7, 0.8, 0.6, 1]);
    for (const [move, t] of log.tells) assert.ok(Math.abs(t - cfg[move].tell.value) <= STEP + 1e-6, `${move} ${t}`);
    assert.equal(restTime(cfg, { hp: cfg.boss.hp.value * share }), rest);
    for (const t of log.rests) assert.ok(Math.abs(t - rest) <= STEP + 1e-6, `nghỉ ${t}`);
  }
});

test('đứng yên thì ăn đủ sát thương từng chiêu', () => {
  for (const [move, x] of [['hoaDiemDao', 6], ['batNha', 3], ['kimCuong', 4], ['lienTram', 6]]) {
    const { cfg, s, boss } = bossFight(x);
    const damage = cfg[move].damage.value;
    startMove(s, cfg, boss, move);
    if (move === 'lienTram') s.circles.length = 1;
    if (move === 'hoaDiemDao') while (!s.blades[0]?.back) step(s, cfg, press());
    else run(s, cfg, 1.5, press());
    assert.equal(s.player.hp, cfg.player.hp.value - damage, move);
  }
});

test('Hỏa Diễm Đao trúng cả lượt đi lẫn lượt về', () => {
  const { cfg, s, boss } = bossFight(6);
  cfg.player.hurtPush.value = 0;
  startMove(s, cfg, boss, 'hoaDiemDao');
  run(s, cfg, 3, press());
  assert.equal(s.player.hp, cfg.player.hp.value - 2 * cfg.hoaDiemDao.damage.value);
  assert.equal(boss.mode, 'rest');
});

test('Ngũ Hỏa Liên Trảm: 5 đao, đao đầu nhắm người chơi, bổ xuống cách nhau 0.25 giây', () => {
  const { cfg, s, boss } = bossFight(6, 3);
  startMove(s, cfg, boss, 'lienTram');
  assert.equal(s.circles.length, 5);
  assert.deepEqual([s.circles[0].x, s.circles[0].z], [6, 3]);
  const falls = [];
  s.player.hp = 1e9;
  for (let i = 0; i < 180; i++) {
    step(s, cfg, press());
    for (const e of s.events.splice(0)) if (e.type === 'circleFall') falls.push((i + 1) * STEP);
  }
  falls.forEach((t, i) => assert.ok(Math.abs(t - (1 + i * 0.25)) <= STEP + 1e-6));
  assert.equal(falls.length, 5);
});

test('mọi chiêu né được bằng lướt và bật được phản kích', () => {
  for (const [name, move, x, ready] of [
    ['đao lửa lượt đi', 'hoaDiemDao', 6, (s) => s.blades[0] && s.blades[0].gone > 4],
    ['đao lửa lượt về', 'hoaDiemDao', 6, (s) => s.blades[0]?.back && s.blades[0].gone < 8],
    ['Bát Nhã', 'batNha', 3, (s, cfg) => s.boss.t > cfg.batNha.tell.value - 0.1],
    ['Đại Kim Cương', 'kimCuong', 4, (s, cfg) => s.boss.t > cfg.kimCuong.tell.value - 0.1],
    ['liên trảm', 'lienTram', 6, (s) => s.circles[0]?.t > s.circles[0]?.fall - 0.1],
  ]) {
    const { cfg, s, boss } = bossFight(x);
    startMove(s, cfg, boss, move);
    if (move === 'lienTram') s.circles.length = 1;
    if (name === 'đao lửa lượt về') {
      while (!s.blades.length) step(s, cfg, press());
      s.player.z = 4;
      while (!s.blades[0]?.back) step(s, cfg, press());
      s.player.z = 0;
    }
    let guard = 0;
    while (!ready(s, cfg) && guard++ < 200) step(s, cfg, press());
    const hp = s.player.hp;
    step(s, cfg, press({ dash: true, moveZ: 1 }));
    run(s, cfg, 0.5, press());
    assert.equal(s.player.hp, hp, `${name}: vẫn trúng đòn`);
    assert.ok(s.player.counter > 0, `${name}: không bật phản kích`);
  }
});

test('trùm không bị đẩy lùi hay khựng, Giáng Long cũng vậy', () => {
  const { cfg, s, boss } = bossFight(-2);
  startMove(s, cfg, boss, 'batNha');
  s.player.dots = 1;
  step(s, cfg, press({ skill: true }));
  while (!s.player.palm.out) step(s, cfg, press());
  run(s, cfg, 0.3, press());
  assert.equal(boss.hp, cfg.boss.hp.value - 60);
  assert.deepEqual([boss.x, boss.z, boss.mode], [0, 0, 'tell']);
});

test('hạ trùm thì chậm lại rồi thắng, có đủ số liệu', () => {
  const { cfg, s, boss } = bossFight(-1.5);
  boss.hp = 5;
  s.player.counter = 1;
  run(s, cfg, 0.5, press());
  swing(s, cfg);
  assert.equal(s.phase, 'finish');
  run(s, cfg, 0.6, press());
  assert.equal(s.phase, 'win');
  assert.ok(s.stats.time > 0.4);
  assert.deepEqual([s.stats.maxCombo, s.stats.counters], [1, 1]);
});

test('đánh lại trùm: đầy máu, 1 chấm khí, đã học chưởng', () => {
  const s = createBossState(globalThis.CONFIG);
  assert.deepEqual([s.phase, s.player.hp, s.player.dots, s.player.skill, s.boss.hp], ['fight', 100, 1, true, globalThis.CONFIG.boss.hp.value]);
  assert.equal(MOVES.length, 4);
});

test('hết máu thì thua', () => {
  const { cfg, s } = fresh();
  s.player.hp = 5;
  chopIn(s, cfg, 0.05);
  run(s, cfg, 0.1, press());
  assert.equal(s.phase, 'lose');
  assert.equal(s.player.mode, 'dead');
});

test('cùng seed và cùng nút bấm thì ra cùng trận', () => {
  const play = () => {
    const cfg = structuredClone(globalThis.CONFIG);
    const s = createState(cfg);
    for (let i = 0; i < 1200; i++) step(s, cfg, press({ attack: i % 20 === 0, dash: i % 90 === 0 }));
    return JSON.stringify([s.player, s.enemies, s.arrows, s.combo]);
  };
  assert.equal(play(), play());
});

test('sim/ không đụng Three.js, DOM hay Math.random', () => {
  const dir = new URL('../sim/', import.meta.url);
  for (const f of readdirSync(dir)) {
    assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'), /from 'three'|\bdocument\b|(?<!\.)\bwindow\b|globalThis|Math\.random/, f);
  }
});

test('mọi số trong config có đủ value, min, max, step, đơn vị và nằm trong khoảng', () => {
  let count = 0;
  const walk = (o, path) => {
    if (typeof o === 'object' && 'value' in o) {
      count++;
      assert.ok(o.min <= o.value && o.value <= o.max && o.step > 0 && o.unit, path);
    } else for (const k of Object.keys(o)) if (k !== 'seed') walk(o[k], `${path}.${k}`);
  };
  walk(globalThis.CONFIG, 'CONFIG');
  assert.ok(count > 50);
});
