// PROTOTYPE - NOT FOR PRODUCTION
// Question: Hệ thống lắm mồm với nhiệm vụ oái oăm, cộng với việc Ký chủ giới hạn cấp của tướng, có làm việc xây đội vui hơn là chỉ dồn sức cho tướng mạnh nhất không?
// Date: 2026-12-23
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html). Numbers start from design/quick-specs/combat.md.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  musicDuckDb: { value: -5, min: -15, max: 0, step: 1 },      // dB on the music while the System talks
  talkCps: { value: 42, min: 10, max: 200, step: 2 },         // letters a second in the people's dialogue box

  // ---- Opening: seconds each drawing stays (a tap moves on) ----
  introType: { value: 2.6, min: 0.5, max: 8, step: 0.1 },     // two in the morning, still typing
  introSleep: { value: 2, min: 0.8, max: 8, step: 0.1 },      // asleep on the desk
  introPhone: { value: 1.6, min: 0.6, max: 8, step: 0.1 },    // the phone wakes
  introCross: { value: 1.8, min: 0.5, max: 8, step: 0.1 },    // the forest spreads over the office
  introWake: { value: 2.6, min: 0.5, max: 8, step: 0.1 },     // awake in the bamboo; the System talks on into the map

  // ---- Map (Rừng tre) ----
  walkSpeed: { value: 230, min: 100, max: 500, step: 10 },    // px per second on the map
  guideSpeed: { value: 1.1, min: 0.5, max: 2, step: 0.05 },   // × walk speed: Lạc hầu Sứ leading the way in Phong Châu
  revealRadius: { value: 230, min: 120, max: 400, step: 10 }, // px of cloud cleared around the Ký chủ
  canhGioPx: { value: 1400, min: 400, max: 4000, step: 100 }, // px walked per canh giờ (two hours)
  monsterSight: { value: 260, min: 100, max: 500, step: 10 }, // px: a wandering monster chases inside this
  monsterSpeed: { value: 0.8, min: 0.2, max: 1.5, step: 0.05 }, // × walk speed, only while the Ký chủ walks
  eventEveryPx: { value: 1100, min: 300, max: 4000, step: 50 }, // px walked between chances of a road event
  eventChance: { value: 0.55, min: 0, max: 1, step: 0.05 },

  // ---- Energy (combat.md: Năng lượng) ----
  linhKhiStart: { value: 4, min: 0, max: 8, step: 1 },
  linhKhiPerTurn: { value: 3, min: 1, max: 6, step: 1 },
  linhKhiMax: { value: 8, min: 4, max: 12, step: 1 },
  sysEnergyPerTurn: { value: 1, min: 0, max: 3, step: 1 },
  sysEnergyQuest: { value: 3, min: 0, max: 5, step: 1 },     // on finishing the battle's absurd quest
  sysEnergyMax: { value: 5, min: 3, max: 8, step: 1 },

  // ---- Combat ----
  enemyDefendChance: { value: 0.15, min: 0, max: 0.5, step: 0.05 },
  defendShield: { value: 30, min: 0, max: 100, step: 5 },
  rangedPicksHost: { value: 2, min: 1, max: 4, step: 0.5 },  // × weight on the Ký chủ for ranged enemies
  bigHitMult: { value: 3.0, min: 1, max: 5, step: 0.1 },      // Mộc Tinh's Rễ quét, × attack on one row
  burnPct: { value: 0.05, min: 0, max: 0.2, step: 0.01 },     // Bỏng: share of max HP a turn, 3 turns
  weakPct: { value: 0.3, min: 0, max: 0.6, step: 0.05 },      // Yếu: attack cut, 2 turns
  hackPct: { value: 0.3, min: 0, max: 1, step: 0.05 },        // Hack chỉ số: team attack bonus, 1 turn
  reliefPct: { value: 0.3, min: 0, max: 1, step: 0.05 },      // Gói cứu trợ: heal share, once a battle
  enemyActDelay: { value: 0.7, min: 0.2, max: 2, step: 0.1 }, // seconds between enemy actions
  reviveAfterWinPct: { value: 0.2, min: 0.01, max: 1, step: 0.01 }, // a downed general stands up with this after a win (guessed)

  // ---- Battle effects (look and pace only, never the rules) ----
  fxSpeed: { value: 1, min: 0.5, max: 2, step: 0.05 },        // × speed of wind-ups, blows and pauses between moves
  fxGlow: { value: 1, min: 0, max: 1.5, step: 0.1 },          // × light the effects give off
  fxShake: { value: 1, min: 0, max: 2, step: 0.1 },           // × screen shake on big blows; 0 turns it off
  fxHitStop: { value: 0.08, min: 0, max: 0.25, step: 0.01 },  // seconds everything holds still when a blow lands

  // ---- Growth ----
  levelStatPct: { value: 0.1, min: 0, max: 0.3, step: 0.01 }, // stat × (1 + this × (level − 1))
  xpPerLevel: { value: 20, min: 5, max: 100, step: 5 },       // XP to the next level = this × level
  xpWin: { value: 14, min: 0, max: 60, step: 1 },
  xpPerEnemy: { value: 8, min: 0, max: 40, step: 1 },
  relicPct: { value: 0.1, min: 0, max: 0.5, step: 0.05 },     // each relic tier
  newGeneralGap: { value: 1, min: 0, max: 5, step: 1 },       // a summoned general joins this many levels under the Ký chủ, never below 1

  // ---- Khí Vận and summoning ----
  khiVanWin: { value: 10, min: 0, max: 50, step: 1 },
  khiVanQuest: { value: 20, min: 0, max: 60, step: 1 },
  khiVanSide: { value: 10, min: 0, max: 60, step: 1 },       // for finding the stilt house, and for finding the secret (instead of a level)
  summonCost: { value: 30, min: 5, max: 100, step: 5 },
  trollChance: { value: 0.25, min: 0, max: 1, step: 0.05 },   // the System pretends it summoned a rooster
  roleInsurance: { value: 1, min: 0, max: 1, step: 1 },       // 1: a missing role comes first

  // ---- Elite: Mộc Tinh ----
  eliteHp: { value: 900, min: 300, max: 2000, step: 50 },
  eliteAtk: { value: 62, min: 20, max: 150, step: 2 },
  eliteDef: { value: 40, min: 0, max: 100, step: 5 },
};
