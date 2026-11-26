import type { TypeName } from './types';

/** The three skies of Vespera. */
export type Weather = 'rain' | 'ash' | 'motes';

/**
 * Which types the sky is on the side of. The pairing is thematic rather than
 * symmetrical: rain feeds water and cold, ash carries fire and stone, and the
 * motes that drift over the hollows are spores and gloom.
 */
export const WEATHER_BOOST: Record<Weather, TypeName[]> = {
  rain: ['Tide', 'Frost'],
  ash: ['Ember', 'Stone'],
  motes: ['Verdant', 'Gloom'],
};

export const WEATHER_LABEL: Record<Weather, string> = {
  rain: 'The rain',
  ash: 'The ashfall',
  motes: 'The motes',
};

/** Short names for the battle HUD, where the sentence can be implied. */
export const WEATHER_NAME: Record<Weather, string> = {
  rain: 'Rain',
  ash: 'Ashfall',
  motes: 'Motes',
};

/** Opening line for a fight under each sky. */
export const WEATHER_OPEN: Record<Weather, string> = {
  rain: 'Rain is falling. Tide and Frost moves hit 1.5× harder here.',
  ash: 'Ash is falling. Ember and Stone moves hit 1.5× harder here.',
  motes: 'Motes are drifting. Verdant and Gloom moves hit 1.5× harder here.',
};

/** 1.5× for a matching type, and nothing for the rest. */
export function weatherMultiplier(weather: Weather | undefined, type: TypeName): number {
  return weather && WEATHER_BOOST[weather].includes(type) ? 1.5 : 1;
}
