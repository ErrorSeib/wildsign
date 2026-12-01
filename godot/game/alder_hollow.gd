extends Node2D

const MEADOW := preload("res://assets/alder_hollow.png")
const CRAB := preload("res://assets/crabble_0.png")
const ACTOR_ART := {
	"merrit": preload("res://assets/merrit.png"),
	"pip": preload("res://assets/pip.png"),
	"crabble": CRAB,
}
const MOTES := preload("res://game/atmosphere.gd")

var encounter: Dictionary
var actors: Array[Dictionary] = []
var actor_sprites: Dictionary = {}
var encounter_resolved := false
var encounter_collider: CollisionShape2D
@onready var player = $Player


func _ready() -> void:
	var layout := Content.read_json("res://content/alder_hollow.json")
	encounter = layout.encounter
	var ground := Sprite2D.new()
	ground.texture = MEADOW
	ground.centered = false
	ground.z_index = -3
	add_child(ground)
	var air := Node2D.new()
	air.set_script(MOTES)
	air.z_index = 2
	add_child(air)
	var barriers := StaticBody2D.new()
	add_child(barriers)
	for coordinates: Array in layout.collision:
		add_barrier(barriers, coordinates)
	var width := int(layout.size[0])
	var height := int(layout.size[1])
	for coordinates in [[-8, 0, 8, height], [width, 0, 8, height],
			[0, -8, width, 8], [0, height, width, 8]]:
		add_barrier(barriers, coordinates)
	player.position = Vector2(layout.spawn[0], layout.spawn[1])
	player.get_node("Camera2D").reset_smoothing()
	y_sort_enabled = true
	for entry: Dictionary in layout.actors:
		var point := Vector2(entry.position[0], entry.position[1])
		entry["point"] = point
		actors.append(entry)
		if entry.art == "none":
			continue
		var actor := Node2D.new()
		actor.position = point
		add_child(actor)
		var sprite := Sprite2D.new()
		sprite.texture = ACTOR_ART[entry.art]
		if entry.art == "crabble":
			sprite.scale = Vector2(0.45, 0.45)
			sprite.offset = Vector2(0, -25)
		else:
			sprite.offset = Vector2(0, -14)
		actor.add_child(sprite)
		actor_sprites[entry.id] = actor
		var collider := add_barrier(barriers, [point.x - 5, point.y - 4, 10, 8])
		if entry.id == "crabble":
			encounter_collider = collider


func add_barrier(body: StaticBody2D, coordinates: Array) -> CollisionShape2D:
	var shape := RectangleShape2D.new()
	shape.size = Vector2(coordinates[2], coordinates[3])
	var collider := CollisionShape2D.new()
	collider.shape = shape
	collider.position = Vector2(coordinates[0], coordinates[1]) + shape.size / 2.0
	body.add_child(collider)
	return collider


func nearby() -> String:
	var target := ""
	var distance := 28.0
	for entry in actors:
		if entry.id == "crabble" and encounter_resolved:
			continue
		var gap: float = player.position.distance_to(entry.point)
		if gap < distance:
			target = entry.id
			distance = gap
	return target


func resolve_encounter(spared: bool) -> void:
	encounter_resolved = true
	encounter_collider.set_deferred("disabled", true)
	if spared:
		var crab: Node2D = actor_sprites.crabble
		var exit := create_tween().set_parallel()
		exit.tween_property(crab, "position", crab.position + Vector2(24, -36), 0.65)
		exit.tween_property(crab, "modulate:a", 0.0, 0.65)
		await exit.finished
	actor_sprites.crabble.hide()
