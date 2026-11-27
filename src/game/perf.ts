/**
 * The tiny green number, and the union negotiation behind it.
 *
 * The game has no simulation loop of its own; the browser paints when React or
 * CSS changes something. That means "frame rate" here is really "how often the
 * compositor can keep up with the scenery". A shared sampler watches that rate
 * and, if the expensive decorations start wheezing, asks them to sit down.
 *
 * One requestAnimationFrame loop serves both the counter and Auto performance,
 * so watching the frame rate never costs a second loop. Samples are ignored
 * while the tab is hidden; a background tab is not a slow game.
 */

import { prefs } from './prefs';

export interface PerfSnapshot {
  /** Rounded frames per second, or 0 until the first sample lands. */
  fps: number;
  /** Decorative effects are currently parked to protect the frame budget. */
  lite: boolean;
  /** Auto performance is allowed to park them. */
  auto: boolean;
}

type Listener = () => void;

const listeners = new Set<Listener>();
let snapshot: PerfSnapshot = { fps: 0, lite: false, auto: true };
let started = false;
let raf = 0;
let frames = 0;
let windowStart = 0;
let lowSamples = 0;
let graceUntil = 0;

const SAMPLE_MS = 500;
/** Four half-second samples under 48 FPS: the fireflies have had their chance. */
const LOW_SAMPLES = 4;
const LOW_FPS = 48;

function emit(next: Partial<PerfSnapshot>): void {
  const merged = { ...snapshot, ...next };
  if (
    merged.fps === snapshot.fps &&
    merged.lite === snapshot.lite &&
    merged.auto === snapshot.auto
  ) {
    return;
  }
  snapshot = merged;
  for (const listener of listeners) listener();
}

function setLite(lite: boolean): void {
  if (snapshot.lite === lite) return;
  emit({ lite });
  // A class on <html> survives React re-renders of the whole stage. This is a
  // quality decision, not game state, so it does not belong in the store.
  document.documentElement.classList.toggle('fx-lite', lite);
}

function tick(now: number): void {
  frames += 1;
  const elapsed = now - windowStart;
  if (elapsed >= SAMPLE_MS) {
    const fps = Math.round((frames * 1000) / elapsed);
    frames = 0;
    windowStart = now;
    emit({ fps });

    // Give the first couple of seconds to entry animations and font loading.
    // After that, a sustained miss parks decoration. Once parked it stays
    // parked for this session: flapping back and forth would be its own
    // performance problem, and the player can retry from Settings.
    if (snapshot.auto && now >= graceUntil && !snapshot.lite) {
      lowSamples = fps < LOW_FPS ? lowSamples + 1 : 0;
      if (lowSamples >= LOW_SAMPLES) {
        lowSamples = 0;
        setLite(true);
      }
    }
  }
  raf = window.requestAnimationFrame(tick);
}

function loop(): void {
  if (raf || document.hidden) return;
  frames = 0;
  windowStart = performance.now();
  raf = window.requestAnimationFrame(tick);
}

function stopLoop(): void {
  if (!raf) return;
  window.cancelAnimationFrame(raf);
  raf = 0;
}

function onVisibility(): void {
  if (document.hidden) {
    stopLoop();
    lowSamples = 0;
    return;
  }
  graceUntil = performance.now() + 1500;
  loop();
}

export const perf = {
  subscribe(fn: Listener): () => void {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },

  get(): PerfSnapshot {
    return snapshot;
  },

  start(): void {
    if (started || typeof document === 'undefined') return;
    started = true;
    emit({ auto: prefs.get().autoFx });
    graceUntil = performance.now() + 2000;
    document.addEventListener('visibilitychange', onVisibility);
    loop();
  },

  stop(): void {
    if (!started) return;
    started = false;
    stopLoop();
    lowSamples = 0;
    document.removeEventListener('visibilitychange', onVisibility);
    document.documentElement.classList.remove('fx-lite');
    emit({ lite: false, fps: 0 });
  },

  setAuto(on: boolean): void {
    emit({ auto: on });
    if (!on) {
      setLite(false);
      return;
    }
    graceUntil = performance.now() + 1500;
    lowSamples = 0;
  },
};
