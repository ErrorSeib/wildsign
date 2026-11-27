/**
 * Preferences that belong to the machine rather than to a save: how the picture
 * is presented, and what comes out of the speakers.
 *
 * These live apart from `Settings` (text speed, motion) because a save holds
 * those: they describe how one playthrough reads. Scale and volume have to work
 * on the title screen, before a game exists, so they are stored globally.
 */

import type { KeyBindings } from './keys';
import { defaultKeys, normaliseBindings } from './keys';

/** Fit the window, snap to whole pixels, or lock to a fixed multiple. */
export type WindowScale = 'fit' | 'whole' | 1 | 2;

/** How many battle-log lines land per 620 ms. 4 means the whole exchange at once. */
export const BATTLE_SPEEDS = [1, 2, 4] as const;
export type BattleSpeed = (typeof BATTLE_SPEEDS)[number];

/**
 * Text sizes, as a multiplier on every font-size in the stylesheet. The window
 * scale is a separate thing: this makes the words bigger without shrinking the
 * frame, which is what a player who cannot read 16px pixel type actually needs.
 */
export const TEXT_SCALES = [0.9, 1, 1.15, 1.3] as const;
export type TextScale = (typeof TEXT_SCALES)[number];
export const TEXT_SCALE_LABELS: Record<TextScale, string> = {
  0.9: 'Compact',
  1: 'Default',
  1.15: 'Large',
  1.3: 'Largest',
};

/** Order of the box grid. */
export type BoxSort = 'dex' | 'level' | 'name';

export interface Prefs {
  windowScale: WindowScale;
  /** Turn off nearest-neighbour scaling, for a softer picture. */
  smoothPixels: boolean;
  music: boolean;
  effects: boolean;
  /** Peak volume of the soundtrack and the effects, 0..1. Mute is still `music`/`effects`. */
  musicVol: number;
  effectsVol: number;
  /** Multiplier on every font size in the UI; one of TEXT_SCALES. */
  textScale: TextScale;
  battleSpeed: BattleSpeed;
  boxSort: BoxSort;
  showFps: boolean;
  /** True once the player has actually chosen to show or hide the counter. */
  fpsChosen: boolean;
  /** Let the frame sampler park ambient decoration when the picture wheezes. */
  autoFx: boolean;
  /** Remappable controls, shared by every save on this machine. */
  keys: KeyBindings;
}

const KEY = 'wildsign-prefs-v1';
const LEGACY_MUTE = 'wildsign-muted';

const DEFAULTS: Prefs = {
  windowScale: 'fit',
  smoothPixels: false,
  music: true,
  effects: true,
  musicVol: 0.7,
  effectsVol: 0.8,
  textScale: 1,
  battleSpeed: 1,
  boxSort: 'dex',
  // The counter starts on. A performance number should be visible without a
  // scavenger hunt through Settings, especially on a machine that needs it.
  showFps: true,
  fpsChosen: false,
  autoFx: true,
  keys: defaultKeys(),
};

/** Volumes can be hand-edited in storage, so they are clamped rather than trusted. */
function volume(v: unknown, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.round(Math.min(1, Math.max(0, n)) * 100) / 100;
}

/**
 * Snap a hand-edited or older value onto the four offered steps: clamp into the
 * range, then take the nearest step, so a save can never ask for 3x type.
 */
function textScale(v: unknown): TextScale {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : 1;
  const clamped = Math.min(TEXT_SCALES[TEXT_SCALES.length - 1], Math.max(TEXT_SCALES[0], n));
  return TEXT_SCALES.reduce((best, step) =>
    Math.abs(step - clamped) < Math.abs(best - clamped) ? step : best,
  );
}

export function normalisePrefs(saved: Partial<Prefs>): Prefs {
  const merged = { ...DEFAULTS, ...saved, keys: normaliseBindings(saved.keys) };
  merged.musicVol = volume(saved.musicVol, DEFAULTS.musicVol);
  merged.effectsVol = volume(saved.effectsVol, DEFAULTS.effectsVol);
  merged.textScale = textScale(saved.textScale);
  // Pre-v0.34 files stored "showFps: false" whether the player chose Hide or
  // simply never touched the old default. There is no way to tell those apart,
  // so the first load after the update turns the counter on; choosing Hide now
  // sets fpsChosen and that choice survives every later load.
  if (!saved.fpsChosen) merged.showFps = true;
  return merged;
}

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<Prefs>;
      // Old preference files predate key bindings; normalise repairs those and
      // any hand-edited duplicates without losing the other settings.
      return normalisePrefs(saved);
    }
    // Before the split, one flag muted the soundtrack and the sound effects.
    if (localStorage.getItem(LEGACY_MUTE) === '1') {
      return { ...DEFAULTS, music: false, effects: false };
    }
  } catch {
    /* storage is optional */
  }
  return DEFAULTS;
}

let current = load();
const listeners = new Set<() => void>();

export const prefs = {
  get(): Prefs {
    return current;
  },

  set(patch: Partial<Prefs>): void {
    current = { ...current, ...patch };
    if (patch.keys) current = { ...current, keys: normaliseBindings(patch.keys) };
    if (patch.showFps !== undefined) current = { ...current, fpsChosen: true };
    try {
      localStorage.setItem(KEY, JSON.stringify(current));
    } catch {
      /* storage is optional */
    }
    for (const fn of listeners) fn();
  },

  subscribe(fn: () => void): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};
