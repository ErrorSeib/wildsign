import { RUN_STEP_MS, WALK_STEP_MS } from '../src/game/motion';
import { WalkInput } from '../src/game/walkInput';

type Check = (name: string, ok: boolean, detail?: string) => void;

/**
 * Regression checks for the world-screen input stride. The scheduler is pure
 * and takes the clock as an argument, so these run in the normal headless smoke
 * suite instead of needing a browser and a pair of hands.
 */
export function checkInputStride(check: Check): void {
  // A fresh press steps at once; the stride holds the next tile back.
  const walk = new WalkInput();
  walk.press('ArrowUp', 'up', 0);
  check('a fresh press walks at once', walk.due(0) === 'up');
  check('the stride holds the next step back', walk.due(WALK_STEP_MS - 1) === null);
  check('the next step is due on the stride', walk.due(WALK_STEP_MS) === 'up');
  walk.release('ArrowUp');
  check('releasing after a step adds no extra tile', walk.due(WALK_STEP_MS * 2) === null);

  // Hold up, tap right: one tile right, then back to up.
  const fallback = new WalkInput();
  fallback.press('ArrowUp', 'up', 0);
  check('the held direction walks', fallback.due(0) === 'up');
  fallback.press('ArrowRight', 'right', 40);
  fallback.release('ArrowRight');
  check('a tap between steps is queued, not dropped', fallback.due(WALK_STEP_MS - 1) === null);
  check('the queued tap takes the next boundary', fallback.due(WALK_STEP_MS) === 'right');
  check('a spent tap does not repeat', fallback.due(WALK_STEP_MS * 2) === 'up');
  fallback.release('ArrowUp');

  // OS key-repeat must not turn a held key into a queued tap on release.
  const repeat = new WalkInput();
  repeat.press('ArrowUp', 'up', 0);
  check('the repeat case starts from a step', repeat.due(0) === 'up');
  repeat.press('ArrowUp', 'up', 40, true);
  repeat.press('ArrowUp', 'up', 80, true);
  repeat.release('ArrowUp');
  check('OS repeats do not leave a step queued', repeat.due(WALK_STEP_MS) === null);

  // The on-screen pad is a held control. Two thumbs must not cancel each other:
  // each pointer is its own hold, so lifting one keeps the other's direction.
  const pad = new WalkInput();
  pad.press('pad:up:1', 'up', 0);
  check('a pad press walks at once', pad.due(0) === 'up');
  pad.press('pad:up:2', 'up', 40);
  pad.release('pad:up:1');
  check('lifting one finger of two keeps walking', pad.due(WALK_STEP_MS) === 'up');
  pad.press('pad:right:3', 'right', WALK_STEP_MS + 10);
  pad.release('pad:right:3');
  check('a second thumb is queued, not dropped', pad.due(WALK_STEP_MS * 2) === 'right');
  check('the first thumb resumes after the tap', pad.due(WALK_STEP_MS * 3) === 'up');
  pad.release('pad:up:2');
  check('releasing the last finger stops the pad', pad.due(WALK_STEP_MS * 4) === null);

  // Running shortens the stride of the step already queued.
  const run = new WalkInput();
  run.press('ArrowUp', 'up', 0);
  check('the walk stride starts', run.due(0) === 'up');
  run.setRunning(true, 10);
  check('running shortens the queued step', run.due(10 + RUN_STEP_MS) === 'up');
  check('the run stride is used again', run.due(10 + RUN_STEP_MS * 2) === 'up');
}
