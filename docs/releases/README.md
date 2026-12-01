# Release notes

One file per published version: `docs/releases/<version>.md`, where `<version>`
is the value in `package.json` without the `v`.

`.github/workflows/release.yml` publishes whatever this file contains, so it is
the release page — write it for a player, not for a git log.

## What a note should cover

1. **What this build is**, in one paragraph, assuming the reader has never
   played.
2. **What changed** since the previous published version. Link to
   `CHANGELOG.md` for depth instead of copying it.
3. **Downloads** — only if the asset set changed; the generated footer already
   lists every file.
4. **Limitations** — state what was not verified. Unsigned binaries, no human
   playtest, no audio review. Never imply a build was played when it was not.
5. **Save compatibility** — say plainly whether existing saves load.

## Rules

- The filename must match `package.json` exactly, or the release job fails on
  purpose rather than publishing a build with no notes.
- Do not mark a release stable from here; `prerelease: true` is set by the
  workflow and stable promotion is an owner decision.
- `CHANGELOG.md` and this directory both carry history. The changelog is the
  one-line-per-version ledger gated by `npm run changelog:check` (newest heading
  must equal `package.json`); this file is the player-facing release page, and
  the workflow appends the download table, the verify block and the saves
  section to it.
