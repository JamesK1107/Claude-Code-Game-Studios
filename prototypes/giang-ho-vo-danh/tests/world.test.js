// PROTOTYPE - NOT FOR PRODUCTION
// Hồi 1 không cần DOM: chiêu, lính mới, chuyển map, tỷ thí và trọn truyện từ bước 0 tới 6.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../config.js';
import { NO_INPUT, STEP, createState, step } from '../sim/index.js';
import { spawnAt } from '../sim/state.js';
import { spawnBoss } from '../sim/boss.js';
import { strikePlayer } from '../sim/combat.js';
import { createWorld } from '../sim/world.js';
import { MAPS } from '../data/maps.js';

const { createRpg } = await import('../rpg/index.js');

const press = (o) => ({ ...NO_INPUT, aimX: 100, ...o });
const run = (s, cfg, seconds, input = press()) => { for (let i = 0; i < Math.round(seconds / STEP); i++) step(s, cfg, input); };
const skill = (id, extra = {}) => ({ id, element: null, tier: 1, cost: 1, wide: 1, effect: false, ...extra });
const arena = (skills, more = {}) => {
  const { rpg, ...cfg } = globalThis.CONFIG;
  const s = createState(structuredClone(cfg));
  s.scripted = false;
  s.combat = { hpMax: 100, damage: 1, defense: 1, crit: 0, energyGain: 1, dashCooldown: 1, regenOnKill: 0, weapon: { type: 'dao', element: null, runes: [] }, skills, ...more };
  s.player.skill = true;
  s.player.dots = 3;
  return { cfg: structuredClone(cfg), s };
};
const put = (s, cfg, kind, x, z = 0) => { const e = spawnAt(s, cfg, kind, x, z); e.wait = Infinity; e.hp = e.maxHp = 1000; return e; };
const cast = (s, cfg, slot = 0) => { step(s, cfg, press({ slot })); let n = 0; while (s.player.mode === 'palm' && n++ < 300) step(s, cfg, press()); };

test('Lý Sương Băng Chí làm chậm; tầng 3 đóng băng', () => {
  for (const effect of [false, true]) {
    const { cfg, s } = arena([skill('ly-suong', { effect })]);
    const e = put(s, cfg, 'dao', 4);
    cast(s, cfg);
    assert.equal(e.hp, 1000 - cfg.skills['ly-suong'].damage.value);
    assert.ok(e.slow > 0);
    assert.equal(e.frozen > 0, effect);
  }
});

test('Cầm Long Công kéo địch về sát trước mặt', () => {
  const { cfg, s } = arena([skill('cam-long')]);
  const e = put(s, cfg, 'dao', 7);
  cast(s, cfg);
  run(s, cfg, 0.2);
  assert.ok(Math.abs(e.x - cfg.skills['cam-long'].keep.value) < 0.5, `còn cách ${e.x}`);
});

test('Thái Tổ Trường Quyền đánh đủ 5 nhịp, tốn nửa chấm; tầng 3 hồi máu', () => {
  const { cfg, s } = arena([skill('thai-to', { cost: 0.5, effect: true })]);
  const c = cfg.skills['thai-to'];
  s.player.hp = 50;
  const e = put(s, cfg, 'dao', 1.6);
  cast(s, cfg);
  assert.equal(e.hp, 1000 - c.beats.value * c.damage.value);
  assert.deepEqual([s.player.dots, s.player.force], [2, 50]);
  assert.ok(s.player.hp > 50);
});

test('Ngũ Hổ Đoạn Môn Đao chém rộng; tầng 3 thiêu đốt', () => {
  const { cfg, s } = arena([skill('ngu-ho', { cost: 0.5, effect: true })]);
  const list = [put(s, cfg, 'dao', 2, 1.5), put(s, cfg, 'dao', 2, -1.5)];
  cast(s, cfg);
  const after = list.map((e) => e.hp);
  assert.ok(after.every((hp) => hp <= 1000 - cfg.skills['ngu-ho'].damage.value));
  run(s, cfg, 2);
  list.forEach((e, i) => assert.ok(e.hp < after[i]));
});

test('Kháng Long tầng 2 đi xa hơn; tương sinh lấy hệ của chiêu trước', () => {
  const { cfg, s } = arena([skill('khang-long', { wide: 1.25, element: 'tho' }), skill('cam-long', { element: 'kim' })]);
  const seen = [];
  s.rules = { hit: (o) => { seen.push(o.chain); return 1; }, enemy: () => ({ hp: 1, damage: 1, element: null }) };
  const e = put(s, cfg, 'dao', 14);
  cast(s, cfg);
  assert.ok(e.hp < 1000);
  Object.assign(e, { x: 5, z: 0, knockT: 0 });
  cast(s, cfg, 1);
  assert.deepEqual([seen[0], seen.at(-1)], [null, 'tho']);
});

test('Quyền: ba nhịp 11 / 11 / 20', () => {
  const { cfg, s } = arena([null], { weapon: { type: 'quyen', element: null, runes: [] } });
  const e = put(s, cfg, 'dao', 1.2);
  const damage = [];
  for (let i = 0; i < 3; i++) {
    const hp = e.hp;
    Object.assign(e, { x: s.player.x + 1.2, z: 0 });
    step(s, cfg, press({ attack: true }));
    while (s.player.mode === 'attack') step(s, cfg, press());
    damage.push(hp - e.hp);
  }
  assert.deepEqual(damage, [11, 11, 20]);
});

test('đệ tử Cái Bang quét rộng một nhịp, hào khách đâm hai nhịp; nhịp nào cũng né và phản kích được', () => {
  for (const [kind, blows] of [['gay', 1], ['kiem', 2]]) {
    for (const dodgeAt of [-1, 0, 1]) {
      if (dodgeAt >= blows) continue;
      const { cfg, s } = arena([null]);
      const e = put(s, cfg, kind, 1.8);
      Object.assign(e, { mode: 'windup', turn: true, dir: Math.PI, t: 0 });
      let hits = 0;
      for (let i = 0; i < 150; i++) {
        const now = e.mode === 'windup' && e.beat === dodgeAt && Math.abs(cfg[kind].windup.value - e.t - 0.1) < STEP / 2;
        if (now) Object.assign(s.player, { x: e.x - 1.8, z: e.z, mode: 'free', dashCooldown: 0 });
        step(s, cfg, press({ dash: now, moveZ: now ? 1 : 0 }));
        e.wait = Infinity;
        for (const o of s.events.splice(0)) hits += o.type === 'chop';
      }
      assert.equal(hits, blows, kind);
      if (dodgeAt >= 0) assert.ok(s.stats && s.player.counter > 0, `${kind} nhịp ${dodgeAt}`);
      else assert.ok(s.player.hp < 100);
    }
  }
});

test('tỷ thí dừng ở 20% máu, không ai chết', () => {
  for (const winner of ['sparWin', 'sparLose']) {
    const { cfg, s } = arena([skill('khang-long')]);
    s.spar = true;
    const foe = spawnBoss(s, cfg, 'kieu');
    if (winner === 'sparWin') { foe.hp = foe.maxHp * 0.21; Object.assign(foe, { x: 4, z: 0, t: -99 }); cast(s, cfg); } else {
      s.player.hp = 21;
      for (let i = 0; i < 3600 && s.phase === 'fight'; i++) step(s, cfg, press());
    }
    assert.ok(s.events.some((e) => e.type === winner), winner);
    assert.ok(foe.hp >= foe.maxHp * 0.2 - 1e-6 && s.player.hp >= 20);
    assert.ok(!s.events.some((e) => e.type === 'lose' || e.type === 'kill'));
  }
});

/** Người chơi tự động: đi tới mục tiêu, đánh, né đòn sắp rơi. Bảng thoại trả lời ngay. */
function play(answer = () => 0) {
  const { rpg: _, ...raw } = globalThis.CONFIG;
  const cfg = structuredClone(raw);
  const rpg = createRpg({ seed: 7 });
  const talks = [];
  const ui = {
    isOpen: false,
    askName: async () => rpg.setName('Thử'),
    talk: async (scene) => {
      talks.push(scene);
      let result = null;
      for (const l of rpg.story.SCENES[scene]) if (l.choice) { const c = l.choice[answer(scene)]; rpg.choose(scene, c); result = c.id; }
      const h = rpg.story.HIDDEN.find((o) => o.scene === scene);
      if (h) rpg.finishHidden(h.id);
      return result;
    },
    openNpc: () => true,
    toast() {},
  };
  const seen = { ended: 0, maps: [] };
  const world = createWorld({ cfg, rpg, ui, stage: { map: (m) => seen.maps.push(m), ended: () => seen.ended++ } });
  const rest = () => new Promise((r) => setImmediate(r));
  /** Chạy tới khi `until()` đúng. */
  async function go(until, target = null, limit = 60 * 240) {
    for (let i = 0; i < limit; i++) {
      if (until()) return true;
      const s = world.state;
      s.player.hp = Math.max(s.player.hp, s.combat.hpMax * 0.9); // đo mạch truyện, không đo tay nghề
      const foes = s.enemies.filter((e) => e.mode !== 'dead');
      const foe = foes.sort((a, b) => Math.hypot(a.x - s.player.x, a.z - s.player.z) - Math.hypot(b.x - s.player.x, b.z - s.player.z))[0];
      const to = target ?? foe;
      const dx = to ? to.x - s.player.x : 0;
      const dz = to ? to.z - s.player.z : 0;
      const d = Math.hypot(dx, dz);
      const danger = !target && foes.some((e) => e.mode === 'windup' && Math.abs(cfg[e.kind].windup.value - e.t - 0.1) < STEP && Math.hypot(e.x - s.player.x, e.z - s.player.z) < 3);
      world.tick({ ...NO_INPUT, any: true, aimX: to?.x ?? 0, aimZ: to?.z ?? 0, moveX: danger ? -dz : d > 1.2 ? dx : 0, moveZ: danger ? dx : d > 1.2 ? dz : 0, dash: danger, attack: !target && d < 2.6 && i % 5 === 0, slot: !target && s.player.dots > 0 && d < 6 && i % 40 === 0 ? 0 : null });
      if (i % 20 === 0) await rest();
    }
    return until();
  }
  const walkTo = (to) => { const e = MAPS[world.map].exits.find((o) => o.to === to); return go(() => world.near()?.id === to, e); };
  async function travel(to) {
    assert.ok(await walkTo(to), `không tới được cổng ${to}`);
    await world.interact();
    assert.equal(world.map, to);
  }
  return { cfg, rpg, world, talks, seen, go, travel, rest };
}

test('trọn hồi 1 từ bước 0 tới 6, rồi nạp lại bản lưu', async () => {
  const { rpg, world, talks, seen, go, travel, rest } = play();
  const at = (n) => () => rpg.state.step >= n && !world.busy;
  await world.start();
  assert.ok(await go(at(1)), 'bước 0');
  assert.ok(rpg.state.skills['khang-long']);
  await travel('duong-nui');
  assert.ok(world.state.enemies.length >= 12);
  assert.ok(await go(at(2)), 'bước 1');
  await travel('rung-hanh');
  assert.ok(await go(at(3)), 'bước 2');
  assert.ok(await go(() => world.near()?.id === 'kieu-phong', world.state.npcs[0]));
  await world.interact();
  assert.ok(world.state.spar);
  assert.ok(await go(at(4)), 'bước 3');
  assert.ok(rpg.state.skills['ly-suong']);
  await rest();
  await travel('duong-nui');
  assert.equal(await world.enter('tu-hien-trang'), false, 'A Châu chưa bị thương thì chưa tới Tụ Hiền Trang');
  await travel('thieu-that');
  assert.ok(await go(() => rpg.state.flags['xong:thieu-that'] && !world.busy), 'nhà họ Kiều');
  await travel('thieu-lam');
  assert.ok(await go(() => rpg.state.flags['chon:a-chau'] && !world.busy), 'La Hán Trận');
  assert.ok(rpg.state.flags['xong:la-han']);
  for (const t of ['ve-nha', 'thieu-that', 'sau-thieu-that', 'thieu-lam', 'thieu-lam-vay', 'a-chau-lo', 'a-chau']) assert.equal(talks.filter((o) => o === t).length, 1, t);
  await rest();
  await travel('thieu-that');
  await travel('duong-nui');
  await travel('tu-hien-trang');
  await rest();
  assert.ok(world.state.ally);
  assert.ok(await go(at(5)), 'bước 4');
  await rest();
  assert.equal(world.state.boss, null, 'được nghỉ trước trùm');
  assert.ok(await go(() => world.near()?.id === 'kieu-phong', world.state.npcs[0]));
  await world.interact();
  assert.equal(world.state.boss.kind, 'boss');
  assert.ok(await go(at(6)), 'bước 5');
  assert.equal(seen.ended, 1);
  for (const t of ['mo-dau', 'truyen-chuong', 'sau-mo-dau', 'chu-quan-nho', 'rung-hanh', 'ty-thi', 'ty-thi-thang', 'sau-rung-hanh', 'uong-ruou', 'ket-hoi-1', 'a-chau', 'tu-hien-trang', 'sau-tu-hien-trang', 'cuu-ma-tri', 'cuu-ma-tri-bai']) assert.equal(talks.filter((o) => o === t).length, 1, t);
  await travel('duong-nui'); // vẫn đi lại và farm được
  assert.ok(world.state.enemies.length > 0);
  const again = createRpg({ save: JSON.parse(JSON.stringify(rpg.save())) });
  assert.deepEqual([again.state.step, again.state.map], [6, 'duong-nui']);
});

test('map chưa mở thì không vào được; chết thì về Vô Tích, mất một phần bạc, đầy máu', async () => {
  const { rpg, world, go, travel } = play();
  await world.start();
  assert.equal(await world.enter('tu-hien-trang'), false);
  assert.equal(world.map, 'vo-tich');
  await go(() => rpg.state.step >= 1 && !world.busy);
  await travel('duong-nui');
  rpg.state.res.bac = 200;
  world.state.player.hp = 1;
  const e = world.state.enemies[0];
  Object.assign(e, { x: world.state.player.x + 1, z: world.state.player.z, idle: false, mode: 'windup', dir: Math.PI, t: 0 });
  for (let i = 0; i < 600 && !world.lost; i++) world.tick(NO_INPUT);
  assert.ok(world.lost);
  await world.retry(false);
  assert.equal(world.map, 'vo-tich');
  assert.equal(rpg.state.res.bac, 180);
  assert.equal(world.state.player.hp, world.state.combat.hpMax);
});

test('đánh lại trùm thì có lại bình thuốc và đầy máu', async () => {
  const { rpg, world, rest } = play();
  for (let i = 1; i <= 5; i++) rpg.advance(i);
  rpg.state.flags['chon:a-chau'] = 'x';
  await world.start();
  await world.enter('tu-hien-trang');
  await rest();
  Object.assign(world.state.player, { x: 0, z: -5 });
  await world.interact();
  assert.equal(world.state.boss.kind, 'boss');
  rpg.state.potions = 0;
  world.state.player.hp = 1;
  for (let i = 0; i < 3600 && !world.lost; i++) world.tick(NO_INPUT);
  assert.ok(world.lost);
  await world.retry(true);
  assert.equal(rpg.state.potions, 3);
  assert.equal(world.state.player.hp, world.state.combat.hpMax);
  assert.equal(world.state.boss.hp, world.state.boss.maxHp);
});

test('bình thuốc hồi 35% máu, X đổi vũ khí', async () => {
  const { rpg, world } = play();
  await world.start();
  const max = world.state.combat.hpMax;
  world.state.player.hp = 10;
  assert.ok(world.potion());
  assert.equal(world.state.player.hp, 10 + max * 0.35);
  assert.ok(world.swap());
  assert.equal(world.state.combat.weapon.type, 'quyen');
  assert.equal(rpg.state.equip.weapon, 2);
});

test('đổi áo qua lại không hồi máu, lên cấp thì máu tăng theo', async () => {
  const { rpg, world } = play();
  await world.start();
  rpg.give('giap-2');
  const better = rpg.state.bag.at(-1).uid;
  world.state.player.hp = 5;
  for (let i = 0; i < 4; i++) { rpg.equip(better); rpg.equip(3); }
  assert.ok(Math.abs(world.state.player.hp - 5) < 1e-6);
  const max = world.state.combat.hpMax;
  rpg.kill({ kind: 'cuu-ma-tri', level: 5 });
  assert.ok(world.state.player.hp - 5 >= world.state.combat.hpMax - max - 1e-6 && world.state.combat.hpMax > max);
});

test('phím X rút lại đúng món đã chọn, không lấy món phẩm chất cao hơn', async () => {
  const { rpg, world } = play();
  await world.start();
  rpg.give('dao-1');
  const forged = rpg.state.bag.at(-1);
  forged.plus = 5;
  rpg.equip(forged.uid);
  rpg.give('dao-2');
  world.swap();
  assert.equal(world.state.combat.weapon.type, 'quyen');
  world.swap();
  assert.equal(rpg.state.equip.weapon, forged.uid);
});

test('đồ rơi trong tầm tự bay về người và vào túi; ngoài tầm thì nằm yên', async () => {
  const { rpg, world, cfg, rest } = play();
  await world.start();
  await rest(); // xem hết cảnh mở đầu
  const s = world.state;
  Object.assign(s, { scripted: false, enemies: [], waves: 0 });
  const { x, z } = s.player;
  const near = { type: 'sat', id: 'sat', n: 2, x: x + cfg.world.pickup.value - 0.2, z, t: 1 };
  const far = { type: 'sat', id: 'sat', n: 5, x: x + cfg.world.pickup.value + 0.5, z, t: 1 };
  s.drops.push(near, far);
  for (let i = 0; i < 90; i++) world.tick(NO_INPUT);
  assert.equal(rpg.state.res.sat, 2);
  assert.deepEqual(s.drops, [far]);
  assert.equal(far.x, x + cfg.world.pickup.value + 0.5);
});

test('ở Rừng Hạnh, bênh Kiều Phong thì ông đánh cùng, im lặng thì phải đánh một mình', async () => {
  for (const [pick, help] of [[0, true], [1, false]]) {
    const { rpg, world, rest } = play(() => pick);
    for (let i = 1; i <= 2; i++) rpg.advance(i);
    await world.start();
    await world.enter('rung-hanh');
    await rest();
    assert.equal(!!world.state.ally, help);
    assert.equal(rpg.holds('benh-kieu-phong'), help);
  }
});

test('đủ thân mà Kiều Phong không có mặt thì để dành, gặp ông mới truyền Cầm Long Công', async () => {
  const { rpg, world, talks, rest } = play();
  for (let i = 1; i <= 4; i++) rpg.advance(i);
  rpg.state.flags['chon:a-chau'] = 'x';
  await world.start();
  rpg.addBond(20);
  assert.ok(!talks.includes('ket-giao-sau'));
  await world.enter('duong-nui');
  await rest();
  Object.assign(world.state.player, { x: 11.4, z: -2 });
  await world.interact();
  assert.equal(talks.filter((t) => t === 'ket-giao-sau').length, 1);
});

test('sau hồi 1 tái đấu Cưu Ma Trí: từ chối được, thua đánh lại được, thắng thì về trấn, không kết hồi lần nữa', async () => {
  let pick = 1;
  const { rpg, world, talks, seen, rest } = play((scene) => (scene === 'tai-dau' ? pick : 0));
  for (let i = 1; i <= 6; i++) rpg.advance(i);
  await world.start();
  const meet = async () => { Object.assign(world.state.player, { x: 7.6, z: -6.4 }); await world.interact(); };
  await meet();
  assert.equal(world.state.boss, null);
  pick = 0;
  await meet();
  assert.equal(world.state.boss.kind, 'boss');
  world.state.player.hp = 1;
  for (let i = 0; i < 3600 && !world.lost; i++) world.tick(NO_INPUT);
  assert.ok(world.lost);
  await world.retry(true);
  assert.equal(world.state.boss.kind, 'boss');
  Object.assign(world.state.boss, { hp: 0.1, x: world.state.player.x + 1.2, z: world.state.player.z });
  for (let i = 0; i < 900 && world.state.boss; i++) { world.state.player.hp = 100; world.tick(press({ aimX: world.state.boss?.x ?? 0, aimZ: world.state.boss?.z ?? 0, attack: i % 10 === 0 })); await rest(); }
  await rest();
  assert.ok(talks.includes('tai-dau-thang'));
  assert.equal(seen.ended, 0);
  assert.ok(world.state.npcs.some((n) => n.id === 'doan-du'));
});

test('vật chắn trong sân: chạy thẳng vào thì trượt vòng qua, không ai đứng bên trong; chỗ đứng và lối ra đều thoáng', () => {
  for (const [id, map] of Object.entries(MAPS)) {
    const { cfg, s } = arena([]);
    cfg.blocks = map.blocks;
    assert.ok(map.blocks.length >= 4, id);
    for (const b of map.blocks) {
      const p = s.player;
      Object.assign(p, { x: b.x - b.r - 1.5, z: b.z, vx: 0, vz: 0 });
      let worst = Infinity;
      for (let i = 0; i < 4 / STEP && p.x < b.x + b.r; i++) { step(s, cfg, press({ moveX: 1, moveZ: 0 })); worst = Math.min(worst, Math.hypot(p.x - b.x, p.z - b.z)); }
      assert.ok(p.x >= b.x + b.r, `${id}: kẹt ở vật chắn (${b.x}, ${b.z})`);
      assert.ok(worst >= b.r + cfg.player.radius.value - 1e-6, `${id}: lọt vào vật chắn`);
      for (const o of [...map.npcs, ...map.exits, { x: map.start[0], z: map.start[1] }]) assert.ok(Math.hypot(o.x - b.x, o.z - b.z) > b.r + 1, `${id}: vật chắn sát người hoặc cổng`);
    }
  }
});

test('mỗi loại vũ khí và mỗi chiêu có đủ tiếng riêng, file nào khai báo cũng có thật', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const at = (p) => new URL(`../${p}`, import.meta.url);
  const { audio } = JSON.parse(readFileSync(at('assets/art.json'), 'utf8'));
  const have = new Set(Object.keys(audio).map((k) => k.replace(/-\d+$/, '')));
  for (const w of ['dao', 'quyen']) for (const k of ['vung', 'vung-manh', 'trung', 'trung-manh']) assert.ok(have.has(`${w}-${k}`), `${w}-${k}`);
  for (const id of ['khang-long', ...Object.keys(globalThis.CONFIG.skills)]) for (const k of ['tu', 'ra', 'trung']) assert.ok(have.has(`${id}-${k}`), `${id}-${k}`);
  for (const [k, v] of Object.entries(audio)) assert.ok(existsSync(at(v.src)), k);
});

test('đòn thứ ba dùng tuyệt kỹ riêng của từng vũ khí, vũ khí khác nhau thì vùng đánh khác nhau', () => {
  const shapes = new Set();
  for (const id of Object.keys(globalThis.CONFIG.arts)) {
    const { cfg, s } = arena([], { weapon: { id, type: id.split('-')[0], quality: +id.at(-1), plus: 0, element: null, runes: [] } });
    s.player.beat = 2; s.player.beatTimer = 1;
    step(s, cfg, press({ attack: true }));
    assert.equal(s.player.attack.art, cfg.arts[id].third, id);
    const a = cfg.arts[id].third;
    shapes.add([a.range, a.arc, a.length, a.width, a.radius].map((v) => v?.value ?? '-').join(' '));
  }
  assert.equal(shapes.size, 6);
});

test('giữ chuột đủ lâu rồi buông thì ra đòn vận sức, buông sớm thì không; trúng đòn lúc vận không bị ngắt', () => {
  const weapon = { id: 'dao-0', type: 'dao', quality: 0, plus: 0, element: null, runes: [] };
  const charge = (seconds) => {
    const { cfg, s } = arena([], { weapon });
    const e = put(s, cfg, 'dao', s.player.x + 2, s.player.z);
    run(s, cfg, seconds, press({ hold: true }));
    if (seconds > 0.4) { assert.equal(strikePlayer(s, cfg, () => true, 5, s.player.x + 2, s.player.z), 'hit'); assert.equal(s.player.mode, 'charge'); assert.equal(s.player.hp, 95); }
    Object.assign(e, { x: s.player.x + 2, z: s.player.z });
    run(s, cfg, 0.5, press());
    return e.hp;
  };
  assert.equal(charge(0.15), 1000);
  assert.ok(charge(0.8) < 1000);
});

test('lên cấp thì đầy máu', async () => {
  const { createRpg } = await import('../rpg/index.js');
  const rpg = createRpg({ seed: 3 });
  const world = createWorld({ cfg: structuredClone((({ rpg: _, ...c }) => c)(globalThis.CONFIG)), rpg, ui: { isOpen: false, enabled: true, talk: async () => {}, askName: async () => {}, openNpc() {} }, stage: {} });
  await world.enter('duong-nui');
  world.state.player.hp = 5;
  rpg.state.exp = 0;
  const before = rpg.state.level;
  for (let i = 0; i < 40 && rpg.state.level === before; i++) rpg.kill({ kind: 'cuop-dao', level: before });
  assert.equal(rpg.state.level, before + 1);
  assert.equal(world.state.player.hp, rpg.combat().hpMax);
});

test('mỗi món có biểu tượng, lời kể, tuyệt kỹ và chỉ số riêng', async () => {
  const { existsSync } = await import('node:fs');
  const { ARTS, GEAR, iconSrc } = await import('../data/items.js');
  const { BALANCE } = await import('../data/balance.js');
  for (const type of ['dao', 'quyen', 'giap']) for (const q of [0, 1, 2]) {
    assert.ok(existsSync(new URL(`../${iconSrc(`${type}-${q}`)}`, import.meta.url)), `${type}-${q}`);
    assert.ok(GEAR[type].text[q], `${type}-${q}`);
    if (type !== 'giap') assert.ok(ARTS[`${type}-${q}`].third && ARTS[`${type}-${q}`].hold && globalThis.CONFIG.arts[`${type}-${q}`]);
    if (q) assert.ok(Object.keys(BALANCE.model[`${type}-${q}`] ?? {}).length, `${type}-${q}`);
  }
});

test('Khí thế: cứ đủ số liên trảm thì đánh đau hơn, đứt liên trảm thì mất', async () => {
  const { dealt, heatOf } = await import('../sim/combat.js');
  const { createState } = await import('../sim/state.js');
  const cfg = globalThis.CONFIG;
  const s = createState(cfg, 1);
  const base = dealt(s, cfg, {}, 100).damage;
  s.combo = cfg.heat.every.value;
  assert.equal(heatOf(s, cfg), 1);
  assert.ok(dealt(s, cfg, {}, 100).damage > base);
  s.combo = 1000;
  assert.equal(heatOf(s, cfg), cfg.heat.max.value);
  s.combo = 0;
  assert.equal(dealt(s, cfg, {}, 100).damage, base);
});

test('câu nói giữa trận: có bạn thì bạn khen phản kích, và không nói dồn', async () => {
  const { createBarks } = await import('../sim/barks.js');
  const { createState } = await import('../sim/state.js');
  const cfg = globalThis.CONFIG;
  const s = createState(cfg, 1);
  Object.assign(s, { phase: 'fight', ally: { x: 0, z: 0 } });
  const barks = createBarks(cfg);
  barks.step(s, [], 10);
  const line = barks.step(s, [{ type: 'counter' }], 0.1);
  assert.equal(line.who, s.ally);
  assert.ok(line.text);
  assert.equal(barks.step(s, [{ type: 'counter' }], 0.1), null);
});
