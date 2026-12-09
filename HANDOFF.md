# Handoff

Updated 2026-12-09 (v0.76.71). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.71

- **Millrace Path: 29 of 29** grass species hand drawn, plus Boughbeast. Done.
- **Slagmoor Road** (`slagmoor_road`) is the next route: 20 lines in its grass table, nine already drawn
  from Route 1. Six drawn in 0.76.71 (Gritling, Cobblet, Flintlet, Marlbug, Quarrycub, Battic). **Five left:
  Coalit(5), Gneissel(3), Sootling(3), Basaltine(2), Scoria(2)** - Coalit is the biggest of the five.
- **Fluffin / Chirpet / Pipwing / Rootling / Mossip / Sunbloom** were fixed in 0.76.71; before and after are
  in `wildsign-review/art-0.76.71`.
- **`spritesheet.ts`** now names a long group `first-to-last-<count>`; the 30-species strip works, so the
  151-species dex will render in one call.
- **Capture recipe:** playwright, `game.zoneId = '<zone>'` (the zone lives on the store), roamers on walkable
  tiles, screenshot; a labelled row is HTML over the spritesheet PNG.
- **Driver recipe:** click the console input, then Enter as its own key press with a real scan code; the
  mouse wheel scrolls the party panel. `warp` works in the release build.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.
- Then the next route after it, same method.

