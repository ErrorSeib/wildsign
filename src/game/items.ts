import type { StatusName } from './moves';
import type { TypeName } from './types';

export type ItemKind = 'heal' | 'status' | 'revive' | 'device' | 'key';

export interface Item {
  id: string;
  name: string;
  kind: ItemKind;
  price: number;
  desc: string;
  heal?: number;
  healPct?: number;
  cures?: StatusName[] | 'all';
  revive?: number;
  /** Capture devices only: which type it is tuned for. */
  type?: TypeName;
  /** Capture devices only: flat rate multiplier. */
  devicePower?: number;
  /** Capture devices only: this device never fails, regardless of HP or type. */
  guaranteed?: boolean;
}

export const ITEMS: Record<string, Item> = {
  salve: {
    id: 'salve', name: 'Salve', kind: 'heal', price: 150, heal: 25,
    desc: 'A herbal poultice. Restores 25 HP.',
  },
  poultice: {
    id: 'poultice', name: 'Poultice', kind: 'heal', price: 400, heal: 70,
    desc: 'A proper dressing. Restores 70 HP.',
  },
  grand_elixir: {
    id: 'grand_elixir', name: 'Grand Elixir', kind: 'heal', price: 1100, healPct: 1,
    desc: 'Brewed once a season. Restores all HP.',
  },
  burn_balm: {
    id: 'burn_balm', name: 'Burn Balm', kind: 'status', price: 120, cures: ['burn'],
    desc: 'Cools a burn. Cures Burn.',
  },
  wake_bell: {
    id: 'wake_bell', name: 'Wake Bell', kind: 'status', price: 120, cures: ['sleep'],
    desc: 'A sharp little bell. Wakes a sleeping Undermon.',
  },
  antidote: {
    id: 'antidote', name: 'Antidote', kind: 'status', price: 120, cures: ['poison'],
    desc: 'Bitter root paste. Cures Poison.',
  },
  loosen_herb: {
    id: 'loosen_herb', name: 'Loosen Herb', kind: 'status', price: 120, cures: ['paralysis'],
    desc: 'Eases locked muscles. Cures Paralysis.',
  },
  thaw_draught: {
    id: 'thaw_draught', name: 'Thaw Draught', kind: 'status', price: 120, cures: ['frostbite'],
    desc: 'Warm as a held hand. Cures Frostbite.',
  },
  panacea: {
    id: 'panacea', name: 'Panacea', kind: 'status', price: 350, cures: 'all',
    desc: 'Clears every status at once.',
  },
  spark: {
    id: 'spark', name: 'Spark', kind: 'revive', price: 500, revive: 0.5,
    desc: 'Rouses a fainted Undermon with half its HP.',
  },
  revive: {
    id: 'revive', name: 'Full Revive', kind: 'revive', price: 1400, revive: 1,
    desc: 'Rouses a fainted Undermon with all its HP.',
  },

  field_orb: {
    // The ending needs three mandatory catches, and filling the field guide
    // needs a few hundred more. At 120 a bad run of luck could spend the whole
    // valley's money and still come up short; at 60, a catch costs a purse and
    // an afternoon, which is the intended shape of the dex.
    id: 'field_orb', name: 'Field Orb', kind: 'device', price: 60, devicePower: 1,
    desc: 'A plain capture device. Works on anything, especially nothing.',
  },
  verdant_snare: {
    id: 'verdant_snare', name: 'Verdant Snare', kind: 'device', price: 350, type: 'Verdant',
    desc: 'A woven snare tuned to Verdant Undermon.',
  },
  cinder_capsule: {
    id: 'cinder_capsule', name: 'Cinder Capsule', kind: 'device', price: 350, type: 'Ember',
    desc: 'A clay capsule fired hot. Tuned for Ember Undermon.',
  },
  tide_orb: {
    id: 'tide_orb', name: 'Tide Orb', kind: 'device', price: 350, type: 'Tide',
    desc: 'A glass sphere of still water. Tuned for Tide Undermon.',
  },
  volt_coil: {
    id: 'volt_coil', name: 'Volt Coil', kind: 'device', price: 350, type: 'Volt',
    desc: 'A wound copper coil. Tuned for Volt Undermon.',
  },
  bedrock_cask: {
    id: 'bedrock_cask', name: 'Bedrock Cask', kind: 'device', price: 350, type: 'Stone',
    desc: 'A heavy stone cask. Tuned for Stone Undermon.',
  },
  gale_net: {
    id: 'gale_net', name: 'Gale Net', kind: 'device', price: 350, type: 'Gale',
    desc: 'A net that hangs in the air by itself. Tuned for Gale Undermon.',
  },
  frost_prism: {
    id: 'frost_prism', name: 'Frost Prism', kind: 'device', price: 350, type: 'Frost',
    desc: 'A prism of clear ice. Tuned for Frost Undermon.',
  },
  gloom_lantern: {
    id: 'gloom_lantern', name: 'Gloom Lantern', kind: 'device', price: 350, type: 'Gloom',
    desc: 'A lantern that burns dark. Tuned for Gloom Undermon.',
  },
  warden_seal: {
    id: 'warden_seal', name: 'Warden Seal', kind: 'device', price: 0, devicePower: 8, guaranteed: true,
    desc: "A Warden's last resort. It does not fail.",
  },

  // Room keepsakes. Each hub interior hides one object that could only belong
  // there; the collection is the reward, not another stack of salve.
  lamp_chit: {
    id: 'lamp_chit', name: 'Lamp-Room Chit', kind: 'key', price: 0,
    desc: 'A brass tag for the west-row lamps. The number is scratched out and re-stamped twice.',
  },
  warp_thread: {
    id: 'warp_thread', name: 'Warp Thread', kind: 'key', price: 0,
    desc: 'A length of wool with a knot only one person in the loft knows how to finish.',
  },
  net_float: {
    id: 'net_float', name: 'Chipped Net Float', kind: 'key', price: 0,
    desc: 'Green glass, worn opaque by the sea. The chip matches the gate hinge.',
  },
  brine_cup: {
    id: 'brine_cup', name: 'Unsalted Cup', kind: 'key', price: 0,
    desc: 'A cup that has never once tasted of the second tide.',
  },
  eighth_slip: {
    id: 'eighth_slip', name: 'Eighth-Metal Slip', kind: 'key', price: 0,
    desc: 'An assay slip for a metal that is not in the ground. The signature is Lode’s.',
  },
  rain_swatch: {
    id: 'rain_swatch', name: 'Rain Swatch', kind: 'key', price: 0,
    desc: 'Bell-blue cloth, still soft. A whole bolt of this would cost more than the dye works.',
  },
  cup_mold: {
    id: 'cup_mold', name: 'Cup Mold', kind: 'key', price: 0,
    desc: 'A two-part mold for a cup. Not a sigil. Cinder signed the inside of the handle.',
  },
  quiet_leaf: {
    id: 'quiet_leaf', name: 'Quiet Leaf', kind: 'key', price: 0,
    desc: 'Frostbite leaf, dry and silent. It has stopped answering the fen.',
  },
  child_knot: {
    id: 'child_knot', name: 'Child’s Knot', kind: 'key', price: 0,
    desc: 'A dry knot that holds and lets go. Weir tied it three times to be sure.',
  },
  good_year: {
    id: 'good_year', name: 'Good-Year Cork', kind: 'key', price: 0,
    desc: 'A cider cork from the first cask that tasted like apples instead of last year.',
  },
  oldest_cutting: {
    id: 'oldest_cutting', name: 'Oldest Cutting', kind: 'key', price: 0,
    desc: 'A bud from the tree Bram will not name. It has not taken yet. It is trying.',
  },
  dry_board: {
    id: 'dry_board', name: 'Dry Press-Board', kind: 'key', price: 0,
    desc: 'A small press-board that has not swollen. Stem keeps it under the spare slats.',
  },
  eighth_tag: {
    id: 'eighth_tag', name: 'Eighth Bell Tag', kind: 'key', price: 0,
    desc: 'A blank brass tag, warm from a ringer’s hand. The red thread is still tied.',
  },
};

export const TYPE_DEVICE: Record<TypeName, string> = {
  Verdant: 'verdant_snare',
  Ember: 'cinder_capsule',
  Tide: 'tide_orb',
  Volt: 'volt_coil',
  Stone: 'bedrock_cask',
  Gale: 'gale_net',
  Frost: 'frost_prism',
  Gloom: 'gloom_lantern',
};

export function getItem(id: string): Item {
  const item = ITEMS[id];
  if (!item) throw new Error(`Unknown item: ${id}`);
  return item;
}
