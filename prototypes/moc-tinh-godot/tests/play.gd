# PROTOTYPE - NOT FOR PRODUCTION
# Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
# Date: 2026-12-25
# Plays with real mouse and key events and checks what the battle did. Needs a window:
#   Godot_console --path . --fixed-fps 60 --disable-vsync -s tests/play.gd -- seed=7
extends SceneTree
var m
var bad := 0

func check(what: String, ok: bool) -> void:
	print(("ok   " if ok else "FAIL ") + what)
	bad += 0 if ok else 1

func key(k: int) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.pressed = down
		Input.parse_input_event(e)
	await wait(2)

func click(p: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.position = root.get_final_transform() * p
		e.global_position = e.position
		e.pressed = down
		Input.parse_input_event(e)
	await wait(2)

func wait(n: int) -> void:
	for i in n:
		await process_frame

func calm() -> void:
	for i in 3000:
		await process_frame
		if not m.stage.busy() and (m.battle.phase == "player" or m.battle.over != ""):
			return

func _initialize() -> void:
	m = load("res://main.tscn").instantiate()
	root.add_child(m)
	run()

func run() -> void:
	await wait(5)
	await calm()
	var b = m.battle
	check("starts with slot 1 selected, 4 linh khí", m.stage.selected.slot == 0 and b.lk == 4)
	await key(KEY_W)
	check("W asks for a target", m.pending == "roi" and m.stage.targets.size() > 0)
	await key(KEY_ESCAPE)
	check("Esc cancels", m.pending == "" and b.lk == 4)
	await click(Vector2(660, 616)) # second skill panel
	check("clicking the skill panel asks for a target", m.pending == "roi")
	var moc = b.units.filter(func(u): return u.key == "moc")[0]
	await click(Vector2(810, 200))
	check("clicking Mộc Tinh strikes it and spends 2", moc.hp < 900 and b.lk == 2 and m.stage.busy())
	check("the next one is selected", m.stage.selected.key == "sontinh")
	await calm()
	await key(KEY_E)
	check("too dear: refused, nothing spent", b.lk == 2 and m.pending == "" and not m.stage.selected.acted)
	await key(KEY_W)
	check("a skill without target goes off at once", b.lk == 1 and b.units.any(func(u): return u.shield > 0))
	await key(KEY_4)
	check("4 selects slot 4", m.stage.selected.slot == 3)
	await key(KEY_Q)
	await key(KEY_TAB)
	check("Tab moves the target", m.stage.cursor == 1)
	var before: int = b.units.filter(func(u): return u.side == "enemy").reduce(func(a, u): return a + u.hp, 0)
	await key(KEY_ENTER)
	check("Enter strikes", b.units.filter(func(u): return u.side == "enemy").reduce(func(a, u): return a + u.hp, 0) < before)
	await calm()
	await click(Vector2(340, 687)) # Z
	check("scan by mouse", b.scanned and b.se == 0)
	await key(KEY_X)
	check("no energy for a swap", not m.swapping)
	await key(KEY_SPACE)
	check("Space ends the turn", b.phase == "enemy")
	await key(KEY_Q)
	check("keys do nothing in the enemy's turn", b.phase == "enemy" and m.pending == "")
	await calm()
	check("the turn comes back", b.turn == 2 and b.phase == "player")
	await key(KEY_X)
	await click(Vector2(470, 200))
	await click(Vector2(470, 440))
	check("swap by mouse", b.units.filter(func(u): return u.key == "giong")[0].slot == 1)
	await calm()
	for i in 60: # to the end, ending turns only: the party falls
		if b.over != "":
			break
		await key(KEY_SPACE)
		await calm()
	check("a lost battle ends (%s, turn %d)" % [b.over, b.turn], b.over == "lose")
	for s in m.stage.units:
		if s.v.hp != s.u.hp or s.v.dead != s.u.dead:
			check("picture agrees with the rules for " + s.u.name, false)
	await wait(90)
	await click(Vector2(640, 415))
	check("the button starts a new battle", m.battle != b and m.battle.turn == 1 and m.battle.over == "")
	print("%d failed" % bad)
	quit(1 if bad else 0)
