/**
 * Room signature beds.
 *
 * The procedural soundtrack carries the place's melody; this layer carries the
 * trade. A loom, a kettle, a bell and a cellar should not all breathe the same
 * loop, so each hub interior owns a tiny WAV recorded from its own recipe. The
 * files live in `public/audio/rooms` and the content audit hashes all thirteen.
 */
const TRACKS = new Set([
  'lamp',
  'wool',
  'net',
  'brine',
  'assay',
  'dye',
  'mold',
  'apothecary',
  'reed',
  'cider',
  'graft',
  'press',
  'ossuary',
]);

let element: HTMLAudioElement | null = null;
let current: string | null = null;

function urlFor(track: string): string {
  // Vite is built with base './' so this resolves both under a web root and
  // under the desktop shell's app:// origin.
  return new URL(`audio/rooms/${track}.wav`, document.baseURI).href;
}

export const ambience = {
  get track(): string | null {
    return current;
  },

  update(track: string | null, enabled: boolean, volume: number): void {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return;
    if (!enabled || !track || !TRACKS.has(track)) {
      this.stop();
      return;
    }
    const level = Math.max(0, Math.min(1, volume)) * 0.16;
    if (current === track && element) {
      element.volume = level;
      if (element.paused) void element.play().catch(() => {});
      return;
    }
    this.stop();
    const audio = new Audio(urlFor(track));
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = level;
    element = audio;
    current = track;
    // A blocked play() is not an error: the next input gesture will resume it.
    void audio.play().catch(() => {});
  },

  stop(): void {
    if (element) {
      element.pause();
      element.removeAttribute('src');
      element.load();
      element = null;
    }
    current = null;
  },
};
