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

- Current: ~546 kB renderer, advisory limit 540 kB in `vite.config.ts`.
- Contract: keep the shipped renderer under 600 kB. The advisory is a tripwire,
  not a cap; raising the limit is allowed only with a measured reason in the
  same commit.
- No code splitting yet: the game is one continuous session and a spurious
  network fetch in a desktop app is worse than 40 kB.

## Boundaries to preserve

- `game/` never imports React.
- No new runtime dependency in the renderer without a plan entry.
- `electron/` stays a thin shell: window creation, menu, file dialogs.
- Release tooling lives in `scripts/` and is runnable locally.
