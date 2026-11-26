/**
 * Preferences that belong to the machine rather than to a save: how the picture
 * is presented, and what comes out of the speakers.
 *
 * These live apart from `Settings` (text speed, motion) because a save holds
 * those: they describe how one playthrough reads. Scale and volume have to work
 * on the title screen, before a game exists, so they are stored globally.
 */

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
  showFps: false,
};

function load(): Prefs {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Prefs>) };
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
