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

  motion: { // đà chạy, chung cho mọi nhân vật
    accel: n(0.09, 0.01, 1, 0.01, 'giây'), // từ đứng yên tới hết tốc độ
    stop: n(0.12, 0.01, 1, 0.01, 'giây'), // buông phím tới lúc đứng hẳn
    brake: n(0.05, 0.01, 1, 0.01, 'giây'), // quay đầu: hãm hết đà cũ rồi mới bật đi
    sharp: n(0.35, 0, 1, 0.05, 'cos góc'), // ngược hướng quá mức này thì tính là quay đầu
    arrive: n(10, 1, 60, 1, '1/giây'), // tới gần đích thì chậm lại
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

  fist: { // Quyền: mạnh nhất nhưng phải áp sát
    range: n(1.5, 0.5, 6, 0.1, 'm'),
    arc: n(90, 20, 360, 5, 'độ'),
    lunge: n(0.8, 0, 3, 0.1, 'm'),
    lungeTime: n(0.08, 0.02, 0.4, 0.01, 'giây'),
    moveFactor: n(0, 0, 1, 0.05, 'lần tốc độ chạy'),
    comboKeep: n(0.4, 0, 2, 0.05, 'giây'),
    beats: [
      { damage: n(11, 1, 100, 1, 'máu'), duration: n(0.24, 0.1, 1, 0.01, 'giây'), contact: n(0.07, 0.02, 0.5, 0.01, 'giây'), knockback: n(0.4, 0, 5, 0.1, 'm'), hitstop: n(0.05, 0, 0.4, 0.01, 'giây') },
      { damage: n(11, 1, 100, 1, 'máu'), duration: n(0.24, 0.1, 1, 0.01, 'giây'), contact: n(0.07, 0.02, 0.5, 0.01, 'giây'), knockback: n(0.4, 0, 5, 0.1, 'm'), hitstop: n(0.05, 0, 0.4, 0.01, 'giây') },
      { damage: n(20, 1, 100, 1, 'máu'), duration: n(0.38, 0.1, 1, 0.01, 'giây'), contact: n(0.07, 0.02, 0.5, 0.01, 'giây'), knockback: n(1.4, 0, 5, 0.1, 'm'), hitstop: n(0.09, 0, 0.4, 0.01, 'giây') },
    ],
  },

  hold: { // giữ chuột: vận sức rồi buông ra tuyệt kỹ của món đang cầm (arts.<món>.hold)
    time: n(0.45, 0.1, 2, 0.05, 'giây'), // vận bấy lâu thì đủ sức
    grace: n(0.08, 0, 0.5, 0.01, 'giây'), // giữ ngắn hơn thì coi như bấm thường
    move: n(0.35, 0, 1, 0.05, 'lần tốc độ chạy'), // vừa vận sức vừa đi
    contact: n(0.14, 0.03, 1, 0.01, 'giây'),
    duration: n(0.48, 0.1, 2, 0.01, 'giây'),
    hitstop: n(0.14, 0, 0.6, 0.01, 'giây'),
  },
  /**
   * Tuyệt kỹ của từng món vũ khí. third: đòn thứ ba của chuỗi; hold: đòn giữ chuột. damage nhân với sát thương nhịp ba.
   * Vùng trúng theo số có mặt: range + arc là hình quạt, length + width là dải thẳng, radius là vòng tròn. dash: lao tới bấy nhiêu mét; stun: choáng thêm.
   */
  arts: {
    'dao-0': { // Phác Đao: nặng, thẳng
      third: { length: n(3.2, 0.5, 12, 0.1, 'm'), width: n(1.5, 0.3, 8, 0.1, 'm'), damage: n(1.1, 0.1, 5, 0.05, 'lần'), push: n(1.4, 0, 8, 0.1, 'm'), dash: n(0.6, 0, 8, 0.1, 'm'), stun: n(0.1, 0, 2, 0.05, 'giây') },
      hold: { length: n(4.4, 0.5, 14, 0.1, 'm'), width: n(1.8, 0.3, 8, 0.1, 'm'), damage: n(1.9, 0.1, 6, 0.05, 'lần'), push: n(2, 0, 8, 0.1, 'm'), dash: n(3, 0, 8, 0.1, 'm'), stun: n(0.2, 0, 2, 0.05, 'giây') },
    },
    'dao-1': { // Nhạn Linh Đao: nhẹ, quét rộng
      third: { range: n(2.7, 0.5, 8, 0.1, 'm'), arc: n(250, 20, 360, 5, 'độ'), damage: n(1, 0.1, 5, 0.05, 'lần'), push: n(1, 0, 8, 0.1, 'm'), dash: n(0.6, 0, 8, 0.1, 'm'), stun: n(0, 0, 2, 0.05, 'giây') },
      hold: { length: n(6, 0.5, 14, 0.1, 'm'), width: n(2, 0.3, 8, 0.1, 'm'), damage: n(1.8, 0.1, 6, 0.05, 'lần'), push: n(0.6, 0, 8, 0.1, 'm'), dash: n(5.2, 0, 8, 0.1, 'm'), stun: n(0.2, 0, 2, 0.05, 'giây') },
    },
    'dao-2': { // Huyền Thiết Đao: đao khí bay xa
      third: { length: n(6, 0.5, 14, 0.1, 'm'), width: n(2.2, 0.3, 8, 0.1, 'm'), damage: n(1.05, 0.1, 5, 0.05, 'lần'), push: n(1.6, 0, 8, 0.1, 'm'), dash: n(0.4, 0, 8, 0.1, 'm'), stun: n(0.1, 0, 2, 0.05, 'giây') },
      hold: { range: n(4.2, 0.5, 10, 0.1, 'm'), arc: n(360, 20, 360, 5, 'độ'), damage: n(2.1, 0.1, 6, 0.05, 'lần'), push: n(2.6, 0, 8, 0.1, 'm'), dash: n(0, 0, 8, 0.1, 'm'), stun: n(0.3, 0, 2, 0.05, 'giây') },
    },
    'quyen-0': { // Bao Tay Vải: cước pháp
      third: { range: n(2, 0.5, 8, 0.1, 'm'), arc: n(120, 20, 360, 5, 'độ'), damage: n(1, 0.1, 5, 0.05, 'lần'), push: n(2.6, 0, 8, 0.1, 'm'), dash: n(1, 0, 8, 0.1, 'm'), stun: n(0.1, 0, 2, 0.05, 'giây') },
      hold: { radius: n(2.6, 0.5, 10, 0.1, 'm'), damage: n(1.6, 0.1, 6, 0.05, 'lần'), push: n(1.6, 0, 8, 0.1, 'm'), dash: n(0, 0, 8, 0.1, 'm'), stun: n(0.45, 0, 2, 0.05, 'giây') },
    },
    'quyen-1': { // Thiết Quyền Sáo: xuyên thẳng
      third: { length: n(3, 0.5, 12, 0.1, 'm'), width: n(1.3, 0.3, 8, 0.1, 'm'), damage: n(1.15, 0.1, 5, 0.05, 'lần'), push: n(2, 0, 8, 0.1, 'm'), dash: n(0.9, 0, 8, 0.1, 'm'), stun: n(0.25, 0, 2, 0.05, 'giây') },
      hold: { length: n(4.6, 0.5, 14, 0.1, 'm'), width: n(1.8, 0.3, 8, 0.1, 'm'), damage: n(1.8, 0.1, 6, 0.05, 'lần'), push: n(3.4, 0, 8, 0.1, 'm'), dash: n(3.4, 0, 8, 0.1, 'm'), stun: n(0.35, 0, 2, 0.05, 'giây') },
    },
    'quyen-2': { // Bách Luyện Thủ Sáo: chưởng lực lan rộng
      third: { range: n(3.8, 0.5, 8, 0.1, 'm'), arc: n(90, 20, 360, 5, 'độ'), damage: n(1.05, 0.1, 5, 0.05, 'lần'), push: n(2.2, 0, 8, 0.1, 'm'), dash: n(0.6, 0, 8, 0.1, 'm'), stun: n(0.2, 0, 2, 0.05, 'giây') },
      hold: { radius: n(3.9, 0.5, 10, 0.1, 'm'), damage: n(1.9, 0.1, 6, 0.05, 'lần'), push: n(2.4, 0, 8, 0.1, 'm'), dash: n(0, 0, 8, 0.1, 'm'), stun: n(0.6, 0, 2, 0.05, 'giây') },
    },
  },

  counter: {
    window: n(2, 0.2, 6, 0.1, 'giây'),
    multiplier: n(2.5, 1, 10, 0.1, 'lần'), // nhân với sát thương của nhịp đang tới lượt
    radius: n(2.5, 0.5, 8, 0.1, 'm'),
    knockback: n(3.5, 0, 8, 0.1, 'm'),
    hitstop: n(0.16, 0, 0.4, 0.01, 'giây'),
    dodgeHitstop: n(0.08, 0, 0.4, 0.01, 'giây'), // né đúng thì khựng, mỗi cú lướt một lần
  },

  lesson: { // dạy phản kích đầu đợt 1
    misses: n(3, 1, 20, 1, 'lần hụt'), // hụt bấy nhiêu lần thì cho qua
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
    farther: n(1.5, 1, 4, 0.1, 'lần đẩy lùi, tầng 3'),
    wallDamage: n(20, 0, 200, 5, 'máu'),
    hitstop: n(0.16, 0, 0.6, 0.01, 'giây'),
    hintLead: n(0.1, 0, 0.5, 0.01, 'giây'), // hiệu ứng nổ chạy trước lúc chưởng ra
  },

  skills: { // bốn chiêu còn lại; tầm nhân thêm từ tầng 2, dòng cuối của mỗi chiêu là hiệu ứng tầng 3
    'ly-suong': {
      windup: n(0.28, 0.05, 2, 0.01, 'giây'), hintLead: n(0.12, 0, 0.5, 0.01, 'giây'), recover: n(0.3, 0, 2, 0.01, 'giây'),
      range: n(7, 1, 20, 0.5, 'm'), arc: n(80, 10, 360, 5, 'độ'), damage: n(44, 1, 500, 1, 'máu'), knockback: n(0.4, 0, 10, 0.1, 'm'), hitstop: n(0.12, 0, 0.6, 0.01, 'giây'), slowTime: n(3.5, 0, 15, 0.1, 'giây'),
      freezeTime: n(1.3, 0, 8, 0.1, 'giây'),
    },
    'cam-long': {
      windup: n(0.22, 0.05, 2, 0.01, 'giây'), hintLead: n(0.1, 0, 0.5, 0.01, 'giây'), recover: n(0.18, 0, 2, 0.01, 'giây'),
      length: n(9, 1, 20, 0.5, 'm'), width: n(5, 0.5, 14, 0.5, 'm'), damage: n(38, 1, 500, 1, 'máu'), knockback: n(0, 0, 10, 0.1, 'm'), keep: n(1.4, 0.5, 5, 0.1, 'm, dừng cách người'), knockTime: n(0.2, 0.05, 2, 0.01, 'giây'), hitstop: n(0.1, 0, 0.6, 0.01, 'giây'),
      pierce: n(1.4, 1, 4, 0.1, 'lần sát thương'),
    },
    'thai-to': {
      windup: n(0.12, 0.05, 2, 0.01, 'giây'), hintLead: n(0.08, 0, 0.5, 0.01, 'giây'), recover: n(0.2, 0, 2, 0.01, 'giây'), beats: n(5, 1, 12, 1, 'nhịp'), gap: n(0.13, 0.05, 1, 0.01, 'giây'),
      range: n(2.8, 0.5, 12, 0.1, 'm'), arc: n(120, 10, 360, 5, 'độ'), damage: n(8, 1, 200, 1, 'máu mỗi nhịp'), knockback: n(0.15, 0, 10, 0.05, 'm'), hitstop: n(0.04, 0, 0.4, 0.01, 'giây'),
      heal: n(0.015, 0, 0.2, 0.005, 'phần máu mỗi nhịp trúng'),
    },
    'ngu-ho': { // tầng 3 thiêu đốt, xem status.burnTime
      windup: n(0.2, 0.05, 2, 0.01, 'giây'), hintLead: n(0.1, 0, 0.5, 0.01, 'giây'), recover: n(0.28, 0, 2, 0.01, 'giây'),
      range: n(3.4, 0.5, 12, 0.1, 'm'), arc: n(170, 10, 360, 5, 'độ'), damage: n(36, 1, 500, 1, 'máu'), knockback: n(1.6, 0, 10, 0.1, 'm'), hitstop: n(0.12, 0, 0.6, 0.01, 'giây'),
    },
  },

  status: {
    chainTime: n(4, 0, 15, 0.5, 'giây'), // tung chiêu tương sinh trong bấy lâu thì mạnh thêm
    crit: n(1.6, 1, 5, 0.1, 'lần sát thương'),
    slowRate: n(0.45, 0.1, 1, 0.05, 'lần tốc độ'),
    burnTime: n(3, 0, 15, 0.5, 'giây'),
    burnEvery: n(0.5, 0.1, 3, 0.1, 'giây'),
    burnDamage: n(4, 0, 100, 1, 'máu'),
    runePush: n(0.4, 0, 3, 0.1, 'phần thêm'),
  },

  ally: { // Kiều Phong kề vai
    speed: n(5, 1, 12, 0.1, 'm/giây'),
    windup: n(0.45, 0.05, 2, 0.05, 'giây'),
    recover: n(0.4, 0, 2, 0.05, 'giây'),
    wait: n(1.6, 0, 10, 0.1, 'giây'), // nghỉ giữa hai chưởng để người chơi còn có việc
    reach: n(2.2, 0.5, 8, 0.1, 'm'),
    keep: n(3, 0.5, 10, 0.1, 'm'),
    length: n(4, 1, 15, 0.5, 'm'),
    width: n(2.4, 0.5, 8, 0.1, 'm'),
    damage: n(20, 0, 300, 1, 'máu'),
    knockback: n(2.5, 0, 10, 0.1, 'm'),
  },

  escort: { // người đi theo trong việc hộ tống
    speed: n(5, 1, 12, 0.1, 'm/giây'),
    follow: n(1.9, 0.5, 8, 0.1, 'm'),
    fear: n(5, 0, 15, 0.5, 'm'), // địch gần chừng này thì ngồi thụp ôm đầu
    blows: n(3, 1, 20, 1, 'đòn'), // chịu được bấy nhiêu đòn rồi ngã
    guard: n(1, 0, 5, 0.1, 'giây'), // vừa trúng thì được yên bấy lâu
    rest: n(3, 0.5, 20, 0.5, 'giây'), // ngã xong bấy lâu thì đứng dậy
    herbs: n(4, 1, 20, 1, 'thảo dược'), // mang theo; mỗi lần ngã rơi một
    basket: n(5, 0, 30, 1, 'thảo dược'), // giỏ thuốc to trong trại cướp
    aimed: n(2, 1, 10, 1, 'cung thủ'), // cứ bấy nhiêu cung thủ thì một người nhắm vào cô ấy
    spoil: n(150, 0, 2000, 10, 'bạc'), // túi bạc trong áo Thạch Lục
  },

  world: {
    wake: n(8, 2, 30, 0.5, 'm'), // lính ở map thường thấy người chơi từ đây
    reach: n(2, 0.5, 6, 0.1, 'm'), // bấm E được trong tầm này
    swapMemory: n(0.7, 0, 3, 0.1, 'giây'), // nhớ phím X lúc đang ra đòn
    pickup: n(4, 0.5, 12, 0.1, 'm'), // đồ rơi trong tầm này tự bay về người
    pickupPull: n(45, 5, 200, 5, 'm/giây mỗi giây'), // bay nhanh dần cỡ nào
    pickupTouch: n(0.5, 0.1, 2, 0.1, 'm'),
    keyGuard: n(0.35, 0, 2, 0.05, 'giây'), // thoại vừa mở thì chưa nhận phím, khỏi trôi câu đầu
    pickupWait: n(0.45, 0, 3, 0.05, 'giây'),
    ring: n(5.2, 2, 10, 0.1, 'm'), // La Hán Trận đứng cách người chơi bao xa
    shield: n(0.3, 0, 0.9, 0.05, 'phần máu'), // đỡ chưởng thay A Châu thì mất chừng này
    waveGap: n(1.2, 0, 10, 0.1, 'giây'),
    calm: n(1.8, 0, 6, 0.1, 'giây'), // hạ xong người cuối thì lặng bấy lâu rồi mới thoại
    fade: n(0.25, 0, 2, 0.05, 'giây'),
    openingWaves: n(2, 1, 3, 1, 'đợt'), // trận mở đầu
  },

  story: {
    kieuPhongAfterWave: n(1, 1, 10, 1, 'đợt'),
  },

  heat: { // Khí thế: đánh liên tục không đứt thì càng mạnh
    every: n(10, 2, 60, 1, 'liên trảm'), // cứ bấy nhiêu liên trảm thêm một bậc
    max: n(3, 0, 10, 1, 'bậc'),
    damage: n(0.08, 0, 1, 0.01, 'phần sát thương mỗi bậc'),
  },

  barks: { // câu nói giữa trận
    every: n(7, 1, 60, 0.5, 'giây'), // hai câu cách nhau ít nhất bấy lâu
    first: n(1.5, 0, 20, 0.5, 'giây'),
    time: n(2.6, 0.5, 8, 0.1, 'giây'),
    size: n(0.36, 0.1, 2, 0.02, 'm'),
    height: n(3.05, 1, 5, 0.05, 'm'),
    lowHp: n(0.4, 0, 1, 0.05, 'phần máu'), // máu dưới mức này thì bạn mới lo
    crowd: n(3, 1, 20, 1, 'người'), // từng đông chừng này thì hai tên cuối mới hoảng
  },

  combo: {
    keep: n(2.5, 0.5, 10, 0.1, 'giây'), // không trúng ai trong bấy lâu thì mất combo
  },

  enemies: {
    maxAttackers: n(3, 1, 12, 1, 'lính'),
    ringRadius: n(4.6, 2, 10, 0.1, 'm'), // vòng vây của lính chưa tới lượt
    ringDrift: n(0.35, 0, 2, 0.05, 'rad/giây'),
    spacing: n(1.6, 0.4, 4, 0.1, 'm'), // hình người rộng gần 2 m, gần hơn thì chồng thành một cục
    spacingPush: n(0.18, 0.02, 1, 0.02, 'phần mỗi bước'), // nhích ra từ từ, không giật
    hitStun: n(0.32, 0, 2, 0.01, 'giây'),
    knockTime: n(0.14, 0.03, 1, 0.01, 'giây'),
    deathTime: n(1.9, 0.1, 6, 0.05, 'giây'), // ngã, nằm lại rồi mới tan
    turnTimeout: n(2.5, 0.5, 10, 0.1, 'giây'), // tới lượt mà đuổi không kịp thì nhường người khác
    firstWaitMin: n(0.5, 0, 5, 0.1, 'giây'),
    firstWaitMax: n(1.6, 0, 8, 0.1, 'giây'),
    chainMax: n(3, 1, 20, 1, 'lần'), // bị cắt đòn liền bấy nhiêu lần thì lì, đánh cho xong đòn kế tiếp
    chainGap: n(1, 0.1, 5, 0.1, 'giây'), // hai lần trúng đòn cách nhau quá mức này thì đếm lại từ đầu
  },

  chief: { // đầu lĩnh: nhân lên từ lính cùng loại
    hp: n(2.6, 1, 10, 0.1, 'lần máu'),
    radius: n(1.2, 1, 3, 0.05, 'lần cỡ người'),
    damage: n(1.3, 1, 5, 0.1, 'lần sát thương'),
    poise: n(5, 1, 30, 1, 'nhát'), // thế thủ chịu được bấy nhiêu nhát thường; phản kích hay chiêu chưởng thì vỡ ngay
    breakStun: n(0.9, 0.1, 4, 0.05, 'giây'), // vỡ thế thì choáng bấy lâu
    armorEvery: n(0.3, 0, 3, 0.05, 'giây'), // báo "đỡ được" thưa nhất bấy lâu một lần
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
    damage: n(13, 0, 100, 1, 'máu'),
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
    damage: n(10, 0, 100, 1, 'máu'),
    recover: n(0.5, 0, 3, 0.05, 'giây'),
    waitMin: n(1, 0, 8, 0.1, 'giây'),
    waitMax: n(2.2, 0, 10, 0.1, 'giây'),
    arrowSpeed: n(14, 3, 40, 0.5, 'm/giây'),
    arrowRadius: n(0.15, 0.05, 1, 0.05, 'm'),
    arrowRange: n(18, 4, 40, 1, 'm'),
  },

  gay: { // đệ tử Cái Bang: gậy dài, quét rộng, chậm
    hp: n(46, 1, 300, 1, 'máu'),
    speed: n(3.6, 1, 12, 0.1, 'm/giây'),
    ringSpeed: n(2.4, 0.5, 12, 0.1, 'm/giây'),
    radius: n(0.4, 0.2, 1, 0.05, 'm'),
    startRange: n(2.3, 0.5, 5, 0.1, 'm'),
    reach: n(3, 0.5, 6, 0.1, 'm'),
    arc: n(200, 20, 360, 5, 'độ'),
    windup: n(0.85, 0.1, 2, 0.05, 'giây'),
    damage: n(17, 0, 100, 1, 'máu'),
    recover: n(1, 0, 3, 0.05, 'giây'), // hở lâu
    waitMin: n(0.8, 0, 5, 0.1, 'giây'),
    waitMax: n(1.8, 0, 8, 0.1, 'giây'),
  },
  tang: { // võ tăng Thiếu Lâm: côn hai nhịp, đi đều, vây thành vòng
    hp: n(56, 1, 300, 1, 'máu'),
    speed: n(4.3, 1, 12, 0.1, 'm/giây'),
    ringSpeed: n(2.8, 0.5, 12, 0.1, 'm/giây'),
    radius: n(0.4, 0.2, 1, 0.05, 'm'),
    startRange: n(2.2, 0.5, 5, 0.1, 'm'),
    reach: n(2.8, 0.5, 6, 0.1, 'm'),
    arc: n(130, 20, 360, 5, 'độ'),
    windup: n(0.65, 0.1, 2, 0.05, 'giây'),
    beats: n(2, 1, 5, 1, 'nhịp'),
    again: n(0.42, 0.1, 2, 0.01, 'giây'), // nhịp hai tới sau bấy lâu
    damage: n(14, 0, 100, 1, 'máu'),
    recover: n(0.95, 0, 3, 0.05, 'giây'),
    waitMin: n(0.7, 0, 5, 0.1, 'giây'),
    waitMax: n(1.7, 0, 8, 0.1, 'giây'),
  },
  kiem: { // hào khách: đâm nhanh hai nhịp
    hp: n(38, 1, 300, 1, 'máu'),
    speed: n(5, 1, 12, 0.1, 'm/giây'),
    ringSpeed: n(3.2, 0.5, 12, 0.1, 'm/giây'),
    radius: n(0.4, 0.2, 1, 0.05, 'm'),
    startRange: n(2.1, 0.5, 5, 0.1, 'm'),
    reach: n(2.6, 0.5, 6, 0.1, 'm'),
    arc: n(44, 10, 360, 2, 'độ'),
    windup: n(0.45, 0.1, 2, 0.05, 'giây'),
    beats: n(2, 1, 5, 1, 'nhịp'),
    again: n(0.35, 0.1, 2, 0.05, 'giây'), // báo trước cho nhịp sau
    damage: n(12, 0, 100, 1, 'máu'),
    recover: n(0.8, 0, 3, 0.05, 'giây'),
    waitMin: n(0.7, 0, 5, 0.1, 'giây'),
    waitMax: n(1.6, 0, 8, 0.1, 'giây'),
  },

  kieu: { // Kiều Phong lúc tỷ thí
    hp: n(750, 100, 10000, 50, 'máu'),
    stopAt: n(0.2, 0.05, 0.9, 0.05, 'phần máu'), // ai xuống tới đây thì dừng
    radius: n(0.6, 0.3, 3, 0.1, 'm'),
    speed: n(4.4, 0, 12, 0.1, 'm/giây'),
    walkTime: n(1, 0, 5, 0.1, 'giây'),
    enterDistance: n(6, 2, 14, 0.5, 'm'),
    rest: n(1.1, 0, 5, 0.1, 'giây'),
    restLow: n(0.9, 0, 5, 0.1, 'giây'),
    lowAt: n(0.5, 0, 1, 0.05, 'phần máu'),
    maxRepeat: n(2, 1, 10, 1, 'lần liền'),
    near: n(3, 1, 10, 0.5, 'm'),
    far: n(6.5, 2, 20, 0.5, 'm'),
  },
  kieuQuyen: { // lao tới vỗ một chưởng
    tell: n(0.6, 0.1, 3, 0.05, 'giây'), aimLock: n(0.25, 0, 2, 0.05, 'giây'), length: n(5, 1, 20, 0.5, 'm'), width: n(1.8, 0.3, 8, 0.1, 'm'), lungeTime: n(0.16, 0.03, 1, 0.01, 'giây'), damage: n(14, 0, 100, 1, 'máu'),
    near: n(3, 0, 10, 0.5, 'phần'), mid: n(4, 0, 10, 0.5, 'phần'), far: n(2, 0, 10, 0.5, 'phần'),
  },
  kieuQuet: { // quét chân quanh người
    tell: n(0.75, 0.1, 3, 0.05, 'giây'), radius: n(3.2, 0.5, 12, 0.1, 'm'), damage: n(12, 0, 100, 1, 'máu'),
    near: n(4, 0, 10, 0.5, 'phần'), mid: n(1, 0, 10, 0.5, 'phần'), far: n(0, 0, 10, 0.5, 'phần'),
  },
  kieuLong: { // Kháng Long Hữu Hối
    tell: n(0.9, 0.1, 3, 0.05, 'giây'), aimLock: n(0.3, 0, 2, 0.05, 'giây'), length: n(11, 1, 20, 0.5, 'm'), width: n(2.6, 0.3, 8, 0.1, 'm'), damage: n(20, 0, 100, 1, 'máu'),
    near: n(1, 0, 10, 0.5, 'phần'), mid: n(2, 0, 10, 0.5, 'phần'), far: n(4, 0, 10, 0.5, 'phần'),
  },

  boss: { // Cưu Ma Trí
    hp: n(1400, 100, 10000, 50, 'máu'),
    radius: n(0.8, 0.3, 3, 0.1, 'm'),
    speed: n(3.6, 0, 12, 0.1, 'm/giây'),
    walkTime: n(0.8, 0, 5, 0.1, 'giây'), // nghỉ xong, ở xa thì bước tới tối đa bấy lâu rồi ra chiêu
    enterDistance: n(8, 2, 14, 0.5, 'm'),
    rest: n(1.2, 0, 5, 0.1, 'giây'), // đứng nghỉ sau mỗi chiêu
    restLow: n(0.9, 0, 5, 0.1, 'giây'), // khi máu đã thấp
    lowAt: n(0.5, 0, 1, 0.05, 'phần máu'),
    maxRepeat: n(2, 1, 10, 1, 'lần liền'),
    comboChance: n(0.55, 0, 1, 0.05, 'phần'), // máu thấp: hay nối thêm một chiêu nữa tới mức nào
    comboTell: n(0.55, 0.45, 2, 0.05, 'giây'), // báo trước của chiêu nối
    comboRest: n(1.9, 0, 6, 0.1, 'giây'), // nối xong thì hở lâu, lúc để đánh trả
    near: n(4, 1, 10, 0.5, 'm'), // gần hơn thế này là "near"
    far: n(7.5, 2, 20, 0.5, 'm'), // xa hơn thế này là "far"
    introTime: n(1.5, 0, 6, 0.1, 'giây'),
    rageStop: n(0.55, 0, 3, 0.05, 'giây'), // khựng lại lúc trùm nổi giận
    retryDots: n(1, 0, 6, 1, 'chấm'), // thua ở trùm rồi đánh lại thì có sẵn
    slowTime: n(1, 0, 5, 0.1, 'giây'), // hạ trùm thì chậm lại bấy lâu
    slowRate: n(0.25, 0.05, 1, 0.05, 'lần'),
  },
  // near / mid / far: chiêu này hay ra tới mức nào ở từng khoảng cách, 0 là không bao giờ.
  hoaDiemDao: { // Hỏa Diễm Đao
    tell: n(0.7, 0.1, 3, 0.05, 'giây'),
    aimLock: n(0.3, 0, 2, 0.05, 'giây'), // trước khi ra đòn bấy lâu thì khoá hướng
    length: n(12, 2, 30, 0.5, 'm'),
    speed: n(17, 3, 60, 1, 'm/giây'),
    radius: n(0.5, 0.1, 3, 0.1, 'm'),
    damage: n(12, 0, 100, 1, 'máu'), // mỗi lượt đi và về
    near: n(1, 0, 10, 0.5, 'phần'), mid: n(3, 0, 10, 0.5, 'phần'), far: n(4, 0, 10, 0.5, 'phần'),
  },
  batNha: { // Bát Nhã Chưởng
    tell: n(0.8, 0.1, 3, 0.05, 'giây'),
    radius: n(4, 0.5, 12, 0.1, 'm'),
    damage: n(14, 0, 100, 1, 'máu'),
    near: n(4, 0, 10, 0.5, 'phần'), mid: n(1, 0, 10, 0.5, 'phần'), far: n(0, 0, 10, 0.5, 'phần'),
  },
  kimCuong: { // Đại Kim Cương Quyền
    tell: n(0.6, 0.1, 3, 0.05, 'giây'),
    aimLock: n(0.25, 0, 2, 0.05, 'giây'),
    length: n(6, 1, 20, 0.5, 'm'),
    width: n(2, 0.3, 8, 0.1, 'm'),
    lungeTime: n(0.16, 0.03, 1, 0.01, 'giây'),
    damage: n(17, 0, 100, 1, 'máu'),
    near: n(2.5, 0, 10, 0.5, 'phần'), mid: n(4, 0, 10, 0.5, 'phần'), far: n(1, 0, 10, 0.5, 'phần'),
  },
  lienTram: { // Ngũ Hỏa Liên Trảm, chỉ khi máu thấp
    tell: n(1, 0.1, 4, 0.05, 'giây'),
    gap: n(0.25, 0, 2, 0.05, 'giây'),
    count: n(5, 1, 20, 1, 'đao'),
    radius: n(2, 0.3, 8, 0.1, 'm'),
    spread: n(4, 0, 12, 0.5, 'm'),
    damage: n(14, 0, 100, 1, 'máu'),
    near: n(3, 0, 10, 0.5, 'phần'), mid: n(4, 0, 10, 0.5, 'phần'), far: n(4, 0, 10, 0.5, 'phần'),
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
    y: n(15.2, 4, 40, 0.1, 'm'), // cùng z cho góc nhìn khoảng 67 độ (người dùng chốt 27/12/2026; trước là 11.2 và 7.3); gần hơn thì người to hơn
    z: n(6.4, 2, 40, 0.1, 'm'),
    north: n(1, 0, 6, 0.1, 'm'), // nhìn dồn lên phía bắc: người đứng thấp trong khung, thấy nhiều cảnh phía trước hơn
    leadMove: n(0.16, 0, 1, 0.01, 'giây chạy'), // máy quay nhìn trước hướng chạy
    leadAim: n(0.6, 0, 4, 0.1, 'm'), // và hướng ngắm
    leadEase: n(3.5, 0.5, 20, 0.5, '1/giây'),
    follow: n(9, 1, 40, 0.5, '1/giây'), // càng lớn bám càng sát
    aimHeight: n(1, 0, 2, 0.1, 'm'),
    talkFar: n(1.2, 0, 6, 0.1, 'm'), // người nói cách tâm máy quay nhiều nhất
    talkNear: n(0.6, 0, 1, 0.05, 'phần đường'), // lúc thoại máy quay lại gần người nói chừng này
    talkEase: n(3.2, 0.5, 20, 0.1, '1/giây'),
    talkDrop: n(1.8, 0, 5, 0.1, 'm'), // nhìn thấp xuống để hộp thoại không che người
  },

  fall: { // ngã xuống và nằm lại
    stand: n(0.09, 0, 1, 0.01, 'giây'), // còn đứng khựng sau đòn cuối
    drop: n(0.34, 0.05, 2, 0.01, 'giây'), // từ đứng tới chạm đất
    settle: n(0.24, 0, 1, 0.01, 'giây'), // nảy nhẹ rồi nằm yên
    fade: n(0.5, 0.05, 2, 0.05, 'giây'), // tan ở cuối
    lean: n(1.08, 0.3, 2, 0.02, 'radian'), // hình trúng đòn đã ngửa sẵn nên không cần xoay đủ góc vuông
    front: n(1.85, 0.3, 3, 0.05, 'radian'), // ngã sấp
    lift: n(0.42, 0, 2, 0.02, 'm'), // thân nằm cao hơn mặt đất
    flyUp: n(1.15, 0, 3, 0.05, 'm'), // bị đánh văng thì bay lên
    knock: n(0.5, 0, 2, 0.05, 'giây'), // choáng từ mức này thì ngã lăn rồi bật dậy
    flinch: n(0.24, 0, 1, 0.02, 'radian'), // giật người khi trúng đòn thường
    hop: n(0.1, 0, 1, 0.01, 'm'),
  },
  weight: { // sức nặng của đòn đánh
    killPush: n(2.8, 0, 6, 0.1, 'm'), // bị hạ thì văng xa thêm
    killStop: n(0.11, 0, 0.4, 0.01, 'giây'),
    fly: n(0.7, 0, 3, 0.1, 'm'), // văng lên cao chừng này rồi rơi
    lastSlow: n(0.5, 0, 3, 0.05, 'giây'), // hạ người cuối cùng thì chậm lại bấy lâu
    lastRate: n(0.22, 0.05, 1, 0.01, 'lần'),
    recoil: n(0.44, 0, 1.2, 0.02, 'radian'), // trúng đòn thì ngửa ra sau
    shiver: n(0.07, 0, 0.3, 0.01, 'm'), // rung người trong lúc khựng hình
    kick: n(0.24, 0, 1, 0.01, 'm'), // máy quay giật theo hướng đòn
    kickHeavy: n(0.62, 0, 2, 0.01, 'm'),
    kickEase: n(9, 1, 40, 0.5, '1/giây'),
    punch: n(0.085, 0, 0.3, 0.005, 'phần'), // đòn nặng thì máy quay chồm lại gần
  },

  smash: { // người văng xô ngã người khác, đồ trong sân vỡ được
    speed: n(11, 1, 60, 1, 'm/giây'), // văng nhanh hơn thì mới xô ngã được
    reach: n(0.95, 0.2, 3, 0.05, 'm'),
    damage: n(9, 0, 100, 1, 'máu'),
    push: n(1.5, 0, 8, 0.1, 'm'),
    time: n(0.16, 0.05, 1, 0.01, 'giây'),
    max: n(2, 0, 10, 1, 'người mỗi lần văng'),
    radius: n(0.45, 0.1, 2, 0.05, 'm'), // cỡ của món vỡ được
    coin: n(0.45, 0, 1, 0.05, 'phần'), // vỡ ra bạc
    coins: n(3, 0, 50, 1, 'bạc'),
  },
  impact: { // dấu vết đòn đánh để lại
    crackTime: n(9, 0, 60, 0.5, 'giây'), // vết nứt nằm lại trên đất
    crackPalm: n(3.4, 0.5, 10, 0.1, 'm'),
    crackHeavy: n(1.7, 0.3, 6, 0.1, 'm'),
    rocks: n(9, 0, 40, 1, 'mảnh'), // đá đất văng lên mỗi đòn nặng
    leaves: n(16, 0, 60, 1, 'lá'), // lá, cánh hoa bị gió đòn thổi tung
    drawIn: n(0.05, 0, 0.3, 0.005, 'phần'), // vận sức thì máy quay thu lại gần
    drawEase: n(5, 0.5, 30, 0.5, '1/giây'),
    roam: n(0.06, 0, 0.6, 0.01, 'phần'), // yên bình thì máy quay lùi ra chút ít, có địch thì áp lại
    roamLow: n(0, 0, 1, 0.05, 'phần'), // đi lại không hạ thấp máy quay: người dùng muốn góc cao
    roamEase: n(1.6, 0.2, 10, 0.1, '1/giây'),
    openTime: n(3, 0, 8, 0.1, 'giây'), // vừa tới nơi: nhìn toàn cảnh rồi hạ về người chơi
    openBack: n(0.75, 0, 2, 0.05, 'phần'),
    openLow: n(0.4, 0, 0.8, 0.05, 'phần'), // hạ thấp máy quay để thấy mái chùa, tán cây
    birds: n(16, 2, 120, 1, 'giây'), // cách bao lâu có một đàn chim bay qua
  },

  shake: {
    strong: n(1, 0, 3, 0.1, 'lần'),
    medium: n(0.45, 0, 3, 0.05, 'lần'),
    hit: n(0.09, 0, 1, 0.01, 'm'),
    heavy: n(0.22, 0, 1, 0.01, 'm'),
    counter: n(0.24, 0, 1, 0.01, 'm'),
    hurt: n(0.18, 0, 1, 0.01, 'm'),
    palm: n(0.55, 0, 2, 0.01, 'm'),
    slam: n(0.2, 0, 1, 0.01, 'm'),
    boss: n(0.28, 0, 1, 0.01, 'm'),
    decay: n(9, 1, 40, 0.5, '1/giây'),
    frequency: n(26, 5, 80, 1, 'Hz'),
  },

  view: {
    bossSize: n(1.6, 0.5, 4, 0.1, 'lần'), // chỉ cho hình tạm; hình thật lấy height trong art.json
    tilt: n(52, 0, 60, 1, 'độ'), // hình người ngả về phía máy quay; góc nhìn cao lên thì tăng theo để người không bị bẹt
    propTilt: n(28, 0, 60, 1, 'độ'), // cây, đèn, bàn đứng thẳng hơn người để thấy chiều cao; đổi số này phải tải lại trang
    flash: n(0.13, 0.02, 1, 0.01, 'giây'),
    ghostTime: n(0.24, 0, 1, 0.01, 'giây'),
    ghostEvery: n(0.03, 0.01, 0.2, 0.01, 'giây'),
    numberTime: n(0.7, 0.1, 3, 0.05, 'giây'),
    numberScale: n(0.62, 0.2, 2, 0.02, 'lần'), // cỡ chung của số sát thương
    enemyMute: n(0.1, 0, 1, 0.02, 'phần'), // địch trầm màu hơn chừng này để người chơi nổi lên
    numberMerge: n(0.45, 0, 2, 0.05, 'giây'), // các đòn trúng cùng một địch trong khoảng này cộng vào một số
    numberRise: n(1.4, 0, 5, 0.1, 'm'),
    bannerTime: n(1.1, 0.2, 5, 0.1, 'giây'),
    hitHeight: n(1.5, 0.5, 3, 0.1, 'm'),
    dragonTime: n(0.55, 0.1, 3, 0.05, 'giây'),
    dragonSize: n(1.5, 0.3, 5, 0.1, 'm'),
    dimTime: n(0.2, 0, 2, 0.05, 'giây'), // nền tối đi cho rồng nổi bật
    dimLevel: n(0.35, 0, 1, 0.05, 'lần độ sáng'),
    skillNameTime: n(0.8, 0.1, 0.8, 0.05, 'giây'),
    counterGlow: n(0.14, 0, 1, 0.02, 'phần'), // người ánh vàng nhẹ khi đang có phản kích; kiếm sáng riêng
    feetRingMax: n(1.9, 0.5, 5, 0.1, 'm'), // vòng vàng dưới chân lúc vừa né đúng
    feetRingMin: n(0.45, 0.1, 3, 0.05, 'm'), // lúc sắp hết giờ phản kích
    bladeFlash: n(0.15, 0, 0.5, 0.01, 'giây'), // lưỡi đao, bàn tay trùm lóe trắng trước lúc đòn chạm
    glintSize: n(2, 0.2, 5, 0.1, 'm'),
    dodgeRing: n(3.2, 0.5, 8, 0.1, 'm'),
    dodgeTextTime: n(0.7, 0.1, 2, 0.05, 'giây'),
    dodgeTextSize: n(0.4, 0.3, 4, 0.1, 'm'),
    counterTextTime: n(0.6, 0.1, 0.6, 0.05, 'giây'),
    counterTexts: n(4, 0, 50, 1, 'lần'), // chữ PHẢN KÍCH chỉ hiện bấy nhiêu lần đầu mỗi lượt chơi
    counterTextSize: n(0.45, 0.3, 4, 0.1, 'm'),
    textHeight: n(2.6, 1, 6, 0.1, 'm'), // chữ trên đầu người chơi
    stepLength: n(0.93, 0.2, 3, 0.01, 'm'), // mỗi lần đổi tư thế chạy; 6.5 m/giây thì đổi 7 lần mỗi giây
    runFrom: n(0.6, 0, 5, 0.1, 'm/giây'), // chậm hơn thì coi như đứng
    runLean: n(0.2, 0, 0.6, 0.01, 'rad'), // nghiêng cả khối về hướng chạy
    hopHero: n(0.18, 0, 1, 0.01, 'm'),
    hopEnemy: n(0.12, 0, 1, 0.01, 'm'),
    hopBoss: n(0.2, 0, 1, 0.01, 'm'),
    splashDrops: n(5, 0, 20, 1, 'giọt'), // nước bắn mỗi bước
    splashTime: n(0.4, 0.1, 2, 0.05, 'giây'),
    splashSize: n(0.55, 0.1, 2, 0.05, 'm'),
    wakeTime: n(0.7, 0.1, 3, 0.05, 'giây'), // vệt nước sau cú lướt
    wakeWidth: n(1, 0.1, 4, 0.1, 'm'),
    handFire: n(0.6, 0, 3, 0.1, 'm'), // lửa ở tay trùm
    handFireLow: n(1.1, 0, 4, 0.1, 'm'), // khi máu đã thấp
    fireBladeSize: n(2.4, 0.5, 6, 0.1, 'm'), // đao lửa tạm; hình thật lấy width trong art.json
    artLeanWindup: n(0.2, 0, 0.8, 0.01, 'rad'), // hình thật chưa có tấm lấy đà thì ngả tấm đứng ra sau
    artLeanStrike: n(0.3, 0, 0.8, 0.01, 'rad'), // chưa có tấm đánh thì chúi tấm đứng tới
    artLeanHurt: n(0.4, 0, 0.8, 0.01, 'rad'), // chưa có tấm trúng đòn
    inkReveal: n(0.06, 0.02, 0.5, 0.01, 'giây'), // nét mực quét ra
    inkFade: n(0.18, 0.05, 1, 0.01, 'giây'), // rồi tan
    inkHit: n(1.7, 0.3, 5, 0.1, 'm'), // vết nổ mỗi đòn trúng
    inkDrops: n(6, 0, 20, 1, 'giọt'), // giọt mực mỗi đòn trúng
    mapWidth: n(180, 100, 400, 10, 'điểm ảnh'), // bản đồ nhỏ
    chiefSize: n(1.2, 1, 2, 0.05, 'lần'), // đầu lĩnh to hơn lính
    chiefRing: n(0.95, 0.3, 3, 0.05, 'm'), // vòng thế dưới chân đầu lĩnh
    fallFrame: n(0.09, 0.03, 0.5, 0.01, 'giây'), // mỗi khung lúc trúng đòn và lúc ngã
    lift: n(1.32, 1, 2, 0.02, 'lần sáng ở phần trên'), // soi người cho nổi khỏi nền tối
    heroLight: n(0.16, 0, 1, 0.01, 'độ đậm'), // vầng trăng dưới chân người chơi
    dust: n(1.3, 0.2, 4, 0.1, 'm'),
    idleFrame: n(0.22, 0.05, 1, 0.01, 'giây'), // mỗi khung lúc đứng
    turnTime: n(0.12, 0, 0.5, 0.01, 'giây'), // quay mặt xong thì người giãn lại trong bấy lâu
    turnSquash: n(0.14, 0, 0.6, 0.02, 'phần bề ngang'), // lúc vừa quay người thu hẹp chừng này
    leanMax: n(0.12, 0, 0.5, 0.01, 'rad'), // ngả theo gia tốc
    leanEase: n(0.09, 0.01, 0.5, 0.01, 'giây'),
    breath: n(0.01, 0, 0.05, 0.001, 'phần chiều cao'),
    sway: n(0.013, 0, 0.05, 0.001, 'm mỗi mét vuông cao'), // cây, đèn đung đưa
    castShadow: n(0.5, 0, 1, 0.02, 'độ đậm'), // bóng đổ dài của người và vật
    castLength: n(0.8, 0, 2, 0.05, 'lần chiều cao'), // bóng dài bao nhiêu khi chỉ có trăng; gần đèn thì dài thêm
    contactShadow: n(0.5, 0, 1, 0.02, 'độ đậm'), // vệt tối nhỏ sát gót
    depthDark: n(0.3, 0, 1, 0.02, 'phần'), // người đứng xa tối đi chừng này
    groundTone: n(0.42, 0, 1, 0.02, 'độ đậm'), // mảng sáng tối lớn trên nền
    groundTrail: n(1, 0, 1, 0.05, 'độ đậm'), // lối mòn và mảng đất cỏ khác nền
    puddle: n(0.85, 0, 1, 0.05, 'độ đậm'), // vũng nước
    rainRing: n(0.3, 0, 1, 0.02, 'độ đậm'), // vòng mưa trong vũng
    scatter: n(1, 0, 2, 0.1, 'lần số lượng'), // cỏ, sỏi, lá; đổi số này phải tải lại trang
    scatterDark: n(0.85, 0, 1, 0.05, 'độ đậm'),
    solidLight: n(1.25, 0.2, 3, 0.05, 'lần sáng'), // tường, thùng, đá ở rìa
    solidWarm: n(1.1, 0, 4, 0.1, 'lần sáng'), // đèn hắt lên khối đá gỗ
    farMist: n(0.75, 0, 1, 0.05, 'độ đậm'), // lớp xa sau mép bắc
    nearDark: n(0.9, 0, 1, 0.05, 'độ đậm'), // bóng cành lá, đèn sát máy quay
    lampReach: n(6, 1, 20, 0.5, 'm'), // đèn soi tới đâu
    mist: n(0.1, 0, 0.5, 0.01, 'độ đậm'),
    petals: n(70, 0, 400, 10, 'cánh'), // đổi số này phải tải lại trang
    rain: n(700, 0, 4000, 50, 'giọt'), // đổi số này phải tải lại trang
    pixelRatio: n(1.5, 0.5, 3, 0.25, 'lần'), // đổi số này phải tải lại trang
  },

  audio: {
    music: n(0.35, 0, 1, 0.05, 'lần'),
    crossfade: n(1.5, 0.1, 10, 0.1, 'giây'),
    duck: n(0.35, 0, 1, 0.05, 'lần'), // nhạc còn chừng này khi có chiêu lớn
    duckTime: n(0.12, 0.02, 1, 0.01, 'giây'),
    duckHold: n(0.9, 0, 4, 0.1, 'giây'),
    vary: n(0.05, 0, 0.3, 0.01, 'lần'), // mỗi lần phát lệch cao độ một chút cho khỏi giống máy
    wide: n(0.55, 0, 1, 0.05, 'lần'), // tiếng lệch trái phải nhiều nhất
    volume: n(0.5, 0, 1, 0.05, 'lần'), // 0 là tắt tiếng
  },
};

export default globalThis.CONFIG;
