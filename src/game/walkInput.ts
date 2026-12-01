import { stepMs } from './motion';
import type { Dir } from './zones';

type HeldKey = {
  code: string;
  dir: Dir;
  /** True once this key's direction has produced a tile. */
  stepped: boolean;
};

/**
 * The tile-step scheduler behind the world screen. It is deliberately free of
 * React, rAF and the DOM, and takes the clock as an argument, so the awkward
 * cases are tested headlessly (scripts/input-tests.ts) rather than only felt in
 * a build: a tap that lands between steps, two directions held at once, and a
 * release that must not add a tile.
 */
export class WalkInput {
  /** Direction keys currently down, oldest press first. */
  private held: HeldKey[] = [];
  /** A tap that ended before it could take its step; it still walks once. */
  private buffered: Dir | null = null;
  /** performance.now() of the next legal step. 0 means "as soon as possible". */
  private nextStepAt = 0;
  private running = false;

  /** The newest key still down. */
  get activeDir(): Dir | null {
    return this.held.length ? this.held[this.held.length - 1].dir : null;
  }

  get pending(): boolean {
    return this.held.length > 0 || this.buffered !== null;
  }

  setRunning(running: boolean, now: number): void {
    this.running = running;
    if (!running) return;
    // The shorter stride should apply to the step already queued.
    const soon = now + stepMs(true);
    if (this.nextStepAt === 0 || this.nextStepAt > soon) this.nextStepAt = soon;
  }

  press(code: string, dir: Dir, now: number, repeat = false): void {
    const existing = this.held.findIndex((h) => h.code === code);
    // The OS repeat rate is not the cadence: only re-track a key whose keydown
    // a window blur ate, and never refresh its press time.
    if (repeat) {
      if (existing < 0) this.held.push({ code, dir, stepped: false });
      return;
    }
    const wasIdle = this.held.length === 0;
    if (existing >= 0) this.held.splice(existing, 1);
    this.held.push({ code, dir, stepped: false });
    // A fresh press never sits out the tail of the previous step.
    if (wasIdle) this.nextStepAt = now;
  }

  release(code: string): void {
    const at = this.held.findIndex((h) => h.code === code);
    if (at < 0) return;
    const wasActive = at === this.held.length - 1;
    const [gone] = this.held.splice(at, 1);
    // A press that never got its own step is a tap. It takes exactly one tile
    // at the next boundary even if another direction is still held, and the
    // step after that falls back to the held key. A key that already moved does
    // not earn a second tile on the way up.
    if (wasActive && !gone.stepped) this.buffered = gone.dir;
    if (!this.held.length && !this.buffered) this.nextStepAt = 0;
  }

  clear(): void {
    this.held.length = 0;
    this.buffered = null;
    this.nextStepAt = 0;
  }

  /**
   * The direction to walk at `now`, or null when the stride is not due yet.
   * A returned direction consumes a queued tap and starts the next stride.
   */
  due(now: number): Dir | null {
    if (!this.pending) {
      this.nextStepAt = 0;
      return null;
    }
    if (this.nextStepAt === 0) this.nextStepAt = now;
    if (now + 0.5 < this.nextStepAt) return null;

    let dir: Dir | null = null;
    if (this.buffered) {
      dir = this.buffered;
      this.buffered = null;
    } else {
      const active = this.held[this.held.length - 1];
      if (active) {
        active.stepped = true;
        dir = active.dir;
      }
    }
    if (!dir) {
      this.nextStepAt = 0;
      return null;
    }

    // Accumulate instead of assigning now + gap: the stride is not a whole
    // number of frames, so resetting the clock every step drifts against the
    // CSS transition and reads as a tiny hitch on every tile.
    this.nextStepAt += stepMs(this.running);
    // A background tab or a long frame must not burst several steps at once.
    if (this.nextStepAt < now) this.nextStepAt = now + stepMs(this.running);
    return dir;
  }
}
