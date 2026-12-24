# PROTOTYPE - NOT FOR PRODUCTION
# Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
# Date: 2026-12-25
# The picture of the battle, 320 × 180: forest, figures, effects, and what the web game cannot do: 2D lights with
# normal maps, cast shadows, glow, mist, embers. Timings and placings are the web game's (js/art.js MOVES).
extends Node2D

const PAL := ["0D0B14", "1A1622", "2C2633", "4A4150", "8F8064", "C4B38C", "EFE3C8", "FFFAF0", "4A1220", "7D1F26", "B8322A", "E0603C", "6B3F16", "A8702A", "E3A82B", "FFDC6A", "16213F", "223763", "2E4A7A", "5A80B8", "10302B", "1F5243", "3F8A66", "7CC48A", "2E1A14", "4F2E1E", "7A4E2D", "A9774A", "8A4F3A", "C48A62", "E6BF92", "FBE0B8", "08161F", "12556B", "2EE6FF", "C8FAFF"]
const FEET := { ally = [Vector2(118, 69), Vector2(118, 128), Vector2(65, 69), Vector2(65, 128)], enemy = [Vector2(203, 69), Vector2(203, 128), Vector2(258, 69), Vector2(258, 128)] }
const TALL := { moc = 52 }
# wind-up ends, blow lands, next may start; dash: stops this far from the target; lunge: leans this far
const MOVES := {
	tick = [0.0, 0.0, 0.0], say = [0.0, 0.0, 0.0], danh = [0.22, 0.3, 0.62, { dash = 26 }], roi = [0.3, 0.64, 1.05, { dash = 38, shake = 2 }], nhotre = [0.42, 0.62, 1.15, { lunge = 22, shake = 3 }],
	dungnui = [0.3, 0.5, 0.95], nuichong = [0.3, 0.74, 1.15, { shake = 1 }], gay = [0.2, 0.36, 0.66], gaythan = [0.25, 0.5, 1.0], nonphep = [0.35, 0.6, 1.15], ky = [0.15, 0.38, 0.58, { shot = "stone" }],
	scan = [0.12, 0.7, 0.85], swap = [0.1, 0.2, 0.6], hack = [0.2, 0.4, 0.8], relief = [0.3, 0.55, 1.2],
	e_mang = [0.2, 0.44, 0.72, { lunge = 10 }], e_khi = [0.2, 0.5, 0.74, { shot = "torch" }], e_moc = [0.25, 0.5, 0.85, { lunge = 8, shake = 1 }],
	defend = [0.1, 0.2, 0.5], charge = [0.2, 0.4, 0.95], big = [0.35, 0.72, 1.25, { lunge = 10, shake = 3 }],
}
const SELF_MOVES := ["tick", "nuichong", "nonphep", "scan", "hack", "charge"]
const CASTING := ["dungnui", "nuichong", "gaythan", "nonphep", "scan", "swap", "hack", "relief"]
const BRACING := ["defend", "charge"]
# the light each effect throws on the figures and the ground: colour, strength, reach in pixels
const FX_LIGHT := { slash = ["FFB050", 1.0, 60], spark = ["FFE0A0", 0.8, 40], spark_l = ["FFE0A0", 0.8, 40], cleave = ["FF7030", 1.8, 95], crit = ["FF6020", 0.8, 95], crit_l = ["FF6020", 0.8, 95], slam = ["80E090", 0.6, 120], spike_a = ["6090E0", 0.9, 60], spike_b = ["6090E0", 0.9, 60], wall_a = ["6090E0", 0.9, 70], wall_b = ["6090E0", 0.9, 70], wall_c = ["6090E0", 1.2, 90],
	heal = ["70F090", 1.4, 75], heal_s = ["70F090", 0.9, 55], sunburst = ["FFD070", 1.9, 150], burst_fire = ["FFC050", 0.9, 50], burst_sys = ["2EE6FF", 1.2, 60], burst_stone = ["6090E0", 1.0, 55], shoot = ["C0D060", 0.7, 50], thorns = ["FF6050", 1.1, 90], splash = ["80B0E0", 0.7, 45] }

var battle
var data: Dictionary
var units: Array = [] # one per battle unit: v, pos, hurt, gone, ghost, node, shadow, at
var casts: Array = []
var fx: Array = [] # name, pos, t, clip, light
var wait_fx: Array = []
var pops: Array = [] # read by the HUD: unit, text, kind, big, t
var on_say := func(_s, _g): pass
var time := 0.0
var freeze := 0.0
var shake_t := 0.0
var shake_a := 0.0
var selected: RefCounted = null
var targets: Array = []
var cursor := 0
var hit_stop := 0.08

var _tex := {}
var _sheets := {}
var _layers := {}
var _torch: PointLight2D
var _torch_fire: CPUParticles2D
var _rage: PointLight2D
var _rage_leaves: CPUParticles2D
var _phone: PointLight2D
var _shot_light: PointLight2D
var _glow_tex: GradientTexture2D
var _flies: Array = []
var _noise := FastNoiseLite.new()


static func c(i: int) -> Color:
	return Color(PAL[i])

func _layer(name_: String, z: int, draw_: Callable, add := false) -> Node2D:
	var n := Node2D.new()
	n.z_index = z
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	if add:
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	n.material = m
	n.draw.connect(draw_.bind(n))
	add_child(n)
	_layers[name_] = n
	return n

func _light(col: Color, energy: float, reach: float, height := 24.0, mask := 3) -> PointLight2D:
	var l := PointLight2D.new()
	l.texture = _glow_tex
	l.texture_scale = reach / 64.0
	l.color = col
	l.energy = energy
	l.height = height
	l.range_item_cull_mask = mask
	l.range_z_min = -200
	l.range_z_max = 400
	add_child(l)
	return l

func _particles(z: int, cfg: Dictionary, glow := true) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	var m := CanvasItemMaterial.new()
	m.light_mode = CanvasItemMaterial.LIGHT_MODE_UNSHADED
	if glow:
		m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	p.material = m
	p.z_index = z
	for k in cfg:
		p.set(k, cfg[k])
	add_child(p)
	return p

static func fade(a: Color, b: Color, k := 1.0) -> Gradient:
	var g := Gradient.new()
	g.colors = PackedColorArray([a * Color(k, k, k), b])
	return g


func setup(b) -> void:
	battle = b
	data = {}
	for f in ["base", "fx0", "fx1", "fx2"]:
		data.merge(JSON.parse_string(FileAccess.get_file_as_string("res://art/%s.json" % f)))
	_noise.frequency = 0.9
	for f in ["fx0", "fx1", "fx2"]: # every effect now, not at its first use in the middle of a blow
		for n in JSON.parse_string(FileAccess.get_file_as_string("res://art/%s.json" % f)):
			_sheet(n)
	_glow_tex = GradientTexture2D.new()
	_glow_tex.width = 128
	_glow_tex.height = 128
	_glow_tex.fill = GradientTexture2D.FILL_RADIAL
	_glow_tex.fill_from = Vector2(0.5, 0.5)
	_glow_tex.fill_to = Vector2(1.0, 0.5)
	_glow_tex.gradient = Gradient.new()
	_glow_tex.gradient.offsets = PackedFloat32Array([0.0, 0.25, 0.6, 1.0])
	_glow_tex.gradient.colors = PackedColorArray([Color.WHITE, Color(0.62, 0.62, 0.62), Color(0.17, 0.17, 0.17), Color.BLACK])

	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_CANVAS
	env.environment.glow_enabled = true
	env.environment.glow_intensity = 0.4
	env.environment.glow_bloom = 0.0
	env.environment.glow_hdr_threshold = 0.95
	env.environment.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE
	for i in 7:
		env.environment.set_glow_level(i, 1.0 if i in [0, 1, 2] else 0.0)
	add_child(env)
	var dusk := CanvasModulate.new()
	dusk.color = Color(0.76, 0.80, 0.94)
	add_child(dusk)

	# the forest: the web game's own picture, its leaves now moving, and the moon really lighting the clearing
	var forest := Sprite2D.new()
	forest.texture = load("res://art/forest.png")
	forest.centered = false
	forest.region_enabled = true
	forest.region_rect = Rect2(-8, 0, 336, 180)
	forest.position = Vector2(-8, 0)
	forest.texture_repeat = CanvasItem.TEXTURE_REPEAT_MIRROR
	forest.z_index = -100
	forest.light_mask = 1
	forest.material = ShaderMaterial.new()
	forest.material.shader = load("res://scripts/forest.gdshader")
	add_child(forest)
	for m in [[-90, 46.0, 34.0, 0.24], [250, 128.0, 52.0, 0.1]]: # mist standing in the wood, and a thinner sheet over the near grass
		var r := ColorRect.new()
		r.position = Vector2(-8, m[1])
		r.size = Vector2(336, m[2])
		r.z_index = m[0]
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		r.material = ShaderMaterial.new()
		r.material.shader = load("res://scripts/mist.gdshader")
		r.material.set_shader_parameter("amount", m[3])
		add_child(r)
	var rays := ColorRect.new()
	rays.position = Vector2(60, 0)
	rays.size = Vector2(212, 130)
	rays.z_index = -88
	rays.material = ShaderMaterial.new()
	rays.material.shader = load("res://scripts/rays.gdshader")
	add_child(rays)
	var pool := _light(Color("8FA4FF"), 0.55, 150, 40, 1) # the moon on the ground
	pool.position = Vector2(163, 84)
	pool.scale = Vector2(1, 0.5)
	var key := _light(Color("FFF2DC"), 1.15, 420, 60, 2) # and on the figures, from the upper left as they are drawn
	key.position = Vector2(-10, -70)

	_layer("fx_back", -80, _draw_fx.bind(0))
	_layer("under", -70, _draw_under)
	_layer("over", 300, _draw_over)
	_layer("fx_front", 310, _draw_fx.bind(1))
	_layer("fx_light", 320, _draw_fx.bind(2), true)
	for u in b.units:
		_add_unit(u)
	_torch = _light(Color("FF6A1C"), 4.2, 150, 26)
	_torch_fire = _particles(330, { amount = 26, lifetime = 0.9, emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE, emission_sphere_radius = 3.0, direction = Vector2(0.2, -1), spread = 22.0, gravity = Vector2(4, -26), initial_velocity_min = 8.0, initial_velocity_max = 26.0, color_ramp = fade(Color("FFC050"), Color(0.6, 0.05, 0.0, 0.0), 1.6) })
	_rage = _light(Color("FFB030"), 0.0, 70, 20)
	_rage_leaves = _particles(305, { amount = 34, lifetime = 1.1, emitting = false, emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE, emission_rect_extents = Vector2(26, 3), direction = Vector2(0, -1), spread = 14.0, gravity = Vector2(0, -34), initial_velocity_min = 12.0, initial_velocity_max = 34.0, tangential_accel_min = -30.0, tangential_accel_max = 30.0, color_ramp = fade(Color("FFDC6A"), Color(0.25, 0.4, 0.1, 0.0), 1.3) })
	_phone = _light(Color("2EE6FF"), 0.55, 26, 10, 2)
	_shot_light = _light(Color("FF9040"), 0.0, 80, 14)
	for i in 5: # fireflies that light what they pass
		var l := _light(Color("C8E870"), 0.5, 40, 8)
		_flies.append(l)
	_layer("flies", 335, _draw_flies, true)
	_particles(332, { amount = 16, lifetime = 9.0, preprocess = 9.0, position = Vector2(160, -4), emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE, emission_rect_extents = Vector2(180, 2), direction = Vector2(-0.4, 1), spread = 20.0, gravity = Vector2(-1.5, 1.5), initial_velocity_min = 9.0, initial_velocity_max = 17.0, scale_amount_min = 1.0, scale_amount_max = 2.0, tangential_accel_min = -3.0, tangential_accel_max = 3.0, color = Color("3F6A58") }, false) # bamboo leaves coming down


func _add_unit(u) -> void:
	if not _tex.has(u.key):
		var t := CanvasTexture.new()
		t.diffuse_texture = load("res://art/sprites/%s.png" % u.key)
		t.normal_texture = load("res://art/sprites/%s_n.png" % u.key)
		_tex[u.key] = t
	var made := []
	for i in 2:
		var s := Sprite2D.new()
		s.texture = _tex[u.key] if i else _tex[u.key].diffuse_texture
		s.hframes = data[u.key].size()
		s.centered = false
		s.offset = Vector2(-32, -60)
		s.light_mask = 2 if i else 0
		s.material = ShaderMaterial.new()
		s.material.shader = load("res://scripts/figure.gdshader" if i else "res://scripts/shadow.gdshader")
		add_child(s)
		made.append(s)
	made[0].z_index = -72
	var p: Vector2 = FEET[u.side][u.slot]
	units.append({ u = u, v = battle._view()[u.idx], pos = p, at = p, hurt = 9.0, gone = 0.0, ghost = float(u.hp), node = made[1], shadow = made[0] })

func seen(u) -> Dictionary:
	return units[u.idx]

func busy() -> bool:
	return not casts.is_empty()

static func _opt(id: String, k: String, d = 0):
	return MOVES[id][3].get(k, d) if MOVES[id].size() > 3 else d

func _back(s: Dictionary) -> float:
	return 9.0 if s.u.key == "moc" else 0.0


# ---- Playing back what the rules decided ----------------------------------------------------------
func take_casts() -> void:
	for k in battle.casts:
		if k.id not in SELF_MOVES and k.targets.is_empty():
			k.id = "say" if k.id == "say" else "tick"
		k.t = 0.0
		k.started = false
		k.landed = false
		casts.append(k)
	battle.casts.clear()

func _put(d: float, name_: String, p: Vector2, clip := 999.0) -> void:
	wait_fx.append({ d = d, name = name_, pos = p.round(), clip = clip })

func _begin(k: Dictionary) -> void:
	var tg: Array = k.targets.map(func(t): return seen(t[0]))
	var me: Vector2 = seen(k.who).pos if k.who else Vector2.ZERO
	var spark := func(d, s, dir): _put(d, "spark" if dir > 0 else "spark_l", s.pos - Vector2(dir * (4 + _back(s)), 0))
	var crit := func(d, s, dir): _put(d, "crit" if dir > 0 else "crit_l", s.pos - Vector2(dir * 2, 0))
	match k.id:
		"danh":
			_put(0.24, "slash", tg[0].pos - Vector2(23 + _back(tg[0]), 0))
			spark.call(0.3, tg[0], 1)
		"roi":
			_put(0.3, "cleave", tg[0].pos - Vector2(34 + _back(tg[0]), 0))
			crit.call(0.64, tg[0], 1)
		"nhotre":
			_put(0.4, "leaves", tg[-1].pos - Vector2(8, 10))
			_put(0.62, "slam", tg[-1].pos - Vector2(6, 0))
			for s in tg:
				crit.call(0.62, s, 1)
		"dungnui":
			for i in tg.size():
				_put(0.08 + i * 0.1, "spike_b" if i else "spike_a", tg[i].pos + Vector2(28, 1))
		"nuichong":
			_put(0.0, "wall_a", me + Vector2(-20, -5))
			_put(0.12, "wall_b", me + Vector2(22, -5))
			_put(0.24, "wall_c", me + Vector2(38, 1))
		"gay": _put(0.2, "splash", tg[0].pos + Vector2(0, 2))
		"gaythan":
			_put(0.1, "heal", tg[0].pos)
			_put(0.05, "bloom", tg[0].pos + Vector2(22, 2))
		"nonphep":
			_put(0.05, "sunburst", Vector2(92, 22))
			for s in units:
				if s.u.side == "ally" and not s.v.dead:
					_put(0.55, "burst_fire", s.pos + Vector2(0, 3))
		"ky": spark.call(0.38, tg[0], 1)
		"scan", "hack": _put(0.0, "burst_sys", me + Vector2(0, 3))
		"swap":
			for s in tg:
				_put(0.0, "burst_sys", s.pos + Vector2(0, 3))
		"relief":
			_put(0.0, "burst_sys", me + Vector2(0, 3))
			for i in tg.size():
				_put(0.4 + i * 0.05, "heal_s", tg[i].pos)
		"e_mang": _put(0.06, "shoot", tg[0].pos + Vector2(8, 1))
		"e_khi": crit.call(0.5, tg[0], -1)
		"e_moc":
			_put(0.0, "vine", tg[0].pos + Vector2(62, 1))
			spark.call(0.5, tg[0], -1)
		"defend": _put(0.0, "burst_stone", me + Vector2(0, 3))
		"charge": _put(0.0, "leaves_s", me)
		"big":
			for i in tg.size():
				var p: Vector2 = tg[i].pos
				_put(0.22 + i * 0.04, "thorns_b" if i else "thorns", p + Vector2(121, 1), p.x + (66 if p.x > 90 else 24))

func _land(k: Dictionary) -> void:
	for p in k.pops:
		pops.append({ u = p[0], text = p[1], kind = p[2], big = p[3], t = 0.0 })
	for s in k.says:
		on_say.call(s[0], s[1])
	var any := false
	for t in k.targets:
		if t[1]:
			any = true
			seen(t[0]).hurt = 0.0
			_sparks(seen(t[0]), k)
	for i in units.size():
		units[i].v = k.view[i]
	if any:
		freeze = hit_stop
		var a: float = _opt(k.id, "shake")
		if a > 0:
			shake_t = 0.22
			shake_a = a

func _sparks(s: Dictionary, k: Dictionary) -> void: # chips that fly, fall and die out, besides the drawn effect
	var heavy: bool = _opt(k.id, "shake") > 0 or k.id == "e_khi"
	var dir := 1.0 if s.u.side == "enemy" else -1.0
	var p := _particles(325, { amount = 34 if heavy else 14, lifetime = 0.75 if heavy else 0.45, one_shot = true, explosiveness = 0.9, emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE, emission_sphere_radius = 9.0, position = s.pos - Vector2(dir * (4 + _back(s)), 20), direction = Vector2(dir, -0.7), spread = 55.0, gravity = Vector2(0, 190), initial_velocity_min = 30.0, initial_velocity_max = 130.0 if heavy else 80.0, scale_amount_min = 1.0, scale_amount_max = 2.0 if heavy else 1.0, color_ramp = fade(Color("FFB050"), Color(0.8, 0.12, 0.0, 0.0), 1.0) })
	p.emitting = true
	p.finished.connect(p.queue_free)
	if heavy:
		var d := _particles(-60, { amount = 18, lifetime = 0.9, one_shot = true, explosiveness = 1.0, position = s.pos + Vector2(0, 1), emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE, emission_rect_extents = Vector2(16, 2), direction = Vector2(dir, -0.3), spread = 60.0, gravity = Vector2(0, -6), initial_velocity_min = 8.0, initial_velocity_max = 40.0, damping_min = 40.0, damping_max = 60.0, scale_amount_min = 1.0, scale_amount_max = 3.0, color_ramp = fade(Color(0.42, 0.38, 0.4, 0.8), Color(0.3, 0.27, 0.33, 0.0)) }, false)
		d.emitting = true
		d.finished.connect(d.queue_free)


func advance(dt: float) -> void:
	time += dt
	for p in pops:
		p.t += dt
	pops = pops.filter(func(p): return p.t < 1.2)
	if freeze > 0:
		freeze -= dt
	else:
		_play(dt)
	_pose_all()
	_lights()
	position.x = roundf(sin(time * 95) * shake_a * shake_t / 0.22) if shake_t > 0 else 0.0
	for n in _layers.values():
		n.queue_redraw()

func _play(dt: float) -> void:
	shake_t = maxf(0, shake_t - dt)
	while not casts.is_empty() and casts[0].id == "say":
		var s: Dictionary = casts.pop_front()
		on_say.call(s.says[0][0], s.says[0][1])
	if not casts.is_empty():
		var k: Dictionary = casts[0]
		var m: Array = MOVES[k.id]
		if not k.started:
			k.started = true
			_begin(k)
		k.t += dt
		for f in wait_fx.filter(func(f): return k.t >= f.d):
			var l: PointLight2D = null
			if FX_LIGHT.has(f.name):
				var q: Array = FX_LIGHT[f.name]
				l = _light(Color(q[0]), q[1], q[2], 18)
				l.position = f.pos - Vector2(0, 18)
				l.set_meta("e", float(q[1]))
			fx.append({ name = f.name, pos = f.pos, clip = f.clip, t = 0.0, light = l })
			wait_fx.erase(f)
		if not k.landed and k.t >= m[1]:
			k.landed = true
			_land(k)
		if k.landed and k.t >= m[2] and freeze <= 0:
			casts.pop_front()
	else:
		var v: Array = battle._view()
		for i in units.size():
			units[i].v = v[i]
	for f in fx:
		f.t += dt
		if f.light:
			var u: float = f.t / minf(0.8, data[f.name].n / 30.0)
			f.light.energy = f.light.get_meta("e") * clampf(minf(u * 8, 1.4 - 1.4 * u), 0, 1)
	for f in fx.filter(func(f): return f.t * 30 >= data[f.name].n):
		if f.light:
			f.light.queue_free()
		fx.erase(f)
	for s in units:
		s.pos = s.pos.lerp(FEET[s.u.side][s.v.slot], minf(1, dt * 12))
		if s.pos.distance_to(FEET[s.u.side][s.v.slot]) < 0.6:
			s.pos = FEET[s.u.side][s.v.slot]
		s.hurt += dt
		s.gone = s.gone + dt if s.v.dead else 0.0
		s.ghost += (s.v.hp - s.ghost) * minf(1, dt * 3)


# ---- Figures ---------------------------------------------------------------------------------------
func _tween_pose(id: String, t: float, m: Array) -> String: # Sơn Tinh has drawings between his poses
	var a: float = t - m[1]
	if id in CASTING:
		return "lift" if t < m[0] * 0.3 or a > 0.13 else "cast"
	if t < m[0]:
		return "raise" if t < m[0] * 0.35 else "wind"
	if t < m[1]:
		return "swing1" if t < (m[0] + m[1]) / 2 else "swing2"
	return "hit" if a < 0.1 else "follow" if a < 0.18 else "recover"

func _pose(s: Dictionary, k: Dictionary) -> String:
	var u = s.u
	if s.v.dead:
		return "grey" if u.side == "ally" else "hurt"
	if not k.is_empty() and k.who == u and k.id != "tick":
		var m: Array = MOVES[k.id]
		var tw: bool = u.key == "sontinh"
		if tw and _opt(k.id, "dash") > 0:
			return _tween_pose(k.id, k.t, m)
		if k.t < m[1] + 0.25:
			if tw and k.id not in BRACING:
				return _tween_pose(k.id, k.t, m)
			if k.id in CASTING:
				return "cast"
			if k.id in BRACING:
				return "wind"
			if k.t < m[0]:
				return "pull" if k.id == "nhotre" else "wind"
			return "swing" if k.id == "nhotre" else "hit"
	if s.hurt < 0.28:
		return "hurt"
	return "idle2" if int(time * 2.4 + u.slot * 0.4) & 1 else "idle"

func _pose_all() -> void:
	var k: Dictionary = {} if casts.is_empty() else casts[0]
	for s in units:
		var u = s.u
		var dir := 1.0 if u.side == "ally" else -1.0
		var p: Vector2 = s.pos
		var acting: bool = not k.is_empty() and k.who == u and k.id != "tick"
		if acting:
			var m: Array = MOVES[k.id]
			var home: float = minf(0.22, m[2] - m[1] - 0.18) if u.key == "sontinh" else 0.22
			var q: float = pow(k.t / m[0], 3) if k.t < m[0] else 1.0 if k.t < m[1] + 0.18 else maxf(0, 1 - (k.t - m[1] - 0.18) / home)
			var dash: float = _opt(k.id, "dash")
			if dash > 0:
				var g: Dictionary = seen(k.targets[0][0])
				p += (g.pos - Vector2(dir * (dash + _back(g)), 0) - s.pos) * q
			else:
				p.x += dir * (_opt(k.id, "lunge", 5) * q - (3.0 if k.t < m[0] * 0.6 else 0.0))
		if s.hurt < 0.22:
			p.x -= dir * (3 if s.hurt < 0.14 else 1)
		p = p.round()
		s.at = p
		var names: Array = data[u.key]
		var n: Sprite2D = s.node
		n.position = p
		n.frame = maxi(0, names.find(_pose(s, k)))
		n.z_index = int(p.y)
		var gone: bool = u.side == "enemy" and s.gone > 0.5
		n.visible = not gone
		n.material.set_shader_parameter("flash", 1.0 if u.side == "enemy" and s.hurt < 0.07 else 0.0)
		n.material.set_shader_parameter("dim", 1.0 if u.side == "ally" and u.acted and not acting and not s.v.dead and battle.phase == "player" and battle.over == "" else 0.0)
		n.material.set_shader_parameter("melt", clampf(s.gone / 0.45, 0, 1) if u.side == "enemy" and s.v.dead else 0.0)
		var sh: Sprite2D = s.shadow
		sh.frame = n.frame
		sh.visible = not gone
		sh.transform = Transform2D(Vector2(1, 0), Vector2(-clampf((p.x - 163) / 130.0, -1, 1) * 0.45, -0.3), p) # away from the moon

func _lights() -> void:
	var flick := 1.0 + _noise.get_noise_1d(time * 9) * 0.45
	for s in units:
		var up: bool = not s.v.dead
		match s.u.key:
			"khi":
				_torch.position = s.at + Vector2(-23, -32)
				_torch.energy = 4.2 * flick if up else 0.0
				_torch_fire.position = s.at + Vector2(-23, -36)
				_torch_fire.emitting = up
			"moc":
				var winding: bool = up and s.u.intent.get("type", "") in ["charge", "big"] and battle.phase == "player"
				_rage.position = s.at + Vector2(-2, -26)
				_rage.energy = lerpf(_rage.energy, (1.1 + 0.5 * sin(time * 7)) if winding else 0.0, 0.12)
				_rage_leaves.position = s.at
				_rage_leaves.emitting = winding
			"host":
				_phone.position = s.at + Vector2(12, -33)
				_phone.enabled = up
	_shot_light.energy = 0.0
	for i in _flies.size():
		var t := time * 0.16 + i * 7.3
		_flies[i].position = Vector2(160 + sin(t * 1.3 + i) * 140 * cos(t * 0.41), 92 + sin(t * 2.1) * 34 + cos(t * 3.3 + i) * 10)
		_flies[i].energy = 1.5 * maxf(0, sin(time * 1.4 + i * 2.1))


# ---- Drawn over and under them ----------------------------------------------------------------------
func _dot(n: Node2D, x: float, y: float, col: Color) -> void:
	n.draw_rect(Rect2(roundf(x), roundf(y), 1, 1), col)

func _sheet(name_: String) -> Texture2D: # kept, or Godot reads the file again at every frame
	if not _sheets.has(name_):
		_sheets[name_] = load("res://art/fx/%s.png" % name_)
	return _sheets[name_]

func _draw_fx(n: Node2D, layer: int) -> void:
	for f in fx:
		var d: Dictionary = data[f.name]
		var i := mini(int(f.t * 30), int(d.n) - 1)
		var cols := int(d.cols)
		var src := Rect2((i % cols) * d.w, (layer * d.rows + i / cols) * d.h, d.w, d.h)
		var dst := Rect2(f.pos - Vector2(d.ox, d.oy), src.size)
		var cut: float = minf(src.size.x, f.clip - dst.position.x)
		if cut <= 0:
			continue
		src.size.x = cut
		dst.size.x = cut
		n.draw_texture_rect_region(_sheet(f.name), dst, src, Color(0.8, 0.8, 0.8) if layer == 2 else Color.WHITE)

func _ring(n: Node2D, p: Vector2, a: Color, b: Color) -> void:
	for q in 70:
		var g := q / 70.0 * TAU
		var e := p + Vector2(cos(g) * 19, sin(g) * 5)
		_dot(n, e.x, e.y, c(6) if (q + int(time * 14)) % 12 < 3 else a)
		_dot(n, e.x, e.y + 1, b)

func _draw_under(n: Node2D) -> void:
	for s in units:
		if s.u.side == "enemy" and s.gone > 0.5:
			continue
		for j in range(-3, 4):
			var w := floorf(14 * sqrt(maxf(0, 1 - j * j / 10.0)))
			n.draw_rect(Rect2(s.at.x - w, s.at.y + j, w * 2 + 1, 1), Color(0.05, 0.045, 0.08, 0.8))
		if selected == s.u and battle.phase == "player" and battle.over == "":
			_ring(n, s.pos, c(14) * Color(1.5, 1.5, 1.5), c(13))
		if s.v.shield > 0 and not s.v.dead:
			_ring(n, s.pos + Vector2(0, 1), c(19) * Color(1.4, 1.4, 1.6), c(17))

func _brackets(n: Node2D, p: Vector2, hw: float, top: float, col: Color) -> void:
	for i in 6:
		for q in [[-1, top, 1], [1, top, 1], [-1, p.y + 3, -1], [1, p.y + 3, -1]]:
			_dot(n, p.x + q[0] * (hw - i), q[1], col)
			_dot(n, p.x + q[0] * hw, q[1] + q[2] * i, col)

func _bamboo(n: Node2D, o: Vector2, a: float, length: float) -> void:
	for i in 5:
		var b := a + (i - 2) * 0.15
		var d := Vector2(cos(b), sin(b))
		for w in [-2, 2, -1, 0, 1]:
			var side: Vector2 = Vector2(-d.y, d.x) * w
			n.draw_line(o + side, o + side + d * length, c(0) if absi(w) == 2 else c(23) if w < 0 else c(22))
		for e in range(0, int(length), 9):
			n.draw_line(o + d * e - Vector2(-d.y, d.x), o + d * e + Vector2(-d.y, d.x), c(20))
		for e in range(int(length * 0.5), int(length), 6):
			var q := b + (0.8 if e % 12 else -0.8)
			n.draw_line(o + d * e, o + d * e + Vector2(cos(q), sin(q)) * 8, c(23))
			n.draw_line(o + d * e + Vector2(0, 1), o + d * e + Vector2(cos(q), sin(q)) * 8 + Vector2(0, 1), c(21))

func _draw_over(n: Node2D) -> void:
	var k: Dictionary = {} if casts.is_empty() else casts[0]
	for s in units:
		if s.v.dead:
			continue
		var tall: float = TALL.get(s.u.key, 39)
		var dir := 1 if s.u.side == "ally" else -1
		if s.v.burn > 0:
			for dx in [-13, 12]:
				var h: int = 6 + (int(time * 9 + dx + 20) & 1) * 2
				for j in h:
					var w := mini(2, (h - j) >> 1)
					n.draw_rect(Rect2(s.at.x + dx - w, s.at.y + 1 - j, w * 2 + 1, 1), (c(15) if j < 3 else c(14) if j < h - 3 else c(11)) * Color(1.15, 1.05, 1.0))
		if s.v.stun > 0:
			for i in 3:
				var g := time * 5 + i * TAU / 3
				var p: Vector2 = (s.at + Vector2(cos(g) * 10, -tall - 1 + sin(g) * 3)).round()
				n.draw_rect(Rect2(p.x - 1, p.y, 3, 1), c(14) * Color(1.5, 1.5, 1.5))
				n.draw_rect(Rect2(p.x, p.y - 1, 1, 3), c(15) * Color(1.6, 1.6, 1.6))
		if s.v.ward > 0:
			for j in 5:
				n.draw_rect(Rect2(s.at.x - dir * 17 - j * 2, s.at.y - 34 + j, j * 4 + 1, 1), c(0) if j == 4 else c(15) * Color(1.3, 1.3, 1.2) if j < 3 else c(14))
	for i in targets.size():
		var s: Dictionary = seen(targets[i])
		_brackets(n, s.pos, (24 if s.u.key == "moc" else 16) + (int(time * 4) & 1), s.pos.y - TALL.get(s.u.key, 39) - 2, (c(15) if i == cursor % targets.size() else c(11)) * Color(1.5, 1.5, 1.5))
	if k.is_empty():
		return
	var m: Array = MOVES[k.id]
	var shot: String = _opt(k.id, "shot", "")
	if shot != "" and k.t >= m[0] and k.t < m[1]:
		var me: Dictionary = seen(k.who)
		var g: Dictionary = seen(k.targets[0][0])
		var q: float = (k.t - m[0]) / (m[1] - m[0])
		var a: Vector2 = me.pos + Vector2(16 if k.who.side == "ally" else -16, -21)
		var p := (a.lerp(g.pos + Vector2(0, -19), q) - Vector2(0, sin(q * PI) * 22)).round()
		if shot == "stone":
			n.draw_circle(p, 3, c(0))
			n.draw_circle(p, 2, c(4))
			_dot(n, p.x - 1, p.y - 1, c(5))
		else:
			var d: Dictionary = data.torch
			var i := int(k.t * 30) % int(d.n)
			for l in [0, 1, 2]:
				n.draw_texture_rect_region(_sheet("torch"), Rect2(p - Vector2(d.ox, d.oy), Vector2(d.w, d.h)), Rect2((i % int(d.cols)) * d.w, (l * d.rows + i / int(d.cols)) * d.h, d.w, d.h), Color.WHITE if l < 2 else Color(0, 0, 0, 0))
			_shot_light.position = p
			_shot_light.energy = 2.0
	if k.id == "nhotre":
		var p: Vector2 = seen(k.who).at
		if k.t < m[0]:
			_bamboo(n, p + Vector2(26, -2 - 9 * floorf(k.t / m[0] * 3)), -1.5, 18 + 26 * minf(1, k.t / m[0] * 1.4))
		elif k.t < m[1] + 0.45:
			var g: float = -1.35 + 1.85 * (1 - pow(1 - minf(1, (k.t - m[0]) / (m[1] - m[0])), 3))
			if k.t < m[1] + 0.16:
				for q in 26:
					var d := Vector2(cos(g - q * 0.045), sin(g - q * 0.045))
					n.draw_line(p + Vector2(14, -26) + d * (48 + q * 0.5), p + Vector2(14, -26) + d * 62, (c(6) if q < 5 else c(23) if q < 13 else c(22)) * Color(1.3, 1.3, 1.3, 1.0 if q < 14 else 0.5))
			_bamboo(n, p + Vector2(14, -26), g, 56)
	if k.id == "scan":
		for s in units:
			if s.u.side == "ally" or s.v.dead:
				continue
			var w := 24 if s.u.key == "moc" else 16
			var top: float = s.pos.y - TALL.get(s.u.key, 39)
			_brackets(n, s.pos, w, top, c(34) * Color(1.4, 1.4, 1.4))
			if k.t < m[1]:
				var y := roundf(top + 2 + (s.pos.y - top) * k.t / m[1])
				n.draw_rect(Rect2(s.pos.x - w, y - 7, w * 2 + 1, 7), Color(0.18, 0.9, 1.0, 0.18))
				n.draw_rect(Rect2(s.pos.x - w, y, w * 2 + 1, 1), c(35) * Color(1.6, 1.6, 1.6))
	if k.id == "hack" and k.t > m[1]:
		for s in units:
			if s.u.side == "ally" and not s.v.dead:
				for dx in [-17, 17]:
					var o: Vector2 = s.pos + Vector2(dx, -6 - (k.t - m[1]) * 50).round()
					for j in 9:
						var w := mini(j, 3 if j < 4 else 1)
						n.draw_rect(Rect2(o.x - w, o.y + j, w * 2 + 1, 1), (c(11) if j < 4 else c(10)) * Color(1.5, 1.4, 1.4))

func _draw_flies(n: Node2D) -> void:
	for l in _flies:
		_dot(n, l.position.x, l.position.y, Color(1.6, 2.0, 0.7) * l.energy * 0.9)
