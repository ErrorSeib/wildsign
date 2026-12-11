/**
 * A tiny synth kit. Every sound in the game is generated here with WebAudio,
 * so there are no audio files to load or ship.
 */

import { prefs } from './prefs';

interface Tone {
  hz: number;
  to?: number;
  ms?: number;
  type?: OscillatorType;
  vol?: number;
  at?: number;
}

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  // The headless playthrough scripts import the store, and the store now calls
  // the interaction blip. Keep the synth silent rather than throwing there.
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Shared context, so the soundtrack and the effects share one output. */
export function audioContext(): AudioContext | null {
  return audio();
}

function tone({ hz, to, ms = 90, type = 'square', vol = 0.05, at = 0 }: Tone): void {
  const p = prefs.get();
  // Effects can be turned down without muting them entirely.
  vol *= p.effectsVol;
  if (!p.effects || vol <= 0.0005) return;
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + at / 1000;
  const dur = ms / 1000;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(ms = 120, vol = 0.07, at = 0): void {
  const p = prefs.get();
  vol *= p.effectsVol;
  if (!p.effects || vol <= 0.0005) return;
  const c = audio();
  if (!c) return;
  const dur = ms / 1000;
  const t0 = c.currentTime + at / 1000;
  const frames = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = c.createBufferSource();
  src.buffer = buf;
  const gain = c.createGain();
  gain.gain.value = vol;
  src.connect(gain);
  gain.connect(c.destination);
  src.start(t0);
}

export const sfx = {
  cursor(): void {
    tone({ hz: 660, ms: 40, vol: 0.025 });
  },

  /** A soft two-note answer when someone turns to speak to you. */
  talk(): void {
    tone({ hz: 392, to: 440, ms: 58, type: 'triangle', vol: 0.026 });
    tone({ hz: 587, ms: 46, type: 'triangle', vol: 0.015, at: 42 });
  },

  hit(): void {
    noise(80, 0.05);
    tone({ hz: 190, to: 95, ms: 100, type: 'sawtooth', vol: 0.045 });
  },

  /**
   * The swing itself, on the frame the creature leans in. It is deliberately
   * quiet and short: the hit is the loud one, and a wind-up that competes with
   * it makes the impact smaller.
   */
  swing(): void {
    noise(45, 0.028);
    tone({ hz: 520, to: 240, ms: 90, type: 'triangle', vol: 0.02 });
  },

  /** A miss: short, dull, and obviously not the hit sound. */
  miss(): void {
    tone({ hz: 300, to: 150, ms: 130, type: 'sine', vol: 0.03 });
  },

  faint(): void {
    tone({ hz: 540, to: 110, ms: 420, type: 'triangle', vol: 0.055 });
  },

  heal(): void {
    tone({ hz: 660, ms: 70, vol: 0.035 });
    tone({ hz: 880, ms: 90, vol: 0.035, at: 70 });
    tone({ hz: 1180, ms: 130, vol: 0.035, at: 155 });
  },

  levelUp(): void {
    [523, 659, 784, 1046].forEach((hz, i) =>
      tone({ hz, ms: 130, type: 'triangle', vol: 0.05, at: i * 90 }),
    );
  },

  caught(): void {
    [784, 988, 1174, 1568].forEach((hz, i) =>
      tone({ hz, ms: 150, type: 'square', vol: 0.045, at: i * 105 }),
    );
  },

  /** A small, soft answer to Soothe: the fight's volume coming down. */
  soothe(): void {
    tone({ hz: 392, ms: 140, type: 'sine', vol: 0.026 });
    tone({ hz: 523, ms: 220, type: 'sine', vol: 0.022, at: 125 });
  },

  /** A peaceful ending: rising, but rounded rather than triumphant. */
  spare(): void {
    [523, 659, 784, 1046].forEach((hz, i) =>
      tone({ hz, ms: 260, type: 'triangle', vol: 0.03, at: i * 145 }),
    );
  },

  spareFail(): void {
    tone({ hz: 330, to: 247, ms: 170, type: 'sine', vol: 0.024 });
    tone({ hz: 196, ms: 210, type: 'sine', vol: 0.018, at: 130 });
  },
};
