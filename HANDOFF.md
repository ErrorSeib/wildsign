# Handoff

Updated 2026-11-29 (content session). Read `AGENTS.md` first.

## State

- Authoritative branch: **`development`**.
- Latest release: **`v0.69.0`** \u2014 development prerelease built from the
  `release: v0.69.0` commit. Verify the run id and asset set in
  `docs/DEVELOPMENT_LOG.md` before quoting them; the previous release
  (`v0.68.0`, run `46233426984`) is the last one with a full asset table.
- Since v0.68.0: eight field notes rewritten, ACT replies made per-action, a
  content gate added to `npm test`, and the browser smoke suite diagnosed and
  repaired (three defects, all in the harness, none in the game).
- Stack unchanged. No save key, roster id, zone, trainer or chapter was touched.

## Next three actions

1. **BL-006** \u2014 author a per-stage field note for the 80-odd species that still
   share their family's line, then tighten the content gate to forbid any
   duplicate at all. This is the last piece of E9.
2. **BL-007** \u2014 decide what blocks a tile. `blockedAt()` ignores zone
   `objects`; if the runtime does not, signs and NPCs are walk-through and the
   world is lying. Pin the answer with a test.
3. **BL-010/BL-011** \u2014 move ACT from flavour to effect: one act per species with
   an effect id, and the guard-down / reveal / delay / calm vocabulary.

## Blockers

- **Owner decision:** the working title's trademark exposure and the final name
  (see `NEEDS_USER.md`). Identifiers are frozen until then.
- **Owner decision:** whether `main` should become `development`'s target. The
  safe one-command merge is documented in `NEEDS_USER.md`.
- **Hardware:** audio mix, frame budget and human playtest need a person with a
  machine. They gate stable promotion, not prereleases.
- **Unsigned binaries:** Windows SmartScreen warns on first run (BL-083).
- **No local checkout in the agent environment.** The repository is private and
  the session has no credentials, so there is no `git clone`: every change is
  authored through the GitHub API against files read from the API, and every
  gate runs in CI. Never claim a gate passed unless a workflow run says so.

## How to release

Bump `version` in `package.json`, write `docs/releases/<version>.md`, push to
`development`. The workflow does the rest and refuses to publish twice for the
same tag.

To republish an existing version dispatch `release.yml` on `development` with
`force: true`. It rebuilds, re-uploads with `--clobber`, prunes anything the
build did not produce, and only goes green when the release contains exactly the
built files, their checksums match on download, and the tag points at the commit
it built.
