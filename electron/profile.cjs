/**
 * One-time adoption of the player profile that existed before the rename.
 *
 * Electron derives the path returned by app.getPath('userData') from the app
 * name, and the renderer's localStorage (where every save slot lives) sits in
 * that directory. A renamed product would therefore open on an empty save list,
 * so the first launch of a renamed build copies the old profile across.
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

/** The folder Electron used for this app before it was called Wildsign. */
const LEGACY_DIR_NAME = 'Poketales Undermon';

/** Written beside the adopted profile so the copy never happens twice. */
const MARKER = '.saves-adopted';

/** Caches are worth neither the space nor the risk of copying a locked file. */
const SKIP = new Set([
  'Cache',
  'CachedData',
  'Code Cache',
  'Crashpad',
  'DawnCache',
  'GPUCache',
  'GrShaderCache',
  'ShaderCache',
  'SingletonCookie',
  'SingletonLock',
  'SingletonSocket',
  'logs',
]);

/** True when a build still running under the old name is holding the profile. */
function legacyIsRunning(legacy) {
  try {
    const target = fs.readlinkSync(path.join(legacy, 'SingletonLock'));
    const dash = target.lastIndexOf('-');
    if (dash === -1) return false;
    if (target.slice(0, dash) !== os.hostname()) return false;
    const pid = Number(target.slice(dash + 1));
    if (!Number.isInteger(pid) || pid <= 0) return false;
    process.kill(pid, 0);
    return true;
  } catch {
    // No lock, an unreadable lock, or a stale one: safe to copy.
    return false;
  }
}

/**
 * Returns the directory the app should keep its profile in: the current one
 * when there is nothing to adopt, the legacy one when adopting is unsafe or
 * failed. It never returns a path that loses the player's saves.
 */
function adoptLegacyProfile({ appData, userData, warn = (message) => console.warn(message) }) {
  const legacy = path.join(appData, LEGACY_DIR_NAME);
  if (path.resolve(legacy) === path.resolve(userData)) return userData;
  if (!fs.existsSync(path.join(legacy, 'Local Storage'))) return userData;
  if (
    fs.existsSync(path.join(userData, 'Local Storage')) ||
    fs.existsSync(path.join(userData, MARKER))
  ) {
    return userData;
  }
  if (legacyIsRunning(legacy)) {
    warn(`the previous build is still running from ${legacy}; using it in place`);
    return legacy;
  }

  try {
    fs.cpSync(legacy, userData, {
      recursive: true,
      force: false,
      errorOnExist: false,
      filter: (source) => !SKIP.has(path.basename(source)),
    });
    fs.writeFileSync(path.join(userData, MARKER), `${legacy}\n`);
    return userData;
  } catch (error) {
    // A failed copy must never cost the player their saves.
    warn(`could not adopt ${legacy} (${error.message}); continuing to use it`);
    return legacy;
  }
}

module.exports = { adoptLegacyProfile, LEGACY_DIR_NAME, MARKER };
