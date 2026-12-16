/**
 * Desktop shell for Wildsign.
 *
 * The game itself is the same Vite build that runs in a browser. It is served
 * from a private `app://` origin rather than `file://` so localStorage has a
 * stable, secure home and relative asset URLs behave normally. No Node APIs are
 * exposed to the renderer.
 */

const { app, BrowserWindow, Menu, ipcMain, protocol, shell } = require('electron');
const fs = require('node:fs/promises');
const fsSync = require('node:fs');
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

/**
 * The portable build gets its own profile, 0.76.64.
 *
 * Every copy of Wildsign shares one userData folder, so one lock covers them all. That made the
 * portable exe quit about a second after launch whenever an installed or unpacked copy was already
 * running (or a stale main process still held the lock), which reads to a player as "the portable
 * build is broken". The portable target sets PORTABLE_EXECUTABLE_DIR; when it is present the profile
 * sits beside the exe instead, so the portable copy is independent and a player can carry their save
 * on the same drive.
 *
 * Set the profile before opening the log, 0.76.289: portable diagnostics belong in WildsignData\diag,
 * not in %APPDATA%\Wildsign\diag.
 */
const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
let portableProfile = null;
let portableError = null;
if (portableDir) {
  const profile = path.join(portableDir, 'WildsignData');
  try {
    fsSync.mkdirSync(profile, { recursive: true });
    app.setPath('userData', profile);
    portableProfile = profile;
  } catch (error) {
    portableError = String(error);
  }
}

/**
 * A log that outlives the window, 0.76.63.
 *
 * The window closed itself twice with nothing on stdout to say why, so main-process output and every
 * renderer failure now go to `diag/main-<time>.log` next to the app data, and an uncaught error is
 * recorded instead of vanishing.
 */
const LOG_DIR = path.join(app.getPath('userData'), 'diag');
const LOG_FILE = path.join(LOG_DIR, `main-${new Date().toISOString().replace(/[:.]/g, '-')}.log`);
try {
  fsSync.mkdirSync(LOG_DIR, { recursive: true });
} catch {
  /* a missing log is not worth crashing over */
}
function log(...parts) {
  const line = `${new Date().toISOString()} ${parts.join(' ')}`;
  try {
    fsSync.appendFileSync(LOG_FILE, `${line}
`);
  } catch {
    /* ignore */
  }
  console.log(line);
}
log('boot', `version=${app.getVersion()}`, `log=${LOG_FILE}`);
if (portableError) log('portable profile failed', portableError);
if (portableProfile) log('portable profile', portableProfile);
process.on('uncaughtException', (error) => {
  log('uncaughtException', error && error.stack ? error.stack : String(error));
});
process.on('unhandledRejection', (reason) => {
  log('unhandledRejection', reason && reason.stack ? reason.stack : String(reason));
});

/**
 * 0.76.292: the packaged window must come to the front on launch and on a
 * click inside the game. Windows sometimes refuses a plain focus() when the
 * launcher did not own the foreground; a brief topmost toggle releases that
 * lock without leaving the window pinned above other apps.
 */
function bringToFront(win) {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  if (!win.isVisible()) win.show();
  win.moveTop();
  win.focus();
  if (process.platform === 'win32') {
    win.setAlwaysOnTop(true);
    win.focus();
    win.setAlwaysOnTop(false);
  }
}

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
      preload: path.join(__dirname, 'preload.cjs'),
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
  mainWindow.once('ready-to-show', () => {
    log('window ready-to-show');
    bringToFront(mainWindow);
    // A launcher can finish handing over the foreground a moment after
    // ready-to-show. Try once more if focus did not stick, then leave it alone.
    setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isFocused()) {
        log('window refocus');
        bringToFront(mainWindow);
      }
    }, 180);
  });
  mainWindow.on('focus', () => log('window focus'));
  mainWindow.on('blur', () => log('window blur'));
  mainWindow.on('closed', () => log('window closed'));
  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    log('render-process-gone', JSON.stringify(details));
  });
  mainWindow.webContents.on('did-fail-load', (_event, code, desc, url) => {
    log('did-fail-load', code, desc, url);
  });
  mainWindow.webContents.on('preload-error', (_event, file, error) => {
    log('preload-error', file, String(error));
  });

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

  const saveDir = app.getPath('userData');
  log('save folder', saveDir);
  void mainWindow.loadURL(`${APP_ORIGIN}/index.html?saveDir=${encodeURIComponent(saveDir)}`);
}

if (!app.requestSingleInstanceLock()) {
  log('single-instance-lock refused; another copy owns it');
  app.quit();
} else {
  // Saves live in the Chromium profile inside userData, which Electron names
  // after the product; adopt the pre-rename profile once so they still open.
  const userData = app.getPath('userData');
  const adopted = adoptLegacyProfile({ appData: app.getPath('appData'), userData });
  if (adopted !== userData) app.setPath('userData', adopted);

  app.on('second-instance', () => {
    if (!mainWindow) return;
    bringToFront(mainWindow);
  });

  app.whenReady().then(() => {
    app.setAppUserModelId('com.kidseib.poketalesundermon');

    // The renderer asks the main process to focus the native window on the
    // first click or key after another app stole focus.
    ipcMain.on('window:focus', (event) => {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (win) bringToFront(win);
    });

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
    log('window-all-closed');
    if (process.platform !== 'darwin') app.quit();
  });
  app.on('before-quit', () => log('before-quit'));
  app.on('child-process-gone', (_event, details) => log('child-process-gone', JSON.stringify(details)));
}
