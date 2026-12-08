import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/pixelify-sans/latin-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource/silkscreen/latin-400.css';
import '@fontsource/silkscreen/latin-700.css';
import { App } from './App';
import { game } from './game/store';
import { prefs } from './game/prefs';
import './styles.css';

// Dev-only handle: lets the automated playtests inspect and grant state.
// `import.meta.env.DEV` is false in a production build, so this is stripped.
if (import.meta.env.DEV) {
  (window as unknown as { game: typeof game }).game = game;
}

/*
 * Android's hardware back button.
 *
 * Without this, back is Capacitor's default and quits the app from mid-battle.
 * The game already has one "go back" for every screen — the `cancel` action —
 * so back is routed to it rather than to a second, parallel set of rules that
 * would have to be kept in step: a synthetic keydown with the player's own
 * cancel binding runs the same code Escape runs on desktop (close the sheet,
 * advance the dialog, leave the credits, close the battle panel).
 *
 * With nothing open — walking the world — back does what it does in every other
 * Android game: the app goes to the background, keeping the save and the
 * session.
 *
 * Both the bridge and the plugin are loaded lazily: importing `@capacitor/app`
 * statically added 9 kB to the web bundle for a listener the browser can never
 * see, and the bundle is already over its contract. `window.Capacitor` is
 * injected by the native bridge before this script runs, so the web build costs
 * one property read and the plugin sits in its own chunk, fetched on Android
 * only.
 */
type CapacitorBridge = { isNativePlatform?: () => boolean };
const bridge = (window as unknown as { Capacitor?: CapacitorBridge }).Capacitor;

if (bridge?.isNativePlatform?.()) {
  void import('@capacitor/app').then(({ App: NativeApp }) => {
    void NativeApp.addListener('backButton', () => {
      const busy =
        game.creditsOpen || Boolean(game.dialog) || game.menu !== 'none' || game.screen !== 'world';
      if (!busy) {
        void NativeApp.minimizeApp();
        return;
      }
      const code = prefs.get().keys.cancel[0] ?? 'Escape';
      window.dispatchEvent(new KeyboardEvent('keydown', { code, key: 'Escape', bubbles: true }));
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
