// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Every tuning value lives here, each with value, min, max and step. The game reads them live.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  enemy_hp_mult: { value: 1, min: 0.5, max: 2.5, step: 0.05 },
  enemy_atk_mult: { value: 1, min: 0.5, max: 2.5, step: 0.05 },
  stage1_power: { value: 0.6, min: 0.3, max: 2, step: 0.05 },
  stage2_power: { value: 0.9, min: 0.5, max: 2.5, step: 0.05 },
  stage3_power: { value: 1.3, min: 0.8, max: 3, step: 0.05 },
  stage4_power: { value: 2.6, min: 0.8, max: 3, step: 0.05 },
  lythong_power: { value: 1.7, min: 0.8, max: 3, step: 0.05 },
  train_power: { value: 0.75, min: 0.4, max: 2, step: 0.05 },
  boss_charge_every: { value: 3, min: 2, max: 6, step: 1 }, // boss turns
  boss_swallow_mult: { value: 1.6, min: 1, max: 3, step: 0.1 },
  team_max: { value: 6, min: 3, max: 7, step: 1 }, // heroes in battle, Lạc Quân included
  summon_cost: { value: 100, min: 50, max: 300, step: 10 },
  pity_pulls: { value: 4, min: 2, max: 10, step: 1 }, // pulls before a chosen summon
  realm2_cost: { value: 120, min: 40, max: 400, step: 10 }, // tu vi
  realm3_cost: { value: 200, min: 80, max: 600, step: 10 },
  realm2_mult: { value: 1.45, min: 1.1, max: 2, step: 0.05 },
  realm3_mult: { value: 2.05, min: 1.4, max: 3, step: 0.05 },
  star_bonus: { value: 0.1, min: 0, max: 0.3, step: 0.01 },
  vantrieu_bonus: { value: 0.05, min: 0, max: 0.3, step: 0.01 }, // damage per cleared stage
  turn_delay: { value: 0.55, min: 0.15, max: 1.5, step: 0.05 }, // seconds
  // Chương 1
  ch1_power_base: { value: 0.6, min: 0.3, max: 1.2, step: 0.05 }, // enemy power next to the city
  ch1_power_step: { value: 0.11, min: 0.02, max: 0.2, step: 0.01 }, // added per column east
  ch1_threat_step: { value: 0.15, min: 0, max: 0.3, step: 0.01 }, // added every 12 months
  ch1_threat_years: { value: 5, min: 1, max: 10, step: 1 }, // threat stops growing after this
  ch1_deadline: { value: 36, min: 24, max: 96, step: 4 }, // month the boss enrages
  ch1_rage_power: { value: 0.6, min: 0, max: 1, step: 0.05 }, // boss power added once it enrages
  ch1_respawn: { value: 3, min: 0, max: 8, step: 1 }, // new yêu tiles every 12 months
  ch1_linh_tuvi: { value: 45, min: 10, max: 120, step: 5 },
  ch1_rest_tuvi: { value: 20, min: 5, max: 60, step: 5 },
  ch1_book_chance: { value: 0.3, min: 0, max: 1, step: 0.05 },
  ch1_kiep1: { value: 1, min: 0.4, max: 2, step: 0.05 },
  ch1_kiep2: { value: 1.35, min: 0.6, max: 2.5, step: 0.05 },
  quick_uses_skills: { value: 0, min: 0, max: 1, step: 1 }, // 1: Đánh nhanh and auto use skills
};
