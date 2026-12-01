extends Node2D

const UI := preload("res://game/interface.gd")
const RECTANGLES := [
	Rect2(13, 240, 33, 33), Rect2(81, 240, 33, 33),
	Rect2(47, 207, 33, 33), Rect2(47, 240, 33, 33), Rect2(444, 235, 56, 38),
]
const MARKS := ["‹", "›", "˄", "˅", "ACT"]
var buttons: Array[TouchScreenButton] = []


func _ready() -> void:
	for index in RECTANGLES.size():
		var rect: Rect2 = RECTANGLES[index]
		var key := TouchScreenButton.new()
		key.action = Controls.DIRECTIONS[index] if index < 4 else &"interact"
		key.position = rect.get_center()
		var shape := RectangleShape2D.new()
		shape.size = rect.size
		key.shape = shape
		key.passby_press = index < 4
		add_child(key)
		buttons.append(key)
		key.pressed.connect(queue_redraw)
		key.released.connect(queue_redraw)


func _draw() -> void:
	for index in RECTANGLES.size():
		var rect: Rect2 = RECTANGLES[index]
		var background := Color(0.11, 0.2, 0.2, 0.88)
		if buttons[index].is_pressed():
			background = Color("#68805d")
		draw_rect(rect, background)
		draw_rect(rect, UI.GOLD, false)
		var font := ThemeDB.fallback_font
		var width := font.get_string_size(MARKS[index], HORIZONTAL_ALIGNMENT_LEFT, -1, 13).x
		draw_string(font, rect.get_center() + Vector2(-width / 2.0, 5), MARKS[index],
			HORIZONTAL_ALIGNMENT_LEFT, -1, 13, UI.PAPER)
