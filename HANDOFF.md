# Handoff

Updated 2026-12-09 (v0.76.78). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.78

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow: 17 of 17.** Done.
- **The Foundry Yard: 22 of 22.** Done.
- **The Ashgate: 6 of 18.** Warblewing, Swoopclaw, Staticub, Pylonlet, Joulet and Glacierine are drawn.
  **Next: Snowveil, Permafrost, Sablet, Grimlet, Nocturne, Aetherplume**, then repack.
- **Exes: 0.76.77.** Setup 122,639,726 bytes, Portable 111,640,716 bytes. No pack in 0.76.78.
- **`Glaciern` is now `Rimecliff`.** It was a separate Frost species (a cliff face), not a typo of
  `Glacierine`. Its id is unchanged. `Glacierine` was added to the Ashgate table, so the zone is 18, not 17.
- **Weak at 1x, fix first:** Dynamo (coil bands merge), Glacierine (facets faint at 1x), Arcwyrm (small head,
  thin spine), Charhide (three slabs merge into one bar), Umbrawraith (skirt is a black cone).
- **Pairs that read alike in the Ashgate:** Warblewing/Swoopclaw (closest), Joulet/Staticub,
  Glacierine/Rimecolossus.
- **Ashgate mood:** `moorPalette` with tint `#d29a72` at alpha 0.15 and `weather: 'ash'`.
- **`routeOne()` has a local `eyes(x, y, big, small)` closure and a `feet()` helper.** New kinds go in the
  chain before `'jelly'`, and every new kind needs a `RouteKind` member and a `ROUTE_HAND` row.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next











- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.





- Then the next route after it, same method.











