extends CharacterBody2D

const SHEET := preload("res://assets/player.png")
const SPEED := 84.0

var enabled := true
var facing := 2
var phase := 0.0
var sprite := Sprite2D.new()


func _ready() -> void:
	add_child(sprite)
	sprite.texture = SHEET
	sprite.hframes = 4
	sprite.vframes = 4
	sprite.position = Vector2(0, -14)
	sprite.frame = facing * 4


func _physics_process(delta: float) -> void:
	var direction := Vector2.ZERO
	if enabled:
		direction = Input.get_vector(
			Controls.DIRECTIONS[0], Controls.DIRECTIONS[1],
			Controls.DIRECTIONS[2], Controls.DIRECTIONS[3]
		)
	velocity = direction * SPEED
	move_and_slide()
	if direction.length_squared() > 0.0:
		if absf(direction.x) > absf(direction.y):
			facing = 2 if direction.x > 0.0 else 1
		else:
			facing = 0 if direction.y > 0.0 else 3
		phase += get_real_velocity().length() * delta / 7.0
	else:
		phase = 0.0
	sprite.frame = facing * 4 + (int(phase) % 4)
