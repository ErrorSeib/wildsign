# TESTING

What has actually been run, and what has only been assumed. Do not treat an unlisted item as
verified.

## Static checks (run every iteration)

| check | command | result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | clean (iteration 12) |
| Build | `npm run build` | clean, 266 kB js / 27 kB css |
| Species data | esbuild bundle of `creatures.ts` | 155 species, 151 dex, 83 lines, stages 83/53/15 |
| World reachability | python BFS over the shared grid | 2 479 tiles reachable, 0 unreachable objects |
| Smoke suite | `npm test` | 126 checks pass |

## Scripted browser checks (Playwright against the dev server)

- [x] Alder Hollow ↔ Millrace: four single steps, camera moves 64px per step, both zones
      drawn, no wipe.
- [x] Millrace ↔ Slagmoor Road: vertical seam, camera 256 → 320 → 384 px, no snap.
- [x] Slagmoor ↔ Cairn Hollow, Slagmoor ↔ Ashgate: continuous.
- [x] Rook's Workshop: still fades (`.zone-wipe` present) and centres.
- [x] Moor gate locked without `sigilHollow` (dialog shown, zone unchanged).
- [x] Moor gate open with `sigilHollow` (zone becomes `slagmoor_road`).
- [x] Cairn: first talk sets `foundCairn`, second explains the missing keepers.
- [x] Keeper encounter: dialogue → battle screen "Wild Sunder Lv 14".
- [x] Battle faint: "Wild Mossip fainted!" resolves to a win with an empty console.
- [x] Journal renders 8 aims, identical text to before the data refactor.
- [x] Ledge: down hops over it, up is refused.

## Verified this iteration

- [x] Fusion: `debugGrant('Sunder'|'Hush'|'Wander')` → `canFuseNow()` true → talking to the
      Cairn replaces all three with the Wildsign, sets `wildsignMade`, caught count rises.
- [x] Slagmoor doors: (4,4) → Brann's House with a fade, (6,6) → back to Slagmoor, (13,4) →
      Quarry Office.
- [x] Brann heals inside his house (dialog + `healParty`).

## Verified this iteration

- [x] Options tab renders with six tabs on one row at 1280×720 (screenshot `shots/options.png`).
- [x] Instant text speed: `say()` → `.dialog-text` shows the whole line on the next frame.
- [x] Reduced motion: `.frame` gains `reduced` after a toggle and loses it on toggle back.
- [x] Legacy saves with no `settings` block load with the defaults (asserted in `npm test`).

## Verified this iteration

- [x] Mood and weather render per zone: `.mood` + `.weather.motes|rain|ash` present in Alder
      Hollow, Slagmoor Road, Slagmoor and Cairn Hollow; computed styles show the gradient
      layers and running animation.
- [x] Weather is deliberately light — rain at 0.22 alpha reads as drizzle at 1:1
      (`shots/mood-moor-road.png`).
- [x] Display scaling: a 1366×768 window renders at 0.9375 and fills the screen
      (`shots/laptop-1366.png`), pixels still crisp.
- [x] Music module: theme switching and stop-on-null asserted in `npm test` (no AudioContext
      in node, so the notes themselves are not audio-tested).

## Verified this iteration

- [x] Ashgate refuses without `wildsignMade` (dialog, zone unchanged) and opens with it
      (warp lands in `foundry_yard`).
- [x] Foundry-warden Coyle: full battle won, `beat_coyle` and `sigilFoundry` set, ₽900 paid,
      summary includes the sigil lines, `sigilCount()` returns 2.
- [x] Camera coverage: nine positions including every map edge of the foundry, the ashgate
      north/south edges, cairn and millrace corners — the map fills the viewport at all of them.
- [x] Damage popup appears with the right number (`−9`, `−2`) on a hit.
- [x] Grass rustle element appears with the player's tile coordinates when stepping into grass.

## Verified this iteration

- [x] Map tab renders a 540×480 schematic with seven zone labels, the current zone outlined and
      the player dot on it (screenshot `shots/map.png`).

## Not yet tested (do not claim these work)

- [ ] The soundtrack by ear: correct pitches, tempo and whether it is pleasant. Only the
      state machine is tested.


- [ ] Catching a Keeper (the throw, the 3-device maths, the Keeper disappearing from the map).
- [ ] Evolution triggering in a real battle after a level-up.
- [ ] Shop purchase flow through the UI.
- [ ] Save/load across a page reload mid-battle.
- [ ] Triggering the battle-control hint toast on a first-ever battle.
- [ ] Long-session performance and memory.
- [ ] Any Android / desktop build.

## How to reproduce the automated checks

The browser scripts live in the chat history only; to re-run, start `npm run dev`, open the
preview, and drive the game with `localStorage` save patching (`wildsign-save-v1`, fields
`zone`, `x`, `y`, `dir`, `flags`) plus synthetic `keydown` events for the arrow keys, ` ` for
A, `x` for B, `1`-`4` for battle moves, `m` for the journal.
