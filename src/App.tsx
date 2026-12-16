import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { DevConsole } from './ui/DevConsole';
import type { CSSProperties } from 'react';
import { ambience } from './game/ambience';
import { music, themeForBattle, themeForZone } from './game/music';
import { stepMs } from './game/motion';
import { perf } from './game/perf';
import type { WindowScale } from './game/prefs';
import { prefs } from './game/prefs';
import { game } from './game/store';
import { ZONES, trainerClassOf } from './game/zones';
import { KEEPERS } from './game/creatures';
import { BattleView } from './ui/BattleView';
import { CreditsScreen } from './ui/CreditsScreen';
import { DialogBox } from './ui/DialogBox';
import { MenuOverlay, ShopOverlay } from './ui/MenuOverlay';
import { TitleScreen } from './ui/TitleScreen';
import { WorldView } from './ui/WorldView';
import { prewarmAround } from './ui/zonePrewarm';
import {
  STAGE_H,
  STAGE_W,
  applyWindowScale,
  fitScale,
  fitScaleFor,
  frameFor,
  stageBoxFor,
} from './ui/layout';
import { useWalkKeyboard as useKeyboard } from './ui/useWalkKeyboard';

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

/**
 * The board, its scale, and the scale the menus still want.
 *
 * A phone gets a portrait board (see `frameFor`), which is drawn at its own
 * scale. The menus, the shop and the dialog are still laid out for 1280x720, so
 * they keep the old fit and are centred on the bigger stage; changing their
 * layout is a separate piece of work, not a side effect of the world's.
 */
function useStageLayout(mode: WindowScale): {
  frame: { w: number; h: number };
  scale: number;
  overlayScale: number;
} {
  const [size, setSize] = useState({ w: STAGE_W, h: STAGE_H });
  useEffect(() => {
    // The arithmetic lives in ui/layout.ts so smoke can pin it. The shape is
    // unchanged: measure, snap to a sixteenth, then let the player's window
    // size preference apply on top.
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const frame = frameFor(size.w, size.h);
  const scale = applyWindowScale(mode, fitScaleFor(frame.w, frame.h, size.w, size.h));
  // The menus are a 1280x720 board drawn on a phone board that is neither as
  // wide nor as tall, so they are capped to fit it. On desktop the two are the
  // same number and this is the old fit exactly.
  const overlayFit = Math.min(
    fitScale(size.w, size.h),
    (frame.w * scale) / STAGE_W,
    (frame.h * scale) / STAGE_H,
  );
  return {
    frame,
    scale,
    overlayScale: applyWindowScale(mode, overlayFit),
  };
}

function zonesWorld(id: string): boolean {
  return !!ZONES[id]?.world;
}

export function App() {
  useSyncExternalStore(game.subscribe, game.getSnapshot);
  const p = useSyncExternalStore(prefs.subscribe, prefs.get);
  const { frame, scale, overlayScale } = useStageLayout(p.windowScale);
  const stage = stageBoxFor(frame.w, frame.h, scale);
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

  // Warm the first boards while the title is up, then move the queue on as the
  // player travels; the entry frame then paints cached art instead of baking it.
  useEffect(() => {
    const t = window.setTimeout(() => prewarmAround('alder_hollow'), 600);
    return () => window.clearTimeout(t);
  }, []);

  // 0.76.292: the first click or key in the packaged window must also give the
  // native window focus when another app held it. The bridge only asks the
  // desktop shell to focus; the browser build simply has no bridge.
  useEffect(() => {
    const focusGame = () => {
      if (document.hasFocus()) return;
      const desktop = (window as unknown as { wildsignDesktop?: { focusWindow?: () => void } })
        .wildsignDesktop;
      desktop?.focusWindow?.();
      window.focus();
    };
    window.addEventListener('pointerdown', focusGame, true);
    window.addEventListener('keydown', focusGame, true);
    return () => {
      window.removeEventListener('pointerdown', focusGame, true);
      window.removeEventListener('keydown', focusGame, true);
    };
  }, []);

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

  // The step transition and the input stride share one clock, and the overlay
  // layers have to move and scale with the frame, so all three share one style.
  const boardStyle = {
    transform: `scale(${scale})`,
    '--step-ms': `${stepMs(running)}ms`,
  } as CSSProperties;

  // The menus and the dialog are still 1280x720 boards, so they keep the old
  // scale and sit centred on the stage. On desktop both scales are equal and
  // both offsets are zero, which is what keeps that layout byte-identical.
  // A custom property, not `left`: the phone rules pin these layers to the
  // window with `left: 0`, and an inline offset would win over them.
  const overlayStyle = {
    transform: `scale(${overlayScale})`,
    '--layer-left': `${(stage.width - STAGE_W * overlayScale) / 2}px`,
    '--layer-top': `${(stage.height - STAGE_H * overlayScale) / 2}px`,
    '--step-ms': `${stepMs(running)}ms`,
  } as CSSProperties;

  return (
    <div className="app">
      <div
        className={`stage${frame.w === STAGE_W && frame.h === STAGE_H ? '' : ' phone-board'}`}
        style={stage}
      >
        <div
          className={`frame${game.save?.settings.reducedMotion ? ' reduced' : ''}${
            p.smoothPixels ? ' smooth' : ''
          }`}
          style={{ ...boardStyle, width: frame.w, height: frame.h }}
        >
          {game.screen === 'title' ? <TitleScreen /> : null}
          {game.screen === 'world' ? (
            <WorldView running={running} frameW={frame.w} frameH={frame.h} />
          ) : null}
          {game.creditsOpen ? <CreditsScreen /> : null}
          {fadeIn ? <div key={zoneId} className="zone-wipe" /> : null}
        </div>
        {/*
          The battle is its own layer so it can restack at phone width. The toast
          and the FPS meter move with it rather than staying in the frame: the
          frame carries `transform: scale()`, which makes it a stacking context,
          so anything inside it is painted *below* a later sibling no matter what
          z-index it asks for. They keep the order they had (battle, meter, toast)
          inside this layer, which is what put the toast above the arena before.
        */}
        <div
          className={`battle-stage${game.screen === 'battle' ? ' in-battle' : ''}`}
          style={overlayStyle}
        >
          {game.screen === 'battle' ? <BattleView /> : null}
          {import.meta.env.DEV ? <DevConsole /> : null}
          {p.showFps ? <FpsMeter /> : null}
          {game.toast ? (
            <div className={`toast${game.screen === 'battle' ? ' in-battle' : ''}`}>{game.toast}</div>
          ) : null}
        </div>
        {/*
          The dialog and the menus sit in sibling layers that mirror the frame's
          content box on desktop, so they render exactly where they used to. They
          are not inside the frame because at phone width the frame is a 1280x720
          board drawn at 0.25x, and an overlay inside it can only ever be cropped
          by that board. Split in two so the dialog can leave the board without
          dragging the menu with it: the menu still needs its own reflow.
        */}
        <div className="overlay-stage" style={overlayStyle}>
          {menuOpen ? <MenuOverlay /> : null}
          {game.menu === 'shop' ? <ShopOverlay /> : null}
        </div>
        <div className="dialog-stage" style={overlayStyle}>
          {game.dialog ? <DialogBox /> : null}
        </div>
      </div>
    </div>
  );
}
