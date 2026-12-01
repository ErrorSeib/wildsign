import { useEffect, useRef, useState } from 'react';
import type { KeyAction, KeyBindings } from '../game/keys';
import { actionForCode, isKeyCapturing } from '../game/keys';
import { sfx } from '../game/sfx';
import { game } from '../game/store';
import type { Dir } from '../game/zones';
import { walkInput } from './touchPad';

const ACTION_DIRS: Partial<Record<KeyAction, Dir>> = {
  up: 'up',
  down: 'down',
  left: 'left',
  right: 'right',
};

/**
 * World-screen keyboard input: routes keys to the game and pumps the stride
 * clock. The clock itself is `WalkInput`, which has no React or DOM dependency
 * so its edge cases are tested headlessly; this file is only the wiring.
 */
export function useWalkKeyboard(bindings: KeyBindings): boolean {
  const [running, setRunning] = useState(false);
  const runRef = useRef(false);

  useEffect(() => {
    // Shared with the on-screen pad: one clock, one tile per stride.
    const input = walkInput();
    let raf = 0;
    runRef.current = false;
    setRunning(false);

    const worldReady = () =>
      game.screen === 'world' &&
      !game.dialog &&
      !game.battle &&
      game.menu === 'none' &&
      !game.creditsOpen;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!worldReady()) {
        input.clear();
        return;
      }
      const dir = input.due(performance.now());
      if (dir) game.move(dir);
    };

    const onKey = (e: KeyboardEvent) => {
      // Settings is listening for the next key. Do not also walk or open a menu.
      if (isKeyCapturing()) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const action = actionForCode(bindings, e.code);
      const confirm = action === 'confirm';
      const cancel = action === 'cancel';
      const menu = action === 'menu';

      if (action === 'run') {
        e.preventDefault();
        runRef.current = true;
        setRunning(true);
        input.setRunning(true, performance.now());
        return;
      }
      if (game.creditsOpen) {
        if (cancel || confirm) {
          e.preventDefault();
          game.closeCredits();
        }
        return;
      }
      const dlg = game.dialog;
      if (dlg) {
        if (cancel || confirm) {
          e.preventDefault();
          game.advanceDialog();
          return;
        }
        if (dlg.choices && /^[1-9]$/.test(e.key)) {
          const choice = dlg.choices[Number(e.key) - 1];
          if (choice) game.chooseDialog(choice.value);
        }
        return;
      }
      if (game.menu !== 'none') {
        if (cancel || menu) {
          e.preventDefault();
          game.closeMenu();
        }
        return;
      }
      if (game.screen === 'battle') {
        if (game.battle?.phase === 'over' && confirm) {
          e.preventDefault();
          game.endBattle();
          return;
        }
        // BattleView owns 1-4 now: a damaging pick has to pass through the
        // timing bar before the engine resolves it.
        return;
      }
      if (game.screen !== 'world') {
        input.clear();
        return;
      }
      const dir = action ? ACTION_DIRS[action] : undefined;
      if (dir) {
        e.preventDefault();
        input.press(e.code, dir, performance.now(), e.repeat);
        // A fresh press must turn and step inside this event. The next key can
        // arrive before the next animation frame (tap a direction, then A to
        // talk), and waiting for the frame faced the player the old way: the
        // confirm looked past whoever they had just turned toward.
        if (!e.repeat) {
          const step = input.due(performance.now());
          if (step) game.move(step);
        }
        return;
      }
      if (confirm) {
        e.preventDefault();
        game.interact();
        return;
      }
      if (cancel || menu) {
        e.preventDefault();
        // Escape used to open the journal from the world. Cancel keeps that
        // shortcut even after the menu key is remapped elsewhere.
        game.openMenu('journal');
      }
    };
    // One soft click for every button in the game keeps the whole interface tactile.
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button') as HTMLButtonElement | null;
      if (btn && !btn.disabled) sfx.cursor();
    };
    const onUp = (e: KeyboardEvent) => {
      if (actionForCode(bindings, e.code) === 'run') {
        runRef.current = false;
        setRunning(false);
        input.setRunning(false, performance.now());
      }
      input.release(e.code);
    };
    const onBlur = () => {
      input.clear();
      input.setRunning(false, performance.now());
      runRef.current = false;
      setRunning(false);
    };

    raf = requestAnimationFrame(frame);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    window.addEventListener('click', onClick);
    window.addEventListener('blur', onBlur);
    return () => {
      input.clear();
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('click', onClick);
      window.removeEventListener('blur', onBlur);
    };
  }, [bindings]);

  return running;
}
