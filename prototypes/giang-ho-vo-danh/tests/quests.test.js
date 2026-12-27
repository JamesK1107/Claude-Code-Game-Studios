// PROTOTYPE - NOT FOR PRODUCTION
// Hai việc phụ có lựa chọn: hộ tống Tiểu Thảo, tha hay hạ Thạch Lục.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../config.js';
import { NO_INPUT, STEP } from '../sim/index.js';
import { spawnAt } from '../sim/state.js';
import { createWorld } from '../sim/world.js';

const { createRpg } = await import('../rpg/index.js');
const tick = (w, seconds, input = NO_INPUT) => { for (let i = 0; i < Math.round(seconds / STEP); i++) w.tick(input); };

/** Vào game ở một bước truyện; `pick[scene]` là lựa chọn thứ mấy. */
async function at(step, quest, pick = {}) {
  const { rpg: _, ...raw } = globalThis.CONFIG;
  const cfg = structuredClone(raw), rpg = createRpg({ seed: 7 }), talks = [], toasts = [];
  rpg.setName('Thử'); rpg.advance(step); rpg.state.flags['chon:a-chau'] = 'x';
  if (quest) assert.ok(rpg.acceptQuest(quest).ok);
  const ui = {
    isOpen: false, askName: async () => {}, openNpc: () => true, toast: (t) => toasts.push(t),
    talk: async (scene) => { talks.push(scene); assert.ok(rpg.story.SCENES[scene], scene); for (const l of rpg.story.SCENES[scene]) if (l.choice) rpg.choose(scene, l.choice[pick[scene] ?? 0]); },
  };
  const world = createWorld({ cfg, rpg, ui });
  await world.start();
  /** Đứng cạnh thứ có id này rồi bấm E. */
  const use = async (id) => {
    const s = world.state, o = [...s.npcs, ...s.exits.map((e) => ({ ...e, id: e.to })), ...(s.basket ? [{ id: 'gio-thuoc', ...s.basket }] : [])].find((n) => n.id === id);
    assert.ok(o, `không thấy ${id}`);
    Object.assign(s.player, { x: o.x, z: o.z, px: o.x, pz: o.z });
    assert.equal(world.near()?.id, id);
    await world.interact();
    await new Promise((r) => setImmediate(r));
  };
  return { cfg, rpg, world, talks, toasts, use };
}
const meet = async (choice) => { const g = await at(1, 'hai-thuoc', { 'hai-thuoc-gap': choice }); await g.world.enter('duong-nui'); g.world.state.enemies = []; await g.use('tieu-thao'); return g; };

test('Tiểu Thảo chỉ có mặt khi đã nhận việc, và chạy theo sau người chơi', async () => {
  const none = await at(1); await none.world.enter('duong-nui');
  assert.ok(!none.world.state.npcs.some((n) => n.id === 'tieu-thao'));
  const { world, cfg } = await meet(1), p = world.state.player;
  assert.equal(world.state.basket ?? null, null, 'chọn về luôn thì không có giỏ');
  Object.assign(p, { x: 0, z: 0 }); tick(world, 6);
  const g = world.state.guide;
  assert.ok(Math.hypot(g.x - p.x, g.z - p.z) < cfg.escort.follow.value + 0.6);
});
test('lấy giỏ thuốc: cướp ập tới, về trấn được nhiều thảo dược và thêm bình mỗi lần nghỉ', async () => {
  const { rpg, world, cfg, use, talks } = await meet(0), before = rpg.freePotions();
  await use('gio-thuoc');
  assert.equal(world.state.enemies.filter((e) => !e.idle).length, 5);
  world.state.enemies = [];
  await use('vo-tich');
  assert.equal(world.map, 'vo-tich'); assert.equal(talks.at(-1), 'hai-thuoc-ve');
  assert.equal(rpg.state.quests['hai-thuoc'].status, 'claimed');
  assert.equal(rpg.state.res['thao-duoc'], cfg.escort.herbs.value + cfg.escort.basket.value);
  assert.equal(rpg.freePotions(), before + 1);
  await use('tieu-thao'); assert.equal(talks.at(-1), 'gap-tieu-thao');
});
test('về luôn thì vẫn xong việc nhưng không có bình thêm; đi hướng khác thì bị kéo lại', async () => {
  const { rpg, world, use } = await meet(1), before = rpg.freePotions();
  await use('tu-hien-trang'); assert.equal(world.map, 'duong-nui');
  await use('vo-tich');
  assert.equal(rpg.state.quests['hai-thuoc'].status, 'claimed'); assert.equal(rpg.freePotions(), before); assert.ok(rpg.holds('mat-gio'));
});
test('tên trúng đủ ba lần thì ngã, rơi một bó, lát sau tự dậy', async () => {
  const { world, cfg } = await meet(1), s = world.state, g = s.guide, c = cfg.escort;
  Object.assign(s.player, { x: -10, z: 9 });
  const shoot = () => { s.arrows.push({ id: s.nextId++, x: g.x - 0.2, z: g.z, px: g.x - 0.2, pz: g.z, dir: 0, left: 5, spent: false, power: 1 }); tick(world, STEP * 2); };
  shoot(); shoot(); assert.equal(g.blows, c.blows.value - 1, 'vừa trúng thì được yên một lúc');
  for (let i = 1; i < c.blows.value; i++) { g.guard = 0; shoot(); }
  assert.deepEqual([g.mode, g.herbs], ['down', c.herbs.value - 1]);
  tick(world, c.rest.value + 0.2); assert.notEqual(g.mode, 'down'); assert.equal(g.blows, c.blows.value);
});
test('cung thủ có người nhắm vào Tiểu Thảo, địch tới gần thì cô ngồi thụp', async () => {
  const { world, cfg } = await meet(1), s = world.state, g = s.guide;
  Object.assign(s.player, { x: -10, z: 9 }); Object.assign(g, { x: 4, z: 0 });
  for (let i = 0; i < 2; i++) { const e = spawnAt(s, cfg, 'cung', 8, i * 2 - 1); Object.assign(e, { mode: 'windup', t: 0 }); }
  tick(world, STEP * 3);
  assert.equal(g.mode, 'hide');
  assert.equal(s.enemies.filter((e) => Math.abs(e.dir - Math.atan2(g.z - e.z, g.x - e.x)) < 0.05).length, 1);
});
test('chết giữa đường: việc còn nguyên, gặp lại thì không phải chọn lần nữa', async () => {
  const { rpg, world, cfg, use, talks } = await meet(0), s = world.state;
  const e = spawnAt(s, cfg, 'dao', s.player.x + 1, s.player.z); s.player.hp = 1; e.wait = 0;
  for (let i = 0; i < 1200 && !world.lost; i++) world.tick(NO_INPUT);
  assert.ok(world.lost); await world.retry(false);
  assert.equal(world.map, 'vo-tich'); assert.equal(rpg.state.quests['hai-thuoc'].status, 'active');
  assert.ok(!talks.includes('hai-thuoc-ve'));
  await world.enter('duong-nui'); world.state.enemies = []; await use('tieu-thao');
  assert.equal(talks.at(-1), 'hai-thuoc-lai'); assert.ok(world.state.basket);
});
for (const [name, choice] of [['tha', 0], ['ha', 1]]) test(`Thạch Lục: thua thì quỳ, chọn ${name} thì hậu quả đúng`, async () => {
  const { rpg, world, cfg, use, talks } = await at(4, 'thach-luc', { 'thach-luc-thua': choice });
  await world.enter('rung-hanh'); const s = world.state; s.enemies = [];
  await use('thach-luc'); assert.ok(s.duel.chief);
  s.duel.hp = 1; s.duel.poise = 0;
  for (let i = 0; i < 1200 && s.duel; i++) { const d = s.duel; Object.assign(s.player, { x: d.x - 1.2, z: d.z, hp: 100 }); world.tick({ ...NO_INPUT, aimX: d.x, aimZ: d.z, attack: i % 10 === 0 }); }
  assert.equal(s.npcs.find((n) => n.id === 'thach-luc')?.pose, 'quy');
  const bac = rpg.state.res.bac, bond = rpg.state.bond;
  await use('thach-luc');
  assert.equal(rpg.state.quests['thach-luc'].status, 'done');
  assert.equal(rpg.state.res.bac - bac, name === 'ha' ? cfg.escort.spoil.value : 0);
  assert.equal(rpg.state.bond - bond, name === 'tha' ? 1 : 0);
  await world.enter('vo-tich');
  assert.equal(world.state.npcs.some((n) => n.id === 'thach-luc'), name === 'tha');
  await use('ke-chuyen'); assert.equal(talks.at(-1), 'thach-luc-ke'); assert.equal(rpg.state.quests['thach-luc'].status, 'claimed');
});
test('bản lưu cũ: việc đếm địch đã xong mà chưa lĩnh thì trả bạc, việc mới vẫn nhận được', () => {
  const save = JSON.parse(JSON.stringify(createRpg({ seed: 7 }).save()));
  Object.assign(save.state, { step: 6, quests: { 'dep-cung': { status: 'done', n: 6 }, 'gay-truc': { status: 'claimed', n: 10 } } });
  const r = createRpg({ save });
  assert.equal(r.state.res.bac, 100);
  assert.ok(r.acceptQuest('hai-thuoc').ok && r.acceptQuest('thach-luc').ok);
});
