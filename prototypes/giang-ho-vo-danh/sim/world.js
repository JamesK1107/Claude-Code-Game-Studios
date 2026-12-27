// PROTOTYPE - NOT FOR PRODUCTION
// Hồi 1 chạy trên luật đánh: chuyển map, lính thường, mạch truyện bước 0 tới 6, đồ rơi, chết và về làng.
// Không đụng DOM: thoại và hiệu ứng màn hình đi qua `ui` và `stage`, nên test chạy được trọn truyện.
import { createState, spawnAt } from './state.js';
import { endTalk, step } from './index.js';
import { spawnBoss } from './boss.js';
import { addAlly } from './ally.js';
import { addGuide } from './escort.js';
import { heal } from './combat.js';
import { KINDS, maxHp } from './kinds.js';
import { clampToArena } from './geometry.js';
import { FIGHTS, MAPS } from '../data/maps.js';
import { ELEMENTS } from '../data/items.js';
import { createBarks } from './barks.js';

const NOTHING = () => {};
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/**
 * `ui`: { talk(scene), openNpc(id), askName(), toast(text), isOpen }.
 * `stage` (đều không bắt buộc): fade(dark) trả về Promise; map(id, state) khi đổi cảnh; picture(id|null); lost(boss); ended().
 */
export function createWorld({ cfg, rpg, ui, stage = {} }) {
  const S = rpg.state;
  const show = { fade: async () => {}, map: NOTHING, picture: NOTHING, lost: NOTHING, ended: NOTHING, ...stage };
  const rules = { hit: rpg.hit, enemy: rpg.enemy };
  let state = createState(cfg, S.seed);
  let id = S.map;
  let visits = 0;
  const barks = createBarks(cfg);
  let busy = false; // đang chuyển map hoặc đang ở giữa một cảnh
  let queue = []; // các đợt lính của trận theo truyện
  let onClear = null;
  let gap = 0;
  let rested = false; // đã lặng một nhịp sau người cuối cùng chưa
  let lost = false;
  let wantSwap = 0; // bấm X lúc đang ra đòn thì đổi ngay khi xong đòn (giây còn nhớ)

  /** Đọc lại hệ số nhân vật. Lên cấp (`grow`) thì đầy máu; đổi đồ, đổi điểm thì giữ tỉ lệ máu, không hồi miễn phí. */
  function refresh(grow = false) {
    const before = state.combat ? state.combat.hpMax : null;
    state.combat = rpg.combat();
    const p = state.player;
    p.skill = state.combat.skills.some(Boolean);
    if (before !== null && p.mode !== 'dead') {
      const now = state.combat.hpMax;
      p.hp = grow ? now : Math.max(1, (p.hp * now) / before);
    }
  }
  const levelFor = ([low, high]) => Math.max(low, Math.min(high, S.level + Math.round(state.rng()) - 1));

  function spawnGroup(group, level, idle) {
    for (const kind of Object.keys(KINDS)) {
      for (let i = 0; i < (group[kind] ?? 0); i++) {
        const a = state.rng() * Math.PI * 2;
        const r = 0.8 + state.rng() * 1.6;
        spawnAt(state, cfg, kind, group.x + Math.cos(a) * r, group.z + Math.sin(a) * r, levelFor(level), idle);
      }
    }
    if (group.chief) spawnAt(state, cfg, group.chief, group.x, group.z, levelFor(level), idle, { chief: true });
  }
  /** La Hán Trận: đứng thành vòng quanh người chơi rồi mới khép lại. */
  function closeRing(wave) {
    const { x, z } = state.player;
    for (let i = 0; i < wave.tang; i++) {
      const a = (i / wave.tang) * Math.PI * 2;
      spawnAt(state, cfg, 'tang', x + Math.cos(a) * cfg.world.ring.value, z + Math.sin(a) * cfg.world.ring.value, levelFor(MAPS[id].level));
    }
    state.wave++;
    state.events.push({ type: 'wave', wave: state.wave, name: 'La Hán Trận' });
  }
  /** Đợt lính của truyện: ập vào từ hai phía, cách xa người chơi. */
  function nextWave() {
    const wave = queue.shift();
    if (wave.ring) return closeRing(wave);
    const side = state.player.x > 0 ? -1 : 1;
    if (wave.chief) spawnAt(state, cfg, wave.chief, side * (cfg.arena.width.value / 2 - 1.2), 0, levelFor(MAPS[id].level), false, { chief: true });
    for (const [kind, n] of Object.entries(wave)) {
      if (kind === 'chief') continue;
      for (let i = 0; i < n; i++) {
        const z = (i - (n - 1) / 2) * 1.8;
        spawnAt(state, cfg, kind, side * (cfg.arena.width.value / 2 - 2 - (i % 2) * 1.5), z, levelFor(MAPS[id].level));
      }
    }
    state.wave++;
    state.events.push({ type: 'wave', wave: state.wave });
  }
  /** Đánh hết `waves` rồi mới đi tiếp. */
  function fight(waves) {
    queue = waves.map((w) => ({ ...w }));
    state.waves = waves.length;
    state.wave = 0;
    gap = cfg.world.waveGap.value;
    rested = false;
    return new Promise((done) => { onClear = done; });
  }

  /** Dựng map: trạng thái đánh mới, giữ máu và chấm khí của người chơi. */
  function build(at) {
    const old = state.player;
    const fresh = state.combat === null || old.mode === 'dead';
    cfg.blocks = MAPS[id].blocks ?? [];
    state = createState(cfg, (S.seed + Math.imul(++visits, 7919)) >>> 0);
    Object.assign(state, { world: true, scripted: false, rules, map: id, npcs: [], drops: [], hidden: null, waves: 0, exits: MAPS[id].exits, breaks: (MAPS[id].breaks ?? []).map((b) => ({ ...b })) });
    refresh();
    const p = state.player;
    [p.x, p.z] = at;
    clampToArena(p, cfg.player.radius.value, cfg);
    p.px = p.x; p.pz = p.z;
    p.hp = fresh ? maxHp(state, cfg) : Math.min(old.hp, maxHp(state, cfg));
    p.dots = old.dots;
    p.force = old.force;
    queue = [];
    onClear = null;
    lost = false;
  }
  const present = (n) => S.step >= n.from && S.step <= (n.until ?? Infinity) && (!n.quest || S.quests[n.quest]?.status === 'active') && (!n.flag || rpg.holds(n.flag));
  function placeNpcs() {
    state.npcs = MAPS[id].npcs.filter((n) => present(n) && !(state.guide?.id === n.id)).map((n) => ({ ...n }));
  }
  /** Lính thường của map; map đang có trận theo truyện thì để trống. */
  function populate() {
    const story = (id === 'rung-hanh' && (S.step === 2 || S.step === 3)) || (id === 'tu-hien-trang' && (S.step === 4 || S.step === 5)) || (S.step === 4 && !S.flags['chon:a-chau'] && (id === 'thieu-that' || id === 'thieu-lam'));
    if (!story) for (const g of MAPS[id].spawns) spawnGroup(g, MAPS[id].level, true);
  }

  async function enter(to, { from = null } = {}) {
    if (busy) return false;
    const r = rpg.enter(to);
    if (r.locked) { ui.toast('Chưa có việc gì ở phía ấy. Lo xong chuyện trước mắt đã.'); return false; }
    const led = to === 'vo-tich' && state.player.mode !== 'dead' ? state.guide : null; // đưa được người về tới trấn
    busy = true;
    await show.fade(true);
    id = to;
    const gate = from && MAPS[to].exits.find((e) => e.to === from);
    const inward = gate && Math.hypot(gate.x, gate.z);
    build(gate ? [gate.x - (gate.x / inward) * 2.6, gate.z - (gate.z / inward) * 2.6] : MAPS[to].start);
    placeNpcs();
    populate();
    if (r.hidden) { state.hidden = { ...r.hidden }; clampToArena(state.hidden, 0.4, cfg); } // không để bí kíp nằm trong tảng đá
    show.map(id, state);
    rpg.save();
    await show.fade(false);
    busy = false;
    if (led) broughtHome(led); else story();
    return true;
  }

  /** Ba, bốn câu nhắc lại điều người chơi đã chọn, cho màn hết hồi. */
  const memories = () => [
    rpg.holds('benh-kieu-phong') ? 'Ở Rừng Hạnh, bạn đã bước ra bênh Kiều Phong.' : 'Ở Rừng Hạnh, bạn đã im lặng. Ông vẫn uống rượu với bạn.',
    rpg.holds('chon:uong-ruou=khet-dan') ? 'Bên vò rượu, bạn nói: Hán hay Khiết Đan, anh vẫn là Kiều Phong.' : 'Bên vò rượu, bạn chưa nói hết điều mình biết.',
    ...(rpg.holds('do-chuong') ? ['Ở Thiếu Lâm, bạn đã đỡ thay A Châu một nửa chưởng.'] : rpg.holds('goi-kieu') ? ['Ở Thiếu Lâm, bạn đã gọi Kiều Phong cứu A Châu.'] : []),
    ...(rpg.holds('tha-thach-luc') ? ['Bạn đã tha cho Thạch Lục. Ông ta đang khuân rượu ở Vô Tích.'] : rpg.holds('ha-thach-luc') ? ['Thạch Lục nằm lại Rừng Hạnh. Không ai kể nốt được chuyện phong thư.'] : []),
    S.hiddenDone.includes('thu-khang-man') ? 'Trong áo bạn còn giữ lá thư của Khang Mẫn.' : 'Có một lá thư đã cháy mà bạn chưa kịp thấy.',
  ];

  /** Đám đông đứng thành nửa vòng quanh (x, z) cho cảnh lớn; không nói chuyện được. */
  const crowd = (kind, n, x, z, r, open) => Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (1 - open / 2 + ((1 + open) * i) / (n - 1));
    const far = r + (i % 2) * 1.5;
    return { id: kind, crowd: true, x: x + Math.cos(a) * far * 1.25, z: Math.max(-9.6, z + Math.sin(a) * far) };
  });

  /** Cảnh hoặc trận theo truyện của bước này ở map này, nếu có. */
  async function story() {
    const here = state;
    const alive = () => state === here; // đã chuyển map hay chết thì thôi
    if (S.step === 0 && id === 'vo-tich') return opening(alive);
    if (S.step === 2 && id === 'rung-hanh') {
      state.npcs = [{ id: 'kieu-phong', x: 1.5, z: -3 }, { id: 'toan-quan-thanh', x: -3, z: -4 }, { id: 'khang-man', x: -4.4, z: -3.4 }, ...crowd('de-tu-cai-bang', 14, 0, -3, 7.2, 0.15)];
      await ui.talk('rung-hanh');
      if (!alive()) return;
      state.npcs = [];
      if (rpg.holds('benh-kieu-phong')) addAlly(state, 1.5, -3); // bênh ông thì ông ở lại đánh cùng
      await fight(FIGHTS[id]);
      if (!alive()) return;
      state.npcs = [state.ally ? { id: 'kieu-phong', x: state.ally.x, z: state.ally.z } : { id: 'kieu-phong', x: 0, z: -3 }];
      state.ally = null;
      await ui.talk('sau-rung-hanh');
      if (!alive()) return;
      rpg.advance(3);
      placeNpcs();
      ui.toast('Kiều Phong đang đợi. Lại gần rồi bấm E.');
    }
    if (S.step === 4 && !S.flags['chon:a-chau'] && id === 'thieu-that' && !S.flags['xong:thieu-that']) return oldHome(alive);
    if (S.step === 4 && !S.flags['chon:a-chau'] && id === 'thieu-lam') return temple(alive);
    if (S.step === 4 && id === 'tu-hien-trang') {
      if (!S.flags['chon:a-chau']) await ui.talk('a-chau');
      state.npcs = [{ id: 'tiet-mo-hoa', x: 2, z: -5 }, { id: 'a-chau', x: -10.5, z: -8.5 }, ...crowd('hao-khach', 12, 0, -3, 7.6, 0.2)];
      addAlly(state, state.player.x + 1.4, state.player.z - 1);
      await scene('doan-giao', 'tu-hien-trang');
      if (!alive()) return;
      state.npcs = state.npcs.filter((n) => !n.crowd);
      await fight(FIGHTS[id]);
      if (!alive()) return;
      await ui.talk('sau-tu-hien-trang');
      if (!alive()) return;
      rpg.advance(5);
      state.ally = null;
    }
    if (S.step === 5 && id === 'tu-hien-trang') {
      // Nghỉ trước trùm: rèn, mua thuốc, cộng điểm xong thì nói chuyện với Kiều Phong để vào trận.
      state.npcs = [{ id: 'kieu-phong', x: 0, z: -6 }, { id: 'tho-ren', x: -6.5, z: -7.4 }, { id: 'thay-thuoc', x: 6.5, z: -7.4 }];
      ui.toast('Nghỉ đã. Xong thì tìm Kiều Phong.');
    }
  }

  /** Một cảnh có tranh, giữ yên trận trong lúc tranh hiện. */
  async function scene(image, name) { busy = true; await picture(image, name); busy = false; }

  /** Chân núi Thiếu Thất: Kiều Phong về nhà thì cha mẹ nuôi vừa mất, võ tăng tới hỏi tội. */
  async function oldHome(alive) {
    state.npcs = [{ id: 'kieu-phong', x: -2.4, z: -4.6 }, ...crowd('vo-tang', 9, 1.5, 2.5, 5.6, 0.1)];
    await ui.talk('thieu-that');
    if (!alive()) return;
    state.npcs = [];
    addAlly(state, -2.4, -4.6);
    await fight(FIGHTS[id]);
    if (!alive()) return;
    await ui.talk('sau-thieu-that');
    if (!alive()) return;
    S.flags['xong:thieu-that'] = true;
    state.npcs = [{ id: 'kieu-phong', x: state.ally.x, z: state.ally.z }];
    state.ally = null;
    rpg.touch();
    ui.toast('Lên Thiếu Lâm Tự: lối đá phía bắc.');
  }
  /** Thiếu Lâm: Huyền Khổ viên tịch, La Hán Trận, rồi A Châu trộm kinh. Phá trận xong thì chết cũng không phải phá lại. */
  async function temple(alive) {
    if (!S.flags['xong:la-han']) {
      state.npcs = [{ id: 'kieu-phong', x: 1.6, z: -7.2 }, { id: 'huyen-kho', x: 0.2, z: -8 }];
      await scene('thieu-lam', 'thieu-lam');
      if (!alive()) return;
      state.npcs = [{ id: 'kieu-phong', x: 1.8, z: -2 }, ...crowd('vo-tang', 14, 0, -2, 7.4, 0.25)];
      await ui.talk('thieu-lam-vay');
      if (!alive()) return;
      state.npcs = [];
      addAlly(state, 1.8, -2);
      await fight(FIGHTS[id]);
      if (!alive()) return;
      S.flags['xong:la-han'] = true;
      rpg.save();
    } else if (!state.ally) addAlly(state, state.player.x + 1.4, state.player.z - 1);
    state.npcs = [{ id: 'a-chau', x: 6.4, z: -6.6 }];
    await ui.talk('a-chau-lo');
    if (!alive()) return;
    if (rpg.holds('do-chuong')) {
      const p = state.player;
      const cost = Math.min(p.hp - 1, Math.round(maxHp(state, cfg) * cfg.world.shield.value));
      p.hp -= cost;
      state.events.push({ type: 'playerHit', x: p.x, z: p.z, damage: cost, dir: 0 });
    }
    await fight(FIGHTS['trom-kinh']);
    if (!alive()) return;
    state.npcs = [{ id: 'kieu-phong', x: state.ally.x, z: state.ally.z }, { id: 'a-chau', x: state.ally.x + 1.2, z: state.ally.z - 0.3 }];
    state.ally = null;
    await ui.talk('a-chau');
    if (!alive()) return;
    rpg.touch();
    ui.toast('Tụ Hiền Trang ở phía đông Đường núi.');
  }

  /** Việc phụ "Người hái thuốc": gặp Tiểu Thảo, chọn có quay lại lấy giỏ thuốc không, rồi cô ấy đi theo. */
  async function meetHerbalist() {
    const here = state;
    await ui.talk(S.flags['chon:hai-thuoc-gap'] ? 'hai-thuoc-lai' : 'hai-thuoc-gap');
    if (state !== here) return;
    const { x, z } = state.npcs.find((n) => n.id === 'tieu-thao');
    state.npcs = state.npcs.filter((n) => n.id !== 'tieu-thao');
    addGuide(state, cfg, 'tieu-thao', x, z);
    if (rpg.holds('chon:hai-thuoc-gap=lay-gio')) state.basket = { x: MAPS[id].basket[0], z: MAPS[id].basket[1] };
    ui.toast(state.basket ? 'Giỏ thuốc ở trại cướp phía tây. Lấy xong thì về Trấn Vô Tích.' : 'Đưa Tiểu Thảo về Trấn Vô Tích, phía tây.');
  }
  function takeBasket() {
    state.basket = null;
    state.guide.basket = true;
    state.guide.herbs += cfg.escort.basket.value;
    state.events.push({ type: 'pick', x: state.player.x, z: state.player.z, id: 'thao-duoc' });
    spawnGroup(FIGHTS.basket, MAPS[id].level, false);
    state.events.push({ type: 'bark', who: state.guide, text: 'Chúng quay về kìa! Có cung!' });
    ui.toast('Đừng để tên bắn trúng Tiểu Thảo.');
  }
  /** Tính thưởng trước rồi mới thoại, lỡ tắt game giữa chừng cũng không mất. */
  async function broughtHome(guide) {
    S.flags[guide.basket ? 'gio-thuoc' : 'mat-gio'] = true;
    S.flags['xong:hai-thuoc'] = true;
    if (guide.herbs) rpg.give('thao-duoc', guide.herbs);
    rpg.happen('hai-thuoc');
    rpg.claimQuest('hai-thuoc');
    const p = state.player;
    const home = state.npcs;
    state.npcs = [{ id: 'tieu-thao', x: p.x - 1.6, z: p.z - 1 }, { id: 'thay-thuoc', x: p.x - 3.6, z: p.z - 1.4 }, ...home.filter((n) => n.id !== 'thay-thuoc')];
    const here = state;
    await ui.talk('hai-thuoc-ve');
    if (state === here) placeNpcs();
  }

  /** Việc phụ "Gậy trúc và lẽ phải": đấu với Thạch Lục, thắng rồi mới chọn tha hay hạ. */
  async function challenge(npc) {
    const here = state;
    const again = S.flags['gap:thach-luc'];
    S.flags['gap:thach-luc'] = true;
    await ui.talk(again ? 'thach-luc-lai' : 'thach-luc-gap');
    if (state !== here) return;
    state.npcs = state.npcs.filter((n) => n.id !== 'thach-luc');
    state.duel = spawnAt(state, cfg, 'gay', npc.x, npc.z, levelFor(MAPS[id].level), false, { chief: true });
    state.duel.look = 'thach-luc';
  }
  /** Thạch Lục hết máu thì khuỵu xuống chứ không chết; lại gần nói chuyện để quyết định. */
  function yielded() {
    const { x, z } = state.duel;
    state.enemies = state.enemies.filter((e) => e !== state.duel);
    state.duel = null;
    state.npcs.push({ id: 'thach-luc', pose: 'quy', x, z });
    ui.toast('Thạch Lục đã thua. Lại gần rồi bấm E.');
  }
  async function judge() {
    const here = state;
    await ui.talk('thach-luc-thua');
    if (state !== here) return;
    state.npcs = state.npcs.filter((n) => n.id !== 'thach-luc');
    if (rpg.holds('ha-thach-luc')) rpg.give('bac', cfg.escort.spoil.value);
    else { const tip = rpg.rumors().find((r) => r.id === 'thu-khang-man'); if (tip) ui.toast(tip.text); }
    rpg.happen('thach-luc');
    rpg.save();
  }

  async function opening(alive) {
    if (!S.flags['xem:mo-dau']) {
      busy = true;
      await ui.askName();
      show.picture('mo-dau');
      await ui.talk('mo-dau');
      show.picture(null);
      S.flags['xem:mo-dau'] = true;
      busy = false;
    }
    if (!alive()) return;
    state.teach = !S.flags['biet:phan-kich'];
    state.limit = cfg.world.openingWaves.value;
    state.waves = state.limit;
    state.scripted = true;
  }

  async function meetBoss() {
    const here = state;
    state.npcs = [{ id: 'kieu-phong', x: -12, z: -8.4 }, { id: 'doan-du', x: -10.4, z: -8.6 }, { id: 'cuu-ma-tri', x: state.player.x + 3.6, z: state.player.z - 0.4 }];
    await ui.talk('cuu-ma-tri');
    if (state === here) startBoss();
  }
  /** Sau hồi 1: Đoàn Dự ở Vô Tích gọi đi đánh lại Cưu Ma Trí, trùm mạnh theo cấp người chơi. */
  async function rematch() {
    const here = state;
    if ((await ui.talk('tai-dau')) !== 'danh' || state !== here) return;
    state.npcs = [];
    state.rematch = true;
    startBoss();
  }
  function startBoss() {
    const level = state.rematch ? Math.max(FIGHTS.bossLevel, S.level) : FIGHTS.bossLevel;
    state.enemies = [];
    state.arrows = [];
    state.npcs = state.npcs.filter((n) => n.id !== 'cuu-ma-tri');
    state.scripted = false;
    refresh();
    const p = state.player;
    Object.assign(p, { mode: 'free', attack: null, palm: null, hp: maxHp(state, cfg), dots: Math.max(p.dots, cfg.boss.retryDots.value) });
    spawnBoss(state, cfg, 'boss', rpg.enemy('cuu-ma-tri', level), level);
    state.phase = 'intro';
    state.phaseTimer = cfg.boss.introTime.value;
    state.events.push({ type: 'intro' });
  }

  async function spar() {
    const here = state;
    await ui.talk('ty-thi');
    if (state !== here) return;
    state.npcs = [];
    const p = state.player;
    p.hp = maxHp(state, cfg);
    p.dots = Math.max(p.dots, cfg.boss.retryDots.value);
    state.spar = true;
    spawnBoss(state, cfg, 'kieu', rpg.enemy('kieu-phong', FIGHTS.sparLevel), FIGHTS.sparLevel);
  }
  /** Một cảnh có tranh riêng; chưa có tranh thì diễn ngay trên sân. */
  async function picture(id, scene) {
    await show.fade(true);
    show.picture(id);
    await show.fade(false);
    await ui.talk(scene);
    await show.fade(true);
    show.picture(null);
    await show.fade(false);
  }
  /** Truyền Cầm Long Công; ông không có mặt thì để dành tới lần gặp sau. */
  function deepTalk() {
    if (state.ally || state.npcs?.some((n) => n.id === 'kieu-phong')) { delete S.flags['no:ket-giao-sau']; return ui.talk('ket-giao-sau'); }
    S.flags['no:ket-giao-sau'] = true;
    return null;
  }
  async function endSpar(won) {
    busy = true;
    await ui.talk(won ? 'ty-thi-thang' : 'ty-thi-thua');
    state.spar = false;
    state.boss = null;
    state.enemies = [];
    state.phase = 'fight';
    state.player.hp = maxHp(state, cfg);
    if (won) {
      state.npcs = [{ id: 'kieu-phong', x: state.player.x + 1.5, z: state.player.z - 0.3 }];
      await picture('uong-ruou', 'uong-ruou');
      rpg.advance(4); // đủ thân thì ông truyền Cầm Long Công ngay lúc này
      placeNpcs();
      await ui.talk('ve-nha');
    }
    placeNpcs();
    busy = false;
  }

  const handle = {
    async talk() { // Kiều Phong bước ra truyền chưởng
      await ui.talk('truyen-chuong');
      rpg.learn('khang-long');
      refresh();
      endTalk(state, cfg);
    },
    async cleared() {
      busy = true;
      state.npcs = [{ id: 'kieu-phong', x: state.player.x + 2, z: state.player.z - 0.4 }];
      await ui.talk('sau-mo-dau');
      state.npcs.push(...MAPS[id].npcs.filter((n) => n.from === 1 && !n.flag && !n.quest).map((n) => ({ ...n })));
      await ui.talk('chu-quan-nho');
      rpg.advance(1);
      placeNpcs();
      busy = false;
    },
    lessonOver(e) { if (e.learned) S.flags['biet:phan-kich'] = true; },
    guideDown(e) { ui.toast(e.herbs ? `Tiểu Thảo ngã, rơi mất một bó thuốc. Còn ${e.herbs} bó.` : 'Tiểu Thảo ngã, thuốc rơi hết rồi.'); },
    smash(e) { if (state.rng() < cfg.smash.coin.value) state.drops.push({ type: 'bac', id: 'bac', n: cfg.smash.coins.value, x: e.x, z: e.z, t: 0 }); },
    kill(e) { for (const d of rpg.kill({ kind: e.kind, level: e.level, x: e.x, z: e.z })) { d.t = 0; clampToArena(d, 0.4, cfg); state.drops.push(d); } },
    skillHit(e) { rpg.skillHit(e.id, e.n); },
    hit(e) { // lần đầu bị khắc hệ thì giải thích một câu
      if (S.flags['biet:khac-he'] || e.palm || e.ally || ELEMENTS[state.enemies.find((o) => o.id === e.id)?.element]?.counters !== state.combat.weapon.element) return;
      S.flags['biet:khac-he'] = true;
      ui.toast('Vũ khí bị khắc hệ nên đánh yếu đi. Bấm X đổi vũ khí, hoặc nhờ thợ rèn đổi hệ.');
    },
    sparWin() { endSpar(true); },
    sparLose() { endSpar(false); },
    async win() {
      busy = true;
      collect(true);
      state.boss = null;
      state.enemies = [];
      state.phase = 'fight';
      if (state.rematch) {
        await ui.talk('tai-dau-thang');
        state.rematch = false;
        placeNpcs();
        busy = false;
        return;
      }
      const { x, z } = state.player;
      state.npcs = [{ id: 'kieu-phong', x: x - 1.6, z: z - 0.8 }, { id: 'doan-du', x: x + 1.6, z: z - 0.8 }];
      await ui.talk('cuu-ma-tri-bai');
      await picture('ket-hoi-1', 'ket-hoi-1');
      rpg.advance(6);
      state.npcs = [];
      busy = false;
      show.ended(state.stats, memories());
    },
    lose() { lost = true; show.lost(!!state.boss); },
  };

  /** Đồ rơi trong tầm `pickup` tự bay về người, chạm người là nhặt. `all`: nhặt hết ngay. */
  function collect(all = false) {
    const c = cfg.world;
    const p = state.player;
    state.drops = state.drops.filter((d) => {
      if (!all) {
        if (d.t < c.pickupWait.value || p.mode === 'dead') return true;
        const away = dist(d, p);
        if (!d.pull && away > c.pickup.value) return true;
        d.pull = (d.pull ?? 0) + c.pickupPull.value / 60; // đã bay thì bay tới cùng, càng lúc càng nhanh
        const go = d.pull / 60;
        if (away > c.pickupTouch.value + go) { d.x += ((p.x - d.x) / away) * go; d.z += ((p.z - d.z) / away) * go; return true; }
      }
      rpg.pick(d);
      state.events.push({ type: 'pick', x: d.x, z: d.z, id: d.id });
      return false;
    });
  }

  rpg.on((type) => {
    if (type === 'level' || type === 'learn' || type === 'equip') refresh(type === 'level');
    if (type === 'level') state.events.push({ type: 'level', level: S.level, x: state.player.x, z: state.player.z }, { type: 'heal', x: state.player.x, z: state.player.z, amount: 0 });
    if (type === 'learn') state.events.push({ type: 'learned', x: state.player.x, z: state.player.z });
    if (type === 'rest') { refresh(); state.player.hp = maxHp(state, cfg); state.events.push({ type: 'heal', x: state.player.x, z: state.player.z, amount: 0 }); }
    if (type === 'bond-deep') deepTalk();
    if (type === 'quest' && S.step === 1 && rpg.quests().some((q) => q.main && q.quest.step === 1 && q.status === 'done')) {
      Promise.resolve().then(() => { if (rpg.advance(2)) ui.toast('Đường núi đã yên. Rừng Hạnh ở phía bắc.'); });
    }
  });

  const world = {
    get state() { return state; },
    get map() { return id; },
    get busy() { return busy; },
    get lost() { return lost; },
    /** Đang có địch thấy người chơi: đổi nhạc, khóa cổng. */
    get fighting() { return state.scripted || queue.length > 0 || state.enemies.some((e) => e.mode !== 'dead' && !e.idle); },
    start: () => enter(S.map in MAPS ? S.map : 'vo-tich'),
    refresh,
    enter,
    /** Một bước luật chơi. Đang thoại, đang mở bảng hay đang chuyển map thì đứng yên. */
    tick(input) {
      if (busy || ui.isOpen) return false;
      const from = state.events.length;
      const now = state;
      step(state, cfg, input);
      for (const e of state.events.slice(from)) handle[e.type]?.(e);
      if (state !== now) return true;
      if (state.duel?.mode === 'dead') yielded();
      const line = barks.step(state, state.events.slice(from), 1 / 60);
      if (line) state.events.push({ type: 'bark', ...line });
      if (wantSwap > 0) { wantSwap -= 1 / 60; if (state.player.mode === 'free') world.swap(); }
      for (const d of state.drops) d.t += 1 / 60;
      if (state.phase === 'fight') collect();
      if (onClear && state.phase === 'fight' && state.enemies.every((e) => e.mode === 'dead')) {
        if ((gap -= 1 / 60) <= 0) {
          gap = cfg.world.waveGap.value;
          if (queue.length) nextWave(); else if (!rested) { rested = true; gap = cfg.world.calm.value; } else { const done = onClear; onClear = null; done(); }
        }
      }
      return true;
    },
    /** Thứ gần nhất bấm E được: { type: 'npc' | 'hidden' | 'exit', id }. */
    near() {
      if (busy || state.phase !== 'fight' || state.boss) return null;
      const list = [
        ...state.npcs.filter((n) => !n.crowd).map((n) => ({ type: 'npc', id: n.id, x: n.x, z: n.z, kneel: n.pose === 'quy' })),
        ...(state.basket ? [{ type: 'basket', id: 'gio-thuoc', ...state.basket }] : []),
        ...(state.hidden ? [{ type: 'hidden', id: state.hidden.id, x: state.hidden.x, z: state.hidden.z }] : []),
        ...(state.scripted || onClear || S.step === 0 ? [] : state.exits.map((e) => ({ type: 'exit', id: e.to, x: e.x, z: e.z }))),
      ];
      let best = null;
      for (const o of list) if (dist(o, state.player) <= cfg.world.reach.value && (!best || dist(o, state.player) < dist(best, state.player))) best = o;
      return best;
    },
    /** Phím E. */
    interact() {
      const o = world.near();
      if (!o || ui.isOpen) return null;
      if (o.type === 'basket') return takeBasket();
      if (o.type === 'exit' && state.guide && o.id !== 'vo-tich') return ui.toast('Tiểu Thảo kéo tay bạn lại: Trấn Vô Tích ở phía tây kia mà!');
      if (o.type === 'exit') return enter(o.id, { from: id });
      if (o.type === 'hidden') {
        const scene = rpg.story.HIDDEN.find((h) => h.id === o.id).scene;
        state.hidden = null;
        return ui.talk(scene);
      }
      if (o.id === 'doan-du' && S.step >= 6) return rematch();
      if (o.id === 'kieu-phong' && S.flags['no:ket-giao-sau']) return deepTalk();
      if (o.id === 'kieu-phong' && S.step === 3) return spar();
      if (o.id === 'kieu-phong' && S.step === 5) return meetBoss();
      if ((o.id === 'kieu-phong' || o.id === 'a-chau') && S.step === 4) {
        if (S.flags['chon:a-chau']) return ui.toast('Tụ Hiền Trang ở phía đông Đường núi.');
        return ui.talk('a-chau');
      }
      if (o.id === 'tieu-thao') return id === 'vo-tich' ? ui.talk('gap-tieu-thao') : meetHerbalist();
      if (o.id === 'thach-luc') return id === 'vo-tich' ? ui.talk('gap-thach-luc') : o.kneel ? judge() : challenge(o);
      if (o.id === 'ke-chuyen' && S.quests['thach-luc']?.status === 'done') return ui.talk('thach-luc-ke').then(() => rpg.claimQuest('thach-luc'));
      return ui.openNpc(o.id);
    },
    /** Phím 1. */
    potion() {
      const p = state.player;
      if (p.mode === 'dead' || p.hp >= maxHp(state, cfg)) return false;
      const share = rpg.potion();
      if (!share) { state.events.push({ type: 'empty' }); return false; }
      heal(state, cfg, share * maxHp(state, cfg));
      return true;
    },
    /** Phím X: đổi giữa Đao và Quyền, lấy món đã để sẵn cho loại đó. */
    swap() {
      wantSwap = 0;
      if (state.player.mode !== 'free') { wantSwap = cfg.world.swapMemory.value; return false; }
      const type = state.combat.weapon.type === 'dao' ? 'quyen' : 'dao';
      const best = rpg.ready(type);
      if (!best) { ui.toast('Chưa có vũ khí loại kia'); return false; }
      rpg.equip(best.uid);
      state.player.beat = 0;
      state.events.push({ type: 'swap', weapon: type });
      return true;
    },
    /** Sau khi thua: đánh lại trùm ngay, hoặc về làng (mất một phần bạc). */
    async retry(boss) {
      if (!lost || busy) return;
      if (boss && (S.step === 5 || state.rematch)) {
        const again = state.rematch;
        // Không trả lại bình thuốc thì lần sau luôn khó hơn lần trước, dễ kẹt hẳn ở trùm.
        rpg.refill();
        build([-cfg.boss.enterDistance.value / 2, 0]);
        state.rematch = again;
        show.map(id, state);
        startBoss();
        state.phase = 'fight';
        return;
      }
      const home = rpg.die();
      S.map = home;
      await enter(home);
    },
  };
  return world;
}
