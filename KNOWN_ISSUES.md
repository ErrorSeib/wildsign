# KNOWN ISSUES

Honest list of what is broken, thin, or unverified. Newest first.

## Open

1. **The desktop builds are unsigned and only lightly launched.** The Windows installer/portable exe
   have no code-signing certificate, so SmartScreen will warn. Electron could not be launched in the
   headless Linux build container (no GUI libraries), so first launch, packaged save persistence and
   the installer UI need a real Windows test. The Windows zip and Linux packages were built and
   inspected, not played from the packaged binary.
2. **The autosave is still one live run.** Starting a new game replaces it after a confirmation;
   manual slots protect only the checkpoints the player explicitly saves. There is no slot delete or
   rename, and two tabs can still race on the autosave. Export remains the off-machine backup.
3. **The move dialog has not been seen from every natural path.** Stored sets, replacement, skip and
   reload are tested, and the logic paths for level-up and evolution are asserted in smoke. A human
   has not yet watched the prompt appear from a normal battle level-up or immediately after an
evolution, nor verified the final-battle credits delay in the browser.
4. **Text size is audited at two window sizes, in Chromium only.** v0.48.0
   runs the same matrix — 1440×900 and 560×882 at 0.9×, 1× and 1.3× — over 108
   screens including the credits, the Mercy panel and the whole map, with zero
   findings. Its newer checks (a flex row whose children spill out, an SVG map
   label outside its card, the map below the fold) were each proved to fire
   before the fix that cleared them. Two limits remain. The
   game is a fixed 1280×720 stage scaled by CSS transform, so the narrow window
   repeats the same layout at 0.375 scale rather than exercising a responsive
   relayout; a window narrower than 560, and the 'whole'/'2×' window-scale modes,
   are outside the matrix. And the checks are geometric: they prove nothing is
   clipped, off-frame or overlapping, not that every screen looks its best.
5. **The soundtrack has not been heard by a human.** v0.45.0 gave every settlement
   its own motif and routed fights by trainer class, and the browser confirmed the
   routing, the AudioContext state and the sliders. Nobody has listened to the
   levels, the loop seams or whether a motif actually suits its town: the build
   container has no audio output. Ear-check on real hardware before a public build.
5. **Frame rate is measured on one cloud browser, not low-end hardware.** v0.34.0 measured **60 FPS**
   idle in a real battle and the world at 1440×900 after removing the animated arena SVG and sprite
   filters. v0.37.0's high-resolution visual check held **60 FPS** in Bellwether and sampled **33–54
   FPS** at the dense Alder tree edge. The taller v0.38.0 houses sampled **33–60 FPS** around Alder;
   Auto performance parks decoration when sustained samples fall under 48 FPS. v0.40.0's Alder view
   sampled **45 FPS** with `LITE` engaged after the town and ground pass. v0.39.0's guide test
   sampled **32 FPS** with visible-only animation and **29 FPS** with the clock stopped. v0.45.0
   re-measured the same guide from the DOM: the scroller (`.menu-body`) is now a real overflow
   container (scrollHeight 7637, clientHeight 522) and sampled **60 FPS** at the top and at mid
   scroll, so the old sub-60 figure is stale rather than fixed — the earlier sample scrolled the
   page, which does not repaint 151 cards. A physical low-end
   Android/Tauri device, phone-width battle, disabled GPU acceleration and long thermal runs remain
   unprofiled. Weather motion is static by design (D23).
6. **Alder/Millrace water seam.** The millrace is east-west in Alder Hollow and the stream is
   north-south in Millrace Path; the land seam is seamless, the water is not. A shared channel would
   cut the Millrace's west route, so it is a map redesign rather than a patch.
6. **Hidden caches are found by walking, not by bumping.** They spent several releases blocking
their own tile, so thirty patches of empty grass refused a step and read as invisible objects.
A buried cache now sits under walkable ground: the step that crosses it reveals it (the sparkle
and the discovery line, saved with the run) and A picks it up from where you stand. Standing
objects still block.
7. **The bot is a decent player, not a good one.** It does not switch on type as well as a person and
   grinds rather than planning. A clean bot run proves the game can be finished, not that it is tuned
   for a speedrunner.
8. **One branch.** `main` holds the full source and is the only branch; the old
   scaffold branches are preserved as `checkpoint/*` tags (see `NEEDS_USER.md`).
9. **Renamed to Wildsign.** The old working title sat close to two well-known trademarks;
   the project and the build now say `Wildsign`. No formal trademark search has been run,
   which is still worth doing before anything commercial.
10. **The post-game journal has not been played through live.** Its chapter, counts and new long-road
    goals were checked against a valid injected late-game save, and the full bot reaches Lv. 100 and
    records post-credits wild wins, but no one has completed a genuine post-game rematch/guide run in
    the browser from start to finish.
11. **Creature art is being reworked line by line, and most of it is still only checked at sprite
    scale.** Ten families are hand-built now: Emberling's wolf (v0.50.0), Finlet's fish and
    Spriglet's deer (v0.51.0), the boar and bird plans (v0.52.0), the beetle and drake plans
    (v0.53.0) and the mantis and bee plans (v0.54.0) — which between them cover every species that
    used to draw from `insectSpider`, `quadDrake`, `insectMantis` and `insectBee`. Each was reviewed
    on a 144-pixel contact sheet with eight frames, a silhouette pass and in the running game. The
    other ~70 lines still come off the shared body plans; the most generic left are `bipedHooded`,
    the `serpent` forms and the `quad` forms other than the wolf and the drake. Phone-width battles,
    all eight idle frames of every species, and every evolution in motion remain unreviewed.
12. **Timing and ACT are desktop-checked only.** The timing bar, fifth console button and ACT panel
    were reviewed at 1440×900 in one real wild battle. Phone-width wrapping, touch timing, the
    reduced-motion path, and the perfect/good bands by hand remain unverified.
13. **The low-poly overworld is a 2.5D stage set.** It has cosmetic terraces, a fixed south-east
    camera, faceted cliffs, contact shadows and row-sorted trees/buildings, but it is still a 64 px
    tile grid rather than a rotating 3D scene. Since v0.44.0 the ground plane is compressed to 0.72
    of a tile and sheared 0.49 px per pixel up, with trees, roofs and characters counter-scaled so
    they keep their height. Town seams now share one elevation field, and terrace steps ease into
    place over 200 ms. Reviewed in Chromium in v0.44.1 (camera snap and both seam tears) and again in
    v0.44.2, which fixed the doubled seam hedge (one map owns the treeline, the other paints brush),
    the slab-like terrace faces (grass lip, fringe, earth falloff), the roofs cut at a northernmost
    map's top edge (buildings moved off the first rows) and the Slagmoor/Slagmoor Road row overlap.
    Still open: a seam treeline is one row of small pines, so a border reads as a hedge line rather
    than deep forest; the far side of a seam is brush only; and plateau edges are still discrete
    terraces rather than slopes. The projection is a drawn camera, not geometry the engine can
    rotate. Town houses now have an **84 px** wall and a **42 px**
    pitched, gable-fronted roof on the original footprint (126 px to the ridge), with the front gable
    drawn over the roof plane. A house close to the north edge of a map can still have its ridge leave
    the camera frame, and the broad footprint plus close camera still make houses dominate a street.
    Terrain height is not collision: hills never block movement, and the same route may show a
    terrace edge that is not a wall. Interiors keep detailed pixel tiles. A real 3D renderer would be
    a separate engine change.
14. **The field guide is not windowed.** All 151 cards are mounted at once, even though sprites and
    card layout are now skipped off-screen. In the cloud browser the guide sampled **29 FPS with the
    creature clock stopped**, so virtualizing the guide shelves is the next meaningful performance
    step. The current gate removes the clock's long tasks (3 / 719 ms → 0) and off-screen swaps
    (1,325 → 0), but it does not make the menu shell hold 60 FPS by itself. Low-end hardware is still
    unverified.
15. **The post-credits long road still grinds at the cap.** The v0.43.1 median anchor and route
    ramp keep a mixed party at its own band and ease early routes (Millrace rolls Lv. 92–96 at a
    Lv. 100 party), but Thornhollow still rolls Lv. 98–100, so the last guide slots remain slower
    than the authored route bands. A five-catch browser loop was quick; a full 151-species human run
    is still unmeasured.
16. **The new story level curve is bot-tuned.** The deterministic bot reaches the cap with only the
    required story fights, but a human who swaps, heals and uses items differently may finish a few
    levels lower or higher. There has not been a human full playthrough since v0.42.0, and the
    pacing of the five northern Wardens has only been exercised by that bot.

17. **The map is a schematic, not a survey.** v0.48.0 draws one card per
    outdoor stretch, the roads that really join them and where the player is
    standing; it does not draw terrain inside a stretch, unopened interiors, or
    trainers still standing on a route. It shows where you are and what is left
    to walk, not a minimap of each screen. The known gap inside the world view
    (the Alder/Millrace water seam, item 6) does not appear on it at all.

## Resolved (kept for reference)

- The Map tab drew the world at a fixed six pixels per tile, so a 540 × 1,200 px
  drawing was clipped to the top third of a dark panel and a player in Alder
  Hollow saw four unlabelled rectangles. It is now a fitted schematic with named
  stretches, drawn roads, a current-position marker and sigil marks (v0.48.0).
- Battle panels covered the player's own HP card with no replacement, so a move,
  item or Spare was chosen blind. Every panel head now carries the vitals
  (v0.48.0).

- One Lv. 100 partner pinned every post-credits wild to Lv. 99–100 → long-road scaling now follows
  the party median with an early-route ramp, so a mixed party trains new catches at their own band
  and early-route catches are not cap fights (v0.43.1).
- The level cap was ahead of the story → story trainers and Wardens now scale to Lv. 100 (v0.42.0),
  and post-credits wilds rise with the party median, with journal aims and an in-fiction explanation
  (v0.36.0; median anchor v0.43.1).
- Fit cropped the right edge below 640px wide → the scale floor is 0.25, so the full frame fits
  (v0.36.0).
- Slagmoor's third house had a door tile but no interior → it is now Tamsin's House with a resident,
  shelf item and return warp (v0.27.0).
- Fixed movement/confirm/cancel/menu/run keys → remappable physical-key bindings with conflict
  rejection, reset defaults and reload persistence (v0.18.0).
- One save slot → autosave plus three manual snapshots, a title-screen picker, guarded New Game and
  automatic migration of the old `wildsign-save-v1` key.
- `WorldView` rebuilt every tile on each camera step → zone tiles are baked into one image with only
  animated overlays left as DOM; full-map filter and animated weather removed from the hot path.
- Side-view characters moonwalked → only `left` mirrors the art.
- Only two sigils existed → eight, with five Warden towns and the Provost.
- Economy had no repeatable income → wild wins, survey bounties and guide milestones pay.
- Box had no management → sort, confirmed release, keeper/Wildsign protection.
- Weather was only a log line → HUD badge, opening line, overlay, boosted-move markers.
- Level-up and evolution dropped moves silently → stored set plus a forget/replace/keep-unlearned
  choice; pending choices survive reload and evolution keeps the old build (v0.20.0).
- Trainer creatures were labelled `Wild …` and the label went stale after a faint → owner-labelled and
  refreshed on switch (v0.22.0).
- Title screen said “Two sigils” → corrected to eight.
- Keepers had a 3/255 catch rate → 60/255 and a Warden Seal.
- Tuned devices were unsold → both shops stock all eight.
- The foundry door warped back to the Ashgate → opens the Counting Room.
- The journal ignored `sigilFoundry` → `game.sigilCount()`.
- `playtimeSec` was never written → ticked once a second and shown in the journal and credits.
- The Warden Seal was unobtainable → Rook gives one with the Hollow Sigil.
- Cassiel merged with the counter sprite → moved side-on.
- Battle sounds depended on log text → engine cue queue.
- HUD painted over menus → z-index lowered.
- Cairn rendered as a person → stone sprite.
- Fence tiles rendered as loose posts → edge bits inverted.
- Vertical seam camera snapped 11 tiles → camera settles both axes.
- Keepers were unobtainable → static encounters added.
- Player could walk into stage-two content immediately → sigil gate added.
- Text speed and reduced motion were fixed → Options tab.
- Save files were base64-only → plain JSON after the `WILDSIGN1:` header, legacy import retained.

18. **Fish sprites hovered — fixed in v0.52.0.** `Finlet`, `Shoalfin` and `Tidalisk` now cast a soft
    contact shadow at the ground line (three rows, added after the cel pass, only into empty pixels).
    Verified on the title card's starter row and in battle. The rule to keep: any future legless
    creature gets a shadow, not a pair of sticks.
19. **Two stage-three boars were close cousins — fixed in v0.53.0.** `Ctx.build` (from
    `BUILD_BY_NAME`) moves leg height, body depth, head height, skull and muzzle size, tail length,
    shell size and horn length per species, so Titanslate is short and tall where Brinemaw is long
    and low: **970 px** apart in silhouette instead of 163. The rule for any future plan that hosts
    two same-stage species is to add a build knob or a per-species variant rather than an ornament.
20. **The beetle plan has no stage-three species.** `beetleGreat` (the third build) is drawn but
    nothing on the plan uses it, so it is exercised by the silhouette run and not by play. If a
    third frost species lands here it will need a pass of its own; the other choice is to delete the
    build and assert the plan is two-stage only.
24. **A fence run that crosses a terrace break steps.** Rails are drawn per tile
    at that tile's own ground height, so a run over a height change steps down.
    v0.57.0 caps the rail on both sides of a break so the step reads as a fence
    built on a bank, but a run that steps twice inside a few tiles would still
    read as joined rather than built. No zone has one today; a level edit can
    create one.
25. **Every fence in the game is the same fence.** One rail style, one post
    style, no gates that swing, no hedges as an alternative boundary inside the
    same view. Cohesion was the goal of v0.57.0 and it is met; variety is a
    later, additive pass.
26. **Props have no interaction.** A barrel, bench or well is solid and silent:
    pressing A at one does nothing. A short line on a bench, or a well that
    restores a little, is authored content waiting to happen.
27. ~~A few final forms still draw a full-bleed horizontal band.~~ **Fixed in
    v0.59.0, and it was never a fill bug.** The band on Ashwarden was two dark
    ellipses in `evolveBack`: the old golem's fists at x=7 and x=57, orphaned when
    growth moved the arms onto the torso (D56). Deleted; the plan draws its own
    fists now. Nothing else in the roster draws outside its cell (checked by the new
    idle-loop width test).
28. ~~The scarecrow and the hooded plan share one face.~~ **Fixed in v0.60.0, widened
    in v0.61.0.** Six eye geometries (`round`, `slit`, `socket`, `lens`, `button`,
    `pinprick`) plus `stitchedMouth` and `jawLine`, spent one combination per plan.
    v0.61.0 checked the faces where they are actually seen: `anim-party` (party card),
    `anim-dex-phone` (bestiary at 560 px), `anim-battle-phone` (narrow battle) and
    `anim-battle-2x` (visored knight at double scale). Each reads. Not covered: a real
    phone (the narrow window is Chromium at 560x882), and every idle frame of every face
    rather than the eight-frame strips of one representative per family.
29. ~~No systematic duplicate audit.~~ **The audit exists and it says the problem is
    bigger than recorded (v0.61.0).** `scripts/dup-audit.ts` normalises each silhouette
    into a 24x24 mask over its own bounding box and compares by IoU, so size does not
    dominate. Result: **2,144 pairs at or above 0.62, 91 at or above 0.90, 89 of those
    same-archetype-same-stage.** The cause is structural: one plan plus one form plus one
    stage draws one silhouette, and only palette, marking hash and a small ornament
    differ — the v0.60.0 figure of "42 pairs" understated it because that scratch tool
    was never committed or re-run. Fixed where a knob could reach: avian stance and wing
    span now read `build` (Rayfin/Battic, Kitewing/Thundershrike, Skyswoop/Warblewing),
    slimes read `build` for aspect (Loamling/Mawtide, Depthlamp/Dynamo), and Gneissel /
    Coilit got different hoods, snouts and crests. **Judged genuinely distinct and left
    alone**: Glacierine (antlered stag) / Permafrost (shaggy bear); Quarryclaw (tusked
    boar, three-slab shell) / Basaltine (armoured quadruped); Sandwrithe (long low dune
    serpent) / the coil cobras. **Resolved in v0.62.0**: authored per-species silhouette data
    (`bulk`, `stance`, `neck`, `lean`, `back`) applied by one pass over whichever plan drew,
    bespoke lines included. The audit went **89 → 1** pair at or above 0.90 (quad 50 → 1,
    biped 21 → 0, blob 8 → 0, avian 5 → 0, serpent 3 → 0, insect 2 → 0; pairs at or above
    0.62: 2,144 → 2,062). **v0.63.0 closes it**: Kindlet and Kindlemaw moved to their own plan, so the
    audit now reports **0** pairs at or above 0.90 (2,053 at or above 0.62). The pair that had
    been over the line — Kindlet / Joulet at 0.907 — was separated by a plan, not a knob, exactly
    as predicted:
    both first-stage `quad` animals whose authored masses (2/1/1/2 vs −2/3/2/3) converge after
    shaping, and they already differ in back structure (`ridge` vs `hump`). Bulk and lean
    nudges move it by under 0.01 and then push a neighbour over instead — the real fix is a
    form of its own for one of them, which is a redraw. Silhouette work also exposed four
    detached-part defects (a floating first-stage fin, the boar's curled tail, the floof tail,
    the quad tail's stacked blocks); all are rooted, and `shapeBody` now ends with a seam
    repair measured against the unshaped baseline: 0 species with a detached mass, the same
    as with no silhouette data at all.
30. ~~Serpent heads read bird-like, and the jaw was a fixed wedge.~~ **Fixed in v0.60.0
    and given motion in v0.61.0.** The head has a cranium, a lit snout, an INK mouth
    line, a hinge, fangs by stage and slit eyes under a brow; the jaw now opens and shuts
    with the idle loop and gapes when struck (`serpentJawGap`). Stage difference is
    visible at 4x: Gneissel is a flat low skull on a long snout with no crest, Coilit is
    an upright hooded cobra with a crest, Coilfang adds the coil stack and plates, and
    Sandwrithe is a long low serpent with a wide bleached skull. The hinge is still a
    drawn corner, not a rotating joint: the jaw opens in discrete steps, which at 8 fps
    reads as a mouth working rather than a jaw swinging.
31. ~~Banded markings fight the armour ridge.~~ **Fixed in v0.59.0.** The shell
    is three angular slabs instead of a dotted dome, the boar "mane" of parallel
    bars is a row of spikes, and `markings` stops at `geo.markTop`. Quarryclaw reads
    as a tusked boar in battle; confirmed in `creature-battle-quarryclaw.png`.
22. **The mantis is the weakest of the ten hand-built families.** It reads as an
    upright insect with a hanging abdomen and a folded strike arm, but it is the
    thinnest silhouette in the roster: the walking legs are 2 px and the arm's
    claw is brighter than anything else on the body. A pass with thicker legs and
    a darker claw is the next improvement.
23. **The bee's wings read as a mesh at sprite scale.** They are a lens filled by
    distance to the axis with a leading edge and two veins, which reads as
    translucent membrane at 144 px and as a dotted band at 96 px — the family's
    weakest line. A solid one-pixel outline that survives the cel finish is the
    fix to try.
21. **The main chunk is 507.99 kB.** One boot chunk, of which roughly 10 kB is the hand-authored
    sprite module. Vite's 500 kB figure is an advisory that was raised to 540 kB with a reason
    (DECISIONS D50) rather than silenced; if it needs to come down for real, the plan in TODO.md is
    to split `creatureArt.ts` behind a dynamic import at the first screen that needs a sprite.
