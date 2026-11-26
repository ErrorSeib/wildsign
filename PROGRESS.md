# PROGRESS

Last updated: v0.12.0 (eight-town pre-release).

## Where the game is now

One run, eight towns, eight sigils, a final boss. `npm run play` proves it end to end: starter →
Juno → Hollow sigil → Millrace → Slagmoor → Cairn Hollow → the three Keepers → the Wildsign →
Ashgate → Foundry Yard → counting room → **north road → Bellwether, Saltmarch, Coppervale,
Highfen, Thornhollow → Vesper Keep → Provost Aurel Vane → chapter two ends**, `sigils 8 / 8`.

Every town sells 18 kinds, mends a party, has people to talk to, a hidden cache and a Warden
gating the next road. The bot now asserts the shop and the mender in each new town for real
(damage a creature, pay the mender, check it is whole).

Pre-release **v0.12.0-pre.1** is on GitHub with a CI-built zip of source + `dist/`; the source
history is on branch `freebuff/b41d45a065e6e4fc70ab34ee`.

## Where the game was at v0.8.0

Playable from the title screen to an ending, and now proven so by a bot rather than by hand:

1. Title → character creator → Alder Hollow.
2. Rook's Workshop: three-way starter choice (+ a secret fourth if the millrace hatch was
   found first).
3. Juno outside; beating her and returning to Rook grants the Hollow Sigil, a Warden Seal and
   opens the road.
4. Millrace Path: trainers Mira and Tam, grass gauntlets, one-way ledge, stream and bridge.
5. Slagmoor Road: switchback route, scree, summit cairn with Holloway, **Hush** at the summit.
6. Slagmoor: quarry town, second mender, shop that now sells every tuned device, fenced
   stack-yard, terrace, five NPCs.
7. Cairn Hollow: **Sunder**, the Cairn (fusion), Pilgrim Mab, three-hollow stone.
8. The Ashgate: Gate-warden Serle, **Wander**, barred frontier.
9. Fuse the three keepers at the Cairn → the Wildsign lifts the bar.
10. The Foundry Yard: Coyle, forge-mender, prentice, caches.
11. **The Counting Room**: Cassiel, the ledger, and the choice that ends chapter one.

That is the whole of the built content, start to finish, in one command: `npm run play`.

## Numbers

- Species 155 total: 151 in the guide + Sunder, Hush, Wander, Wildsign.
- 83 evolution lines: 15 three-stage, 38 two-stage, 30 single-stage.
- 8 types, 8 capture devices (all purchasable), 3 healing tiers.
- 11 zones (2 towns, 5 routes, 4 interiors), two sigils, one fusion payoff, one ending.

## What was completed this session (see CHANGELOG for the full list)

- Zone widening, authored tile vocabulary, seamless outdoor world.
- Journal aims extracted to data with chapters; chapter three added for the counting room.
- Moor region built out and gated; keepers made catchable by design rather than by luck.
- Atmosphere, soundtrack, map tab, options tab, battle juice.
- **End-to-end playthrough bot** and the six defects it found on its first runs.

## Immediate next work

1. Sigils three through eight, one Warden house each (the story names eight; two exist).
2. A repeatable source of money — the economy is finite and the ending needs orbs.
3. Save slots (the save layer still assumes one).
4. Profile `WorldView` during a camera pan; memoise tile layers per zone.
5. Chapter two content beyond the counting room.

## How to resume

```bash
npm ci
npm run build      # tsc --noEmit && vite build
npm test           # 181 headless checks
npm run play       # full playthrough, exits non-zero if the game cannot be finished
npm run dev        # http://localhost:3000
```

Read `GOAL.md`, then `TODO.md`. Check `git log --oneline | head` for the last checkpoint.

## v0.9.0 — battle pacing, and a guide worth opening

- **Battle speed** (Normal / Fast / Instant) in Settings, persisted per machine. Line delay is
  `620 / battleSpeed` ms, read when a queue starts.
- **Field guide rebuilt**: all 151 entries always listed (numbered `???` for unseen), habitat
  and evolution for caught species, and All / Caught / Missing filters with live counts.
  Habitats come from the zone tables at load, so they cannot drift from the encounter data.
- Checks: `tsc` clean, 258 smoke checks, build 294.3 kB, browser check of 151 cards / filters /
  habitat text at 1440×900.

## v0.9.1 — runs can leave the browser

- Settings → Save file: **Download run** (a `wildsign-<name>.wsave` text file) and **Load a
  run** (file picker). Exported text is `WILDSIGN1:` + base64 JSON; import validates version,
  party/box/bag and zone before replacing anything, then saves and reopens the world.
- Verified in the browser through the real controls: download event fires, loading the file
  restores money over a changed value, junk is refused with the current run untouched.
- `tsc` clean, 258 smoke checks, build 296.2 kB.

## v0.10.0 — the roads get busier

- Trainers 5 → **10**: Millrace Path now has Wat and Pell, Slagmoor Road has Hedge and Sarn,
  the Ashgate has Merrit; all with route-appropriate teams, written intros and purses.
- **Rematches** after the Wildsign is made: +6 levels, 1.6x purse, offered through the dialog
  choice UI when talking to a beaten trainer.
- Level-ups now name the move that fell out of the four-slot set (`droppedMoves`).
- Checks: 267 smoke checks, build 300.0 kB, `play` and `play:full` complete, rematch verified
  in the browser (Mira 5 → 11, ₽480).

## v0.10.1 — the survey pays

- First catch of a species pays ₽40 + 6×level and names the guide entry in the battle log.
- Guide milestones at 25/50/100/151 pay ₽600/1,500/3,500/9,000 once each, stored as flags.
- Catches save immediately. Duplicates pay nothing (verified).

## v0.11.0 — Poketales: Undermon

- Rebranded the title screen, browser tab and README to **Poketales: Undermon**.
- All player-facing uses of “creature” now say **Undermon**, with grammar fixed by hand.
- The Wildsign stays as the legendary's name; storage keys and filenames are unchanged so old
  saves and `.wsave` exports still load.

## v0.12.0 — the northern reach

- Six new towns (Bellwether, Saltmarch, Coppervale, Highfen, Thornhollow, Vesper Keep), each
  with shop, mender, three NPCs, a sign, a cache, encounters and a Warden.
- Sigil loop: five new sigils gate the road north; the Provost holds the eighth.
- Final boss: Aurel Vane, six creatures L24-27, ending dialogue for chapter two.
- Journal stage four; Foundry north road gated on `endingChapterOne`.
- `npm run play` now proves the whole game: 8/8 sigils, Provost beaten, no failures.
- 368 smoke checks; build clean.
