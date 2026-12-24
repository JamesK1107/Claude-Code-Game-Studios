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
  autoPreview: { value: 0.6, min: 0.1, max: 2, step: 0.1 },   // seconds Auto shows its move before making it

  // ---- Skills: × attack, or a share of max HP ----
  banMult: { value: 0.9, min: 0.1, max: 3, step: 0.05 },      // Bắn thường
  goMult: { value: 0.7, min: 0.1, max: 3, step: 0.05 },       // Gõ gậy
  roiMult: { value: 1.8, min: 0.5, max: 5, step: 0.05 },      // Roi sắt
  roiRelicMult: { value: 2.1, min: 0.5, max: 5, step: 0.05 }, // Roi sắt with Thánh Gióng's relic
  treMult: { value: 1.2, min: 0.5, max: 5, step: 0.05 },      // Nhổ tre đánh giặc, each in the front row
  nuiShield: { value: 55, min: 0, max: 200, step: 5 },        // Dựng núi, 2 turns
  tauntCut: { value: 0.5, min: 0, max: 1, step: 0.05 },       // Núi chồng núi: × damage taken
  lienHits: { value: 3, min: 1, max: 8, step: 1 },            // Nỏ liên châu: bolts
  lienMult: { value: 0.6, min: 0.1, max: 3, step: 0.05 },
  dongMult: { value: 2, min: 0.5, max: 5, step: 0.05 },       // Tên đồng
  gayHeal: { value: 0.35, min: 0.05, max: 1, step: 0.05 },    // Gậy thần
  thornPct: { value: 0.3, min: 0, max: 2, step: 0.05 },       // Long thân: share of a melee blow thrown back
  thornRelicPct: { value: 0.6, min: 0, max: 2, step: 0.05 },  // Long thân with Lạc Long Quân's relic
  thornCut: { value: 0.75, min: 0, max: 1, step: 0.05 },      // Long thân: × damage taken
  buaMult: { value: 1.5, min: 0.5, max: 5, step: 0.05 },      // Búa xả
  buaBig: { value: 1.4, min: 1, max: 4, step: 0.1 },            // × Búa xả on a big enemy
  luteDeaf: { value: 3, min: 1, max: 8, step: 1 },            // turns an enemy cannot be stunned again by Đàn thần
  thanMult: { value: 1.1, min: 0.1, max: 4, step: 0.05 },     // Nỏ thần, each enemy in the lane
  ruaMult: { value: 1.2, min: 0.1, max: 4, step: 0.05 },      // Móng rùa vàng
  ruaPct: { value: 0.3, min: 0, max: 0.9, step: 0.05 },       // Móng rùa vàng: what is left under this share of HP falls (never a big enemy)
  trungHeal: { value: 0.2, min: 0.05, max: 1, step: 0.01 },  // Bọc trăm trứng, the whole team
  tienHeal: { value: 0.4, min: 0.05, max: 1, step: 0.05 },    // Mẹ Tiên: HP of the general who stands up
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

  // ---- Chapter 1: the king's orders (design/levels/phong-chau.md) ----
  xpMainQuest: { value: 70, min: 0, max: 200, step: 5 },  // every general, on reporting an order to the king
  // ---- Gear (combat.md: Trang bị): shares of the wearer's own numbers, so the Ký chủ's level still caps everyone ----
  gearRiu: { value: 0.12, min: 0, max: 1, step: 0.01 },       // Rìu lưỡi xéo: attack
  gearGiao: { value: 0.07, min: 0, max: 1, step: 0.01 },      // Giáo đồng: attack and defence
  gearLay: { value: 0.12, min: 0, max: 1, step: 0.01 },       // Lẫy nỏ đồng: attack
  gearGay: { value: 0.2, min: 0, max: 1, step: 0.05 },        // Gậy lõi trầm: healing given
  gearNa: { value: 0.5, min: 0, max: 3, step: 0.05 },         // Ná gỗ ổi: the Ký chủ's attack
  gearAo: { value: 0.1, min: 0, max: 1, step: 0.01 },         // Áo vỏ cây: HP
  gearKhien: { value: 30, min: 0, max: 200, step: 5 },        // Khiên mây: shield at the start of a battle, 2 turns
  gearDa: { value: 0.06, min: 0, max: 1, step: 0.01 },        // Áo da cọp: HP and attack
  gearTam: { value: 0.25, min: 0, max: 1, step: 0.01 },       // Tấm che ngực đồng: defence
  gearKhuyen: { value: 1, min: 0, max: 4, step: 1 },          // Khuyên tai hai đầu thú: Linh khí at the start of a battle
  gearNgai: { value: 0.03, min: 0, max: 0.2, step: 0.01 },    // Túi ngải cứu: HP back each turn
  gearNanh: { value: 0.12, min: 0, max: 1, step: 0.01 },      // Bùa nanh cọp: damage on big enemies

  soldierQ1: { value: 1.2, min: 0.5, max: 3, step: 0.05 }, // × HP and attack of soldiers: the granary
  soldierQ2: { value: 1.3, min: 0.5, max: 3, step: 0.05 }, // the bandits' camp
  soldierQ3: { value: 1.45, min: 0.5, max: 3, step: 0.05 }, // the river at night, and the lake shore
  soldierBoss: { value: 1, min: 0.5, max: 3, step: 0.05 }, // the two soldiers in the boss's first half
  soldierAtk: { value: 1.4, min: 0.5, max: 3, step: 0.05 },  // × attack of every soldier, on top of the lines above it
  guardShield: { value: 25, min: 0, max: 150, step: 5 },  // Cận vệ, odd turns: shield for the whole side
  granaryTurns: { value: 6, min: 1, max: 10, step: 1 },   // win the burning granary within this many turns
  granaryReward: { value: 10, min: 0, max: 60, step: 5 }, // Khí Vận for it
  banReward: { value: 30, min: 0, max: 90, step: 5 },     // Khí Vận for leaving the strongest general at home
  chiefHp: { value: 600, min: 200, max: 2000, step: 50 }, // Thủ lĩnh cướp
  chiefAtk: { value: 85, min: 20, max: 200, step: 5 },
  chiefDef: { value: 30, min: 0, max: 100, step: 5 },
  chiefBigMult: { value: 2.5, min: 1, max: 5, step: 0.1 }, // Bổ đôi, × attack on the front row

  // ---- The boss (design/quick-specs/combat.md: Trận trùm Chương 1) ----
  ducHp: { value: 850, min: 200, max: 2500, step: 50 },   // Quan lang Dực
  ducAtk: { value: 110, min: 20, max: 200, step: 5 },
  ducDef: { value: 30, min: 0, max: 100, step: 5 },
  moHp: { value: 200, min: 0, max: 600, step: 20 },       // Bà Mo cannot fall; blows on her come off the fox's HP, up to this
  moAtk: { value: 40, min: 0, max: 150, step: 5 },
  moDef: { value: 20, min: 0, max: 100, step: 5 },
  mistShield: { value: 120, min: 0, max: 400, step: 10 }, // Khiên sương, 2 turns
  charmMult: { value: 2, min: 0.5, max: 4, step: 0.05 }, // Mê hồn: the charmed general's blow on a friend
  foxHp: { value: 700, min: 300, max: 3000, step: 50 },  // Hồ Tinh
  foxAtk: { value: 120, min: 20, max: 200, step: 5 },
  foxDef: { value: 35, min: 0, max: 100, step: 5 },
  nineMult: { value: 3.8, min: 1, max: 6, step: 0.1 },      // Cửu vĩ, × attack on the front row
  tailHp: { value: 60, min: 20, max: 400, step: 10 },    // Đuôi cáo
  tailAtk: { value: 45, min: 0, max: 150, step: 5 },
  tailDef: { value: 10, min: 0, max: 100, step: 5 },
  tailCut: { value: 0.5, min: 0.1, max: 1, step: 0.05 },  // × damage on the fox while a tail stands
  rageStep: { value: 0.15, min: 0, max: 1, step: 0.05 },  // both halves: enemy damage grows by this each full cycle
  mercyStep: { value: 0.07, min: 0, max: 0.5, step: 0.01 }, // each defeat at the boss takes this much off its blows
  mercyMax: { value: 0.28, min: 0, max: 0.8, step: 0.01 },  // and never more than this
  khiVanBoss: { value: 50, min: 0, max: 200, step: 10 },
  sysSilence: { value: 2, min: 0, max: 6, step: 0.1 },    // seconds the System says nothing after what the fox told it

  // ---- The ending: seconds each drawing stays ----
  endDike: { value: 6, min: 2, max: 20, step: 0.5 },
  endGold: { value: 9, min: 3, max: 20, step: 0.5 },
  endHome: { value: 9, min: 3, max: 20, step: 0.5 },
  endDark: { value: 6.5, min: 3, max: 20, step: 0.5 },

  // ---- Keeping the game ----
  saveEvery: { value: 3, min: 1, max: 60, step: 1 },      // seconds of free walking between saves
  musicLowTeam: { value: 0.35, min: 0, max: 1, step: 0.05 }, // share of the team's HP under which the battle music tightens
};
