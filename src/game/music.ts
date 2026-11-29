/**
 * A procedural soundtrack. Every place gets a short looping figure built from
 * oscillators, so there is nothing to download and nothing to license. It stays
 * quiet enough to sit under the sound effects rather than over them.
 *
 * Each settlement has its own motif instead of sharing one town loop: the
 * hollow is a warm major walk, the moor is minor and slow, the keep is a low
 * organ-like figure. Battles pick a theme from the trainer's class, so a Warden
 * fight does not sound like a route scuffle.
 */
import { prefs } from './prefs';
import { audioContext } from './sfx';

interface Theme {
  /** Root frequency in Hz. */
  root: number;
  /** Semitone offsets walked in order. */
  steps: number[];
  /** Milliseconds per step. */
  beat: number;
  /** Semitones for the bass note, one per full bar. */
  bass: number[];
  /** Peak gain of the lead voice. */
  vol: number;
  /** Lead timbre. Triangle is the default because it stays soft at low gain. */
  wave?: OscillatorType;
  /** Every fourth step gets a quiet harmony this many semitones below. */
  harmony?: number;
  /** Hold a low root under each bar, for the places that should feel older. */
  pad?: boolean;
}

export type MusicTheme =
  // settlements
  | 'town_alder'
  | 'town_slagmoor'
  | 'town_bellwether'
  | 'town_saltmarch'
  | 'town_coppervale'
  | 'town_highfen'
  | 'town_thornhollow'
  | 'town_vesper'
  // open ground
  | 'route'
  | 'moor'
  | 'cairn'
  | 'gate'
  | 'foundry'
  | 'interior'
  // the thirteen hub interiors
  | 'room_lamp'
  | 'room_wool'
  | 'room_net'
  | 'room_brine'
  | 'room_assay'
  | 'room_dye'
  | 'room_mold'
  | 'room_apothecary'
  | 'room_reed'
  | 'room_cider'
  | 'room_graft'
  | 'room_press'
  | 'room_ossuary'
  // fights
  | 'battle'
  | 'battle_trainer'
  | 'battle_boss'
  | 'mercy'
  | 'credits';

export const MUSIC_THEMES: Record<MusicTheme, Theme> = {
  town_alder: { root: 262, steps: [0, 4, 7, 9, 7, 4, 2, 0], beat: 420, bass: [0, 5], vol: 0.014 },
  town_slagmoor: {
    root: 196,
    steps: [0, 3, 7, 3, 10, 7, 3, 0],
    beat: 500,
    bass: [0, -4],
    vol: 0.012,
    wave: 'sine',
  },
  town_bellwether: {
    root: 294,
    steps: [0, 2, 4, 7, 9, 7, 4, 2],
    beat: 380,
    bass: [0, 7],
    vol: 0.013,
    harmony: 5,
  },
  town_saltmarch: {
    root: 233,
    steps: [0, 5, 7, 12, 7, 5, 3, 5],
    beat: 460,
    bass: [0, 5],
    vol: 0.012,
    wave: 'sine',
  },
  town_coppervale: { root: 220, steps: [0, 4, 5, 7, 9, 5, 4, 2], beat: 400, bass: [0, 3], vol: 0.013 },
  town_highfen: {
    root: 330,
    steps: [0, 7, 9, 12, 9, 7, 4, 2],
    beat: 440,
    bass: [0, 7],
    vol: 0.011,
    wave: 'sine',
    harmony: 4,
  },
  town_thornhollow: {
    root: 247,
    steps: [0, 4, 7, 11, 7, 4, 0, -3],
    beat: 420,
    bass: [0, 0],
    vol: 0.013,
    harmony: 7,
  },
  town_vesper: {
    root: 165,
    steps: [0, 3, 5, 7, 10, 7, 5, 3],
    beat: 560,
    bass: [0, -5],
    vol: 0.012,
    pad: true,
  },
  route: { root: 196, steps: [0, 7, 5, 7, 3, 7, 5, 2], beat: 350, bass: [0, 3], vol: 0.013 },
  moor: { root: 174, steps: [0, 3, 5, 3, 7, 5, 3, 1], beat: 470, bass: [0, 4], vol: 0.012 },
  cairn: {
    root: 392,
    steps: [0, 7, 12, 7, 0, 5, 7, 12],
    beat: 620,
    bass: [0, -5],
    vol: 0.009,
    wave: 'sine',
    pad: true,
  },
  gate: { root: 147, steps: [0, 5, 7, 10, 7, 5, 3, 0], beat: 520, bass: [0, 2], vol: 0.012 },
  foundry: {
    root: 131,
    steps: [0, 1, 5, 6, 5, 1, 0, -5],
    beat: 300,
    bass: [0, 0],
    vol: 0.01,
    wave: 'sawtooth',
  },
  interior: { root: 262, steps: [0, 4, 7, 11, 7, 4], beat: 520, bass: [0, 3], vol: 0.011 },
  // Each room gets its own short figure. These are deliberately close to the
  // town palette in key but distinct in movement and tempo, so walking between
  // rooms feels like changing place rather than restarting one loop.
  room_lamp: { root: 294, steps: [0, 7, 4, 11, 7, 4], beat: 610, bass: [0, 7], vol: 0.008, wave: 'sine', harmony: 5 },
  room_wool: { root: 262, steps: [0, 2, 7, 9, 5, 2], beat: 680, bass: [0, 5], vol: 0.008, wave: 'triangle' },
  room_net: { root: 233, steps: [0, 5, 7, 12, 7, 2], beat: 720, bass: [0, 7], vol: 0.0075, wave: 'sine' },
  room_brine: { root: 220, steps: [0, 3, 7, 5, 10, 7], beat: 760, bass: [0, 3], vol: 0.008, wave: 'sine', pad: true },
  room_assay: { root: 330, steps: [0, 4, 7, 11, 9, 4], beat: 560, bass: [0, 4], vol: 0.0075, harmony: 4 },
  room_dye: { root: 294, steps: [0, 5, 9, 5, 4, 7], beat: 640, bass: [0, 5], vol: 0.008, wave: 'triangle' },
  room_mold: { root: 196, steps: [0, 3, 7, 10, 7, 3], beat: 700, bass: [0, -5], vol: 0.008, wave: 'sine', pad: true },
  room_apothecary: { root: 349, steps: [0, 2, 5, 9, 5, 2], beat: 650, bass: [0, 5], vol: 0.007, wave: 'sine' },
  room_reed: { root: 247, steps: [0, 7, 5, 2, 7, 9], beat: 740, bass: [0, 2], vol: 0.0075, wave: 'triangle' },
  room_cider: { root: 220, steps: [0, 4, 7, 11, 7, 0], beat: 600, bass: [0, 4], vol: 0.008, harmony: 7 },
  room_graft: { root: 277, steps: [0, 3, 7, 5, 10, 7], beat: 690, bass: [0, 3], vol: 0.0075, wave: 'sine' },
  room_press: { root: 147, steps: [0, 5, 3, 7, 10, 5], beat: 580, bass: [0, -5], vol: 0.008, wave: 'triangle', pad: true },
  room_ossuary: { root: 165, steps: [0, 7, 3, 10, 7, 3], beat: 800, bass: [0, 7], vol: 0.0065, wave: 'sine', pad: true },
  battle: { root: 247, steps: [0, 3, 7, 10, 12, 10, 7, 3], beat: 165, bass: [0, 5], vol: 0.018 },
  battle_trainer: {
    root: 262,
    steps: [0, 3, 5, 10, 12, 10, 5, 3],
    beat: 150,
    bass: [0, 3],
    vol: 0.017,
    harmony: 5,
  },
  battle_boss: {
    root: 110,
    steps: [0, 3, 0, 6, 3, 0, 10, 6],
    beat: 140,
    bass: [0, -5],
    vol: 0.02,
    harmony: 7,
    pad: true,
  },
  // Mercy is not a victory theme; it is the fight breathing out. Slower, lower
  // and quieter than battle, with a repeated open fifth instead of a run.
  mercy: { root: 196, steps: [0, 5, 4, 7, 4, 5, 0, 2], beat: 640, bass: [0, 3], vol: 0.009 },
  // The credits are a slow, major walk that resolves rather than loops onward.
  credits: {
    root: 196,
    steps: [0, 7, 4, 0, 9, 7, 12, 7],
    beat: 700,
    bass: [0, 5],
    vol: 0.011,
    harmony: 5,
    pad: true,
  },
};

let timer: number | null = null;
let theme: MusicTheme | null = null;
let step = 0;
let bar = 0;

function voice(
  c: AudioContext,
  hz: number,
  at: number,
  dur: number,
  vol: number,
  type: OscillatorType,
): void {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(vol, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(at);
  osc.stop(at + dur + 0.03);
}

const semi = (root: number, n: number): number => root * 2 ** (n / 12);

function play(t: Theme): void {
  const c = audioContext();
  if (!c) return;
  // The slider is read per note, so dragging it changes the next beat rather
  // than waiting for the zone or the next loop.
  const level = t.vol * prefs.get().musicVol;
  if (level <= 0.0005) return;
  const at = c.currentTime + 0.03;
  const beat = t.beat / 1000;
  const lead = t.steps[step % t.steps.length];
  voice(c, semi(t.root, lead), at, beat * 1.5, level, t.wave ?? 'triangle');
  // A quiet harmony on every fourth step keeps a loop from feeling like one
  // oscillator on repeat without adding a second melody to learn.
  if (t.harmony && step % 4 === 2) {
    voice(c, semi(t.root, lead - t.harmony), at + beat * 0.5, beat * 1.1, level * 0.4, 'sine');
  }
  if (step % t.steps.length === 0) {
    const b = t.bass[bar % t.bass.length];
    const barLen = beat * t.steps.length;
    voice(c, semi(t.root, b) / 2, at, barLen * 1.1, level * 1.7, 'sine');
    if (t.pad) voice(c, semi(t.root, b) / 4, at, barLen * 1.05, level * 0.9, 'triangle');
    bar++;
  }
  step++;
}

/** The motif for a place. Settlements have their own; everything else falls back. */
export function themeForZone(zone: { id: string; kind: string }): MusicTheme {
  switch (zone.id) {
    case 'alder_hollow':
      return 'town_alder';
    case 'slagmoor':
      return 'town_slagmoor';
    case 'bellwether':
      return 'town_bellwether';
    case 'saltmarch':
      return 'town_saltmarch';
    case 'coppervale':
      return 'town_coppervale';
    case 'highfen':
      return 'town_highfen';
    case 'thornhollow':
      return 'town_thornhollow';
    case 'vesper_keep':
      return 'town_vesper';
    case 'cairn_hollow':
      return 'cairn';
    case 'foundry_yard':
      return 'foundry';
    case 'ashgate':
      return 'gate';
    case 'slagmoor_road':
      return 'moor';
    case 'bell_lamp_room':
      return 'room_lamp';
    case 'bell_wool_loft':
      return 'room_wool';
    case 'salt_net_loft':
      return 'room_net';
    case 'salt_brine_house':
      return 'room_brine';
    case 'copper_assay_office':
      return 'room_assay';
    case 'copper_dye_works':
      return 'room_dye';
    case 'copper_mold_loft':
      return 'room_mold';
    case 'fen_apothecary':
      return 'room_apothecary';
    case 'fen_reed_loft':
      return 'room_reed';
    case 'thorn_cider_cellar':
      return 'room_cider';
    case 'thorn_grafting_shed':
      return 'room_graft';
    case 'thorn_press_room':
      return 'room_press';
    case 'bell_vault_ossuary':
      return 'room_ossuary';
    default:
      break;
  }
  if (zone.kind === 'interior') return 'interior';
  if (zone.kind === 'town') return 'town_alder';
  return 'route';
}

/** A fight's theme follows the trainer, not just the fact that a fight started. */
export function themeForBattle(fight: {
  kind: 'wild' | 'trainer';
  calm?: number;
  trainerClass?: 'warden' | 'pilgrim' | 'ace';
  /** Keeper encounters are story fights, not route wildlife. */
  keeper?: boolean;
}): MusicTheme {
  if (fight.kind === 'wild') {
    if (fight.keeper) return 'battle_boss';
    return (fight.calm ?? 0) > 0 ? 'mercy' : 'battle';
  }
  return fight.trainerClass === 'warden' ? 'battle_boss' : 'battle_trainer';
}

function clear(): void {
  if (timer !== null) {
    window.clearInterval(timer);
    timer = null;
  }
}

export const music = {
  get theme(): MusicTheme | null {
    return theme;
  },

  /**
   * Switch tracks. Passing null (title screen) stops the music, and so does the
   * music preference: `theme` is still remembered, so unmuting starts the same
   * track again rather than waiting for the next zone.
   */
  update(next: MusicTheme | null): void {
    if (!next || !prefs.get().music) {
      clear();
      theme = next;
      return;
    }
    if (next === theme && timer !== null) return;
    clear();
    theme = next;
    step = 0;
    bar = 0;
    const t = MUSIC_THEMES[next];
    play(t);
    timer = window.setInterval(() => play(t), t.beat);
  },

  stop(): void {
    clear();
    theme = null;
  },
};
