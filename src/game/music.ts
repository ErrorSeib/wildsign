/**
 * A procedural soundtrack. Every place gets a short looping arpeggio built from
 * oscillators, so there is nothing to download and nothing to license. It stays
 * quiet enough to sit under the sound effects rather than over them.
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
}

export type MusicTheme = 'town' | 'route' | 'moor' | 'gate' | 'interior' | 'battle' | 'mercy';

const THEMES: Record<MusicTheme, Theme> = {
  town: { root: 220, steps: [0, 4, 7, 4, 9, 7, 4, 2], beat: 400, bass: [0, 5], vol: 0.014 },
  route: { root: 196, steps: [0, 7, 5, 7, 3, 7, 5, 2], beat: 350, bass: [0, 3], vol: 0.013 },
  moor: { root: 174, steps: [0, 3, 5, 3, 7, 5, 3, 1], beat: 470, bass: [0, 4], vol: 0.012 },
  gate: { root: 147, steps: [0, 5, 7, 10, 7, 5, 3, 0], beat: 520, bass: [0, 2], vol: 0.012 },
  interior: { root: 262, steps: [0, 4, 7, 11, 7, 4], beat: 520, bass: [0, 3], vol: 0.011 },
  battle: { root: 247, steps: [0, 3, 7, 10, 12, 10, 7, 3], beat: 165, bass: [0, 5], vol: 0.018 },
  // Mercy is not a victory theme; it is the fight breathing out. Slower, lower
  // and quieter than battle, with a repeated open fifth instead of a run.
  mercy: { root: 196, steps: [0, 5, 4, 7, 4, 5, 0, 2], beat: 640, bass: [0, 3], vol: 0.009 },
};

let timer: number | null = null;
let theme: MusicTheme | null = null;
let step = 0;
let bar = 0;

function voice(c: AudioContext, hz: number, at: number, dur: number, vol: number, type: OscillatorType): void {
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

function play(t: Theme): void {
  const c = audioContext();
  if (!c) return;
  const at = c.currentTime + 0.03;
  const beat = t.beat / 1000;
  const semi = t.steps[step % t.steps.length];
  voice(c, t.root * 2 ** (semi / 12), at, beat * 1.5, t.vol, 'triangle');
  if (step % t.steps.length === 0) {
    const b = t.bass[bar % t.bass.length];
    voice(c, (t.root * 2 ** (b / 12)) / 2, at, beat * t.steps.length * 1.1, t.vol * 1.7, 'sine');
    bar++;
  }
  step++;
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
    const t = THEMES[next];
    play(t);
    timer = window.setInterval(() => play(t), t.beat);
  },

  stop(): void {
    clear();
    theme = null;
  },
};
