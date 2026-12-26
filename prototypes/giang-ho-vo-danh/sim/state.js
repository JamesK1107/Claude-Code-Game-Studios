// PROTOTYPE - NOT FOR PRODUCTION
import { createRng } from './rng.js';
import { clampToArena } from './geometry.js';

/** Trạng thái đầu trận. */
export function createState(cfg, seed = cfg.seed) {
  // `phase` đi theo thứ tự: fight → talk → fight → intro → fight → finish → win, hoặc lose bất cứ lúc nào.
  return {
    rng: createRng(seed),
    time: 0,
    phase: 'fight', // fight | talk | intro | finish | win | lose
    wave: 0, // số đợt đã ra
    waveTimer: cfg.waves.gap.value,
    hitstop: 0,
    line: 0, // câu thoại đang đọc
    guest: null, // Kiều Phong đang đứng ở đâu
    combo: 0,
    comboTimer: 0,
    nextId: 1,
    enemies: [],
    arrows: [],
    boss: null,
    rings: [], // vòng vàng đang bay
    circles: [], // vòng sắp rơi
    phaseTimer: 0,
    stats: { time: 0, maxCombo: 0, counters: 0 }, // tính lại từ đầu khi trùm vào
    events: [], // phần hình đọc rồi xoá
    player: {
      x: 0, z: 0, px: 0, pz: 0,
      hp: cfg.player.hp.value,
      facing: 0,
      mode: 'free', // free | dash | attack | palm | hurt | dead
      moving: false,
      t: 0,
      dirX: 1, dirZ: 0,
      beat: 0, // nhịp sắp tới
      beatTimer: 0,
      attack: null, // {beat, dir, counter, landed}
      palm: null, // {dir, out, hinted}
      skill: false, // đã học Giáng Long chưa
      dots: 0,
      force: 0, // Thế
      dashFrom: null,
      dashCooldown: 0,
      invuln: 0,
      counter: 0, // còn bao nhiêu giây được phản kích
      dashAge: null, // đã nhớ nút bấm bao lâu; null là không có
      attackAge: null,
      skillAge: null,
    },
  };
}

/** Khoảng ngẫu nhiên giữa hai số trong config. */
export const between = (s, a, b) => a.value + (b.value - a.value) * s.rng();

/** Thả n lính loại `kind` ('dao' hoặc 'cung') quanh sân, cách xa người chơi. */
export function spawn(s, cfg, kind, n = 1, oneSide = false) {
  if (kind !== 'dao' && kind !== 'cung') throw new Error(`Không có loại lính "${kind}", chỉ có dao và cung`);
  const p = s.player;
  const side = p.x > 0 ? -1 : 1; // phía xa người chơi hơn
  for (let i = 0; i < n; i++) {
    const e = {
      id: s.nextId++, kind,
      x: 0, z: 0, px: 0, pz: 0,
      hp: cfg[kind].hp.value,
      mode: 'move', // move | windup | recover | stun | dead
      t: 0,
      dir: 0,
      turn: false, // đang giữ một suất tấn công
      turnTime: 0,
      wait: between(s, cfg.enemies.firstWaitMin, cfg.enemies.firstWaitMax),
      drift: s.rng() < 0.5 ? -1 : 1,
      knockX: 0, knockZ: 0, knockT: 0,
      stun: 0,
      slam: false, // đang bay vì Giáng Long, đập tường sẽ đau thêm
    };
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
