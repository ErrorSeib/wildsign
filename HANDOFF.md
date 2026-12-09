# Handoff

Updated 2026-12-09 (v0.76.73). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.73

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow** (`cairn_hollow`) is the next route: 17 species, none drawn before. Three drawn in
  0.76.73 (Mothlet 16, Driftwing 14, Ashling 12). **Fourteen left, highest weight first: Thistlevine(10),
  Kitewing(8), Sootclaw(6), Snowlet(5), Icikle(4), Flurrit(4), Shadeling(4), Hollowling(4), Chillbug(3),
  Frostcub(3), Veilpup(3), Swifttail(3), Dimmoth(2), Cloudpup(2).**
- **Pairs that still read alike** at 1x: Fluffin/Sootling (closest across routes), Pebblit/Cobblet,
  Driftling/Sootling; inside Millrace: Mossip/Acorny, Petalpuff/Fluffin, Stalklet/Vinesque.
- **`routeOne()` has a local `eyes(x, y, big, small)` closure** and a `feet()` helper; a branch that sits
  after the narrowing of `spec.kind` never runs, so new kinds go in the chain before `'jelly'`.
- **Capture notes:** place few roamers, clear of the edges, and never in a way that changes a player's save.
- **`spritesheet.ts`** names a long group `first-to-last-<count>`; 29 entries render in one strip.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.
- Then the next route after it, same method.

