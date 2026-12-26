// PROTOTYPE - NOT FOR PRODUCTION
// Mọi con số chỉnh được của trận thử. Sửa `value` rồi tải lại trang, hoặc chỉnh ngay khi đang chơi
// trong console, ví dụ: game.cfg.player.speed.value = 8
// n(giá trị, nhỏ nhất, lớn nhất, bước chỉnh, đơn vị)
const n = (value, min, max, step, unit) => ({ value, min, max, step, unit });

globalThis.CONFIG = {
  seed: 20261226,

  arena: {
    width: n(30, 16, 60, 1, 'm'),
    depth: n(22, 12, 50, 1, 'm'),
  },

  player: {
    hp: n(100, 10, 500, 5, 'máu'),
    speed: n(6.5, 2, 14, 0.1, 'm/giây'),
    radius: n(0.4, 0.2, 1, 0.05, 'm'),
    buffer: n(0.15, 0, 0.5, 0.01, 'giây'), // bấm sớm bấy lâu vẫn được nhớ
    hurtPush: n(0.4, 0, 3, 0.1, 'm'), // trúng đòn bị đẩy lùi
    hurtStun: n(0.12, 0, 1, 0.01, 'giây'), // trúng đòn bị khựng; vẫn lướt thoát được
  },

  dash: {
    distance: n(4.5, 1, 10, 0.1, 'm'),
    time: n(0.18, 0.05, 0.6, 0.01, 'giây'),
    invuln: n(0.22, 0, 1, 0.01, 'giây'), // tính từ khung đầu của cú lướt
    cooldown: n(0.6, 0, 3, 0.05, 'giây'), // tính từ lúc bắt đầu lướt
  },

  attack: {
    range: n(2, 0.5, 6, 0.1, 'm'),
    arc: n(110, 20, 360, 5, 'độ'),
    lunge: n(0.6, 0, 3, 0.1, 'm'), // mỗi nhịp nhích tới
    lungeTime: n(0.08, 0.02, 0.4, 0.01, 'giây'),
    moveFactor: n(0, 0, 1, 0.05, 'lần tốc độ chạy'), // vừa chém vừa chạy được bao nhiêu
    comboKeep: n(0.4, 0, 2, 0.05, 'giây'), // nghỉ quá lâu thì quay về nhịp một
    beats: [
      { damage: n(10, 1, 100, 1, 'máu'), duration: n(0.28, 0.1, 1, 0.01, 'giây'), contact: n(0.08, 0.02, 0.5, 0.01, 'giây'), knockback: n(0.5, 0, 5, 0.1, 'm'), hitstop: n(0.05, 0, 0.4, 0.01, 'giây') },
      { damage: n(10, 1, 100, 1, 'máu'), duration: n(0.28, 0.1, 1, 0.01, 'giây'), contact: n(0.08, 0.02, 0.5, 0.01, 'giây'), knockback: n(0.5, 0, 5, 0.1, 'm'), hitstop: n(0.05, 0, 0.4, 0.01, 'giây') },
      { damage: n(18, 1, 100, 1, 'máu'), duration: n(0.42, 0.1, 1, 0.01, 'giây'), contact: n(0.08, 0.02, 0.5, 0.01, 'giây'), knockback: n(1.2, 0, 5, 0.1, 'm'), hitstop: n(0.09, 0, 0.4, 0.01, 'giây') },
    ],
  },

  counter: {
    window: n(2, 0.2, 6, 0.1, 'giây'),
    multiplier: n(2.5, 1, 10, 0.1, 'lần'), // nhân với sát thương của nhịp đang tới lượt
    radius: n(2.5, 0.5, 8, 0.1, 'm'),
    knockback: n(2, 0, 8, 0.1, 'm'),
    hitstop: n(0.11, 0, 0.4, 0.01, 'giây'),
  },

  energy: { // Thế và chấm khí
    perDot: n(100, 10, 500, 5, 'Thế'), // bấy nhiêu Thế đổi thành một chấm khí
    maxDots: n(3, 1, 6, 1, 'chấm'),
    perHit: n(6, 0, 100, 1, 'Thế'), // mỗi địch trúng đòn thường
    perSwing: n(18, 0, 300, 1, 'Thế'), // trần của mỗi nhát
    counter: n(40, 0, 300, 5, 'Thế'), // phản kích trúng ít nhất một địch
    gift: n(1, 0, 6, 1, 'chấm'), // Kiều Phong tặng khi truyền chưởng
  },

  palm: { // Giáng Long
    cost: n(1, 0, 6, 1, 'chấm'),
    windup: n(0.25, 0.05, 2, 0.01, 'giây'),
    recover: n(0.35, 0, 2, 0.01, 'giây'), // thu chưởng, chưa làm gì khác được
    length: n(12, 2, 30, 0.5, 'm'),
    width: n(3, 0.5, 12, 0.1, 'm'),
    damage: n(60, 1, 500, 5, 'máu'),
    knockback: n(6, 0, 20, 0.5, 'm'),
    knockTime: n(0.3, 0.05, 2, 0.01, 'giây'),
    wallDamage: n(20, 0, 200, 5, 'máu'),
    hitstop: n(0.16, 0, 0.6, 0.01, 'giây'),
    hintLead: n(0.1, 0, 0.5, 0.01, 'giây'), // hiệu ứng nổ chạy trước lúc chưởng ra
  },

  story: {
    kieuPhongAfterWave: n(1, 1, 10, 1, 'đợt'),
  },

  combo: {
    keep: n(2.5, 0.5, 10, 0.1, 'giây'), // không trúng ai trong bấy lâu thì mất combo
  },

  enemies: {
    maxAttackers: n(3, 1, 12, 1, 'lính'),
    ringRadius: n(4.6, 2, 10, 0.1, 'm'), // vòng vây của lính chưa tới lượt
    ringDrift: n(0.35, 0, 2, 0.05, 'rad/giây'),
    spacing: n(0.95, 0.4, 3, 0.05, 'm'), // khoảng cách tối thiểu giữa hai lính
    hitStun: n(0.32, 0, 2, 0.01, 'giây'),
    knockTime: n(0.14, 0.03, 1, 0.01, 'giây'),
    deathTime: n(0.55, 0.1, 3, 0.05, 'giây'),
    turnTimeout: n(2.5, 0.5, 10, 0.1, 'giây'), // tới lượt mà đuổi không kịp thì nhường người khác
    firstWaitMin: n(0.5, 0, 5, 0.1, 'giây'),
    firstWaitMax: n(1.6, 0, 8, 0.1, 'giây'),
  },

  dao: {
    hp: n(30, 1, 300, 1, 'máu'),
    speed: n(4.4, 1, 12, 0.1, 'm/giây'),
    ringSpeed: n(2.8, 0.5, 12, 0.1, 'm/giây'),
    radius: n(0.4, 0.2, 1, 0.05, 'm'),
    startRange: n(1.5, 0.5, 5, 0.1, 'm'), // tới gần chừng này thì giơ đao
    reach: n(1.8, 0.5, 6, 0.1, 'm'),
    arc: n(100, 20, 360, 5, 'độ'),
    windup: n(0.5, 0.1, 2, 0.05, 'giây'),
    damage: n(10, 0, 100, 1, 'máu'),
    recover: n(0.55, 0, 3, 0.05, 'giây'),
    waitMin: n(0.6, 0, 5, 0.1, 'giây'),
    waitMax: n(1.5, 0, 8, 0.1, 'giây'),
  },

  cung: {
    hp: n(20, 1, 300, 1, 'máu'),
    speed: n(3.2, 1, 12, 0.1, 'm/giây'),
    radius: n(0.4, 0.2, 1, 0.05, 'm'),
    keepRange: n(8, 3, 16, 0.5, 'm'),
    keepSlack: n(1, 0.2, 5, 0.1, 'm'),
    shootRange: n(13, 3, 30, 0.5, 'm'), // xa hơn thì chưa được bắn
    windup: n(0.8, 0.1, 3, 0.05, 'giây'),
    aimLock: n(0.25, 0, 2, 0.05, 'giây'), // trước khi bắn bấy lâu thì thôi xoay theo người chơi
    damage: n(8, 0, 100, 1, 'máu'),
    recover: n(0.5, 0, 3, 0.05, 'giây'),
    waitMin: n(1, 0, 8, 0.1, 'giây'),
    waitMax: n(2.2, 0, 10, 0.1, 'giây'),
    arrowSpeed: n(14, 3, 40, 0.5, 'm/giây'),
    arrowRadius: n(0.15, 0.05, 1, 0.05, 'm'),
    arrowRange: n(18, 4, 40, 1, 'm'),
  },

  waves: {
    list: [
      { dao: n(5, 0, 40, 1, 'lính'), cung: n(0, 0, 20, 1, 'lính') },
      { dao: n(16, 0, 40, 1, 'lính'), cung: n(0, 0, 20, 1, 'lính'), oneSide: n(1, 0, 1, 1, '1 là ập vào từ một phía') },
      { dao: n(9, 0, 40, 1, 'lính'), cung: n(3, 0, 20, 1, 'lính') },
    ],
    gap: n(1.2, 0, 10, 0.1, 'giây'), // nghỉ trước mỗi đợt
    rowsPerSide: n(4, 1, 12, 1, 'hàng'), // đội hình khi ập vào từ một phía
    spawnDistance: n(7, 2, 14, 0.5, 'm'), // lính ra cách người chơi ít nhất
  },

  camera: {
    fov: n(40, 20, 80, 1, 'độ'),
    x: n(0, -20, 20, 0.5, 'm'),
    y: n(15, 4, 40, 0.5, 'm'),
    z: n(11, 2, 40, 0.5, 'm'),
    follow: n(9, 1, 40, 0.5, '1/giây'), // càng lớn bám càng sát
    aimHeight: n(1, 0, 2, 0.1, 'm'),
  },

  shake: {
    strong: n(1, 0, 3, 0.1, 'lần'),
    medium: n(0.45, 0, 3, 0.05, 'lần'),
    hit: n(0.07, 0, 1, 0.01, 'm'),
    heavy: n(0.15, 0, 1, 0.01, 'm'),
    counter: n(0.24, 0, 1, 0.01, 'm'),
    hurt: n(0.18, 0, 1, 0.01, 'm'),
    palm: n(0.55, 0, 2, 0.01, 'm'),
    slam: n(0.2, 0, 1, 0.01, 'm'),
    decay: n(9, 1, 40, 0.5, '1/giây'),
    frequency: n(26, 5, 80, 1, 'Hz'),
  },

  view: {
    tilt: n(36, 0, 54, 1, 'độ'), // hình người ngả về phía máy quay
    flash: n(0.13, 0.02, 1, 0.01, 'giây'),
    slashTime: n(0.2, 0.05, 1, 0.01, 'giây'),
    ringTime: n(0.34, 0.05, 1, 0.01, 'giây'),
    ghostTime: n(0.24, 0, 1, 0.01, 'giây'),
    ghostEvery: n(0.03, 0.01, 0.2, 0.01, 'giây'),
    numberTime: n(0.7, 0.1, 3, 0.05, 'giây'),
    numberRise: n(1.4, 0, 5, 0.1, 'm'),
    bannerTime: n(1.1, 0.2, 5, 0.1, 'giây'),
    hitScale: n(0.22, 0.05, 2, 0.05, 'lần'),
    counterHitScale: n(0.35, 0.05, 2, 0.05, 'lần'),
    hitHeight: n(1.5, 0.5, 3, 0.1, 'm'),
    palmHitScale: n(0.25, 0.05, 2, 0.05, 'lần'),
    dragonTime: n(0.55, 0.1, 3, 0.05, 'giây'),
    dragonSize: n(1.5, 0.3, 5, 0.1, 'm'),
    dimTime: n(0.2, 0, 2, 0.05, 'giây'), // nền tối đi cho rồng nổi bật
    dimLevel: n(0.35, 0, 1, 0.05, 'lần độ sáng'),
    skillNameTime: n(0.8, 0.1, 0.8, 0.05, 'giây'),
    maxHitEffects: n(6, 0, 30, 1, 'hiệu ứng'),
    rain: n(700, 0, 4000, 50, 'giọt'), // đổi số này phải tải lại trang
    pixelRatio: n(1.5, 0.5, 3, 0.25, 'lần'), // đổi số này phải tải lại trang
  },

  audio: {
    volume: n(0.5, 0, 1, 0.05, 'lần'), // 0 là tắt tiếng
  },
};

export default globalThis.CONFIG;
