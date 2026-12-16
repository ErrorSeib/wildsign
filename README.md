# Wildsign

A creature-collecting RPG set in Vespera: 151 creatures, 4 legendaries, eight
types, 36 trainers, eight sigil holds and a five-chapter story with a
Lv. 100 campaign. React + TypeScript + Vite in an Electron shell.

> **Status: prerelease.** Playable start to finish. Not feature
> complete in the sense that matters — the world and the creatures are still
> being authored. See [`ROADMAP.md`](ROADMAP.md) for what is next and
> [`docs/MASTER_PLAN.md`](docs/MASTER_PLAN.md) for the plan behind it.

## Download

Every build is published as a GitHub prerelease with checksums:

- **Windows** — installer (`.exe`), portable executable, ZIP
- **Linux** — AppImage, `tar.gz`
- **Reference** — source archive and `SHA256SUMS.txt`

Open [Releases](../../releases) and take the newest `v*` prerelease. Verify a
download with:

```bash
sha256sum -c SHA256SUMS.txt
```

Installing details, save locations and troubleshooting:
[`INSTALL.md`](INSTALL.md).

Saves: installed Windows builds use `%APPDATA%\Wildsign` (Linux `~/.config/Wildsign`), portable Windows builds use `WildsignData` beside the exe, and the browser build uses this site's browser storage.

## Run from source

Requires Node 22+.

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build      # production renderer into dist/
npm run package:win    # Windows artifacts into release/desktop
npm run package:linux  # Linux artifacts into release/desktop
```

## Test

```bash
npx tsc --noEmit
npm test
npm run battle:pass
npm run play
npm run play:trainers
npm run test:text
npm run build
```

`npm run test:browser` drives the real thing in Chromium (title screen to
journal) and needs `npx playwright install --with-deps chromium`.

## Working in this repository

**`main` is the only branch and the authoritative one.** Every commit, tag and
release comes from it. Read [`AGENTS.md`](AGENTS.md) before making changes: it
holds the authorization, the invariants (saves, roster, progression) and the
release contract.

| If you want… | Read |
| --- | --- |
| the design plan | [`docs/MASTER_PLAN.md`](docs/MASTER_PLAN.md) |
| the ordered next work | [`ROADMAP.md`](ROADMAP.md) |
| the backlog with stable ids | [`docs/BACKLOG.md`](docs/BACKLOG.md) |
| the quality bar | [`docs/QUALITY_STANDARDS.md`](docs/QUALITY_STANDARDS.md) |
| the test contract | [`docs/TESTING_STANDARDS.md`](docs/TESTING_STANDARDS.md) |
| why the stack is what it is | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| the documentation map | [`docs/README.md`](docs/README.md) |
| the session handoff | [`HANDOFF.md`](HANDOFF.md) |

## Naming

The game is **Wildsign**. The old working title was retired because it sat close
to two well-known marks. One identifier keeps the pre-rename name on purpose:
`com.kidseib.poketalesundermon` is the app id that makes an upgrade replace the
old install instead of sitting beside it. The save keys (`wildsign-save-v2:*`)
already matched the new name and did not change. Details:
[`NEEDS_USER.md`](NEEDS_USER.md).

## Licence

© 2026 kidseib. The source is under the MIT licence in [`LICENSE`](LICENSE).
