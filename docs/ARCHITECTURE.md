# Architecture

## Decision: retain React + TypeScript + Vite + Electron

Recorded 2026-11-29. Supersedes any earlier migration discussion.

### Why

1. The bottleneck is authored content, not rendering. A rewrite would spend the
   remaining budget re-implementing a working game.
2. Turn logic is pure TypeScript and runs under Node, so the campaign, trainer
   coverage and battle rules are testable headlessly. That is the property a
   content-heavy RPG needs most.
3. One bundle, one origin (`app://`), no asset manifest split between web and
desktop.
4. Saves are plain JSON in `localStorage` inside Electron's user-data dir, with
   `.wsave` export. Portable and debuggable.

### Migration triggers (revisit only if one is met)

- Sustained frame-budget misses on the minimum target machine after profiling.
- A design that requires real-time physics or networking.
- `src/` growing past ~40% renderer/UI by line count.

None are close at v0.68.0.

## Shape

```
src/
  game/        pure logic: creatures, zones, acts, battle, campaign, journal,
               legendaries, save, music, sfx
  ui/          React components: battle, menus, overlays
  main.tsx     bootstrap
src/game/creatureArt.ts    procedural sprite tables (scaffolding)
src/game/lowPolyMap.ts     tileset geometry
src/game/store.ts          the single state store
src/ui/MenuOverlay.tsx     the largest UI surface
```

The `game/` layer must stay free of DOM access so it keeps running in Node
tests. UI reads state and dispatches intents; it does not own rules.

## Data flow

```
input -> intent -> store reducer -> game/ rules -> new state -> React render
                                   -> save writer (autosave/manual)
```

Rules that mutate state live in `src/game/`. Anything that needs `window`
belongs in `ui/` or the Electron bridge.

## Save format

- Keys: `wildsign-save-v2:auto`, `wildsign-save-v2:slot1..3`.
- Prefs: `wildsign-prefs-v1`.
- Export: `.wsave` JSON.
- Migrations must be additive and idempotent. A save written by any released
  version must load in the current build. This is a testable invariant, not a
  hope.

## Desktop shell

- Electron 45.x, electron-builder 26.x, `asar: true`, `npmRebuild: false`.
- Targets (`electron-builder.yml`): Windows NSIS installer, Windows portable,
  Windows ZIP, Linux AppImage, Linux tar.gz.
- Artifacts are unsigned. There is no auto-updater; distribution is manual
  download from Releases.

## Bundle budget

- **Current (v0.76.23): 677,383 bytes** against the 600 kB contract — over by
  76 kB. Advisory limit 540 kB in `vite.config.ts`; the build warns, it does not
  fail.
- Contract: keep the shipped renderer under 600 kB. The advisory is a tripwire,
  not a cap; raising the limit is allowed only with a measured reason in the
  same commit.
- No code splitting yet: the game is one continuous session and a spurious
  network fetch in a desktop app is worse than 40 kB.

### Where the bytes are (measured 0.76.23)

Measured with an experimental chunk-per-module build, minified; the table is
what is left after minification, not source size.

| step | bytes |
| --- | --- |
| 0.76.23 build (this pass's code included) | 677,383 |
| 0.76.22 build, esbuild, ES2020 | 675,898 |
| terser + ES2022 | 672,873 (−3.0 kB) |
| esbuild + ESNext target | 674,979 (−0.9 kB) |
| duplicated string literals ≥ 40 chars | 739 (total) |

| module | kB |
| --- | --- |
| React + app shell (vendor) | 145 |
| `game/creatureArt` | 113 |
| `game/zones` | 48 |
| `game/store` | 48 |
| `game/creatures` | 30 |
| `game/north` | 25 |
| `game/interiors` | 24 |
| `ui/MenuOverlay` | 22 |
| `ui/lowPolyMap` | 20 |
| `game/act` | 18 |
| `game/moves` | 16 |
| `ui/BattleView` | 16 |
| `game/acts/*` (eight files) | 48 |
| everything else | ~100 |

Minification is exhausted: 3.9 kB across both levers. The rest is authored
content — prose, zone maps, the procedural art generator — so the next step is a
**decision**, not a technique. The three candidates, with their cost:

1. **Cut content.** The only thing that moves the number directly, and the only
   one that costs the player something.
2. **Lazy-load a screen** (battle, menus). Saves boot bytes by fetching at the
   moment the screen opens — a disk/network stall exactly at the frame
   `docs/PERFORMANCE.md` §4 spent a pass removing.
3. **Split the boot into two files.** Both are still loaded at boot, so no byte
   stops being shipped; it only moves the number under a per-file limit.

Until one is chosen, treat 600 kB as **breached and known**, not as met.

## Boundaries to preserve

- `game/` never imports React.
- No new runtime dependency in the renderer without a plan entry.
- `electron/` stays a thin shell: window creation, menu, file dialogs.
- Release tooling lives in `scripts/` and is runnable locally.
