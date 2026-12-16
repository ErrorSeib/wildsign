# Install

Applies to the newest `v*` prerelease. The version number in asset filenames
changes per release; everything else does not.

## Windows

| File | What it is |
| --- | --- |
| `Wildsign-<version>-Windows-Setup.exe` | Installer. Pick a directory, get Start menu and desktop shortcuts. |
| `Wildsign-<version>-Windows-Portable.exe` | One file, no install. Good for a USB stick. |
| `Wildsign-<version>-win.zip` | Unpack anywhere and run the executable inside. |

x64 Windows 10 or 11. If you previously installed an older build, installing
over it keeps your saves: they live in the app's user-data folder, not the
install directory.

### "Windows protected your PC"

The builds are not code signed, so SmartScreen warns on first run. Choose *More
info* → *Run anyway*. Signing is tracked as BL-083 and needs an owner decision.

## Linux

| File | What it is |
| --- | --- |
| `Wildsign-<version>-Linux-x86_64.AppImage` | `chmod +x` it and run. |
| `Wildsign-<version>-Linux-x86_64.tar.gz` | Unpack and run `wildsign`. |

x86_64. The AppImage needs FUSE; if FUSE is unavailable use the `tar.gz`. No
system packages are required beyond a normal desktop stack, because the build
carries its own Electron runtime.

## Verify what you downloaded

Every release ships `SHA256SUMS.txt`:

```bash
sha256sum -c SHA256SUMS.txt
```

## Where your save lives

The desktop app stores saves in Electron's user-data folder:

- Windows installed: `%APPDATA%\Wildsign`
- Windows portable: `WildsignData` beside the portable exe
- Linux: `~/.config/Wildsign`

Settings → Save file shows the exact folder the running build uses. Diagnostic logs
live in `diag` inside that same folder.

Builds released under the old name stored their saves in a matching folder
(`Poketales Undermon`). The first launch of a renamed build copies that profile
across once, so existing saves open normally; the old folder is then unused and
can be deleted.

Saves are separate from the browser build, which uses `localStorage`. The in-game
export writes a `.wsave` JSON file you can move between machines. Storage keys
are `wildsign-save-v2:*` (one autosave, three manual slots) and prefs are
`wildsign-prefs-v1`.

## Uninstall

Windows: *Settings → Apps → Wildsign*. Linux: delete the AppImage or
the unpacked directory. Saves are not removed by an uninstall; delete the folder
above if you want a clean slate.

## Build it yourself

```bash
npm ci
npm run package:win     # or: npm run package:linux
```

Artifacts land in `release/desktop/`.
