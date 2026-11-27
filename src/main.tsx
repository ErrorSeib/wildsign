import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/pixelify-sans/latin-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource/silkscreen/latin-400.css';
import '@fontsource/silkscreen/latin-700.css';
import { App } from './App';
import { game } from './game/store';
import './styles.css';

// Dev-only handle: lets the automated playtests inspect and grant state.
// `import.meta.env.DEV` is false in a production build, so this is stripped.
if (import.meta.env.DEV) {
  (window as unknown as { game: typeof game }).game = game;
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
