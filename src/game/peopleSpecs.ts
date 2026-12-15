/**
 * Pass 33 (0.76.275): the role sheet for every person sprite.
 *
 * Each entry is a design, not a palette swap: build, garment, hair, headgear, prop and bag all come
 * from what the data says the person is (job, title, trainer class, where they stand). Player looks
 * are keyed `look:<label>`; placed objects are keyed `<zoneId>:<objectId>` because ids repeat across
 * zones (merrit, tam, cist, orin...). Art only: no name, class, line, team, position or stock lives
 * here, and nothing here is read by the simulation.
 */
export type Build = 'slim' | 'normal' | 'stout' | 'tall' | 'child';
export type Garment = 'tunic' | 'coat' | 'apron' | 'armour' | 'robe' | 'cloak' | 'overalls';
export type Headgear = 'none' | 'cap' | 'brim' | 'hood' | 'helm' | 'kerchief' | 'toque';
export type HairStyle = 'short' | 'long' | 'bun' | 'bald' | 'braid' | 'wild';
export type PropKind =
  | 'none'
  | 'staff' | 'stick' | 'cane' | 'spear' | 'sword' | 'hammer' | 'mallet' | 'pick' | 'axe'
  | 'shears' | 'sickle' | 'oar' | 'rod' | 'net' | 'spade' | 'ladle' | 'broom'
  | 'lantern' | 'banner' | 'spyglass'
  | 'book' | 'scroll' | 'basket' | 'bucket' | 'tray' | 'loaf' | 'flask' | 'herb' | 'reeds'
  | 'bell' | 'keys' | 'coins' | 'rope' | 'scales';
export type Bag = 'none' | 'satchel' | 'pack' | 'shield';

export interface Spec {
  build: Build;
  garment: Garment;
  hair: HairStyle;
  head: Headgear;
  prop: PropKind;
  bag: Bag;
  apron?: 'linen' | 'leather';
  mark?: 'cross' | 'sigil';
  beard?: boolean;
  shortSleeves?: boolean;
  hatCol?: string;
}

const D = (
  build: Build,
  garment: Garment,
  hair: HairStyle,
  head: Headgear,
  prop: PropKind = 'none',
  bag: Bag = 'none',
  extra: Partial<Spec> = {},
): Spec => ({ build, garment, hair, head, prop, bag, ...extra });

export const LOOK_SPECS: Record<string, Spec> = {
  'Mill cap': D('normal', 'tunic', 'short', 'cap', 'basket'),
  'Bare-headed': D('slim', 'tunic', 'wild', 'none', 'stick', 'satchel'),
  'Dark coat': D('tall', 'coat', 'short', 'brim', 'book', 'satchel'),
  'Sun-bleached': D('normal', 'tunic', 'short', 'none', 'staff', 'pack'),
  'Quarry hand': D('stout', 'overalls', 'short', 'cap', 'hammer', 'none', { beard: true }),
  'Moor runner': D('slim', 'cloak', 'long', 'hood', 'staff', 'satchel'),
  'Foundry coat': D('normal', 'coat', 'short', 'cap', 'hammer', 'satchel'),
  'Tide watcher': D('tall', 'coat', 'short', 'brim', 'spyglass', 'satchel', { hatCol: '#4a6fa5' }),
  'Orchard keeper': D('normal', 'apron', 'short', 'brim', 'basket', 'satchel', { apron: 'linen' }),
  'Bellringer': D('slim', 'robe', 'long', 'none', 'bell', 'satchel'),
};

export const PEOPLE_SPECS: Record<string, Spec> = {
  /* ---- menders (9): apron and cross, different builds and bags ---- */
  'alder_hollow:mender_ilse': D('normal', 'apron', 'bun', 'none', 'flask', 'satchel', { apron: 'linen', mark: 'cross' }),
  'foundry_yard:forge_mender': D('stout', 'apron', 'short', 'cap', 'flask', 'satchel', { apron: 'leather', mark: 'cross', beard: true }),
  'brann_house:brann': D('tall', 'apron', 'short', 'none', 'flask', 'satchel', { apron: 'linen', mark: 'cross', beard: true }),
  'bellwether:bell_mender': D('slim', 'apron', 'long', 'hood', 'herb', 'satchel', { apron: 'linen', mark: 'cross' }),
  'saltmarch:salt_mender': D('normal', 'apron', 'long', 'kerchief', 'scroll', 'satchel', { apron: 'linen', mark: 'cross' }),
  'coppervale:copper_mender': D('normal', 'apron', 'bun', 'none', 'flask', 'satchel', { apron: 'linen', mark: 'cross' }),
  'highfen:fen_mender': D('slim', 'apron', 'short', 'kerchief', 'herb', 'satchel', { apron: 'linen', mark: 'cross', hatCol: '#4f6f6a' }),
  'thornhollow:thorn_mender': D('tall', 'apron', 'short', 'brim', 'sickle', 'satchel', { apron: 'linen', mark: 'cross', hatCol: '#6f8a4f' }),
  'vesper_keep:keep_mender': D('normal', 'coat', 'short', 'none', 'flask', 'satchel', { mark: 'cross', beard: true }),

  /* ---- shopkeepers (8): coin and bag on every one ---- */
  'alder_hollow:harlow': D('stout', 'apron', 'short', 'cap', 'coins', 'satchel', { apron: 'linen' }),
  'slagmoor:shop_seppa': D('slim', 'coat', 'short', 'brim', 'coins', 'satchel'),
  'bellwether:bell_shop': D('tall', 'coat', 'short', 'brim', 'book', 'satchel', { beard: true }),
  'saltmarch:salt_shop': D('normal', 'apron', 'bun', 'kerchief', 'coins', 'satchel', { apron: 'linen' }),
  'coppervale:copper_shop': D('stout', 'apron', 'short', 'cap', 'flask', 'satchel', { apron: 'leather', beard: true }),
  'highfen:fen_shop': D('normal', 'coat', 'short', 'brim', 'basket', 'satchel', { beard: true }),
  'thornhollow:thorn_shop': D('stout', 'apron', 'short', 'cap', 'flask', 'satchel', { apron: 'leather', beard: true }),
  'vesper_keep:keep_shop': D('tall', 'coat', 'short', 'cap', 'scroll', 'satchel'),

  /* ---- townsfolk (52) ---- */
  'alder_hollow:merrit': D('normal', 'cloak', 'short', 'none', 'staff', 'satchel', { beard: true }),
  'alder_hollow:pip': D('child', 'tunic', 'short', 'cap', 'stick'),
  'alder_cooperage:cooper_tace': D('normal', 'apron', 'short', 'cap', 'mallet', 'satchel', { apron: 'leather', beard: true }),
  'rook_cellar:cellar_ondine': D('slim', 'cloak', 'long', 'none', 'basket'),
  'millrace_path:bo': D('normal', 'tunic', 'short', 'brim', 'oar', 'none', { beard: true }),
  'millrace_path:warden_post': D('normal', 'armour', 'short', 'cap', 'sword', 'shield', { mark: 'sigil', hatCol: '#4a5b6b' }),
  'slagmoor_road:holloway': D('tall', 'cloak', 'long', 'none', 'staff', 'satchel', { beard: true }),
  'slagmoor:foreman_odda': D('stout', 'coat', 'short', 'cap', 'book', 'satchel', { beard: true }),
  'slagmoor:greta': D('child', 'tunic', 'braid', 'none', 'basket'),
  'slagmoor:warden_holt': D('tall', 'coat', 'short', 'none', 'cane', 'none', { beard: true }),
  'moor_side_road:tam': D('stout', 'tunic', 'short', 'cap', 'spade', 'satchel', { beard: true }),
  'moor_side_road:siskin': D('slim', 'tunic', 'short', 'cap', 'scroll', 'satchel'),
  'far_moor_gate:moor_keeper': D('tall', 'cloak', 'short', 'hood', 'lantern', 'satchel', { beard: true }),
  'far_moor_ridge:ridge_salter': D('normal', 'tunic', 'short', 'brim', 'basket', 'satchel'),
  'far_moor_ridge:ridge_sheller': D('slim', 'apron', 'bun', 'kerchief', 'bucket', 'satchel', { apron: 'linen' }),
  'cairn_hollow:pilgrim_mab': D('slim', 'cloak', 'long', 'hood', 'staff', 'satchel'),
  'foundry_yard:prentice': D('slim', 'apron', 'short', 'cap', 'broom', 'none', { apron: 'leather', shortSleeves: true }),
  'ashgate:gate_warden': D('normal', 'armour', 'short', 'helm', 'spear', 'none', { mark: 'sigil', beard: true }),
  'tamsin_house:tamsin': D('normal', 'apron', 'bun', 'none', 'basket', 'satchel', { apron: 'linen' }),
  'quarry_office:clerk_vell': D('slim', 'coat', 'short', 'none', 'book', 'satchel'),
  'bellwether:bell_ringer': D('normal', 'robe', 'bun', 'none', 'bell'),
  'bellwether:bell_baker': D('stout', 'apron', 'short', 'toque', 'loaf', 'none', { apron: 'linen' }),
  'bellwether:bell_child': D('child', 'tunic', 'short', 'cap', 'stick'),
  'bell_vault:vault_ossa': D('stout', 'cloak', 'bun', 'none', 'cane'),
  'drowned_shift:shift_nell': D('slim', 'coat', 'bun', 'none', 'book', 'satchel'),
  'saltmarch:salt_watcher': D('normal', 'coat', 'short', 'brim', 'spyglass', 'satchel'),
  'saltmarch:salt_ferry': D('normal', 'tunic', 'long', 'kerchief', 'oar'),
  'saltmarch:salt_child': D('child', 'tunic', 'braid', 'none', 'scroll'),
  'coppervale:copper_smelter': D('normal', 'apron', 'short', 'cap', 'hammer', 'satchel', { apron: 'leather', beard: true, shortSleeves: true }),
  'coppervale:copper_assayer': D('tall', 'coat', 'short', 'none', 'scales', 'satchel', { beard: true }),
  'coppervale:copper_child': D('child', 'tunic', 'braid', 'kerchief', 'hammer'),
  'highfen:fen_fisher': D('normal', 'tunic', 'short', 'brim', 'net', 'none', { beard: true }),
  'highfen:fen_herbalist': D('slim', 'apron', 'long', 'kerchief', 'herb', 'satchel', { apron: 'linen' }),
  'highfen:fen_child': D('child', 'tunic', 'short', 'kerchief', 'rod'),
  'thornhollow:thorn_grower': D('normal', 'apron', 'long', 'brim', 'basket', 'satchel', { apron: 'linen' }),
  'thornhollow:thorn_child': D('child', 'tunic', 'short', 'cap', 'basket'),
  'vesper_keep:keep_clerk': D('slim', 'coat', 'short', 'cap', 'book', 'satchel'),
  'vesper_keep:keep_guard': D('stout', 'armour', 'short', 'helm', 'spear', 'shield', { mark: 'sigil', beard: true }),
  'vesper_keep:keep_child': D('child', 'tunic', 'short', 'cap', 'book'),
  'bell_lamp_room:bell_lamp_room_person': D('slim', 'tunic', 'short', 'cap', 'lantern', 'satchel'),
  'bell_wool_loft:bell_wool_loft_person': D('normal', 'apron', 'bun', 'kerchief', 'basket', 'none', { apron: 'linen' }),
  'salt_net_loft:salt_net_loft_person': D('normal', 'tunic', 'bun', 'kerchief', 'net', 'satchel'),
  'salt_brine_house:salt_brine_house_person': D('normal', 'apron', 'short', 'kerchief', 'bucket', 'none', { apron: 'linen' }),
  'copper_assay_office:copper_assay_office_person': D('normal', 'coat', 'short', 'cap', 'scales', 'satchel', { beard: true }),
  'copper_dye_works:copper_dye_works_person': D('normal', 'apron', 'long', 'kerchief', 'bucket', 'satchel', { apron: 'linen' }),
  'copper_mold_loft:copper_mold_loft_person': D('normal', 'apron', 'short', 'kerchief', 'mallet', 'none', { apron: 'leather' }),
  'fen_apothecary:fen_apothecary_person': D('slim', 'apron', 'bun', 'none', 'flask', 'satchel', { apron: 'linen' }),
  'fen_reed_loft:fen_reed_loft_person': D('normal', 'tunic', 'short', 'cap', 'reeds', 'satchel', { beard: true }),
  'thorn_cider_cellar:thorn_cider_cellar_person': D('slim', 'apron', 'short', 'cap', 'flask', 'none', { apron: 'leather' }),
  'thorn_grafting_shed:thorn_grafting_shed_person': D('normal', 'apron', 'long', 'none', 'shears', 'satchel', { apron: 'leather' }),
  'thorn_press_room:thorn_press_room_person': D('stout', 'apron', 'short', 'cap', 'bucket', 'none', { apron: 'leather', beard: true }),
  'bell_vault_ossuary:bell_vault_ossuary_person': D('normal', 'cloak', 'long', 'none', 'keys', 'satchel'),

  /* ---- pilgrims (4): cloaks, hoods, walking gear ---- */
  'cairn_hollow:pilgrim_ost': D('normal', 'cloak', 'short', 'hood', 'staff', 'pack', { beard: true }),
  'cairn_hollow:pilgrim_vey': D('slim', 'robe', 'long', 'hood', 'lantern', 'satchel'),
  'cairn_hollow:pilgrim_ash': D('stout', 'robe', 'short', 'brim', 'book', 'satchel'),
  'cairn_hollow:pilgrim_morn': D('tall', 'cloak', 'long', 'none', 'banner', 'satchel', { beard: true }),

  /* ---- wardens (8): armour, sigil, a different weapon and build each ---- */
  'foundry_yard:coyle': D('stout', 'armour', 'short', 'helm', 'hammer', 'none', { mark: 'sigil', beard: true }),
  'ashgate:serle': D('tall', 'armour', 'short', 'helm', 'spear', 'shield', { mark: 'sigil' }),
  'bellwether:bell_warden': D('slim', 'armour', 'bun', 'none', 'sword', 'shield', { mark: 'sigil' }),
  'saltmarch:salt_warden': D('normal', 'armour', 'short', 'brim', 'spear', 'shield', { mark: 'sigil', beard: true, hatCol: '#4f8e9c' }),
  'coppervale:copper_warden': D('normal', 'armour', 'bun', 'none', 'hammer', 'none', { mark: 'sigil' }),
  'highfen:fen_warden': D('normal', 'armour', 'long', 'none', 'axe', 'none', { mark: 'sigil' }),
  'thornhollow:thorn_warden': D('normal', 'armour', 'short', 'brim', 'shears', 'none', { mark: 'sigil', beard: true }),
  'vesper_keep:provost': D('tall', 'robe', 'long', 'none', 'staff', 'none', { mark: 'sigil', beard: true }),

  /* ---- ace trainers (42): one by one from their written work ---- */
  'millrace_path:mira': D('normal', 'apron', 'bun', 'cap', 'basket', 'none', { apron: 'linen' }),
  'millrace_path:wat': D('normal', 'tunic', 'short', 'brim', 'rod', 'none', { beard: true }),
  'millrace_path:tam': D('tall', 'coat', 'short', 'cap', 'spyglass', 'satchel'),
  'millrace_path:pell': D('normal', 'tunic', 'bun', 'kerchief', 'scroll', 'satchel'),
  'millrace_path:sedge': D('stout', 'tunic', 'short', 'kerchief', 'flask', 'satchel'),
  'millrace_path:orla': D('normal', 'apron', 'long', 'kerchief', 'sickle', 'satchel', { apron: 'linen' }),
  'millrace_path:hollis': D('tall', 'coat', 'short', 'cap', 'keys', 'satchel', { beard: true }),
  'millrace_path:rill': D('stout', 'coat', 'short', 'brim', 'oar', 'satchel'),
  'slagmoor_road:carver': D('stout', 'apron', 'short', 'cap', 'mallet', 'none', { apron: 'leather', beard: true }),
  'slagmoor_road:hedge': D('normal', 'coat', 'short', 'brim', 'coins', 'satchel'),
  'slagmoor_road:sarn': D('tall', 'cloak', 'short', 'cap', 'stick', 'pack', { beard: true }),
  'slagmoor_road:brannoc': D('stout', 'tunic', 'short', 'cap', 'rope', 'pack', { beard: true }),
  'slagmoor_road:tilda': D('normal', 'tunic', 'long', 'kerchief', 'scroll', 'satchel'),
  'slagmoor_road:corrigan': D('normal', 'apron', 'short', 'cap', 'hammer', 'satchel', { apron: 'leather', beard: true }),
  'slagmoor_road:nessa': D('slim', 'cloak', 'long', 'hood', 'spyglass', 'satchel'),
  'slagmoor:dredge': D('stout', 'overalls', 'short', 'brim', 'spade', 'none', { beard: true }),
  'slagmoor:hetty': D('normal', 'coat', 'bun', 'kerchief', 'lantern', 'satchel'),
  'far_moor_gate:far_moor_walker': D('tall', 'cloak', 'short', 'brim', 'staff', 'pack', { beard: true }),
  'far_moor_ridge:ridge_watcher': D('normal', 'tunic', 'long', 'kerchief', 'spyglass', 'satchel'),
  'far_moor_ridge:ridge_sentry': D('stout', 'tunic', 'short', 'cap', 'spear', 'shield', { beard: true }),
  'far_moor_ridge:ridge_warden': D('tall', 'cloak', 'short', 'brim', 'lantern', 'satchel', { beard: true }),
  'foundry_yard:grit': D('normal', 'overalls', 'short', 'cap', 'spade', 'none', { beard: true, shortSleeves: true }),
  'foundry_yard:anvil': D('slim', 'apron', 'short', 'cap', 'hammer', 'none', { apron: 'leather', shortSleeves: true }),
  'foundry_yard:cinder': D('normal', 'apron', 'short', 'kerchief', 'pick', 'satchel', { apron: 'leather', shortSleeves: true }),
  'foundry_yard:bolt': D('slim', 'tunic', 'wild', 'cap', 'scroll', 'satchel', { shortSleeves: true }),
  'ashgate:merrit': D('slim', 'tunic', 'short', 'cap', 'scroll', 'satchel'),
  'ashgate:fen': D('normal', 'tunic', 'short', 'cap', 'rope', 'satchel', { beard: true }),
  'ashgate:corvin': D('tall', 'cloak', 'long', 'hood', 'lantern', 'satchel'),
  'ashgate:hesk': D('tall', 'cloak', 'short', 'brim', 'staff', 'pack', { beard: true }),
  'ashgate:marla': D('normal', 'coat', 'bun', 'cap', 'sword', 'shield'),
  'bellwether:cobb': D('normal', 'tunic', 'short', 'kerchief', 'rope', 'satchel', { beard: true }),
  'bellwether:nell': D('slim', 'robe', 'bun', 'none', 'bell', 'satchel'),
  'saltmarch:osprey': D('slim', 'tunic', 'short', 'cap', 'flask', 'satchel'),
  'saltmarch:bry': D('stout', 'apron', 'short', 'brim', 'bucket', 'none', { apron: 'leather', beard: true, shortSleeves: true }),
  'coppervale:ansel': D('stout', 'apron', 'short', 'cap', 'ladle', 'satchel', { apron: 'leather', beard: true, shortSleeves: true }),
  'coppervale:rook': D('tall', 'apron', 'long', 'none', 'hammer', 'satchel', { apron: 'leather', beard: true }),
  'highfen:lissen': D('stout', 'tunic', 'short', 'cap', 'spade', 'pack', { beard: true }),
  'highfen:mab': D('normal', 'cloak', 'long', 'none', 'staff', 'satchel'),
  'thornhollow:thane': D('slim', 'apron', 'short', 'brim', 'rope', 'satchel', { apron: 'leather' }),
  'thornhollow:ivy': D('slim', 'tunic', 'bun', 'kerchief', 'scroll', 'satchel'),
  'vesper_keep:sable': D('tall', 'cloak', 'short', 'helm', 'spear', 'none', { beard: true }),
  'vesper_keep:orin': D('slim', 'tunic', 'short', 'cap', 'lantern', 'satchel'),

  /* ---- story people (4) ---- */
  'alder_hollow:juno': D('normal', 'coat', 'long', 'none', 'sword', 'satchel'),
  'workshop:rook': D('tall', 'apron', 'long', 'none', 'hammer', 'satchel', { apron: 'leather', beard: true }),
  'alder_bridge_office:bridge_mara': D('slim', 'coat', 'bun', 'none', 'book', 'satchel'),
  'counting_room:cassiel': D('tall', 'cloak', 'short', 'none', 'book', 'none', { beard: true }),
};

/** Number of hand-designed people in the table (10 looks + 127 placed people). */
export const SPEC_COUNT = Object.keys(PEOPLE_SPECS).length + Object.keys(LOOK_SPECS).length;
