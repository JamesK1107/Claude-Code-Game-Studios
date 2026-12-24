# PROTOTYPE - NOT FOR PRODUCTION
# Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
# Date: 2026-12-25
# Puts the battle together and takes the player's hand: same keys as the web game.
# After "--": seed=N · demo=N plays recorded battle N by itself · shots=DIR saves pictures at the moments in
# tests/shots.json · fps measures frame times during the demo and quits.
extends Node2D
const Battle := preload("res://scripts/battle.gd")
const Stage := preload("res://scripts/stage.gd")
const Hud := preload("res://scripts/hud.gd")
const TEAM := ["giong", "sontinh", "chudt"]

var battle
var stage
var hud
var pending := ""
var swapping := false
var swap_a = null
var over_t := 0.0
var _view: SubViewportContainer
var _pause := 0.0
var _args := {}
var _demo: Array = []
var _step := 0
var _shots: Array = []
var _shot_t := 0.0
var _times: PackedFloat32Array = []
var _warm := 0


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var p := a.split("=")
		_args[p[0]] = p[1] if p.size() > 1 else ""
	if _args.has("shots"):
		_shots = JSON.parse_string(FileAccess.get_file_as_string("res://tests/shots.json"))
	if _args.has("fps") or _args.has("shots"):
		DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	restart()

func restart() -> void:
	if _view:
		_view.queue_free()
		hud.queue_free()
	pending = ""
	swapping = false
	swap_a = null
	over_t = 0.0
	_pause = 1.0
	battle = Battle.new()
	var team: Array = TEAM
	var lv := 3
	var sd := int(_args.seed) if _args.has("seed") else int(Time.get_unix_time_from_system()) & 0xFFFFFF
	if _args.has("demo"):
		var g: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://tests/demo.json"))
		team = g.team
		lv = int(g.lv)
		sd = int(g.seed)
		_demo = g.log
		_step = 0
	battle.start(sd, lv, team)
	_view = SubViewportContainer.new()
	_view.stretch = true
	_view.stretch_shrink = 4
	_view.size = Vector2(1280, 720)
	_view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_view.material = ShaderMaterial.new()
	_view.material.shader = load("res://scripts/screen.gdshader")
	var vp := SubViewport.new()
	vp.size = Vector2i(320, 180)
	vp.own_world_3d = true
	vp.use_hdr_2d = true
	vp.snap_2d_transforms_to_pixel = true
	vp.canvas_item_default_texture_filter = Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST
	_view.add_child(vp)
	add_child(_view)
	stage = Stage.new()
	vp.add_child(stage)
	stage.setup(battle)
	stage.hit_stop = battle.tune.fxHitStop
	hud = Hud.new()
	add_child(hud)
	hud.battle = battle
	hud.stage = stage
	hud.main = self
	stage.on_say = hud.say
	hud.say("Nhiệm vụ oái oăm: Quét Mộc Tinh lúc nó đang gồng chiêu.")
	stage.take_casts()
	_select_next()


func _process(dt: float) -> void:
	if _args.has("trace") and Engine.get_process_frames() % 30 == 0:
		printerr("frame %d, %d ms, step %d, casts %s, pause %.2f" % [Engine.get_process_frames(), Time.get_ticks_msec(), _step, stage.casts.map(func(k): return [k.id, k.t]), _pause])
	dt = minf(dt, 0.05)
	stage.take_casts()
	stage.advance(dt)
	hud.advance(dt)
	stage.targets = battle.valid_targets(pending) if pending != "" else []
	if _args.has("fps"):
		_measure()
	if _args.has("shots"):
		_shoot(dt)
	if stage.busy():
		_pause = 0.3 if _step else 1.0
		return
	if battle.over != "":
		over_t += dt
		if over_t > 4 and _args.has("shots"):
			get_tree().quit() # a moment that never came
		return
	_pause -= dt
	if _pause > 0:
		return
	if _args.has("demo"):
		if _step < _demo.size():
			_play_step(_demo[_step].op)
			_step += 1
			_shot_t = 0.0
	elif battle.phase == "enemy":
		battle.enemy_step()
		if battle.phase == "player":
			_select_next()

func _play_step(op: Array) -> void:
	match op[0]:
		"skill": battle.skill(battle.units[op[1]], op[2], null if op[3] < 0 else battle.units[op[3]])
		"sys": battle.use_sys(op[1])
		"swap": battle.swap(battle.units[op[1]], battle.units[op[2]])
		"end": battle.end_turn()
		"enemy": battle.enemy_step()
	_select_next()

func _select_next() -> void:
	pending = ""
	stage.cursor = 0
	var l: Array = battle.allies().filter(func(u): return not u.dead and not u.acted)
	l.sort_custom(func(a, b): return a.slot < b.slot)
	stage.selected = null if l.is_empty() or battle.phase != "player" else l[0]


# ---- The player's hand ---------------------------------------------------------------------------------
func _mine() -> bool:
	return battle.phase == "player" and battle.over == "" and not _args.has("demo")

func click_unit(u) -> void:
	if not _mine():
		return
	if swapping:
		if u.side != "ally" or u.key == "host":
			return
		if swap_a == null:
			swap_a = u
		elif swap_a == u:
			swap_a = null
		else:
			battle.swap(swap_a, u)
			swapping = false
			swap_a = null
	elif pending != "" and u in battle.valid_targets(pending):
		battle.skill(stage.selected, pending, u)
		_select_next()
	elif u.side == "ally" and not u.dead and not u.acted:
		stage.selected = u
		pending = ""

func choose_skill(i: int) -> void:
	var u = stage.selected
	if not _mine() or u == null or i >= battle.DATA.heroes[u.key].skills.size():
		return
	var id: String = battle.DATA.heroes[u.key].skills[i]
	swapping = false
	if not battle.can_use(u, id):
		hud.lk_flash = 0.8
		hud.say("Thiếu Linh khí. Cần %d, đội còn %d. Dùng chung mà, chia nhau mà xài." % [battle.DATA.skills[id].cost, battle.lk])
	elif battle.DATA.skills[id].target == "none":
		battle.skill(u, id, null)
		_select_next()
	else:
		pending = id
		stage.cursor = 0

func choose_sys(id: String) -> void:
	if not _mine():
		return
	if not battle.can_sys(id):
		hud.say("Ký chủ gục rồi, tôi mất kết nối. Tự lo nhé." if battle.host().dead else "Gói cứu trợ mỗi trận một lần. Khuyến mãi chứ có phải từ thiện đâu." if id == "relief" and battle.relief_used else "Năng lượng Hệ thống thiếu. Mỗi lượt tôi sạc 1, làm nhiệm vụ thì sạc nhanh.")
	elif id == "swap":
		swapping = true
		swap_a = null
		pending = ""
	else:
		battle.use_sys(id)

func finish_turn() -> void:
	if _mine():
		swapping = false
		battle.end_turn()
		_select_next()

func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		hud.click(e.position)
	if not (e is InputEventKey and e.pressed and not e.echo):
		return
	if battle.over != "":
		if over_t > 0.8 and e.keycode in [KEY_ENTER, KEY_SPACE, KEY_R]:
			restart()
		return
	var tg: Array = battle.valid_targets(pending) if pending != "" else []
	match e.keycode:
		KEY_1, KEY_2, KEY_3, KEY_4:
			for u in battle.allies():
				if u.slot == e.keycode - KEY_1:
					click_unit(u)
		KEY_Q: choose_skill(0)
		KEY_W: choose_skill(1)
		KEY_E: choose_skill(2)
		KEY_Z: choose_sys("scan")
		KEY_X: choose_sys("swap")
		KEY_C: choose_sys("hack")
		KEY_V: choose_sys("relief")
		KEY_TAB, KEY_RIGHT, KEY_DOWN: stage.cursor += 1
		KEY_LEFT, KEY_UP: stage.cursor = maxi(0, stage.cursor + tg.size() - 1)
		KEY_ENTER:
			if not tg.is_empty():
				click_unit(tg[stage.cursor % tg.size()])
			else:
				choose_skill(0)
		KEY_ESCAPE:
			pending = ""
			swapping = false
		KEY_SPACE: finish_turn()


# ---- Checks ---------------------------------------------------------------------------------------------
func _shoot(dt: float) -> void: # { step: moves played before it, t: seconds into the move, name }
	_shot_t += dt
	for s in _shots.duplicate():
		if _step == int(s.step) and _shot_t >= s.t:
			_shots.erase(s)
			_save(s.name, _shots.is_empty())

func _save(name_: String, last: bool) -> void:
	RenderingServer.force_draw(false) # now, even when another window covers this one
	print("shot ", name_, " ", error_string(get_viewport().get_texture().get_image().save_png("%s/%s.png" % [_args.shots, name_])))
	if last:
		get_tree().quit()

func _measure() -> void:
	_warm += 1
	if _warm > 60 and (_args.fps == "" or _times.size() < int(_args.fps)):
		_times.append(get_process_delta_time() * 1000.0)
	if _times.size() and ((battle.over != "" and over_t > 1.0) or (_args.fps != "" and _times.size() >= int(_args.fps))):
		_times.sort()
		var sum := 0.0
		for t in _times:
			sum += t
		var n := _times.size()
		print("%s · %s · %d frames: average %.2f ms (%.0f fps), 99%% of frames under %.2f ms, slowest %.2f ms, over 16.7 ms: %d" % [RenderingServer.get_video_adapter_name(), DisplayServer.window_get_size(), n, sum / n, 1000.0 * n / sum, _times[int(n * 0.99)], _times[n - 1], Array(_times).filter(func(t): return t > 16.7).size()])
		get_tree().quit()
