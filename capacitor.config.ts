import type { CapacitorConfig } from '@capacitor/cli';

/**
 * The Android shell (BL-094).
 *
 * The desktop build is untouched by this: Electron still loads `dist/` through
 * `app://`, and this file is only read by `npx cap sync`. The web app is the same
 * bundle at the same origin — `base: './'` in `vite.config.ts` is what makes it
 * load from the WebView's asset scheme as well as from a web root.
 *
 * `appId` keeps its pre-rename value on purpose (AGENTS.md §9): it is the
 * installed identity, not the displayed name, and changing it would install the
 * Android build alongside the old one instead of over it.
 */
const config: CapacitorConfig = {
  appId: 'com.kidseib.poketalesundermon',
  appName: 'Wildsign',
  webDir: 'dist',
  android: {
    // The WebView paints its own background before the first frame of the game.
    // Left at the template's white, that is a white flash at every launch; the
    // game's own near-black makes the launch look like a cut.
    backgroundColor: '#0b1016',
    // The renderer is entirely local. Nothing in the game fetches http.
    allowMixedContent: false,
  },
};

export default config;
