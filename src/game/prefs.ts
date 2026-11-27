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

/** Order of the box grid. */
export type BoxSort = 'dex' | 'level' | 'name';

export interface Prefs {
  windowScale: WindowScale;
  /** Turn off nearest-neighbour scaling, for a softer picture. */
  smoothPixels: boolean;
  music: boolean;
  effects: boolean;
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
  battleSpeed: 1,
  boxSort: 'dex',
  // The counter starts on. A performance number should be visible without a
  // scavenger hunt through Settings, especially on a machine that needs it.
  showFps: true,
  fpsChosen: false,
  autoFx: true,
  keys: defaultKeys(),
};

export function normalisePrefs(saved: Partial<Prefs>): Prefs {
  const merged = { ...DEFAULTS, ...saved, keys: normaliseBindings(saved.keys) };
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
