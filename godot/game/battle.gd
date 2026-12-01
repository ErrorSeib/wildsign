extends Control

signal concluded(outcome: String)

const UI := preload("res://game/interface.gd")
const RULES := preload("res://game/battle_rules.gd")
const ARENA := preload("res://assets/millrace_battle.png")
const ALLY := [
	preload("res://assets/spriglet_0.png"), preload("res://assets/spriglet_1.png"),
	preload("res://assets/spriglet_2.png"),
]
const FOE := [
	preload("res://assets/crabble_0.png"), preload("res://assets/crabble_1.png"),
	preload("res://assets/crabble_2.png"),
]
const START_POINTS := [Vector2(170, 130), Vector2(371, 94)]

var species_ids: Array[int]
var encounter_intro: String
var rules
var sprites: Array[Sprite2D] = []
var health: Array[Label] = []
var bars: Array[ColorRect] = []
var trust: Label
var message: Label
var description: Label
var options: Control
var state := "main"
var elapsed := 0.0
var busy := false
var open_text: String


func _ready() -> void:
	rules = RULES.new(species_ids[0], species_ids[1])
	open_text = encounter_intro
	var background := TextureRect.new()
	background.texture = ARENA
	background.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(background)
	for index in 2:
		var shadow := Polygon2D.new()
		shadow.color = Color("#595b43")
		for vertex in 24:
			var a := TAU * vertex / 24.0
			shadow.polygon.append((START_POINTS[index] + Vector2(cos(a) * 46.0,
				53.0 + sin(a) * 6.0)).round())
		add_child(shadow)
		var sprite := Sprite2D.new()
		sprite.texture = [ALLY, FOE][index][0]
		sprite.position = START_POINTS[index]
		sprite.scale = Vector2(2, 2)
		add_child(sprite)
		sprites.append(sprite)
	stat_plate(Vector2(13, 13), rules.ally, Color("#a6c384"), "PARTNER")
	stat_plate(Vector2(353, 13), rules.foe, Color("#de9e76"), "WILD")
	trust = UI.label(self, "", Rect2(441, 67, 61, 14), 10, UI.PAPER)
	UI.panel(self, Rect2(0, 203, 512, 85), UI.GOLD)
	message = UI.label(self, open_text, Rect2(15, 208, 481, 26), 12, UI.PAPER, true)
	description = UI.label(self, "", Rect2(16, 268, 479, 15), 10, UI.PALE)
	options = Control.new()
	options.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(options)
	refresh()
	show_main()


func _process(delta: float) -> void:
	elapsed += delta
	for index in sprites.size():
		var time := fposmod(elapsed + index * 0.82, 2.5)
		var frame := 2 if time > 2.39 else int(time * 2.0) % 2
		sprites[index].texture = [ALLY, FOE][index][frame]
		sprites[index].offset.y = roundf(sin(time * TAU / 1.25))


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("back") and not busy and state in ["act", "fight"]:
		show_main()
		get_viewport().set_input_as_handled()


func stat_plate(at: Vector2, member: Dictionary, accent: Color, category: String) -> void:
	UI.panel(self, Rect2(at, Vector2(146, 53)), accent)
	UI.label(self, category + "  /  " + member.species.types[0].to_upper(),
		Rect2(at + Vector2(8, 2), Vector2(132, 13)), 8, accent)
	UI.label(self, member.species.name,
		Rect2(at + Vector2(8, 13), Vector2(96, 22)), 16)
	UI.label(self, "Lv %d" % member.species.level,
		Rect2(at + Vector2(109, 17), Vector2(32, 13)), 10, UI.PAPER)
	var track := ColorRect.new()
	track.color = UI.INK
	track.position = at + Vector2(8, 40)
	track.size = Vector2(79, 5)
	track.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(track)
	var bar := ColorRect.new()
	bar.color = accent
	bar.size = track.size
	bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	track.add_child(bar)
	bars.append(bar)
	health.append(UI.label(self, "", Rect2(at + Vector2(95, 34), Vector2(45, 16)), 10))


func refresh() -> void:
	for index in 2:
		var member: Dictionary = [rules.ally, rules.foe][index]
		health[index].text = "%d / %d" % [member.hp, member.stats.hp]
		bars[index].size.x = roundf(79.0 * member.hp / member.stats.hp)
	trust.text = "CALM   %d / %d" % [rules.calm, rules.calm_needed()]
	trust.modulate = UI.GOLD if rules.can_spare() else Color.WHITE


func set_options(entries: Array, preferred := 0) -> void:
	for existing in options.get_children():
		options.remove_child(existing)
		existing.queue_free()
	var first: Button
	var width := (482.0 - (entries.size() - 1) * 5.0) / entries.size()
	for index in entries.size():
		var entry: Array = entries[index]
		var button := UI.button(options, entry[0], Rect2(15 + index * (width + 5), 237, width, 28))
		button.pressed.connect(entry[1])
		button.disabled = entry.size() > 3 and not entry[3]
		var hint: String = entry[2]
		button.mouse_entered.connect(func() -> void: description.text = hint)
		button.focus_entered.connect(func() -> void: description.text = hint)
		if not button.disabled and (first == null or index == preferred):
			first = button
	if first != null:
		first.grab_focus()


func show_main() -> void:
	state = "main"
	message.text = open_text
	set_options([
		["FIGHT", show_fight, "Use an equipped move."],
		["ACT", show_act, "Read Crabble or try a gesture to lower its guard."],
		["MERCY", spare, "Let Crabble go once it has lowered its guard.", rules.can_spare()],
		["RETREAT", func() -> void: concluded.emit("retreat"), "Return to the bank and recover."],
	], 2 if rules.can_spare() else 0)


func show_fight() -> void:
	state = "fight"
	message.text = "Choose Spriglet’s move."
	var entries := []
	for id: String in rules.ally.species.equipped:
		var move: Dictionary = Content.data.moves[id]
		var left := int(rules.ally.pp[id])
		entries.append(["%s  %d/%d" % [move.name, left, move.pp],
			func() -> void: fight(id), move.desc, left > 0])
	entries.append(["BACK", show_main, "Return to the other options."])
	set_options(entries)


func show_act() -> void:
	state = "act"
	message.text = "Crabble watches what you do with your hands."
	var entries := [["Check", check_foe, "Read its field note without spending a turn."]]
	for option: Dictionary in rules.foe.species.acts:
		entries.append([option.label, func() -> void: perform_act(option), option.hint])
	entries.append(["BACK", show_main, "Return to the other options."])
	set_options(entries)


func check_foe() -> void:
	message.text = rules.foe.species.flavor


func lock() -> void:
	busy = true
	options.hide()
	description.text = ""


func unlock() -> void:
	busy = false
	options.show()
	show_main()


func strike(index: int, move_id: String) -> void:
	var members := [rules.ally, rules.foe]
	message.text = rules.attack(members[index], members[1 - index], move_id)
	refresh()
	var tween := create_tween()
	var direction := 1.0 if index == 0 else -1.0
	tween.tween_property(sprites[index], "position:x", START_POINTS[index].x + direction * 25, 0.12)
	tween.parallel().tween_property(sprites[1 - index], "modulate", Color("#ffd3a5"), 0.12)
	tween.tween_property(sprites[index], "position:x", START_POINTS[index].x, 0.18)
	tween.parallel().tween_property(sprites[1 - index], "modulate", Color.WHITE, 0.18)
	tween.tween_interval(0.66)
	await tween.finished


func fight(id: String) -> void:
	lock()
	var foe_first: bool = rules.staged(rules.foe, "spd") > rules.staged(rules.ally, "spd")
	for index: int in ([1, 0] if foe_first else [0, 1]):
		var move: String = id if index == 0 else rules.foe_move()
		if not move.is_empty():
			await strike(index, move)
		if rules.foe.hp == 0:
			finish("victory", "Crabble yields the bank and slips back into the reeds.")
			return
		if rules.ally.hp == 0:
			finish("loss", "Spriglet is worn out. You carry it back from the water.")
			return
	open_text = "Crabble digs its feet into the riverbank."
	unlock()


func perform_act(option: Dictionary) -> void:
	lock()
	var reply: bool = rules.act(option)
	message.text = option.line
	refresh()
	var tween := create_tween()
	tween.tween_property(sprites[1], "position:y", START_POINTS[1].y - 5.0, 0.26)
	tween.tween_property(sprites[1], "position:y", START_POINTS[1].y, 0.27)
	tween.tween_interval(1.8)
	await tween.finished
	var move: String = rules.foe_move()
	if reply and not move.is_empty():
		await strike(1, move)
	if rules.ally.hp == 0:
		finish("loss", "Spriglet is worn out. You carry it back from the water.")
		return
	open_text = "Crabble lowers its claws. It is ready to be spared." if rules.can_spare() 		else "Crabble is watching you more closely."
	unlock()


func spare() -> void:
	if rules.can_spare():
		finish("mercy", "You lower your hands. Crabble takes its glass and goes home.")


func finish(result: String, line: String) -> void:
	message.text = line
	options.show()
	state = "result"
	busy = false
	set_options([["RETURN TO THE BANK", func() -> void: concluded.emit(result),
		"Continue exploring Alder Hollow."]])
