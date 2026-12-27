// PROTOTYPE - NOT FOR PRODUCTION
// Question: đọc khách bằng cách tìm manh mối rồi tự quyết món mời có làm phần omakase vừa vui vừa khiến người chơi muốn quay lại mỗi ngày không?
// Date: 2026-12-21
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // --- Morning: the fish market (hidden object) ---
  search_items: { value: 6, min: 2, max: 8, step: 1 },        // ingredients on the day's list
  rumors: { value: 2, min: 0, max: 3, step: 1 },              // rumor notes hidden in the market
  rumor_dislike: { value: 1, min: 0, max: 3, step: 1 },       // of those, how many tell a guest's hated flavour (the rest tell a craving)
  cold_day: { value: 3, min: 1, max: 10, step: 1 },           // from this day the market has a cold room tray with the rich fish
  fresh_copies: { value: 3, min: 1, max: 4, step: 1 },       // look-alike fish of one kind in the market; only one is fresh
  fresh_bad: { value: 1, min: 1, max: 3, step: 1 },          // how many of the three signs (eye, gill, flesh) give a stale fish away
  sat_fresh: { value: 4, min: 0, max: 20, step: 1 },         // satisfaction a course of fresh-picked fish adds
  sat_stale: { value: 10, min: 0, max: 30, step: 1 },        // satisfaction a course of stale fish takes
  portions: { value: 5, min: 1, max: 12, step: 1 },           // pieces one found ingredient makes
  hint_cooldown: { value: 20, min: 0, max: 90, step: 5 },     // seconds between market hints
  hint_show: { value: 3, min: 1, max: 8, step: 0.5 },         // seconds a hint ring shows
  zoom: { value: 2, min: 1.5, max: 3, step: 0.5 },            // double-tap zoom in the market
  tam_gift: { value: 15, min: 0, max: 200, step: 5 },         // xu per day Tám leaves when found (times the day)

  // --- Evening: the omakase counter ---
  courses_max: { value: 5, min: 2, max: 7, step: 1 },         // courses per guest from day 3 (day 1: 3, day 2: 4)
  day1_guests: { value: 3, min: 1, max: 6, step: 1 },
  guests_per_day: { value: 6, min: 2, max: 12, step: 1 },
  critic_day: { value: 5, min: 2, max: 10, step: 1 },         // the day the critic comes
  critic_need: { value: 80, min: 40, max: 100, step: 5 },     // satisfaction the critic must reach for the star
  pace_window: { value: 4, min: 1, max: 12, step: 0.5 },      // seconds after chopsticks go down that count as "on the beat"
  eat_secs: { value: 3, min: 1, max: 8, step: 0.5 },          // seconds a guest eats a course
  impatience: { value: 1.5, min: 0, max: 6, step: 0.5 },      // satisfaction lost per second waiting past the beat
  guest_gap: { value: 1.4, min: 0.2, max: 5, step: 0.2 },     // seconds before an empty seat fills
  cut_secs: { value: 1.1, min: 0.4, max: 3, step: 0.1 },      // how long a guest's tasting close-up holds

  // Satisfaction (0 to 100) and what moves it
  sat_start: { value: 25, min: 0, max: 80, step: 5 },
  sat_like: { value: 15, min: 0, max: 50, step: 1 },          // per liked flavour in the dish
  sat_craving: { value: 12, min: 0, max: 50, step: 1 },       // the dish has today's craving
  sat_dislike: { value: 22, min: 0, max: 60, step: 1 },       // per hated flavour in the dish
  sat_neutral: { value: 0, min: 0, max: 20, step: 1 },        // neither liked nor hated
  sat_order: { value: 3, min: 0, max: 20, step: 1 },          // as rich or richer than the last course: light to rich
  sat_pace: { value: 2, min: 0, max: 20, step: 1 },           // served on the beat
  sat_repeat: { value: 10, min: 0, max: 30, step: 1 },         // the same dish twice to one guest
  sat_cap: { value: 85, min: 50, max: 100, step: 5 },         // satisfaction stops here until a dish has the guest's craving (kaiseki: until all but one course fits)
  praise_at: { value: 90, min: 50, max: 100, step: 5 },       // "Khen bếp trưởng!" and a bonus

  // Money
  course_pay: { value: 4, min: 0, max: 50, step: 1 },         // xu a course pays, times 0 (hated) to 3 (loved)
  tip_base: { value: 30, min: 0, max: 300, step: 5 },         // the parting tip at full satisfaction
  vip_mult: { value: 2, min: 1, max: 5, step: 0.5 },
  vip_day: { value: 3, min: 1, max: 10, step: 1 },            // from this day one guest a night is a VIP with a second liked flavour
  rare_mult: { value: 2, min: 1, max: 5, step: 0.5 },         // toro on the menu tonight
  knife_bonus: { value: 3, min: 0, max: 10, step: 1 },        // extra satisfaction per liked flavour, per knife level

  // --- Idle: the cheap conveyor out front ---
  belt_income: { value: 0.4, min: 0, max: 5, step: 0.1 },     // xu/giây at level 1
  belt_step: { value: 0.4, min: 0, max: 5, step: 0.1 },       // xu/giây each level adds
  belt_cost: { value: 40, min: 5, max: 500, step: 5 },        // first upgrade
  belt_growth: { value: 1.6, min: 1.1, max: 3, step: 0.1 },   // each level costs this much more
  knife_cost: { value: 120, min: 10, max: 1000, step: 10 },
  lens_cost: { value: 90, min: 10, max: 1000, step: 10 },
  fridge_cost: { value: 150, min: 10, max: 1000, step: 10 },
  away_rate: { value: 0.5, min: 0, max: 1, step: 0.05 },      // share of the belt earned while the game is closed
  jar_full_secs: { value: 60, min: 10, max: 600, step: 10 },  // seconds of belt income that fill the coin jar's picture to the brim
  walkin_secs: { value: 2.5, min: 0.5, max: 10, step: 0.5 },  // how often a walk-in diner at the belt takes a plate (a coin hops to the jar)
  away_max_hours: { value: 8, min: 1, max: 48, step: 1 },

  // --- Music ---
  music_volume: { value: 0.6, min: 0, max: 1, step: 0.05 },   // background music level, under the master volume

  // --- Restaurant upgrades (night, tab "Quán") ---
  resto_seats_cost: { value: 120, min: 20, max: 1000, step: 10 },  // base cost, Thêm ghế quầy (+1 guest a night)
  resto_decor_cost: { value: 80, min: 20, max: 1000, step: 10 },   // base cost, Trang trí (guests start happier)
  resto_plates_cost: { value: 100, min: 20, max: 1000, step: 10 }, // base cost, Đĩa băng chuyền (belt earns more)
  resto_kitchen_cost: { value: 90, min: 20, max: 1000, step: 10 }, // base cost, Bếp sau (more portions)
  resto_staff_cost: { value: 150, min: 20, max: 1000, step: 10 },  // base cost, Thuê nhân viên (a second waiter, then a dishwasher)
  resto_floor2_cost: { value: 450, min: 50, max: 3000, step: 10 }, // base cost, Phòng riêng kaiseki (each level one more booking an evening)
  kai_courses: { value: 4, min: 2, max: 7, step: 1 },              // courses in a kaiseki set menu (fewer if the tray is short)
  kai_first: { value: 5, min: 0, max: 60, step: 1 },               // seconds before the first booked guest arrives
  kai_gap: { value: 4, min: 0, max: 60, step: 1 },                 // seconds before the next booking, once the booth is cleared
  kai_hit: { value: 8, min: 0, max: 30, step: 1 },                 // satisfaction for a course that fits the menu
  kai_miss: { value: 12, min: 0, max: 40, step: 1 },               // satisfaction lost for one that does not
  kai_pay_mult: { value: 3, min: 1, max: 10, step: 0.5 },          // a fitting course pays this many times a seat course (a miss pays 0.3)
  kai_tip_mult: { value: 2.5, min: 1, max: 10, step: 0.5 },        // the booked guest tips this many times a seat guest
  kai_perfect: { value: 80, min: 0, max: 500, step: 10 },          // coins on top when every course fits
  deco_cost: { value: 70, min: 10, max: 500, step: 5 },            // a decoration costs this times its charm
  charm_pay: { value: 0.04, min: 0, max: 0.3, step: 0.01 },        // each charm point: the booked guest pays this much more
  charm_sat: { value: 0.5, min: 0, max: 5, step: 0.5 },            // each charm point: every guest starts this much happier
  kim_speed: { value: 170, min: 40, max: 400, step: 10 },          // world units a second Kim walks
  staff_speed: { value: 100, min: 20, max: 300, step: 5 },          // world units a second the waiters walk
  guest_walk: { value: 70, min: 20, max: 200, step: 5 },           // world units a second guests walk in and out
  cook_secs: { value: 2.5, min: 0.5, max: 10, step: 0.5 },         // seconds the chef takes over one dish
  clean_secs: { value: 1.5, min: 0.2, max: 6, step: 0.1 },         // seconds a waiter takes to clear a seat
  slide_speed: { value: 120, min: 30, max: 600, step: 10 },       // world units a second a finished plate slides from the chef's board to the pass
  greet_window: { value: 1.5, min: 0, max: 6, step: 0.1 },        // a waiter at the seat within this many seconds of the guest sitting greets them
  greet_sat: { value: 4, min: 0, max: 20, step: 1 },              // satisfaction a guest gains from being shown to the seat
  drink_chance: { value: 0.5, min: 0, max: 1, step: 0.05 },       // chance a guest raises a cup during each course
  pour_secs: { value: 1.2, min: 0.2, max: 5, step: 0.1 },         // seconds a waiter takes to pour
  drink_sat: { value: 5, min: 0, max: 20, step: 1 },              // satisfaction from a poured cup
  drink_tip: { value: 2, min: 0, max: 20, step: 1 },              // coins for each cup poured
  thirst_secs: { value: 7, min: 2, max: 20, step: 0.5 },          // seconds a raised cup waits before the guest gives up
  drink_miss: { value: 6, min: 0, max: 30, step: 1 },             // satisfaction lost when nobody pours
  food_wait: { value: 9, min: 2, max: 30, step: 0.5 },             // seconds an ordered guest waits for the dish before getting cross
  boost_mult: { value: 1.6, min: 1, max: 3, step: 0.1 },           // how much faster someone works when Kim hurries them
  boost_secs: { value: 5, min: 1, max: 20, step: 1 },              // how long the hurry lasts
  boost_cd: { value: 12, min: 2, max: 60, step: 1 },               // seconds before the same person can be hurried again
  menu_unlock_cost: { value: 90, min: 10, max: 1000, step: 10 },   // a new dish (times its shop factor 1-4.5)
  menu_stock: { value: 4, min: 1, max: 20, step: 1 },              // portions of a bought dish delivered each evening
  dish_up_cost: { value: 35, min: 5, max: 500, step: 5 },          // a dish level, times its weight
  dish_up_growth: { value: 1.7, min: 1.1, max: 3, step: 0.1 },
  dish_max: { value: 5, min: 1, max: 10, step: 1 },
  dish_lv_pay: { value: 0.25, min: 0, max: 1, step: 0.05 },        // course pay per dish level
  dish_lv_sat: { value: 2, min: 0, max: 10, step: 1 },             // guest happiness per dish level, when the dish suits the guest
  train_cost: { value: 50, min: 5, max: 500, step: 5 },            // a crew level (chefs cost 1.3x)
  train_growth: { value: 1.8, min: 1.1, max: 3, step: 0.1 },
  tam_rookie: { value: 0.75, min: 0.3, max: 1, step: 0.05 },        // Tam-kun's cooking speed before level 3
  party_day: { value: 2, min: 1, max: 10, step: 1 },               // the first day with a party order
  party_reward: { value: 12, min: 1, max: 100, step: 1 },          // coins per dish of the order (grows with the day)
  iz_open_cost: { value: 400, min: 10, max: 5000, step: 10 },     // opening the izakaya
  iz_up_cost: { value: 120, min: 10, max: 2000, step: 10 },        // an izakaya upgrade (grows like the shop's)
  iz_idle: { value: 0.3, min: 0, max: 5, step: 0.1 },              // coins a second the izakaya adds to the jar
  iz_secs: { value: 40, min: 10, max: 120, step: 5 },              // the late shift
  iz_patience: { value: 7, min: 2, max: 20, step: 0.5 },           // seconds a drinker waits for an order
  iz_pay: { value: 6, min: 1, max: 50, step: 1 },                  // coins for a beer (snacks pay more)
  auto_day: { value: 2, min: 1, max: 10, step: 1 },               // the first day the AUTO switch works
  auto_delay: { value: 1.2, min: 0, max: 6, step: 0.2 },           // seconds a guest waits before auto Kim orders for them
  auto_critic: { value: 4, min: 0, max: 20, step: 0.5 },           // seconds AUTO leaves the critic to the player; a critic AUTO served gives no star
  resto_growth: { value: 1.8, min: 1.1, max: 3, step: 0.1 },       // each level costs this much more
  decor_sat: { value: 4, min: 0, max: 20, step: 1 },               // start satisfaction per decor level
  plates_mult: { value: 0.25, min: 0, max: 1, step: 0.05 },        // belt income share per plates level
  kitchen_portions: { value: 1, min: 0, max: 4, step: 1 },         // extra portions per found ingredient, per kitchen level

  // --- In-game advertising (night, tab "Quảng cáo") ---
  ads_day: { value: 2, min: 1, max: 10, step: 1 },             // first day ads can be bought
  ad_day_scale: { value: 0.15, min: 0, max: 1, step: 0.05 },   // ad cost growth per day
  flyer_cost: { value: 30, min: 0, max: 500, step: 5 },
  flyer_min: { value: 20, min: 5, max: 120, step: 5 },         // minutes of belt time the flyer boost lasts
  flyer_mult: { value: 2, min: 1, max: 5, step: 0.25 },        // belt income multiplier while it lasts
  banner_cost: { value: 90, min: 0, max: 1000, step: 10 },
  banner_days: { value: 3, min: 1, max: 7, step: 1 },          // days the banner brings one more guest each evening

  // --- Retention ---
  login_base: { value: 20, min: 0, max: 200, step: 5 },        // daily gift: xu times the streak day (1..7); a missed day pauses, never resets
  goal_reward: { value: 25, min: 0, max: 300, step: 5 },       // xu per daily goal, times sqrt(day)
  goals_per_day: { value: 3, min: 1, max: 5, step: 1 },
  tet_gift_mult: { value: 2, min: 1, max: 5, step: 0.5 },      // Tết (20/1 to 20/2): daily gift multiplier
  tet_lixi: { value: 10, min: 0, max: 100, step: 5 },          // Tết: lucky money each guest leaves on the way out
  incident_day: { value: 3, min: 1, max: 20, step: 1 },         // the first evening with trouble on the floor
  incident_max: { value: 2, min: 0, max: 4, step: 1 },          // most troubles in one evening
  incident_first: { value: 15, min: 2, max: 90, step: 1 },      // seconds into the evening before the first (plus up to 15)
  incident_gap: { value: 30, min: 5, max: 120, step: 1 },       // seconds between troubles (plus up to 15)
  incident_reward: { value: 8, min: 0, max: 100, step: 1 },     // xu for putting one right
  fire_burn: { value: 12, min: 3, max: 60, step: 1 },           // seconds a fire takes to burn the dish on the stove
  fire_out: { value: 25, min: 5, max: 120, step: 1 },           // seconds before a fire nobody tends dies down by itself
  fire_sat: { value: 10, min: 0, max: 50, step: 1 },            // satisfaction the waiting guest loses to a burnt dish
  cat_speed: { value: 16, min: 4, max: 60, step: 1 },           // world units a second the cat creeps toward the pass
  dark_drain: { value: 1.2, min: 0, max: 10, step: 0.1 },       // satisfaction a second each waiting guest loses in the dark
  spill_slow: { value: 0.35, min: 0.1, max: 1, step: 0.05 },    // walking speed over spilt tea
  auto_hit: { value: 0.5, min: 0.1, max: 3, step: 0.05 },       // seconds between AUTO's taps on a trouble
};
