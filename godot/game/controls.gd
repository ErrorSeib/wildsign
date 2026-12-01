extends Node

const DIRECTIONS := [&"walk_left", &"walk_right", &"walk_up", &"walk_down"]


func _ready() -> void:
	bind(DIRECTIONS[0], [KEY_A, KEY_LEFT], JOY_BUTTON_DPAD_LEFT, JOY_AXIS_LEFT_X, -1)
	bind(DIRECTIONS[1], [KEY_D, KEY_RIGHT], JOY_BUTTON_DPAD_RIGHT, JOY_AXIS_LEFT_X, 1)
	bind(DIRECTIONS[2], [KEY_W, KEY_UP], JOY_BUTTON_DPAD_UP, JOY_AXIS_LEFT_Y, -1)
	bind(DIRECTIONS[3], [KEY_S, KEY_DOWN], JOY_BUTTON_DPAD_DOWN, JOY_AXIS_LEFT_Y, 1)
	bind(&"interact", [KEY_E, KEY_SPACE, KEY_ENTER], JOY_BUTTON_A)
	bind(&"back", [KEY_ESCAPE, KEY_BACKSPACE], JOY_BUTTON_B)
	for event in InputMap.action_get_events(&"interact"):
		InputMap.action_add_event(&"ui_accept", event)
	for index in DIRECTIONS.size():
		var ui_action: StringName = [&"ui_left", &"ui_right", &"ui_up", &"ui_down"][index]
		for event in InputMap.action_get_events(DIRECTIONS[index]):
			InputMap.action_add_event(ui_action, event)


func bind(action: StringName, keys: Array, button: int, axis := -1, direction := 0) -> void:
	InputMap.add_action(action, 0.25)
	for code: int in keys:
		var event := InputEventKey.new()
		event.physical_keycode = code
		InputMap.action_add_event(action, event)
	var pad := InputEventJoypadButton.new()
	pad.button_index = button
	InputMap.action_add_event(action, pad)
	if axis >= 0:
		var stick := InputEventJoypadMotion.new()
		stick.axis = axis
		stick.axis_value = direction
		InputMap.action_add_event(action, stick)
