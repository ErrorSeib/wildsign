import { useEffect, useState, useSyncExternalStore } from 'react';
import { sfx } from './game/sfx';
import { game } from './game/store';
import type { Dir } from './game/zones';
import { BattleView } from './ui/BattleView';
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

function useKeyboard(): void {
  useEffect(() => {
    let lastMove = 0;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const dlg = game.dialog;
      if (dlg) {
        if (e.key === ' ' || e.key === 'Enter') {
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
        if (e.key === 'Escape') game.closeMenu();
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
        if (now - lastMove > 190) {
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
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClick);
    };
  }, []);
}

function useStageScale(): number {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
      // Snap to whole multiples so the 4x pixel grid never lands on half pixels.
      const s = Math.min(window.innerWidth / 1320, (window.innerHeight - 24) / 770);
      setScale(s >= 2 ? 2 : s >= 1 ? 1 : 0.5);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return scale;
}

export function App() {
  useSyncExternalStore(game.subscribe, game.getSnapshot);
  const scale = useStageScale();
  useKeyboard();

  const menuOpen =
    game.menu === 'party' ||
    game.menu === 'bag' ||
    game.menu === 'dex' ||
    game.menu === 'help' ||
    game.menu === 'journal';
  const zoneId = game.screen === 'world' ? game.zone().id : '';

  return (
    <div className="app">
      <div className="stage" style={{ width: 1280 * scale, height: 720 * scale }}>
        <div className="frame" style={{ transform: `scale(${scale})` }}>
        {game.screen === 'title' ? <TitleScreen /> : null}
        {game.screen === 'world' ? <WorldView /> : null}
        {game.screen === 'battle' ? <BattleView /> : null}
        {menuOpen ? <MenuOverlay /> : null}
        {game.menu === 'shop' ? <ShopOverlay /> : null}
        {game.dialog ? <DialogBox /> : null}
        {zoneId ? <div key={zoneId} className="zone-wipe" /> : null}
          {game.toast ? <div className="toast">{game.toast}</div> : null}
        </div>
      </div>
    </div>
  );
}
