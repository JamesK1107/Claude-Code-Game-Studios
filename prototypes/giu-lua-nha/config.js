// PROTOTYPE - NOT FOR PRODUCTION
// Question: đặt chỗ dựa cuộc sống để chặn nỗi sợ có thú vị và có ý nghĩa qua 12 đợt không?
// Date: 2026-12-17
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Starting values are the tower-defence genre's usual ones (a real fight by the third wave,
// 20 lives, sell back for most of the cost), not measured; the person's play moves them.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- The year ----
  start_money:        { value: 120, min: 50, max: 500, step: 10 },   // coins at the start of the year
  hearts:             { value: 20, min: 1, max: 50, step: 1 },       // lives: each fear that reaches home costs its hearts
  break_time:         { value: 20, min: 5, max: 60, step: 1 },       // seconds of rest between months before the next starts itself
  early_bonus_per_sec:{ value: 1, min: 0, max: 5, step: 0.5 },       // coins per second of rest skipped by calling a month early
  month_bonus_base:   { value: 40, min: 0, max: 100, step: 5 },      // coins for clearing a month...
  month_bonus_per:    { value: 5, min: 0, max: 20, step: 1 },        // ...plus this many per month number
  hp_growth:          { value: 0.12, min: 0, max: 0.4, step: 0.01 }, // fear hp grows by this share every month
  count_mult:         { value: 1, min: 0.5, max: 2, step: 0.1 },     // multiplies every month's fear counts
  sell_refund:        { value: 0.7, min: 0.3, max: 1, step: 0.05 },  // share of what a support cost, back on selling
  min_damage_share:   { value: 0.2, min: 0, max: 1, step: 0.05 },    // armour never cuts a hit below this share

  // ---- Fears (enemies): hp, speed in px/s, reward in coins ----
  bill_hp:       { value: 40, min: 5, max: 300, step: 5 },
  bill_speed:    { value: 55, min: 10, max: 200, step: 5 },
  bill_reward:   { value: 5, min: 0, max: 50, step: 1 },
  anxiety_hp:    { value: 14, min: 2, max: 100, step: 1 },
  anxiety_speed: { value: 105, min: 20, max: 250, step: 5 },
  anxiety_reward:{ value: 2, min: 0, max: 20, step: 1 },
  jobless_hp:    { value: 170, min: 20, max: 800, step: 10 },
  jobless_speed: { value: 34, min: 10, max: 150, step: 2 },
  jobless_armor: { value: 8, min: 0, max: 40, step: 1 },          // flat damage cut per hit; Học Kỹ Năng ignores it
  jobless_reward:{ value: 14, min: 0, max: 80, step: 1 },
  illness_hp:    { value: 95, min: 10, max: 500, step: 5 },
  illness_speed: { value: 46, min: 10, max: 150, step: 2 },
  illness_reward:{ value: 12, min: 0, max: 80, step: 1 },
  illness_heal:  { value: 7, min: 0, max: 40, step: 1 },           // hp per second healed on each fear nearby
  illness_radius:{ value: 90, min: 20, max: 200, step: 5 },        // px
  badnews_hp:    { value: 60, min: 10, max: 400, step: 5 },
  badnews_speed: { value: 60, min: 10, max: 200, step: 5 },        // flies straight at home, over the path
  badnews_reward:{ value: 9, min: 0, max: 60, step: 1 },
  boss_hp:       { value: 2400, min: 200, max: 10000, step: 100 },
  boss_speed:    { value: 24, min: 5, max: 100, step: 1 },
  boss_armor:    { value: 6, min: 0, max: 40, step: 1 },
  boss_reward:   { value: 150, min: 0, max: 500, step: 10 },
  boss_hearts:   { value: 5, min: 1, max: 20, step: 1 },             // hearts lost if Khủng Hoảng reaches home
  boss_spawn_interval: { value: 4.5, min: 1, max: 15, step: 0.5 },   // seconds between the Lo Âu it sheds
  boss_slow_resist:    { value: 0.5, min: 0, max: 1, step: 0.05 },   // share of Bảo Hiểm's slow it shrugs off

  // ---- Supports (towers): cost in coins, range in px, rate in seconds between shots ----
  savings_cost:  { value: 50, min: 10, max: 300, step: 5 },
  savings_range: { value: 120, min: 40, max: 300, step: 5 },
  savings_rate:  { value: 0.45, min: 0.1, max: 3, step: 0.05 },
  savings_dmg:   { value: 10, min: 1, max: 100, step: 1 },
  savings_unlock:{ value: 1, min: 1, max: 12, step: 1 },             // month it becomes available
  skill_cost:    { value: 90, min: 10, max: 300, step: 5 },
  skill_range:   { value: 210, min: 40, max: 400, step: 5 },
  skill_rate:    { value: 1.3, min: 0.2, max: 5, step: 0.1 },
  skill_dmg:     { value: 55, min: 1, max: 300, step: 1 },
  skill_unlock:  { value: 3, min: 1, max: 12, step: 1 },
  insurance_cost:  { value: 70, min: 10, max: 300, step: 5 },
  insurance_range: { value: 110, min: 40, max: 300, step: 5 },
  insurance_slow:  { value: 0.55, min: 0.1, max: 1, step: 0.05 },    // speed multiplier inside the umbrella
  insurance_dps:   { value: 3, min: 0, max: 40, step: 1 },
  insurance_unlock:{ value: 4, min: 1, max: 12, step: 1 },
  family_cost:   { value: 110, min: 10, max: 300, step: 5 },
  family_range:  { value: 100, min: 40, max: 300, step: 5 },
  family_rate:   { value: 1.7, min: 0.3, max: 5, step: 0.1 },
  family_dmg:    { value: 22, min: 1, max: 200, step: 1 },
  family_unlock: { value: 2, min: 1, max: 12, step: 1 },

  // ---- Upgrades (two levels per support) ----
  upgrade1_mult:     { value: 0.9, min: 0.2, max: 3, step: 0.1 },  // level-2 price as a share of the support's cost
  upgrade2_mult:     { value: 1.5, min: 0.2, max: 4, step: 0.1 },  // level-3 price
  upgrade_dmg_mult:  { value: 1.5, min: 1, max: 3, step: 0.05 },   // damage multiplier per level
  upgrade_range_add: { value: 15, min: 0, max: 60, step: 5 },      // px of range per level
  upgrade_slow_step: { value: 0.1, min: 0, max: 0.3, step: 0.01 }, // Bảo Hiểm slows this much more per level
};

// The twelve months: who comes, how many, the gap between them (s) and when the group starts (s).
// Counts are multiplied by count_mult; hp grows by hp_growth each month.
window.MONTHS = [
  { name: 'Năm mới, ví còn mỏng', groups: [
    { kind: 'bill', n: 5, gap: 1.8, at: 0 } ] },
  { name: 'Mùa lo âu', groups: [
    { kind: 'bill', n: 5, gap: 1.6, at: 0 }, { kind: 'anxiety', n: 12, gap: 0.45, at: 4 } ] },
  { name: 'Cắt giảm nhân sự', groups: [
    { kind: 'bill', n: 6, gap: 1.3, at: 0 }, { kind: 'jobless', n: 3, gap: 3.5, at: 3 },
    { kind: 'anxiety', n: 8, gap: 0.4, at: 10 } ] },
  { name: 'Hóa đơn chồng chất', groups: [
    { kind: 'bill', n: 14, gap: 0.9, at: 0 }, { kind: 'jobless', n: 2, gap: 4, at: 6 },
    { kind: 'anxiety', n: 10, gap: 0.4, at: 11 } ] },
  { name: 'Trận ốm bất ngờ', groups: [
    { kind: 'illness', n: 3, gap: 4, at: 0 }, { kind: 'bill', n: 10, gap: 1, at: 1 },
    { kind: 'jobless', n: 2, gap: 4, at: 8 } ] },
  { name: 'Tin xấu khắp mạng', groups: [
    { kind: 'badnews', n: 5, gap: 2.5, at: 0 }, { kind: 'anxiety', n: 16, gap: 0.35, at: 3 },
    { kind: 'bill', n: 8, gap: 1, at: 6 } ] },
  { name: 'Con ốm, sếp gọi', groups: [
    { kind: 'illness', n: 4, gap: 3, at: 0 }, { kind: 'jobless', n: 4, gap: 3, at: 2 },
    { kind: 'anxiety', n: 14, gap: 0.35, at: 8 } ] },
  { name: 'Tiền học, tiền nhà', groups: [
    { kind: 'bill', n: 22, gap: 0.6, at: 0 }, { kind: 'badnews', n: 4, gap: 3, at: 4 },
    { kind: 'jobless', n: 3, gap: 3, at: 8 } ] },
  { name: 'Kiệt sức', groups: [
    { kind: 'anxiety', n: 30, gap: 0.25, at: 0 }, { kind: 'illness', n: 4, gap: 3, at: 3 },
    { kind: 'badnews', n: 5, gap: 2.2, at: 6 } ] },
  { name: 'Tái cơ cấu', groups: [
    { kind: 'jobless', n: 8, gap: 2, at: 0 }, { kind: 'illness', n: 4, gap: 3, at: 4 },
    { kind: 'bill', n: 14, gap: 0.7, at: 8 } ] },
  { name: 'Mọi thứ cùng lúc', groups: [
    { kind: 'bill', n: 16, gap: 0.6, at: 0 }, { kind: 'jobless', n: 6, gap: 2.2, at: 2 },
    { kind: 'illness', n: 5, gap: 2.5, at: 5 }, { kind: 'badnews', n: 6, gap: 2, at: 7 },
    { kind: 'anxiety', n: 24, gap: 0.3, at: 12 } ] },
  { name: 'Khủng Hoảng', boss: true, groups: [
    { kind: 'anxiety', n: 16, gap: 0.35, at: 0 }, { kind: 'boss', n: 1, gap: 1, at: 4 },
    { kind: 'jobless', n: 4, gap: 2.5, at: 7 }, { kind: 'illness', n: 3, gap: 3, at: 9 },
    { kind: 'badnews', n: 5, gap: 2.2, at: 12 } ] },
];
