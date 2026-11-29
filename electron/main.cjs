/**
 * Desktop shell for Wildsign.
 *
 * The game itself is the same Vite build that runs in a browser. It is served
 * from a private `app://` origin rather than `file://` so localStorage has a
 * stable, secure home and relative asset URLs behave normally. No Node APIs are
 * exposed to the renderer.
 */

const { app, BrowserWindow, Menu, protocol, shell } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');

const { adoptLegacyProfile } = require('./profile.cjs');

const DIST = path.join(__dirname, '..', 'dist');
const ICON = path.join(__dirname, '..', 'build', 'icon.png');
const APP_ORIGIN = 'app://game';

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 960,
    minHeight: 600,
    useContentSize: true,
    show: false,
    backgroundColor: '#06090d',
    title: 'Wildsign',
    icon: ICON,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // The desktop build is for playing, not for opening devtools with a
      // stray Ctrl+Shift+I. A separate debug build is the right place for that.
      devTools: false,
      // The game's own frame sampler should not be throttled while visible.
      backgroundThrottling: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.once('ready-to-show', () => mainWindow.show());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Nothing in the game should open a second Electron window. A real web
    // link, if one ever appears, belongs in the player's browser.
    if (url.startsWith('https://') || url.startsWith('http://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`${APP_ORIGIN}/`)) event.preventDefault();
  });

  // F11 is the one desktop convention the browser build cannot provide.
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
      event.preventDefault();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  void mainWindow.loadURL(`${APP_ORIGIN}/index.html`);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // Saves live in the Chromium profile inside userData, which Electron names
  // after the product; adopt the pre-rename profile once so they still open.
  const userData = app.getPath('userData');
  const adopted = adoptLegacyProfile({ appData: app.getPath('appData'), userData });
  if (adopted !== userData) app.setPath('userData', adopted);

  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.kidseib.poketalesundermon');

    protocol.handle('app', async (request) => {
      try {
        const url = new URL(request.url);
        const relative = decodeURIComponent(url.pathname).replace(/^\/+/, '');
        const file = path.normalize(path.join(DIST, relative || 'index.html'));
        if (file !== DIST && !file.startsWith(`${DIST}${path.sep}`)) {
          return new Response('Not found', { status: 404 });
        }
        // fs reads through app.asar transparently. net.fetch(file://) is not
        // guaranteed to do that, and a blank window is a terrible installer
        // feature.
        const body = await fs.readFile(file);
        return new Response(new Uint8Array(body), {
          headers: {
            'Content-Type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
          },
        });
      } catch {
        return new Response('Not found', { status: 404 });
      }
    });

    if (process.platform === 'darwin') {
      Menu.setApplicationMenu(
        Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]),
      );
    } else {
      Menu.setApplicationMenu(null);
    }

    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
