// PROTOTYPE - NOT FOR PRODUCTION
// Question: tìm đồ để mở khóa và nâng cấp quán idle có làm người chơi muốn quay lại game nhiều lần không?
// Date: 2026-12-20
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // --- Idle: the restaurant's income (coins per second) ---
  base_income: { value: 1.2, min: 0, max: 10, step: 0.1 },        // xu/giây the bare conveyor earns
  tap_value: { value: 3, min: 1, max: 50, step: 1 },              // xu per tapped plate, at least
  tap_income_frac: { value: 0.25, min: 0, max: 2, step: 0.05 },   // a tap pays this many seconds of income, when that is more
  cost_growth: { value: 1.15, min: 1.01, max: 1.5, step: 0.01 },  // each helper costs this much more than the last

  // The four helpers, one per area: first cost (xu) and xu/giây each
  s0_cost: { value: 50, min: 5, max: 500, step: 5 },        // Đầu bếp sushi (conveyor, open from the start)
  s0_rate: { value: 1, min: 0.1, max: 20, step: 0.1 },
  s1_cost: { value: 400, min: 50, max: 5000, step: 50 },    // Phụ bếp nấu miso (after the kitchen)
  s1_rate: { value: 8, min: 1, max: 100, step: 1 },
  s2_cost: { value: 5000, min: 500, max: 50000, step: 500 }, // Người giao cá (after the storeroom)
  s2_rate: { value: 50, min: 5, max: 1000, step: 5 },
  s3_cost: { value: 60000, min: 5000, max: 500000, step: 5000 }, // Phục vụ phòng tiệc (after the tatami room)
  s3_rate: { value: 400, min: 50, max: 5000, step: 50 },

  // Milestones: owning this many of one helper multiplies that helper's output
  mile_1: { value: 10, min: 2, max: 50, step: 1 },
  mile_2: { value: 25, min: 5, max: 100, step: 1 },
  mile_3: { value: 50, min: 10, max: 200, step: 1 },
  mile_mult: { value: 2, min: 1, max: 5, step: 0.5 },

  // --- Rooms to clean (the hidden-object half) ---
  room1_cost: { value: 80, min: 0, max: 1000, step: 10 },       // xu to start cleaning the kitchen
  room2_cost: { value: 1000, min: 100, max: 20000, step: 100 },  // the storeroom
  room3_cost: { value: 15000, min: 1000, max: 200000, step: 1000 }, // the tatami room
  room_mult: { value: 2, min: 1, max: 5, step: 0.5 },           // each clean room multiplies the whole shop
  grand_cost: { value: 250000, min: 10000, max: 5000000, step: 10000 }, // the Grand Opening sign: the goal

  // --- Search help ---
  hint_cooldown: { value: 30, min: 0, max: 120, step: 5 },  // seconds between hints
  hint_show: { value: 3.5, min: 1, max: 10, step: 0.5 },    // seconds a hint glows
  zoom_max: { value: 2.6, min: 1, max: 4, step: 0.1 },      // most zoom in a room, times the fit

  // --- Forgotten items (tips) ---
  forgot_min: { value: 60, min: 10, max: 600, step: 10 },   // seconds before a guest forgets something, at least
  forgot_max: { value: 120, min: 20, max: 900, step: 10 },  // at most
  forgot_tip_secs: { value: 60, min: 5, max: 600, step: 5 },// the tip is this many seconds of income
  forgot_tip_min: { value: 50, min: 0, max: 1000, step: 10 },

  // --- Away earnings ---
  away_rate: { value: 0.5, min: 0, max: 1, step: 0.05 },    // share of income earned while the game is closed
  away_max_hours: { value: 8, min: 1, max: 48, step: 1 },

  // --- Omakase counter (the serving part): a short shift, then a rest ---
  oma_secs: { value: 60, min: 20, max: 180, step: 5 },            // seconds a shift lasts
  oma_cooldown: { value: 120, min: 0, max: 900, step: 10 },      // seconds before the counter opens again
  oma_patience: { value: 14, min: 4, max: 40, step: 1 },         // seconds a guest waits for a dish
  oma_arrive: { value: 1.6, min: 0.3, max: 6, step: 0.1 },       // seconds, about, before an empty seat fills
  oma_orders: { value: 2, min: 1, max: 5, step: 1 },             // dishes a guest eats before leaving
  oma_stock: { value: 3, min: 1, max: 8, step: 1 },              // pieces each tray holds
  oma_make: { value: 2.2, min: 0.3, max: 8, step: 0.1 },         // seconds to make one piece
  oma_make_per_chef: { value: 0.08, min: 0, max: 0.5, step: 0.01 }, // each sushi chef hired (up to 10) makes it this much faster
  oma_pay_secs: { value: 4, min: 0.5, max: 30, step: 0.5 },      // a served dish pays this many seconds of shop income
  oma_pay_min: { value: 15, min: 0, max: 500, step: 5 },         // xu a dish pays, at least
  oma_tea_pay: { value: 0.3, min: 0, max: 2, step: 0.05 },       // a tea refill pays this share of a dish
  oma_tea_secs: { value: 16, min: 4, max: 60, step: 1 },         // seconds a cup of tea lasts
  oma_combo_step: { value: 0.25, min: 0, max: 1, step: 0.05 },   // each right dish in a row adds this to the pay
  oma_combo_max: { value: 3, min: 1, max: 6, step: 0.5 },        // the most the combo multiplies
  oma_vip_every: { value: 4, min: 2, max: 10, step: 1 },         // after the tatami room: one guest in this many is a VIP
  oma_vip_mult: { value: 3, min: 1, max: 10, step: 0.5 },        // a VIP pays this many times more

  // --- Feel ---
  belt_speed: { value: 55, min: 10, max: 200, step: 5 },    // px/giây the plates travel
  eat_every: { value: 1.4, min: 0.3, max: 5, step: 0.1 },   // seconds between guests' coin pops
};
