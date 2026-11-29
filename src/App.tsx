import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyAction, KeyBindings } from './game/keys';
import { actionForCode, isKeyCapturing } from './game/keys';
import { ambience } from './game/ambience';
import { music, themeForBattle, themeForZone } from './game/music';
import { RUN_STEP_MS, WALK_STEP_MS } from './game/motion';
import { perf } from './game/perf';
import type { WindowScale } from './game/prefs';
import { prefs } from './game/prefs';
import { sfx } from './game/sfx';
import { game } from './game/store';
import { ZONES, trainerClassOf } from './game/zones';
import { KEEPERS } from './game/creatures';
import type { Dir } from './game/zones';
import { BattleView } from './ui/BattleView';
import { CreditsScreen } from './ui/CreditsScreen';
import { DialogBox } from './ui/DialogBox';
import { MenuOverlay, ShopOverlay } from './ui/MenuOverlay';
import { TitleScreen } from './ui/TitleScreen';
import { WorldView } from './ui/WorldView';

const ACTION_DIRS: Partial<Record<KeyAction, Dir>> = {
  up: 'up',
  down: 'down',
  left: 'left',
  right: 'right',
};

function useKeyboard(bindings: KeyBindings): boolean {
  const [running, setRunning] = useState(false);
  const runRef = useRef(false);

  useEffect(() => {
    let lastMove = 0;
    let held: Dir | null = null;
    let heldKey: string | null = null;
    runRef.current = false;
    setRunning(false);
    const release = () => {
      held = null;
      heldKey = null;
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
        // BattleView owns 1–4 now: a damaging pick has to pass through the
        // timing bar before the engine resolves it.
        return;
      }
      if (game.screen !== 'world') {
        release();
        return;
      }
      const dir = action ? ACTION_DIRS[action] : undefined;
      if (dir) {
        e.preventDefault();
        // The OS key-repeat rate varies wildly between machines. Keep the held
        // direction here and let the fixed tick below drive every step instead.
        held = dir;
        heldKey = e.code;
        if (e.repeat) return;
        const now = performance.now();
        const gap = runRef.current ? RUN_STEP_MS : WALK_STEP_MS;
        if (now - lastMove >= gap) {
          lastMove = now;
          game.move(dir);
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
      }
      if (e.code === heldKey) release();
    };
    const onBlur = () => {
      release();
      runRef.current = false;
      setRunning(false);
    };

    // 16ms heartbeat: a held direction walks on a steady cadence instead of
    // inheriting the operating system's key-repeat delay.
    const tick = window.setInterval(() => {
      if (!held) return;
      if (
        game.screen !== 'world' ||
        game.dialog ||
        game.battle ||
        game.menu !== 'none' ||
        game.creditsOpen
      ) {
        release();
        return;
      }
      const gap = runRef.current ? RUN_STEP_MS : WALK_STEP_MS;
      const now = performance.now();
      if (now - lastMove >= gap) {
        lastMove = now;
        game.move(held);
      }
    }, 16);

    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    window.addEventListener('click', onClick);
    window.addEventListener('blur', onBlur);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('click', onClick);
      window.removeEventListener('blur', onBlur);
    };
  }, [bindings]);

  return running;
}

/** A view of the shared sampler; the loop itself runs whether this is mounted. */
function FpsMeter() {
  const state = useSyncExternalStore(perf.subscribe, perf.get);
  return (
    <div
      className={`fps-meter${state.lite ? ' lite' : ''}`}
      title={
        state.lite
          ? 'Frames per second. Auto performance has parked the expensive scenery to keep the turns snappy.'
          : 'Frames per second. The number is watching. It believes in you.'
      }
    >
      {state.fps || '—'} FPS{state.lite ? ' · LITE' : ''}
    </div>
  );
}

function useStageScale(mode: WindowScale): number {
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const update = () => {
      // Fit the window, snapped to sixteenths. Whole-number scaling kept the
      // pixels even but dropped to half size on ordinary 1366x768 laptops; the
      // art is nearest-neighbour, so a fractional scale stays crisp.
      const raw = Math.min(window.innerWidth / 1320, (window.innerHeight - 24) / 770);
      // Fit means fit: a narrow window crops the frame if the floor is 0.5.
      // Small screens trade readable scale for a complete view rather than
      // hiding the right-hand menu and HUD off-screen.
      setFit(Math.max(0.25, Math.min(2.5, Math.floor(raw * 16) / 16)));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  if (mode === 'whole') return Math.max(1, Math.floor(fit));
  // A fixed size never spills past the window: the game has no scrollbars, so
  // asking for 2x on a small screen quietly gives the largest size that fits.
  return mode === 'fit' ? fit : Math.max(0.25, Math.min(mode, fit));
}

function zonesWorld(id: string): boolean {
  return !!ZONES[id]?.world;
}

export function App() {
  useSyncExternalStore(game.subscribe, game.getSnapshot);
  const p = useSyncExternalStore(prefs.subscribe, prefs.get);
  const scale = useStageScale(p.windowScale);
  const running = useKeyboard(p.keys);

  // One sampler for both the counter and the automatic quality brake.
  useEffect(() => {
    perf.start();
    return () => perf.stop();
  }, []);
  useEffect(() => {
    perf.setAuto(p.autoFx);
  }, [p.autoFx]);

  const menuOpen =
    game.menu === 'party' ||
    game.menu === 'bag' ||
    game.menu === 'dex' ||
    game.menu === 'help' ||
    game.menu === 'journal' ||
    game.menu === 'map' ||
    game.menu === 'options';
  const zoneId = game.screen === 'world' ? game.zone().id : '';
  const battleCalm =
    game.screen === 'battle' && game.battle?.kind === 'wild' ? game.battle.calm : 0;

  // Soundtrack: every settlement has its own motif, and a fight picks its theme
  // from the trainer's class. A wild fight that has been calmed drops into the
  // mercy theme and stays there; the battle theme returns for the next
  // unpacified encounter.
  const musicOn = p.music;
  useEffect(() => {
    if (game.creditsOpen) {
      music.update('credits');
      return;
    }
    if (game.screen === 'battle') {
      const trainer = game.battle?.trainer;
      const foe = game.battle?.foe.speciesId;
      music.update(
        themeForBattle({
          kind: game.battle?.kind ?? 'wild',
          calm: battleCalm,
          trainerClass: trainer ? trainerClassOf(trainer) : undefined,
          keeper: foe !== undefined && KEEPERS.some((k) => k.id === foe),
        }),
      );
      return;
    }
    if (game.screen !== 'world') {
      music.update(null);
      return;
    }
    music.update(themeForZone(game.zone()));
  }, [zoneId, game.screen, musicOn, battleCalm, game.creditsOpen]);

  // A room's signature bed sits under the procedural theme. Leaving the room
  // stops it; the thirteen files are deliberately short and trade-specific.
  const ambienceOn = p.music;
  const ambienceVol = p.musicVol;
  useEffect(() => {
    const zone = game.screen === 'world' ? game.zone() : null;
    ambience.update(zone?.ambientTrack ?? null, ambienceOn, ambienceVol);
  }, [zoneId, game.screen, ambienceOn, ambienceVol]);

  // Text size is one CSS variable that every font-size in the stylesheet runs
  // through, so it applies to the dialog, menus, guide, battle HUD and settings
  // without a per-screen rule. It sits on <html> so portalled overlays get it too.
  useEffect(() => {
    document.documentElement.style.setProperty('--text-scale', String(p.textScale));
    // Layouts that cannot fit three columns at the larger sizes key off this.
    document.documentElement.dataset.textSize = p.textScale >= 1.15 ? 'lg' : 'base';
  }, [p.textScale]);

  // One tick a second, kept off the render path (see Game.tickPlaytime).
  useEffect(() => {
    const id = window.setInterval(() => game.tickPlaytime(), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Fade whenever a transition involves an interior; outdoor seams are walkable.
  const lastZone = useRef('');
  const outdoorNow = game.screen === 'world' ? !!game.zone().world : false;
  const fadeIn =
    !!zoneId && (!outdoorNow || (lastZone.current !== '' && !zonesWorld(lastZone.current)));
  if (zoneId) lastZone.current = zoneId;

  return (
    <div className="app">
      <div className="stage" style={{ width: 1280 * scale, height: 720 * scale }}>
        <div
          className={`frame${game.save?.settings.reducedMotion ? ' reduced' : ''}${
            p.smoothPixels ? ' smooth' : ''
          }`}
          style={{ transform: `scale(${scale})` }}
        >
        {game.screen === 'title' ? <TitleScreen /> : null}
        {game.screen === 'world' ? <WorldView running={running} /> : null}
        {game.screen === 'battle' ? <BattleView /> : null}
        {game.creditsOpen ? <CreditsScreen /> : null}
        {menuOpen ? <MenuOverlay /> : null}
        {game.menu === 'shop' ? <ShopOverlay /> : null}
        {game.dialog ? <DialogBox /> : null}
        {fadeIn ? <div key={zoneId} className="zone-wipe" /> : null}
        {p.showFps ? <FpsMeter /> : null}
        {game.toast ? (
          <div className={`toast${game.screen === 'battle' ? ' in-battle' : ''}`}>{game.toast}</div>
        ) : null}
        </div>
      </div>
    </div>
  );
}
