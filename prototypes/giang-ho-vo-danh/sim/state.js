// PROTOTYPE - NOT FOR PRODUCTION
import { createRng } from './rng.js';
import { clampToArena } from './geometry.js';
import { KINDS, radiusOf } from './kinds.js';

/** Trạng thái đầu trận. `lesson`: đợt 1 mở đầu bằng phần dạy phản kích (xem lesson.js). */
export function createState(cfg, seed = cfg.seed, lesson = false) {
  // `phase` đi theo thứ tự: fight → talk → fight → intro → fight → finish → win, hoặc lose bất cứ lúc nào.
  return {
    rng: createRng(seed),
    time: 0,
    phase: 'fight', // fight | talk | intro | finish | win | lose
    wave: 0, // số đợt đã ra
    scripted: true, // các đợt lính trong config tự ra; map thường thì tắt
    limit: Infinity, // dừng sau bấy nhiêu đợt
    combat: null, // rpg.combat(); null thì mọi hệ số là 1
    rules: null, // { hit, enemy } của phần nhập vai
    chain: null, // {element, left}: chiêu vừa tung, để tính tương sinh
    spar: false, // đang tỷ thí
    ally: null, // Kiều Phong kề vai
    guide: null, // người đang được hộ tống (sim/escort.js)
    waveTimer: cfg.waves.gap.value,
    hitstop: 0,
    line: 0, // câu thoại đang đọc
    teach: lesson, // đợt 1 sẽ mở đầu bằng phần dạy
    lesson: null, // đang dạy: {id, rest, misses, ready, done}
    taught: false, // đã tự tay phản kích được trong phần dạy
    guest: null, // Kiều Phong đang đứng ở đâu
    combo: 0,
    comboTimer: 0,
    nextId: 1,
    enemies: [],
    arrows: [],
    boss: null,
    blades: [], // đao lửa đang bay
    circles: [], // vòng báo đao lửa sắp bổ xuống
    phaseTimer: 0,
    stats: { time: 0, maxCombo: 0, counters: 0 }, // tính lại từ đầu khi trùm vào
    events: [], // phần hình đọc rồi xoá
    player: {
      x: 0, z: 0, px: 0, pz: 0,
      hp: cfg.player.hp.value,
      facing: 0,
      mode: 'free', // free | dash | attack | charge | palm | hurt | dead
      moving: false,
      t: 0,
      dirX: 1, dirZ: 0,
      beat: 0, // nhịp sắp tới
      beatTimer: 0,
      attack: null, // {beat, dir, counter, landed, art, held, from}; art: tuyệt kỹ của vũ khí, held: đòn giữ chuột
      charged: false, // đang vận sức và đã đủ
      palm: null, // {dir, out, hinted}
      skill: false, // đã học Giáng Long chưa
      dots: 0,
      force: 0, // Thế
      dashFrom: null,
      dodged: false, // cú lướt này đã né được đòn nào chưa
      dashCooldown: 0,
      invuln: 0,
      counter: 0, // còn bao nhiêu giây được phản kích
      dashAge: null, // đã nhớ nút bấm bao lâu; null là không có
      attackAge: null,
      skillAge: null,
      vx: 0, vz: 0, braking: false, // vận tốc chạy, m/giây
      skillSlot: 0, // ô chiêu vừa bấm
    },
  };
}

/** Khoảng ngẫu nhiên giữa hai số trong config. */
export const between = (s, a, b) => a.value + (b.value - a.value) * s.rng();

/** Một lính chưa có chỗ đứng. `level` chỉnh máu và sát thương qua phần nhập vai, `chief`: đầu lĩnh. */
function makeEnemy(s, cfg, kind, level = 1, chief = false) {
  if (!cfg[kind]?.hp || !(kind in KINDS)) throw new Error(`Không có loại lính "${kind}", chỉ có ${Object.keys(KINDS).join(', ')}`);
  const grow = s.rules?.enemy(KINDS[kind], level) ?? { hp: 1, damage: 1, element: null };
  const hp = Math.round(cfg[kind].hp.value * grow.hp * (chief ? cfg.chief.hp.value : 1));
  return {
    id: s.nextId++, kind, level, element: grow.element, power: grow.damage * (chief ? cfg.chief.damage.value : 1),
    x: 0, z: 0, px: 0, pz: 0, vx: 0, vz: 0,
    hp, maxHp: hp,
    mode: 'move', // move | windup | recover | stun | dead
    t: 0,
    dir: 0,
    turn: false, // đang giữ một suất tấn công
    turnTime: 0,
    wait: between(s, cfg.enemies.firstWaitMin, cfg.enemies.firstWaitMax),
    drift: s.rng() < 0.5 ? -1 : 1,
    knockX: 0, knockZ: 0, knockT: 0,
    stun: 0,
    trainee: false, // lính tập: không chết, đòn không trừ máu
    slam: false, // đang bay vì Giáng Long, đập tường sẽ đau thêm
    beat: 0, // đòn nhiều nhịp: đang ở nhịp nào
    idle: false, // chưa thấy người chơi
    slow: 0, frozen: 0, burn: 0, burnTick: 0, // giây còn lại
    chief,
    poise: chief ? cfg.chief.poise.value : 0, maxPoise: chief ? cfg.chief.poise.value : 0, // thế thủ, tính bằng nhát
    chain: 0, chainAt: -Infinity, // bị cắt đòn liền mấy lần, lần cuối lúc nào
    firm: false, // đang lì: đòn thường không cắt được cho tới khi ra xong một đòn
    armorAt: -Infinity, // lần cuối báo "đỡ được"
  };
}

/** Thả một lính đúng chỗ (x, z). `idle`: đứng chờ tới khi người chơi lại gần. `chief`: thả đầu lĩnh. */
export function spawnAt(s, cfg, kind, x, z, level = 1, idle = false, { chief = false } = {}) {
  const e = makeEnemy(s, cfg, kind, level, chief);
  Object.assign(e, { x, z, px: x, pz: z, idle });
  clampToArena(e, radiusOf(cfg, e), cfg);
  e.dir = Math.atan2(s.player.z - e.z, s.player.x - e.x);
  s.enemies.push(e);
  return e;
}

/** Thả n lính loại `kind` ('dao' hoặc 'cung') quanh sân, cách xa người chơi. */
export function spawn(s, cfg, kind, n = 1, oneSide = false) {
  const p = s.player;
  const side = p.x > 0 ? -1 : 1; // phía xa người chơi hơn
  for (let i = 0; i < n; i++) {
    const e = makeEnemy(s, cfg, kind);
    if (oneSide) {
      e.drift = 0; // giữ nguyên phía, không xoay vòng vây quanh
      const rows = cfg.waves.rowsPerSide.value;
      const gap = cfg.enemies.spacing.value;
      e.x = side * (cfg.arena.width.value / 2 - Math.floor(i / rows) * gap);
      e.z = p.z + ((i % rows) - (rows - 1) / 2) * gap;
      clampToArena(e, cfg[kind].radius.value, cfg);
    }
    let best = -1;
    for (let k = 0; k < 24 && !oneSide; k++) {
      const c = { x: (s.rng() - 0.5) * cfg.arena.width.value, z: (s.rng() - 0.5) * cfg.arena.depth.value };
      clampToArena(c, cfg[kind].radius.value, cfg);
      const d = Math.hypot(c.x - p.x, c.z - p.z);
      if (d > best) { best = d; e.x = c.x; e.z = c.z; }
      if (d >= cfg.waves.spawnDistance.value) break;
    }
    e.px = e.x; e.pz = e.z;
    e.dir = Math.atan2(p.z - e.z, p.x - e.x);
    s.enemies.push(e);
  }
  if (s.phase === 'win') s.phase = 'fight';
}
