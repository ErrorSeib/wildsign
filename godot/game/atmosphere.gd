extends Node2D

var time := 0.0
var motes: Array[Vector3] = []


func _ready() -> void:
	var random := RandomNumberGenerator.new()
	random.seed = 417
	for index in 68:
		motes.append(Vector3(random.randf_range(12, 740), random.randf_range(96, 323),
			random.randf_range(0, TAU)))


func _process(delta: float) -> void:
	time += delta
	queue_redraw()


func _draw() -> void:
	for mote in motes:
		var alpha := maxf(0.0, sin(time * 1.05 + mote.z)) * 0.64
		var point := Vector2(mote.x + sin(time * 0.32 + mote.z) * 9.0,
			mote.y + cos(time * 0.41 + mote.z) * 5.0).floor()
		draw_rect(Rect2(point, Vector2.ONE), Color(1.0, 0.81, 0.48, alpha))
	for index in 13:
		var x := fposmod(index * 56.17 + time * 8.0, 760.0)
		if x < 363.0 or x > 430.0:
			var point := Vector2(floorf(x), 184 + (index * 7) % 14)
			var alpha := 0.15 + 0.16 * sin(time * 1.4 + index)
			draw_rect(Rect2(point, Vector2(7, 1)), Color(0.63, 0.83, 0.73, alpha))
