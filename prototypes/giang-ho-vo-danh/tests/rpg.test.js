// PROTOTYPE - NOT FOR PRODUCTION
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRpg, expNeed } from '../rpg/index.js';
import { ELEMENTS, SKILLS } from '../data/items.js';
import { BALANCE as B } from '../data/balance.js';
import * as story from '../data/story.js';

const make = (o) => createRpg({ seed: 7, ...o });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} khác ${b}`);
const kill = (r, kind, k, level = 1) => { const out = []; for (let i = 0; i < k; i++) out.push(...r.kill({ kind, level, x: 0, z: 0 })); return out; };

test('25 cặp ngũ hành, liên chiêu và trần 65%', () => {
  const r = make(), beats = { kim: 'moc', moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim' };
  for (const a in ELEMENTS) for (const b in ELEMENTS) near(r.hit({ element: a, targetElement: b }), beats[a] === b ? 1.3 : beats[b] === a ? 0.75 : 1);
  near(r.hit({ element: 'thuy', targetElement: 'hoa', chain: 'kim', weaponMatch: true }), 1.65);
  near(r.hit({ element: 'thuy', chain: true }), 1.2);
  near(r.hit({ element: 'thuy', chain: 'tho' }), 1);
  const old = B.element.chain.value; B.element.chain.value = 0.9;
  try { near(r.hit({ element: 'thuy', targetElement: 'hoa', chain: true, weaponMatch: true }), 1.65); } finally { B.element.chain.value = old; }
});
test('lên cấp, điểm Kinh Mạch, đổi điểm miễn phí ở làng', () => {
  const r = make(); let ups = 0; r.on((t) => { if (t === 'level') ups++; });
  while (r.state.level < 4) r.kill({ kind: 'hao-khach', level: 5 });
  assert.equal(ups, 3); assert.equal(r.points(), 3); assert.ok(r.state.exp < expNeed(4));
  const before = r.combat();
  for (const e of ['tho', 'hoa', 'kim']) assert.ok(r.addPoint(e).ok);
  assert.equal(r.addPoint('kim').ok, false);
  const c = r.combat(); assert.ok(c.hpMax > before.hpMax && c.damage > before.damage && c.crit > before.crit && c.defense < 1);
  r.enter('duong-nui'); assert.equal(r.resetMeridian().ok, false);
  r.enter('vo-tich'); assert.ok(r.resetMeridian().ok); assert.equal(r.points(), 3); assert.deepEqual(r.combat(), before);
});
test('địch thấp hơn 3 cấp chỉ cho 25%', () => {
  const r = make(); r.state.level = 6; r.kill({ kind: 'cuop-dao', level: 3 }); assert.equal(r.state.exp, 4);
  r.state.exp = 0; r.kill({ kind: 'cuop-dao', level: 4 }); assert.equal(r.state.exp, 18);
});
test('thành thục và tầng chiêu, ô chiêu không trùng', () => {
  const r = make(); r.learn('khang-long'); r.learn('ngu-ho'); r.give('bac', 300); r.give('tan-trang', 3);
  assert.equal(r.upgradeSkill('khang-long').ok, false); assert.equal(r.state.res.bac, 300);
  r.skillHit('khang-long', 120); assert.ok(r.upgradeSkill('khang-long').ok); assert.ok(r.upgradeSkill('khang-long').ok); assert.equal(r.upgradeSkill('khang-long').ok, false);
  assert.equal(r.state.res.bac, 0); assert.equal(r.state.skills['khang-long'].mastery, 120);
  r.setSlot(1, 'khang-long'); assert.deepEqual(r.state.slots, ['ngu-ho', 'khang-long', null, null]);
  assert.deepEqual(r.combat().skills.map((s) => s?.cost), [0.5, 1, undefined, undefined]);
});
test('rèn tới +5 tốn 1500 và 750 bạc, không bao giờ âm', () => {
  for (const [uid, bac, sat] of [[1, 1500, 30], [3, 750, 15]]) {
    const r = make(); assert.equal(r.forge(uid).ok, false); r.give('bac', bac); r.give('sat', sat - 1);
    for (let i = 0; i < 4; i++) assert.ok(r.forge(uid).ok);
    assert.equal(r.forge(uid).ok, false); r.give('sat', 1); assert.ok(r.forge(uid).ok); assert.equal(r.forge(uid).ok, false);
    assert.deepEqual([r.state.res.bac, r.state.res.sat], [0, 0]);
    if (uid === 1) near(r.combat().damage, 1.2);
  }
  const r = make(); r.getPotion('buy'); r.getPotion('craft'); r.buy(0); r.changeElement(1, 'hoa'); r.sell(1); r.salvage(3);
  assert.ok(Object.values(r.state.res).every((n) => n === 0)); assert.equal(r.state.bag.length, 3);
});
test('đồ rơi giống nhau khi cùng seed, kể cả sau khi lưu giữa chừng', () => {
  const a = make(), b = make(); assert.deepEqual(kill(a, 'hao-khach', 50), kill(b, 'hao-khach', 50));
  const c = make({ save: JSON.stringify(a.save()) }); assert.deepEqual(c.state, a.state); assert.deepEqual(kill(c, 'hao-khach', 50), kill(a, 'hao-khach', 50));
  assert.notDeepEqual(kill(make({ seed: 8 }), 'hao-khach', 50), kill(make(), 'hao-khach', 50));
});
test('túi đầy thì đồ thành bạc', () => { const r = make(); for (let i = 0; i < 40; i++) r.give('dao-0'); assert.equal(r.state.bag.length, 30); assert.equal(r.state.res.bac, 13 * 8); });
test('sự kiện ẩn đổi chỗ khi nghỉ, lời đồn luôn đúng, thưởng một lần', () => {
  const r = make(); assert.ok(!r.rumors().some((x) => x.id === 'thu-khang-man'), 'chưa đủ điều kiện thì không đồn');
  r.state.step = 3;
  for (let i = 0; i < 30; i++) {
    const prev = structuredClone(r.state.hidden); r.rest();
    const real = r.rumors().filter((x) => x.id); assert.equal(real.length, story.HIDDEN.length);
    for (const t of real) { const at = r.state.hidden[t.id].map; assert.notEqual(at, prev[t.id].map); assert.equal(t.map, at); assert.ok(t.text.includes(story.NAMES[at])); assert.ok(r.enter(at).hidden); }
  }
  assert.ok(r.finishHidden('thai-to')); assert.ok(r.state.skills['thai-to']); assert.equal(r.finishHidden('thai-to'), false);
  r.rest(); assert.ok(!r.state.hidden['thai-to']);
});
test('bản lưu hỏng hoặc khác phiên bản thì chơi mới', () => { for (const save of ['{hỏng', { version: 99, state: { version: 99 } }]) assert.equal(make({ save }).state.level, 1); });
test('chết mất 10% bạc, map còn khóa thì không vào', () => {
  const r = make(); r.give('bac', 105); assert.deepEqual(r.enter('rung-hanh'), { locked: true, hidden: null });
  r.enter('duong-nui'); assert.equal(r.die(), 'vo-tich'); assert.equal(r.state.res.bac, 95); assert.equal(r.state.map, 'vo-tich');
});
test('nhiệm vụ chính và phụ', () => {
  const r = make(); assert.equal(r.acceptQuest('kiem-khach').ok, false, 'map còn khóa thì chưa giao'); assert.ok(r.acceptQuest('hai-thuoc').ok); assert.equal(r.claimQuest('hai-thuoc').ok, false); assert.equal(r.acceptQuest('thach-luc').ok, false, 'chưa tới bước 4 thì chưa giao');
  r.advance(1); kill(r, 'cuop-cung', 12); assert.equal(r.state.quests['dep-cuop'].status, 'done');
  r.happen('hai-thuoc'); assert.ok(r.claimQuest('hai-thuoc').ok); assert.equal(r.claimQuest('hai-thuoc').ok, false); assert.equal(r.state.res.bac, 100);
  r.advance(2); assert.equal(r.state.res.bac, 300); assert.equal(r.advance(1), false); assert.equal(r.state.res.bac, 300);
});
test('gặp Kiều Phong chưa phải là đã tỷ thí xong', () => { const r = make(); r.advance(3); r.talked('kieu-phong'); assert.equal(r.state.quests['ty-thi-kieu-phong'].status, 'active'); });
test('nhiệm vụ giao đồ trừ đúng số, thiếu thì không trả', () => {
  const r = make({ story: { QUESTS: [{ id: 'hai', name: 'Hái thuốc', goal: { item: 'thao-duoc', count: 3 }, reward: { bac: 50 }, from: 'thay-thuoc' }] } });
  const herb = (n) => r.pick({ type: 'thao-duoc', id: 'thao-duoc', n });
  r.acceptQuest('hai'); herb(3); r.getPotion('craft'); assert.equal(r.claimQuest('hai').ok, false); herb(2); assert.ok(r.claimQuest('hai').ok); assert.equal(r.state.res['thao-duoc'], 0);
});
test('mạch truyện dạy chiêu; ủng hộ Kiều Phong thì kết giao sâu ở bước 4, im lặng thì chưa', () => {
  const play = (ids) => {
    const r = make(); let deep = 0; r.on((t) => { if (t === 'bond-deep') deep++; });
    const say = (scene) => story.SCENES[scene].forEach((l) => l.choice?.filter((c) => ids.includes(c.id)).forEach((c) => { r.choose(scene, c); r.choose(scene, c); }));
    say('sau-mo-dau'); r.advance(2); say('rung-hanh'); r.advance(4); say('a-chau');
    assert.ok(r.state.skills['khang-long'] && r.state.skills['ly-suong']);
    r.addBond(1); r.addBond(-1);
    return [deep, !!r.state.skills['cam-long']];
  };
  assert.deepEqual(play(['noi-that', 'benh', 'cung-di']), [1, true]); assert.deepEqual(play(['giau', 'benh', 'can-ngan']), [1, true]);
  assert.deepEqual(play(['giau', 'im-lang', 'cung-di']), [0, false]);
});
test('dữ liệu truyện khớp luật', () => {
  for (const q of story.QUESTS) for (const k of [q.goal?.kill ?? []].flat()) assert.ok(B.kinds[k], k);
  for (const h of story.HIDDEN) { assert.ok(story.SCENES[h.scene]); if (h.reward.skill) assert.ok(SKILLS[h.reward.skill]); }
});

test('để sẵn vũ khí khác loại không đổi món đang cầm; món để sẵn thì không bán được', () => {
  const r = make();
  r.give('quyen-2');
  const glove = r.state.bag.at(-1).uid;
  assert.ok(r.wear(glove).ok);
  assert.equal(r.state.equip.weapon, 1);
  assert.equal(r.ready('quyen').uid, glove);
  assert.equal(r.sell(glove).ok, false);
  assert.ok(r.sell(2).ok, 'món cũ đã rời ô thì bán được');
});
test('bản lưu cũ chưa có ô để sẵn vẫn dùng được', () => {
  const save = JSON.parse(JSON.stringify(make().save()));
  delete save.state.hands;
  const r = createRpg({ save });
  assert.equal(r.ready('dao').uid, 1);
  assert.equal(r.ready('quyen').uid, 2);
});
test('thử món khác để so sánh thì không đổi gì thật', () => {
  const r = make();
  r.give('giap-2');
  const uid = r.state.bag.at(-1).uid, before = r.combat().hpMax;
  assert.ok(r.combat({ armor: uid }).hpMax > before);
  assert.equal(r.combat().hpMax, before);
});
test('đao đầu tiên không bị cướp đao hay trùm khắc', () => {
  const r = make(), { element } = r.combat().weapon;
  for (const k of ['cuop-dao', 'cuu-ma-tri']) assert.ok(r.hit({ element, targetElement: r.enemy(k).element }) >= 1, k);
});
