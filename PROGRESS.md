# PROGRESS

Last updated: iteration 18 (autonomous session 1).

## Where the game is

Playable from title screen to the moor and back:

1. Title → character creator → Alder Hollow.
2. Rook's Workshop: three-way starter choice (+ a secret fourth if the millrace hatch was
   found first).
3. Juno outside; beating her and returning to Rook grants the Hollow Sigil and opens the road.
4. Millrace Path: trainers Mira and Tam, grass gauntlets, one-way ledge, stream and bridge.
5. Slagmoor Road: switchback route, scree, summit cairn with Holloway.
6. Slagmoor: quarry town, second mender, shop, fenced stack-yard, terrace, five NPCs.
7. Cairn Hollow: the Cairn (fusion), Pilgrim Mab, three-hollow stone.
8. The Ashgate: Gate-warden Serle, barred frontier, Warden at the gate.

Three Keepers stand as static encounters (Sunder 14, Hush 13, Wander 16). With all three in
the party or box, the Cairn fuses them into the Wildsign.

## Numbers

- Species 155 total: 151 in the guide + Sunder, Hush, Wander, Wildsign.
- 83 evolution lines: 15 three-stage, 38 two-stage, 30 single-stage.
- 8 types, 8 capture devices, 3 healing tiers.
- 10 zones (2 towns, 5 routes, 3 interiors), two sigils, one fusion payoff.

## What was completed this session (see CHANGELOG for the full list)

- Zone widening, authored tile vocabulary, seamless outdoor world.
- Journal aims extracted to data with chapters.
- Battle sounds raised as engine events.
- Moor region built out (Slagmoor, Cairn Hollow, Ashgate) and Keepers made catchable.
- Story gate on the moor road; keeper levels rebalanced; first-time hints.

## Immediate next work

1. Cassiel's counting-room — the foundry interior the last two iterations have been setting up.
2. Sigils three through eight, one Warden house each.
3. Save slots (the save layer still assumes one).
4. Profile `WorldView` during a camera pan; memoise tile layers per zone.
2. A third settlement / the foundry beyond the Ashgate.
3. Save slots (the Options tab has room for it; the save layer assumes one slot today).
4. Second and third sigils — the world has one of its eight.

## How to resume

```bash
npm ci
npm run build      # tsc --noEmit && vite build
npm run dev        # http://localhost:3000
```

Read `GOAL.md`, then `TODO.md`. Check `git log --oneline | head` for the last checkpoint.
