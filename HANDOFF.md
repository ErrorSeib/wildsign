# Handoff

Updated 2026-12-09 (v0.76.79). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.79

- **Millrace Path: 29 of 29.** Done.
- **Slagmoor Road: 20 of 20.** Done.
- **Cairn Hollow: 17 of 17.** Done.
- **The Foundry Yard: 22 of 22.** Done.
- **The Ashgate: 18 of 18.** Done. The last six were Snowveil, Permafrost, Sablet, Grimlet, Nocturne and
  Aetherplume.
- **Exes: 0.76.79.** Setup 122,641,780 bytes, Portable 111,660,927 bytes. They carry the Ashgate art. The
  packaged console warped to `ashgate` and the party frame shows Warblewing and Snowveil with their notes.
- **No route follows the Ashgate.** `ashgate` is the last `kind: 'route'` zone in `zones.ts`. The next zone in
  the file is `brann_house` (Quarry Office), an interior with no encounters. The next art job is a new route.
- **`Rimecliff` and `Glacierine` stay two species.** Rimecliff is the cliff face, Glacierine the ice beast.
  The Ashgate stays at 18.
- **Weak at 1x, fix first:** Dynamo (still a striped drum, crank is one pixel), Glacierine (plain box body),
  Nocturne (sound rings are three dots), Snowveil (sparse flakes), Aetherplume (plumes are thin lines).
- **Pairs that read alike in the Ashgate:** Warblewing/Swoopclaw (closest), Glacierine/Rimecliff,
  Permafrost/Glacierine, Charhide/Slagmaw, Sablet/Umbrawraith, Grimlet/Ashwarden.
- **Ashgate mood:** `moorPalette` with tint `#d29a72` at alpha 0.15 and `weather: 'ash'`.
- **`routeOne()` has a local `eyes(x, y, big, small)` closure and a `feet()` helper.** New kinds go in the
  chain before `'jelly'`, and every new kind needs a `RouteKind` member and a `ROUTE_HAND` row.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`;
  pack after the gates, then prove it on the packaged window.

## Next











- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.





- Then the next route after it, same method.











