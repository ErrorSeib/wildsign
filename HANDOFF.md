# Handoff

Updated 2026-12-09 (v0.76.72). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.72

- **Millrace Path: 29 of 29** grass species, plus Boughbeast. Done.
- **Slagmoor Road: 20 of 20** hand drawn. Done. Last five: Coalit, Gneissel, Sootling, Basaltine, Scoria.
- **Basaltine** is a column cluster, not a round stone, because the duplicate audit scored it 0.872 against
  Monolith. Keep the upright plan.
- **Pairs that still read alike** at 1x, from viewing the row: Creepcap/Mossip (closest), Zaplet/Thistlewick,
  Pebblit/Coilit, and weakly Gneissel/Cobblet.
- **No pack in 0.76.72** - the 0.76.71 exes are current. **The next pass starts with a pack.**
- **`spritesheet.ts`** names a long group `first-to-last-<count>`; 30 entries render in one strip.
- **Capture recipe:** playwright, `game.zoneId = '<zone>'` (the zone lives on the store), roamers on walkable
  tiles, screenshot; a labelled row is HTML over the spritesheet PNG, plus a strip of name captions.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- Finish Slagmoor Road (five species), then the row and the in-world frame for the whole zone.
- Then the next route after it, same method.

