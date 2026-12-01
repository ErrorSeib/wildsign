extends Node

const UI := preload("res://game/interface.gd")
const BATTLE := preload("res://scenes/battle.tscn")
const TOUCH := preload("res://game/touch_controls.gd")

var exploration_hud: Control
var objective: Label
var prompt_plate: Panel
var prompt: Label
var dialogue: Panel
var speaker: Label
var speech: Label
var next: Button
var keyboard_hint: Label
var touch: Node2D
var dialog_lines: Array[String] = []
var line_index := 0
var battle: Control
var outcome := ""
var has_read_pip := false
var touch_mode := false
@onready var world = $AlderHollow


func _ready() -> void:
	var overlay := CanvasLayer.new()
	add_child(overlay)
	exploration_hud = Control.new()
	exploration_hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.add_child(exploration_hud)
	var title_plate := UI.panel(exploration_hud, Rect2(12, 12, 166, 47), UI.GOLD)
	UI.label(title_plate, "ALDER HOLLOW", Rect2(10, 4, 146, 22), 17)
	UI.label(title_plate, "Vespera   /   The Millrace", Rect2(11, 25, 145, 16), 10, UI.PALE)
	objective = UI.label(exploration_hud, "", Rect2(12, 62, 340, 17), 11)
	prompt_plate = UI.panel(exploration_hud, Rect2(12, 253, 260, 23))
	prompt = UI.label(prompt_plate, "", Rect2(8, 2, 244, 18), 10)
	dialogue = UI.panel(exploration_hud, Rect2(12, 204, 488, 71), UI.GOLD)
	speaker = UI.label(dialogue, "", Rect2(12, 3, 385, 19), 12, UI.GOLD)
	speech = UI.label(dialogue, "", Rect2(12, 22, 390, 40), 12, UI.PAPER, true)
	next = UI.button(dialogue, "NEXT  ›", Rect2(410, 30, 66, 28))
	next.focus_mode = Control.FOCUS_NONE
	next.pressed.connect(advance)
	dialogue.hide()

	touch_mode = DisplayServer.is_touchscreen_available() or "--touch" in OS.get_cmdline_user_args()
	if touch_mode:
		touch = Node2D.new()
		touch.set_script(TOUCH)
		exploration_hud.add_child(touch)
	else:
		keyboard_hint = UI.label(exploration_hud, "WASD / Arrows · E to interact   |   Stick · A",
			Rect2(279, 255, 229, 18), 9, UI.PAPER)
	update_objective()


func update_objective() -> void:
	match outcome:
		"mercy": objective.text = "Crabble made it back to the millrace."
		"victory": objective.text = "The riverbank is quiet again."
		_: objective.text = "Follow the south bank east." if has_read_pip 			else "Find Pip on the south bank."


func _process(_delta: float) -> void:
	if is_instance_valid(battle):
		return
	var target: String = world.nearby()
	prompt_plate.visible = not dialogue.visible and not target.is_empty()
	prompt_plate.position = Vector2(126, 249) if touch_mode else Vector2(12, 253)
	if prompt_plate.visible:
		var names := {"town_sign": "Read the millrace sign", "pip": "Talk to Pip",
			"merrit": "Talk to Old Merrit", "crabble": "Approach Crabble"}
		prompt.text = ("%s" if touch_mode else "E / A   ·   %s") % names[target]
	if Input.is_action_just_pressed("interact"):
		if dialogue.visible:
			advance()
		elif not target.is_empty():
			interact(target)


func interact(target: String) -> void:
	if target == "crabble":
		start_battle()
		return
	var entry := Content.object_in("alder_hollow", target)
	if target == "pip":
		has_read_pip = true
		update_objective()
	open_dialogue(entry.get("name", "Millrace Sign"), entry.lines)


func open_dialogue(title: String, lines: Array) -> void:
	dialog_lines.assign(lines)
	line_index = 0
	speaker.text = title
	world.player.enabled = false
	dialogue.show()
	prompt_plate.hide()
	if touch != null:
		touch.hide()
	if keyboard_hint != null:
		keyboard_hint.hide()
	show_line()


func show_line() -> void:
	speech.text = dialog_lines[line_index]
	next.text = "CLOSE" if line_index == dialog_lines.size() - 1 else "NEXT  ›"


func advance() -> void:
	line_index += 1
	if line_index < dialog_lines.size():
		show_line()
	else:
		dialogue.hide()
		world.player.enabled = true
		if touch != null:
			touch.show()
		if keyboard_hint != null:
			keyboard_hint.show()


func start_battle() -> void:
	world.player.enabled = false
	world.hide()
	exploration_hud.hide()
	battle = BATTLE.instantiate()
	battle.species_ids.assign(world.encounter.species)
	battle.encounter_intro = world.encounter.intro
	battle.concluded.connect(return_to_world)
	exploration_hud.get_parent().add_child(battle)


func return_to_world(result: String) -> void:
	battle.queue_free()
	battle = null
	world.show()
	exploration_hud.show()
	world.player.enabled = true
	if result in ["mercy", "victory"]:
		outcome = result
		world.resolve_encounter(result == "mercy")
		update_objective()
	else:
		world.player.position = Vector2(549, 260)
