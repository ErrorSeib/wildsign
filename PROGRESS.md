# PROGRESS

Last updated: v0.68.0 (the coiled serpent is one animal, and a hit lands. `serpentBase` — Gneissel, Coilit,
Coilfang — is now a single spiral spine: a tail hooking out of the bottom of the loop, one and a quarter to
one and three quarter turns of body, and the same tube leaving the last point to become the neck and carry
the head. The hole in the loop is the read, so the turn pitch is wider than the tube and the neck crosses
over the loop on purpose. Three other constructions were built and looked at first (stacked per-stage loops,
a filled inward spiral, a disc with a scored seam) and each failed for a recorded reason — see DECISIONS D71.
The coil rests on the floor: its lowest row no longer breathes, the breath lives in the neck and head, the
heave is halved, and the tail flicks sideways, which fixed the smoke suite's ground-line rule. `hurt` now
knocks the body back two pixels, tips it three to five and shuts its eyes, so a hit is readable at 1× on
every plan instead of hiding inside the breath; `faint` still squashes and `attack` still leans forward.
Coilit roams Millrace Path, so the coil has a field presence. Gates over all 6,200 shipped frames: 0
collisions at or above 0.90 and 0 detached masses. Tooling: dev-only `window.__game`, a text-size audit that
drives the live store again, 2× hurt captures, and a pose-sheet group that no longer names species that do
not exist. Everything from the motion, body, limb, silhouette, frill, face, serpent-jaw and fence passes is
intact).

Checkpoint: **`4a00d1a`** (v0.68.0), pushed to `freebuff/b41d45a065e6e4fc70ab34ee` on the private remote. `git log --oneline | head` is the next checkpoint.

## Where the game is now

One complete run: starter → Juno → Hollow sigil → Millrace → Slagmoor → Cairn Hollow → the three
Keepers → the Wildsign → Ashgate → Foundry Yard → Counting Room choice → north road → Bellwether,
Saltmarch, Coppervale, Highfen, Thornhollow → Vesper Keep → Provost Aurel Vane → **credits with the
run's own statistics**.

`npm run play` proves it end to end in about five seconds on the stubbed timer: **8/8 sigils**, all
five Warden towns, Provost beaten, `creditsSeen` set. `npm run play:trainers` additionally beats all
**36** trainers; `npm run play:full` catches every wild species and ends with the box overflow and a
release check.

## Numbers (current build)

- **151** guide species + **4** legendaries (Sunder, Hush, Wander, Wildsign) = 155 total.
- **83** evolution lines: 15 three-stage, 38 two-stage, 30 single-stage.
- **8** types, **8** capture devices, **3** healing tiers, status cures, revives.
- **18** areas: 8 towns, 5 routes, 5 interiors.
- **36** trainers; at least four new faces on each route; five-tier rematch ladder for every one.
- **586** smoke checks (incl. idle-loop ground-line and width checks) (+ `npm run art:sheet` contact sheets, `scripts/dup-audit.ts` and `scripts/art-shots.mjs`) + **3,992** battle-pass checks + **1** Playwright browser smoke + a **108
  screen** text-size/viewport audit; renderer build **546.26 kB** (176.48 kB gzip), CSS **55.52 kB**
  (12.00 kB gzip).
- Silhouette audit: 155 species, **0** pairs at or above 0.90 IoU inside one archetype and stage
  (89 at v0.61.0, 1 at v0.62.0); 0 species with a detached ink mass, the same as the unshaped
  baseline.
- **Desktop:** Windows installer / portable exe / itch zip and Linux AppImage / tar.gz built from the
  same Vite renderer through Electron 45.5.0. New tags get their real `CHANGELOG.md` section as the
  GitHub prerelease body; download instructions are appended by `scripts/release-notes.mjs` instead
  of replacing the patch notes.
- Save/export/import; box sort/release; weather HUD and 1.5x boosts; stored four-slot movesets with
  a post-battle forget/replace choice, PP, reload-safe pending moves and evolution build preservation.

## What was completed recently (details in CHANGELOG)

- **Fences (v0.56.0)**: collision now has one rule, `blockedAt`, shared by the
  player's step, the world-seam step, roamers, the smoke reachability model and
  the playthrough planner. A 1405-approach probe in the running game steps into
  every fence and hedge from all four sides in every zone: zero walk-throughs.
  Fence art is confined to its own tile, end posts make openings legible, and a
  vertical connector stopped north-south runs reading as detached sticks.

- **The mantis and bee families (v0.54.0)**: Marlbug and Marlcarapace are an
  upright mantis — hanging abdomen, tall thorax, short thick pronotum, wide
  triangular head, and a raptorial pair that folds with a spined edge — and
  Hearthbug is a bee with a banded abdomen, a swinging stinger, a fur collar, six
  jointed legs and two veined membrane wings that furl, half-open and spread
  across the builds. Ten of 83 lines are hand-built; the next targets are in
  `TODO.md`, and the weakest shipped family (the mantis, then the bee's wing
  mesh) is named in `KNOWN_ISSUES.md`.

- **The beetle and drake families (v0.53.0)**: the two frost species on the
  shared insect plan are a beetle now — domed elytra with a seam and ribs, a
  pronotum plate, a head with compound eye, mandibles and antennae, six
  articulated legs planted on the ground and an ice crest that grows per stage —
  and the ten species on the shared drake plan are a quadruped drake with a
  carried jawed head, four clawed legs, a counterweight tail, a horn and crest
  that grow per stage, and a shoulder-mounted leathery wing that folds, half
  opens and spreads. The hoofed line also gained `BUILD_BY_NAME`/`Ctx.build`, a
  per-species proportion knob that took Titanslate and Brinemaw from 163 px to
  970 px apart. Eight of 83 lines are hand-built; the next targets are named in
  `TODO.md`.

- **The boar and bird families (v0.52.0)**: the five species on the shared boar
  plan (Puddlet, Brinemaw, Cloudpup, Titanslate, Voltmane) are now a heavy
  hoofed beast — chest heavier than haunch, seam between the masses, short neck
  to a jawed head with a disc snout, cloven hooves — with a dorsal fin, bristle
  ridge or stone shell/horn following the type. The three on the bat plan
  (Chirpet, Skatide, Galecrest) are a perched bird with a shoulder, layered wing,
  beak, talons and crest. The fish family also casts a contact shadow now, so
  they stand instead of hovering. Six of 83 lines done by hand; the next art
  targets are named in `TODO.md`.

- **The starter trio (v0.51.0)**: Spriglet's line is a deer — spotted fawn → lean
  young stag with a first mane → broad stag with stone shoulder plates and a
  five-tine crown — and Finlet's line is a fish — round-headed juvenile → long
  shoal fish with a scalloped sail and frost shards → deep-bodied adult with a
  tall crest. Both replace the shared body plans, so every starter is a
  hand-built animal and the title card shows three distinct silhouettes. Fin
  flex and tail sway come from `Ctx.frame`. That is three of 83 lines done; the
  rest of the guide is still on the shared plans (`TODO.md`).
- **The Emberling line (v0.50.0)**: Emberling, Cinderpup and Pyrewolf are a
  bespoke three-stage wolf instead of the shared upright `biped` doll — one
  skeleton, a brush tail that ends in fire, a mane that grows in, and three
  clearly different masses (a round pup, a lean young wolf, a broad adult with a
  purple ruff and ember cracks). The line is `arch: 'quad'` in the data now, so
  its ACT options read Pet and Fetch instead of Bow and Joke. The art context
  gained a frame counter for tail sway, ear flick and flame flicker. That is one
  of 83 lines; the Finlet and Spriglet lines are next (see `TODO.md`).
- **Title card (v0.49.0)**: the first screen is now a drawn night view of
  Vespera — the old moon ringed by seven of the eight sigils (the gap is at the
  north), three low-poly ridges, fog in the valley, pines on the crest, the road
  north tapering up to a lit pass, and the three starters on the hillside. It is
  one static SVG (`src/ui/TitleArt.tsx`), so it adds no per-frame cost. The audit
  gained a logo-gap check for the wordmark's drop shadow, which now clears the
  subtitle at every text step.
- **Map and battle vitals (v0.48.0)**: the pause map is now a schematic of the
  valley drawn from the zones' own world offsets — tinted cards per stretch, the
  roads that really join them, a current-position marker, sigil diamonds on
  Warden towns and a legend beside a map that fits the panel at every text step.
  It replaces a 540 × 1,200 px drawing that was clipped to a dark slab. Every
  battle panel now repeats the active creature's vitals (and the foe's on Act and
  Mercy) because the panel covers the card that used to show them. The audit
  gained the Mercy panel and three new checks — row overflow, SVG map labels
  leaving their card, and the map sitting below the fold — and both new checks
  were proved to fire before the fixes landed. `npm test` is **562 checks**.
- **Text matrix (v0.47.0)**: the text audit became a permanent viewport × text
  step matrix — 1440×900 and 560×882 at 0.9/1/1.3 across 102 screens including
  the credits — with stricter checks (vertical clipping, control overflow,
  sideways-scrolling panels, ellipsis truncation) and a failing exit code. It
  found the party card's two-line flavour clamp, which cut text at every size,
  and the cramped two-per-row party grid at large text. Both fixed.
- **Text size (v0.46.0)**: a four-step text-scale preference (0.9/1/1.15/1.3) in
  Settings → Text, applied through one CSS variable that every font size in the
  stylesheet multiplies, with a live sample and load-time snapping. Measuring the
  game at both extremes found and fixed four layout failures: the battle toast
  covering the console, the weather strip under the foe panel, Help's type names
  running under their descriptions, and the slot label wrapping. The pause menu
  also stops keeping its scroll offset between tabs. `npm test` is **561 checks**.
- **A soundtrack with a map (v0.45.0)**: the seven shared loops became eighteen
  routed themes — eight settlement motifs, plus foundry, cairn and credits —
  with an optional harmony voice and pad, fight themes chosen by trainer class
  (wild, calmed/mercy, Ace/Pilgrim, Warden/Provost, Keeper), and 0–100% music and
  effects volume sliders with a Test button. `npm test` is **558 checks**. The
  themes are asserted and the routing observed in a browser; they were not heard.
- **Seam, banks and north edge (v0.44.2)**: a seam is now hedged by one map only and the other side
  paints brush, so the join reads as a single treeline; terrace faces have a sunlit lip, fringe,
  earth falloff and contact shadow on both visible sides; buildings moved off the first rows of the
  northernmost maps so a clamped camera cannot cut a ridge; and Slagmoor no longer duplicates the
  road's two border rows. New invariants hold the seam hedge ownership, the no-overlap rule and the
  first-rows placement. `npm test` is **551 checks**.
- **Projection verified and repaired (v0.44.1)**: Chromium runs in the build container again (local
  `pwlibs` prefix, see TESTING). Driving the real game found three rendering defects: an eleven-tile
  camera snap at every zone seam, a ten-pixel black band down every east seam (unpainted shear
  wedge), and a bank-height band along every south seam. The camera now clamps to the union of the
  visible zones, both seams bake a bleed column/row from the neighbouring map, and ground beside a
  path is capped at one terrace so streets are not walled in. The terrace climb was sampled at 20 ms
  intervals and eases over 200 ms. `npm test` is **549 checks**; the 14-scene browser set is produced
  by `scripts/visual-qa.mjs`.
- **Outdoor projection and shared ground (v0.44.0)**: the 3/4 camera now compresses ground depth to
  0.72 and shears 0.49 px per pixel up, with tall scenery and characters counter-scaled so only the
  ground is foreshortened. Town roofs and facades are per-settlement (pitch, material and a street
  detail tied to each trade), and doors sit on their authored `D` tile. `terrainHeight` reads the
  neighbouring zone across a seam instead of falling back to zero, all outdoor elevation fields are
  solved together, and overlapping maps share one height, which closes the Alder/Millrace seam and
  the two-row Slagmoor overlap. Actor height moved to a `.lift` wrapper with a 200 ms spring, so
  terrace steps ease while the tile walk keeps its 180 ms linear cadence. Two smoke checks now guard
  the seam invariants. Build and `npm run play` clean; **no browser re-review** this iteration.
- **Browser smoke gate (v0.43.1)**: added Playwright and one real-input test for title → new trainer
  → Rook’s starter choice → Juno → journal. It clears storage, uses instant battles, checks the
  trainer tag, starter goal, stage-one journal and zero page errors. The dedicated Vite server uses
  port 4173; failure traces/screenshots are ignored. A GitHub Actions workflow installs Chromium and
  runs it on pushes and pull requests. The final run passed in **13.8s**.
- **Long-road median anchor and route ramp (v0.43.1)**: post-credits wild encounters now follow
  the **median** of the party's levels instead of its strongest member, so one Lv. 100 partner no
  longer pins a newly caught creature's encounters to 99–100. A browser loop at 560×882 caught five
  wilds; three of five took one tuned throw, one took two attacks plus a throw, and the rare
  Sunbloom took two throws. Early routes now ease down by up to six levels (Millrace rolls 92–96 at
  a Lv. 100 party), while Thornhollow keeps 98–100; the easing is capped by party level so a mixed
  band still trains at its own level. The one-time hint, journal note, smoke suite and docs were
  updated; `npm test` is now **546 checks**. The full species sweep runs with the rule active:
  **89** wild species caught at Lv. 93–100, **0 failed**, **194.8s** sweep / **201s** wall, all
  **151** dex species obtainable.
- **Every evolution stage has its own four (v0.43.0)**: base stages now use their family's `t3` as a
  level-76 capstone, while three-stage middle evolutions use `t4`; finals keep their secondary
  `type2.t3` or primary `t5`. Signature, late utility and `t6` remain shared. All **155** max-level
  sets are unique, all ordinary species keep one family signature, and the 17 affected families are
  differentiated without changing final-form sets. Native set coverage rises to **123/172** move IDs.
- **Battle pass and AI PP (v0.42.1)**: `npm run battle:pass` now builds all **155** species at Lv. 100,
  executes all **620** native four-move entries and all **172** move-table moves, and checks status,
  stage, heal, drain, recoil, finisher and label behaviour. Player PP is gated at zero, all foe action
  paths now spend PP, and a depleted AI reaches Struggle. The pass records **3,990** checks; native
  late sets cover **118/172** move IDs, with the remaining moves exercised in controlled sets because
  the last-four rule replaces early status/buff/drain techniques. A cloud-browser QA battle confirmed
  the real labels, PP depletion, poison application, disabled zero-PP moves and the Struggle button.
- **Campaign level curve (v0.42.0)**: story trainer teams now scale to a peak table from Millrace
  **10** through the Provost **100**, while wild bands still derive at boss **−2…−5** from the local
  trainer peak. Juno is Lv. 10, static keepers scale with their zone but cannot outrank the boss, and
  rematch levels stop at the cap. XP was re-curved (`18 + 44L + 0.12L²`) with a level-depth gain term;
  the active party member gets full XP and every reserve gets 75%, including a fainted one, so the
  team arrives at the finale together. The normal bot finishes Carver at **16/17/17**, Serle at
  **34/37/34/34/36**, Coyle at **45/47/46/50**, the Warden towns at **52–57 → 84/83/82/89**, and the
  Provost at **100/100/100/100**.
- **Trainer-class identity (v0.41.0)**: battles against a Warden, pilgrim or route ace now carry a
  persistent class tag above the foe name and a first-meeting title card with the trainer's authored
  title. Rematches skip the card so it stays a first-meeting beat. Ace, Warden and Pilgrim battles
  were browser-checked; the first tag CSS collided with the existing trainer footer and was renamed.
  Mira's tier-2 rematch was also walked: no intro card, `Route ace` tag retained, `Rematch 2` shown.
  The field composition is unchanged after the card clears.
- **Town massing and ground calibration (v0.40.0)**: town houses drop from 112 + 58 px to 84 + 42
  px, keeping the same footprint, door tile and warp. The front gable is drawn in front of the roof
  plane, doors gain a lintel and stone threshold, and the roof no longer reads as a black slab. The
  ground uses a low-frequency world-space tone instead of per-tile dice, with one fixed facet
  diagonal; paths gain faint wheel ruts and loose stones. Alder sampled 45 FPS with `LITE` in the
  cloud browser. Houses still dominate the frame, so the next art decision is projection
  consistency, not another height tweak.
- **Visible-only idle clock (v0.39.0)**: a shared IntersectionObserver now gates each creature sprite;
  only sprites on screen subscribe to the eight-frame clock. In the 151-entry field guide this cut
  image swaps from 1,325 to 70 per two seconds, removed all off-screen swaps and dropped three long
  tasks totalling 719 ms to zero. Guide and box cards also use `content-visibility: auto`. Party and
  battle samples stayed cheap. The remaining guide frame cost is the menu shell, not the clock.
- **Houses get walls (v0.38.0)**: town houses are rebuilt as solid gable-fronted buildings. The wall
  is 112 px, two storeys of windows, stone footing and siding; the roof has a ridge, two shaded
  slopes, shingle courses, eave boards and a timbered front gable with an attic vent. The east side
  wall is a separate darker plane, so the houses read as volumes from the play camera. Collision,
  door tiles, warps, controls and camera bounds are unchanged.
- **The valley stands up (v0.37.0)**: outdoor ground gets a presentation-only elevation field with
  three 11 px terraces, faceted south/east cliffs and contact shadows. A fixed south-east shear gives
  the board one camera angle; tall scenery is split into per-row depth strips so trees and buildings
  occlude actors; people are scaled to 68% so doors, trees and characters share a believable scale.
  This was the first 2.5D pass; houses were still flat roof planes until v0.38.0.
- **Long road (v0.36.0; median anchor v0.43.1)**: after the credits, wild grass and roamer
  encounters follow the party's **median level** up to **Lv. 100**, so a mixed party can train new
  catches while a solo or fully capped party still reaches the cap. The existing 151-species guide
  remains reachable without a new region. Post-credits wild wins are counted; the journal adds **Raise a partner to
  Lv. 100** and **Win 10 wild battles after the credits**, plus Highest Lv and Long-road wins in the
  sidebar. Story bands are unchanged before the credits.
- **Narrow-window fit (v0.36.0)**: the Fit scale no longer floors at 0.5, so a 568px-wide window
  shows the complete 1280×720 frame instead of cropping its right edge. Text is small at that size,
  but no menu or HUD is off-screen.
- **Desktop release (v0.35.0)**: Electron shell with a sandboxed `app://` origin, bundled offline
  fonts, app icon, Windows installer/portable/zip, Linux AppImage/tar, and a GitHub Actions matrix
  that attaches the builds to a private release. Windows builds are unsigned.
- **Frame budget (v0.34.0)**: the FPS counter is on by default and migrates old preference files;
  Auto performance parks ambient effects after sustained sub-48 FPS. Static arena fireflies and the
  removal of sprite drop-shadow filters took the measured idle battle from **30** to **60 FPS** and
  the world from **55** to **60 FPS** at 1440×900.
- **Undertale battle layer (v0.33.0)**: damaging moves use a sweeping timing bar (perfect 1.75×,
  good 1.25×, glancing 0.65×); the console gains **ACT** with Check plus two body-plan actions per
  species; wild ACTs build calm while Check is a free stat/HP/flavour readout; wild encounters open
  with type-specific banter. The five commands sit in a three-column, two-row console.
- **Levels and move sets (v0.32.0)**: level cap **100**, starters at **6**, wild bands **2–5 below**
  the local boss, a smoothed XP curve, body-plan learn orders, family signatures and late utility
  moves. All 87 final forms end on distinct four-move sets.
- **Field guide order (v0.31.1)**: the 151 entries are numbered by walk order, starter families first,
  then first zone and wild weight, with every evolution family kept whole and in stage order.
- **Low-poly art direction (v0.31.0)**: creatures are authored at **96×96** with an eight-frame idle and
  blink, while outdoor zones and battle arenas are faceted low-poly boards with 3D trees, buildings,
  mountains and props. Interiors keep the detailed pixel tile art. All 18 zone maps generate; the
  overworld collision/camera code is unchanged.
- **Battle ground position (v0.30.1)**: the player's battle sprite moved from `top: 116px` to
  `top: 200px`, so it stands just above the command console instead of floating in the arena. The
  opponent keeps its raised back position.
- **Evolution anatomy (v0.30.0)**: second forms now grow arms, antlers, hoods, wings, fins, claws or
  mantles; final forms add a third silhouette and a crown/aura. First forms stay clean, single-stage
  species are untouched, and smoke rejects any evolution edge that changes fewer than 300 pixels.
- **Creature variety (v0.29.0)**: six body plans now hold 38 silhouette families (9 blob, 6 quadruped,
  6 biped, 5 serpent, 6 avian, 6 insect), with line-stable secondary traits such as halos, ribbons,
  antlers, lanterns, crowns, hats and kite tails. Creepcap is a mushroom and Sunbloom a flower;
  smoke now guards per-archetype variety and that specific pair.
- **Battle arenas (v0.28.0)**: battles open on a layered, biome-aware arena — type-coloured sky,
  drifting clouds, ridges, treelines or standing stones or forge stacks, static mist, fireflies and
  the weather texture. Combatants enter from the sides, both idle-bob, and long names no longer
  crowd the level. Measured 60 FPS in-browser after removing the expensive DOM layers.
- **The third door (v0.27.0)**: Slagmoor's third house is a real interior with Tamsin, a shelf item
  and a working return warp; a previously dead facade is now playable.
- **Mercy audio identity (v0.26.0)**: Soothe and Spare have dedicated cues, a failed Spare has its
  own descending answer, and a calmed wild battle switches to a slower `mercy` theme.
- **Post-game route ledger (v0.25.0)**: after the eighth sigil, a collapsible list shows all 36
  trainers with zone, class, beaten mark and rematch tier; its rows carry accessible labels and the
  summary starts with the beaten count.
- **Post-game journal (v0.24.0)**: after the eighth sigil, a fifth chapter tracks rematches, one
  tier-5 ladder, all 36 trainers and the complete field guide; chapter titles are now visible, the
  sidebar shows rematch peak, and Warden counts no longer include route Aces.
- **Mercy edge coverage**: trainer battles show a disabled Soothe/Spare refusal panel and Run refusal;
  repeat spares of the same species no longer pay the survey note twice.
- **Readable battle state**: status chips carry distinct glyphs as well as text (`▲ BURN`, `☾ SLEEP`,
  etc.), and every move button shows its 1–4 shortcut for touch and keyboard players.
- **Trainer framing**: first battles prepend a Warden/Pilgrim/Ace class line, then the trainer's
  authored intro; rematches skip the frame. Trainer foes are labelled by owner (`Coyle's Slagmaw`),
  and the label follows the active creature after a faint.
- **Help maths**: the full 8×8 type matrix is rendered from the engine's `typeMult`, with textual
  `2×`/`½×`/`·` cells and a legend; Help also states the flat 80% wild-run chance and the trainer
  refusal. Browser-checked at 1440×900.
- **Move replacement**: a fourth/fifth move now opens a real forget/replace or keep-unlearned choice;
  the moveset and pending choice are stored with the creature, evolution keeps the old build, and old
  saves migrate to the stored model on load.
- Wild-battle **Mercy**: three Soothe turns and a Spare alternative to KOing or catching a wild
  Undermon, with type-specific calming prose, a calm meter, and a first-spare survey note.
- v0.18.0 — remappable movement/confirm/cancel/menu/run bindings, conflict rejection, reset defaults,
  dynamic Help and reload persistence; browser-tested in the world, dialogs, menus and battle panels.
- v0.17.0 — autosave plus three manual snapshot slots, title-screen load picker, guarded New Game,
  immediate first autosave and migration of the old single-save key.
- v0.16.1 — fixed side-view moonwalking, steady held-key walking/running, transform-based camera,
  baked zone maps and a toggleable FPS counter; Alder Hollow went from ~11 FPS idle to 60 idle / 55
  walking in the cloud browser.
- v0.16.0 — chapter-two credits screen with real run stats; title copy corrected to eight sigils;
  project documentation rewritten against the actual build.
- v0.15.0 — box sorting (Dex/Level/A–Z, remembered), confirmed release, keeper/Wildsign protection;
  96-card browser check.
- v0.14.2 — weather made visible in battle: HUD badge, opening line, overlay, boosted-move markers.
- v0.14.1 — evolutions and level-ups name every dropped move; learned moves print names.
- v0.14.0 — ten more trainers (two per route), 36 total; `play:trainers` sweep.
- v0.13.0 — rematch ladder; v0.13.1 — weather damage boost; v0.12.1 — instant battles, save JSON
  export, guide count fixes.

## Known weak points (see KNOWN_ISSUES / TODO)

1. The autosave is still one live run; manual slots only protect explicit checkpoints, and two tabs
   can race on the autosave. Export/import remains the off-machine backup.
2. The move dialog has been browser-checked from injected and reloaded state, but not yet from a
   natural battle level-up or the post-evolution prompt; those paths are covered by logic checks.
3. Frame rate is verified in the cloud browser only (60 idle / 55 walking after v0.16.1); a physical
   low-end Android/Tauri run is still unmeasured. Weather motion is static by design (D23).
4. One map polish item remains from chapter one: the Alder/Millrace water seam. The Slagmoor
   third-house door was fixed in v0.27.0.
5. Help's matrix is visually checked at 1440×900 only; phone-width wrapping and screen-reader order
   remain unverified.
6. The playthrough bot is competent, not a good human; balance is bot-proven, not hand-tuned.
7. The post-game journal was browser-checked from a valid injected late-game save, including the new
   long-road goals; the full bot reaches Lv. 100 and counts post-game wild wins, but nobody has
   played a full post-game run through the journal by hand.
8. The timing bar and ACT panel were browser-checked at 1440×900 only. Phone-width console wrapping,
   touch timing, and reduced-motion timing are still unmeasured.

## How to resume

```bash
npm ci
npm run build      # tsc --noEmit && vite build
npm test           # 534 headless checks
npm run play       # campaign to credits, exits non-zero on failure
npm run play:trainers
npm run play:full  # every trainer and every wild species (a few minutes)
npm run dev        # http://localhost:3000
```

Read `GOAL.md`, then `TODO.md`. `git log --oneline | head` shows the latest checkpoint. The working
branch is `freebuff/b41d45a065e6e4fc70ab34ee`; `main` is still a separate docs-only mirror.
