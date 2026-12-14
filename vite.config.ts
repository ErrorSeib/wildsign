import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative URLs let the same build run from a web root and from the
  // Electron app:// origin without a second asset manifest.
  base: './',
  plugins: [react()],
  // The renderer uses six React APIs (useState, useEffect, useRef,
  // useSyncExternalStore, useCallback, createRoot) and nothing else, so the
  // React runtime is aliased to Preact's compatible build. Measured saving is in
  // docs/releases/0.76.49.md; the JSX types stay on @types/react so tsc is
  // unchanged. Order matters: the exact paths must come before the bare ones.
  resolve: {
    alias: [
      { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
      { find: /^react-dom$/, replacement: 'preact/compat' },
      { find: /^react\/jsx-runtime$/, replacement: 'preact/jsx-runtime' },
      { find: /^react\/jsx-dev-runtime$/, replacement: 'preact/jsx-dev-runtime' },
      { find: /^react$/, replacement: 'preact/compat' },
    ],
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    // 0.76.260: a hand-play run can keep its browser profile inside the project. Chromium locks the profile's storage files, and
    // the watcher then dies with EBUSY and takes the dev server with it, so the page never loads. Nothing under `.perf-*` is code.
    watch: { ignored: ['**/.perf-*/**'] },
  },
  build: {
    chunkSizeWarningLimit: 500,
  },
});
