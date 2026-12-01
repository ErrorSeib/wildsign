import { WalkInput } from '../game/walkInput';
import type { Dir } from '../game/zones';

/**
 * One stride clock for every way a player can walk.
 *
 * The on-screen pad and the keyboard must not each own a scheduler: two clocks
 * would fight over the same tile step, and a hybrid device (a laptop with a
 * touchscreen) could step twice for one press. `useWalkKeyboard` pumps this
 * instance; the pad only feeds it presses and releases.
 */
let shared: WalkInput | null = null;

export function walkInput(): WalkInput {
  shared ??= new WalkInput();
  return shared;
}

/**
 * One synthetic code per pointer, not per direction: two fingers on the same
 * button are two holds, so lifting one must not cancel the other. The suffix
 * keeps them apart in the scheduler's held list.
 */
const codeFor = (dir: Dir, pointerId: number): string => `pad:${dir}:${pointerId}`;

export function padPress(dir: Dir, pointerId: number, now = performance.now()): void {
  walkInput().press(codeFor(dir, pointerId), dir, now);
}

export function padRelease(dir: Dir, pointerId: number): void {
  walkInput().release(codeFor(dir, pointerId));
}

export function padClear(): void {
  walkInput().clear();
}
