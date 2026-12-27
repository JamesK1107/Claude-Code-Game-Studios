// PROTOTYPE - NOT FOR PRODUCTION
// Luật nhập vai hồi 1 theo docs/HOI-1.md và brief.md. Không DOM, không Three.js; trạng thái là JSON thuần.
import { createRng } from '../sim/rng.js';
import { BALANCE as B } from '../data/balance.js';
import { ELEMENTS, SKILLS, RES } from '../data/items.js';
import * as STORY from '../data/story.js';

export const VERSION = 1;
const LAST_STEP = 6;
const EL = Object.keys(ELEMENTS), OK = { ok: true }, no = (why) => ({ ok: false, why });
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

/** Hệ số ngũ hành. `chain`: true, hoặc hệ của chiêu tung trước đó trong thời gian liên chiêu. */
export function elementFactor({ element, targetElement, chain, weaponMatch } = {}) {
  const e = B.element, me = ELEMENTS[element];
  let add = 0;
  if (me && me.counters === targetElement) add += e.counter.value;
  if (me && ELEMENTS[targetElement]?.counters === element) add += e.countered.value;
  if (chain === true || (chain && ELEMENTS[chain]?.feeds === element)) add += e.chain.value;
  if (weaponMatch) add += e.weapon.value;
  return 1 + Math.min(add, e.cap.value);
}
/** Kinh nghiệm cần để qua khỏi `level`. */
export const expNeed = (level) => B.exp.base.value + B.exp.grow.value * (level - 1);

function fresh(seed) {
  const gear = (uid, type, element) => ({ uid, type, quality: 0, element, plus: 0, runes: [] });
  return {
    version: VERSION, seed: seed >>> 0, seq: 0, name: '', level: 1, exp: 0, meridian: Object.fromEntries(EL.map((e) => [e, 0])),
    res: Object.fromEntries(Object.keys(RES).map((r) => [r, 0])), items: {}, potions: B.potion.free.value,
    bag: [gear(1, 'dao', 'moc'), gear(2, 'quyen', 'tho'), gear(3, 'giap', null)], nextUid: 4, equip: { weapon: 1, armor: 3 }, hands: { dao: 1, quyen: 2 },
    skills: {}, slots: [null, null, null, null], bond: 0, flags: {}, step: 0, map: 'vo-tich', quests: {}, hidden: {}, hiddenDone: [], shop: [],
  };
}
function load(save) {
  try {
    const s = structuredClone(typeof save === 'string' ? JSON.parse(save) : save);
    const st = s?.state ?? s;
    return st?.version === VERSION && st.res && Array.isArray(st.bag) ? st : null;
  } catch { return null; } // bản lưu hỏng thì chơi mới, không sập
}

/** Tạo phần nhập vai. `story` để trống thì lấy data/story.js. Các việc tốn tài nguyên trả về { ok, why }. */
export function createRpg({ seed = 1, save = null, story = STORY } = {}) {
  const { QUESTS = [], HIDDEN = [], RUMORS = [], NAMES = {} } = story;
  const old = save && load(save);
  const S = old || fresh(seed);
  S.hands ??= { dao: null, quyen: null }; // bản lưu cũ chưa có
  { const held = S.bag.find((g) => g.uid === S.equip.weapon); if (held) S.hands[held.type] ??= held.uid; }
  for (const id of ['dep-cung', 'gay-truc']) { // hai việc đếm địch cũ đã bỏ: làm xong mà chưa lĩnh thì trả bạc luôn
    if (S.quests[id]?.status === 'done') S.res.bac += 100;
    delete S.quests[id];
  }
  const fns = new Set();
  const emit = (type, data = {}) => fns.forEach((f) => f(type, data));
  const roll = () => createRng((S.seed + Math.imul(++S.seq, 0x9e3779b1)) >>> 0)();
  const choose = (a) => a[Math.floor(roll() * a.length)];
  const gearOf = (uid) => S.bag.find((g) => g.uid === uid);
  /** Đồ đang dùng: món đang cầm, áo, và món để sẵn cho phím X. */
  const equipped = (uid) => S.equip.weapon === uid || S.equip.armor === uid || S.hands.dao === uid || S.hands.quyen === uid;
  /** Hệ số sức mạnh của riêng một món vũ khí. */
  const strength = (g) => B.gear.quality[g.quality].value * (1 + B.gear.forgeStep.value * g.plus);
  const points = () => S.level - 1 - sum(S.meridian);
  /** Tụ Hiền Trang chỉ mở sau khi A Châu bị thương ở Thiếu Lâm; Thiếu Lâm chỉ mở sau chuyện ở nhà họ Kiều. */
  const waits = (map) => S.step === 4 && !S.flags['chon:a-chau'] && (map === 'tu-hien-trang' || (map === 'thieu-lam' && !S.flags['xong:thieu-that']));
  const locked = (map) => S.step < (B.unlock[map]?.value ?? 0) || waits(map);
  /** Việc chính có đoạn dẫn: tên và lời theo đoạn đang tới, chưa đếm. */
  const lead = (q) => q.lead?.find((l) => !S.flags[l.until]);

  function pay(cost) {
    for (const r in cost) if ((S.res[r] ?? 0) < cost[r]) return no(`Thiếu ${RES[r].toLowerCase()}: cần ${cost[r]}, có ${S.res[r] ?? 0}`);
    for (const r in cost) S.res[r] -= cost[r];
    return OK;
  }
  function makeGear(quality, type) {
    const g = B.gear, q = roll(), t = roll();
    quality ??= q < g.rare.value ? 2 : q < g.rare.value + g.good.value ? 1 : 0;
    type ??= t < 0.35 ? 'dao' : t < 0.7 ? 'quyen' : 'giap';
    const armor = type === 'giap', runes = [];
    while (!armor && runes.length < quality) runes.push(choose(EL.filter((e) => !runes.includes(e))));
    return { type, quality, element: armor ? null : choose(EL), plus: 0, runes };
  }
  function addGear(g) {
    if (S.bag.length >= B.gear.bag.value) { // túi đầy: đổi thẳng ra bạc
      const n = B.gear.sell[g.quality].value;
      S.res.bac += n;
      return emit('item', { type: 'bac', id: 'bac', n, full: true });
    }
    const item = { ...g, uid: S.nextUid++ };
    S.bag.push(item);
    emit('item', { type: 'gear', id: `${g.type}-${g.quality}`, n: 1, gear: item });
  }
  function learn(id) {
    if (!SKILLS[id] || S.skills[id]) return false;
    S.skills[id] = { tier: 1, mastery: 0 };
    const free = S.slots.indexOf(null);
    if (free >= 0) S.slots[free] = id;
    emit('learn', { id });
    return true;
  }
  /** Nhận một món theo id: tài nguyên, 'binh-thuoc', đồ 'dao-1', chiêu, hoặc vật của nhiệm vụ. */
  function give(x, n = 1) {
    const m = /^(dao|quyen|giap)(?:-([012]))?$/.exec(x);
    if (m) return addGear(makeGear(m[2] ? +m[2] : 1, m[1]));
    if (SKILLS[x]) return void (learn(x) || give('tan-trang')); // đã biết thì thành tàn trang
    if (x === 'binh-thuoc') S.potions = Math.min(B.potion.max.value, S.potions + n);
    else if (x in RES) S.res[x] += n;
    else S.items[x] = (S.items[x] ?? 0) + n;
    emit('item', { type: x, id: x, n });
  }
  function gainExp(n) {
    S.exp += Math.round(n);
    while (S.level < B.exp.maxLevel.value && S.exp >= expNeed(S.level)) {
      S.exp -= expNeed(S.level); S.level++;
      emit('level', { level: S.level, points: points() });
    }
    if (S.level >= B.exp.maxLevel.value) S.exp = 0;
  }
  function addBond(n) {
    if (!n) return;
    S.bond = Math.max(0, Math.min(B.bond.max.value, S.bond + n));
    emit('bond', { n, bond: S.bond });
    if (S.bond >= B.bond.deep.value && !S.flags['ket-giao-sau']) { S.flags['ket-giao-sau'] = true; learn('cam-long'); emit('bond-deep', { scene: 'ket-giao-sau' }); }
  }
  function reward(r = {}) {
    if (r.bac) give('bac', r.bac);
    if (r.exp) gainExp(r.exp);
    if (r.item) give(r.item, r.n ?? B.questItem[r.item]?.value ?? 1);
    if (r.skill) give(r.skill);
    if (r.flag) S.flags[r.flag] = true;
    addBond(r.bond);
  }

  // Nhiệm vụ. Có `step`: việc chính, tự nhận và tự trả thưởng khi qua bước. Không có: nhận và trả ở người giao.
  const main = (q) => q.step != null;
  const freePotions = () => B.potion.free.value + (S.flags['gio-thuoc'] ? B.potion.thanks.value : 0);
  const need = (q) => q.goal?.count ?? 1;
  const have = (q) => (q.goal?.item ? S.res[q.goal.item] ?? S.items[q.goal.item] ?? 0 : S.quests[q.id]?.n ?? 0);
  // chưa vào được map của loại địch cần hạ thì chưa giao việc đó
  const offered = (q) => meets(q.needs) && list(q.goal?.kill).every((k) => !locked(B.kinds[k]?.map));
  function check(q) {
    const s = S.quests[q.id];
    if (s?.status === 'active' && have(q) >= need(q)) { s.status = 'done'; emit('quest', { id: q.id, status: 'done' }); }
  }
  function progress(match) {
    for (const q of QUESTS) {
      const s = S.quests[q.id];
      if (s?.status !== 'active' || !match(q.goal ?? {}, q)) continue;
      s.n = Math.min(need(q), s.n + 1);
      emit('quest', { id: q.id, status: 'progress', n: s.n });
      check(q);
    }
  }
  const start = (q) => { S.quests[q.id] = { status: 'active', n: 0 }; emit('quest', { id: q.id, status: 'active' }); check(q); };
  const finish = (q) => { S.quests[q.id] = { status: 'claimed', n: need(q) }; reward(q.reward); emit('quest', { id: q.id, status: 'claimed' }); };
  const startMain = () => QUESTS.forEach((q) => { if (q.step === S.step && !S.quests[q.id]) start(q); });

  // Sự kiện ẩn
  function meets(needs) {
    return list(needs).every((k) => typeof k === 'string' ? S.flags[k]
      : (k.step == null || S.step >= k.step) && (k.bond == null || S.bond >= k.bond) && list(k.flag).every((f) => S.flags[f]));
  }
  const openHidden = () => HIDDEN.filter((h) => S.hidden[h.id] && meets(h.needs));
  function moveHidden() {
    const used = new Set(), prev = S.hidden;
    S.hidden = {};
    for (const h of HIDDEN) {
      if (S.hiddenDone.includes(h.id) || !h.maps?.length) continue;
      const others = h.maps.filter((m) => m !== prev[h.id]?.map), free = others.filter((m) => !used.has(m));
      const map = choose(free.length ? free : others.length ? others : h.maps);
      used.add(map);
      const at = (r) => Math.round((roll() * 2 - 1) * r * 10) / 10;
      S.hidden[h.id] = { map, x: at(B.hidden.x.value), z: at(B.hidden.z.value) };
    }
  }
  function restock() {
    S.shop = [];
    for (let i = 0; i < B.gear.stock.value; i++) S.shop.push(makeGear(i === 0 ? 1 : 0));
  }
  const forgeCost = (g) => {
    const w = g.type !== 'giap', k = g.plus + 1;
    return { bac: k * (w ? B.gear.weaponBac : B.gear.armorBac).value, sat: k * (w ? B.gear.weaponSat : B.gear.armorSat).value };
  };
  const spare = (uid) => (!gearOf(uid) ? no('Không còn món này') : equipped(uid) ? no('Đang mang món này') : OK);
  function scrap(uid, res, table) {
    const r = spare(uid);
    if (r.ok) { S.res[res] += table[gearOf(uid).quality].value; S.bag = S.bag.filter((g) => g.uid !== uid); }
    return r;
  }

  const rpg = {
    state: S, story,
    /** fn(type, data): level, learn, quest, item, bond, bond-deep, step, hidden, potion, equip, rest, die, save. Trả về hàm hủy. */
    on(fn) { fns.add(fn); return () => fns.delete(fn); },
    /** Hệ số cho trận đánh. defense nhân vào sát thương phải nhận; crit là xác suất; regenOnKill là phần của hpMax. */
    combat(wear = {}) { // `wear`: thử mặc món khác để so sánh, không đổi gì thật
      const m = S.meridian, M = B.meridian, w = gearOf(wear.weapon ?? S.equip.weapon), a = gearOf(wear.armor ?? S.equip.armor), G = B.gear;
      const rune = (e) => w.runes.filter((r) => r === e).length;
      const own = (k) => [w, a].reduce((n, g) => n + (B.model[`${g.type}-${g.quality}`]?.[k]?.value ?? 0), 0); // nét riêng của món đang mang
      const bonus = strength(w);
      return {
        hpMax: Math.round((B.player.hp.value + B.player.hpPerLevel.value * (S.level - 1) + G.armorHp[a.quality].value + G.armorPlusHp.value * a.plus) * (1 + M.hp.value * m.tho)),
        damage: bonus * (1 + B.player.damagePerLevel.value * (S.level - 1)) * (1 + M.damage.value * m.hoa),
        defense: Math.max(0.1, (1 - M.defense.value * m.tho) * (1 - G.armorDefense.value * a.plus) * (1 - own('defense'))),
        crit: Math.min(1, B.player.crit.value + M.crit.value * m.kim + B.rune.crit.value * rune('kim') + own('crit')),
        energyGain: 1 + M.energy.value * m.thuy + B.rune.energy.value * rune('thuy') + own('energy'),
        dashCooldown: Math.max(0.1, 1 - M.dash.value * m.thuy - own('dash')),
        regenOnKill: M.regen.value * m.moc + B.rune.regen.value * rune('moc') + own('regen'),
        weapon: { id: `${w.type}-${w.quality}`, type: w.type, element: w.element, bonus, runes: [...w.runes], quality: w.quality, plus: w.plus },
        armor: { quality: a.quality, plus: a.plus },
        skills: S.slots.map((id) => {
          if (!id) return null;
          const k = SKILLS[id], tier = S.skills[id].tier;
          return { id, element: k.element, tier, cost: (k.great ? B.skill.great : B.skill.common).value, weaponMatch: k.weapon === w.type, wide: tier > 1 ? B.skill.wide.value : 1, effect: tier > 2 };
        }),
      };
    },
    hit: elementFactor,
    enemy(kind, level = 1) {
      const k = Math.max(0, level - 1);
      return { hp: 1 + B.enemy.hp.value * k, damage: 1 + B.enemy.damage.value * k, element: B.kinds[kind]?.element ?? null };
    },
    kill({ kind, level = 1, x = 0, z = 0 }) {
      const k = B.kinds[kind] ?? B.kinds['cuop-dao'], out = [];
      const rate = S.level - level >= B.exp.farmGap.value ? B.exp.farmRate.value : 1;
      const put = (type, id, n, more) => { const a = out.length * 2.4, r = out.length ? 0.7 : 0; out.push({ type, id, n, x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, ...more }); };
      if (k.bac.value) put('bac', 'bac', Math.max(1, Math.round(k.bac.value * rate)));
      for (const id of Object.keys(RES)) if (k.drop[id]) {
        const c = k.drop[id].value, n = Math.floor(c) + (roll() < c % 1 ? 1 : 0);
        if (n) put(id, id, n);
      }
      if (roll() < k.drop.gear.value) { const gear = makeGear(k.quality); put('gear', `${gear.type}-${gear.quality}`, 1, { gear }); }
      if (k.manual && !S.skills[k.manual] && roll() < k.drop.manual.value) put('manual', k.manual, 1);
      gainExp((k.exp.value + B.enemy.expPerLevel.value * level) * rate);
      progress((g) => list(g.kill).includes(kind));
      return out;
    },
    pick(d) {
      if (d.gear) addGear(d.gear); else give(d.id, d.n);
      QUESTS.forEach((q) => q.goal?.item && check(q));
    },
    skillHit(id, n = 1) { if (S.skills[id]) S.skills[id].mastery += n; },
    potion() {
      if (S.potions <= 0) return 0;
      S.potions--; emit('potion', { left: S.potions });
      return B.potion.heal.value;
    },
    enter(mapId) {
      if (locked(mapId)) return { locked: true, hidden: null };
      S.map = mapId;
      const h = openHidden().find((i) => S.hidden[i.id].map === mapId);
      return { locked: false, hidden: h ? { id: h.id, x: S.hidden[h.id].x, z: S.hidden[h.id].z } : null };
    },
    rest() { S.potions = Math.max(S.potions, freePotions()); moveHidden(); restock(); emit('rest'); rpg.save(); },
    /** Đánh lại trùm: có lại số bình thuốc được phát sẵn. */
    refill() { S.potions = Math.max(S.potions, freePotions()); },
    freePotions,
    die() {
      const lost = Math.floor(S.res.bac * B.death.bac.value);
      S.res.bac -= lost; S.map = 'vo-tich';
      emit('die', { lost }); rpg.save();
      return 'vo-tich';
    },
    /** Sang bước truyện; bỏ qua nếu bước đó đã qua. */
    advance(step = S.step + 1) {
      if (!(step > S.step) || step > LAST_STEP) return false;
      while (S.step < step) {
        const past = S.step++;
        QUESTS.forEach((q) => { if (q.step === past && S.quests[q.id]?.status !== 'claimed') finish(q); });
        if (past === 0) learn('khang-long');
        if (past === 3) { learn('ly-suong'); addBond(B.bond.spar.value); }
        if (past === 4) addBond(B.bond.stand.value);
      }
      startMain(); emit('step', { step: S.step }); rpg.save();
      return true;
    },
    /** Việc chính sang đoạn mới mà chưa sang bước: vẽ lại bảng việc rồi lưu. */
    touch() { emit('step', { step: S.step }); rpg.save(); },
    /** Bản lưu có số phiên bản; cũng phát sự kiện 'save'. */
    save() { const s = { version: VERSION, state: structuredClone(S) }; emit('save', s); return s; },

    /** Câu thoại có `when`: 'co' là đã có cờ đó, 'co=gia tri' là cờ mang đúng giá trị. Không có `when` thì luôn đúng. */
    holds(when) { if (!when) return true; const [k, v] = when.split('='); return v ? S.flags[k] === v : !!S.flags[k]; },

    // Dùng cho bảng
    learn, give, addBond, points, expNeed: () => expNeed(S.level), forgeCost,
    setName(name) { S.name = String(name ?? '').trim().slice(0, 16) || 'Vô Danh'; },
    /** Thay {ten} và {map} trong lời thoại. */
    say: (t, map) => String(t ?? '').replaceAll('{ten}', S.name || 'Vô Danh').replaceAll('{map}', NAMES[map] ?? ''),
    addPoint(el) {
      if (points() < 1) return no('Hết điểm Kinh Mạch');
      if (!(el in S.meridian) || S.meridian[el] >= B.meridian.max.value) return no('Nhánh này đã đầy');
      S.meridian[el]++; return OK;
    },
    resetMeridian() { if (S.map !== 'vo-tich') return no('Về Trấn Vô Tích mới đổi được'); EL.forEach((e) => { S.meridian[e] = 0; }); return OK; },
    setSlot(i, id) {
      if (!(i in S.slots) || (id && !S.skills[id])) return no('Chưa học chiêu này');
      const from = id ? S.slots.indexOf(id) : -1;
      if (from >= 0) S.slots[from] = S.slots[i]; // đã lắp ở ô khác thì đổi chỗ
      S.slots[i] = id || null; return OK;
    },
    tierCost(id) { const t = S.skills[id]?.tier; return !t || t >= 3 ? null : { mastery: B.skill.mastery[t - 1].value, bac: B.skill.bac[t - 1].value, 'tan-trang': B.skill.page[t - 1].value }; },
    upgradeSkill(id) {
      const c = rpg.tierCost(id);
      if (!c) return no(S.skills[id] ? 'Đã tới tầng cao nhất của hồi này' : 'Chưa học chiêu này');
      const { mastery, ...cost } = c;
      if (S.skills[id].mastery < mastery) return no(`Cần thành thục ${mastery}`);
      const r = pay(cost);
      if (r.ok) S.skills[id].tier++;
      return r;
    },
    equip(uid) {
      const g = gearOf(uid);
      if (!g) return no('Không còn món này');
      if (g.type === 'giap') S.equip.armor = uid; else { S.equip.weapon = uid; S.hands[g.type] = uid; }
      emit('equip', { uid }); return OK;
    },
    /** Để món này vào ô của nó. Vũ khí khác loại đang cầm thì chỉ để sẵn, bấm X mới rút ra. */
    wear(uid) {
      const g = gearOf(uid);
      if (!g) return no('Không còn món này');
      if (g.type === 'giap' || g.type === gearOf(S.equip.weapon).type) return rpg.equip(uid);
      S.hands[g.type] = uid; emit('ready', { uid }); return OK;
    },
    /** Món sẽ rút ra khi đổi sang `type`: món đã để sẵn, chưa có thì món mạnh nhất trong túi. */
    ready: (type) => S.bag.find((g) => g.uid === S.hands[type]) ?? S.bag.filter((g) => g.type === type).sort((a, b) => strength(b) - strength(a))[0] ?? null,
    isWorn: equipped, strength,
    forge(uid) {
      const g = gearOf(uid);
      if (!g) return no('Không còn món này');
      if (g.plus >= B.gear.maxPlus.value) return no('Đã rèn tới bậc cao nhất');
      const r = pay(forgeCost(g)); if (r.ok) g.plus++; return r;
    },
    changeElement(uid, el) {
      const g = gearOf(uid);
      if (!g?.element || !ELEMENTS[el]) return no('Món này không có hệ');
      if (g.element === el) return no('Đã là hệ này');
      const r = pay({ 'ngu-hanh-thach': B.gear.changeStone.value }); if (r.ok) g.element = el; return r;
    },
    sell: (uid) => scrap(uid, 'bac', B.gear.sell),
    salvage: (uid) => scrap(uid, 'sat', B.gear.salvage),
    buy(i) {
      const g = S.shop[i];
      if (!g) return no('Hết món này');
      if (S.bag.length >= B.gear.bag.value) return no('Túi đã đầy');
      const r = pay({ bac: B.gear.buy[g.quality].value }); if (r.ok) { S.shop.splice(i, 1); addGear(g); } return r;
    },
    getPotion(how) {
      if (S.potions >= B.potion.max.value) return no('Không mang thêm được bình nào');
      const r = pay(how === 'craft' ? { 'thao-duoc': B.potion.herbs.value } : { bac: B.potion.buy.value }); if (r.ok) S.potions++; return r;
    },
    /** Mọi việc đã nhận hoặc nhận được: { quest, main, status: 'new'|'active'|'done'|'claimed', n, count } */
    quests: () => QUESTS.filter((q) => S.quests[q.id] || (!main(q) && offered(q))).map((q) => { const l = lead(q); return { quest: l ? { ...q, ...l } : q, main: main(q), status: S.quests[q.id]?.status ?? 'new', n: Math.min(have(q), need(q)), count: l ? 1 : need(q) }; }),
    questsAt: (npc) => rpg.quests().filter((q) => !q.main && q.quest.from === npc && q.status !== 'claimed'),
    acceptQuest(id) { const q = QUESTS.find((i) => i.id === id); if (!q || main(q) || S.quests[id] || !offered(q)) return no('Không nhận được việc này'); start(q); return OK; },
    claimQuest(id) {
      const q = QUESTS.find((i) => i.id === id);
      if (!q || main(q) || S.quests[id]?.status !== 'done') return no('Việc chưa xong');
      if (q.goal?.item) {
        if (have(q) < need(q)) { S.quests[id].status = 'active'; return no('Chưa đủ đồ'); }
        (q.goal.item in S.res ? S.res : S.items)[q.goal.item] -= need(q);
      }
      finish(q); rpg.save(); return OK;
    },
    // việc chính có mục tiêu nói chuyện (tỷ thí) chỉ xong khi trận đấu gọi advance
    talked(who) { progress((g, q) => !main(q) && list(g.talk).includes(who)); },
    /** Một chuyện trong map vừa xong: việc phụ có goal.event trùng tên thì xong theo. */
    happen(event) { progress((g) => g.event === event); },
    /** Ghi một lựa chọn trong thoại; chọn lại lần sau không cộng thêm. */
    choose(scene, c) {
      const key = `chon:${scene}`;
      if (S.flags[key]) return;
      S.flags[key] = c.id; if (c.flag) S.flags[c.flag] = true; addBond(c.bond);
    },
    /** Lời đồn: { text, map?, id? }. Có `id` là tin đúng về chỗ sự kiện ẩn đang nằm. */
    rumors: () => [
      ...openHidden().map((h) => ({ id: h.id, map: S.hidden[h.id].map, text: rpg.say(h.rumor, S.hidden[h.id].map) })),
      ...RUMORS.map((r) => ({ text: rpg.say(r.text ?? r) })),
    ],
    /** Xong một sự kiện ẩn: nhận thưởng đúng một lần. */
    finishHidden(id) {
      const h = openHidden().find((i) => i.id === id);
      if (!h) return false;
      S.hiddenDone.push(id); delete S.hidden[id]; reward(h.reward); emit('hidden', { id }); rpg.save();
      return true;
    },
  };
  if (!old) { moveHidden(); restock(); }
  startMain();
  return rpg;
}
