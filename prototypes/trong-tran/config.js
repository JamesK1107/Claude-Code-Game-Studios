// PROTOTYPE - NOT FOR PRODUCTION
// Question: đánh nhau giữa đám quái mà mỗi cú đánh là một tiếng trống của bài nhạc thật có làm người chơi thấy mình "vào guồng" với bài hát không?
// Date: 2026-12-18
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
// Which notes and enemies the song has is song-map.js, made by tools/make_map.py from tools/plan.json.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.7, min: 0, max: 1, step: 0.05 },          // master volume
  music_volume: { value: 0.3, min: 0, max: 1, step: 0.05 },     // the song (your MP3); kept low so your drums sit on top
  drum_volume: { value: 1.4, min: 0, max: 2.5, step: 0.05 },    // the player's drums

  // ---- Timing (seconds) -----------------------------------------------------------------
  bpm: { value: 124, min: 80, max: 160, step: 1 },               // only used when song-map.js is missing
  lead_in: { value: 1.5, min: 0, max: 4, step: 0.1 },            // s of count-in clicks before the song starts
  perfect_window: { value: 0.07, min: 0.02, max: 0.12, step: 0.005 }, // ± s around a note for PERFECT
  good_window: { value: 0.15, min: 0.05, max: 0.25, step: 0.005 },    // ± s for GOOD; later than this the note is missed
  input_offset: { value: 0, min: -0.15, max: 0.4, step: 0.005 },     // s this device's delay; the calibration writes it
  calib_taps: { value: 8, min: 4, max: 16, step: 1 },            // taps the calibration averages
  calib_interval: { value: 0.6, min: 0.4, max: 1, step: 0.05 },  // s between calibration clicks

  // ---- Reading the notes ----------------------------------------------------------------
  guide_on: { value: 1, min: 0, max: 1, step: 1 },               // 1 shows approach rings, key badges and danger zones
  ring_beats: { value: 2, min: 1, max: 4, step: 0.5 },           // beats an approach ring takes to close on its enemy
  lane_speed: { value: 300, min: 150, max: 600, step: 10 },      // px/s the notes slide along the bottom lane
  spawn_warn_beats: { value: 1, min: 0.5, max: 4, step: 0.5 },   // beats a portal shows before its enemy steps out
  miss_muffle_hz: { value: 700, min: 200, max: 5000, step: 50 }, // a missed note dulls the song to this, for a beat and a half

  // ---- Score ----------------------------------------------------------------------------
  combo_per_multiplier: { value: 10, min: 2, max: 50, step: 1 }, // combo per +1 score multiplier
  max_multiplier: { value: 4, min: 1, max: 8, step: 1 },
  score_perfect: { value: 100, min: 0, max: 500, step: 10 },
  score_good: { value: 60, min: 0, max: 500, step: 10 },
  score_kill: { value: 150, min: 0, max: 1000, step: 10 },

  // ---- Player ---------------------------------------------------------------------------
  player_hp: { value: 100, min: 10, max: 300, step: 5 },
  heal_perfect: { value: 2, min: 0, max: 10, step: 1 },          // hp back on each PERFECT note (sections heal too: plan.json)
  move_speed: { value: 300, min: 100, max: 600, step: 10 },      // px/s with WASD (optional: notes find their enemy)
  drift_home: { value: 1.2, min: 0, max: 5, step: 0.1 },         // how fast the player eases back to the middle
  attack_reach: { value: 80, min: 40, max: 160, step: 5 },       // px: hits without a lunge inside this
  dash_time: { value: 0.1, min: 0.04, max: 0.3, step: 0.01 },    // s the lunge takes
  counter_stun: { value: 0.8, min: 0.1, max: 3, step: 0.1 },     // s a countered enemy reels
  dodge_dist: { value: 170, min: 40, max: 400, step: 10 },
  dodge_time: { value: 0.16, min: 0.05, max: 0.5, step: 0.01 },
  dodge_invuln: { value: 0.4, min: 0.1, max: 1, step: 0.05 },
  hurt_invuln: { value: 0.5, min: 0.1, max: 2, step: 0.05 },

  // ---- Enemies --------------------------------------------------------------------------
  windup_beats: { value: 2, min: 1, max: 4, step: 0.5 },         // a PHẢN or NÉ note: the enemy winds up this long before it
  enemy_reach: { value: 95, min: 40, max: 200, step: 5 },        // px of the red zone drawn under a winding-up enemy
  bat_speed: { value: 150, min: 40, max: 400, step: 10 },
  bat_dmg: { value: 8, min: 1, max: 40, step: 1 },
  beetle_speed: { value: 100, min: 40, max: 400, step: 10 },
  beetle_dmg: { value: 10, min: 1, max: 40, step: 1 },
  spider_speed: { value: 220, min: 40, max: 500, step: 10 },
  spider_dmg: { value: 8, min: 1, max: 40, step: 1 },            // a missed PHẢN note
  boss_speed: { value: 80, min: 20, max: 300, step: 10 },
  boss_dmg: { value: 18, min: 1, max: 80, step: 1 },             // a missed NÉ note
  boss_slam_radius: { value: 170, min: 60, max: 350, step: 10 },
};
