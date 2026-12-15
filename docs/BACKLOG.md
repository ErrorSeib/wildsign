# Backlog

Stable IDs. Never renumber; close and add. Priority: P0 blocks a release, P1 is
the current milestone, P2 next, P3 later.

## M2 — content honesty

- ~~**BL-001** `Kitewing`/`Stormcrow` ship with empty flavour text.~~ Closed
  v0.69.0.
- ~~**BL-002** Seven species reuse another species' flavour verbatim.~~ Closed
  v0.69.0.
- ~~**BL-003** Add a test that fails on any duplicate or empty flavour string.~~
  Closed v0.69.0 — `scripts/content-audit.ts`, run by `npm test`.
- ~~**BL-004** Give every species exactly one behaviour line used in the wild.~~
  Closed v0.76.0 — `wildFieldNote(sp)` feeds every wild battle intro.
- ~~**BL-005** Renumber `KNOWN_ISSUES.md` to `KI-###` and cross-reference here.~~
  Closed v0.76.7 — every open item is `KI-001`…`KI-018` with no duplicate
  numbers, and fixed items live under "Resolved".
- ~~**BL-006** Author a distinct field note for every evolutionary stage.~~
  Closed v0.76.0 — 53 families staged, 0 of 151 shared, 155 distinct notes.
- ~~**BL-007** One rule, two implementations.~~ Closed v0.72.0 — `blockedAt()`
  owns collisions and `collision:pass` walks every approach.
- ~~**BL-088** The first objective is behind a wall of scenery.~~ Closed
  v0.70.0.

## M3 — combat decisions

- ~~**BL-010** Species ACT with an effect id.~~ Closed v0.70.0.
- ~~**BL-011** Effect vocabulary.~~ Closed v0.70.0 — eight effects, 137 species.
- ~~**BL-012** Battle UI shows the ACT and its effect.~~ Closed v0.70.0.
- **BL-013** Mercy conditions on named trainers (P2). Wild Mercy works; a named
  trainer has no condition that ends the fight without a KO.
- ~~**BL-014** Log line for every ACT.~~ Closed v0.69.0.
- **BL-015** Measure wild battle length against the 3–6 turn budget (P1). The
  balance claim is still unmeasured.

## M4 — world density

- ~~**BL-020** Three optional areas with a reason to visit.~~ Closed v0.76.0.
- ~~**BL-025** Every visible facade door is a real place.~~ Closed v0.76.2.
- **BL-021** Six journal-backed side quests (P2).
- **BL-022** Interactive objects with persisted state (P2).
- **BL-023** Two approaches into each of the first three holds (P2).
- **BL-024** Earned fast travel between discovered holds (P2).

## M5 — art pass 1

- **BL-030** Lock the master palette and document it (P2).
- **BL-031** Author 20 flagship species end to end (P2).
- **BL-032** Silhouette test for all 155 (P2).
- **BL-033** Authoring guide update in `creature-art.md` (P2).
- **BL-034** A cry per species from the existing synth primitives (P2).

## M6 — boss scenes

- **BL-040** Phase framework for Warden fights (P2).
- **BL-041** Rewrite eight Warden encounters as scenes (P2).
- **BL-042** Unique arena framing per hold (P2).

## M7 — story pass

- **BL-050** Want/fear sheet for all 36 trainers (P3).
- **BL-051** Rival encounters as character beats (P3).
- **BL-052** Record choices; reference them two chapters later (P3).
- **BL-053** Legendaries as characters with a position (P3).

## M8 — audio

- **BL-060** Reactive battle music (P3).
- **BL-063** Ambient bed per biome (P3).
- **BL-064** Mix options persisted in prefs (P3).

## M9 — replay

- ~~**BL-071** Rematch tiers with new lines.~~ Closed — five-tier ladder, +3
  levels and +35% purse per tier.
- **BL-070** Route divergence at the midpoint (P3).
- **BL-072** Post-game collection goals (P3).

## M10 — mobile (current, P1)

- ~~**BL-091** The title screen and credits still print the retired working
  title.~~ Closed v0.76.7 — both read WILDSIGN, and `content-audit` fails any
  `src/ui/*.tsx` that prints `POKETALES`.
- ~~**BL-092** The on-screen pad only stepped once per click: no hold-to-walk,
  no multitouch, no touch-action.~~ Closed v0.76.7 — the pad feeds the shared
  `WalkInput` clock, one hold per pointer, pointer capture, coarse-pointer sizes.
- ~~**BL-093** Responsive stage and compact layout.~~ Closed v0.76.23 — the phone
  board, the stacked menus, the battle sheet and 216-screen text QA landed in
  0.76.12–0.76.17; 0.76.23 closed the last gap by keying the phone CSS on the
  board switch (659/408 px) instead of 480 px, so a 560×882 tablet gets the
  phone layouts rather than the desktop card at 0.281. What remains is a human
  session on a phone (see `HANDOFF.md`), not code.
- **BL-094** Android distribution (**in progress, 0.76.23**). Capacitor 7 shell,
  `android/` project, app icons at every density, `npm run android:apk`, and a
  5.44 MB debug APK that builds. Desktop (NSIS + portable + Linux) is untouched.
  **0.76.25**: the hardware back button no longer quits — `@capacitor/app` is
  imported lazily in `src/main.tsx` and back runs the game's own cancel action
  (or minimises the app when nothing is open); measured, its chunk loads on
  Android only. Open: **it has never been launched** (no device, no emulator on
  this machine, so the button is unverified) and release signing is the owner's
  call (BL-083).
- **BL-095** Field guide windowing (**closed 0.76.25, measured**). Re-measured
  before rewriting anything: `npm run perf:budget` puts the field guide at
  **56 FPS while wheel-scrolling** — median 18 ms, p95 18.1, max 18.2, **0 frames
  over 20 ms** — with an 89.5 ms open. The 29 FPS in the original report was from
  before 0.76.19's idle fill of twelve shelves plus `content-visibility` on the
  cards; there is nothing left for virtualisation to buy on this machine.
  Reopen only with a trace that shows a missed frame, and note the open-frame
  number moves between runs (69.7–89.5 ms) with machine state.
- **BL-096** Reconcile the renderer bundle contract (P1, **measured 0.76.23**).
  **677,383 bytes** against the 600 kB contract. Measured, not guessed: terser +
  ES2022 saves 3.0 kB, ESNext target 0.9 kB, duplicated literals are 739 bytes.
  The weight is content — React 145 kB, `creatureArt` 113, `zones` 48, `store`
  48, `creatures` 30, `north` 25, `interiors` 24, menus 22, `lowPolyMap` 20,
  `act` 18, eight `acts/*` 48 together. The 76 kB therefore needs a **decision**,
  not a technique: (a) cut content, (b) lazy-load a screen — a fetch at the
  moment a battle starts, the stall class `docs/PERFORMANCE.md` fights, or
  (c) split the boot into two files, which changes no shipped byte and is a
  number trick. Table in `docs/ARCHITECTURE.md`.

## Engineering

- **BL-080** Keep the release pipeline green; fix red within one session.
- **BL-081** Save fixture test across releases.
- **BL-082** Measure the frame budget on real hardware.
- **BL-083** Investigate code signing (owner/cost decision).
- **BL-084** Docs: keep the map in `docs/README.md` accurate.
- ~~**BL-090** A source push that changes `src/` but not the version runs no
  gates.~~ Closed — `.github/workflows/gates.yml` runs the full gate list on
  every source push, and `gate:parity` fails if it and `release.yml` drift.

## Side quests

- **BL-034** The first side-quest chain: Merrit’s kettle (done in 0.76.214).
  - Giver: Old Merrit, Alder Hollow square. Helper: Pip, west millrace. Fight: Pell, millrace mill.
  - Step 1 `questKettleHeard`: Merrit says his kettle is gone and names Pip by the west millrace.
  - Step 2 `questKettleAsked`: Pip says Pell carried it to the mill, east side of the square, and to ask Pell.
  - Step 3 `questKettleFought`: talking to Pell at step 2 starts the chain fight; a win sets it, a loss does not.
  - Reward: one Quiet Leaf, once (`questKettleClaimed`), plus the keepsake flag `questKettleDone`.
  - Data: `src/game/sidequest.ts`. Flags: `questKettle*` in the save. Journal: chapter `side-quests` in
    `src/game/journal.ts`. Store glue: `talkQuest`, `startQuestFight` and the win hook in `store.ts`.
  - Tests: two blocks in `scripts/act-pass.ts` (full chain; lost fight and second claim).

- **BL-035** The second side-quest chain: Odda’s count (done in 0.76.215). It proves the chain list repeats.
  - Giver: Foreman Odda, the Slagmoor yard (`slagmoor`), a person already written there.
  - Step 1 `questLedgerCounted`: Odda says half the stacks are down and asks for a count.
  - Step 2 `questLedgerTold`: the player reports the count; the reward is handed over in the same talk.
  - Reward: one Dry Press-Board, once (`questLedgerClaimed`), plus the keepsake flag `questLedgerDone`.
  - No fight, no helper. Data: `LEDGER_QUEST` in `src/game/sidequest.ts`; journal goals in the `side-quests` chapter.
  - Tests: the two-step run and the second claim, plus the line-length and flag-ownership test in `scripts/act-pass.ts`.

- **BL-036** The journal shows a started side-quest chapter first (0.76.215). A chain nobody has started stays hidden.

- **BL-037** The third side-quest chain: Greta’s pebble (done in 0.76.216). It proves the catch step kind.
  - Giver: Greta, the Slagmoor yard (`slagmoor`), a person already written there.
  - Step 1 `questPebbleCaught`: kind `catch`, species Pebblit. The catch itself sets the flag; another species does not.
  - Step 2 `questPebbleTold`: talk to Greta and take the reward in the same talk.
  - Reward: one Rain Swatch, once (`questPebbleClaimed`), plus the keepsake flag `questPebbleDone`.
  - Data: `PEBBLE_QUEST` in `src/game/sidequest.ts`; the catch hook is in `recordCaught` in `store.ts`.
  - Tests: the chain run, the second claim, and the catch-kind check that another species leaves it open.

- **BL-038** The journal shows the stage chapter and every started chain (0.76.216), one goal list per chain.
  - Two lists do not fit one 720p frame, so the body scrolls. A later pass can compact the goal rows.

- **BL-039** Journal rows fit one frame, spots are visible, and chain data is tidier (0.76.217).
  - Goals are one line each, no wrap, no font change; the stage chapter plus two chains fit 519 pixels.
  - Chain spots draw a small gold floor mark on the floor layer; the mark never blocks a step.
  - Catch steps match on species id, so a rename is safe.
  - `CHAPTERS` no longer carries a static `side-quests` chapter; the journal builds each list from `SIDE_QUESTS`.

- **BL-040** Folded chain lists, live spots, and a 35 character label limit (0.76.218).
  - A finished chain folds to its done line; a live chain stays open; the stage chapter is always open and first.
  - A spot draws only while a live chain names it, through `spotIsLive`, so a finished chain leaves no mark.
  - `startedFlag` lets a walk-first chain count as started, which the mark and the journal both use.
  - Open: the mark is hidden by the player at 1x, so only its left corners show. Next: a frame drawn outside the
    sprite, or a marker above the head.

- **BL-041** The fourth side-quest chain: Holloway’s cairn (done in 0.76.219).
  - Giver: Holloway, Slagmoor Road (`slagmoor_road`), a person already written there.
  - Step 1 `questCairnHeard`: talk to Holloway; he asks for the cairn ring to be stood on.
  - Step 2 `questCairnStood`: kind `walk` to the `cairn_ring` spot on the road.
  - Reward: one Lamp-Room Chit, once (`questCairnClaimed`), plus the keepsake flag `questCairnDone`.
  - Data: `CAIRN_QUEST` in `src/game/sidequest.ts`; spot in `src/game/zones.ts`.
  - Tests: the chain run and the second claim.

- **BL-042** The spot mark does not read at 1x while the player stands on it (open, 0.76.219).
  - Four corner ticks are in the DOM at the right coordinates (619 and 665 on x), yet only one side shows.
  - Next: draw the marks above the player, or place the ticks a full tile from the centre.

- **BL-043** The spot mark now draws above the player (0.76.220). It reads at 1x: 462 visible pixels in a 55 by 30
  box, up from 251. The scuff has a stronger wash and a dashed edge.
- **BL-044** A walk step can speak on its tile via `arriveSay` (0.76.220), and a finished walk stops the move so the
  words are not replaced by a hint or an encounter.

- **BL-045** The spot mark clips the player's own box while the player stands on a spot (0.76.221). 167 mark pixels
  outside the sprite's box, 0 inside it.
- **BL-046** The ledger walk speaks on its tiles (0.76.221) via `arriveSay`.
- **BL-047** Fifth chain: the prentice in the foundry yard. Catch a Cinderpup, take it to him, Cup Mold, once.
- **BL-048** `LAYER_OVERLAY` names the depth for anything drawn over the world (0.76.221).

- **BL-049** The spot mark is a ring around the sprite's box, one tile wider on every side, with no clip (0.76.222).
- **BL-050** Sixth chain: the gate warden at the Ashgate and Clerk Vell in the quarry office. Ask, get the word,
  take it back, Eighth Bell Tag, once.
- **BL-051** A helper's step cannot be finished by the giver's talk (0.76.222).

- **BL-052** The spot mark is brackets, a dashed bottom edge and a scuff (0.76.223); 34 gold pixels with the sprite
  hidden.
- **BL-053** A walk counts only on the step in front of the player (0.76.223).
- **BL-054** Seventh chain: Cassiel in the counting room, the ledger as helper, a word then a walk, Warp Thread.
- **BL-055** A chain that ends in a fight hands over with its last step's words (0.76.223).

- **BL-056** The spot mark is final: brackets at the ankles, a dashed edge, a scuff at 0.45 (0.76.224). 163 gold
  pixels at 1x with the sprite hidden.
- **BL-057** The seventh chain runs in the millrace with Orla and Hollis, two people (0.76.224).
- **BL-058** A chain can name hand-over words with `claimSay` (0.76.224).
- **BL-059** Decision: the battle victory panel stays until the player ends it. No auto-close, no timer.

- **BL-060** Every chain has hand-over words; a test fails if one forgets `claimSay` (0.76.225).
- **BL-061** The dead `counting_rows` spot is removed (0.76.225).
- **BL-062** The next pass adds a new walkable place with two new people; see `chain-summary.md` for the chain rules.

- **BL-097** `moor_side_road` is open east of Highfen: narrow lane, wide spot, leaning stone, signpost, and two people
  (Tam, Siskin) whose words hint at warm peat and a missing cart (0.76.226).
- **BL-098** The chain for the side road: one walk spot at the leaning stone, one helper step with Siskin, reward
  from Tam. See `handoff.md` in the 0.76.226 review folder.
- **BL-104** `far_moor_gate` opens east of the millrace: two screens, a keeper at the gate, one walker at level 8-9,
  and its own heavier fog (0.76.229).
- **BL-105** One fog ring: `.vignette` is folded into `.rim-fog`, and a zone may set its own through `zone.fog` (0.76.229).
- **BL-102** Rim fog is a named ring in `src/ui/rimFog.ts`: clear to 62% of the half-width, 19% per side, alpha 0.40;
  a test proves the middle stays clear (0.76.228).
- **BL-103** The bay on the moor road has a low stone row on its south rim, drawn in code (0.76.228).
- **BL-100** Tam’s peat, the eighth chain, is on `moor_side_road`: Tam asks, Siskin gives the word, the leaning stone
  is the walk, and the reward is one Oldest Cutting, given once (0.76.227).
- **BL-101** The lane reads narrow and the wide spot is an oval; the edge fog is alpha 0.20, at the smoke test's cap (0.76.227).
- **BL-099** `quiet: true` marks a route that owes no trainer quota, not a route with no trainer; the smoke and
  content checks read it (0.76.226, reworded 0.76.230).
- **BL-106** The far moor's gate is one tile wide, so it reads as a frame, not a gate with a bar. A two-tile frame with
  a bar across the road would read better; the walk spot would move one tile back.
- **BL-107** The hand-play driver cannot start Hesk's fight from keys. Find what the talk needs at (24,10) facing up, or
  give the trainer talk a key that is not Space, and drive the ninth chain end to end by hand.
- **BL-108** The play driver cannot advance a trainer fight. Space taps and 420 ms holds both leave the turn unspent,
  so the strike meter never takes a charge from Playwright's keyboard. Find the input the meter reads, or drive the
  fight with `useBattleMove`, and then play the ninth and tenth chains end to end by hand.
- **BL-109** The gate's post reads like a hinge plate at 2x. A square post with a shoulder would read better than the
  capped column.
- **BL-110** Hesk's fight beats a starter. The ninth chain cannot be finished by hand at level 6, and the gate road has
  no grass to train on. Either Hesk's team comes down a level or two, or the gate road gets a grass patch.
- **BL-111** The tenth chain has still not been played by hand. The driver's fight loop is now right; what is missing is
  a party that can win and the catch-by-device path.
- **BL-112** A `fight` step kind: a trainer on the ridge who must be beaten for the step, sharing the code with the catch
  and walk steps. Planned for this pass, not built.
- **BL-111** Chain ten still does not reach the reward by hand. It stops in Ivy's fight: the party falls to three
  level 9-10 creatures, and the strike meter is often read late, so a hit lands at 0%. Next: read the meter every
  frame and press in the band, or start the hand party two levels higher.
- **BL-113** The hand party could stand at 17 and 17 so the ridge fights are winnable by hand without touching the
  authored balance of the trainers.
- **BL-114 (fixed in 0.76.236)** Two chains on the ridge name one trainer for their fight step (Brack, `ridge_sentry`), so the second chain
  cannot finish: a beaten trainer does not open the battle again, and the catch that waits on his defeat never counts.
  Found by the hand play on 0.76.236 (`all-stops-at-ten-catch.txt`: `phase none`, `fight step set: false`, six Charhide
  caught with no knot). Fix: a road warden of its own for "The road past Brack"; trainer count 53 to 54.
- **BL-116** Fixed in 0.76.252. The aims now follow the order the game allows: `hatchling` before `partner` (the hatch
  goes quiet once a starter is chosen), `sigil-hollow` after `juno` (Rook grants it only after her), and `keeper` in
  stage two, because the keeper stands on `slagmoor_road`, which the Hollow sigil opens. Act pass pins the order. The
  smoke counts follow the new stages: stage one 7 aims, stage two 8.
- **BL-117** Fixed in 0.76.279. `alder_hollow` now has a real 4 x 3 tall-grass patch in the south-east meadow beside the
  trees (x21-24, y14-16), off the road and the square, with `encounterRate: 0.14` and its own level-2-4 table: Spriglet,
  Mossip, Fluffin, Creepcap, Chirpet, Pebblit. The map-data fix was chosen over moving the label because the first wild
  grass is Millrace Path, which has no chapter of its own (stage two is Slagmoor); stage one already covers Alder Hollow.
  Aim run at 1366x768: new game first-catch false/0, walked 24 steps from the workshop door in Alder to the grass at
  (21,14), wild Mossip L2, caught, first-catch true (note 2) and party 1 -> 2. The existing counter still counts the
  starter too, so it also turns true at partner; the wild catch in town is now real.
- **BL-115** Fixed in 0.76.248. The field was kept exactly as authored: the yard stays a level-40 area and its
  Cinderpup keeps its entry. The fault was the tool's flat level-17 party. The hand-play hook now carries a level per
  chain (`handPlayLevelFor`), and the mold chain walks the yard at 35; the other ten chains stay at 17. Act pass pins
  it. `play-hand all` plays eleven chains, and the mold chain takes 164 s.
  The gate stall that followed was the play's `browser.close()` never resolving on an eleven-chain run; it is fixed in 0.76.249, which writes the
  record before the close and gives the close a ten second grace.
- **BL-116** Chain ten and chain eleven are out of the combined `all` run. The 0.76.238 logging answered the first
  question: the older chains do not block them. In one run Brack's and Cass's fights both opened with the party at
  full strength and the older `beat_` flags set, so the cause was a splice in the tool — chain eleven's claim steps had
  been pasted into chain ten, which then read `sheller`. 0.76.239 splits them again and both fights now run.
  What is left is chain ten's Charhide step: the catch weakens the creature to 0 HP, and a faint does not set
  `questRidgeCaught` (`Wild Charhide fainted; step set: false`). Next: weaken to 1 HP and throw while it stands, or
  find the engine rule for a catch by faint in `src/game/catch.ts` and follow it. Chain eleven only needs a rerun once
  chain ten passes.