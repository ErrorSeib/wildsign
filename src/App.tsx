import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { music } from './game/music';
import type { WindowScale } from './game/prefs';
import { prefs } from './game/prefs';
import { sfx } from './game/sfx';
import { game } from './game/store';
import { ZONES } from './game/zones';
import type { Dir } from './game/zones';
import { BattleView } from './ui/BattleView';
import { CreditsScreen } from './ui/CreditsScreen';
import { DialogBox } from './ui/DialogBox';
import { MenuOverlay, ShopOverlay } from './ui/MenuOverlay';
import { TitleScreen } from './ui/TitleScreen';
import { WorldView } from './ui/WorldView';

const KEY_DIRS: Record<string, Dir> = {
  ArrowUp: 'up',
  w: 'up',
  W: 'up',
  ArrowDown: 'down',
  s: 'down',
  S: 'down',
  ArrowLeft: 'left',
  a: 'left',
  A: 'left',
  ArrowRight: 'right',
  d: 'right',
  D: 'right',
};

function useKeyboard(): boolean {
  const [running, setRunning] = useState(false);
  const runRef = useRef(false);

  useEffect(() => {
    let lastMove = 0;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const back =
        e.key === 'x' || e.key === 'X' || e.key === 'Backspace' || e.key === 'Escape';
      if (e.key === 'Shift') {
        runRef.current = true;
        setRunning(true);
        return;
      }
      if (game.creditsOpen) {
        if (back || e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          game.closeCredits();
        }
        return;
      }
      const dlg = game.dialog;
      if (dlg) {
        if (back || e.key === ' ' || e.key === 'Enter') {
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
        if (back) game.closeMenu();
        return;
      }
      if (game.screen === 'battle') {
        if (game.battle?.phase === 'over' && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          game.endBattle();
          return;
        }
        if (game.battle?.phase === 'choose' && /^[1-4]$/.test(e.key)) {
          const idx = Number(e.key) - 1;
          const active = game.activeCreature();
          if (active && game.usableMoves(active)[idx]) {
            e.preventDefault();
            game.useBattleMove(idx);
          }
        }
        return;
      }
      if (game.screen !== 'world') return;
      const dir = KEY_DIRS[e.key];
      if (dir) {
        e.preventDefault();
        const now = performance.now();
        const gap = runRef.current ? 112 : 190;
        if (now - lastMove > gap) {
          lastMove = now;
          game.move(dir);
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        game.interact();
        return;
      }
      if (e.key === 'Escape' || e.key === 'm' || e.key === 'M' || e.key === 'i' || e.key === 'I') {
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
      if (e.key === 'Shift') {
        runRef.current = false;
        setRunning(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return running;
}

function useStageScale(mode: WindowScale): number {
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const update = () => {
      // Fit the window, snapped to sixteenths. Whole-number scaling kept the
      // pixels even but dropped to half size on ordinary 1366x768 laptops; the
      // art is nearest-neighbour, so a fractional scale stays crisp.
      const raw = Math.min(window.innerWidth / 1320, (window.innerHeight - 24) / 770);
      setFit(Math.max(0.5, Math.min(2.5, Math.floor(raw * 16) / 16)));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  if (mode === 'whole') return Math.max(1, Math.floor(fit));
  // A fixed size never spills past the window: the game has no scrollbars, so
  // asking for 2x on a small screen quietly gives the largest size that fits.
  return mode === 'fit' ? fit : Math.max(0.5, Math.min(mode, fit));
}

function zonesWorld(id: string): boolean {
  return !!ZONES[id]?.world;
}

export function App() {
  useSyncExternalStore(game.subscribe, game.getSnapshot);
  const p = useSyncExternalStore(prefs.subscribe, prefs.get);
  const scale = useStageScale(p.windowScale);
  const running = useKeyboard();

  const menuOpen =
    game.menu === 'party' ||
    game.menu === 'bag' ||
    game.menu === 'dex' ||
    game.menu === 'help' ||
    game.menu === 'journal' ||
    game.menu === 'map' ||
    game.menu === 'options';
  const zoneId = game.screen === 'world' ? game.zone().id : '';

  // Soundtrack: one loop per kind of place, and a different one for battles.
  const musicOn = p.music;
  useEffect(() => {
    if (game.screen === 'battle') {
      music.update('battle');
      return;
    }
    if (game.screen !== 'world') {
      music.update(null);
      return;
    }
    const z = game.zone();
    const track =
      z.id === 'ashgate'
        ? 'gate'
        : z.kind === 'interior'
          ? 'interior'
          : z.id === 'slagmoor' || z.id === 'cairn_hollow' || z.id === 'slagmoor_road'
            ? 'moor'
            : z.kind === 'town'
              ? 'town'
              : 'route';
    music.update(track);
  }, [zoneId, game.screen, musicOn]);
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
          {game.toast ? <div className="toast">{game.toast}</div> : null}
        </div>
      </div>
    </div>
  );
}
