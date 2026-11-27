# Poketales: Undermon — install and run

A creature-capture RPG for desktop and the browser. Everything is original: the engine, pixel art
and synthesised audio. No backend, no accounts, no external assets.

- **Version:** 0.40.0
- **Desktop:** Windows 10/11 x64 and Linux x64.
- **Save data:** stored by the desktop app in its own user-data folder (one autosave plus three
  manual slots). Runs can also be exported to a `.wsave` file from **Settings → Save file**.

## Download

Private downloads live on the GitHub Releases page:

<https://github.com/kidseib/wildsign/releases>

Open the newest release and pick a file:

| file | use |
| --- | --- |
| `Poketales-Undermon-…-Windows-Setup.exe` | Windows installer; creates Start menu and desktop shortcuts. |
| `Poketales-Undermon-…-Windows-Portable.exe` | One file, no install. |
| `…-win.zip` | Unpack and run `Poketales Undermon.exe`. Use this zip when uploading a Windows build to itch.io. |
| `Poketales-Undermon-…-Linux-x86_64.AppImage` | `chmod +x` it, then run. |
| `Poketales-Undermon-…-Linux-x64.tar.gz` | Unpack and run `poketales-undermon`. |
| `…-source.zip` | Source and build files for reference. |

The Windows builds are unsigned. Windows SmartScreen may show “Windows protected your PC”; choose
**More info → Run anyway** only if you trust the download. There is no macOS build in this release.

## itch.io

Create a new project, set **Kind of project** to **Downloadable**, and upload the `…-win.zip` as a
Windows build. Set the launch executable to `Poketales Undermon.exe` inside the zip. For Linux,
upload the `.tar.gz` and set the executable to `poketales-undermon`. The installer and portable
`.exe` are convenience downloads for GitHub, not required for itch.

## Run from source

Needs Node.js 22.12 or newer for the Electron packaging tools.

```bash
npm ci
npm run dev       # browser at http://localhost:3000
npm run build     # static production build into dist/
npm run preview   # serve the production build
```

Desktop packages:

```bash
npm run package:win    # Windows setup, portable exe, and zip (best on Windows)
npm run package:linux  # Linux AppImage and tar.gz
npm run package:dir    # unpacked app for the current platform
```

The desktop shell is Electron. It loads the same `dist/` build through a private `app://` origin, so
save data is isolated from the browser build and node APIs are not exposed to the game.

## Controls

| action | keys |
| --- | --- |
| Move | arrows / WASD |
| Run | hold Shift |
| Talk, confirm, advance text | Space or Enter |
| Back, cancel, close menu | X, Backspace, Escape |
| Battle moves | 1–4 |
| Journal / menu | M, I, or Escape |
| Fullscreen (desktop) | F11 |

Everything except the fixed battle digits can be remapped in **Settings → Controls**.

## A first ten minutes

1. **New game** → name and look → wake in Alder Hollow.
2. Walk north into **Rook's Workshop** and pick a starter.
3. Beat **Juno** outside, talk to Rook for the **Hollow sigil**, and the moor road opens.
4. Catch a second creature on Millrace Path; the first catch pays a survey bounty.
5. Each town has a shop, a mender, people to talk to and a Warden. Eight sigils open the road to the
   Provost at Vesper Keep.

## Saving and moving a run

- The game autosaves on zone changes and battle results.
- **Settings → Save file → Download run** writes a `.wsave`; **Load a run** reads it back.
- Desktop saves live under the app's user-data folder: `%APPDATA%\Poketales Undermon` on Windows,
  `~/.config/Poketales Undermon` on Linux. Browser saves live in the site's `localStorage`.
- Clearing app data deletes the in-app save; export a run first if it matters.

## Troubleshooting

| symptom | cause and fix |
| --- | --- |
| SmartScreen warning | The Windows build is unsigned. Verify the source, then **More info → Run anyway**. |
| No sound | Click once first; browsers and Electron block audio until a gesture. The ♪ HUD button toggles it. |
| Slow picture | **Settings → Auto performance** is on by default; the FPS counter shows `LITE` when decoration is parked. |
| Blank page from `dist/index.html` opened directly | Serve the folder over HTTP; use the desktop build or `npm run preview`. |
| A `.wsave` will not load | It was not exported by this game or is truncated. |

## What is in this build

Eight towns, eight sigils, 151 Undermon across 83 evolution lines, four legendaries, 18 areas,
36 trainers plus the final boss, a field guide, box management, shops, weather, a procedural
soundtrack, timing strikes, ACT/CHECK, wild Mercy and a settings screen.

`KNOWN_ISSUES.md` is the honest gap list; `TESTING.md` states what was actually verified.
