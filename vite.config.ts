import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative URLs let the same build run from a web root and from the
  // Electron app:// origin without a second asset manifest.
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
  },
  build: {
    // The hand-authored sprite module is now ~10 kB of art tables and the whole
    // game is one boot chunk, so the app sits a percent over Vite's advisory
    // 500 kB. That number is a warning, not a cap; DECISIONS.md D50 has the
    // reasoning and TODO.md the plan if it needs to come down for real.
    chunkSizeWarningLimit: 540,
  },
});
