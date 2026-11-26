/**
 * Machine-level key bindings. Keys are stored as KeyboardEvent.code values, so
 * WASD stays physical on non-QWERTY layouts and ShiftLeft/ShiftRight are not
 * confused with the letter keys.
 */

export const KEY_ACTIONS = [
  'up',
  'down',
  'left',
  'right',
  'confirm',
  'cancel',
  'menu',
  'run',
] as const;

export type KeyAction = (typeof KEY_ACTIONS)[number];
export type KeyBindings = Record<KeyAction, string[]>;

export const KEY_ACTION_LABELS: Record<KeyAction, string> = {
  up: 'Move up',
  down: 'Move down',
  left: 'Move left',
  right: 'Move right',
  confirm: 'Confirm / talk',
  cancel: 'Cancel / back',
  menu: 'Menu',
  run: 'Run',
};

/** Defaults deliberately keep the old arrows/WASD and Space/Enter aliases. */
export const DEFAULT_KEYS: KeyBindings = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  confirm: ['Space', 'Enter'],
  cancel: ['Escape', 'KeyX', 'Backspace'],
  menu: ['KeyM', 'KeyI'],
  run: ['ShiftLeft', 'ShiftRight'],
};

/** A fresh copy, so resetting or normalising can never mutate the defaults. */
export function defaultKeys(): KeyBindings {
  return {
    up: [...DEFAULT_KEYS.up],
    down: [...DEFAULT_KEYS.down],
    left: [...DEFAULT_KEYS.left],
    right: [...DEFAULT_KEYS.right],
    confirm: [...DEFAULT_KEYS.confirm],
    cancel: [...DEFAULT_KEYS.cancel],
    menu: [...DEFAULT_KEYS.menu],
    run: [...DEFAULT_KEYS.run],
  };
}

const NAMED_KEYS: Record<string, string> = {
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  Space: 'Space',
  Enter: 'Enter',
  Escape: 'Esc',
  Backspace: 'Backspace',
  Tab: 'Tab',
  CapsLock: 'Caps',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  MetaLeft: 'Meta',
  MetaRight: 'Meta',
  Semicolon: ';',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backslash: '\\',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Minus: '-',
  Equal: '=',
  Backquote: '`',
};

/** A short label for a KeyboardEvent.code. */
export function keyLabel(code: string): string {
  if (NAMED_KEYS[code]) return NAMED_KEYS[code];
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`;
  return code || '?';
}

/** De-duplicates labels so ShiftLeft + ShiftRight reads as just "Shift". */
export function keyText(codes: readonly string[]): string {
  return [...new Set(codes.map(keyLabel))].join(' / ');
}

/** The first action bound to a key. The settings UI prevents duplicates. */
export function actionForCode(bindings: KeyBindings, code: string): KeyAction | undefined {
  return KEY_ACTIONS.find((action) => bindings[action]?.includes(code));
}

export type BindResult =
  | { ok: true; bindings: KeyBindings }
  | { ok: false; reason: 'conflict'; conflict: KeyAction }
  | { ok: false; reason: 'reserved' };

/** 1–9 are fixed dialog and battle shortcuts; binding one would make it ambiguous. */
export function isReservedKey(code: string): boolean {
  return /^(Digit|Numpad)[1-9]$/.test(code);
}

/**
 * Replaces one action's bindings with a single key. A key owned by another
 * action, or a fixed 1–9 shortcut, is rejected rather than silently stolen.
 */
export function bindKey(bindings: KeyBindings, action: KeyAction, code: string): BindResult {
  if (isReservedKey(code)) return { ok: false, reason: 'reserved' };
  const conflict = KEY_ACTIONS.find(
    (other) => other !== action && bindings[other]?.includes(code),
  );
  if (conflict) return { ok: false, reason: 'conflict', conflict };
  return { ok: true, bindings: { ...bindings, [action]: [code] } };
}

/**
 * Repairs a stored preference object. Missing actions fall back to defaults;
 * duplicate keys from a hand-edited file are awarded to the first action and
 * dropped from later ones so no key can trigger two actions.
 */
export function normaliseBindings(raw: unknown): KeyBindings {
  const source =
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : ({} as Record<string, unknown>);
  const used = new Set<string>();
  const out = {} as KeyBindings;

  for (const action of KEY_ACTIONS) {
    const saved = source[action];
    const candidates = Array.isArray(saved)
      ? saved.filter(
          (key): key is string =>
            typeof key === 'string' && key.length > 0 && !isReservedKey(key),
        )
      : [];
    // A missing action keeps the full default alias list (arrows *and* WASD).
    // A saved action replaces it with the player's single captured key.
    const sourceList = candidates.length ? candidates : DEFAULT_KEYS[action];
    let list = [...new Set(sourceList)].filter((key) => !used.has(key));
    if (!list.length) {
      const fallback = DEFAULT_KEYS[action].find((key) => !used.has(key));
      if (fallback) list = [fallback];
    }
    list.forEach((key) => used.add(key));
    out[action] = list;
  }

  return out;
}

// While the Settings screen is capturing a key, App must ignore the same
// keydown or a rebind could also walk, open the menu, or run.
let capturing = false;

export function setKeyCapture(active: boolean): void {
  capturing = active;
}

export function isKeyCapturing(): boolean {
  return capturing;
}
