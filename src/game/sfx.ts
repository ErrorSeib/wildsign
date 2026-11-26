/**
 * A tiny synth kit. Every sound in the game is generated here with WebAudio,
 * so there are no audio files to load or ship.
 */

interface Tone {
  hz: number;
  to?: number;
  ms?: number;
  type?: OscillatorType;
  vol?: number;
  at?: number;
}

let ctx: AudioContext | null = null;
let muted = false;

try {
  muted = localStorage.getItem('wildsign-muted') === '1';
} catch {
  muted = false;
}

function audio(): AudioContext | null {
  if (muted) return null;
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
  get muted(): boolean {
    return muted;
  },

  toggle(): boolean {
    muted = !muted;
    try {
      localStorage.setItem('wildsign-muted', muted ? '1' : '0');
    } catch {
      /* storage is optional */
    }
    return muted;
  },

  cursor(): void {
    tone({ hz: 660, ms: 40, vol: 0.025 });
  },

  confirm(): void {
    tone({ hz: 700, ms: 50, vol: 0.035 });
    tone({ hz: 1040, ms: 70, vol: 0.035, at: 55 });
  },

  cancel(): void {
    tone({ hz: 430, to: 280, ms: 90, vol: 0.035 });
  },

  hit(): void {
    noise(80, 0.05);
    tone({ hz: 190, to: 95, ms: 100, type: 'sawtooth', vol: 0.045 });
  },

  heavy(): void {
    noise(150, 0.08);
    tone({ hz: 150, to: 60, ms: 200, type: 'sawtooth', vol: 0.06 });
  },

  faint(): void {
    tone({ hz: 540, to: 110, ms: 420, type: 'triangle', vol: 0.055 });
  },

  heal(): void {
    tone({ hz: 660, ms: 70, vol: 0.035 });
    tone({ hz: 880, ms: 90, vol: 0.035, at: 70 });
    tone({ hz: 1180, ms: 130, vol: 0.035, at: 155 });
  },

  coin(): void {
    tone({ hz: 1180, ms: 50, vol: 0.035 });
    tone({ hz: 1560, ms: 90, vol: 0.035, at: 50 });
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

  encounter(): void {
    tone({ hz: 210, ms: 55, vol: 0.045 });
    tone({ hz: 270, ms: 55, vol: 0.045, at: 50 });
    tone({ hz: 340, ms: 70, vol: 0.045, at: 100 });
    tone({ hz: 90, to: 55, ms: 320, type: 'sawtooth', vol: 0.04, at: 140 });
  },
};
