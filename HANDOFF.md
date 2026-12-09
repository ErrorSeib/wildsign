# Handoff

Updated 2026-12-09 (v0.76.77). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.77

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow: 17 of 17.** Done.
- **The Foundry Yard: 22 of 22.** Done. Twenty-one in the route table plus Emberling as a starter. Monolith
  is one tall cut stone, not Basaltine's columns.
- **Exes: 0.76.77.** Setup 122,639,726 bytes, Portable 111,640,716 bytes. They carry the 0.76.76 Foundry art,
  not this pass's fixes.
- **Next route: `ashgate`, 17 species.** Five already drawn (Slagmaw, Thistlevine, Loamling, Ashwarden,
  Charhide), so **12 are new**: Warblewing, Swoopclaw, Staticub, Pylonlet, Joulet, Glaciern, Snowveil,
  Permafrost, Sablet, Grimlet, Nocturne, Aetherplume. Note `Glaciern` is spelled that way in `zones.ts`.
- **Weak at 1x, fix first:** Arcwyrm (segments read as beads), Glacierine (facets merge), Kindlet (small),
  Charhide (plates still lumpy).
- **Pairs that read alike in Foundry:** Charhide/Cinderpup (closest), Cindertail/Kindlet, Charco/Monolith,
  Glacierine/Rimecolossus, Umbrawraith/Slagmaw, Dynamo/Charco.
- **`routeOne()` has a local `eyes(x, y, big, small)` closure and a `feet()` helper.** A branch placed after
  the narrowing of `spec.kind` never runs: new kinds go in the chain before `'jelly'`.
- **Capture notes:** few roamers, clear of the edges, never in a way that changes a player's save.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next











- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.





- Then the next route after it, same method.











