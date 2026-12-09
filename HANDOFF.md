# Handoff

Updated 2026-12-09 (v0.76.74). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.74

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow: 11 of 17.** Drawn: Mothlet, Driftwing, Ashling, Thistlevine, Kitewing, Sootclaw, Snowlet,
  Icikle, Flurrit, Shadeling, Hollowling. **Six left, highest weight first: Chillbug(3), Frostcub(3),
  Veilpup(3), Swifttail(3), Dimmoth(2), Cloudpup(2).**
- **Next route: `foundry_yard` (The Foundry Yard), 22 species**, none drawn. Its palette is `foundryPalette`
  with an ash mood.
- **Weak at 1x, fix first:** Ashling (small core), Flurrit (spiral too thin), Sootclaw (thin claws),
  Thistlevine (small head).
- **Pairs that read alike in Cairn:** Ashling/Flurrit (closest), Sootclaw/Hollowling, Mothlet/Driftwing,
  Thistlevine/Sootclaw.
- **No repack in 0.76.74** - the 0.76.73 exes are current. **The next pass starts with a pack.**
- **`routeOne()` has a local `eyes(x, y, big, small)` closure and a `feet()` helper.** A branch placed after
  the narrowing of `spec.kind` never runs: new kinds go in the chain before `'jelly'`.
- **Capture notes:** few roamers, clear of the edges, never in a way that changes a player's save.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.
- Then the next route after it, same method.

