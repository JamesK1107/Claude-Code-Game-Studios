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
  stage4_power: { value: 4.45, min: 0.8, max: 20, step: 0.05 },
  lythong_power: { value: 1.7, min: 0.8, max: 3, step: 0.05 },
  train_power: { value: 0.75, min: 0.4, max: 2, step: 0.05 },
  boss_hp_mult: { value: 2, min: 0.2, max: 10, step: 0.1 }, // Chằn Tinh's health only
  boss_charge_grow: { value: 0.75, min: 0, max: 1.5, step: 0.05 }, // boss attack added at every charge, cut or not
  boss_charge_every: { value: 3, min: 2, max: 6, step: 1 }, // boss turns
  boss_swallow_mult: { value: 1.2, min: 1, max: 3, step: 0.1 },
  team_max: { value: 6, min: 3, max: 7, step: 1 }, // heroes in battle, Lạc Quân included
  summon_cost: { value: 100, min: 50, max: 300, step: 10 },
  pity_pulls: { value: 8, min: 2, max: 12, step: 1 }, // pulls before a chosen summon
  realm2_cost: { value: 280, min: 40, max: 400, step: 10 }, // tu vi
  realm3_cost: { value: 580, min: 80, max: 1000, step: 10 },
  realm2_mult: { value: 1.45, min: 1.1, max: 2, step: 0.05 },
  realm3_mult: { value: 2.05, min: 1.4, max: 3, step: 0.05 },
  star_bonus: { value: 0.1, min: 0, max: 0.3, step: 0.01 },
  vantrieu_bonus: { value: 0.05, min: 0, max: 0.3, step: 0.01 }, // damage per cleared stage
  turn_delay: { value: 0.85, min: 0.15, max: 1.5, step: 0.05 }, // seconds
  // Chương 1
  ch1_power_base: { value: 0.7, min: 0.3, max: 1.2, step: 0.05 }, // enemy power next to the city
  ch1_power_step: { value: 0.18, min: 0.02, max: 0.2, step: 0.01 }, // added per column east
  ch1_threat_step: { value: 0.25, min: 0, max: 0.3, step: 0.01 }, // added every 12 months
  ch1_threat_years: { value: 5, min: 1, max: 10, step: 1 }, // threat stops growing after this
  hoi_step: { value: 0.25, min: 0, max: 1, step: 0.05 }, // depth added per column inside an area
  defeat_months: { value: 3, min: 0, max: 12, step: 1 }, // months lost after a defeat
  loss_ease_step: { value: 0.15, min: 0, max: 0.5, step: 0.05 }, // enemies on a tile weaken by this after each loss there (not the boss)
  loss_ease_max: { value: 0.45, min: 0, max: 0.8, step: 0.05 },
  ch1_deadline: { value: 48, min: 24, max: 96, step: 4 }, // month the boss enrages
  ch1_rage_power: { value: 0.6, min: 0, max: 1, step: 0.05 }, // boss power added once it enrages
  ch1_respawn: { value: 3, min: 0, max: 8, step: 1 }, // new yêu tiles every 12 months
  ch1_points_mult: { value: 0.6, min: 0.2, max: 2, step: 0.05 }, // summon points won in map battles
  ch1_linh_tuvi: { value: 45, min: 10, max: 120, step: 5 },
  ch1_rest_tuvi: { value: 20, min: 5, max: 60, step: 5 },
  ch1_book_chance: { value: 0.3, min: 0, max: 1, step: 0.05 },
  ch1_kiep1: { value: 1.2, min: 0.4, max: 2, step: 0.05 },
  ch1_kiep2: { value: 1.6, min: 0.6, max: 2.5, step: 0.05 },
  quick_uses_skills: { value: 0, min: 0, max: 1, step: 1 }, // 1: Đánh nhanh and auto use skills
  // Mốc A: hảo cảm, phẩm, triệu hồi, thương thế, trang bị
  hao_floor: { value: 0.6, min: 0.3, max: 1, step: 0.05 }, // stat factor at 0 affinity
  hao_new: { value: 30, min: 0, max: 100, step: 5 },
  hao_tiendung: { value: 50, min: 0, max: 100, step: 5 },
  hao_win: { value: 3, min: 0, max: 20, step: 1 },
  hao_wish: { value: 40, min: 0, max: 100, step: 5 },
  hao_dup: { value: 10, min: 0, max: 50, step: 5 },
  tier_ssr: { value: 1.25, min: 1, max: 1.8, step: 0.05 }, // HP, attack, defence
  tier_sr: { value: 1.1, min: 1, max: 1.5, step: 0.05 },
  tier_r: { value: 1, min: 0.8, max: 1.3, step: 0.05 },
  ssr_r1: { value: 0, min: 0, max: 0.5, step: 0.01 }, // pull odds by realm 1..3; R is the rest
  sr_r1: { value: 0.3, min: 0, max: 1, step: 0.01 },
  ssr_r2: { value: 0.08, min: 0, max: 0.5, step: 0.01 },
  sr_r2: { value: 0.4, min: 0, max: 1, step: 0.01 },
  ssr_r3: { value: 0.15, min: 0, max: 0.5, step: 0.01 },
  sr_r3: { value: 0.45, min: 0, max: 1, step: 0.01 },
  offer_weight: { value: 2, min: 1, max: 5, step: 0.5 }, // weight of the offered group inside a tier
  wish_rice_cost: { value: 80, min: 20, max: 200, step: 10 }, // Thánh Gióng's wish
  hurt_revive: { value: 0.3, min: 0.05, max: 1, step: 0.05 },
  hurt_rest_heal: { value: 0.5, min: 0.1, max: 1, step: 0.05 }, // per rest
  hurt_dan_cost: { value: 60, min: 10, max: 200, step: 10 },
  hurt_dan_heal: { value: 0.5, min: 0.1, max: 1, step: 0.05 },
  gear_giong_sweep: { value: 0.5, min: 0, max: 1.5, step: 0.05 },
  gear_giong_rage: { value: 25, min: 0, max: 100, step: 5 }, // Thánh Gióng vào trận có sẵn nộ
  gear_moc_voi: { value: 0.15, min: 0, max: 0.6, step: 0.05 }, // Dã Tượng chịu ít sát thương hơn khi khiêu khích
  gear_trong_rage: { value: 20, min: 0, max: 100, step: 5 }, // Cóc Tía vào trận có sẵn nộ
  coctia_weaken: { value: 0.15, min: 0, max: 0.6, step: 0.05 }, // Nghiến Răng Gọi Mưa: địch giảm công
  long_fight_round: { value: 20, min: 5, max: 60, step: 1 }, // sau vòng này sát thương hai bên tăng dần
  long_fight_step: { value: 0.15, min: 0, max: 1, step: 0.05 }, // mỗi vòng thêm
  giong_cut_hao: { value: 70, min: 0, max: 100, step: 5 }, // Thánh Gióng's affinity needed to cancel the swallow
  giong_cut_weak: { value: 0.5, min: 0, max: 1, step: 0.05 }, // swallow damage left when his affinity is lower
  giong_free_realm: { value: 3, min: 2, max: 3, step: 1 }, // cảnh giới phá ấn Thánh Gióng
  gear_thd_atk: { value: 0.1, min: 0, max: 0.5, step: 0.01 },
  gear_thd_turns: { value: 3, min: 1, max: 6, step: 1 },
  gear_trieu_pierce: { value: 0.25, min: 0, max: 1, step: 0.05 },
  gear_quy_shield: { value: 0.2, min: 0, max: 1, step: 0.05 },
  gear_dung_heal: { value: 0.2, min: 0, max: 1, step: 0.05 },
  gear_nghe_shield: { value: 0.15, min: 0, max: 0.6, step: 0.05 },
};
