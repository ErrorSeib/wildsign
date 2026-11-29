/**
 * Generate the thirteen room-signature beds.
 *
 * These are intentionally tiny, authored recipes rather than one loop with a
 * pitch shift: a lamp room hums and chimes, the net loft breathes through a
 * rough filter, the cellar has a low wooden pulse, and the ossuary has a slow
 * bell partial. The content audit hashes all thirteen files and rejects two
 * rooms sharing a bed.
 *
 * Output is deterministic: same Node, same bytes, so the published proof file
 * can be regenerated in CI. Mono 16-bit PCM, 16 kHz, 2.4 s.
 *
 *   node scripts/room-audio.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'public', 'audio', 'rooms');
const RATE = 16000;
const SECONDS = 2.4;
const N = Math.floor(RATE * SECONDS);

const RECIPES = {
  lamp:       { base: 329.63, partials: [1, 2.01, 3.02], amps: [0.5, 0.22, 0.1], noise: 0.012, lfo: 0.55, thump: 0.12 },
  wool:       { base: 196.0, partials: [1, 1.5, 2.02], amps: [0.42, 0.24, 0.12], noise: 0.03, lfo: 1.15, thump: 0.28 },
  net:        { base: 146.83, partials: [1, 2.0, 2.51], amps: [0.36, 0.2, 0.13], noise: 0.09, lfo: 0.34, thump: 0.06 },
  brine:      { base: 110.0, partials: [1, 1.49, 2.97], amps: [0.45, 0.18, 0.1], noise: 0.06, lfo: 0.24, thump: 0.03 },
  assay:      { base: 392.0, partials: [1, 2.02, 4.01], amps: [0.32, 0.2, 0.09], noise: 0.018, lfo: 0.9, thump: 0.16 },
  dye:        { base: 174.61, partials: [1, 1.5, 2.0], amps: [0.38, 0.18, 0.12], noise: 0.04, lfo: 0.47, thump: 0.05 },
  mold:       { base: 82.41, partials: [1, 2.0, 3.01], amps: [0.5, 0.2, 0.11], noise: 0.055, lfo: 0.19, thump: 0.04 },
  apothecary: { base: 440.0, partials: [1, 1.51, 2.98], amps: [0.3, 0.22, 0.08], noise: 0.024, lfo: 0.63, thump: 0.03 },
  reed:       { base: 220.0, partials: [1, 2.0, 3.0], amps: [0.4, 0.16, 0.08], noise: 0.07, lfo: 0.29, thump: 0.02 },
  cider:      { base: 98.0, partials: [1, 1.5, 2.01], amps: [0.46, 0.2, 0.1], noise: 0.05, lfo: 0.36, thump: 0.09 },
  graft:      { base: 246.94, partials: [1, 1.5, 2.5], amps: [0.35, 0.2, 0.12], noise: 0.03, lfo: 0.71, thump: 0.04 },
  press:      { base: 73.42, partials: [1, 2.0, 3.0], amps: [0.5, 0.22, 0.1], noise: 0.045, lfo: 0.17, thump: 0.12 },
  ossuary:    { base: 130.81, partials: [1, 2.0, 3.0], amps: [0.36, 0.26, 0.12], noise: 0.02, lfo: 0.12, thump: 0.02 },
};

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

function writeWav(file, samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => {
    const x = Math.max(-1, Math.min(1, v));
    data.writeInt16LE(Math.round(x * 32767), i * 2);
  });
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  writeFileSync(file, Buffer.concat([header, data]));
}

mkdirSync(DIR, { recursive: true });

Object.entries(RECIPES).forEach(([name, r], index) => {
  const rand = rng(0x9e3779b9 + index * 7717);
  const samples = new Float32Array(N);
  const events = [];
  for (let t = 0.12; t < SECONDS - 0.2; t += 0.38 + (index % 4) * 0.11) events.push(t);
  for (let i = 0; i < N; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.09) * Math.min(1, (SECONDS - t) / 0.16);
    let s = 0;
    for (let p = 0; p < r.partials.length; p++) {
      const drift = 1 + 0.003 * Math.sin(2 * Math.PI * r.lfo * t + p);
      s += Math.sin(2 * Math.PI * r.base * r.partials[p] * drift * t) * r.amps[p] * 0.16;
    }
    s += Math.sin(2 * Math.PI * (r.base / 2) * t) * 0.055;
    for (const e of events) {
      const dt = t - e;
      if (dt >= 0 && dt < 0.22) {
        const hit = Math.exp(-dt * (10 + index * 0.6));
        s += Math.sin(2 * Math.PI * r.base * (2.4 + (index % 3) * 0.5) * dt) * hit * r.thump * 0.3;
      }
    }
    s += rand() * r.noise * 0.35;
    samples[i] = s * env * 0.82;
  }
  writeWav(join(DIR, `${name}.wav`), samples);
});

console.log(`room audio: wrote ${Object.keys(RECIPES).length} beds to ${DIR}`);
