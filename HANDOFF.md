# Handoff

Updated 2026-12-09 (v0.76.76). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.76

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow: 17 of 17.** Done, and the four weak sprites and five pairs were fixed in 0.76.76.
- **The Foundry Yard: 10 of 22.** Drawn: Slagmaw, Charhide, Cindertail, Ashwarden, Loamling, Wickling,
  Cinderpup, Kindlet, Charco, Hearthbug. **Twelve left, all weight 2 except Emberling (3, already a hand-drawn
  starter): Obsidrake, Monolith, Capacitoad, Dynamo, Thundershrike, Voltmane, Arcwyrm, Glacierine,
  Rimecolossus, Umbrawraith, Nightwarden.**
- **Exes: 0.76.75.** They carry 0.76.74 art. **The next pass packs first.**
- **Weak at 1x, fix first:** Cindertail (tail is a line), Kindlet (reads as a pile), Charhide (plates read as
  lumps), Loamling (sprout too small).
- **Pairs that read alike in Foundry:** Charhide/Cinderpup (closest), Cindertail/Cinderpup,
  Loamling/Kindlet, Charco/Slagmaw.
- **`routeOne()` has a local `eyes(x, y, big, small)` closure and a `feet()` helper.** A branch placed after
  the narrowing of `spec.kind` never runs: new kinds go in the chain before `'jelly'`.
- **Capture notes:** few roamers, clear of the edges, never in a way that changes a player's save.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.
- Then the next route after it, same method.

