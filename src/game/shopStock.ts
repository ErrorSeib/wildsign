/**
 * Shop stock, one shelf per shop (0.76.199).
 *
 * Before this file the eight shops shared a single list, so a counter in Alder Hollow sold exactly what a
 * counter at the Keep sold. The list now follows each shop's own line and the zone it stands in. It lives in
 * its own module because the content audit reads it: importing `store.ts` for one table would drag the whole
 * game state into the check.
 *
 * `SHOP_STOCK` stays as the fallback for an object with no entry, so a new placement is never an empty
 * counter, and the audit fails the build until the new shop gets a shelf of its own.
 */

/** The beginner's shelf: the smallest list in the game, and no tuned device. */
const ALDER_HOLLOW = ['field_orb', 'salve', 'antidote'];

/** Under the slag: orbs cheap, salves dear, and the devices the mine hands out. */
const SLAGMOOR = ['field_orb', 'poultice', 'burn_balm', 'cinder_capsule', 'bedrock_cask', 'gale_net'];

/** 0.76.201: Seppa's deep shelf, opened by the `sigilFoundry` the yard's Warden hands over. */
const SLAGMOOR_AFTER = ['field_orb', 'poultice', 'burn_balm', 'cinder_capsule', 'bedrock_cask', 'panacea', 'spark'];

/** The north road: Osric sees every cart, so he trades in devices. */
const BELLWETHER = ['field_orb', 'salve', 'poultice', 'wake_bell', 'volt_coil', 'gale_net'];

/** 0.76.201: Osric's deep shelf, opened by the `sigilBell` the town's Warden hands over. */
const BELLWETHER_AFTER = ['field_orb', 'salve', 'poultice', 'wake_bell', 'volt_coil', 'gale_net', 'panacea', 'spark'];

/** Saltmarch: everything on the shelf survives water. */
const SALTMARCH = ['tide_orb', 'frost_prism', 'thaw_draught', 'salve', 'poultice', 'panacea'];

/** Coppervale: what a working town needs, and a bucket. */
const COPPERVALE = ['field_orb', 'salve', 'poultice', 'loosen_herb', 'spark'];

/** The fen: reeds and rope for the walk, salve and orbs for what the walk finds. */
const HIGHFEN = ['field_orb', 'salve', 'antidote', 'verdant_snare', 'gale_net'];

/** Thornhollow: orbs and cider, and very little else. */
const THORNHOLLOW = ['field_orb', 'salve', 'poultice', 'gloom_lantern', 'panacea'];

/**
 * The Keep, before the ending (0.76.200).
 *
 * The Quartermaster keeps the deep stock behind the counter until the Wildsign is settled: the full revive and
 * the Grand Elixir are the reward for a finished story, not a shopping trip in the middle of it.
 */
const VESPER_KEEP_BEFORE = ['field_orb', 'poultice', 'panacea', 'spark', 'frost_prism'];

/** The Keep, after `endingChapterOne`: the last tier, for anyone who got this far. */
const VESPER_KEEP_AFTER = ['field_orb', 'poultice', 'panacea', 'spark', 'revive', 'grand_elixir', 'frost_prism', 'gloom_lantern'];

export const SHOP_STOCKS: Record<string, string[]> = {
  harlow: ALDER_HOLLOW,
  shop_seppa: SLAGMOOR,
  bell_shop: BELLWETHER,
  salt_shop: SALTMARCH,
  copper_shop: COPPERVALE,
  fen_shop: HIGHFEN,
  thorn_shop: THORNHOLLOW,
  keep_shop: VESPER_KEEP_BEFORE,
};

/** The fallback: what every shop sold before the shelves were separated. */
export const SHOP_STOCK = [
  'field_orb',
  'salve',
  'poultice',
  'antidote',
  'burn_balm',
  'wake_bell',
  'loosen_herb',
  'thaw_draught',
  'verdant_snare',
  'cinder_capsule',
  'tide_orb',
  'volt_coil',
  'bedrock_cask',
  'gale_net',
  'frost_prism',
  'gloom_lantern',
  'panacea',
  'spark',
];

/**
 * 0.76.200: the Keep's shelf opens in two stages. `endingChapterOne` is the flag the game already sets when the
 * player decides what the Wildsign is worth, so the deep stock appears exactly when the story earns it.
 */
export function stockForShop(id: string, flags?: Record<string, unknown>): string[] {
  if (id === 'keep_shop') return flags?.endingChapterOne ? VESPER_KEEP_AFTER : VESPER_KEEP_BEFORE;
  if (id === 'shop_seppa') return flags?.sigilFoundry ? SLAGMOOR_AFTER : SLAGMOOR;
  if (id === 'bell_shop') return flags?.sigilBell ? BELLWETHER_AFTER : BELLWETHER;
  return SHOP_STOCKS[id] ?? SHOP_STOCK;
}

/** Every shelf a shop can show, for the audit: the base shelf and the post-ending one. */
export function shelvesForShop(id: string): string[][] {
  const shelves = new Map<string, string[]>();
  const all = { endingChapterOne: true, sigilFoundry: true, sigilBell: true };
  shelves.set(stockForShop(id).join(','), stockForShop(id));
  shelves.set(stockForShop(id, all).join(','), stockForShop(id, all));
  return [...shelves.values()];
}
