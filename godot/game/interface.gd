extends RefCounted

const INK := Color("#152729")
const PANEL := Color("#1e3535")
const PAPER := Color("#f2dfb0")
const GOLD := Color("#d6ab6c")
const PALE := Color("#a9bda1")
const LINE := Color("#718365")


static func skin(background: Color, edge: Color, thickness := 1) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = background
	style.border_color = edge
	style.set_border_width_all(thickness)
	style.content_margin_left = 8
	style.content_margin_right = 8
	style.content_margin_top = 3
	style.content_margin_bottom = 3
	return style


static func panel(parent: Control, rect: Rect2, accent := LINE) -> Panel:
	var result := Panel.new()
	result.position = rect.position
	result.size = rect.size
	result.mouse_filter = Control.MOUSE_FILTER_IGNORE
	result.add_theme_stylebox_override("panel", skin(PANEL, accent))
	parent.add_child(result)
	return result


static func label(parent: Control, title: String, rect: Rect2, size: int,
		color := PAPER, wrap := false) -> Label:
	var result := Label.new()
	result.text = title
	result.position = rect.position
	result.size = rect.size
	result.mouse_filter = Control.MOUSE_FILTER_IGNORE
	result.add_theme_font_size_override("font_size", size)
	result.add_theme_color_override("font_color", color)
	result.add_theme_color_override("font_shadow_color", INK)
	result.add_theme_constant_override("shadow_offset_y", 1)
	if wrap:
		result.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	parent.add_child(result)
	return result


static func button(parent: Control, title: String, rect: Rect2) -> Button:
	var result := Button.new()
	result.text = title
	result.position = rect.position
	result.size = rect.size
	result.add_theme_font_size_override("font_size", 11)
	result.add_theme_color_override("font_color", PAPER)
	result.add_theme_color_override("font_hover_color", Color("#fff1cb"))
	result.add_theme_color_override("font_pressed_color", Color("#fff1cb"))
	result.add_theme_color_override("font_focus_color", Color("#fff1cb"))
	result.add_theme_color_override("font_disabled_color", Color("#879286"))
	result.add_theme_stylebox_override("normal", skin(Color("#294344"), LINE))
	result.add_theme_stylebox_override("hover", skin(Color("#3a5350"), GOLD))
	result.add_theme_stylebox_override("pressed", skin(Color("#405b4e"), GOLD))
	result.add_theme_stylebox_override("focus", skin(Color.TRANSPARENT, GOLD, 2))
	result.add_theme_stylebox_override("disabled", skin(INK, Color("#43534d")))
	parent.add_child(result)
	return result
