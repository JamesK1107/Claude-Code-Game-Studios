// PROTOTYPE - NOT FOR PRODUCTION
// Question: Linh khí dùng chung, ý đồ địch lộ một phần và nhiệm vụ oái oăm có khiến mỗi lượt là một lựa chọn đáng cân nhắc không?
// Date: 2026-12-22
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html). Unit stats (Hp, Atk, Def) are read when a battle starts.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)

  // ---- Linh khí, shared by the party (points)
  linhKhiStart: { value: 4, min: 0, max: 8, step: 1 }, // points on turn 1
  linhKhiGain: { value: 3, min: 0, max: 8, step: 1 }, // points at the start of each later turn
  linhKhiMax: { value: 8, min: 1, max: 12, step: 1 }, // points held at most
  // ---- System energy, Ký chủ only (points)
  sysStart: { value: 0, min: 0, max: 5, step: 1 }, // points before turn 1's gain
  sysGain: { value: 1, min: 0, max: 5, step: 1 }, // points at the start of every turn
  sysMax: { value: 5, min: 1, max: 10, step: 1 }, // points held at most
  sysQuest: { value: 3, min: 0, max: 5, step: 1 }, // points the moment a quest is done

  // ---- Party stats: Hp and Atk in points, Def in the formula Atk*mult*defBase/(defBase+Def)
  defBase: { value: 100, min: 20, max: 300, step: 10 }, // the formula's constant (points)
  sonTinhHp: { value: 260, min: 50, max: 600, step: 10 }, // points
  sonTinhAtk: { value: 40, min: 5, max: 150, step: 1 }, // points
  sonTinhDef: { value: 60, min: 0, max: 200, step: 5 }, // points
  thanhGiongHp: { value: 200, min: 50, max: 600, step: 10 }, // points
  thanhGiongAtk: { value: 60, min: 5, max: 150, step: 1 }, // points
  thanhGiongDef: { value: 30, min: 0, max: 200, step: 5 }, // points
  caoLoHp: { value: 140, min: 50, max: 600, step: 10 }, // points
  caoLoAtk: { value: 54, min: 5, max: 150, step: 1 }, // points
  caoLoDef: { value: 15, min: 0, max: 200, step: 5 }, // points
  kyChuHp: { value: 120, min: 50, max: 600, step: 10 }, // points
  kyChuAtk: { value: 22, min: 5, max: 150, step: 1 }, // points
  kyChuDef: { value: 10, min: 0, max: 200, step: 5 }, // points

  // ---- Hero skills
  basicMult: { value: 1, min: 0.1, max: 3, step: 0.05 }, // times Atk, every basic attack
  dungNuiCost: { value: 1, min: 0, max: 8, step: 1 }, // Linh khí
  dungNuiShield: { value: 55, min: 5, max: 300, step: 5 }, // points of shield per front unit
  dungNuiTurns: { value: 2, min: 1, max: 5, step: 1 }, // enemy turns covered
  nuiChongCost: { value: 4, min: 0, max: 8, step: 1 }, // Linh khí
  nuiChongGuard: { value: 0.5, min: 0, max: 0.95, step: 0.05 }, // share of damage removed
  nuiChongTurns: { value: 1, min: 1, max: 5, step: 1 }, // enemy turns covered
  roiSatCost: { value: 2, min: 0, max: 8, step: 1 }, // Linh khí
  roiSatMult: { value: 1.8, min: 0.1, max: 5, step: 0.05 }, // times Atk
  nhoTreCost: { value: 4, min: 0, max: 8, step: 1 }, // Linh khí
  nhoTreMult: { value: 1.2, min: 0.1, max: 5, step: 0.05 }, // times Atk, each enemy of the front row
  lienChauCost: { value: 2, min: 0, max: 8, step: 1 }, // Linh khí
  lienChauMult: { value: 0.6, min: 0.1, max: 5, step: 0.05 }, // times Atk per shot
  lienChauShots: { value: 3, min: 1, max: 9, step: 1 }, // shots
  tenDongCost: { value: 4, min: 0, max: 8, step: 1 }, // Linh khí
  tenDongMult: { value: 2, min: 0.1, max: 5, step: 0.05 }, // times Atk, ignores shields

  // ---- System skills
  scanCost: { value: 1, min: 0, max: 5, step: 1 }, // System energy
  swapCost: { value: 1, min: 0, max: 5, step: 1 }, // System energy
  hackCost: { value: 2, min: 0, max: 5, step: 1 }, // System energy
  hackBonus: { value: 0.3, min: 0, max: 2, step: 0.05 }, // share added to the party's Atk this turn
  healCost: { value: 3, min: 0, max: 5, step: 1 }, // System energy
  healShare: { value: 0.3, min: 0, max: 1, step: 0.05 }, // share of max Hp, each living unit

  // ---- Effects
  burnShare: { value: 0.05, min: 0, max: 0.5, step: 0.01 }, // share of max Hp lost at the start of each turn
  burnTurns: { value: 3, min: 1, max: 9, step: 1 }, // turns
  weakShare: { value: 0.3, min: 0, max: 0.9, step: 0.05 }, // share of Atk removed
  weakTurns: { value: 2, min: 1, max: 9, step: 1 }, // turns

  // ---- Battle 1 enemies (Hp, Atk, Def in points)
  chonHp: { value: 170, min: 20, max: 900, step: 10 },
  chonAtk: { value: 44, min: 5, max: 200, step: 1 },
  chonDef: { value: 15, min: 0, max: 200, step: 5 },
  ruaHp: { value: 190, min: 20, max: 900, step: 10 },
  ruaAtk: { value: 30, min: 5, max: 200, step: 1 },
  ruaDef: { value: 45, min: 0, max: 200, step: 5 },
  quaHp: { value: 130, min: 20, max: 900, step: 10 },
  quaAtk: { value: 34, min: 5, max: 200, step: 1 },
  quaDef: { value: 5, min: 0, max: 200, step: 5 },
  // ---- Battle 2 enemies (Hp, Atk, Def in points)
  chanHp: { value: 580, min: 20, max: 3000, step: 20 },
  chanAtk: { value: 75, min: 5, max: 300, step: 1 },
  chanDef: { value: 30, min: 0, max: 200, step: 5 },
  ranHp: { value: 200, min: 20, max: 900, step: 10 },
  ranAtk: { value: 48, min: 5, max: 200, step: 1 },
  ranDef: { value: 15, min: 0, max: 200, step: 5 },
  maTroiHp: { value: 160, min: 20, max: 900, step: 10 },
  maTroiAtk: { value: 44, min: 5, max: 200, step: 1 },
  maTroiDef: { value: 5, min: 0, max: 200, step: 5 },

  // ---- Enemy behaviour
  bigCycle: { value: 3, min: 3, max: 8, step: 1 }, // turns from one big hit to the next: attacks, one charge, the hit
  bigMult: { value: 3.4, min: 1, max: 10, step: 0.1 }, // times Atk, the big hit on each unit of the front row
  guardChance: { value: 0.15, min: 0, max: 1, step: 0.05 }, // chance an ordinary enemy defends instead of attacking
  guardShield: { value: 30, min: 0, max: 200, step: 5 }, // points, an ordinary enemy's own shield
  ruaShield: { value: 30, min: 0, max: 200, step: 5 }, // points, the turtle's shield to every enemy
  guardTurns: { value: 1, min: 1, max: 5, step: 1 }, // player turns covered
  hostWeight: { value: 2, min: 0, max: 10, step: 0.5 }, // odds a ranged enemy aims at Ký chủ, each hero counts 1

  // ---- Rewards (Khí Vận, only a number in this spike)
  khiVanWin: { value: 10, min: 0, max: 100, step: 5 }, // per battle won
  khiVanQuest: { value: 20, min: 0, max: 100, step: 5 }, // per quest done

  // ---- Auto (plays the party when switched on; it ignores quests and enemy intents on purpose)
  autoShow: { value: 0.6, min: 0.1, max: 2, step: 0.05 }, // seconds its skill and target show before it acts
  autoEndWait: { value: 0.4, min: 0.1, max: 2, step: 0.05 }, // seconds before it ends the turn
  autoHealAt: { value: 0.4, min: 0, max: 1, step: 0.05 }, // share of max Hp: Gói cứu trợ when anyone is at or under it
  autoSwapAt: { value: 0.25, min: 0, max: 1, step: 0.05 }, // share of max Hp: Hoán đổi pulls a front hero at or under it
  autoSwapFresh: { value: 0.7, min: 0, max: 1, step: 0.05 }, // share of max Hp the hero stepping in needs
  autoHackAt: { value: 4, min: 0, max: 12, step: 1 }, // Linh khí held before Hack chỉ số is worth it
  autoTauntAt: { value: 0.35, min: 0, max: 1, step: 0.05 }, // share of max Hp: Núi chồng núi when a front unit is at or under it
  autoShieldAt: { value: 0.6, min: 0, max: 1, step: 0.05 }, // share of max Hp: Dựng núi when a front unit is at or under it
  autoFinishAt: { value: 0.5, min: 0, max: 1, step: 0.05 }, // share of max Hp: it finishes an enemy at or under it, else hits the first in line (1: always the weakest)
  autoSweepMin: { value: 2, min: 1, max: 3, step: 1 }, // front enemies needed for Nhổ tre đánh giặc
  autoPierceAt: { value: 25, min: 1, max: 200, step: 5 }, // points of enemy shield that call for Tên đồng

  // ---- Pace (seconds) and the System's mouth
  enemyActTime: { value: 0.6, min: 0.2, max: 2, step: 0.05 }, // seconds per enemy action
  heroActTime: { value: 0.35, min: 0.1, max: 1, step: 0.05 }, // seconds per party action
  shotGap: { value: 0.16, min: 0.05, max: 0.6, step: 0.01 }, // seconds between crossbow shots
  endPause: { value: 1.3, min: 0.2, max: 4, step: 0.1 }, // seconds from the last blow to the next screen
  sayHold: { value: 2.5, min: 0.5, max: 8, step: 0.5 }, // seconds a line is safe from a less important one
  idleSay: { value: 25, min: 5, max: 120, step: 5 }, // seconds without a move before the System nags
  bigHitSay: { value: 85, min: 10, max: 400, step: 5 }, // points in one party blow that earn a comment
};
