// PROTOTYPE - NOT FOR PRODUCTION
// Chạy từ gốc repo: node --test prototypes/giang-ho-vo-danh/tests/*.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import '../config.js';
import { attackers, createState, NO_INPUT, spawn, step, STEP } from '../sim/index.js';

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

test('phản kích: x2.5, trúng cả sau lưng, đẩy 2 m, chỉ một lần', () => {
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
  run(s, cfg, 0.28, press());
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

test('đứng yên thì trúng đủ 10 và 8 sát thương', () => {
  for (const [kind, x, damage] of [['dao', 1.4, 10], ['cung', 8, 8]]) {
    const { cfg, s } = fresh();
    const e = put(s, cfg, kind, x);
    Object.assign(e, { mode: 'windup', turn: true, dir: Math.PI, t: 0 });
    for (let i = 0; i < 100; i++) { step(s, cfg, press()); e.wait = Infinity; }
    assert.equal(s.player.hp, cfg.player.hp.value - damage);
  }
});

test('ba đợt 5 / 16 / 9+3, Kiều Phong truyền chưởng sau đợt 1', () => {
  const { cfg, s } = fresh();
  s.waveTimer = cfg.waves.gap.value;
  const counts = [];
  let talks = 0;
  for (let i = 0; i < 60 * 20 && s.phase !== 'win'; i++) {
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
  assert.equal(s.phase, 'win');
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
