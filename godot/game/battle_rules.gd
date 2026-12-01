extends RefCounted

const STAGE_MULTIPLIERS := [0.4, 0.5, 0.66, 1.0, 1.5, 2.0, 2.5]

var rng := RandomNumberGenerator.new()
var ally: Dictionary
var foe: Dictionary
var calm := 0
var opened := false


func _init(ally_id: int, foe_id: int) -> void:
	ally = combatant(Content.creatures[ally_id])
	foe = combatant(Content.creatures[foe_id])


func combatant(species: Dictionary) -> Dictionary:
	var stats := {}
	for key: String in species.base:
		stats[key] = floori(species.base[key] * species.level / 50.0) + 5
	stats.hp += int(species.level) + 5
	var pp := {}
	for move_id: String in species.equipped:
		pp[move_id] = int(Content.data.moves[move_id].pp)
	return {
		"species": species,
		"stats": stats,
		"hp": stats.hp,
		"stages": {"atk": 0, "def": 0, "spd": 0},
		"pp": pp,
	}


func can_spare() -> bool:
	return calm >= calm_needed()


func calm_needed() -> int:
	return int(Content.data.mercyCalm) - int(opened)


func act(option: Dictionary) -> bool:
	var effect: Dictionary = Content.data.actEffects[option.effect]
	calm = mini(calm + int(effect.calm), int(Content.data.mercyCalm))
	if effect.has("weaken"):
		var stat: String = effect.weaken.stat
		foe.stages[stat] = maxi(-3, foe.stages[stat] - int(effect.weaken.stages))
	if effect.has("mend"):
		ally.hp = mini(ally.stats.hp, roundi(ally.hp + ally.stats.hp * effect.mend))
	opened = opened or effect.get("opens", false)
	return not effect.get("delay", false)


func staged(member: Dictionary, stat: String) -> int:
	return maxi(1, floori(member.stats[stat] * STAGE_MULTIPLIERS[member.stages[stat] + 3]))


func effectiveness(move: Dictionary, member: Dictionary) -> float:
	var factor := 1.0
	for type: String in member.species.types:
		factor *= Content.data.typeChart[move.type][type]
	return factor


func attack(attacker: Dictionary, defender: Dictionary, move_id: String) -> String:
	var move: Dictionary = Content.data.moves[move_id]
	attacker.pp[move_id] -= 1
	var text := "%s used %s." % [attacker.species.name, move.name]
	if rng.randf() * 100.0 >= move.acc:
		return text + " It missed."
	var affinity := effectiveness(move, defender)
	var critical := rng.randf() < 0.0625
	var roll := rng.randf_range(0.85, 1.0)
	var base: float = (attacker.species.level * 0.4 + 2.0) * move.power 		* (float(staged(attacker, "atk")) / staged(defender, "def")) / 50.0 + 2.0
	var damage := maxi(1, floori(base * affinity * roll * (1.5 if critical else 1.0)))
	defender.hp = maxi(0, defender.hp - damage)
	text += " %d damage." % damage
	if critical:
		text += " Critical hit."
	return text


func foe_move() -> String:
	var chosen := ""
	var highest := 0.0
	for id: String in foe.species.equipped:
		if foe.pp[id] == 0:
			continue
		var move: Dictionary = Content.data.moves[id]
		var score: float = (move.power + 1) * effectiveness(move, ally) * move.acc
		if score > highest:
			chosen = id
			highest = score
	return chosen
