# Handoff

Updated 2026-12-09 (v0.76.75). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.75

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow: 17 of 17.** Done. Last six: Chillbug, Frostcub, Veilpup, Swifttail, Dimmoth, Cloudpup.
- **Exes: 0.76.75**, Setup 122,635,559 bytes, Portable 111,656,491 bytes. They carry the 0.76.74 Cairn art,
  not this pass's fixes.
- **Next route: `foundry_yard` (The Foundry Yard), 22 species**, none drawn. `foundryPalette`, ash mood,
  encounterRate 0.16. **Not started.** Start it highest weight first, and pack first if the exes must carry
  the new art.
- **Weak at 1x, fix first:** Ashling (small flakes), Flurrit (faint coil), Chillbug (plates read as lines),
  Thistlevine (thin runner).
- **Pairs that read alike in Cairn:** Mothlet/Dimmoth (closest), Ashling/Flurrit, Chillbug/Hollowling,
  Frostcub/Snowlet, Sootclaw/Thistlevine.
- **`routeOne()` has a local `eyes(x, y, big, small)` closure and a `feet()` helper.** A branch placed after
  the narrowing of `spec.kind` never runs: new kinds go in the chain before `'jelly'`.
- **Capture notes:** few roamers, clear of the edges, never in a way that changes a player's save.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.
- Then the next route after it, same method.

