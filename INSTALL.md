# Poketales: Undermon — install and run

A browser creature-capture RPG. Everything is original: the engine, the pixel art and the
synthesised audio. No external assets, no backend, no accounts.

- **Version:** 0.18.0 (pre-release)
- **Needs:** Node.js 20 or newer, and npm. Nothing else.
- **Save data:** the browser's `localStorage` (one autosave plus three manual slots); a run can also
  be downloaded to a `.wsave` file from **Settings → Save file**. Old single-key saves migrate
  automatically.

The zip contains two ways to play: the **prebuilt game** (`dist/`) and the **full source**.

---

## 1. Play the prebuilt build (no install, no build step)

The `dist/` folder is a complete static site.

```bash
cd dist
npx --yes serve . -l 4173
```

Open <http://localhost:4173>.

Any static file server works (`python3 -m http.server` also does, from inside `dist`). Serve the
folder at the domain root — the asset paths are absolute (`/assets/...`), so opening
`index.html` directly from the filesystem will not load.

The game needs a keyboard and a window at least 960x540; it scales itself to the window and has
a fullscreen button in Settings.

---

## 2. Run or build from source

```bash
npm ci            # installs the exact locked dependencies
npm run dev       # http://localhost:3000 with hot reload
```

Production build:

```bash
npm run build     # typecheck + bundle into dist/
npm run preview   # serve the production build
```

Verification (optional, recommended if you changed anything):

```bash
npx tsc --noEmit  # typecheck
npm test          # 503 headless data/logic checks (~2 s)
npm run play      # a bot plays the whole game start to finish; exits non-zero on failure
```

`npm run play` is the important one: it starts a fresh save and plays through the starter, the
rival, both chapters, all eight sigils and the final boss. It prints `playthrough: complete` on
success and takes a few minutes. `npm run play:full` additionally loses a fight on purpose,
shops, boxes creatures, beats every trainer and catches every wild species; it is much slower.

---

## 3. Controls

These are the defaults:

| Action | Keys |
| --- | --- |
| Move | Arrow keys or WASD |
| Run | hold Shift |
| Talk / confirm / advance text | Space or Enter |
| Back / cancel / close menu | X, Backspace or Escape |
| Battle moves | 1–4 (fixed) |
| Journal / menu | M, I or Escape |

Every action except the fixed shortcuts is remappable in **Settings → Controls**. A key already used
by another action is refused, and digits 1–9 stay reserved for dialog and battle choices. **Reset
defaults** restores the table above, and the bindings are remembered on that machine. On-screen D-pad,
A and B buttons work with mouse or touch.

## 4. A first ten minutes

1. **New game** → name and look → you wake in Alder Hollow.
2. Walk north into **Rook's Workshop** and pick one of three starters (there is a fourth if you
   find the hatch down by the millrace first).
3. Beat **Juno** outside, talk to Rook for the **Hollow sigil**, and the moor road opens.
4. Catch a second and third creature on the way — the tall grass is on Millrace Path, and the
   first catch pays a survey bounty.
5. Towns each have a **shop**, a **mender**, people with something to say and a **Warden**.
   Beat the Warden and the north gate opens. Eight sigils, eight towns, one Provost at the end.

## 5. Saving and moving a run

- The game autosaves on zone changes and battle results.
- **Settings → Save file → Download run** writes a small `.wsave` file; **Load a run** reads one
  back. The file is plain text with a `WILDSIGN1:` header and can be moved between machines.
- Clearing site data deletes the in-browser save; download a run first if that matters.

## 6. Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Blank page from `dist/index.html` opened directly | Serve the folder over HTTP (section 1); absolute asset paths need a server. |
| No sound | Browsers block audio until the first click; the game starts audio on the title screen press. The ♪ HUD button toggles music and effects. |
| Text renders in a fallback font | The page loads two Google fonts; offline it falls back to system fonts, which is expected and still legible. |
| “That save file could not be read.” | The file is not a `.wsave` exported by this game, or is truncated. |
| A very slow machine | Settings → Battle speed → Instant, and Animation → Reduced. |

## 7. What is in this build

Eight towns, eight sigils, 151 Undermon across 83 evolution lines, four legendaries, 17 areas,
16 trainer/Warden fights plus the final boss, a field guide with habitat and evolution data, a
box for overflow catches, shops, menders, a journal, weather, a procedural soundtrack and a
settings screen.

Known gaps: the five newest towns are functional but visually plain; only the original four
interiors exist; the post-game is thin. See `KNOWN_ISSUES.md` and `TESTING.md` in the zip — the
testing file states exactly what has and has not been verified.
