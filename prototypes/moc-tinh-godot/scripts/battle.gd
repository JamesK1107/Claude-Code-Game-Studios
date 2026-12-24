# PROTOTYPE - NOT FOR PRODUCTION
# Question: does the Mộc Tinh battle look clearly better in Godot while playing by exactly the same rules?
# Date: 2026-12-25
# The rules of the battle, copied from the web game's js/logic.js. Draws nothing. Every random draw happens in the
# same order as there, so one seed and the same moves give the same battle (tests/compare.gd proves it).
# What the stage plays back is written to `casts`; nothing in there is read by the rules.
extends RefCounted

class Unit:
	var idx := 0
	var side := ""
	var slot := 0
	var key := ""
	var name := ""
	var max_hp := 0
	var hp := 0
	var atk := 0
	var def := 0
	var ranged := false
	var shield := 0
	var shield_t := 0
	var taunt := 0
	var guard := 0
	var ward := 0
	var burn := 0
	var weak := 0
	var stun := 0
	var acted := false
	var dead := false
	var intent := {} # type, target (Unit), row, mult
	var row := ""

static var DATA: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data.json"))

var tune: Dictionary = DATA.tune
var rng_state := 0
var units: Array[Unit] = []
var turn := 0
var phase := "player"
var lk := 0
var se := 0
var hack := false
var scanned := false
var relief_used := false
var over := ""
var quest := "on" # scan Mộc Tinh while it is winding up
var queue: Array = [] # enemies still to act this turn, then null: back to the player
var casts: Array = []
var host_lv := 1
var _cast := {}


func _rng() -> float: # mulberry32, on 32 bits like the web game
	rng_state = (rng_state + 0x6D2B79F5) & 0xFFFFFFFF
	var s := rng_state
	var t := ((s ^ (s >> 15)) * (s | 1)) & 0xFFFFFFFF
	t = (t ^ ((t + (((t ^ (t >> 7)) * (t | 61)) & 0xFFFFFFFF)) & 0xFFFFFFFF)) & 0xFFFFFFFF
	return float(t ^ (t >> 14)) / 4294967296.0


static func _round(v: float) -> int: # JavaScript's Math.round
	return int(floor(v + 0.5))


func _stat(h: Dictionary, lv: int) -> Array:
	var m: float = 1.0 + tune.levelStatPct * (lv - 1)
	return [_round(h.hp * m), _round(h.atk * m), _round(h.def * m)]


func _add(side: String, slot: int, key: String, d: Dictionary, st: Array) -> void:
	var u := Unit.new()
	u.idx = units.size()
	u.side = side
	u.slot = slot
	u.key = key
	u.name = d.name
	u.max_hp = st[0]
	u.hp = st[0]
	u.atk = st[1]
	u.def = st[2]
	u.ranged = d.ranged
	units.append(u)


func start(seed_: int, lv: int, team: Array) -> void: # team: front, front, back; null leaves a slot empty
	rng_state = seed_ & 0xFFFFFFFF
	host_lv = lv
	lk = mini(int(tune.linhKhiMax), int(tune.linhKhiStart))
	for s in 3:
		if team[s] != null:
			_add("ally", s, team[s], DATA.heroes[team[s]], _stat(DATA.heroes[team[s]], lv))
	_add("ally", 3, "host", DATA.heroes.host, _stat(DATA.heroes.host, lv))
	_add("enemy", 0, "moc", DATA.enemies.moc, [int(tune.eliteHp), int(tune.eliteAtk), int(tune.eliteDef)])
	for p in [["mang", 1], ["khi", 2]]:
		var e: Dictionary = DATA.enemies[p[0]]
		_add("enemy", p[1], p[0], e, [int(e.hp), int(e.atk), int(e.def)])
	_say("Mộc Tinh đánh theo nhịp: quất, gồng, rồi Rễ quét cả một hàng. Quét dữ liệu để biết nó quét hàng nào.")
	_start_player_turn()


func allies() -> Array:
	return units.filter(func(u): return u.side == "ally")

func enemies() -> Array:
	return units.filter(func(u): return u.side == "enemy")

static func alive(l: Array) -> Array:
	return l.filter(func(u): return not u.dead)

func host() -> Unit:
	return units.filter(func(u): return u.key == "host")[0]

static func _reach(l: Array) -> Array: # who a melee blow can touch: the front row while it stands
	var a := alive(l)
	var f := a.filter(func(u): return u.slot < 2)
	return a if f.is_empty() else f

static func _lowest(l: Array) -> Unit:
	var best: Unit = null
	for u in l:
		if best == null or float(u.hp) / u.max_hp < float(best.hp) / best.max_hp:
			best = u
	return best


# ---- What the stage hears ------------------------------------------------------------------
func _view() -> Array:
	return units.map(func(u): return { hp = u.hp, dead = u.dead, slot = u.slot, shield = u.shield, burn = u.burn, weak = u.weak, stun = u.stun, taunt = u.taunt, ward = u.ward })

func _run(id: String, who: Unit, f: Callable) -> void:
	_cast = { id = id, who = who, pops = [], says = [], targets = [] }
	f.call()
	_cast.view = _view()
	casts.append(_cast)
	_cast = {}

func _say(s: String, glitch := false) -> void:
	if _cast.is_empty():
		casts.append({ id = "say", who = null, pops = [], says = [[s, glitch]], targets = [], view = _view() })
	else:
		_cast.says.append([s, glitch])

func _target(u: Unit, hurt := false) -> void:
	if not _cast.is_empty():
		_cast.targets.append([u, hurt])

func _pop(u: Unit, s: String, kind: String, big := false) -> void:
	_rng() # the web game draws one number for every pop-up; dropping it would change the battle
	if not _cast.is_empty():
		_cast.pops.append([u, s, kind, big])


# ---- Turns -----------------------------------------------------------------------------------
func _start_player_turn() -> void:
	if over != "":
		return
	turn += 1
	phase = "player"
	if turn > 1:
		lk = mini(int(tune.linhKhiMax), lk + int(tune.linhKhiPerTurn))
	se = mini(int(tune.sysEnergyMax), se + int(tune.sysEnergyPerTurn))
	scanned = false
	hack = false
	_run("tick", null, func():
		_tick("ally")
		for u in allies():
			u.acted = u.dead
			if not u.dead and u.stun > 0:
				u.stun -= 1
				u.acted = true
				_pop(u, "Choáng, mất lượt", "gold"))
	for e in enemies():
		_choose_intent(e)
	_check_end()

func _tick(side: String) -> void:
	for u in units:
		if u.side != side or u.dead:
			continue
		if u.burn > 0:
			var d := maxi(1, _round(u.max_hp * tune.burnPct))
			u.hp = maxi(0, u.hp - d)
			u.burn -= 1
			_pop(u, "-%d Bỏng" % d, "fire")
			if u.hp <= 0:
				_kill(u)
		if u.shield_t > 0:
			u.shield_t -= 1
			if u.shield_t == 0:
				u.shield = 0
		if u.taunt > 0: u.taunt -= 1
		if u.guard > 0: u.guard -= 1
		if u.weak > 0: u.weak -= 1

func _pick_target(e: Unit) -> Unit:
	var al := alive(allies())
	if al.is_empty():
		return null
	if e.ranged:
		var w := al.map(func(u): return float(tune.rangedPicksHost) if u.key == "host" else 1.0)
		var sum := 0.0
		for x in w:
			sum += x
		var r := _rng() * sum
		for i in al.size():
			r -= w[i]
			if r <= 0:
				return al[i]
		return al[-1]
	var tau := al.filter(func(u): return u.taunt > 0)
	if not tau.is_empty():
		return tau[0]
	var l := _reach(al)
	return l[int(floor(_rng() * l.size()))]

func _choose_intent(e: Unit) -> void:
	e.intent = {}
	if e.dead:
		return
	if e.stun > 0:
		e.intent = { type = "stun" }
	elif e.key == "moc":
		match (turn - 1) % 3:
			0: e.intent = { type = "attack", target = _pick_target(e), mult = 1.0 }
			1:
				e.row = "front" if _rng() < 0.5 else "back"
				e.intent = { type = "charge", row = e.row }
			2: e.intent = { type = "big", row = e.row, mult = float(tune.bigHitMult) }
	elif _rng() < tune.enemyDefendChance:
		e.intent = { type = "defend" }
	else:
		e.intent = { type = "attack", target = _pick_target(e), mult = 1.0 }

func _check_end() -> bool:
	if over != "":
		return true
	if alive(enemies()).is_empty():
		over = "win"
		if quest == "on":
			quest = "fail"
		_say("Thắng, lại còn xong nhiệm vụ. Ông được khen, tôi được Khí Vận. Win-win." if quest == "done" else "Thắng. Nhiệm vụ thì... thôi, thắng là được.")
	elif alive(allies()).is_empty():
		over = "lose"
		_say("Toang. Cả đội nằm hết rồi. Tôi đề nghị làm lại, lần này đọc ý đồ địch giùm tôi.", true)
	return over != ""


# ---- Blows -------------------------------------------------------------------------------------
func est_damage(src: Unit, t: Unit, mult: float) -> int:
	var d := maxi(1, _round(src.atk * (1.0 - tune.weakPct if src.weak > 0 else 1.0) * mult * 100.0 / (100.0 + t.def)))
	return _round(d * tune.tauntCut) if t.guard > 0 else d

func _hit(src: Unit, t: Unit, mult: float, o := {}) -> void:
	if t == null or t.dead:
		return
	var a := float(src.atk)
	if src.weak > 0:
		a *= 1.0 - tune.weakPct
	if src.side == "ally" and hack:
		a *= 1.0 + tune.hackPct
	var dmg := maxi(1, _round(a * mult * 100.0 / (100.0 + t.def)))
	if t.guard > 0:
		dmg = _round(dmg * tune.tauntCut)
	if t.ward > 0:
		_target(t)
		t.ward = 0
		_pop(t, "Nón phép chắn!", "gold")
		return
	var left := dmg
	if t.shield > 0:
		var b := mini(t.shield, left)
		t.shield -= b
		left -= b
		_pop(t, "-%d khiên" % b, "shield")
		if t.shield <= 0:
			t.shield_t = 0
	_target(t, left > 0)
	if left > 0:
		t.hp = maxi(0, t.hp - left)
		_pop(t, "-%d" % left, "hurt" if t.side == "ally" else "hit", true)
		if o.get("burn", false):
			t.burn = 3
			_pop(t, "Bỏng", "fire")
		if o.get("stun", false):
			t.stun = 1
	if t.hp <= 0 and not t.dead:
		_kill(t)

func _kill(t: Unit) -> void:
	t.dead = true
	t.shield = 0
	t.burn = 0
	t.weak = 0
	t.taunt = 0
	t.intent = {}
	if t.side == "ally":
		_pop(t, "Gục", "hurt")
		if t.key == "host":
			_say("Ký chủ gục. Tôi mất kết nối với... ông. Kỹ năng Hệ thống khóa cho tới hết trận.", true)

func _shield(u: Unit, amt: int, turns: int) -> void:
	u.shield = maxi(u.shield, amt)
	u.shield_t = turns
	_target(u)
	_pop(u, "Khiên %d" % amt, "shield")

func _heal(t: Unit, h: int) -> void:
	_target(t)
	t.hp = mini(t.max_hp, t.hp + h)
	_pop(t, "+%d" % h, "heal", true)


# ---- The player's moves ----------------------------------------------------------------------------
func valid_targets(id: String) -> Array:
	match DATA.skills[id].target:
		"melee": return _reach(enemies())
		"enemy": return alive(enemies())
		"ally": return alive(allies())
	return []

func can_use(u: Unit, id: String) -> bool:
	return phase == "player" and over == "" and not u.dead and not u.acted and DATA.skills[id].cost <= lk

func skill(u: Unit, id: String, t: Unit) -> void:
	_run(id, u, _do_skill.bind(u, id, t))
	_check_end()

func _do_skill(u: Unit, id: String, t: Unit) -> void:
	lk -= int(DATA.skills[id].cost)
	u.acted = true
	match id:
		"danh", "ky": _hit(u, t, 1.0)
		"gay": _hit(u, t, tune.goMult)
		"roi": _hit(u, t, tune.roiMult)
		"nhotre":
			for e in _reach(enemies()):
				_hit(u, e, tune.treMult)
			_say("Nhổ cả bụi tre mà quật. Đây mới gọi là xanh, sạch, đẹp.")
		"dungnui":
			for a in alive(allies()).filter(func(x): return x.slot < 2):
				_shield(a, int(tune.nuiShield), 2)
		"nuichong":
			u.taunt = 1
			u.guard = 1
			_pop(u, "Khiêu khích", "gold")
		"gaythan": _heal(t, _round(t.max_hp * tune.gayHeal))
		"nonphep":
			for a in alive(allies()):
				a.burn = 0
				a.weak = 0
				a.stun = 0
				a.ward = 1
				_pop(a, "Nón phép", "gold")

func can_sys(id: String) -> bool:
	if phase != "player" or over != "" or host().dead or (id == "relief" and relief_used):
		return false
	if id == "swap" and allies().size() < 3:
		return false
	return DATA.sys.filter(func(s): return s.id == id)[0].cost <= se

func use_sys(id: String) -> void:
	se -= int(DATA.sys.filter(func(s): return s.id == id)[0].cost)
	_run(id, host(), _do_sys.bind(id))

func _do_sys(id: String) -> void:
	match id:
		"scan":
			scanned = true
			_say("Đã quét. Nó định đánh ai, bao nhiêu, ghi trên đầu nó cả rồi đấy.")
			if quest == "on" and alive(enemies()).any(func(e): return e.key == "moc" and e.intent.get("type", "") in ["charge", "big"]):
				quest = "done"
				se = mini(int(tune.sysEnergyMax), se + int(tune.sysEnergyQuest))
				_say("Nhiệm vụ xong! +%d năng lượng Hệ thống, +%d Khí Vận sau trận. Thấy chưa, tin tôi là đúng." % [tune.sysEnergyQuest, tune.khiVanQuest])
		"hack":
			hack = true
			_say("Hack chỉ số: +%d%% sức đánh lượt này. Đừng hỏi tôi lấy chỉ số ở đâu ra." % _round(tune.hackPct * 100), true)
		"relief":
			relief_used = true
			for u in alive(allies()):
				_heal(u, _round(u.max_hp * tune.reliefPct))
			_say("Gói cứu trợ! Khuyến mãi duy nhất hôm nay.")

func swap(a: Unit, b: Unit) -> void:
	se -= 1
	_run("swap", host(), func():
		_target(a)
		_target(b)
		var s := a.slot
		a.slot = b.slot
		b.slot = s)


# ---- The enemies' turn: end_turn(), then enemy_step() until it is the player's again ------------------
func end_turn() -> void:
	phase = "enemy"
	_run("tick", null, func(): _tick("enemy"))
	queue = alive(enemies())
	queue.append(null)

func enemy_step() -> void:
	var e: Unit = queue.pop_front()
	if e == null:
		if not _check_end():
			_start_player_turn()
		return
	if e.dead or e.intent.is_empty():
		return
	var id: String = e.intent.type
	_run("e_" + e.key if id == "attack" else "tick" if id == "stun" else id, e, func(): _enemy_act(e, e.intent))

func _enemy_act(e: Unit, i: Dictionary) -> void:
	match i.type:
		"stun":
			e.stun -= 1
			_pop(e, "Choáng", "gold")
			return
		"defend":
			_shield(e, int(tune.defendShield), 1)
			return
		"charge":
			_pop(e, "Gồng chiêu...", "gold")
			return
	var al := alive(allies())
	if al.is_empty():
		return
	var tau := al.filter(func(u): return u.taunt > 0)
	if i.type == "big":
		var tg := tau
		if tg.is_empty():
			tg = al.filter(func(u): return (u.slot < 2) == (i.row == "front"))
		if tg.is_empty():
			tg = al
		for t in tg:
			_hit(e, t, i.mult, { stun = true })
		if tau.is_empty():
			_say("Rễ quét hàng %s! Lần sau Quét dữ liệu trước đi, gói đó rẻ mà." % ("trước" if i.row == "front" else "sau"), true)
		else:
			_say("%s chịu thay cả đội. Thế mới là Hộ vệ." % tau[0].name)
		return
	var t: Unit = i.target
	if not e.ranged:
		var reach := _reach(al)
		if not tau.is_empty():
			t = tau[0]
		elif t == null or t.dead or t not in reach:
			t = _lowest(reach)
	elif t == null or t.dead:
		t = _lowest(al)
	_hit(e, t, i.mult, { burn = DATA.enemies[e.key].get("burn", false) })
