# PROTOTYPE - NOT FOR PRODUCTION
# Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
# Date: 2026-12-25
# godot --headless --path . -s tests/compare.gd: replays every recorded web battle here, move by move, and stops at
# the first number that differs. Exit 0: all the same.
extends SceneTree
const Battle := preload("res://scripts/battle.gd")

func snap(b) -> Dictionary:
	return { seed = b.rng_state, turn = b.turn, phase = b.phase, lk = b.lk, se = b.se, hack = b.hack, scanned = b.scanned, relief = b.relief_used, over = b.over, quest = b.quest,
		u = b.units.map(func(u):
			var i: Dictionary = u.intent
			var t = i.get("target")
			return [u.slot, u.hp, u.shield, u.shield_t, u.taunt, u.guard, u.ward, u.burn, u.weak, u.stun, int(u.acted), int(u.dead), i.get("type", ""), -1 if t == null else t.idx, i.get("row", "")]) }

func differ(a: Dictionary, w: Dictionary) -> String:
	for k in w:
		if k == "seed" and w.over == "win":
			continue # the web game draws for loot once the battle is won; loot is not part of this trial
		if k != "u":
			if a[k] != w[k] and not (a[k] is int and float(a[k]) == float(w[k])):
				return "%s: Godot %s, web %s" % [k, a[k], w[k]]
	for n in w.u.size():
		for f in w.u[n].size():
			var x = a.u[n][f]
			var y = w.u[n][f]
			if (x is String and x != y) or (not x is String and int(x) != int(y)):
				return "unit %d field %d: Godot %s, web %s" % [n, f, x, y]
	return ""

func _init() -> void:
	var games: Array = JSON.parse_string(FileAccess.get_file_as_string("res://tests/golden.json"))
	var steps := 0
	var bad := 0
	for g in games:
		var b = Battle.new()
		b.start(int(g.seed), int(g.lv), g.team)
		var d := differ(snap(b), g.first)
		var n := 0
		while d == "" and n < g.log.size():
			var op: Array = g.log[n].op
			match op[0]:
				"skill": b.skill(b.units[op[1]], op[2], null if op[3] < 0 else b.units[op[3]])
				"sys": b.use_sys(op[1])
				"swap": b.swap(b.units[op[1]], b.units[op[2]])
				"end": b.end_turn()
				"enemy": b.enemy_step()
			b.casts.clear()
			d = differ(snap(b), g.log[n].s)
			n += 1
			steps += 1
		if d != "":
			bad += 1
			if bad <= 5:
				print("DIFF %s seed %d step %d %s: %s" % [g.kind, g.seed, n, g.log[maxi(0, n - 1)].op, d])
	print("%d battles, %d steps compared, %d battles differ" % [games.size(), steps, bad])
	quit(1 if bad else 0)
