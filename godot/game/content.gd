extends Node

var data: Dictionary
var zones := {}
var creatures := {}


func _ready() -> void:
	data = read_json("res://content/legacy_slice.json")
	assert(data.get("schema") == 1, "Unsupported legacy content schema")
	for zone: Dictionary in data.zones:
		zones[zone.id] = zone
	for creature: Dictionary in data.species:
		creatures[int(creature.id)] = creature


func read_json(path: String) -> Dictionary:
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	assert(parsed is Dictionary, "Invalid JSON content in " + path)
	return parsed


func object_in(zone_id: String, object_id: String) -> Dictionary:
	for entry: Dictionary in zones[zone_id].objects:
		if entry.id == object_id:
			return entry
	push_error("Missing source object %s/%s" % [zone_id, object_id])
	return {}
