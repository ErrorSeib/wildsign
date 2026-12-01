import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
          style={
            {
              transform: `scale(${scale})`,
              // The step transition and the input stride share one clock.
              '--step-ms': `${stepMs(running)}ms`,
            } as CSSProperties
          }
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
