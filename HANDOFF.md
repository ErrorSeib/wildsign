# Handoff

Updated 2026-12-09 (v0.76.80). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.80

- **Millrace Path: 29 of 29.** Done. **Slagmoor Road: 20 of 20.** Done. **Cairn Hollow: 17 of 17.** Done.
  **The Foundry Yard: 22 of 22.** Done. **The Ashgate: 18 of 18.** Done.
- **Exes: 0.76.79.** Setup 122,641,780 bytes, Portable 111,660,927 bytes. No pack in 0.76.80.
- **`the_slagworks` is NOT in the build.** The 20 notes are written (in `docs/releases/0.76.80.md` and the
  review folder). Two blockers: `npm test` asserts `DEX_COUNT === 151` and 20 more species made it 171; the
  map must be rectangular, have no unreachable floor, join every fence post, carry four trainers and not
  overlap another outdoor map on the world grid.
- **Next pass: land the Slagworks.** Needs one decision first: raise the dex target to 171, or fill the route
  with species that are already in the 151. Then the map: 30 wide tiles per row, walkable floor joined to the
  edges, four trainers, a free cell on the world grid, and a seam hedge that only one map draws.
- **Weak at 1x, fix first:** Dynamo (drum still a striped ball), Glacierine (facets merge to two values),
  Nocturne (arcs read at 4x only), Snowveil (middle flakes are noise), Aetherplume (head bigger than the
  plumes).
- **Pairs:** Swoopclaw/Warblewing are separated by size, colour and talons. Rimecliff now has no face.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next











- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.





- Then the next route after it, same method.











