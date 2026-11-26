export type TypeName =
  | 'Verdant'
  | 'Ember'
  | 'Tide'
  | 'Volt'
  | 'Stone'
  | 'Gale'
  | 'Frost'
  | 'Gloom';

export const TYPES: TypeName[] = [
  'Verdant',
  'Ember',
  'Tide',
  'Volt',
  'Stone',
  'Gale',
  'Frost',
  'Gloom',
];

export interface TypeStyle {
  main: string;
  light: string;
  dark: string;
  ink: string;
}

export const TYPE_STYLE: Record<TypeName, TypeStyle> = {
  Verdant: { main: '#5aa03c', light: '#b6e07a', dark: '#25502a', ink: '#16301a' },
  Ember: { main: '#dd5a2a', light: '#ffb072', dark: '#7a2410', ink: '#3d1208' },
  Tide: { main: '#2f7fc1', light: '#8ad3f0', dark: '#164066', ink: '#0a2338' },
  Volt: { main: '#e0b526', light: '#ffe98a', dark: '#7a5c07', ink: '#3b2c03' },
  Stone: { main: '#97815f', light: '#d3c3a2', dark: '#4d3f2b', ink: '#2a2217' },
  Gale: { main: '#7fb3dd', light: '#d6ecfb', dark: '#3a5f80', ink: '#1c3244' },
  Frost: { main: '#5fc4bd', light: '#c4f3ef', dark: '#255f5b', ink: '#123330' },
  Gloom: { main: '#6a4d8f', light: '#b79cd8', dark: '#33224a', ink: '#1b1129' },
};

/**
 * The Vespera type ring: every type is strong against exactly two others and
 * weak to exactly two. The Verdant / Ember / Tide triangle is intact.
 */
const STRONG: Record<TypeName, TypeName[]> = {
  Verdant: ['Tide', 'Gloom'],
  Ember: ['Verdant', 'Gale'],
  Tide: ['Ember', 'Stone'],
  Volt: ['Gale', 'Frost'],
  Gale: ['Verdant', 'Stone'],
  Stone: ['Frost', 'Volt'],
  Frost: ['Gloom', 'Tide'],
  Gloom: ['Volt', 'Ember'],
};

export function typeMult(attack: TypeName, defend: TypeName): number {
  if (STRONG[attack].includes(defend)) return 2;
  if (STRONG[defend].includes(attack)) return 0.5;
  return 1;
}

export function effectiveness(attack: TypeName, defend: TypeName[]): number {
  return defend.reduce((mult, t) => mult * typeMult(attack, t), 1);
}

export function effWord(mult: number): string {
  if (mult >= 4) return "It's devastating!";
  if (mult > 1) return "It's super effective!";
  if (mult === 0) return 'It has no effect...';
  if (mult < 1) return "It's not very effective...";
  return '';
}

export function strongAgainst(t: TypeName): TypeName[] {
  return STRONG[t];
}

export function weakTo(t: TypeName): TypeName[] {
  return TYPES.filter((other) => STRONG[other].includes(t));
}
