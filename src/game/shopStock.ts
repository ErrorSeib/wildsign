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
const SLAGMOOR = ['field_orb', 'poultice', 'burn_balm', 'cinder_capsule', 'bedrock_cask'];

/** The north road: Osric sees every cart, so he trades in devices. */
const BELLWETHER = ['field_orb', 'salve', 'poultice', 'wake_bell', 'volt_coil', 'gale_net'];

/** Saltmarch: everything on the shelf survives water. */
const SALTMARCH = ['tide_orb', 'frost_prism', 'thaw_draught', 'salve', 'poultice', 'panacea'];

/** Coppervale: what a working town needs, and a bucket. */
const COPPERVALE = ['field_orb', 'salve', 'poultice', 'loosen_herb', 'spark'];

/** The fen: reeds and rope for the walk, salve and orbs for what the walk finds. */
const HIGHFEN = ['field_orb', 'salve', 'antidote', 'verdant_snare', 'gale_net'];

/** Thornhollow: orbs and cider, and very little else. */
const THORNHOLLOW = ['field_orb', 'salve', 'poultice', 'gloom_lantern', 'panacea'];

/** The Keep: the last tier, for anyone who got this far. */
const VESPER_KEEP = ['field_orb', 'poultice', 'panacea', 'spark', 'revive', 'grand_elixir', 'frost_prism', 'gloom_lantern'];

export const SHOP_STOCKS: Record<string, string[]> = {
  harlow: ALDER_HOLLOW,
  shop_seppa: SLAGMOOR,
  bell_shop: BELLWETHER,
  salt_shop: SALTMARCH,
  copper_shop: COPPERVALE,
  fen_shop: HIGHFEN,
  thorn_shop: THORNHOLLOW,
  keep_shop: VESPER_KEEP,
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

export function stockForShop(id: string): string[] {
  return SHOP_STOCKS[id] ?? SHOP_STOCK;
}
