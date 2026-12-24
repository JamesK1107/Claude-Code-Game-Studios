# PROTOTYPE - NOT FOR PRODUCTION
# Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
# Date: 2026-12-25
# The interface, 1280 × 720, laid out like the web game's (js/screens.js) so the two can be compared.
extends Node2D
const Stage := preload("res://scripts/stage.gd")
const POP := { hurt = "FFB0A0", hit = "FFFFFF", heal = "A8F0A8", shield = "9FC3E8", gold = "E3A82B", fire = "FFB070" }

var battle
var stage
var main
var zones: Array = [] # rect, what a click there does; the last one drawn is on top
var sys_q: Array = []
var sys_cur := ""
var sys_shown := 0.0
var sys_hold := 0.0
var glitch := 0.0
var lk_flash := 0.0
var _bold := _font(700)
var _plain := _font(400)
var _boxes := {}
var _pics := {}

static func _font(weight: int) -> SystemFont:
	var f := SystemFont.new()
	f.font_names = PackedStringArray(["Tahoma", "Verdana", "DejaVu Sans", "Noto Sans"])
	f.font_weight = weight
	f.antialiasing = TextServer.FONT_ANTIALIASING_NONE
	f.hinting = TextServer.HINTING_NORMAL
	f.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED
	return f

func c(i: int) -> Color:
	return Stage.c(i)

func say(s: String, g := false) -> void:
	if sys_q.size() >= 3:
		sys_q.pop_front()
	sys_q.append(s)
	if g:
		glitch = 0.7

func advance(dt: float) -> void:
	glitch = maxf(0, glitch - dt)
	lk_flash = maxf(0, lk_flash - dt)
	if sys_shown < sys_cur.length():
		sys_shown = minf(sys_cur.length(), sys_shown + dt * 46)
	elif not sys_q.is_empty():
		sys_hold -= dt
		if sys_cur == "" or sys_hold <= 0:
			sys_cur = sys_q.pop_front()
			sys_shown = 0
			sys_hold = 1.4 + sys_cur.length() * 0.022
	queue_redraw()

func click(p: Vector2) -> void:
	for i in range(zones.size() - 1, -1, -1):
		if zones[i][0].has_point(p):
			zones[i][1].call()
			return


# ---- Brushes ---------------------------------------------------------------------------------------
func text(s: String, x: float, y: float, size: int, col: Color, al := "left", o := {}) -> float:
	var f: Font = _bold if o.get("bold", true) else _plain
	var k: int = o.get("k", 1)
	var w := f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x
	var at := Vector2(x - (w * k / 2 if al == "center" else w * k if al == "right" else 0.0), y + (f.get_ascent(size) - f.get_descent(size)) * k / 2.0).round()
	draw_set_transform(at, 0, Vector2(k, k))
	if o.get("rim", true):
		for d in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1), Vector2(-1, -1), Vector2(1, 1), Vector2(-1, 1), Vector2(1, -1)]:
			draw_string(f, d, s, HORIZONTAL_ALIGNMENT_LEFT, -1, size, c(0))
	draw_string(f, Vector2.ZERO, s, HORIZONTAL_ALIGNMENT_LEFT, -1, size, col)
	draw_set_transform(Vector2.ZERO)
	return w * k

func para(s: String, x: float, y: float, w: float, size: int, col: Color, lh: float) -> void:
	var line := ""
	for word in s.split(" "):
		var t := word if line == "" else line + " " + word
		if _plain.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x > w and line != "":
			text(line, x, y, size, col, "left", { bold = false, rim = false })
			y += lh
			line = word
		else:
			line = t
	text(line, x, y, size, col, "left", { bold = false, rim = false })

func pic(name_: String, x: float, y: float) -> void:
	if not _pics.has(name_):
		_pics[name_] = load("res://art/ui/%s.png" % name_)
	draw_texture_rect(_pics[name_], Rect2(Vector2(x, y).snappedf(4), _pics[name_].get_size() * 4), false)

func box(x: float, y: float, w: float, h: float, fill: int, edge: Color) -> void: # the web game's panels, on the same 4-pixel grid
	var r := Rect2(snappedf(x, 4), snappedf(y, 4), 0, 0)
	r.size = Vector2(snappedf(x + w, 4), snappedf(y + h, 4)) - r.position
	var key := "%s|%s|%s" % [r.size, fill, edge]
	if not _boxes.has(key):
		_boxes[key] = ImageTexture.create_from_image(_panel(int(r.size.x) / 4, int(r.size.y) / 4, fill, edge))
	draw_texture_rect(_boxes[key], r, false)

func _panel(w: int, h: int, fill: int, edge: Color) -> Image:
	var im := Image.create(w, h, false, Image.FORMAT_RGBA8)
	var i := Stage.PAL.find(edge.to_html(false).to_upper())
	if i >= 32 or fill >= 32: # the System's window: flat, one line wide, a corner cut off
		var n := 2 if h > 12 else 1
		var inside := func(x, y, m): return x >= m and y >= m and x < w - m and y < h - m and w - 1 - m - x + y - m >= n
		for y in h:
			for x in w:
				if inside.call(x, y, 0):
					im.set_pixel(x, y, c(fill) if inside.call(x, y, 2) else edge if inside.call(x, y, 1) else c(0))
		if h > 16:
			im.fill_rect(Rect2i(3, 2, w - 10, 1), c(33))
		return im
	var lo := edge.darkened(0.35) if i < 0 else c(i - 1 if i & 3 else i)
	var hi := edge if i < 0 else c(i + 1 if (i & 3) < 3 else i)
	var mid := edge.darkened(0.15) if i < 0 else edge
	var quiet := i == 3
	im.fill_rect(Rect2i(1, 0, w - 2, h), c(0))
	im.fill_rect(Rect2i(0, 1, w, h - 2), c(0))
	im.fill_rect(Rect2i(2, 2, w - 4, h - 4), c(24) if fill == 2 else c(fill))
	if fill == 9: # lacquer: a lit top and a shaded foot
		im.fill_rect(Rect2i(2, 2, w - 4, 1), c(10))
		im.fill_rect(Rect2i(2, h - 3, w - 4, 1), c(8))
	im.fill_rect(Rect2i(1, 1, w - 2, 1), mid if quiet else hi)
	im.fill_rect(Rect2i(1, h - 2, w - 2, 1), c(2) if quiet else lo)
	im.fill_rect(Rect2i(1, 2, 1, h - 4), mid)
	im.fill_rect(Rect2i(w - 2, 2, 1, h - 4), c(2) if quiet else lo)
	if h > 12 and not quiet:
		for p in [Vector2i(1, 1), Vector2i(w - 3, 1), Vector2i(1, h - 3), Vector2i(w - 3, h - 3)]:
			im.set_pixelv(p, c(15))
			im.set_pixelv(p + Vector2i(1, 0), c(14))
			im.set_pixelv(p + Vector2i(0, 1), c(14))
			im.set_pixelv(p + Vector2i(1, 1), c(12))
	return im

func bar(x: float, y: float, w: float, v: float, top: float, ramp: int, ghost: float) -> void:
	var X := snappedf(x - 4, 4)
	var Y := floorf((y - 4) / 4) * 4
	var n := roundi(w / 4)
	var cells := func(k: float) -> int: return 0 if k <= 0 else n if k >= 1 else clampi(roundi(k * n), 1, n - 1)
	var put := func(i, j, wd, h, col): draw_rect(Rect2(X + i * 4, Y + j * 4, wd * 4, h * 4), col)
	var a: int = cells.call(v / top)
	var g: int = cells.call(ghost / top)
	put.call(0, 0, n + 2, 5, c(0))
	put.call(1, 1, n, 3, c(2))
	if g > a:
		put.call(1, 1, g, 2, c(7))
		put.call(1, 3, g, 1, c(5))
	for j in 3:
		put.call(1, 1 + j, a, 1, c(ramp + 3 - j))
	for q in [1, 2, 3]:
		put.call(1 + roundi(n * q / 4.0), 1, 1, 3, c(1))
	put.call(0, 1, 1, 2, c(14))
	put.call(0, 3, 1, 1, c(12))
	put.call(n + 1, 1, 1, 1, c(14))
	put.call(n + 1, 2, 1, 2, c(12))


# ---- The screen --------------------------------------------------------------------------------------
func _draw() -> void:
	if battle == null:
		return
	zones = []
	for s in stage.units:
		_unit(s)
	for s in stage.units:
		if s.u.side == "enemy":
			_intent(s)
	_pops()
	_system()
	box(1072, 12, 192, 60, 2, c(14))
	text("Lượt %d" % battle.turn, 1168, 31, 13, c(15), "center", { k = 2, bold = false })
	text("Tinh anh: Mộc Tinh", 1168, 54, 15, c(6), "center")
	_hint()
	_commands()
	if battle.over != "" and not stage.busy() and main.over_t > 0.8:
		_result()

func _unit(s: Dictionary) -> void:
	if s.u.side == "enemy" and s.v.dead:
		return
	var p: Vector2 = s.pos.round() * 4
	var tall: float = Stage.TALL.get(s.u.key, 39) * 4
	zones.append([Rect2(p.x - 64, p.y - tall, 128, tall + 50), main.click_unit.bind(s.u)])
	var big := 48 if s.u.key == "moc" else 0
	bar(p.x - 56 - big, p.y + 22, 112 + big * 2, s.v.hp, s.u.max_hp, 20 if s.u.side == "ally" else 8, s.ghost)
	text("Ký chủ Lv %d" % battle.host_lv if s.u.key == "host" else "%d. %s" % [s.v.slot + 1, s.u.name] if s.u.side == "ally" else s.u.name, p.x, p.y + 42, 15, c(5) if s.v.dead else c(6), "center")
	text("Gục" if s.v.dead else str(s.v.hp), p.x + 62 + big, p.y + (42 if big else 24), 15, c(11) if s.v.dead else c(15))
	if s.v.dead:
		return
	var chips := []
	if s.v.shield > 0: chips.append(["Khiên %d" % s.v.shield, c(18)])
	if s.v.burn > 0: chips.append(["Bỏng %d" % s.v.burn, c(10)])
	if s.v.weak > 0: chips.append(["Yếu %d" % s.v.weak, Color("542A6E")])
	if s.v.stun > 0: chips.append(["Choáng", c(12)])
	if s.v.ward > 0: chips.append(["Nón phép", c(12)])
	if s.v.taunt > 0: chips.append(["Khiêu khích", c(9)])
	for i in chips.size():
		var w := ceilf(_bold.get_string_size(chips[i][0], HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x) + 14
		var y: float = p.y - (36 if s.u.side == "enemy" else 24) - (chips.size() - 1 - i) * 22
		draw_rect(Rect2(p.x + 62, y - 10, w, 20), c(0))
		draw_rect(Rect2(p.x + 64, y - 8, w - 4, 16), chips[i][1])
		text(chips[i][0], p.x + 69, y, 13, c(7), "left", { rim = false })

func _intent(s: Dictionary) -> void:
	var e = s.u
	var i: Dictionary = e.intent
	if e.dead or s.v.dead or i.is_empty() or battle.over != "":
		return
	var p: Vector2 = s.pos.round() * 4
	var lab: String = { attack = "Đánh xa" if e.ranged else "Đánh gần", defend = "Phòng thủ", charge = "Gồng chiêu", big = "Rễ quét!", stun = "Choáng" }[i.type]
	var known: bool = battle.scanned and not stage.casts.any(func(k): return k.id == "scan") and i.type in ["attack", "big", "charge"]
	if known:
		if i.type == "attack":
			lab = "→ ?" if i.target == null or i.target.dead else "→ %s · %d" % [i.target.name, battle.est_damage(e, i.target, i.mult)]
		else:
			var al: Array = battle.alive(battle.allies()).filter(func(u): return (u.slot < 2) == (i.row == "front"))
			lab = "%s → hàng %s%s%s" % ["Rễ quét" if i.type == "big" else "Gồng", "trước" if i.row == "front" else "sau", "" if al.is_empty() else " · ~%d" % battle.est_damage(e, al[0], battle.tune.bigHitMult), " (lượt sau)" if i.type == "charge" else ""]
	var col: Color = c(34) if known else c(15) if i.type in ["charge", "stun"] else Color("9CB8E0") if i.type == "defend" else Color("FF9A7A")
	var w := ceilf(_bold.get_string_size(lab, HORIZONTAL_ALIGNMENT_LEFT, -1, 15).x) + 50
	var y := p.y - 6 if e.key == "moc" else maxf(92 if battle.scanned and e.slot > 1 else 66, p.y - 39 * 4 - 12)
	var x := clampf(p.x - 16 if e.key == "mang" else p.x - w / 2, 590, (1064 if y < 90 else 1272) - w)
	box(x, y - 17, w, 34, 32 if known else 2, col)
	pic("int_%s%s" % ["far" if i.type == "attack" and e.ranged else i.type, "_sys" if known else ""], snappedf(x, 4) - 4, snappedf(y - 18, 4))
	text(lab, x + 36, y, 15, c(35) if known else col, "left", { rim = false })

func _pops() -> void:
	for n in stage.pops.size():
		var p: Dictionary = stage.pops[n]
		var up := 0
		for q in range(n + 1, stage.pops.size()):
			if stage.pops[q].u == p.u:
				up += 1
		var s: Dictionary = stage.seen(p.u)
		var at := Vector2(s.pos.x * 4 + (-76 if p.u.side == "ally" else 76), s.pos.y * 4 - 112 - up * 30 - minf(16, p.t * 90))
		var k := 1.0 - clampf((p.t - 0.95) / 0.25, 0, 1)
		text(p.text, at.x, at.y, 20 if p.big else 14, Color(Color(POP[p.kind]), 1.0 if k > 0.5 else 0.6), "center", { k = 2, bold = p.big })

func _system() -> void: # the one cyan thing on the screen
	var x := 16.0 + ((int(stage.time * 60) % 3 - 1) * 4 if glitch > 0 else 0)
	box(x, 4, 560, 76, 32, c(34))
	para(sys_cur.substr(0, int(sys_shown)), x + 16, 21, 524, 16, c(35), 19)
	draw_rect(Rect2(x + 12, 52, 536, 2), c(33))
	text("NHIỆM VỤ: Quét Mộc Tinh lúc nó đang gồng chiêu.", x + 16, 64, 14, Color("6FB6C2") if battle.quest == "fail" else c(34), "left", { rim = false })
	text({ on = "ĐANG LÀM", done = "XONG", fail = "HỎNG" }[battle.quest], x + 546, 64, 14, c(35) if battle.quest == "done" else Color("FF3DCB") if battle.quest == "fail" else c(34), "right", { rim = false })
	if glitch > 0:
		for i in 4:
			draw_rect(Rect2(x + int(fmod(i * 137 + stage.time * 900, 560) / 4) * 4, 20 + i * 16, 40 + i * 20, 4), Color("FF3DCB"))
	zones.append([Rect2(16, 4, 560, 76), func(): sys_shown = sys_cur.length()])

func _hint() -> void:
	if battle.over != "":
		return
	var a := ""
	var b := ""
	if battle.phase == "enemy":
		b = "Lượt địch..."
	elif main.swapping:
		b = "Đổi %s với ai?" % main.swap_a.name if main.swap_a else "Hoán đổi: chọn tướng thứ nhất (Esc: thôi)"
	elif main.pending != "":
		a = battle.DATA.skills[main.pending].name + ":"
		b = "chọn mục tiêu (Tab, Enter)"
	elif stage.selected:
		a = stage.selected.name + ":"
		b = "chọn chiêu Q W E"
	else:
		b = "Hết người đánh: Kết thúc lượt (Space)"
	if a != "":
		text(a, 596, 24, 17, c(15))
	text(b, 596, 48 if a != "" else 26, 17, c(7))

func _commands() -> void:
	pic("bar", 0, 564)
	text("Linh khí chung: %d/%d" % [battle.lk, battle.tune.linhKhiMax], 14, 586, 16, Color("FF9A7A") if int(lk_flash * 10) % 2 else c(6), "left", { rim = false })
	for i in int(battle.tune.linhKhiMax):
		pic("drop_on" if i < battle.lk else "drop_off", 12 + i * 28, 600)
	text("Năng lượng Hệ thống: %d/%d" % [battle.se, battle.tune.sysEnergyMax], 14, 654, 16, c(34), "left", { rim = false })
	for i in int(battle.tune.sysEnergyMax):
		draw_rect(Rect2(16 + i * 32, 672, 24, 24), c(33))
		draw_rect(Rect2(20 + i * 32, 676, 16, 16), c(34) if i < battle.se else c(32))
		if i < battle.se:
			draw_rect(Rect2(20 + i * 32, 676, 16, 4), c(35))
	var u = stage.selected if battle.phase == "player" else null
	if u:
		var ids: Array = battle.DATA.heroes[u.key].skills
		for i in ids.size():
			var sk: Dictionary = battle.DATA.skills[ids[i]]
			var x := 252 + i * 272
			var ok: bool = sk.cost <= battle.lk
			var on: bool = main.pending == ids[i]
			box(x, 574, 264, 84, 9 if on else 8 if ok else 1, c(15) if on else c(14) if ok else c(3))
			pic("key_on" if ok else "key_off", x + 12, 588)
			text("QWE"[i], x + 24, 598, 16, c(15) if ok else c(4), "center", { rim = false })
			text(sk.name, x + 40, 598, 16, c(7) if ok else c(4), "left", { rim = false })
			if sk.cost > 0:
				pic("drop_cost", x + 228, 584)
				text(str(int(sk.cost)), x + 228, 598, 16, c(15) if ok else Color("FF9A7A"), "right", { rim = false })
			else:
				text("Miễn phí", x + 252, 598, 14, c(23), "right", { rim = false })
			para(sk.desc, x + 16, 621, 236, 13, c(6) if ok else c(4), 17)
			zones.append([Rect2(x, 574, 264, 84), main.choose_skill.bind(i)])
	else:
		text("Chọn một người còn lượt (bấm vào họ hoặc phím 1–4)" if battle.phase == "player" else "Địch đang ra đòn...", 660, 616, 17, c(5), "center", { rim = false })
	for i in 4:
		var s: Dictionary = battle.DATA.sys[i]
		var x := 252 + i * 204
		var ok: bool = battle.can_sys(s.id)
		var on: bool = (s.id == "swap" and main.swapping) or (s.id == "scan" and battle.scanned) or (s.id == "hack" and battle.hack)
		box(x, 664, 196, 46, 33 if on else 32, c(35) if on else c(34) if ok else c(33))
		text("%s  %s" % [s.k, s.name], x + 14, 687, 15, c(35) if ok or on else Color("6FA0AC"), "left", { rim = false })
		text(str(int(s.cost)), x + 180, 687, 15, c(34) if ok else Color("6FA0AC"), "right", { rim = false })
		zones.append([Rect2(x, 664, 196, 46), main.choose_sys.bind(s.id)])
	var left: int = battle.allies().filter(func(a): return not a.dead and not a.acted).size()
	var mine: bool = battle.phase == "player" and battle.over == ""
	pic("gong_ready" if mine and left == 0 else "gong_on" if mine else "gong_off", 1076, 576)
	text("Kết thúc lượt" if mine else "Lượt địch", 1172, 616, 13, c(7), "center", { k = 2, bold = false })
	if mine:
		text("phím Space", 1172, 648, 14, c(6), "center", { rim = false })
		text("Còn %d chưa đánh" % left if left else "Cả đội đã đánh", 1172, 676, 15, c(15), "center", { rim = false })
	zones.append([Rect2(1076, 574, 192, 136), main.finish_turn])

func _result() -> void:
	zones = []
	draw_rect(Rect2(0, 0, 1280, 720), Color(0.05, 0.043, 0.078, 0.62))
	var won: bool = battle.over == "win"
	box(340, 250, 600, 220, 2, c(14) if won else c(10))
	text("THẮNG" if won else "CẢ ĐỘI GỤC", 640, 296, 22, c(15) if won else Color("FF9A7A"), "center", { k = 2 })
	text("Nhiệm vụ oái oăm: %s · %d lượt" % ["XONG" if battle.quest == "done" else "hỏng", battle.turn], 640, 350, 18, c(6), "center", { rim = false })
	box(520, 392, 240, 46, 9, c(14))
	text("Đánh lại (Enter)", 640, 415, 17, c(7), "center", { rim = false })
	zones.append([Rect2(520, 392, 240, 46), main.restart])
