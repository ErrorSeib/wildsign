export interface Look {
  label: string;
  hair: string;
  shirt: string;
  hat?: string;
  skin?: string;
  /** Pass 33: `<zoneId>:<objectId>` for placed people, `look:<label>` for player looks. Art only. */
  key?: string;
}

export const SKIN_TONES = ['#e9bb92', '#c68d66', '#9a6548', '#f0c9a2', '#6f4835', '#b87a54'];
const NPC_HATS = ['#4a3b33', '#6b4a2a', '#3f6f73', '#8a4f8f', '#d9b23a'];

function idHash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Stable face and headwear variation for townsfolk, without storing per-NPC art. */
export function npcSkin(id: string): string {
  return SKIN_TONES[idHash(id) % SKIN_TONES.length];
}

export function npcHat(id: string): string | undefined {
  const h = idHash(`${id}:hat`);
  return h % 4 === 0 ? NPC_HATS[h % NPC_HATS.length] : undefined;
}

export const LOOKS: Look[] = [
  { label: 'Mill cap', hair: '#33251c', shirt: '#3f6ea8', hat: '#d9b23a', skin: '#e9bb92' },
  { label: 'Bare-headed', hair: '#a8452e', shirt: '#4b8f5a', skin: '#c68d66' },
  { label: 'Dark coat', hair: '#1f2a35', shirt: '#8a4f8f', hat: '#e8e2d2', skin: '#9a6548' },
  { label: 'Sun-bleached', hair: '#c9a227', shirt: '#b4543f', skin: '#f0c9a2' },
  { label: 'Quarry hand', hair: '#2b1d16', shirt: '#6d7a62', hat: '#a56a3a', skin: '#6f4835' },
  { label: 'Moor runner', hair: '#6b3b2a', shirt: '#3f6f73', skin: '#b87a54' },
  { label: 'Foundry coat', hair: '#1a222b', shirt: '#8a4b3e', hat: '#c9c2b0', skin: '#9a6548' },
  { label: 'Tide watcher', hair: '#c9a227', shirt: '#4a6fa5', skin: '#6f4835' },
  { label: 'Orchard keeper', hair: '#4a3524', shirt: '#6f8f4f', hat: '#c98b3f', skin: '#c68d66' },
  { label: 'Bellringer', hair: '#d9d2c0', shirt: '#7b5a86', skin: '#e9bb92' },
];
