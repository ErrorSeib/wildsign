# TODO (prioritised)

Ordered by player-visible impact per unit of risk. Tick when done; keep the completed items at the
bottom as a record.

## P0 — correctness / blockers

- [x] Headless smoke suite (`npm test`, now 548 checks).
- [x] Exhaustive battle pass (`npm run battle:pass`): every species at Lv. 100, every native
      four-move entry, all 172 move-table moves, PP/zero-PP/Struggle and AI PP (v0.42.1); every
      evolution stage now has a distinct family max-level set and keeps its signature (v0.43.0).
- [x] Wild-battle Mercy path with Soothe/Spare, calm meter and first-spare survey note.
- [x] Browser coverage for trainer-battle Mercy refusal; repeat-spare suppression checked in smoke
      (v0.23.1).
- [x] Scripted full playthrough (`npm run play`): starter → eight sigils → Provost → credits.
- [x] Reachability and warp coverage in the smoke suite; all 18 areas enterable.
- [x] Battle/catch/level/evolution/heal/shop/save/export verified from the browser.
- [ ] Watch item: a scripted `newGame()` during a live run once blanked `#root`; never reproduced.
      Re-test if a UI reset is added.

## P1 — systems players will miss in a full release

- [x] **Move replacement choice** when a fifth move arrives, backed by a stored per-creature moveset
      and a reload-safe pending choice. Highest gameplay priority: it changes how every long-lived
      creature is built. Browser-checked from injected and reloaded state.
- [ ] Hand-test the move choice after a natural battle level-up and after evolution.
- [x] **Full type matrix and run formula** in Help: the 8×8 table is rendered from `typeMult` with
      textual values, and Help states the 80% wild-run chance and trainer refusal. Browser-checked at
      1440×900; phone-width and screen-reader checks remain.
- [ ] Browser check Help at a narrow viewport and with a screen reader.
- [x] **Save slots** (three manual slots + autosave) and a title-screen slot picker; old
      `wildsign-save-v1` saves migrate automatically.
- [x] **Remappable keys** for movement, confirm, cancel, menu and run; conflicts rejected, defaults
      reset in Settings.

## P2 — content and polish

- [x] Full animation evidence: `scripts/anim-sheet.ts` (every frame + geometry audit) and
      `scripts/anim-shots.mjs` (46 in-game filmstrips, 14 families, 1x/2x/4x) — v0.61.0.
- [x] **Silhouette data per species** (v0.62.0). `Silhouette` in `SHAPE_BY_NAME` carries
      `bulk`, `stance`, `neck`, `lean` and a `back` structure per species and is applied by one
      pass after whichever plan draws, bespoke lines included. The duplicate audit went from 89
      same-archetype-same-stage pairs at or above 0.90 to **1** (Kindlet / Joulet, 0.907).
- [x] **Separate Kindlet and Joulet properly** (v0.63.0). Kindlet and Kindlemaw moved to a seventh
      quadruped form, `quadFrill` (low hearth-fox under a leaf frill), so the audit reads 0 pairs
      at or above 0.90. Note for next time: `formFor` used to wrap authored forms with the hash
      modulus, which silently turned form 6 into form 0.
- [x] The stag family's eye and the shared quadruped face are rebuilt (v0.62.0).
- [x] **Art contract documented** (v0.63.0): `docs/creature-art.md` covers the draw stack, the
      seven quadruped forms, each silhouette knob, the six eye constructions, the proof tools and
      the traps. Read it before adding a plan.
- [x] **Body plans** (v0.65.0). `torsoMass` (backline + belly contour, seven presets) replaces the ellipse
      stack on 20 blobs; `serpentTrunk` gives the serpents scutes, a dorsal ridge and a neck/shoulder break
      (10 of 15); the whole avian family gets a breast, a folded wing mass, a tail fan and toed feet (20).
      Audit 0 pairs, connectivity clean, verified at 1x and 2x in game.
- [x] **Articulated limbs** (v0.64.0). `limb()` draws thigh → knee → narrower cannon → foot, with
      five foot styles and per-form stance and leg length, so the five quadruped forms and the biped
      base no longer share one column. Animation geometry audit clean; audit still 0 pairs.
- [x] **Quadruped, biped and insect bodies** (v0.66.0). Four quad frames (`sprint`/`heavy`/`sway`/`low`),
      `torsoColumn` with `hunch`/`upright`/`slouch` for the bipeds, and a segmented abdomen + rimmed thorax
      for the insects. 91 creatures converted; audit 0 pairs, connectivity clean; 1x and 2x in-game
      captures per family; evolution ornaments checked at 10x.
- [x] **Motion with mass** (v0.67.0). A motion preset per body plan (amplitude, phase, appendage lag,
      chest heave, walk stride, attack lean) and four poses beyond idle: walk, attack, hurt, faint, wired to
      real screens (roamers walk, the player lunges while a move resolves, 0 HP faints). Follow-through on
      quad tails, the frill fan, the avian tail fan, the serpent hood, insect antennae and scarecrow boughs.
      `npm run art:motion` gates all 6,200 shipped frames: 0 collisions at or above 0.90, 0 masses separated
      by animation. Fixed on the way: the stage-two crab's slab of double claws (it ran to both box edges),
      beaded mantis antennae, the serpent's bead ridge and stripe scutes, Acorny vs Stalklet.
- [x] **The coiled serpent body** (v0.68.0). `serpentBase` is one continuous spiral spine stamped once:
      a tail hooking out of the bottom of the loop, 1.25–1.75 turns, and the same tube becoming the neck.
      Open loop + a neck that crosses it. Three other constructions were built and rejected with reasons
      (D71). Grounded: no bob on the coil, half heave, tail trails sideways. Landed `hurt` at 1×: knock-back
      + 3–5 lean + shut eyes. Coilit added to Millrace Path roamers. Gates 0/0 across 6,200 frames.
- [ ] **Next art pass: the worst remaining silhouette pair.** Staticub vs Frostcub sits at 0.897 in idle
      frame 0 and is the top of the audit; the pairs below it are same-plan lookalikes. Give one of each pair
      a structural difference — a rime shelf bristling off Frostcub's back against Staticub's smooth coil, a
      mane or tail where the other has none — and hold `art:motion` at 0/0. Then the field: four roamers is
      thin for a world this size, so add a second roamer to Alder Hollow, Slagmoor Road and Cairn Hollow with
      a species from each zone's own encounter table.
- [ ] After that: the four deliberately bespoke bodies mapped in `docs/creature-art.md` (crystal and
      wraith blobs, vine and kraken serpents) if any of them still reads thin at 1x. The biggest remaining clusters are
      the blobs that are a shape with a face, the six generic serpent bodies, and the shared avian
      body. Use `scripts/dup-audit.ts` plus `docs/creature-art.md` as the map; pick one cluster and
      give it its own torso construction the way the frill form did for limbs.
- [x] **Art contract documented** (v0.63.0): `docs/creature-art.md` covers the draw stack, the
      seven quadruped forms, each silhouette knob, the six eye constructions, the proof tools and
      the traps. Read it before adding a plan.
- [ ] Next art pass: the shared plans still carry ~70 of 83 lines on six skeletons. Extend bespoke
      plans to the biggest remaining clusters (blobs with a face and nothing else; the six
      generic serpent bodies). Use `scripts/dup-audit.ts` plus `docs/creature-art.md` as the map.

- [x] **Redraw a creature line on its own skeleton** (v0.50.0): the Emberling line is a bespoke
      three-stage wolf with a brush tail, mane and stage-specific fire, drawn with a frame counter
      for tail sway, ear flick and flame flicker; the line is `quad` in the data so its ACT reads
      Pet/Fetch. Reviewed at 144 px and in a real battle.
- [x] **Redraw the Finlet line** (v0.51.0): Finlet → Shoalfin → Tidalisk are now drawn as fish —
      tapering body, caudal peduncle, forked tail, dorsal sail, paired pectorals, eye and mouth on
      the head, pale belly under a dark waterline — instead of the shared serpent coil. The third
      stage is `Shoalfin` in the data, not `Tidefin`.
- [x] **Redraw the Spriglet line** (v0.51.0): Spriglet → Thistlevine → Briarwold are drawn as deer —
      small cranium on a narrow neck, slim legs with hooves, short deer tail, bone antlers rooted in
      the skull with sky between the tines — and each stage has its own mass, mane and crown.
- [x] **Redraw the boar plan** (v0.52.0): Puddlet, Brinemaw, Cloudpup, Titanslate and Voltmane are
      a heavy hoofed beast with a two-mass body, low jawed head, disc snout and cloven hooves, plus
      type ornaments that change the outline (dorsal fin and shards, bristle ridge, stone shell and
      horn).
- [x] **Redraw the bat plan** (v0.52.0): Chirpet, Skatide and Galecrest are a perched bird with a
      shoulder-mounted layered wing, beak, talons, tail feathers and a crest.
- [x] **Ground the fish** (v0.52.0): the fish family casts a contact shadow at the ground line; the
      rule is recorded in `DECISIONS.md` (D49).
- [x] **Redraw the insect plan** (v0.53.0): Chillbug and Chillcarapace are a frost beetle — domed
      elytra with a seam and ribs, a pronotum plate, a head with a compound eye, mandibles and
      clubbed antennae, six articulated legs planted on the ground, and an ice crest on the
      pronotum that grows and leans back per stage.
- [x] **Redraw the drake plan** (v0.53.0): Fernick, Frondrake, Elderfrond, Marshwake, Cloudhound,
      Obsidrake, Zaplet, Staticub, Capacitoad and Frostcub are a quadruped drake — hip/barrel/chest
      masses with a lit back, four clawed legs, a curved neck to a jawed snout, a counterweight
      tail, a horn and type crest that grow per stage, and a shoulder-mounted leathery wing that
      folds, half opens and spreads. No species on the plan uses the shared doll.
- [x] **Per-species build knob** (v0.53.0): `Ctx.build`/`BUILD_BY_NAME` took Titanslate and
      Brinemaw from 163 px to 970 px apart in silhouette; the rule is in TESTING.md.
- [x] **Redraw the mantis plan** (v0.54.0): Marlbug and Marlcarapace stand on a
      hanging abdomen, tall thorax, short pronotum, wide triangular head and a spined raptorial pair
      that folds and opens per stage.
- [x] **Redraw the bee plan** (v0.54.0): Hearthbug is a banded bee with a swinging stinger, a fur
      collar, six jointed legs and two veined membrane wings; the three builds furl, half-open and
      spread the wings and add bands.
- [x] **Creature growth + two broken sprites** (v0.58.0): base plans compute body
      mass, leg, head and neck from `evoStage` and publish `ctx.geo` for the ornament
      layers; Flurrend's aura moved behind the body (it rendered as an empty ring);
      the third-stage crown's horizontal rays removed; armoured plates are a ridge, not
      slabs; Snowveil pinned to its own wisp signature; Eelip given a head. Review tools:
      `npm run art:sheet` (2x contact sheets) and `scripts/art-shots.mjs` (in-game shots).
- [x] **Biped families, cross-arch duplicates, the band, serpent coils, Quarryclaw**
      (v0.59.0): all five specialised biped plans rebuilt on `taperedLimb` /
      `jointedArm` / `jointedLeg` with stage-driven joints; Permafrost became an ice
      bear on the build knob; the serpent coil is a stack with a tail hook, a hood from
      stage one, a blunt muzzle and a sixth "dune" form for Sandwrithe; Quarryclaw's
      crate was a bar mane plus a dotted dome, both redrawn; Ashwarden's band was two
      orphaned overlay fists (D56) and is gone.
- [ ] **Creature art, next** (in order): one face language per biped plan
      (KNOWN_ISSUES 28); a systematic same-type duplicate audit (29); serpent jaw with
      a hinge (30); then the blob and insect heads, which have had no pass yet.
- [x] **Fence composition pass** (v0.57.0): run-aware rails and posts, a continuous
      depth rail on vertical runs, capped ends with braces on short runs, a lone tile as a
      single braced post, terrace-break caps, zone-tinted timber; Vesper Keep's two dead 2×2
      rail blocks and Thornhollow's roof-occluded rail deleted. Proof in TESTING.md.
- [ ] **Ten things the game most needs next** (v0.55.0 review, in order):
      1. ~~two-tile fence runs and the loose 2×2 rail blocks in Vesper Keep read as
         fragments~~ — done in v0.57.0 (KNOWN_ISSUES 24 now covers only terrace steps);
      2. props that answer when you interact with them (26);
      3. `bipedHooded` is the largest unredrawn plan — every hooded trainer and
         villager shares one body (see 28: growth landed in `bipedBase` in v0.58.0,
         the five specialised biped plans are untouched);
      4. the bee's membrane wing at 96 px (23);
      5. the mantis's 2 px legs and bright claw (22);
      6. `serpent` forms still come off the coil;
      7. encounter variety on the long northern roads: too many wild battles
         reuse the same two-stage pairs;
      8. side quests have no tracker: a quest log tab in the journal;
      9. the post-chapter-two world has few reasons to return to the early towns
         beyond shops;
      10. sound: town and route music are single loops, and there is no ambience
          layer.
- [ ] **Redraw the next-worst lines**: `bipedHooded`, `insectBee`'s stage-2/3 builds (unused by the
      dex), `serpent` forms and `quad` forms other than the wolf and the drake.
- [ ] Give the bee's membrane wings a solid silhouette at 96 px: the mesh reads as translucent at
      144 px but as dots at sprite scale (KNOWN_ISSUES 23).
- [ ] Give the beetle's legs one more pass: six 2–3 px legs read at 144 px but the front pair is
      the weakest line in the family, and `beetleGreat` has no species to play (KNOWN_ISSUES 20).
- [ ] If the main chunk has to come down: split `creatureArt.ts` behind a dynamic import at the
      first screen that needs a sprite (DECISIONS D50, KNOWN_ISSUES 21).
- [ ] Review every species' eight idle frames at display scale, not just frame 0.

- [x] Outdoor projection pass: 0.72 ground depth, 0.49 shear, counter-scaled trees/roofs/characters,
      per-settlement roofs and facade details, doors on their authored tile, continuous elevation
      across zone seams and eased terrace climbs (v0.44.0).
- [x] Walk the new camera on a real display: Alder Hollow → Millrace seam, a terrace climb, stairs,
      and Highfen's tall roofs. Done in v0.44.1 with `scripts/visual-qa.mjs`; fixed the camera snap
      and both seam tears it exposed.
- [x] Seam hedges: one map now owns the treeline and the other paints brush (v0.44.2).
- [x] Roof headroom at a map's north edge: offending buildings moved off the first rows and a check
      holds the rule (v0.44.2).
- [ ] Make a seam read as deep forest rather than one hedge line: a second, darker row set back a
      tile, or taller pine variants on border rows.
- [ ] Plateau edges: terraces are still hard steps. Bevel or round the bank tops so long banks read
      as slopes at a distance.

- [x] Replayable credits: a “View credits” button in the journal after `creditsSeen`.
- [x] Post-game journal chapter after the eighth sigil: rematch wins/peak, all 36 trainers, complete
      guide; visible chapter title and rematch-peak sidebar; Warden count separated from route Aces
      (v0.24.0).
- [x] Route ledger for post-game trainer hunting: all 36 names, class, zone, beaten mark and rematch
      tier, with accessible row labels (v0.25.0).
- [x] Generated-art detail pass: creature markings, townsfolk variation, facade/roof detail and 45
      non-colliding street props across the towns.
- [x] Trainer-class battle intro variations (Warden, Ace, Pilgrim) before the trainer's authored
      lines; rematches skip the frame. Browser-checked all three paths (v0.41.0).
- [x] Trainer-class identity: persistent class tag and first-meeting title card (v0.41.0). Phone
      width and reduced-motion presentation remain unverified; the rematch path was walked.
- [x] Campaign level curve: story trainers and Wardens scale to Lv. 100, wilds remain boss−2…−5, and XP
      plus party sharing reach the cap on the normal route (v0.42.0). Human full-run pacing and a
      phone-width battle remain unverified.
- [x] Fix the one Slagmoor scenery door: the third house is now Tamsin's House with an interior,
      resident, shelf item and return warp (v0.27.0).
- [x] Battle-scene polish: layered zone/type arena, biome silhouettes, clouds, fireflies, static
      weather texture, entrance and idle beats, long-name HUD fit (v0.28.0).
- [x] Creature silhouette families: 38 forms across six body plans, line-stable secondary traits,
      Creepcap/Sunbloom split, and smoke guards against a return to one shape per archetype
      (v0.29.0).
- [x] Evolution anatomy: stage-aware back/front layers grow real new silhouettes at second and final
      forms; every evolution edge is smoke-guarded at 300 changed pixels (v0.30.0).
- [x] Art-direction pass: 96×96 animated creatures, low-poly outdoor/battle sets, and preserved
      pixel-art interiors (v0.31.0).
- [x] Long-climb balance: level cap 100, level-6 starters, boss-relative wild bands, smoothed XP and
      body-plan/signature move sets (v0.32.0).
- [x] Post-game long road: after the credits, wild encounters follow the party's median level up to
      Lv. 100, with level-100 and 10-wild-win journal aims and an explained wild rule (v0.36.0;
      median anchor v0.43.1).
- [x] Browser-play the post-game loop at phone width (560×882): five catches, route-eased Lv. 93
      encounters and Lv. 98–100 last-route encounters; common catches took one tuned throw.
- [x] Automated browser smoke: title → creator → starter → Juno → journal via Playwright, plus a
      CI workflow (v0.43.1).
- [ ] Browser-play the long road at 1440×900 and run a full human 151-species loop.
- [x] Creature idle cost: gate the shared clock to visible sprites, stop off-screen image swaps and
      skip off-screen guide/box layout with `content-visibility` (v0.39.0).
- [x] Field guide cost re-measured (v0.45.0): the `.menu-body` scroller samples **60 FPS** at the
      top and mid scroll in the cloud Chromium, so the 29 FPS note was a stale measurement rather
      than a live defect. Window it only if a low-end device ever reproduces the cost.
- [x] Undertale battle layer: timing strikes, per-body-plan ACT/CHECK and wild encounter banter
      (v0.33.0).
- [x] Frame-budget pass: static arena lights, no persistent sprite filters, paint containment,
      default-on FPS counter and Auto performance (v0.34.0).
- [x] Overworld presentation: cosmetic terraces, fixed south-east camera, faceted cliffs, contact
      shadows, row-sorted trees/buildings and corrected actor/building scale (v0.37.0).
- [x] Town-house massing: 112 px two-storey walls, pitched gable roofs, timbered gables and a visible
      east wall, still on the original `H`/`D` footprint (v0.38.0).
- [x] Town silhouette and ground calibration: 84 px walls, 42 px roofs, gable in front of the roof,
      entrance thresholds, broad ground tone and worn paths (v0.40.0).
- [ ] Projection-consistency spike: foreshorten the ground plane, choose one camera pitch and test a
      corrected 2.5D target against the baked board before changing the renderer.
- [ ] Alder/Millrace water seam: shared channel or a deliberate embankment; currently a map redesign.
- [x] Narrow-window fit: lower the fit floor so the full frame is visible at 568px rather than
      cropping the right-hand menus (v0.36.0).
- [x] Title-screen art pass (v0.49.0): a drawn night view of Vespera — the moon
      ringed by seven of the eight sigils, three low-poly ridges, fog, pines, the
      road north tapering to a lit pass and the three starters on the hillside —
      as one static SVG. The audit holds the wordmark clear of the subtitle at
      every text step.
- [ ] Refresh the README screenshots from the current build.
- [ ] Camera framing for tall roofs near a map's north edge; the ridge can leave the play frame.
- [ ] Optional: bulk "release duplicates" filter in the box (current release is one at a time).
- [x] Music per place (v0.45.0): eight settlement motifs, foundry/cairn/credits themes, harmony
      and pad voices, fight themes by trainer class (wild, mercy, Ace/Pilgrim, Warden/Provost,
      Keeper), and 0–100% music/effects volume sliders with an effects Test button.
- [ ] Ear-check the soundtrack on hardware with speakers: levels against the effects, loop seams,
      whether each town's motif suits it. Structural checks cannot hear a mix.
- [ ] Crossfade a theme change (~300 ms) instead of a hard cut; today the old loop stops on the
      next zone frame.
- [x] Text-size option independent of the window scale (v0.46.0): four steps
      (0.9/1/1.15/1.3) in Settings → Text with a live sample, one CSS variable
      behind every font size, snapped on load, audited across 39 screens at both
      extremes with `scripts/text-size-qa.mjs`.
- [x] Map tab rebuilt as a schematic (v0.48.0): fixed-size cards per outdoor
      stretch placed from the zones' own world offsets, road lines between
      stretches that really share an edge, a current-position marker, sigil
      diamonds on Warden towns, a legend, and a fitted map instead of a 1,200 px
      drawing clipped to a dark slab. Guarded by the audit's map-label and
      below-fold checks.
- [x] Text-size matrix (v0.47.0): wide 1440×900 and narrow 560×882 at 0.9/1/1.3
      over 102 screens including the credits, with clipping, control-overflow,
      sideways-scroll and truncation checks and a failing exit code. It caught the
      party flavour clamp and the cramped two-per-row party grid; both fixed.
- [ ] Add the 'whole' and '2×' window-scale modes to the text matrix, and a phone
      narrower than 560px.
- [x] Every battle panel is drawn over the player's card, so Moves, Act, Bag,
      Party and Mercy now repeat the active creature's vitals in the header, and
      Act and Mercy show the foe's too (v0.48.0). The audit gained a row-overflow
      check for the head at Largest text.
- [ ] Visual pass for town and interior-hall arena variants, plus reduced motion.

## P3 — presentation / accessibility

- [x] Colour-independent status cues in battle (`▲` burn, `◆` poison, `☾` sleep, `ϟ` paralysis,
      `❄` frostbite), with written labels and effect tooltips; browser-checked the burn chip.
- [ ] Text-size option independent of window scale.
- [ ] Reduced-motion coverage for weather overlays and credits.
- [x] On-screen 1–4 badges on every battle move button; browser-checked all four at 1440×900.
- [x] Dedicated Soothe/Spare/failed-Spare cues and a calmer `mercy` battle-music state (v0.26.0);
      audio execution/theme state browser-checked, not audibly monitored.

## P4 — performance

- [x] Profile `WorldView` during a camera pan and memoise the tile layer per zone.
      (v0.16.1: zone tiles baked into one image; animated overlays cached.)
- [x] Measure and record frame timing during a camera pan in `TESTING.md`.
- [ ] Profile a 96-card box with the same method.
- [ ] Verify creature sprite data-URL cache hit rate across battles.

## P5 — release

- [x] Electron packaging for Windows and Linux, with installer/portable/zip and AppImage/tar outputs
      (v0.35.0).
- [ ] Code-sign the Windows installer and add a macOS build (certificates/toolchain needed).
- [ ] Merge the development branch into `main` (user-level; see `NEEDS_USER.md`).
- [ ] Final human playtest and balance pass.

## Done (kept for the record)

- [x] Six biped face languages (`faceEye`, `stitchedMouth`, `jawLine`) — v0.60.0.
- [x] Shared hinged-jaw `serpentHead` for the cobra and dune serpents — v0.60.0.
- [x] Duplicate audit: normalised-silhouette IoU, avian cluster fixed per form — v0.60.0.
- [x] `scripts/anim-shots.mjs` frame-by-frame animation evidence; faint sink added — v0.60.0.

- [x] 151-creature guide with habitats, evolution and filters.
- [x] All eight sigils, eight towns, five routes, four interiors.
- [x] Chapter two: north road, five Warden towns, Vesper Keep, Provost and credits.
- [x] 36 trainers with rematch ladders; full trainer sweep in the bot.
- [x] Weather mechanical in battle and visible in the HUD.
- [x] Box sort/release with keeper protection.
- [x] Save export/import; instant battle speed; ending credits.
- [x] Side-view walk facing, steady held-key cadence, transform-based camera, baked zone maps and a
      toggleable FPS counter (v0.16.1).
- [x] Autosave plus three manual slots, title-screen picker, guarded New Game and legacy-save
      migration (v0.17.0).
- [x] Remappable movement/confirm/cancel/menu/run bindings with conflict rejection, reset defaults,
      dynamic help and reload persistence (v0.18.0).
