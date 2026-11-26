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
    desc: 'A sharp little bell. Wakes a sleeping creature.',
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
    desc: 'Rouses a fainted creature with half its HP.',
  },
  revive: {
    id: 'revive', name: 'Full Revive', kind: 'revive', price: 1400, revive: 1,
    desc: 'Rouses a fainted creature with all its HP.',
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
    desc: 'A woven snare tuned to Verdant creatures.',
  },
  cinder_capsule: {
    id: 'cinder_capsule', name: 'Cinder Capsule', kind: 'device', price: 350, type: 'Ember',
    desc: 'A clay capsule fired hot. Tuned to Ember creatures.',
  },
  tide_orb: {
    id: 'tide_orb', name: 'Tide Orb', kind: 'device', price: 350, type: 'Tide',
    desc: 'A glass sphere of still water. Tuned to Tide creatures.',
  },
  volt_coil: {
    id: 'volt_coil', name: 'Volt Coil', kind: 'device', price: 350, type: 'Volt',
    desc: 'A wound copper coil. Tuned to Volt creatures.',
  },
  bedrock_cask: {
    id: 'bedrock_cask', name: 'Bedrock Cask', kind: 'device', price: 350, type: 'Stone',
    desc: 'A heavy stone cask. Tuned to Stone creatures.',
  },
  gale_net: {
    id: 'gale_net', name: 'Gale Net', kind: 'device', price: 350, type: 'Gale',
    desc: 'A net that hangs in the air by itself. Tuned to Gale creatures.',
  },
  frost_prism: {
    id: 'frost_prism', name: 'Frost Prism', kind: 'device', price: 350, type: 'Frost',
    desc: 'A prism of clear ice. Tuned to Frost creatures.',
  },
  gloom_lantern: {
    id: 'gloom_lantern', name: 'Gloom Lantern', kind: 'device', price: 350, type: 'Gloom',
    desc: 'A lantern that burns dark. Tuned to Gloom creatures.',
  },
  warden_seal: {
    id: 'warden_seal', name: 'Warden Seal', kind: 'device', price: 0, devicePower: 8,
    desc: "A Warden's last resort. Almost never fails.",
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
