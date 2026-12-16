import type { Species } from './creatures';
import {
  DEX_COUNT,
  KEEPERS,
  SECRET_STARTER,
  STARTERS,
  WILDSIGN,
  getSpecies,
  speciesByName,
} from './creatures';
import { canFuse, fuseKeepers, missingKeepers } from './legendaries';
import { HAND_PLAY_PARTY, handPlayAllowed, handPlayLevelFor, storyLevelFor } from './handPlay';
import { countTrainersBeaten } from './journal';
import type { Creature } from './creature';
import {
  clearStatus,
  displayName,
  giveXp,
  learnToLevel,
  healHp,
  makeCreature,
  movesOf,
  normaliseMoves,
  refreshMoves,
  restCreature,
  reviveCreature,
  speciesOf,
  STARTER_LEVEL,
  statsOf,
  xpGain,
  xpNeeded,
} from './creature';
import type { Move, StatusName } from './moves';
import { MOVES, STATUS_INFO, STRUGGLE, getMove } from './moves';
import type { ActOption } from './act';
import { actOptionsFor, resolveAct, spareReady } from './act';
import { battleBanter, checkText, wildFieldNote } from './acts';
import type { Item } from './items';
import { ITEMS, TYPE_DEVICE, getItem } from './items';
import type { Interactable, TrainerDef, Zone } from './zones';
import { partyAnchorLevel, postgameTrainerLevel, postgameWildLevel, wildLevel } from './levels';
import { RIVAL_LEVEL, smallPartyKeeperScale } from './campaign';
import {
  START_POS,
  START_ZONE,
  TRAINER_CLASS_FRAME,
  blockedAt,
  objectAt as objectAtIn,
  standableAt,
  ZONES,
  tileAt,
  trainerClassOf,
} from './zones';
import type { Dir } from './zones';
import type { Stages } from './engine';
import { calcDamage, catchChance, chooseFoeMove, deviceMultiplier, newStages, speedOf } from './engine';
import { keyText } from './keys';
import { GUIDE_NO } from './guide';
import { prefs } from './prefs';
import { sfx } from './sfx';
import { effWord, effectiveness } from './types';
import { WEATHER_LABEL, WEATHER_OPEN } from './weather';
import { stockForShop } from './shopStock';
import { ruleById } from './wardenRule';
import { SIDE_QUESTS, giverLines, questStep, type SideQuest } from './sidequest';

/** The pre-slot single autosave, copied into a slot the first time v0.17 runs. */
export const LEGACY_SAVE_KEY = 'wildsign-save-v1';
export const SAVE_SLOT_PREFIX = 'wildsign-save-v2:';
export const MANUAL_SLOTS = ['1', '2', '3'] as const;
export type ManualSlot = (typeof MANUAL_SLOTS)[number];
export type SaveSlot = 'auto' | ManualSlot;
export const SAVE_SLOTS: readonly SaveSlot[] = ['auto', ...MANUAL_SLOTS];
export const SLOT_LABELS: Record<SaveSlot, string> = {
  auto: 'Autosave',
  '1': 'Slot 1',
  '2': 'Slot 2',
  '3': 'Slot 3',
};
export function slotKey(slot: SaveSlot): string {
  return `${SAVE_SLOT_PREFIX}${slot}`;
}
export interface SaveSlotSummary {
  slot: SaveSlot;
  label: string;
  empty: boolean;
  name?: string;
  playtimeSec?: number;
  zone?: string;
  sigils?: number;
  caught?: number;
  savedAt?: number;
}
/** 0.76.260: a rematch may stand above the level cap, because the tier adds to a party that can already be at 100. */
const REMATCH_MAX_LEVEL = 115;

const SAVE_HEADER = 'WILDSIGN1:';

export interface Settings {
  /** 0 slow, 1 normal, 2 fast, 3 instant. */
  textSpeed: number;
  reducedMotion: boolean;
}

export const DEFAULT_SETTINGS: Settings = { textSpeed: 1, reducedMotion: false };
/** Milliseconds per two characters, indexed by text speed. */
export const TEXT_SPEED_MS = [36, 18, 8, 0];
/**
 * From the last battle line to a usable panel. It is one damage number's rise:
 * with the queue empty there is nothing left to read, so the whole beat of a
 * blinking "…" was a wait for the clock.
 */
const BATTLE_HANDOFF_MS = 220;

export interface SaveData {
  version: 1;
  name: string;
  look: number;
  money: number;
  zone: string;
  x: number;
  y: number;
  dir: Dir;
  party: Creature[];
  box: Creature[];
  bag: Record<string, number>;
  flags: Record<string, boolean | number | string>;
  seen: number[];
  caught: number[];
  playtimeSec: number;
  settings: Settings;
  /** Last time this slot was written; optional so older saves stay loadable. */
  savedAt?: number;
}

export type Screen = 'title' | 'world' | 'battle';
export type MenuKind = 'none' | 'party' | 'bag' | 'dex' | 'shop' | 'help' | 'journal' | 'map' | 'options';

export interface Roamer {
  uid: string;
  speciesId: number;
  level: number;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  radius: number;
  steps: number;
}

export interface DialogState {
  name?: string;
  lines: string[];
  index: number;
  choices?: { label: string; value: string }[];
  onChoose?: (value: string) => void;
  onDone?: () => void;
}

/** Sound cues the battle raises at the moment they happen, not by reading text. */
/**
 * Cues the UI plays once each. A miss is split by side because the answer to it
 * is the defender sidestepping: text and sound alone left a miss answering in
 * one channel, and a dodge needs to know whose creature it was.
 */
export type BattleEvent =
  | 'levelUp'
  | 'faint'
  | 'heal'
  | 'capture'
  | 'missFoe'
  | 'missMe';

export { MERCY_CALM } from './act';

export interface BattleState {
  kind: 'wild' | 'trainer';
  foe: Creature;
  foeName: string;
  foeTeam: Creature[];
  foeIndex: number;
  trainer?: TrainerDef;
  /** 1–5 for a rematch; the level bump and purse are derived from it. */
  rematchTier?: number;
  activeIndex: number;
  /** How many calm turns a wild foe has accepted; trainers never build calm. */
  calm: number;
  /**
   * Set by an act that makes a creature ready to leave one calm step early
   * (BL-011). Cleared with the battle; never saved.
   */
  open?: boolean;
  stages: { player: Stages; foe: Stages };
  log: string[];
  queue: string[];
  phase: 'busy' | 'choose' | 'bag' | 'party' | 'over';
  mustSwitch: boolean;
  /**
   * 0.76.215: the side-quest chain this battle belongs to, if any. Battle-local: never saved, so a reload
   * mid-fight cannot leave a marker that blocks a chain.
   */
  questFight?: string;
  /** 0.76.201: turns taken while a Warden rule is live, and whether a one-shot rule has been spent. */
  ruleTurn?: number;
  ruleSpent?: boolean;
  xpPool: number;
  events: BattleEvent[];
  over?: {
    result: 'win' | 'lose' | 'run' | 'caught' | 'spared';
    title: string;
    subtitle: string;
    lines: string[];
    caughtName?: string;
  };
}

const DELTA: Record<Dir, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

const STAT_LABEL: Record<string, string> = {
  atk: 'Attack',
  def: 'Defence',
  spd: 'Speed',
};

const COUNTER: Partial<Record<string, string>> = {
  Verdant: 'Emberling',
  Ember: 'Finlet',
  Tide: 'Spriglet',
  Volt: 'Fluffin',
};

/** Saves are editable text, so keep the two fields that can break a run sane. */
function sanitiseSave(data: SaveData): SaveData {
  data.look = data.look ?? 0;
  const speed = Math.trunc(Number(data.settings?.textSpeed));
  data.settings = {
    textSpeed: Number.isFinite(speed) ? Math.max(0, Math.min(3, speed)) : 1,
    reducedMotion: !!data.settings?.reducedMotion,
  };
  // 0.76.215: the chain fight marker used to be a save flag. Drop any copy a 0.76.214 save still carries.
  if (data.flags) delete data.flags.questKettleFighting;
  const savedAt = Number(data.savedAt);
  if (Number.isFinite(savedAt) && savedAt > 0) data.savedAt = savedAt;
  else delete data.savedAt;
  // Saves written before v0.20 have no stored moveset; give them the old
  // derived set once so a fourth/fifth move decision can exist from now on.
  for (const c of [...data.party, ...data.box]) {
    if (c && typeof c === 'object' && Number.isFinite(c.speciesId)) normaliseMoves(c);
  }
  return data;
}

const DIRECTIONS: Dir[] = ['up', 'down', 'left', 'right'];

/** Where a run starts again when its saved tile or zone cannot be used. */
function zoneStart(zoneId: string): { x: number; y: number; dir: Dir } {
  if (zoneId === START_ZONE) return { x: START_POS.x, y: START_POS.y, dir: 'down' };
  const zone = ZONES[zoneId];
  if (!zone) return { x: START_POS.x, y: START_POS.y, dir: 'down' };
  for (const source of Object.values(ZONES)) {
    for (const warp of source.warps) {
      if (warp.to === zoneId && standableAt(zone, warp.tx, warp.ty)) {
        return { x: warp.tx, y: warp.ty, dir: 'down' };
      }
    }
  }
  for (let y = 0; y < zone.tiles.length; y++) {
    for (let x = 0; x < zone.tiles[y].length; x++) {
      if (standableAt(zone, x, y)) return { x, y, dir: 'down' };
    }
  }
  return { x: START_POS.x, y: START_POS.y, dir: 'down' };
}

export class Game {
  version = 0;
  screen: Screen = 'title';
  /** The chapter-two credits, shown once when the Provost falls. */
  creditsOpen = false;
  save: SaveData | null = null;
  player = { x: START_POS.x, y: START_POS.y, dir: 'down' as Dir };
  zoneId: string = START_ZONE;
  dialog: DialogState | null = null;
  battle: BattleState | null = null;
  menu: MenuKind = 'none';
  shopStock: string[] = [];
  /** 0.76.199: whose counter this is. The title used to say Harlow at every shop in the game. */
  shopName = '';
  toast: string | null = null;
  toastTimer: number | null = null;
  roamers: Roamer[] = [];

  private listeners = new Set<() => void>();
  private flushTimer: number | null = null;
  private pendingAfter: (() => void) | null = null;

  subscribe = (cb: () => void): (() => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };

  getSnapshot = (): number => this.version;

  touch(): void {
    this.version += 1;
    this.listeners.forEach((l) => l());
  }

  get s(): SaveData {
    if (!this.save) throw new Error('No save loaded');
    return this.save;
  }

  zone(): Zone {
    return ZONES[this.zoneId];
  }

  // ------------------------------------------------------------- lifecycle
  /**
   * Copy the one-key v0.16 save into the new slot layout exactly once. If the
   * autosave already exists, preserve a differing legacy copy in an empty
   * manual slot rather than deleting a run that might not be the same one.
   */
  private migrateLegacySave(): void {
    try {
      const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
      if (!legacy) return;
      const auto = localStorage.getItem(slotKey('auto'));
      if (!auto) {
        localStorage.setItem(slotKey('auto'), legacy);
        localStorage.removeItem(LEGACY_SAVE_KEY);
        return;
      }
      if (auto === legacy) {
        localStorage.removeItem(LEGACY_SAVE_KEY);
        return;
      }
      for (const slot of MANUAL_SLOTS) {
        if (!localStorage.getItem(slotKey(slot))) {
          localStorage.setItem(slotKey(slot), legacy);
          localStorage.removeItem(LEGACY_SAVE_KEY);
          return;
        }
      }
    } catch {
      /* storage may be unavailable */
    }
  }

  /** Parse a slot defensively; one broken slot must not take down the title. */
  private readSlot(slot: SaveSlot): SaveData | null {
    try {
      const raw = localStorage.getItem(slotKey(slot));
      if (!raw) return null;
      const data = JSON.parse(raw) as SaveData;
      if (
        !data ||
        data.version !== 1 ||
        typeof data.name !== 'string' ||
        typeof data.zone !== 'string' ||
        !Array.isArray(data.party) ||
        !Array.isArray(data.box) ||
        !data.flags ||
        typeof data.flags !== 'object' ||
        !data.bag ||
        typeof data.bag !== 'object'
      ) {
        return null;
      }
      return sanitiseSave(data);
    } catch {
      return null;
    }
  }

  hasSave(slot: SaveSlot = 'auto'): boolean {
    this.migrateLegacySave();
    return this.readSlot(slot) !== null;
  }

  hasAnySave(): boolean {
    return this.saveSlots().some((slot) => !slot.empty);
  }

  /** The title picker's read-only view of every slot. */
  saveSlots(): SaveSlotSummary[] {
    this.migrateLegacySave();
    return SAVE_SLOTS.map((slot) => {
      const data = this.readSlot(slot);
      if (!data) return { slot, label: SLOT_LABELS[slot], empty: true };
      const flags = data.flags ?? {};
      return {
        slot,
        label: SLOT_LABELS[slot],
        empty: false,
        name: data.name,
        playtimeSec: data.playtimeSec ?? 0,
        zone: ZONES[data.zone]?.name ?? data.zone,
        sigils: Object.keys(flags).filter((key) => key.startsWith('sigil') && flags[key]).length,
        caught: data.caught?.length ?? 0,
        savedAt: data.savedAt,
      };
    });
  }

  newGame(opts?: { name?: string; look?: number }): void {
    this.save = {
      version: 1,
      name: opts?.name?.trim() || 'Wren',
      look: opts?.look ?? 0,
      money: 500,
      zone: START_ZONE,
      x: START_POS.x,
      y: START_POS.y,
      dir: 'down',
      party: [],
      box: [],
      bag: { field_orb: 3, salve: 2 },
      flags: {},
      seen: [],
      caught: [],
      playtimeSec: 0,
      settings: { ...DEFAULT_SETTINGS },
    };
    this.zoneId = START_ZONE;
    this.player = { x: START_POS.x, y: START_POS.y, dir: 'down' };
    this.screen = 'world';
    this.menu = 'none';
    this.battle = null;
    this.dialog = null;
    this.spawnRoamers();
    // Write the new run immediately: a closed tab before the first zone change
    // should not lose the name and look the player just chose.
    this.saveGame();
    this.touch();
    this.say([
      'ALDER HOLLOW. Population 214, and one of them is expecting you.',
      `Rook's workshop is the one with the warm windows, up past the bridge, ${this.s.name}.`,
      `Move with ${keyText(prefs.get().keys.up)}, ${keyText(prefs.get().keys.down)}, ${keyText(
        prefs.get().keys.left,
      )} and ${keyText(prefs.get().keys.right)}. ${keyText(prefs.get().keys.confirm)} to talk.`,
    ]);
  }

  continueGame(slot: SaveSlot = 'auto'): void {
    this.migrateLegacySave();
    const data = this.readSlot(slot);
    if (!data) {
      this.showToast(`No save in ${SLOT_LABELS[slot]}.`);
      return;
    }
    try {
      this.adoptSave(data);
      // Loading a manual snapshot becomes the live run and is mirrored to the
      // autosave. The manual slot itself is left untouched.
      this.saveGame();
    } catch {
      this.toast = 'That save could not be read.';
      this.touch();
    }
  }

  /** Everything that has to happen when a save becomes the live run. */
  private adoptSave(data: SaveData): void {
    this.save = data;
    const zone = typeof data.zone === 'string' && ZONES[data.zone] ? data.zone : START_ZONE;
    const savedDir = DIRECTIONS.includes(data.dir) ? data.dir : null;
    const start = zoneStart(zone);
    const canStand =
      zone === data.zone &&
      Number.isInteger(data.x) &&
      Number.isInteger(data.y) &&
      savedDir !== null &&
      standableAt(ZONES[zone], data.x, data.y, this.takenObjects(zone));
    const pos = canStand ? { x: data.x, y: data.y, dir: savedDir! } : start;
    this.zoneId = zone;
    this.player = { x: pos.x, y: pos.y, dir: pos.dir };
    this.save.zone = zone;
    this.save.x = pos.x;
    this.save.y = pos.y;
    this.save.dir = pos.dir;
    this.screen = 'world';
    this.menu = 'none';
    this.battle = null;
    this.dialog = null;
    this.stopFlush();
    this.pendingAfter = null;
    // An imported or migrated level-100 partner still counts for the long-road journal aim.
    if ([...this.s.party, ...this.s.box].some((c) => c.level >= 100)) {
      this.s.flags.level100 = true;
    }
    this.spawnRoamers();
    // A save that finished chapter two before credits existed still deserves its ending.
    if (this.s.flags.sigilKeep && !this.s.flags.creditsSeen) {
      this.s.flags.creditsSeen = true;
      this.creditsOpen = true;
      this.saveGame();
    }
    this.touch();
    // A move choice queued before a reload must not vanish with the tab.
    if (this.s.party.some((c) => c.pendingMoves?.length)) this.checkMoveLearning();
  }

  /** The serialised save must carry the live zone, tile and facing. */
  private syncSavePosition(): void {
    if (!this.save) return;
    this.save.zone = this.zoneId;
    this.save.x = this.player.x;
    this.save.y = this.player.y;
    this.save.dir = this.player.dir;
  }

  saveGame(): void {
    if (!this.save) return;
    try {
      this.syncSavePosition();
      this.save.savedAt = Date.now();
      localStorage.setItem(slotKey('auto'), JSON.stringify(this.save));
    } catch {
      /* storage may be unavailable */
    }
  }

  /** Write a manual snapshot without disturbing the autosave or other slots. */
  saveToSlot(slot: ManualSlot): boolean {
    if (!this.save) return false;
    try {
      this.syncSavePosition();
      const snapshot = { ...this.save, savedAt: Date.now() };
      localStorage.setItem(slotKey(slot), JSON.stringify(snapshot));
      this.showToast(`Saved to Slot ${slot}.`);
      return true;
    } catch {
      this.showToast('That slot could not be written.');
      return false;
    }
  }

  /** A portable copy of the run: one header, then the save as plain JSON. */
  exportSave(): string | null {
    if (!this.save) return null;
    this.syncSavePosition();
    return `${SAVE_HEADER}${JSON.stringify(this.save)}`;
  }

  /** Restores a run from exportSave, including the base64 files v0.9.x wrote. */
  importSave(text: string): boolean {
    try {
      const trimmed = text.trim();
      if (!trimmed.startsWith(SAVE_HEADER)) throw new Error('not a wildsign save');
      const payload = trimmed.slice(SAVE_HEADER.length).trim();
      const json = payload.startsWith('{')
        ? payload
        : decodeURIComponent(escape(atob(payload)));
      const data = JSON.parse(json) as SaveData;
      if (data.version !== 1) throw new Error('unknown version');
      if (!Array.isArray(data.party) || !Array.isArray(data.box) || !data.bag) {
        throw new Error('missing fields');
      }
      if (typeof data.zone !== 'string') throw new Error('missing zone');
      this.adoptSave(sanitiseSave(data));
      this.saveGame();
      this.showToast(`Loaded ${data.name}'s run.`);
      return true;
    } catch {
      this.showToast('That save file could not be read.');
      return false;
    }
  }

  toTitle(): void {
    this.screen = 'title';
    this.battle = null;
    this.dialog = null;
    this.menu = 'none';
    this.touch();
  }

  /** A one-time nudge, so the game teaches itself instead of assuming. */
  hintOnce(key: string, text: string): void {
    if (this.s.flags[`hint_${key}`]) return;
    this.s.flags[`hint_${key}`] = true;
    this.showToast(text);
  }

  showToast(text: string): void {
    this.toast = text;
    if (this.toastTimer) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast = null;
      this.touch();
    }, 2600);
    this.touch();
  }

  // ---------------------------------------------------------------- dialog
  say(
    lines: string[],
    opts?: {
      name?: string;
      choices?: { label: string; value: string }[];
      onChoose?: (v: string) => void;
      onDone?: () => void;
    },
  ): void {
    this.dialog = {
      name: opts?.name,
      lines: lines.length ? lines : ['...'],
      index: 0,
      choices: opts?.choices,
      onChoose: opts?.onChoose,
      onDone: opts?.onDone,
    };
    this.touch();
  }

  advanceDialog(): void {
    const d = this.dialog;
    if (!d) return;
    const atLast = d.index >= d.lines.length - 1;
    if (atLast && d.choices) return;
    if (!atLast) {
      d.index += 1;
      this.touch();
      return;
    }
    const done = d.onDone;
    this.dialog = null;
    this.touch();
    done?.();
  }

  chooseDialog(value: string): void {
    const d = this.dialog;
    if (!d) return;
    const cb = d.onChoose;
    this.dialog = null;
    this.touch();
    cb?.(value);
  }

  // ------------------------------------------------------------- inventory
  giveItem(id: string, count = 1): void {
    this.s.bag[id] = (this.s.bag[id] ?? 0) + count;
    this.touch();
  }

  countOf(id: string): number {
    return this.s.bag[id] ?? 0;
  }

  buy(id: string): void {
    const item = getItem(id);
    if (item.price <= 0) return;
    if (this.s.money < item.price) {
      this.showToast('Not enough money.');
      return;
    }
    this.s.money -= item.price;
    this.giveItem(id, 1);
    this.saveGame();
    this.showToast(`Bought ${item.name}.`);
  }

  bagEntries(kind?: Item['kind']): { item: Item; count: number }[] {
    return Object.keys(this.s.bag)
      .filter((id) => (this.s.bag[id] ?? 0) > 0 && ITEMS[id])
      .filter((id) => !kind || ITEMS[id].kind === kind)
      .map((id) => ({ item: ITEMS[id], count: this.s.bag[id] }))
      .sort((a, b) => a.item.name.localeCompare(b.item.name));
  }

  healParty(): void {
    this.s.party.forEach(restCreature);
    this.touch();
  }

  /**
   * 0.76.248: set the hand-play party's level for a zone. Same gate as the party itself: a dev build with `?handplay=1`,
   * so a normal run can never reach it. Returns the level it set, or 0 when the hook is off.
   */
  setHandPlayLevel(zoneId: string, story = false): number {
    const search = typeof window === 'undefined' || !window.location ? '' : window.location.search;
    const env = import.meta as unknown as { env?: { DEV?: boolean } };
    if (!handPlayAllowed(search, env.env?.DEV === true)) return 0;
    const level = story ? storyLevelFor(zoneId) : handPlayLevelFor(zoneId);
    for (const partner of this.s.party) {
      // 0.76.259: a level set used to leave the partner with the moves it had at level 6, while the warden it is sent at
      // is built at its own level with the moves for that level. The level is now reached through the game's own learning
      // path: `giveXp` offers each move the level crosses, and each offer is taken by replacing the oldest slot, which is
      // the choice a player makes who wants the new move. The hand-play party ends with the same set a played creature has.
      learnToLevel(partner, level);
      partner.hp = statsOf(partner).maxHp;
      clearStatus(partner);
    }
    this.touch();
    return level;
  }

  /**
   * 0.76.233: the hand play's party, for the driver only. Off unless the page is a dev build opened with
   * `?handplay=1`, so a normal run can never reach it. Returns whether it ran.
   */
  startHandPlayParty(): boolean {
    const search = typeof window === 'undefined' || !window.location ? '' : window.location.search;
    const env = import.meta as unknown as { env?: { DEV?: boolean } };
    if (!handPlayAllowed(search, env.env?.DEV === true)) return false;
    for (const entry of HAND_PLAY_PARTY) {
      const species = speciesByName(entry.species);
      const creature = makeCreature(species.id, entry.level);
      this.s.party.push(creature);
      this.recordSeen(species.id);
      this.recordCaught(species.id);
    }
    this.s.flags.handPlay = true;
    this.touch();
    return true;
  }

  useHealOn(uid: string): void {
    const c = this.s.party.find((x) => x.uid === uid);
    if (!c || c.hp <= 0) return;
    const max = statsOf(c).maxHp;
    const missing = max - c.hp;
    if (missing <= 0) {
      this.showToast(`${displayName(c)} is unhurt.`);
      return;
    }
    const pick = ['salve', 'poultice', 'grand_elixir'].find((id) => {
      const it = ITEMS[id];
      return (this.s.bag[id] ?? 0) > 0 && (it.heal ?? 0) >= missing;
    }) ?? ['grand_elixir', 'poultice', 'salve'].find((id) => (this.s.bag[id] ?? 0) > 0);
    if (!pick) {
      this.showToast('No healing items left.');
      return;
    }
    const item = ITEMS[pick];
    this.s.bag[pick] -= 1;
    healHp(c, item.healPct ? max : item.heal ?? 0);
    this.showToast(`${displayName(c)} used a ${item.name}.`);
    this.touch();
  }

  useStatusOn(uid: string): void {
    const c = this.s.party.find((x) => x.uid === uid);
    if (!c || !c.status) return;
    const pick = Object.keys(ITEMS).find((id) => {
      const it = ITEMS[id];
      if (it.kind !== 'status' || (this.s.bag[id] ?? 0) <= 0) return false;
      return it.cures === 'all' || (Array.isArray(it.cures) && it.cures.includes(c.status!));
    });
    if (!pick) {
      this.showToast('Nothing to cure that with.');
      return;
    }
    const item = ITEMS[pick];
    this.s.bag[pick] -= 1;
    clearStatus(c);
    this.showToast(`${displayName(c)} used a ${item.name}.`);
    this.touch();
  }

  useReviveOn(uid: string): void {
    const c = this.s.party.find((x) => x.uid === uid);
    if (!c || c.hp > 0) return;
    const pick = ['revive', 'spark'].find((id) => (this.s.bag[id] ?? 0) > 0);
    if (!pick) {
      this.showToast('No revives left.');
      return;
    }
    const item = ITEMS[pick];
    this.s.bag[pick] -= 1;
    reviveCreature(c, item.revive ?? 0.5);
    this.showToast(`${displayName(c)} is back on its feet.`);
    this.touch();
  }

  // ------------------------------------------------------------- movement
  move(dir: Dir): void {
    if (this.screen !== 'world' || this.dialog || this.battle || this.menu !== 'none') return;
    const turned = this.player.dir !== dir;
    this.player.dir = dir;
    if (turned) this.saveGame();
    const [dx, dy] = DELTA[dir];
    const nx = this.player.x + dx;
    const ny = this.player.y + dy;
    const zone = this.zone();

    // Outdoors the maps are one grid: walking off an edge steps into whichever
    // zone owns the next tile, so the player and camera stay continuous.
    if (
      zone.world &&
      (nx < 0 || ny < 0 || nx >= zone.tiles[0].length || ny >= zone.tiles.length)
    ) {
      if (this.stepIntoWorld(zone, nx, ny, dir)) return;
    }

    const warp = zone.warps.find((w) => w.x === nx && w.y === ny);
    if (warp) {
      if (warp.requires && !this.s.flags[warp.requires.flag]) {
        this.say(warp.requires.lines);
        this.touch();
        return;
      }
      this.doWarp(warp.to, warp.tx, warp.ty);
      return;
    }
    const next = tileAt(zone, nx, ny);
    const taken = this.takenObjects(zone.id);
    // Fences, hedges, walls, water, props and everything standing on the map
    // come through this one rule now (BL-007).
    if (blockedAt(zone, nx, ny, taken)) {
      this.touch();
      return;
    }
    // Ledges are one-way: hop down over them, never climb back up.
    if (next === 'v' && dir !== 'down') {
      this.touch();
      return;
    }

    this.player.x = nx;
    this.player.y = ny;
    // A ledge is hopped over, never stood on. That is what makes it one-way:
    // from below, the ledge tile itself refuses an upward step.
    if (tileAt(zone, nx, ny) === 'v') {
      const bx = nx;
      const by = ny + 1;
      if (!blockedAt(zone, bx, by, taken)) {
        this.player.x = bx;
        this.player.y = by;
      }
    }
    // A buried cache is under the tile, so the step that crosses it is the
    // discovery: reveal it (sparkle and line) instead of bumping a wall.
    const under = this.objectAt(this.player.x, this.player.y);
    if (under?.kind === 'item' && under.hidden) this.revealHidden(under);
    // 0.76.289: Continue must put the player back on this tile and facing, so the autosave keeps pace with walking.
    this.saveGame();
    // 0.76.216: a chain step of kind 'walk' completes the moment the player stands on its spot.
    if (this.questWalk()) {
      this.touch();
      return;
    }

    this.touch();

    const px = this.player.x;
    const py = this.player.y;
    if (tileAt(this.zone(), px, py) === 'g') {
      this.hintOnce('grass', 'Something is moving in the grass. Keep walking to meet it.');
    }
    const nudged = this.roamers.find((r) => r.x === px && r.y === py);
    if (nudged) {
      this.roamers = this.roamers.filter((r) => r !== nudged);
      this.startRoamerBattle(nudged);
      return;
    }

    if (tileAt(zone, px, py) === 'g' && zone.encounters?.length) {
      const rate = zone.encounterRate ?? 0.14;
      if (Math.random() < rate) {
        this.startWildBattle();
        return;
      }
    }
    this.tickRoamers();
  }

  interact(): void {
    if (this.dialog) {
      this.advanceDialog();
      return;
    }
    if (this.screen !== 'world' || this.battle || this.menu !== 'none') return;
    const [dx, dy] = DELTA[this.player.dir];
    const tx = this.player.x + dx;
    const ty = this.player.y + dy;
    const zone = this.zone();
    // A cache under your feet comes first: buried caches no longer block, so
    // this is how one you have just walked over gets picked up.
    const under = this.objectAt(this.player.x, this.player.y);
    if (under) {
      this.talkTo(under);
      return;
    }
    const obj = this.objectAt(tx, ty);
    if (obj) {
      this.talkTo(obj);
      return;
    }
    const warp = zone.warps.find((w) => w.x === tx && w.y === ty);
    if (warp) {
      this.doWarp(warp.to, warp.tx, warp.ty);
    }
  }

  /** One step across a zone boundary, expressed in world tiles. */
  private stepIntoWorld(from: Zone, nx: number, ny: number, dir: Dir): boolean {
    if (!from.world) return false;
    const wx = from.world.x + nx;
    const wy = from.world.y + ny;
    const next = Object.values(ZONES).find(
      (z) =>
        z.world !== undefined &&
        wx >= z.world.x &&
        wx < z.world.x + z.tiles[0].length &&
        wy >= z.world.y &&
        wy < z.world.y + z.tiles.length,
    );
    if (!next?.world) return false;
    if (next.requires && !this.s.flags[next.requires.flag]) {
      this.say(next.requires.lines);
      return true;
    }
    if (from.id === START_ZONE && !this.hasStarter()) {
      this.say(
        [
          'Mara leans out of the bridge office before you reach the rail.',
          '"Not without a partner, you don\u2019t. Rook is still holding yours \u2014 warm windows, north lane."',
          'She waits until you turn back.',
        ],
        { name: 'Mara' },
      );
      return true;
    }
    const lx = wx - next.world.x;
    const ly = wy - next.world.y;
    const t = next.tiles[ly][lx];
    if (blockedAt(next, lx, ly, this.takenObjects(next.id)) || (t === 'v' && dir !== 'down')) {
      this.touch();
      return true;
    }
    this.zoneId = next.id;
    this.player = { x: lx, y: ly, dir };
    this.s.zone = next.id;
    this.s.x = lx;
    this.s.y = ly;
    this.s.flags[`visited_${next.id}`] = true;
    this.spawnRoamers();
    this.saveGame();
    this.touch();
    return true;
  }

  /**
   * The item objects this zone has already given up. `blockedAt` needs it so a
   * cleared cache stops blocking the tile it was buried in, and nothing else
   * about an object is state-dependent (BL-007).
   */
  private takenObjects(zoneId = this.zoneId): Set<string> {
    const taken = new Set<string>();
    for (const object of ZONES[zoneId]?.objects ?? []) {
      if (object.kind === 'item' && this.s.flags[`item_${zoneId}_${object.id}`]) {
        taken.add(object.id);
      }
    }
    return taken;
  }

  objectAt(x: number, y: number): Interactable | undefined {
    return objectAtIn(this.zone(), x, y, this.takenObjects());
  }

  /**
   * A secret cache is invisible until you walk over it; the step is the tell.
   *
   * The reveal is a toast, not a dialog: opening one mid-route stopped the
   * player between tiles, and the collision sweep caught the walk stalling.
   * A is what reads the cache out.
   */
  private revealHidden(object: Interactable): void {
    if (!object.hidden) return;
    const flag = `hint_${this.zoneId}_${object.id}`;
    if (this.s.flags[flag]) return;
    this.s.flags[flag] = true;
    this.showToast('Something is buried here. Press A to dig it up.');
    this.touch();
  }

  doWarp(to: string, tx: number, ty: number): void {
    this.zoneId = to;
    this.player = { x: tx, y: ty, dir: this.player.dir };
    this.s.zone = to;
    this.s.x = tx;
    this.s.y = ty;
    this.s.flags[`visited_${to}`] = true;
    this.spawnRoamers();
    this.saveGame();
    this.touch();
  }

  // -------------------------------------------------------- visible roamers
  spawnRoamers(): void {
    const zone = ZONES[this.zoneId];
    const defs = zone?.roamers ?? [];
    this.roamers = defs.map((r, i) => ({
      uid: `${this.zoneId}-${i}`,
      speciesId: speciesByName(r.species).id,
      level: this.wildEncounterLevel(r.min, r.max),
      x: r.x,
      y: r.y,
      homeX: r.x,
      homeY: r.y,
      radius: r.radius,
      steps: 0,
    }));
  }

  /**
   * Put one roamer on the current map, next to the player. Dev only: reachable from the console, which is
   * compiled out of a packaged build. Used by the art proofs so a generated sprite can be seen on a route.
   */
  spawnRoamer(speciesId: number, level = 6): Roamer | null {
    // Two dev spawns in a row must not land on one tile: the second would hide under the first.
    const offs = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
      [2, 2],
      [-2, -2],
      [2, -2],
      [-2, 2],
      [4, 0],
      [-4, 0],
    ];
    const taken = new Set(this.roamers.map((r) => `${r.x},${r.y}`));
    const at =
      offs
        .map(([dx, dy]) => ({ x: this.player.x + dx, y: this.player.y + dy }))
        .find((c) => !taken.has(`${c.x},${c.y}`)) ?? { x: this.player.x, y: this.player.y };
    const r: Roamer = {
      uid: `dev-${speciesId}-${this.roamers.length}`,
      speciesId,
      level,
      x: at.x,
      y: at.y,
      homeX: at.x,
      homeY: at.y,
      radius: 3,
      steps: 0,
    };
    this.roamers = [...this.roamers, r];
    this.touch();
    return r;
  }

  private startRoamerBattle(r: Roamer): void {
    const foe = makeCreature(r.speciesId, r.level);
    this.beginBattle({ kind: 'wild', foe, foeTeam: [foe] });
  }

  private tickRoamers(): void {
    if (!this.roamers.length) return;
    const zone = this.zone();
    const next: Roamer[] = [];
    for (const r of this.roamers) {
      r.steps += 1;
      if (r.steps > 16) {
        if (!this.roamers.some((o) => o !== r)) {
          this.showToast('Something slipped away into the grass.');
        }
        continue;
      }
      if (Math.random() < 0.6) {
        const dirs: [number, number][] = [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ];
        const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
        const nx = r.x + dx;
        const ny = r.y + dy;
        const inRange =
          Math.abs(nx - r.homeX) <= r.radius && Math.abs(ny - r.homeY) <= r.radius;
        if (inRange && !blockedAt(zone, nx, ny, this.takenObjects(zone.id))) {
          r.x = nx;
          r.y = ny;
        }
      }
      if (r.x === this.player.x && r.y === this.player.y) {
        this.roamers = next;
        this.startRoamerBattle(r);
        return;
      }
      next.push(r);
    }
    this.roamers = next;
  }

  // ------------------------------------------------------------ interaction
  /** The line that is true now, not the line that was true on arrival. */
  private currentLines(obj: Interactable): string[] {
    const matching = obj.stateLines?.filter((entry) => this.s.flags[entry.flag]) ?? [];
    const changed = matching[matching.length - 1];
    return changed?.lines ?? obj.lines ?? ['...'];
  }

  /** 0.76.215: any side-quest giver or helper answers here, from the chain list, not from one chain. */
  talkQuest(obj: Interactable): void {
    // 0.76.288: a giver id belongs to the giver's zone. Tam on Millrace Path and Merrit at Ashgate share an id with a
    // giver in another zone; those trainers must keep their own voice and their rematch.
    const q = SIDE_QUESTS.find(
      (c) => (c.giver === obj.id && c.zone === this.zoneId) || (!!c.helper && c.helper === obj.id),
    );
    if (!q) return;
    const step = questStep(q, this.s.flags);
    // 0.76.263: a giver or helper who is also a trainer is still a trainer once the chain is over. The chain speaks first; when
    // the chain is finished and the fight has not been had, the fight follows the words, so a player can meet him.
    const def = obj.kind === 'trainer' ? obj.trainer : undefined;
    const fightAfter = def && !this.s.flags[`beat_${def.id}`] ? () => this.startTrainerBattle(def) : undefined;
    if (!!q.helper && q.helper === obj.id) {
      const entry = (q.helperSay ?? []).find((h) => h.atStep === step) ?? (q.helperSay ?? [])[0];
      if (!entry) return;
      // 0.76.230: a helper may hold his word until a flag is set (Hesk wants his fight won first).
      if (entry.requiresFlag && !this.s.flags[entry.requiresFlag]) {
        this.say([...(entry.refuseSay ?? entry.say)], { name: obj.name ?? 'Helper' });
        return;
      }
      const lines = [...entry.say];
      if (entry.setFlag) this.s.flags[entry.setFlag] = true;
      this.say(lines, { name: obj.name ?? 'Helper', onDone: step >= q.steps.length ? fightAfter : undefined });
      return;
    }
    if (step < q.steps.length) {
      // Say the step the player is on, then mark it done, if this step completes by talking.
      // 0.76.282: the first talk to a giver is always the brief (step 0), even if a catch or walk
      // was made before it. Actions made early are kept, but the brief and the reward cannot be skipped.
      const at = this.s.flags[q.startedFlag] ? step : 0;
      this.s.flags[q.startedFlag] = true;
      const st = q.steps[at];
      const lines = [...st.say];
      // 0.76.222: a step a helper's word completes cannot be finished by the giver, so a helper cannot be
      // walked around. The kettle's helper step behaved the same way in 0.76.215 by luck, not by rule.
      const helperOwnsFlag = (q.helperSay ?? []).some((h) => h.setFlag === st.flag);
      const byTalk = (!st.kind || st.kind === 'talk') && !helperOwnsFlag;
      if (!byTalk) {
        this.say([...(st.waitSay ?? st.say)], { name: obj.name ?? 'Giver' });
        return;
      }
      this.s.flags[st.flag] = true;
      // A chain with no fight hands over its reward on the last step, in the same talk.
      const last = at === q.steps.length - 1;
      if (byTalk && last && !q.trainer) {
        // 0.76.225: a chain may name its hand-over words, so the reward talk is never the step over again.
        this.grantQuestReward(q, q.claimSay ?? lines, obj.name ?? 'Giver');
        return;
      }
      this.say(lines, { name: obj.name ?? 'Giver' });
      return;
    }
    if (!this.s.flags[q.claimedFlag]) {
      // 0.76.223: a chain that ends in a fight hands over with the last step's words, not with the item line
      // alone. 0.76.224: any other chain can name its own hand-over words, because a step's words can be
      // directions that read wrong a second time. Hand play found the gate warden repeating directions here.
      const lastLines = q.claimSay ?? (q.trainer ? (q.steps[q.steps.length - 1]?.say ?? []) : []);
      this.grantQuestReward(q, giverLines(q, this.s.flags, lastLines), obj.name ?? 'Giver');
      return;
    }
    this.say(q.afterLines ?? ['You did that.'], { name: obj.name ?? 'Giver', onDone: fightAfter });
  }

  /** Hand over the chain's one reward, once, and keep the keepsake flag. */
  private grantQuestReward(q: SideQuest, lines: string[], name: string): void {
    this.s.flags[q.claimedFlag] = true;
    this.s.flags[q.keepsakeFlag] = true;
    this.giveItem(q.rewardItem, 1);
    const item = ITEMS[q.rewardItem as keyof typeof ITEMS];
    this.say([...lines, `You received ${item ? item.name : q.rewardItem}.`], { name });
  }

  /**
   * A chain's one fight. 0.76.215: the marker lives in the battle, not the save, so a reload mid-fight cannot
   * leave a flag that blocks the chain.
   */
  startQuestFight(q: SideQuest, def: TrainerDef): void {
    this.say(q.fightLines ?? ['One round.'], {
      name: def.name,
      onDone: () => {
        this.startTrainerBattle(def);
        if (this.battle) this.battle.questFight = q.id;
      },
    });
  }

  talkTo(obj: Interactable): void {
    // 0.76.215: any side-quest giver or helper speaks first, so its words are never mixed with small talk, and a
    // chain fight starts from the chain and from nowhere else.
    // 0.76.230: a trainer who is also a chain helper must be beaten before he speaks his chain lines. Until then his
    // talk is his fight, so the helper's word cannot be taken without it.
    const unbeatenTrainer = obj?.kind === 'trainer' && !!obj.trainer && !this.s.flags[`beat_${obj.trainer.id}`];
    const beatenTrainer = obj?.kind === 'trainer' && !!obj.trainer && !!this.s.flags[`beat_${obj.trainer.id}`];
    // 0.76.288: giver ids are scoped to the giver's zone; helper ids still work across zones (Vell sits in the quarry).
    const isGiver =
      !!obj && SIDE_QUESTS.some((c) => c.giver === obj.id && c.zone === this.zoneId);
    const isHelper = !!obj && SIDE_QUESTS.some((c) => !!c.helper && c.helper === obj.id);
    // 0.76.288: a beaten giver or helper still gets the chain's unfinished talk; once the chain no longer needs
    // this person, the normal trainer branch offers the rematch. Before this, Tam, Orla, Hollis, Merrit, Hesk
    // and Ivy answered every talk with a quest line and could never be fought again.
    const giverUnfinished =
      !!obj &&
      SIDE_QUESTS.some(
        (c) => c.giver === obj.id && c.zone === this.zoneId && this.s.flags[c.claimedFlag] !== true,
      );
    const helperStillNeeded =
      !!obj &&
      SIDE_QUESTS.some(
        (c) =>
          !!c.helper &&
          c.helper === obj.id &&
          (c.helperSay ?? []).some((h) => !!h.setFlag && this.s.flags[h.setFlag] !== true),
      );
    // 0.76.230: only a helper whose chain asks for a flag holds his word behind a fight. Hollis is a trainer too, and
    // his word was never gated; Hesk's is.
    const gatedHelper =
      !!obj &&
      SIDE_QUESTS.some(
        (c) => !!c.helper && c.helper === obj.id && (c.helperSay ?? []).some((h) => !!h.requiresFlag),
      );
    // 0.76.261: a giver or helper who is also a trainer had no way to his own fight. Every talk went to the chain, and after the
    // chain was claimed it only repeated the after lines, so Tam, Orla, Hollis and Merrit could never be beaten. Once the chain is
    // claimed, the talk is his fight; before that it is still the chain, so the chain's words cannot be skipped.
    const claimedTrainer =
      !!obj &&
      obj.kind === 'trainer' &&
      !!obj.trainer &&
      !this.s.flags[`beat_${obj.trainer.id}`] &&
      // 0.76.262: a finished chain is not a claimed one. A giver whose reward is handed over and whose keepsake is set speaks
      // his after-lines; before this, a giver the player had never fought challenged him instead, and his after-lines were lost.
      SIDE_QUESTS.some(
        (c) =>
          ((c.giver === obj.id && c.zone === this.zoneId) || (!!c.helper && c.helper === obj.id)) &&
          this.s.flags[c.claimedFlag] === true &&
          this.s.flags[c.keepsakeFlag] !== true,
      );
    // A giver always speaks his chain first, even if he is also a trainer (Orla is).
    const giverBlocked = isGiver && (!beatenTrainer || giverUnfinished);
    const helperBlocked =
      isHelper && !(gatedHelper && unbeatenTrainer) && (!beatenTrainer || helperStillNeeded);
    if (obj && (giverBlocked || helperBlocked) && !claimedTrainer) {
      this.talkQuest(obj);
      return;
    }
    const fightQuest = obj?.kind === 'trainer' ? SIDE_QUESTS.find((c) => !!c.trainer && c.trainer === obj.trainer?.id) : undefined;
    if (fightQuest && obj.trainer && questStep(fightQuest, this.s.flags) === fightQuest.steps.length - 1) {
      this.startQuestFight(fightQuest, obj.trainer);
      return;
    }
    // Every person, trainer, shop and script gets a small voice blip. Signs and
    // pickups stay quiet; they are paper and tin, not someone answering you.
    if (obj.kind !== 'sign' && obj.kind !== 'item') sfx.talk();
    switch (obj.kind) {
      case 'sign':
        this.say(this.currentLines(obj));
        break;
      case 'npc':
        this.say(this.currentLines(obj), { name: obj.name });
        break;
      case 'mender':
        this.healParty();
        this.saveGame();
        this.say([...(obj.lines ?? []), 'There. Every one of them mended, and no charge for it.'], {
          name: obj.name,
        });
        break;
      case 'shop':
        this.menu = 'shop';
        this.shopName = obj.name ?? 'The counter';
        this.shopStock = stockForShop(obj.id, this.s.flags);
        this.touch();
        break;
      case 'item': {
        const key = `item_${this.zoneId}_${obj.id}`;
        if (this.s.flags[key]) {
          this.say(['Nothing left here.']);
          return;
        }
        this.s.flags[key] = true;
        const count = obj.count ?? 1;
        this.giveItem(obj.itemId ?? 'salve', count);
        const item = getItem(obj.itemId ?? 'salve');
        this.say([...(obj.lines ?? []), `You found ${count}× ${item.name}.`]);
        break;
      }
      case 'trainer': {
        const def = obj.trainer!;
        if (this.s.flags[`beat_${def.id}`]) {
          const tier = this.rematchTier(def.id);
          const next = Math.min(5, tier + 1);
          this.say(
            [
              `${def.name} straightens up when they see you.`,
              tier < 5
                ? this.s.flags.creditsSeen
                  ? '"Again, then. Same crew, and a heavier purse."'
                  : `"Again, then. Same crew, ${next * 3} levels of hard living since last time."`
                : '"Nothing left to prove, and here you are anyway."',
            ],
            {
              name: def.name,
              choices: [
                {
                  label: next > tier ? `Rematch (tier ${next} of 5)` : 'Rematch (tier 5)',
                  value: 'again',
                },
                { label: 'Leave them be', value: 'later' },
              ],
              onChoose: (v) => {
                if (v === 'again') this.startTrainerBattle(def, next);
                else this.say(def.after ?? [`${def.name} nods at you.`], { name: def.name });
              },
            },
          );
          return;
        }
        this.say(def.intro, {
          name: def.title ? `${def.title} ${def.name}` : def.name,
          onDone: () => this.startTrainerBattle(def),
        });
        break;
      }
      case 'script':
        this.runScript(obj);
        break;
    }
  }

  runScript(obj: Interactable): void {
    switch (obj.script) {
      case 'rook':
        this.rookScript();
        break;
      case 'juno':
        this.junoScript();
        break;
      case 'hatch':
        this.hatchScript();
        break;
      case 'shift_valve':
        this.shiftValveScript(obj);
        break;
      case 'shift_sump':
        this.shiftSumpScript();
        break;
      case 'bridge_mara':
        this.bridgeMaraScript();
        break;
      case 'cairn':
        this.cairnScript();
        break;
      case 'keeper':
        this.keeperScript(obj);
        break;
      case 'cassiel':
        this.cassielScript();
        break;
      default:
        this.say(['Nothing happens.']);
    }
  }

  hasStarter(): boolean {
    return typeof this.s.flags.starter === 'string';
  }

  rookScript(): void {
    if (!this.hasStarter()) {
      const found = !!this.s.flags.foundHatch;
      const choices = STARTERS.map((st) => ({
        label: `${st.label} — ${st.blurb}`,
        value: st.species,
      }));
      if (found) {
        choices.push({
          label: 'Coilit — Volt. Something under the millrace is awake.',
          value: SECRET_STARTER,
        });
      }
      this.say(
        [
          `There you are, ${this.s.name}. Shut the door, the draught gets into the solder.`,
          'Sit down. No — stand. Standing is traditional.',
          'Three devices, three Undermon. One each. Pick the one that looks back at you.',
          found
            ? '...and I hear you found the fourth hatch. That one was never meant to be offered. It is awake, and it has chosen to wait for you.'
            : 'Take your time. They are not going anywhere. Neither am I.',
        ],
        { name: 'Rook', choices, onChoose: (v) => this.chooseStarter(v) },
      );
      return;
    }
    if (!this.s.flags.junoBeaten) {
      if (this.s.flags.junoLost) {
        if (!this.s.flags.junoTip) {
          this.s.flags.junoTip = true;
          this.saveGame();
          this.say(
            [
              'She beat you, then. Better here than on the road.',
              'Juno has had her partner longer than you have had yours. You will not beat her with a straight fight today.',
              'The tall grass in the south-east meadow is full of wild Undermon. Catch a partner or two, and train them.',
              'Mender Ilse, by the square, will mend them for free. Then go and show her.',
            ],
            { name: 'Rook' },
          );
          return;
        }
        this.say(
          [
            'Juno is still pacing outside. Have you been to the tall grass in the south-east meadow yet?',
            'Catch a partner or two, and train them first. Mender Ilse will mend them for free.',
          ],
          { name: 'Rook' },
        );
        return;
      }
      this.say(
        [
          'Juno has been pacing outside for an hour. She will not wait forever.',
          'Go on. She picked her Undermon before you even woke up.',
        ],
        { name: 'Rook' },
      );
      return;
    }
    if (!this.s.flags.sigilHollow) {
      this.s.flags.sigilHollow = true;
      this.giveItem('field_orb', 5);
      this.giveItem('salve', 2);
      // The Warden Seal existed in the item table but was never obtainable.
      // This is the moment the moor opens, so it is the moment it is for.
      this.giveItem('warden_seal', 1);
      this.say(
        [
          'You beat her. Good. She needed it more than you did.',
          'Here. The Hollow Sigil. It was mine when I was your age, and it has been sitting in a drawer feeling sorry for itself.',
          'There are eight of those in Vespera. Eight Warden houses, eight sigils, and a road north that the Ashguild has shut.',
          'Take five more orbs, and this. A Warden Seal \u2014 a last resort, and it does not miss, so do not spend it on something that does not matter.',
          'And listen — devices are not the only thing that catches an Undermon. Being worth following is the other thing.',
          `That is the whole of stage one, ${this.s.name}. The road to Slagmoor opens in stage two.`,
        ],
        { name: 'Rook' },
      );
      this.saveGame();
      return;
    }
    this.say(
      [
        'The road to Slagmoor is still shut. Ashguild has the foundry, and the foundry has the bridge.',
        'Stage two. Go and look at the millrace while you wait.',
      ],
      { name: 'Rook' },
    );
  }

  chooseStarter(speciesName: string): void {
    const species = speciesByName(speciesName);
    const creature = makeCreature(species.id, STARTER_LEVEL);
    this.s.party.push(creature);
    this.s.flags.starter = species.name;
    this.recordSeen(species.id);
    this.recordCaught(species.id);
    const device = TYPE_DEVICE[species.types[0]];
    this.giveItem(device, 5);
    this.giveItem('field_orb', 5);
    this.giveItem('salve', 3);
    this.saveGame();
    this.say(
      [
        `${species.name}. ${species.flavor}`,
        `The ${getItem(device).name} is tuned to it. Three will do a better job than one plain orb, so use the right one.`,
        `Juno is outside, ${this.s.name}. Try not to lose to her on your first day.`,
      ],
      { name: 'Rook' },
    );
  }

  junoScript(): void {
    if (!this.hasStarter()) {
      this.say(
        [
          "Rook's been waiting on you all morning. Go on in.",
          'And do not try the bridge before you have a partner. Mara will only send you back.',
        ],
        { name: 'Juno' },
      );
      return;
    }
    if (this.s.flags.junoBeaten) {
      this.say(
        [
          'Fine. You win. For now.',
          "I'm going north the moment that road opens. Don't be slow about it.",
        ],
        { name: 'Juno' },
      );
      return;
    }
    const mine = speciesOf(this.s.party[0]);
    const counterName = mine ? COUNTER[mine.types[0]] ?? 'Fluffin' : 'Fluffin';
    const firstMeeting = !this.s.flags.junoLost;
    this.say(
      firstMeeting
        ? [
            `Finally, ${this.s.name}! Rook gave you one too, did he? Let me see it.`,
            `I picked ${counterName} on purpose. Nothing personal.`,
          ]
        : [
            'Back for another go?',
            `I told you — I picked ${counterName} on purpose. Bring a better answer this time.`,
          ],
      {
        name: 'Juno',
        onDone: () =>
          this.startTrainerBattle({
            id: 'juno_1',
            name: 'Juno',
            title: 'Rival',
            team: [{ species: counterName, level: RIVAL_LEVEL }],
            intro: ['Do not go easy on me. I will know.'],
            defeat: [
              'Unbelievable. On your first day.',
              'Fine! I am going to train until the grass is taller than you.',
            ],
            win: ['Ha! Rook is going to hear about this one.'],
            reward: 400,
            after: ['I am not done. I am just resting.'],
          }),
      },
    );
  }

  bridgeMaraScript(): void {
    if (!this.hasStarter()) {
      this.say(
        [
          'You are Rook\u2019s new one, then. He has been at that window since dawn.',
          'The bridge stays shut until you have a partner. Not my rule \u2014 the moor\u2019s.',
          'Warm windows, north lane. Go on. I will keep the rail warm.',
        ],
        { name: 'Mara' },
      );
      return;
    }
    if (!this.s.flags.junoBeaten) {
      this.say(
        [
          'Rook\u2019s partner. Good. Juno has been pacing the square since breakfast.',
          'She will not say it, but she has been waiting to see what you picked.',
        ],
        { name: 'Mara' },
      );
      return;
    }
    this.say(
      [
        'That is a Warden\u2019s coat if I ever saw one. Rook will be insufferable.',
        'Bridge is yours. Mind the loose board past the second post.',
      ],
      { name: 'Mara' },
    );
  }

  hatchScript(): void {
    if (this.hasStarter()) {
      this.say([
        'The hatch has gone quiet.',
        'Whatever was humming in there has stopped.',
      ]);
      return;
    }
    if (this.s.flags.foundHatch) {
      this.say(['The hatch hums. It sounds like something waiting to be asked.']);
      return;
    }
    this.s.flags.foundHatch = true;
    this.say([
      'A hatch, rusted half-shut, set into the millrace wall.',
      'It is humming. Not the wheel — the hatch itself, like a wasp in a jar.',
      'Something under the town is awake, and it has been for a long time.',
      'You should tell Rook.',
    ]);
    this.saveGame();
  }

  /** The Drowned Shift's three sluice wheels. Each one is a one-way choice. */
  private shiftValveScript(obj: Interactable): void {
    if (this.s.flags.shiftDrained) {
      this.say(['The wheel is open and the sump is dry. There is nothing left to turn.']);
      return;
    }
    const flagById: Record<string, string> = {
      shift_valve_a: 'shiftValveA',
      shift_valve_b: 'shiftValveB',
      shift_valve_c: 'shiftValveC',
    };
    const flag = flagById[obj.id] ?? 'shiftValveA';
    if (this.s.flags[flag]) {
      this.say(['This wheel is already open. Water ticks through the channel beside it.']);
      return;
    }
    this.s.flags[flag] = true;
    const opened = ['shiftValveA', 'shiftValveB', 'shiftValveC'].filter(
      (key) => this.s.flags[key],
    ).length;
    const lines = [...(obj.lines ?? []), `The wheel turns. ${opened} of 3 sluices are open.`];
    if (opened === 3) {
      this.s.flags.shiftDrained = true;
      lines.push(
        'The last of the water lets go of the sump with a long, wet sigh. The floor is mud, and something brass is sitting in it.',
      );
    }
    this.saveGame();
    this.say(lines);
  }

  /** The reward behind the Drowned Shift's three-wheel puzzle. */
  private shiftSumpScript(): void {
    const opened = ['shiftValveA', 'shiftValveB', 'shiftValveC'].filter(
      (key) => this.s.flags[key],
    ).length;
    if (this.s.flags.shiftReward) {
      this.say(['The sump is dry. The strongbox is empty, and the mud is already remembering the water.']);
      return;
    }
    if (!this.s.flags.shiftDrained) {
      this.say([
        opened === 0
          ? 'The sump is under black water. Three sluice channels feed it, and all three wheels are shut.'
          : `The sump is still under water. ${opened} of 3 sluice wheels are open.`,
        opened === 0
          ? 'You can hear the wheels ticking somewhere above the waterline.'
          : 'The level is falling, but not far enough to reach the bottom.',
      ]);
      return;
    }
    this.s.flags.shiftReward = true;
    this.giveItem('grand_elixir', 1);
    this.saveGame();
    this.say([
      'A brass strongbox sits in the silt, green with lime and still locked. The lock gives at the second knock.',
      'Inside, wrapped in oilcloth, is a bottle with a season written on the cork.',
      'You found 1× Grand Elixir.',
      'At the edge of the silt, the bear gets to its feet.',
    ]);
  }

  /** A keeper standing in its hollow: one encounter, and it stays until caught. */
  keeperScript(obj: Interactable): void {
    const species = speciesByName(obj.species ?? 'Sunder');
    if (this.s.caught.includes(species.id) || this.s.flags[`keeper_gone_${species.id}`]) {
      this.say(['The hollow is empty. Whatever stood here has gone with you, or gone for good.']);
      return;
    }
    const name = obj.name ?? species.name;
    const fight = () => {
      const foe = makeCreature(species.id, obj.level ?? 16);
      this.beginBattle({ kind: 'wild', foe, foeTeam: [foe] });
    };
    if (this.s.flags[`seen_keeper_${species.id}`]) {
      this.say(['It has not moved. It is waiting to see what you decide.'], { name, onDone: fight });
      return;
    }
    this.s.flags[`seen_keeper_${species.id}`] = true;
    this.saveGame();
    this.say(obj.lines ?? ['Something old is standing here.'], { name, onDone: fight });
  }

  /** The Cairn is the only place the three keepers can be put back together. */
  cairnScript(): void {
    if (!this.s.flags.foundCairn) {
      this.s.flags.foundCairn = true;
      this.say([
        'A cairn of stacked slate, shoulder-high, worn smooth on every face but the top one.',
        'The top stone has three hollows cut into it, each the size of a curled-up Undermon.',
        'The Wardens cut their eight sigils out of whatever stood here first. This is the stump of it.',
      ]);
      this.saveGame();
      return;
    }
    if (this.wildsignCaught()) {
      this.say([
        'The hollows are filled. The stone is warm and says nothing, which is its way.',
        ...(this.s.flags.creditsSeen
          ? [
              'Since the Keep opened, the grass has been moving at your height. The long road is yours now.',
            ]
          : []),
      ]);
      return;
    }
    if (this.canFuseNow()) {
      this.fuseLegendaries();
      this.s.flags.wildsignMade = true;
      this.saveGame();
      return;
    }
    const missing = this.missingForFusion();
    this.say(
      missing.length === 3
        ? [
            'The three hollows are empty, and they are the wrong shape for anything you are carrying.',
            'Sunder, Hush and Wander. Three keepers. The old stories are very clear about the number.',
          ]
        : [
            `Two hollows are filled by the look of you. The third wants ${missing.join(' and ')}.`,
            'Bring all three here at once, and do not ask me what happens next.',
          ],
    );
  }

  /**
   * The end of the chapter. Cassiel is not a warden and does not fight: he
   * offers a price, and the only thing at stake is whether the Wildsign is a
   * creature or an entry in a ledger.
   */
  cassielScript(): void {
    if (this.s.flags.endingChapterOne) {
      this.say(
        this.s.flags.endingChapterOne === 'sold'
          ? [
              'The north road is open. I said it would be, and I keep the things I say.',
              'The column is closed. Eight thousand and six, and one that I will not write down.',
            ]
          : [
              'You are still carrying it. I can hear it, if that is the word.',
              'Go on then. The road north is open, and I have run out of things to count.',
            ],
        { name: 'Cassiel' },
      );
      return;
    }
    if (!this.s.flags.cassielMet) {
      this.s.flags.cassielMet = true;
      this.saveGame();
      this.say(
        [
          'Come in. Shut it. The yard has a draught that could strip a bolt.',
          'You are Rook\u2019s. I can tell by the coat \u2014 he never could mend a hem.',
          'Nine years I have counted every device that crosses this valley. Eight thousand and six. Then you walk through my gate with a thing that does not need one.',
          'The Wildsign. The Wardens cut their eight sigils out of it and told the valley it was a story. It is not a story. It is standing in my counting room, and it is looking at me.',
          'I will give you five thousand for it. That is not an insult \u2014 it is the price of every road in Vespera. Take it, and the north opens tomorrow morning.',
          'Or keep it, and I will spend the rest of my life counting something I cannot count.',
        ],
        {
          name: 'Cassiel',
          choices: [
            { label: 'Sell him the Wildsign \u2014 \u20b95,000', value: 'sell' },
            { label: 'Keep it. It is not his to count.', value: 'keep' },
          ],
          onChoose: (v) => this.cassielChoice(v),
        },
      );
      return;
    }
    this.say(
      [
        'You have the look of someone who has not decided yet.',
        'The offer stands. It will stand until the snow does not.',
      ],
      {
        name: 'Cassiel',
        choices: [
          { label: 'Sell him the Wildsign \u2014 \u20b95,000', value: 'sell' },
          { label: 'Keep it. It is not his to count.', value: 'keep' },
        ],
        onChoose: (v) => this.cassielChoice(v),
      },
    );
  }

  private cassielChoice(value: string): void {
    const all = [...this.s.party, ...this.s.box];
    const wildsign = all.find((c) => c.speciesId === WILDSIGN.id);
    if (value === 'sell' && wildsign) {
      this.s.party = this.s.party.filter((c) => c.uid !== wildsign.uid);
      this.s.box = this.s.box.filter((c) => c.uid !== wildsign.uid);
      this.s.money += 5000;
      this.s.flags.endingChapterOne = 'sold';
      this.saveGame();
      this.say(
        [
          'He does not count the coins out. He writes one line in the ledger and closes it.',
          '"Wildsign \u2014 1. Paid." The nib goes through the paper.',
          'You feel it go the way you feel a door close in another room.',
          'The north road is open. There is a cart waiting at the gate before you are down the stairs.',
          'END OF CHAPTER ONE.',
        ],
        { name: 'Cassiel' },
      );
      return;
    }
    if (value === 'keep') {
      this.s.flags.endingChapterOne = 'kept';
      this.giveItem('warden_seal', 3);
      this.saveGame();
      this.say(
        [
          'Cassiel looks at the Wildsign for a long moment, and then at the ledger, and then at nothing.',
          '"Then I will have to count it," he says, "and I do not know the number."',
          'He takes three seals out of the drawer and puts them on the counter. Warden seals. The last of the old stock.',
          'You received 3\u00d7 Warden Seal.',
          'The north road is open. Not because he opened it. Because there is nothing left at this end to close.',
          'END OF CHAPTER ONE.',
        ],
        { name: 'Cassiel' },
      );
    }
  }

  // --------------------------------------------------------------- menus
  openMenu(kind: MenuKind, stock?: string[]): void {
    this.menu = kind;
    if (stock) this.shopStock = stock;
    this.touch();
  }

  closeMenu(): void {
    this.menu = 'none';
    this.touch();
  }

  // --------------------------------------------------------------- battles
  /**
   * The console's door into a battle (0.76.61). `beginBattle` is private because nothing in the game
   * may start one without a roamer or a trainer asking; the debug console is the one exception.
   */
  debugBattle(opts: Parameters<Game['beginBattle']>[0]): void {
    this.beginBattle(opts);
  }

  startWildBattle(): void {
    const zone = this.zone();
    if (!zone.encounters?.length) return;
    const total = zone.encounters.reduce((sum, e) => sum + e.weight, 0);
    let roll = Math.random() * total;
    let pick = zone.encounters[0];
    for (const e of zone.encounters) {
      roll -= e.weight;
      if (roll <= 0) {
        pick = e;
        break;
      }
    }
    const level = this.wildEncounterLevel(pick.min, pick.max);
    const foe = makeCreature(speciesByName(pick.species).id, level);
    this.beginBattle({ kind: 'wild', foe, foeTeam: [foe] });
  }

  /** The authored story band before the credits; the party's median afterwards. */
  private wildEncounterLevel(authoredMin: number, authoredMax: number): number {
    if (!this.s.flags.creditsSeen) return wildLevel(this.zoneId, authoredMin, authoredMax);
    const anchor = partyAnchorLevel(this.s.party.map((c) => c.level));
    return postgameWildLevel(this.zoneId, anchor, authoredMin, authoredMax);
  }

  /** Highest level in the party or box, for the post-game journal. */
  highestLevel(): number {
    return Math.max(0, ...this.s.party.map((c) => c.level), ...this.s.box.map((c) => c.level));
  }

  /** How many rematches this trainer has won. Capped so the loop stays a fight. */
  rematchTier(id: string): number {
    return Math.min(5, Number(this.s.flags[`rematch_${id}`] ?? 0));
  }

  startTrainerBattle(def: TrainerDef, rematchTier = 0): void {
    // Every win on the ladder is three levels and a third more purse.
    // 0.76.260: a rematch starts from the party's own real level, the way a normal trainer fight does. It used to add the tier
    // to the trainer's own team alone, so a L100 party met a L22 foe at tier 5.
    // 0.76.287: after the credits, ordinary trainers track the party's strongest partner (-1 to -3), novice
    // trainers sit a little lower (-3 to -5), and Sable, Wardens and named rule trainers stand at the peak.
    // The authored level is the floor. Rematch ladders keep their +3-per-tier climb above the party peak.
    const postgame = !!this.s.flags.creditsSeen;
    const partyPeak = Math.max(1, ...this.s.party.map((c) => c.level));
    const base = rematchTier ? this.highestLevel() : 0;
    const team = def.team.map((t) => {
      // Post-credit rematches level-track the same way as first fights: the tier
      // still pays more, but Sable, Wardens and named trainers stay at the
      // party's peak instead of climbing +15 and becoming a wall at Lv.50.
      const level = postgame
        ? postgameTrainerLevel(partyPeak, t.level, def)
        : Math.min(REMATCH_MAX_LEVEL, Math.max(t.level, base) + rematchTier * 3);
      return makeCreature(speciesByName(t.species).id, level);
    });
    const trainer = rematchTier
      ? { ...def, reward: Math.round(def.reward * (1 + 0.35 * rematchTier)) }
      : def;
    this.beginBattle({ kind: 'trainer', foe: team[0], foeTeam: team, trainer, rematchTier });
  }

  private beginBattle(opts: {
    kind: 'wild' | 'trainer';
    foe: Creature;
    foeTeam: Creature[];
    trainer?: TrainerDef;
    rematchTier?: number;
  }): void {
    // A run that never picked a partner used to reach `party[0]` here and
    // crash. No interaction may start a fight with an empty side; send the
    // player back to the one room that can fix it instead.
    if (this.s.party.length === 0) {
      this.say(
        [
          'You reach for a partner and find no one beside you.',
          this.hasStarter()
            ? 'The workshop can put your party back together. For now, the wild Undermon loses interest.'
            : 'Rook is still holding your partner at the workshop on the north lane.',
          'The grass closes over the trail, and you turn back toward Alder Hollow.',
        ],
        { onDone: () => this.doWarp('workshop', 6, 6) },
      );
      return;
    }
    const party = this.s.party;
    let activeIndex = party.findIndex((c) => c.hp > 0);
    if (activeIndex < 0) {
      this.healParty();
      activeIndex = 0;
    }
    this.recordSeen(opts.foe.speciesId);
    this.hintOnce(
      'battle',
      'Pick a move, then time the strike. ACT can calm a wild Undermon; devices live in the Bag.',
    );
    this.battle = {
      kind: opts.kind,
      foe: opts.foe,
      foeName:
        opts.kind === 'trainer'
          ? `${opts.trainer!.name}'s ${speciesOf(opts.foe).name}`
          : `Wild ${speciesOf(opts.foe).name}`,
      foeTeam: opts.foeTeam,
      foeIndex: 0,
      trainer: opts.trainer,
      rematchTier: opts.rematchTier,
      activeIndex,
      calm: 0,
      stages: { player: newStages(), foe: newStages() },
      log: [],
      queue: [],
      events: [],
      phase: 'busy',
      mustSwitch: false,
      ruleTurn: 0,
      ruleSpent: false,
      xpPool: 0,
    };
    this.screen = 'battle';
    this.menu = 'none';
    this.dialog = null;
    const active = party[activeIndex];
    const intro =
      opts.kind === 'trainer'
        ? [
            ...(opts.rematchTier
              ? []
              : [TRAINER_CLASS_FRAME[trainerClassOf(opts.trainer!)]]),
            `${opts.trainer!.title ?? 'Trainer'} ${opts.trainer!.name} wants to battle!`,
          ]
        : [`A wild ${speciesOf(opts.foe).name} appeared!`];
    const weather = this.zone().mood?.weather;
    if (weather) intro.push(WEATHER_OPEN[weather]);
    if (opts.kind === 'wild' && !this.s.flags.mercyHint) {
      this.s.flags.mercyHint = true;
      intro.push('A wild Undermon is not a monster. You can Soothe it until it is calm enough to Spare.');
    }
    if (opts.kind === 'wild' && this.s.flags.creditsSeen && !this.s.flags.postgameWildHint) {
      this.s.flags.postgameWildHint = true;
      intro.push(
        'The long road is open. Wild Undermon now follow your party\u2019s median level, up to Lv. 100. ' +
          'Early routes run a few levels easier.',
      );
    }
    if (opts.kind === 'wild') {
      intro.push(battleBanter(speciesOf(opts.foe)));
      intro.push(wildFieldNote(speciesOf(opts.foe)));
    }
    // 0.76.201: a Warden's rule is read out before the first turn, and a stance rule takes its stage now.
    const rule = ruleById(opts.trainer?.rule);
    if (opts.kind === 'trainer' && rule) {
      intro.push(`RULE — ${rule.name}: ${rule.line}`);
      if (rule.id === 'stance' && this.battle) {
        this.battle.stages.foe.def += 1;
        intro.push(`Held Stance: ${displayName(this.battle.foe)} guards (Defence +1).`);
      }
    }
    this.touch();
    this.pushLines([...intro, `Go on, ${displayName(active)}!`], () => {
      if (this.battle) {
        this.battle.phase = 'choose';
        this.touch();
      }
    });
  }

  private battleCue(kind: BattleEvent): void {
    if (this.battle) this.battle.events.push(kind);
  }

  private pushLines(lines: string[], after?: () => void): void {
    const b = this.battle;
    if (!b) return;
    b.queue.push(...lines);
    if (after) this.pendingAfter = after;
    this.touch();
    this.startFlush();
  }

  /**
   * The first line lands on the frame of the action, and the panel comes back
   * one short beat after the last line.
   *
   * The queue used to wait a whole beat before its first line, so the picture
   * answered the press (number, shake, sound) and the words that explain it
   * arrived 620 ms later: the player read the exchange backwards. The cadence
   * between lines is untouched - it is the same 620 / battleSpeed beat - and
   * the hand-back is the length of the damage number's rise, not a full beat of
   * an empty queue.
   */
  private startFlush(): void {
    if (this.flushTimer !== null) return;
    const b = this.battle;
    if (!b) return;
    if (prefs.get().battleSpeed === 4) {
      this.drainFlush();
      return;
    }
    if (b.queue.length) {
      this.pushLine(b.queue.shift()!);
      this.touch();
    }
    this.scheduleFlush();
  }

  /**
   * The next line after one beat, or the hand-back after a short one.
   *
   * It stays a one-shot `setInterval` rather than a `setTimeout` for one reason:
   * the headless playthrough stubs `setInterval` to drain the log on the next
   * tick, and a gate that suddenly waits 620 ms a line is a gate that times out.
   * The interval clears itself on its first tick, so it behaves as a one-shot.
   */
  private scheduleFlush(): void {
    const beat = Math.round(620 / prefs.get().battleSpeed);
    const waiting = !!this.battle?.queue.length;
    this.flushTimer = window.setInterval(() => {
      this.stopFlush();
      const b = this.battle;
      if (!b) return;
      if (b.queue.length) {
        this.pushLine(b.queue.shift()!);
        this.touch();
        this.scheduleFlush();
        return;
      }
      this.finishFlush();
    }, waiting ? beat : BATTLE_HANDOFF_MS);
  }

  /** "Instant" means the whole exchange lands in one frame, not a fast timer. */
  private drainFlush(): void {
    const b = this.battle;
    if (!b) return;
    while (b.queue.length) this.pushLine(b.queue.shift()!);
    this.touch();
    this.finishFlush();
  }

  /**
   * The player does not want to wait for the next line.
   *
   * One exchange is seven lines at 620 / battleSpeed ms each — five seconds at
   * the default, with no key that shortens it. This advances one line now and
   * restarts the timer, so an impatient player can read the same text at their
   * own pace and a patient one loses nothing. It cannot skip the *content*: every
   * line is still written to the log, and the turn cannot resolve early.
   */
  skipBattleLine(): void {
    const b = this.battle;
    if (!b || b.phase !== 'busy') return;
    if (b.queue.length) {
      this.pushLine(b.queue.shift()!);
      this.stopFlush();
      // The line just written was this press; the next one is a beat away.
      this.scheduleFlush();
      this.touch();
      return;
    }
    this.finishFlush();
  }

  private pushLine(line: string): void {
    const b = this.battle;
    if (!b) return;
    b.log.push(line);
    if (b.log.length > 80) b.log.splice(0, b.log.length - 80);
  }

  private finishFlush(): void {
    this.stopFlush();
    const after = this.pendingAfter;
    this.pendingAfter = null;
    after?.();
  }

  private stopFlush(): void {
    if (this.flushTimer !== null) {
      window.clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  /**
   * 0.76.233: one gate for every step kind. A step counts only when it is the one in front of the player and its
   * `requiresFlag` is set, so walk, catch and fight all wait for a helper's word in the same way.
   */
  private finishStep(kind: 'walk' | 'catch' | 'fight', subject: string | number): boolean {
    for (const q of SIDE_QUESTS) {
      const step = q.steps[questStep(q, this.s.flags)];
      if (!step || step.kind !== kind) continue;
      if (step.requiresFlag && !this.s.flags[step.requiresFlag]) continue;
      const match =
        kind === 'walk'
          ? step.walkTo === subject
          : kind === 'catch'
            ? step.catchId === subject
            : step.fightTrainer === subject;
      if (!match) continue;
      this.s.flags[step.flag] = true;
      return true;
    }
    return false;
  }

  /** Mark any chain step whose floor spot the player now stands on. */
  /** Returns true when a walk step just finished and spoke, so the step is not overwritten by the next tile. */
  private questWalk(): boolean {
    const here = (this.zone().spots ?? []).find((s) => s.x === this.player.x && s.y === this.player.y);
    if (!here) return false;
    let spoke = false;
    for (const q of SIDE_QUESTS) {
      // 0.76.223: only the step in front of the player counts. A walk taken before its step is live sets
      // nothing, so a walk can never jump a chain forward or around a helper's word.
      const step = q.steps[questStep(q, this.s.flags)];
      if (!step || step.kind !== 'walk' || step.walkTo !== here.id) continue;
      // 0.76.231: a walk may also wait for a flag, the same way a catch does.
      if (step.requiresFlag && !this.s.flags[step.requiresFlag]) continue;
      this.s.flags[step.flag] = true;
      // 0.76.220: a walk step can speak on the tile, so the player hears it there and not on a later talk.
      if (step.arriveSay && !this.dialog) {
        this.say(step.arriveSay);
        spoke = true;
      }
    }
    return spoke;
  }

  private recordSeen(id: number): void {
    if (!this.s.seen.includes(id)) this.s.seen.push(id);
  }

  private recordCaught(id: number): void {
    this.recordSeen(id);
    if (!this.s.caught.includes(id)) this.s.caught.push(id);
    // 0.76.217: a chain step of kind 'catch' completes on the catch itself, matched by species id so a
    // rename of the species can never break the chain.
    for (const q of SIDE_QUESTS) {
      for (const step of q.steps) {
        // 0.76.231: a catch only counts once the step allows it (the ridge chain wants the helper's word first).
        if (step.kind === 'catch' && step.catchId === id) this.finishStep('catch', id);
      }
    }
  }

  /** One shared catch settlement for an orb catch and a knocked-out keeper. */
  private receiveCatch(target: Creature, lines: string[]): void {
    const speciesId = target.speciesId;
    const isNewEntry = !this.s.caught.includes(speciesId);
    this.recordCaught(speciesId);
    const entries = this.guideCaughtCount();
    if (isNewEntry) {
      // The survey pays for a first sighting; without it the guide is a hobby
      // that costs orbs and returns nothing.
      const bounty = 40 + target.level * 6;
      this.s.money += bounty;
      lines.push(
        `New guide entry: #${String(GUIDE_NO.get(speciesId) ?? speciesId).padStart(3, '0')} ${displayName(target)}. The survey pays ₽${bounty}.`,
      );
    }
    for (const [at, purse] of [
      [25, 600],
      [50, 1500],
      [100, 3500],
      [151, 9000],
    ] as const) {
      const flag = `dex_milestone_${at}`;
      if (entries >= at && !this.s.flags[flag]) {
        this.s.flags[flag] = true;
        this.s.money += purse;
        lines.push(
          `${entries} entries in the guide. The survey sends ₽${purse} and a note that says only: keep going.`,
        );
      }
    }
    this.battleCue('capture');
    if (this.s.party.length < 6) {
      this.s.party.push(target);
      lines.push(`${displayName(target)} joined your party.`);
    } else {
      this.s.box.push(target);
      lines.push(`${displayName(target)} was sent to the box.`);
    }
  }

  private isPlayerFirst(): boolean {
    const b = this.battle!;
    const active = this.s.party[b.activeIndex];
    const p = speedOf(active, b.stages.player);
    const f = speedOf(b.foe, b.stages.foe);
    if (p === f) return Math.random() < 0.5;
    return p > f;
  }

  useBattleMove(index: number, timing = 1): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    const active = this.s.party[b.activeIndex];
    const list = movesOf(active);
    const move = list[index];
    // 0.76.259: a click on a spent card, or on a card the move list no longer holds, did nothing at all - no turn, no
    // line, no sound - so a battle whose every move was spent could not be finished from the move cards. The foe's side
    // already falls back to Struggle; the player's does the same here, so one free swing keeps the fight able to end.
    const anyPp = list.some((mv) => (active.pp[mv.id] ?? 0) > 0);
    if (!move || (active.pp[move.id] ?? 0) <= 0) {
      if (!anyPp) this.takeTurn(active, STRUGGLE, false);
      return;
    }
    const scale = Number.isFinite(timing) ? Math.max(0.5, Math.min(2, timing)) : 1;
    this.takeTurn(active, move, true, scale);
  }

  /** The ACT choices for the current foe. */
  actOptions(): ActOption[] {
    const b = this.battle;
    return b ? actOptionsFor(speciesOf(b.foe)) : [];
  }

  /**
   * Undertale's other verb: look, pet, bow, tell a joke. A wild foe can be
   * calmed by attention as well as by Soothe; a trainer's team still gets its
   * turn, because a trainer battle is not a conversation you can win.
   */
  act(actionId: string): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    const option = this.actOptions().find((a) => a.id === actionId);
    if (!option) return;
    const foeSpecies = speciesOf(b.foe);
    const active = this.s.party[b.activeIndex];
    b.phase = 'busy';
    b.queue = [];

    if (option.id === 'check') {
      this.pushLines(
        checkText(foeSpecies, b.foe.level, b.foe.hp, statsOf(b.foe).maxHp),
        () => {
          if (this.battle) {
            this.battle.phase = 'choose';
            this.touch();
          }
        },
      );
      return;
    }

    // The act's worth is decided in act.ts: calm, the foe's stages, your own
    // HP and whether the foe still gets a turn all come back together, so the
    // log and the numbers cannot disagree.
    const outcome = resolveAct(foeSpecies, option.id, {
      kind: b.kind,
      calm: b.calm,
      open: b.open,
      foeStages: b.stages.foe,
      activeHp: active.hp,
      activeMaxHp: statsOf(active).maxHp,
      trainerName: b.trainer?.name,
    });
    b.calm = outcome.calm;
    b.open = outcome.open || b.open;
    b.stages.foe = outcome.foeStages;
    active.hp = outcome.activeHp;
    const lines = outcome.lines;

    if (b.foe.hp > 0 && active.hp > 0) {
      const foeActs = outcome.foeActs;
      if (foeActs) {
        this.performMove(
          b.foe,
          b.foeName,
          active,
          displayName(active),
          chooseFoeMove(b.foe, active),
          b.stages.foe,
          b.stages.player,
          lines,
          true,
        );
      }
    }
    if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
    this.pushLines(lines, () => this.resolveFaints());
  }

  /** No moves with PP left: one last swing that costs nothing. */
  struggle(): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    this.takeTurn(this.s.party[b.activeIndex], STRUGGLE, false);
  }

  /** Both sides act once, faster first, then statuses tick and faints resolve. */
  private takeTurn(active: Creature, move: Move, spendPp: boolean, timing = 1): void {
    const b = this.battle!;
    b.phase = 'busy';
    b.queue = [];
    const lines: string[] = [];
    const foeMove = chooseFoeMove(b.foe, active);
    const doPlayer = () => {
      if (active.hp <= 0) return;
      this.performMove(
        active,
        displayName(active),
        b.foe,
        b.foeName,
        move,
        b.stages.player,
        b.stages.foe,
        lines,
        spendPp,
        timing,
      );
    };
    const doFoe = () => {
      if (b.foe.hp <= 0) return;
      this.performMove(
        b.foe,
        b.foeName,
        active,
        displayName(active),
        foeMove,
        b.stages.foe,
        b.stages.player,
        lines,
        true,
      );
    };
    console.log(`[turn] start ${move.name}, playerFirst=${this.isPlayerFirst()}`);
    if (this.isPlayerFirst()) {
      doPlayer();
      if (b.foe.hp > 0) doFoe();
    } else {
      doFoe();
      if (active.hp > 0) doPlayer();
    }
    // 0.76.211: the call site logs itself, so a browser turn that never ends says where it stopped.
    console.log(`[turn] end hp active=${active.hp} foe=${b.foe.hp}, calling endOfTurnTicks=${active.hp > 0 && b.foe.hp > 0}`);
    if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
    this.pushLines(lines, () => this.resolveFaints());
  }

  private performMove(
    user: Creature,
    userName: string,
    target: Creature,
    targetName: string,
    move: Move,
    userStages: Stages,
    targetStages: Stages,
    lines: string[],
    spendPp: boolean,
    timing = 1,
  ): void {
    if (user.hp <= 0) return;
    if (user.status === 'sleep') {
      if (user.statusTurns <= 1) {
        clearStatus(user);
        lines.push(`${userName} woke up!`);
      } else {
        user.statusTurns -= 1;
        lines.push(`${userName} is fast asleep.`);
        return;
      }
    }
    if (user.status === 'paralysis' && Math.random() < 0.25) {
      lines.push(`${userName} is paralysed and cannot move!`);
      return;
    }
    lines.push(`${userName} used ${move.name}!`);
    // Struggle is free; every real move costs its user one PP, including the foe.
    if (spendPp && move.id !== STRUGGLE.id) {
      user.pp[move.id] = Math.max(0, (user.pp[move.id] ?? 0) - 1);
    }
    if (Math.random() * 100 > move.acc) {
      lines.push(`${userName}'s attack missed.`);
      // A miss used to answer in text only. It gets a sound and a dodge on the
      // defender, so the player hears and sees "that did nothing" on the same
      // frame the line arrives. The side matters: the cue names who missed.
      this.battleCue(this.battle?.foe.uid === user.uid ? 'missFoe' : 'missMe');
      return;
    }

    if (move.kind === 'heal') {
      const healed = healHp(user, Math.floor(statsOf(user).maxHp * (move.heal ?? 0.33)));
      this.battleCue('heal');
      lines.push(`${userName} recovered ${healed} HP.`);
      return;
    }
    if (move.kind === 'buff') {
      if (move.id === 'wither') {
        targetStages.atk = Math.max(-3, targetStages.atk - (move.stages ?? 1));
        lines.push(`${targetName}'s ${STAT_LABEL[move.stat ?? 'atk']} fell!`);
      } else {
        const key = move.stat ?? 'atk';
        userStages[key] = Math.min(3, userStages[key] + (move.stages ?? 1));
        lines.push(`${userName}'s ${STAT_LABEL[key]} rose!`);
      }
      return;
    }
    if (move.kind === 'status') {
      this.tryApplyStatus(target, targetName, move.status!, lines);
      return;
    }
    if (move.kind === 'debuff') {
      const key = move.stat ?? 'atk';
      targetStages[key] = Math.max(-3, targetStages[key] - (move.stages ?? 1));
      lines.push(`${targetName}'s ${STAT_LABEL[key]} fell!`);
      return;
    }

    // damaging moves
    const weather = this.zone().mood?.weather;
    const hit = calcDamage(
      user,
      target,
      move,
      userStages,
      targetStages,
      weather,
    );
    let damage = hit.damage;
    // 0.76.292: a two-member party gets a softer blow from a keeper tuned for it
    // (Sunder), so a single move cannot sweep both members before either can act.
    const keeperBattle = this.battle;
    if (
      keeperBattle &&
      keeperBattle.kind === 'wild' &&
      user === keeperBattle.foe &&
      this.s.party.length === 2
    ) {
      const softScale = smallPartyKeeperScale(speciesOf(keeperBattle.foe).name, this.s.party.length);
      if (softScale < 1) damage = Math.max(1, Math.round(damage * softScale));
    }
    if (timing > 1.5) {
      damage = Math.max(1, Math.round(damage * timing));
      lines.push('Perfect timing! The hit lands clean.');
    } else if (timing > 1.01) {
      // "Good" and "perfect" used to print the same line for a 1.25x and a
      // 1.75x, so the timing bar could not be learned, only hoped at.
      damage = Math.max(1, Math.round(damage * timing));
      lines.push('Good timing. The hit lands true.');
    } else if (timing < 0.99) {
      damage = Math.max(1, Math.round(damage * timing));
      lines.push('A glancing hit. The timing slipped.');
    }
    const { eff, crit, boosted } = hit;
    target.hp = Math.max(0, target.hp - damage);
    lines.push(`${targetName} took ${damage} damage.`);
    if (crit) lines.push('A critical hit!');
    const word = effWord(eff);
    if (word) lines.push(word);
    if (boosted && weather)
      lines.push(`${WEATHER_LABEL[weather]} boosts ${move.type} moves (1.5×)!`);
    if (move.drain) {
      const healed = healHp(user, Math.floor(damage * move.drain));
      if (healed > 0) lines.push(`${userName} drained ${healed} HP.`);
    }
    if (move.recoil) {
      const recoil = Math.max(1, Math.floor(damage * move.recoil));
      user.hp = Math.max(0, user.hp - recoil);
      lines.push(`${userName} is hurt by recoil!`);
    }
    if (move.status && target.hp > 0) {
      const chance = move.statusChance ?? 100;
      if (Math.random() * 100 < chance) {
        this.tryApplyStatus(target, targetName, move.status, lines);
      }
    }
  }

  private tryApplyStatus(
    target: Creature,
    targetName: string,
    status: StatusName,
    lines: string[],
  ): void {
    if (target.status) {
      lines.push(`${targetName} is already suffering.`);
      return;
    }
    target.status = status;
    target.statusTurns = status === 'sleep' ? 1 + Math.floor(Math.random() * 3) : 0;
    const verb: Record<StatusName, string> = {
      burn: 'was burned!',
      poison: 'was poisoned!',
      sleep: 'fell asleep!',
      paralysis: 'was paralysed!',
      frostbite: 'was frostbitten!',
    };
    lines.push(`${targetName} ${verb[status]}`);
  }

  private endOfTurnTicks(active: Creature, foe: Creature, lines: string[], wardenActed = true): void {
    const pairs: [Creature, string][] = [
      [active, displayName(active)],
      [foe, this.battle!.foeName],
    ];
    for (const [c, name] of pairs) {
      if (c.hp <= 0) continue;
      if (c.status === 'burn' || c.status === 'frostbite') {
        const dmg = Math.max(1, Math.floor(statsOf(c).maxHp / 16));
        c.hp = Math.max(0, c.hp - dmg);
        lines.push(`${name} is hurt by ${c.status === 'burn' ? 'its burn' : 'the frost'}!`);
      } else if (c.status === 'poison') {
        const dmg = Math.max(1, Math.floor(statsOf(c).maxHp / 8));
        c.hp = Math.max(0, c.hp - dmg);
        lines.push(`${name} is hurt by poison!`);
      }
    }
    // 0.76.201: the two Warden rules that land at the end of a turn.
    //
    // 0.76.204: only the Warden's own turns count. A player switch runs the Warden's reply but does not advance
    // the Rally Cry counter, so `wardenActed` is false on that path. A fainted Warden does not tick either: the
    // return below is the last gate before the rule runs.
    const b = this.battle;
    const rule = ruleById(b?.trainer?.rule);
    // 0.76.210: one dev log, so a browser run can be read against the node test. It names the branch that
    // stops the tick: no battle, no rule, a fainted foe, or a player switch.
    if (rule) {
      console.log(
        `[warden-tick] ${b?.trainer?.name ?? 'wild'} rule=${rule.id} turn=${b?.ruleTurn ?? 0} from=${wardenActed ? 'move' : 'switch'} foeHp=${foe.hp}`,
      );
    }
    if (!b || !rule || foe.hp <= 0 || !wardenActed) return;
    if (rule.id === 'rally') {
      b.ruleTurn = (b.ruleTurn ?? 0) + 1;
      console.log(`[warden-tick] rally counter is now ${b.ruleTurn}`);
      if (b.ruleTurn % 3 === 0) {
        b.stages.foe.atk = Math.min(3, b.stages.foe.atk + 1);
        lines.push(`Rally Cry: ${b.foeName} lifts its Attack.`);
      }
    } else if (rule.id === 'grudge' && !b.ruleSpent) {
      const max = statsOf(foe).maxHp;
      if (foe.hp > 0 && foe.hp <= Math.floor(max / 3)) {
        const mend = Math.max(1, Math.floor(max / 8));
        foe.hp = Math.min(max, foe.hp + mend);
        b.ruleSpent = true;
        lines.push(`Long Grudge: ${b.foeName} mends ${mend} HP and keeps standing.`);
      }
    }
  }

  private resolveFaints(): void {
    const b = this.battle;
    if (!b) return;
    const active = this.s.party[b.activeIndex];

    if (b.foe.hp <= 0) {
      b.xpPool += xpGain(b.foe, b.kind === 'trainer');
      this.battleCue('faint');
      const faintLine = `${b.foeName} fainted!`;
      if (b.kind === 'trainer' && b.foeIndex < b.foeTeam.length - 1) {
        b.foeIndex += 1;
        b.foe = b.foeTeam[b.foeIndex];
        b.foeName =
          b.kind === 'trainer'
            ? `${b.trainer!.name}'s ${speciesOf(b.foe).name}`
            : `Wild ${speciesOf(b.foe).name}`;
        b.stages.foe = newStages();
        this.recordSeen(b.foe.speciesId);
        b.phase = 'busy';
        this.pushLines([faintLine, `${b.trainer!.name} sent out ${displayName(b.foe)}!`], () => {
          if (this.battle) {
            this.battle.phase = 'choose';
            this.touch();
          }
        });
        return;
      }
      b.phase = 'busy';
      this.pushLines([faintLine], () => this.finishBattle('win'));
      return;
    }

    if (active.hp <= 0) {
      this.battleCue('faint');
      const faintLine = `${displayName(active)} fainted!`;
      const alive = this.s.party.findIndex((c) => c.hp > 0);
      if (alive >= 0) {
        b.mustSwitch = true;
        this.pushLines([faintLine], () => {
          if (this.battle) {
            this.battle.phase = 'party';
            this.touch();
          }
        });
        return;
      }
      b.phase = 'busy';
      this.pushLines([faintLine], () => this.finishBattle('lose'));
      return;
    }

    if (b.phase !== 'over') {
      b.phase = 'choose';
      this.touch();
    }
  }

  private finishBattle(result: 'win' | 'lose' | 'run' | 'caught' | 'spared'): void {
    // 0.76.215: a lost or fled chain fight leaves the chain where it was; only a win moves it. The marker is
    // battle-local, so there is no save flag to clear here.
    const b = this.battle;
    if (!b) return;
    if (result !== 'win') delete b.questFight;
    b.phase = 'over';
    const lines: string[] = [];
    let title = '';
    let subtitle = '';
    let caughtName: string | undefined;

    if (result === 'win') {
      title = 'Battle won';
      if (b.trainer) {
        subtitle = `You defeated ${b.trainer.title ?? 'Trainer'} ${b.trainer.name}.`;
        this.s.money += b.trainer.reward;
        this.s.flags[`beat_${b.trainer.id}`] = true;
        // 0.76.233: a chain step of kind 'fight' finishes when its trainer is beaten, and only then.
        if (this.finishStep('fight', b.trainer.id)) lines.push('The fight is won.');
        // 0.76.215: a chain fight moves its chain, and only when it is won. The marker is battle-local.
        const won = SIDE_QUESTS.find((c) => c.id === b.questFight);
        if (won && b.trainer.id === won.trainer) {
          this.s.flags[won.steps[won.steps.length - 1].flag] = true;
          delete b.questFight;
          lines.push(won.id === 'kettle' ? 'Pell hands the kettle over.' : 'The fight is won.');
        }
        if (b.rematchTier) {
          this.s.flags[`rematch_${b.trainer.id}`] = b.rematchTier;
          lines.push(`Rematch ${b.rematchTier} of 5. They will be ready again.`);
        }
        lines.push(`You received ₽${b.trainer.reward}.`);
        lines.push(...b.trainer.defeat);
        if (b.trainer.sigil && !this.s.flags[b.trainer.sigil.flag]) {
          this.s.flags[b.trainer.sigil.flag] = true;
          lines.push(...b.trainer.sigil.lines);
        }
      } else {
        subtitle = `${b.foeName} was defeated.`;
        // A wild win pays a little: without it, filling the field guide is
        // impossible on trainer money alone.
        const purse = 6 + b.foe.level * 2;
        this.s.money += purse;
        lines.push(`You found ₽${purse} on the path.`);
        if (this.s.flags.creditsSeen) {
          this.s.flags.postgameWins = (Number(this.s.flags.postgameWins) || 0) + 1;
        }
      }
      const pool = b.xpPool;
      // The campaign is long enough that a reserve left at home would never
      // catch up. Everyone who was in the party learns from the fight, with
      // the active member taking the full share.
      this.s.party.forEach((c, i) => {
        const share = i === b.activeIndex ? pool : Math.floor(pool * 0.75);
        if (share <= 0) return;
        const res = giveXp(c, share);
        if (res.levelsGained > 0) {
          this.battleCue('levelUp');
          lines.push(`${displayName(c)} grew to Lv. ${c.level}!`);
          for (const m of res.newMoves) lines.push(`${displayName(c)} learned ${m}.`);
          if (res.pendingMoves.length > 0) {
            lines.push(
              `${displayName(c)} wants to learn ${res.pendingMoves.join(' and ')}. Choose after the battle.`,
            );
          }
          if (res.droppedMoves.length > 0) {
            lines.push(`${displayName(c)} forgot ${res.droppedMoves.join(' and ')}.`);
          }
        }
      });
      if (this.highestLevel() >= 100) this.s.flags.level100 = true;
      if (b.trainer?.id === 'juno_1') {
        this.s.flags.junoBeaten = true;
        lines.push('Rook is watching from the workshop door. He does not clap, but he nods.');
      }
      // A keeper that faints yields on the spot instead of giving XP and then
      // vanishing from the catch path until the player walks back to it.
      if (!b.trainer && KEEPERS.some((k) => k.id === b.foe.speciesId)) {
        lines.push(`${b.foeName} has no strength left. It stops fighting and lets itself be caught.`);
        this.receiveCatch(b.foe, lines);
        title = 'Gotcha!';
        caughtName = b.foeName.replace(/^Wild /, '');
        subtitle = `${caughtName} was caught.`;
        result = 'caught';
      }
    } else if (result === 'caught') {
      title = 'Gotcha!';
      caughtName = b.foeName.replace(/^Wild /, '');
      subtitle = `${caughtName} was caught.`;
    } else if (result === 'run') {
      title = 'Got away';
      subtitle = 'You slipped back out of the grass.';
    } else if (result === 'spared') {
      title = 'Spared';
      subtitle = `${b.foeName} was left in peace.`;
      lines.push('No one was hurt.');
    } else {
      title = 'You blacked out';
      subtitle = 'Rook finds you on the path and walks you back to the Alder Hollow bridge.';
      const lost = Math.floor(this.s.money * 0.1);
      this.s.money -= lost;
      lines.push(lost > 0 ? `You dropped ₽${lost} on the way.` : 'Nothing lost but pride.');
      if (b.trainer?.id === 'juno_1') {
        this.s.flags.junoLost = true;
        lines.push('The tall grass in the south-east meadow has wild Undermon.');
        lines.push('Catch a partner or two, and train them before you face her again.');
        lines.push('Mender Ilse, by the square, will heal your team for free.');
      }
    }

    b.over = { result, title, subtitle, lines, caughtName };
    this.touch();
  }

  endBattle(): void {
    const b = this.battle;
    if (!b || !b.over) return;
    const result = b.over.result;
    const endedChapterTwo = result === 'win' && b.trainer?.id === 'aurel';
    this.battle = null;
    this.stopFlush();
    this.pendingAfter = null;
    this.screen = 'world';
    if (result === 'lose') {
      this.s.party.forEach(restCreature);
      this.s.zone = START_ZONE;
      this.zoneId = START_ZONE;
      this.player = { x: START_POS.x, y: START_POS.y, dir: 'down' };
      this.s.x = START_POS.x;
      this.s.y = START_POS.y;
    }
    if (endedChapterTwo && !this.s.flags.creditsSeen) {
      this.s.flags.creditsSeen = true;
      this.creditsOpen = true;
    }
    // A level-100 partner may have arrived through a capture or a boxed import.
    if (this.highestLevel() >= 100) this.s.flags.level100 = true;
    this.saveGame();
    this.touch();
    this.checkMoveLearning();
  }

  /**
   * A full moveset cannot silently discard a new move any more. The oldest
   * behaviour (newest four wins) is replaced by a dialog choice once the
   * battle panel has closed; queued moves survive a reload in the save.
   */
  checkMoveLearning(): void {
    if (!this.save || this.screen !== 'world' || this.dialog || this.creditsOpen) return;
    const c = this.s.party.find((creature) => creature.pendingMoves?.length);
    if (!c) {
      this.checkEvolution();
      return;
    }
    normaliseMoves(c);
    if (!c.pendingMoves?.length) {
      this.checkMoveLearning();
      return;
    }
    if (c.moves!.length < 4) {
      const freeId = c.pendingMoves.shift()!;
      c.moves!.push(freeId);
      if (!(freeId in c.pp)) c.pp[freeId] = MOVES[freeId].pp;
      if (!c.pendingMoves.length) delete c.pendingMoves;
      this.saveGame();
      this.touch();
      this.checkMoveLearning();
      return;
    }
    const uid = c.uid;
    const moveId = c.pendingMoves[0];
    const move = MOVES[moveId];
    const choices = movesOf(c).map((m, i) => ({
      label: `Forget ${m.name} (${m.type})`,
      value: String(i),
    }));
    choices.push({ label: `Keep ${move.name} unlearned`, value: 'skip' });
    this.say(
      [
        `${displayName(c)} wants to learn ${move.name}.`,
        move.desc,
        'Its four slots are full. Replace one, or leave the move unlearned.',
      ],
      {
        name: displayName(c),
        choices,
        onChoose: (value) => {
          const creature = this.s.party.find((x) => x.uid === uid);
          const pending = creature?.pendingMoves;
          if (!creature || !pending?.length) {
            this.checkMoveLearning();
            return;
          }
          const learningId = pending[0];
          const learning = MOVES[learningId];
          const current = movesOf(creature);
          if (value !== 'skip') {
            const index = Number(value);
            const forgotten = current[index];
            if (!forgotten) {
              // A stale click must not throw the queued move away.
              this.checkMoveLearning();
              return;
            }
            creature.moves![index] = learningId;
            creature.pp[learningId] = learning.pp;
            this.showToast(
              `${displayName(creature)} forgot ${forgotten.name} and learned ${learning.name}.`,
            );
          } else {
            this.showToast(`${displayName(creature)} left ${learning.name} unlearned.`);
          }
          pending.shift();
          if (!pending.length) delete creature.pendingMoves;
          this.saveGame();
          this.touch();
          this.checkMoveLearning();
        },
      },
    );
  }

  closeCredits(): void {
    if (!this.creditsOpen) return;
    this.creditsOpen = false;
    this.touch();
    // A move choice can be earned in the final battle, under the credits.
    this.checkMoveLearning();
  }

  /** Reopen the chapter-two credits from the journal after they have been seen. */
  showCredits(): void {
    this.creditsOpen = true;
    this.touch();
  }

  /** Send a party member to the box. The party is never left empty. */
  depositCreature(uid: string): void {
    const at = this.s.party.findIndex((c) => c.uid === uid);
    if (at < 0 || this.s.party.length <= 1) return;
    const [moved] = this.s.party.splice(at, 1);
    this.s.box.push(moved);
    this.saveGame();
    this.touch();
  }

  /** Bring a boxed creature back, if there is room for it. */
  withdrawCreature(uid: string): void {
    if (this.s.party.length >= 6) return;
    const at = this.s.box.findIndex((c) => c.uid === uid);
    if (at < 0) return;
    const [moved] = this.s.box.splice(at, 1);
    this.s.party.push(moved);
    this.saveGame();
    this.touch();
  }

  /**
   * Let a boxed creature go. The keepers and the Wildsign are refused: they are
   * one-of-a-kind story pieces, and losing one would strand the Cairn fusion.
   */
  releaseCreature(uid: string): boolean {
    const at = this.s.box.findIndex((c) => c.uid === uid);
    if (at < 0) return false;
    const c = this.s.box[at];
    const sp = speciesOf(c);
    if (sp.legendary || KEEPERS.some((k) => k.id === sp.id)) {
      this.showToast(`${sp.name} cannot be released.`);
      return false;
    }
    this.s.box.splice(at, 1);
    this.saveGame();
    this.touch();
    this.showToast(`${displayName(c)} was released.`);
    return true;
  }

  // ------------------------------------------------------------- catching
  attemptCatch(deviceId: string): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    const item = getItem(deviceId);
    if ((this.s.bag[deviceId] ?? 0) <= 0) {
      // 0.76.260: same as the bag row above. A throw with nothing in the pocket used to vanish without a word.
      b.phase = 'busy';
      b.queue = [];
      this.pushLines([`The bag holds no ${item.name}.`], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    if (b.kind === 'trainer') {
      b.phase = 'busy';
      this.pushLines(["You can't catch another trainer's Undermon!"], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    this.s.bag[deviceId] -= 1;
    b.phase = 'busy';
    b.queue = [];
    const lines = [`You used one ${item.name}!`];
    const chance = catchChance(b.foe, deviceId);
    const success = Math.random() < chance;
    if (success) {
      lines.push('One... two... three...');
      lines.push(`Gotcha! ${displayName(b.foe)} was caught!`);
      this.receiveCatch(b.foe, lines);
      this.saveGame();
      this.pushLines(lines, () => this.finishBattle('caught'));
    } else {
      lines.push('The device cracked open!');
      const active = this.s.party[b.activeIndex];
      if (b.foe.hp > 0 && active.hp > 0) {
        this.performMove(
          b.foe,
          b.foeName,
          active,
          displayName(active),
          chooseFoeMove(b.foe, active),
          b.stages.foe,
          b.stages.player,
          lines,
          true,
        );
      }
      if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
      this.pushLines(lines, () => this.resolveFaints());
    }
  }

  // -------------------------------------------------------------- switching
  switchTo(index: number): void {
    const b = this.battle;
    if (!b) return;
    const forced = b.mustSwitch;
    if (b.phase !== 'choose' && !(forced && b.phase === 'party')) return;
    const target = this.s.party[index];
    if (!target || target.hp <= 0 || index === b.activeIndex) return;
    b.activeIndex = index;
    b.stages.player = newStages();
    b.mustSwitch = false;
    b.phase = 'busy';
    b.queue = [];
    const lines = [`Go on, ${displayName(target)}!`];
    if (!forced) {
      this.performMove(
        b.foe,
        b.foeName,
        target,
        displayName(target),
        chooseFoeMove(b.foe, target),
        b.stages.foe,
        b.stages.player,
        lines,
        true,
      );
      if (target.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(target, b.foe, lines, false);
    }
    this.pushLines(lines, () => {
      if (this.battle) {
        this.resolveFaints();
        this.touch();
      }
    });
  }

  useBattleItem(itemId: string): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    // 0.76.201: Sealed Bag. The bag is closed for the whole fight, and the player is told why.
    if (b.trainer?.rule === 'sealed-bag') {
      this.pushLines(['Your bag is sealed for this fight.'], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    const item = getItem(itemId);
    if ((this.s.bag[itemId] ?? 0) <= 0) {
      // 0.76.260: an empty pocket used to do nothing at all, so a player who pressed a spent row saw no answer and the fight
      // stood still. Say so, keep the fight in the player's turn, and let them pick the way out.
      b.phase = 'busy';
      b.queue = [];
      this.pushLines([`The bag holds no ${item.name}.`], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    if (item.kind === 'device') {
      this.attemptCatch(itemId);
      return;
    }
    const active = this.s.party[b.activeIndex];
    if (active.hp <= 0) return;
    b.phase = 'busy';
    b.queue = [];
    this.s.bag[itemId] -= 1;
    const lines = [`You used one ${item.name}!`];
    if (item.kind === 'heal') {
      const max = statsOf(active).maxHp;
      const healed = healHp(active, item.healPct ? max : item.heal ?? 0);
      this.battleCue('heal');
      lines.push(`${displayName(active)} recovered ${healed} HP.`);
    } else if (item.kind === 'status') {
      if (active.status) {
        clearStatus(active);
        lines.push(`${displayName(active)} is feeling better.`);
      } else {
        lines.push('But nothing happened.');
      }
    } else if (item.kind === 'revive') {
      lines.push('But nothing happened.');
    }
    if (b.foe.hp > 0 && active.hp > 0) {
      this.performMove(
        b.foe,
        b.foeName,
        active,
        displayName(active),
        chooseFoeMove(b.foe, active),
        b.stages.foe,
        b.stages.player,
        lines,
        true,
      );
    }
    if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
    this.pushLines(lines, () => this.resolveFaints());
  }

  /** True when a wild foe has settled enough to leave without a fight. */
  canSpare(): boolean {
    const b = this.battle;
    return !!b && b.phase === 'choose' && b.kind === 'wild' && spareReady(b.calm, b.open);
  }

  canSoothe(): boolean {
    const b = this.battle;
    return !!b && b.phase === 'choose' && b.kind === 'wild' && !spareReady(b.calm, b.open);
  }

  /**
   * Undertale's ACT, translated to a creature-catching world: a non-damaging
   * action that changes the encounter instead of the health bar. A wild foe
   * still gets its turn while it is wary; at full calm it lowers its guard.
   */
  soothe(): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    if (b.kind === 'trainer') {
      b.phase = 'busy';
      this.pushLines(['There is no wild Undermon here to calm.'], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    b.phase = 'busy';
    b.queue = [];
    const foeSpecies = speciesOf(b.foe);
    const active = this.s.party[b.activeIndex];
    const outcome = resolveAct(foeSpecies, 'soothe', {
      kind: b.kind,
      calm: b.calm,
      open: b.open,
      foeStages: b.stages.foe,
      activeHp: active.hp,
      activeMaxHp: statsOf(active).maxHp,
    });
    b.calm = outcome.calm;
    b.open = outcome.open || b.open;
    b.stages.foe = outcome.foeStages;
    active.hp = outcome.activeHp;
    const lines = outcome.lines;
    if (outcome.foeActs && b.foe.hp > 0 && active.hp > 0) {
      this.performMove(
        b.foe,
        b.foeName,
        active,
        displayName(active),
        chooseFoeMove(b.foe, active),
        b.stages.foe,
        b.stages.player,
        lines,
        true,
      );
    }
    if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
    this.pushLines(lines, () => this.resolveFaints());
  }

  /** End a wild encounter peacefully. A failed spare costs the turn. */
  spare(): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    if (b.kind === 'trainer') {
      b.phase = 'busy';
      this.pushLines(["You can't spare a trainer's team."], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    b.phase = 'busy';
    b.queue = [];
    const foeName = speciesOf(b.foe).name;
    if (!spareReady(b.calm, b.open)) {
      const active = this.s.party[b.activeIndex];
      const lines = [`You lower your hands. ${foeName} is not ready to leave yet.`];
      if (b.foe.hp > 0 && active.hp > 0) {
        this.performMove(
          b.foe,
          b.foeName,
          active,
          displayName(active),
          chooseFoeMove(b.foe, active),
          b.stages.foe,
          b.stages.player,
          lines,
          true,
        );
      }
      if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
      this.pushLines(lines, () => this.resolveFaints());
      return;
    }
    const lines = [
      `You lower your hands and step back. ${foeName} watches you.`,
      `${foeName} slips back into the grass.`,
    ];
    this.s.flags.mercySpared = Number(this.s.flags.mercySpared ?? 0) + 1;
    const firstSpare = !this.s.flags[`spared_${b.foe.speciesId}`];
    if (firstSpare) {
      this.s.flags[`spared_${b.foe.speciesId}`] = true;
      const purse = 10 + b.foe.level * 2;
      this.s.money += purse;
      lines.push(`The survey pays ₽${purse} for a peaceful observation.`);
    }
    this.pushLines(lines, () => this.finishBattle('spared'));
  }

  flee(): void {
    const b = this.battle;
    if (!b || b.phase !== 'choose') return;
    b.phase = 'busy';
    b.queue = [];
    if (b.kind === 'trainer') {
      this.pushLines(["There is no running from a fight you started!"], () => {
        if (this.battle) {
          this.battle.phase = 'choose';
          this.touch();
        }
      });
      return;
    }
    // 0.76.260: a player with nothing left to throw has a way out, and it always works. An empty bag over a foe that will not be
    // caught is otherwise a softlock dressed as bad luck.
    if (this.devicesLeft() === 0 || Math.random() < 0.8) {
      this.pushLines(['Got away safely!'], () => this.finishBattle('run'));
      return;
    }
    const lines = ["Couldn't get away!"];
    const active = this.s.party[b.activeIndex];
    if (b.foe.hp > 0 && active.hp > 0) {
      this.performMove(
        b.foe,
        b.foeName,
        active,
        displayName(active),
        chooseFoeMove(b.foe, active),
        b.stages.foe,
        b.stages.player,
        lines,
        true,
      );
    }
    if (active.hp > 0 && b.foe.hp > 0) this.endOfTurnTicks(active, b.foe, lines);
    this.pushLines(lines, () => this.resolveFaints());
  }

  // ------------------------------------------------------------- evolution
  checkEvolution(): void {
    const next = this.s.party.find((c) => {
      const sp = speciesOf(c);
      return c.hp > 0 && sp.evolvesAt !== undefined && c.level >= sp.evolvesAt;
    });
    if (!next) return;
    const fromSpecies = speciesOf(next);
    const intoId = fromSpecies.evoInto;
    if (!intoId) return;
    this.say([`What? ${displayName(next)} is evolving!`], {
      onDone: () => {
        const beforeMoves = movesOf(next).map((m) => m.id);
        next.speciesId = intoId;
        const { learned, pending, dropped } = refreshMoves(next, beforeMoves, fromSpecies.id);
        this.recordSeen(intoId);
        this.recordCaught(intoId);
        const into = speciesOf(next);
        this.say(
          [
            `${fromSpecies.name} evolved into ${into.name}!`,
            ...learned.map((m) => `It learned ${m}.`),
            ...(pending.length
              ? [`It wants to learn ${pending.join(' and ')}. Its four slots are full.`]
              : []),
            ...(dropped.length
              ? [`It forgot ${dropped.join(' and ')} in the change.`]
              : []),
          ],
          {
            onDone: () => {
              this.saveGame();
              this.checkMoveLearning();
            },
          },
        );
      },
    });
  }

  // ------------------------------------------------------------- utilities
  activeCreature(): Creature | undefined {
    if (!this.battle) return undefined;
    return this.s.party[this.battle.activeIndex];
  }

  partyAlive(): number {
    return this.s.party.filter((c) => c.hp > 0).length;
  }

  partyIsFull(): boolean {
    return this.s.party.length >= 6;
  }

  speciesById(id: number): Species {
    return getSpecies(id);
  }

  /** Guide progress counts the 151 ordinary species, never the legendaries. */
  guideCaughtCount(): number {
    return this.s.caught.filter((id) => !getSpecies(id).legendary).length;
  }

  /** The single caught total used by the HUD, the journal and the field guide. */
  caughtCount(): number {
    return this.guideCaughtCount();
  }

  guideSeenCount(): number {
    return this.s.seen.filter((id) => !getSpecies(id).legendary).length;
  }

  legendaryList(): Species[] {
    return KEEPERS;
  }

  /** 0.76.258: the Tide partners the player has caught. The Foundry pair is Ember/Stone, and only Tide and Gloom land hard
   * on that, so this is the record the story reads for its Tide step. */
  tideCaught(): number {
    return this.s.caught.filter((id) => getSpecies(id).types.includes('Tide')).length;
  }

  /**
   * 0.76.260: the journal's own trainer count, read straight from the campaign's list. The aim `trainers-all` asks for every
   * trainer on the road, so the hand play reads the same number the journal shows, not the count of `beat_` keys (which also
   * holds wardens and keepers).
   */
  trainersBeaten(): number {
    return countTrainersBeaten(this.s.flags);
  }

  /** 0.76.259: the Volt partner, the answer to a Gale warden. A type the chart says lands x2 on Gale. */
  voltCaught(): number {
    return this.s.caught.filter((id) => getSpecies(id).types.includes('Volt')).length;
  }

  keepersCaught(): number {
    return KEEPERS.filter((sp) => this.s.caught.includes(sp.id)).length;
  }

  /** How many sigils are recorded: flags named sigilSomething. */
  sigilCount(): number {
    return Object.keys(this.s.flags).filter((k) => k.startsWith('sigil') && this.s.flags[k])
      .length;
  }

  setTextSpeed(speed: number): void {
    this.s.settings.textSpeed = Math.max(0, Math.min(3, speed));
    this.saveGame();
    this.touch();
  }

  toggleMotion(): void {
    this.s.settings.reducedMotion = !this.s.settings.reducedMotion;
    this.saveGame();
    this.touch();
  }

  /**
   * Counts time in the world and in battle. Deliberately does not touch(), so a
   * once-a-second tick does not re-render the map; the save picks the number up
   * on its next write.
   */
  tickPlaytime(): void {
    if (!this.save || this.screen === 'title') return;
    this.save.playtimeSec += 1;
  }

  /** Dev-only helper so automated playtests can grant creatures. */
  debugGrant(speciesName: string, level = 10): void {
    const sp = speciesByName(speciesName);
    this.s.party.push(makeCreature(sp.id, level));
    this.recordCaught(sp.id);
    if (level >= 100) this.s.flags.level100 = true;
    this.saveGame();
    this.touch();
  }

  wildsignCaught(): boolean {
    return this.s.caught.includes(WILDSIGN.id);
  }

  canFuseNow(): boolean {
    return canFuse([...this.s.party, ...this.s.box]);
  }

  missingForFusion(): string[] {
    return missingKeepers([...this.s.party, ...this.s.box]);
  }

  /** Split the three keepers back out of the Wildsign at the Cairn. */
  fuseLegendaries(): void {
    const all = [...this.s.party, ...this.s.box];
    const result = fuseKeepers(all);
    if (!result) {
      this.showToast('All three keepers have to be with you.');
      return;
    }
    this.s.party = this.s.party.filter((c) => !result.consumed.includes(c.uid));
    this.s.box = this.s.box.filter((c) => !result.consumed.includes(c.uid));
    if (this.s.party.length < 6) this.s.party.push(result.wildsign);
    else this.s.box.push(result.wildsign);
    this.recordCaught(result.wildsign.speciesId);
    this.saveGame();
    this.say([
      'Sunder sets itself down first. Hush follows, and the room goes quiet enough to hurt.',
      'Wander arrives last, because of course it does.',
      'The three of them fit together like they were never apart. The Wildsign opens its eyes.',
    ]);
  }

  /**
   * 0.76.256: how a move lands on a species, read from the one type chart the game already has. The hand play picks its
   * move with this, so a driver never has to guess at a type.
   */
  moveEffectiveness(moveId: string, foeSpeciesId: number): number {
    const move = getMove(moveId);
    const foe = getSpecies(foeSpeciesId);
    return effectiveness(move.type, foe.types);
  }

  /**
   * 0.76.257: the device in the bag that is tuned for the foe in front, read through the engine's own multiplier. A player
   * picks the net for a Gale Undermon; the hand play needs the same answer to pick the same row.
   */
  /**
   * 0.76.259: the chance the game itself computes for a throw, so a run can write the number down before the throw instead
   * of guessing after a miss. Read only: it calls the engine's own `catchChance` and changes nothing.
   */
  catchChanceFor(deviceId: string): number | null {
    const b = this.battle;
    if (!b) return null;
    return catchChance(b.foe, deviceId);
  }

  /** 0.76.260: what is left to throw. Zero means the road out must stay open. */
  devicesLeft(): number {
    let n = 0;
    for (const [id, count] of Object.entries(this.s.bag)) {
      if ((count ?? 0) <= 0) continue;
      if (getItem(id).kind === 'device') n += Number(count);
    }
    return n;
  }

  bestDeviceForFoe(): { id: string; name: string; mult: number } | null {
    const b = this.battle;
    if (!b) return null;
    const types = getSpecies(b.foe.speciesId).types;
    let best: { id: string; name: string; mult: number } | null = null;
    for (const [id, count] of Object.entries(this.s.bag)) {
      if ((count ?? 0) <= 0) continue;
      const item = getItem(id);
      if (item.kind !== 'device') continue;
      // 0.76.257: a device with no price is the one-off Warden Seal, the last resort that never misses. A tuned shop device is
      // what this answers, so the seal is never spent on a keeper that a net can take.
      if (item.price <= 0) continue;
      const mult = deviceMultiplier(id, types);
      if (!best || mult > best.mult) best = { id, name: item.name, mult };
    }
    return best;
  }

  usableMoves(c: Creature): Move[] {
    const moves = movesOf(c);
    return moves.length ? moves : [STRUGGLE];
  }

  movePp(c: Creature, moveId: string): number {
    return c.pp[moveId] ?? 0;
  }

  /** 0.76.259: the stats the fight uses, read-only, so a measurement can print a table instead of guessing. */
  statsOf(c: Creature): { maxHp: number; atk: number; def: number; spd: number } {
    return statsOf(c);
  }

  totalSpecies(): number {
    return DEX_COUNT;
  }

  xpFraction(c: Creature): number {
    return Math.min(1, c.xp / xpNeeded(c.level));
  }
}

export const game = new Game();

export const TYPE_ITEMS = TYPE_DEVICE;
export const STATUS_LIST = Object.keys(STATUS_INFO) as StatusName[];
export const MOVE_NAMES = Object.keys(MOVES);
export const ALL_ITEMS = ITEMS;

/**
 * Dev-only handle on the live store.
 *
 * The screenshot and text-size scripts drive the running game from `page.evaluate`, and a module
 * URL that differs by a hot-reload stamp (Vite adds `?t=` to a file it has re-transformed) hands
 * them a *second* copy of the store: the page is in the world, the copy says "no save loaded", and
 * every call lands on nothing. Publishing the live instance makes the scripts drive the game that
 * is actually on screen instead of a lookalike.
 */
// `import.meta.env` only exists under Vite; the smoke, playthrough and screenshot scripts bundle
// this module for node, where reading `.DEV` off it directly would throw at import time.
const viteEnv = (import.meta as unknown as { env?: { DEV?: boolean } }).env;
if (viteEnv?.DEV && typeof window !== 'undefined') {
  (window as unknown as { __game?: Game }).__game = game;
}
