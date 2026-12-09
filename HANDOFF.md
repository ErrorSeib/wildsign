# Handoff

Updated 2026-12-09 (v0.76.70). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.70

- **Millrace Path is closed: 29 of 29 grass species hand drawn**, plus the roamer Boughbeast. Everything
  goes through `ROUTE_HAND` + `routeOne()` in `creatureArt.ts`.
- **Look-alikes that remain** (named in the README): Fluffin / Chirpet / Pipwing (three small round birds),
  Rootling / Mossip (round with a crown), and Sunbloom's face is small at 1x.
- **The labelled row** is `C:\\work\\wildsign-review\\art-0.76.70\\route-all-1x.png`; the in-world frame is
  `route-in-world.png` on Millrace Path.
- **Capture recipe that works:** playwright, `game.zoneId = 'millrace_path'` (the zone lives on the store),
  roamers placed on the grass, screenshot. `spritesheet.ts` fails with more than about 15 names in one call;
  render in two halves and put them side by side in HTML.
- **Driver recipe for the packaged window:** click the console input, then Enter as its own key press with a
  real scan code; the mouse wheel scrolls the party panel. `warp` works in the release build.
- Machine rule: one dev server on 3000; no parallel build or render; bump `package.json` to the changelog
  version BEFORE the gates; eight of eight gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Next

- **Repack first.** The exes carry 0.76.69; 0.76.70 is source only. Close the app, delete `win-unpacked`, build, pack, launch, record both sizes.
- Then the next route, same method: read the zone data, highest weight first, one at a time, check the 1x row.

## Current build: v0.76.69

- **Millrace Path: 22 of 29 hand drawn.** Six added in 0.76.69 with their own plans (puddle, tinybird,
  thorn, vine, fluff, coral). Seven still old: Stalklet, Sunbloom, Depthlamp, Krakenet, Foamwright,
  Breezlet, Boughbeast.
- **`warp` works in the packaged build** (it was always unconditional in `console.ts`; the old bundle was
  the reason for "Unknown command"). The packaged party screen shows two cards at a time, so a frame with
  three species needs two captures or a scroll.
- **Driver rules:** click the console input before typing; send Enter as its own key press with a real scan
  code (`MapVirtualKey`); the mouse wheel scrolls the party panel (`mouse_event` 0x0800).
- **Pairs that read alike:** Mossip / Pebblit (low wide bodies); Driftling / Bubblit (pale shapes under a
  body). Coralit's branches read as antennae at 1x.
- Machine rule: one dev server on 3000, stopped at the end; no parallel build or render; bump
  `package.json` to the changelog version BEFORE the gates; eight of eight gates in one run with a 200 from
  127.0.0.1:3000 before `test:text`.

## Parked

- The wider dex still uses the old builds; the owner has not answered yes or no.

## Current build: v0.76.68

- **Millrace Path: 16 of 29 species hand drawn.** The first eight in 0.76.66, the next eight in 0.76.67,
  and Bubblit, Gulpip and Crabble redrawn in 0.76.68. All go through `ROUTE_HAND` + `routeOne()` in
  `creatureArt.ts`. Thirteen still use the older builds.
- **The packaged window can be driven again.** The console input needs a click, and Enter needs its own
  key press with a real scan code (`MapVirtualKey` in `scripts`-style PowerShell). Text plus Enter in one
  burst does not submit. `warp` is not a command in the release build, so the window cannot be moved to a
  route from the console; the party screen is the reliable way to show several species at once.
- **The zone lives on `game.zoneId`**, not on the save. Setting `game.s.zone` or `game.s.zoneId` does
  nothing. That was the 0.76.66 in-world capture bug.
- **Still weak:** Crabble's right claw is easy to miss at 1x; Bubblit's tentacles are nearly lost.
- **Exes:** the 0.76.66 installer and portable are current for the art up to 0.76.67; 0.76.68 changed the
  source (three redraws), so the next pass should repack first.
- Machine rule: one dev server on 3000, stopped at the end; no parallel build or render; eight of eight
  gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Parked

- The other species on the route and the wider dex still use the old builds; the owner has not answered
  yes or no.

## Current build: v0.76.67

- **Millrace Path: 16 of 29 species hand drawn.** The first eight in 0.76.66 (Mossip, Fluffin, Creepcap,
  Chirpet, Pebblit, Zaplet, Coilit, Petalpuff), the next eight in 0.76.67 (Bubblit, Fernick, Acorny,
  Crabble, Rootling, Eelip, Gulpip, Rayfin). All go through `ROUTE_HAND` + `routeOne()` in
  `creatureArt.ts`. Thirteen species still use the older builds: Puddlet(4), Pipwing(4), Gulpip done,
  Thistlewick(3), Vinesque(3), Driftling(3), Coralit(3), Sunbloom(2), Depthlamp(2), Krakenet(2),
  Foamwright(2), Breezlet(2), Boughbeast(roamer).
- **Weak three:** Bubblit and Gulpip share a body plan and read alike; Crabble reads mostly as a shell at
  1x. Give them another pass before calling them finished.
- **Exes:** `Wildsign-0.76.66-Windows-Setup.exe` (122,631,270 bytes) and
  `Wildsign-0.76.66-Windows-Portable.exe` (111,660,949 bytes). They were built after the first eight, from
  source that also held the second eight.
- **Open proof:** no packaged frame yet with three route species in one view. The PowerShell driver types
  into the console but a submitted line does not run; find out why before relying on it again. The
  browser harness is the known-good path.
- **Capture bug, fixed in knowledge, not yet used:** the store's zone field is `zoneId`; setting `zone`
  does nothing (that is why the 0.76.66 in-world frame was Alder Hollow).
- Machine rule: one dev server on 3000, stopped at the end; no parallel build or render; eight of eight
  gates in one run with a 200 from 127.0.0.1:3000 before `test:text`.

## Parked

- The other species on the route and the wider dex still use the old builds; the owner has not answered
  yes or no.

## Current build: v0.76.66

- **Route 1 is Millrace Path** (`zones.ts`, `millrace_path`). Eight of its species are hand drawn this
  pass through one table, `ROUTE_HAND` + `routeOne()` in `creatureArt.ts`: Mossip, Fluffin, Creepcap,
  Chirpet, Pebblit, Zaplet, Coilit, Petalpuff. The body plan comes from the species (`mound`, `puff`,
  `cap`, `bird`, `rock`, `kit`, `coil`, `flower`); the ink, tones, shadow and eye weight are shared.
- **Twenty-one species on this route still use the older builds** - continue from the `encounters` list
  in `millrace_path`, highest weight first.
- **Starters** stay as they are: Spriglet, Emberling, Finlet, drawn by hand in 0.76.64 and 0.76.65.
- **The owner has not answered yes or no.** Do not start the wider dex until he does.
- Review sheet: `C:\work\wildsign-review\art-0.76.66\sheet.html`.
- Machine rule: one dev server on 3000, stopped at the end; no parallel build; eight of eight gates in
  one run, with a 200 from 127.0.0.1:3000 before `test:text`.

## Parked

- The remaining species still use the old builds; the owner rejected the 0.76.60 battler set.
- Reference sheets: the owner sends downscaled copies.

## Current build: v0.76.65

- **The exes now carry the hand-drawn Spriglet.** Repacked in the fixed order (close, delete
  `win-unpacked`, bump, build, package, launch) and proved by launching the packaged app: the new
  Spriglet sits in the world and fights in a battle. Frames in `wildsign-review/art-0.76.65/`.
- **All three starters are hand drawn:** `sprigletHand()`, `emberlingHand()`, `finletHand()` in
  `creatureArt.ts`, built on shared `roundBody()` and `grow()` so their weight cannot drift apart.
  Emberling and Finlet were drawn after the build step, so they are in source and the web build but NOT
  in the 0.76.65 exes; the next pack picks them up.
- **Old art kept:** `setPaletteMode('old')` for the pre-0.76.64 bodies, `setPaletteMode('rich3')` for
  the 0.76.60 battler.
- **The owner has not answered yes or no.** Do not start the other 151 species until he does.
- Review sheet: `C:\work\wildsign-reviewrt-0.76.65\sheet.html`.
- Machine rule: one dev server on 3000, stopped at the end; no parallel build; port 3100 free.

## Parked

- The remaining 151 species still use the old builds; the owner rejected the battler set as "terrifying".
- Reference sheets: the owner sends downscaled copies.

## Current build: v0.76.64

- **Portable exe fixed:** it quit because the single-instance lock was held by another copy (all copies
  shared one profile). A portable build now uses `PORTABLE_EXECUTABLE_DIR\WildsignData`. Verified: two
  minutes up, one window, `~` opens, own profile logged.
- **Spriglet is now hand drawn** (`sprigletHand()` in `creatureArt.ts`): seed body, two leaf ears, one
  big eye, four green tones, cream belly, amber seed. Tiles' ink weight and lower-right shadow. The
  0.76.60 battler stays behind `setPaletteMode('rich3')`; the pre-battler fox stays on `'old'`.
- **`art:audit`** now uses `SPRITE_SLOTS`, so it agrees with the smoke guard.
- Review: `C:\work\wildsign-reviewrt-0.76.64\sheet.html`.
- Machine rule: one dev server on 3000, stopped at the end; no parallel build.

## Parked

- The other 154 species still use the old builds; the owner rejected the battler set as "terrifying".
- Reference sheets: the owner sends downscaled copies.

## Current build: v0.76.63 - the window stays up, and the three checks pass

- **Cause of the vanishing window:** the only two runs that lost it were started while
  electron-builder was still rewriting `win-unpacked`. Never launch during a package build. Order:
  close, delete `win-unpacked`, build, package, launch.
- **Logging:** `%APPDATA%\Wildsign\diag\main-<time>.log` records `uncaughtException`,
  `unhandledRejection`, `render-process-gone`, `did-fail-load`, `preload-error`, `window closed`,
  `before-quit`, `child-process-gone` and a refused single-instance lock. Read it first next time.
- **Proven on the live window** (`C:\work\wildsign-review\app63\`): console opens on `~` and
  `give Spriglet 20`, `money 5000`, `level 20` submit on Enter; F11 fullscreen and back;
  save survives close and reopen (`Proof`, 5,000, Spriglet Lv20 still there).
- **Open bug: the portable exe exits in about one second** with no window and no process. Not fixed.
- **Item names that exist:** Salve, Poultice, Grand Elixir, Burn Balm, Wake Bell, Antidote.
- Machine rule: one dev server, port 3000, stopped when the pass ends. No parallel build.

## Parked

- Art style pass two: reference sheets (owner sends downscaled copies).
- 20 of 24 Verdant species still use the old build.

## Current build: v0.76.62 - console proven inside the packaged app

- **Console in the packaged app:** `~` opens it, all 13 commands list, and `give`, `item`, `money`,
  `battle` run. Enter had to be taken in the capture phase: the game's window listener ate it.
- **No separate debug build.** The shipped app stays clean; the console is in the game.
- **Installer:** `Wildsign-0.76.62-Windows-Setup.exe`.
- **Proof frames:** `C:\work\wildsign-review\app62\`.
- **Art:** the 20 remaining Verdant species are still old builds; that job waits.

## Parked

- Art style pass two: reference sheets (owner sends downscaled copies).
- 20 of 24 Verdant species.

## Current build: v0.76.61 - packaged app launched, console added

- **The packaged app launches.** `release/desktop/win-unpacked/Wildsign.exe` opens at 1296x728 with the
  Wildsign icon, no DevTools, no menu bar, no dev server. Saves live in the Electron profile
  (`%APPDATA%\Wildsign`) on the private `app://game` origin, so they are not browser storage.
  Screenshots in `C:\work\wildsign-review\app\`.
- **Review surface:** every pass now ends with the packaged app built and launched. Gates run headless
  (`headless: true` in `playwright.config.ts`).
- **Console:** `~` or F9 opens, Esc closes, Up/Down history, never fires from a text field. Commands:
  `give <species> [level]`, `fill [level]`, `dex <species|all>`, `item <name> [count]`, `money <n>`,
  `level <n>`, `heal`, `battle <species> [level]`, `warp <zone>`, `time <dawn|day|dusk|night>`,
  `sigils`, `speed <0.5-3>`, `help`. Code: `src/game/console.ts`, `src/ui/DevConsole.tsx`.
- **`Game.debugBattle()`** is the console's only door into a battle.
- **`speed`** divides the real stride clock in `motion.ts`.

## Parked

- Art style pass two: the reference sheets. The owner will send downscaled copies.
- 20 of 24 Verdant species still use the old build.

## Current build: v0.76.60 - style pass one, four Verdant battlers

- **Direction:** bold anime battler. Rules in priority order live in `docs/ART.md`.
- **Rebuilt (4 of 24 Verdant):** Spriglet (Firefox quad, slit eye), Mossip (Ghost blob, round),
  Acorny (biped, dot), Vinesque (Eel coil, hollow). Each is one saturated colour, a pale belly, one
  accent, hard cel steps, an action pose.
- **`battlerEye(g, x, y, r, shape, white, ink, mood)`** in `creatureArt.ts` is the reusable eye. quad =
  slit, blob = round, biped = dot, serpent = hollow.
- **Not yet rebuilt:** the other 20 Verdant species and the other 131 species. They render the old
  build. Old Spriglet and Mossip are reachable with `setPaletteMode('old')`.
- **Sky:** 45/150 turn rule kept, lightness lifted 24%, so a Verdant battle is a soft violet sky over
  a violet floor.
- **The reference sheets would not open** in this environment. Get them into `reference/shapes/` before
  the next pass, because the target is a picture.
- Render: `C:\work\wildsign-review\art-0.76.60\sheet.html`.

## Next pass

Spread the four rules over the rest of Verdant, one line at a time. Start with Thistlevine and
Briarwold, because they share the Firefox base with Spriglet and only need the stage-two and stage-three
features.

## Current build: v0.76.59 - guard fixed, sky turns, first real motion check

- **The palette guard is green.** `scripts/smoke.ts` now checks `SPRITE_SLOTS` (rich table plus the
  belly and accent of every base) instead of the old `SHARED_PALETTE`. Measured: **0 of 253,839
  pixels outside**. Do not "fix" a future failure by snapping - add the colour as a declared slot.
- **Sky and ridge turn** 150 degrees when their hue is within 45 of the foe's, the same rule as the
  floor. A Verdant battle is violet floor, grey-violet ridge, dark violet-green sky.
- **Motion was checked for real:** a temporary Playwright script walked, took the starter and fought
  three turns with keys. Frames in `C:\work\wildsign-review\art-0.76.59\`. The encounter came from
  the game's API because roamers are random.
- **Next:** the sky change reads as "less green" rather than a colour, because the zone sky is very
  dark. If the top of the frame should carry colour, lift the sky's lightness in the arena.

## Open from earlier passes

- 148 species still use the old parts method; 8 use base shapes.
- Bundle contract: boot chunk about 659 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.58 - backdrop, ground and accents all on the rich palette

- **Battle backdrop:** `src/ui/BattleArena.tsx` is SVG drawn from the zone palette, not an image.
  `richScene(hex)` keeps the hue, drops saturation 14% and lifts lightness 6; every scene colour and
  the CSS variables go through it. Composition untouched.
- **Ground turns away from the foe:** when `hueGap(ground, accent) < 45`, the arena rotates the
  ground 150 degrees. This is what fixes Spriglet and Thistlevine on the Verdant backdrop and Pebblit
  on sand.
- **Accents:** `secondHues` draws the accent from the five anchors plus the ten added hues and never
  repeats the belly colour. **8 of 8 elements have two distinct second colours.**
- **Measured:** mean saturation 47% (45% last pass, 57% before pass two - that figure counted body
  colours only). 0 of 8 families in one narrow hue range.
- **Not checked in motion:** the browser panel pauses timers, so the battle was checked as still
  frames of the running build. Watch a real battle before signing off the feel.
- Render: `C:\work\wildsign-review\art-0.76.58\sheet.html`.

## Open from earlier passes

- 148 species still use the old parts method; 8 use base shapes.
- Bundle contract: boot chunk about 658 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.57 - two colours per creature, whole dex on the rich palette

- **Second material colour:** `secondHues(body)` in `src/game/palette.ts` picks a belly anchor about
  165 degrees from the body hue and an accent about 95 degrees. It is called from `palette()` in
  `creatureArt.ts`, so **all 155 species** have it. `heroTones` passes the same two colours to the
  three study species.
- **Whole dex on `rich4`:** `paletteModeFor` returns `rich4` for everyone; `RICH_SPECIES` is gone.
  `setPaletteMode('old')` still works and is used only by the proof sheet.
- **Ground:** `richTile(hex)` keeps the hue, drops saturation 12% and lifts lightness 4 points;
  `tileGrid` maps the zone palette through it. Every outdoor tile moved at once.
- **Known gap:** the battle backdrop is a painted scene, not tiles, and is still the old muted green.
  A green creature on the Verdant battle does not stand out. Repaint it next.
- **Known gap:** with five anchors, Ember, Stone and Volt land belly and accent on the same anchor.
  Draw the accent from the ten added hues next.
- Mean saturation across the eight elements: 45% on source colours (57% before; the belly is pale by
  design). 0 of 8 families in one narrow hue range.
- Render: `C:\work\wildsign-review\art-0.76.57\sheet.html`.

## Open from earlier passes

- 148 species still use the old parts method; 8 use base shapes.
- Bundle contract: boot chunk about 658 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.56 - the palette is rebuilt; three species use it

- **The flat look was the table, not the rule.** Every derived colour was snapped to a 59-colour table
  built from eight muted type colours, so the hue-shifted ramp collapsed to three tones of one hue.
- **The rich table** (`src/game/palette.ts`): 23 ramps of seven steps plus three neutrals = **164
  entries**, with Midnight, Mystic, Spirit, Amber and Bloom kept as anchors and ten hues added (warm
  red, leaf, sky, bone, deep ink, moss, rust, plum, sand, ice).
- **The rule:** four tones per material, shadow toward purple and blue, highlight toward yellow. The
  15-colour cap is gone from `docs/ART.md`.
- **The switch:** `RICH_SPECIES` in `palette.ts` holds Spriglet, Emberling and Pebblit. They render
  `rich4`; the other 148 render `old` and are byte-identical. `setPaletteMode('old'|'rich3'|'rich4')`
  forces a mode for the proof sheet.
- **Verdict:** the four-tone hue-shifted version is right. But each creature is still one hue - the
  next palette job is a second material colour per creature (belly and accent from the anchors).
- **Backgrounds are now duller than the creatures.** Not changed in this pass; the tiles still use the
  old muted palette.
- Render: `C:\work\wildsign-review\art-0.76.56\sheet.html`.
- Dup 0.872 worst, unchanged. Motion: no weak pose, no still species.

## Open from earlier passes

- 148 species still use the old palette and the old parts method; 8 use base shapes.
- Bundle contract: boot chunk about 657 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.55 - eight species on base shapes, and one full line

- **The method:** base sprite from Willibab's Retromon pack (credit in `docs/ART.md` 1a), read for its
  body plan, then our species redrawn on it. Eight species use it: Spriglet, Thistlevine, Briarwold
  (all on **Firefox**), Emberling (Firehound), Mossip (Ghost), Finlet (Fish), Pebblit (Turtle),
  Shadeling (Eel).
- **The Spriglet line works.** Stage 1 round and big-eyed; stage 2 stands up and opens a collar of
  hooked thorns; stage 3 turns the collar into a bramble mantle with the stone heart showing. At 1x it
  reads as one creature growing. Weak point: Briarwold's mantle is much darker than its body.
- **The six faults from 0.76.54 are fixed** - see `docs/releases/0.76.55.md` for the table.
- **Next art job:** the same three-stage treatment for the other starter lines (Emberling and Finlet
  first), then more first-route species. Copy the base's chest and belly curve, not only its head.
- Render: `C:\work\wildsign-review\art-0.76.55\sheet.html`.
- Dup 0.872 worst, unchanged. Motion: no weak pose, no still species.

## Open from earlier passes

- 143 species still use the old parts method; 10 use the 0.76.50 real-animal plans; 8 use base shapes.
- Bundle contract: boot chunk about 655 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.54 - six species sit on hand-drawn base shapes

- **The method changed again, by the owner's call.** Our own shapes were mediocre, so six species are
  built on base sprites from **Willibab, Retromon (itch.io)**: Spriglet on Firefox, Emberling on
  Firehound, Mossip on Ghost, Finlet on Fish, Pebblit on Turtle, Shadeling on Eel. The base is read
  for its body plan (shoulder, hip, head join, ink gaps) and the species is **redrawn** in our
  palette and outline - not recoloured. Credit and licence terms are in `docs/ART.md` section 1a.
- **Verdicts:** Mossip, Finlet and Pebblit pass. Spriglet and Shadeling pass weakly. Emberling fails:
  its torso is a rectangle with a straight bottom edge.
- **The lesson for the next pass:** copy the base's **chest and belly curve**, not only its head. The
  head has been the strong part since 0.76.52; the torso is what keeps failing.
- Render: `C:\work\wildsign-review\art-0.76.54\sheet.html` (base 6x, ours 6x, battle, world).
- Dup 0.872 worst, unchanged. Motion: no weak pose, no still species.

## Open from earlier passes

- 145 species still use the old parts method; 10 use the 0.76.50 real-animal plans; 6 use this pass.
- Bundle contract: boot chunk about 654 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.53 - rim pass added, three creatures still the only face-first ones

- **The renderer has a rim pass now.** `rimLight()` in `src/game/creatureArt.ts` runs after
  `finish()` and puts one 1 px line one step lighter than the body on the top-left edge, one pixel
  inside the ink contour. It is **opt-in per species** through `RIM_LEFT`; every other species keeps
  the old flat finish. Proof: a cell-by-cell compare of the 155-species sheet shows 3 cells changed
  and 152 byte-identical.
- **Faces read the mood.** `heroEye(g, x, y, r, white, brow, mood)`: brow down for attack, eye half
  shut for hurt, 1-2 px of change.
- **The three:** Spriglet (squirrel sitting up), Emberling (badger cub crouched), Mossip (toad
  squatting). Bodies now have a shoulder, a waist and a hip, and the tail, paw and hind leg are
  separate clumps.
- **Verdict:** Mossip passes. Spriglet and Emberling do not - their torsos are still slabs. The next
  art job is to build the **chest and shoulder from the animal first**, then hang the head and limbs
  on it, and only then convert more species.
- Render: `C:\work\wildsign-review\art-0.76.53\sheet.html`.
- Dup 0.872 worst, unchanged. Motion: no weak pose, no still species.

## Open from earlier passes

- 141 species still use the old parts method; 10 use the 0.76.50 real-animal plans; 3 use this pass.
- Bundle contract: boot chunk about 646 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.52 - STUDY PASS. Three creatures are face-first; the rest are not.

- **The method for these three:** face first, then body. Eye = 6 px white sclera, 2 x 3 pupil, one
  highlight, 1 px brow. Head = two fifths of height. Legs cut apart with ink. Drawn height 90 px of
  the 96 px sprite buffer (was about 66). Colours: one base, one shadow, one highlight, one accent
  used three times, one ink outline.
- **Done this way:** Spriglet (squirrel sitting up), Emberling (badger cub crouched to spring),
  Mossip (toad squatting). New functions: `sprigletHero`, `emberlingHero`, `mossipHero`, plus
  `heroEye`. The ten from 0.76.50 keep their older plans; the other 141 rows are untouched.
- **Verdict:** Mossip passes. Emberling's head passes, body fails. Spriglet passes weakly.
- **Not done:** the pale rim light on the top-left (the renderer inks one flat outline and has no rim
  pass), mood-changing eyes, and the bodies are still plain blocks under good heads.
- Render: `C:\work\wildsign-review\art-0.76.52\sheet.html`, with a reference crop beside each.
- Motion: no weak pose change, no barely-breathing species. Dup worst pair still 0.872.

## Open from earlier passes

- 141 species still use the old parts method. The next art job is to convert more of them with this
  face-first order, not to add material rules.
- Bundle contract: boot chunk 646 kB against 600 kB - see `docs/releases/0.76.49.md`.

## Current build: v0.76.50 - THE METHOD FOR CREATURE ART CHANGED. Ten of 151 are done.

- **The method is different from 0.76.49.** Every species used to be assembled from the same parts
  (plate, spike, cap, glowing seam, wedge jaw), which is why all 151 read as "AI pixel monsters".
  Each new species now starts from **a real animal named in one line**, then a written silhouette
  (widest part, head position, feet on the ground, what it is doing), then **one closed body** with the
  eye, feet and front where that animal has them. Parts helpers are surfaces only.
- **Ten species are converted:** Spriglet (squirrel), Emberling (badger cub), Finlet (minnow),
  Coilit (grass snake), Mossip (toad), Pebblit (tortoise), Fluffin (sparrow), Bubblit (seal pup),
  Snowlet (arctic hare), Shadeling (cat in shadow). **The other 141 still use the old parts method** -
  converting them is the next art job, and it must use the new method, not the old helpers.
- New functions live in one block above `creatureGrid` in `src/game/creatureArt.ts` and are
  dispatched by a name chain before the old branches. **No old species function was rewritten.**
- **Weakest of the ten:** Emberling (face reads as a pale patch, not a badger), Bubblit (seal reads
  as a whale with a snail's head), Spriglet (paw and seed husk too small at 1x), Shadeling (rim light
  looks like a helmet). Read `docs/releases/0.76.50.md` before touching them.
- Renders: `C:\work\wildsign-reviewrt-0.76.50\sheet.html` - both rows, captions, a battle and a
  world frame per species.
- Dup: worst pair **0.872 Basaltine / Monolith**, **0 pairs at 0.90 or above**, none of the ten in the
  top eleven. Motion: one weak pose change, **Glacern**, not one of the ten.

## Bundle contract is still open: boot chunk 646 kB against 600 kB

See `docs/releases/0.76.49.md`. The options and their costs are a decision for the owner.

## Current build: v0.76.49 - BL-096 progress. The 600 kB contract is NOT met, by 46.25 kB.

- **Boot chunk: 646.25 kB** (gzip 205.07 kB), down from 775.79 kB (gzip 244.02) in 0.76.48.
  All JS including the two lazy files: 655.25 kB.
- **What changed:** React 18 is aliased to **Preact 11** through `preact/compat` in
  `vite.config.ts`. Six React APIs are used and there are no portals, Suspense or lazy, so no
  component changed. Saved **129.54 kB** (gzip 38.95 kB).
- **Startup:** 343 ms to the first usable frame (5 runs: 296-458 ms) against 357 ms before (323-385).
  No regression.
- **Dup:** 0 pairs at 0.90 or above; worst 0.872 Basaltine / Monolith. **Motion:** 0 ink separated,
  6200 frames. No art code changed, so both carry over.
- **Eight gates green in one run** with a fresh dev server on port 3000.

## Where the 646 kB is

Measured with esbuild `--analyze` (minified): `game/creatureArt` 201 kB (31%), `game/zones` 47,
`game/store` 45, `game/creatures` 31 (the dex prose), `game/north` 24, `game/interiors` 24,
`ui/MenuOverlay` 22, `ui/lowPolyMap` 20, `game/act` 17, `game/moves` 16, `ui/BattleView` 16,
`ui/BattleArena` 12, `ui/SettingsPanel` 11, `game/acts/*` 48, Preact + compat ~12, everything else
~100. There is **no dead code**: of 323 functions in `creatureArt.ts`, the only six not called by
name are the body-plan plans, and the plan map reaches them.

## DECISION FOR THE OWNER: how to close the last 46.25 kB

Each option below meets or nears the contract, and each costs something. None was taken in this
pass because each trades a player-visible thing.

| option | saves | what it costs |
| --- | --- | --- |
| 1. Cut authored content (prose in `game/creatures`, `zones`, `interiors`) | ~46 kB gets there | Loses writing and map detail. Refused without approval. |
| 2. Lazy-load `game/creatureArt` behind the world screen | boot chunk ~445 kB, **passes** | Total shipped bytes unchanged. The first world frame waits on a fetch - the stall `docs/PERFORMANCE.md` section 4 spent a pass removing. Would need a silhouette placeholder for one frame. |
| 3. Preact without `compat`: own 6-line `createRoot` shim, import from `preact` and `preact/hooks` | ~8-10 kB | Small; touches every component's import path. |
| 4. Drop `@capacitor/core` from the boot chunk (read `window.Capacitor` directly) | 7.5 kB | Cannot be verified here: needs an Android build (BL-094). |
| 5. Rewrite `creatureArt` as data tables read by one interpreter | est. 40-60 kB | Days of work and a regression risk across 151 species and 8 elements. |

Options 3 and 4 together give about 630 kB - still 30 kB over. **Option 1 or 2 is the only way to
reach 600 kB**, and both are the owner's call. Recommended: option 2 with a one-frame placeholder,
or accept 646 kB for a desktop app whose bundle is read from local disk.

## Everything else from the art pass is closed

- Review page: `C:\work\wildsign-review\gallery.html`, all 151 species at 1x and 8x.
- All 151 species drawn; 144 per-species plans, 7 shared family plans; none on the generic plan.
- Eight element rules in `docs/creature-art.md`.

## Still open beyond art

- **BL-094, Android packaging.** Not started; needed to verify option 4.
- **Weakest reads:** the two worst dup pairs (Basaltine / Monolith 0.872, Glaciern / Monolith 0.868).

## Lessons that keep paying

- `ellipse(g, ..., null)` **erases** what it covers.
- Separate pieces must **overlap by 1 px** or the hurt warp splits them; a base must reach the floor.
- Build metal and glow from `body`/`belly`, never `accent`.
- **Check port 3000 before a gate run**; `test:text` needs a fresh dev server.
- `npm run build` prints the real sizes; esbuild `--analyze` gives the per-module table.

## Tooling

- `node scripts/art-shots.mjs [Species...]` - battle and world frames.
- `python scripts/review-page.py` - rebuild the review page.
- `node scripts/_startup.mjs <url> [runs]` - time to the first usable frame on a built app.
## Current build: v0.76.48 - tidy-up. Nothing is left open.

- **Review page: `C:\work\wildsign-review\gallery.html` - COMPLETE.** All **151 species**, each
  with its battle frame and its world frame at 1x and at 8x, grouped by element in dex order, with
  the version, the top dup pair and the motion number at the top. 129 KB (131,734 bytes), one file,
  offline, no server. Rebuild with `python scripts/review-page.py`.
- **Renders:** `C:\work\wildsign-reviewrt-0.76.48\`.
- **Dup:** 0 pairs at 0.90 or above. Worst 0.872 Basaltine / Monolith, 0.868 Glaciern / Monolith,
  0.866 Hush / Wildsign.
- **Motion:** 0 ink separated, 6200 frames.
- **No species is missing a battle frame or a world frame. No species is on a generic plan**
  (144 per-species plans, 7 shared family plans).

## The gate note, accurate

Eight gates, one run, with a **fresh** dev server on port 3000 up: `tsc`, `npm test`, `battle:pass`,
`play`, `play:trainers`, `test:text`, `build`, `playwright` - all exit 0.

- `npm run test:text` **needs a server**: `scripts/text-size-qa.mjs` drives
  `http://127.0.0.1:3000`. With no server it fails `ERR_CONNECTION_REFUSED`; with a **stale** server
  it times out waiting for the screens. Clear port 3000, start one server from the current tree,
  then run the gates.

## The creature art pass is closed

151 species, all drawn: 144 per-species functions and 7 on rebuilt family plans
(Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/Pyrewolf, Hearthbug). All eight element rules are in
`docs/creature-art.md`.

## What is left for the art work beyond creatures

- **BL-096, bundle size.** Sprite code is one large module; split it so the first load stays small.
- **BL-094, Android packaging.** Not started.
- **Next art job after those:** the two worst dup pairs (Basaltine / Monolith 0.872, Glaciern /
  Monolith 0.868) and per-species plans for the seven that share family plans.

## Tooling

- `node scripts/art-shots.mjs` - battle and world frames for every species; add names to shoot only
  those, e.g. `node scripts/art-shots.mjs Iciknight`.
- `python scripts/review-page.py` - rebuild the review page.
- `node scripts/_montage38.mjs <out.png> <cols> <files...>` - lay captures on one sheet.

## Lessons that keep paying

- `ellipse(g, ..., null)` **erases** what it covers.
- Separate pieces must **overlap by 1 px** or the hurt warp splits them.
- **A base must reach the floor line** (Nightwarden, Sandwrithe, Cobblet).
- Build metal and glow from `body`/`belly`, never `accent`.
- Rebuild the sheet bundle and the dup bundle after every edit.
- **Check port 3000 before a gate run.** The text gate needs a fresh server.
## Current build: v0.76.47 - closeout. NO species is on a generic plan.

Every element is drawn and every species has its own plan or a plan in a rebuilt family line.
**Cobblet and Icikle, the last two on the generic plan, are drawn in this pass.**

- **Review page:** `C:\\work\\wildsign-review\\gallery.html` (one offline file, every species by
  element in dex order, battle and world frames at 1x and 8x, numbers at the top).
- **Renders:** `C:\\work\\wildsign-review\\art-0.76.47\\`.
- **Dup:** 0 pairs at or above 0.90. Worst 0.872 Basaltine / Monolith, 0.868 Glaciern / Monolith,
  0.866 Hush / Wildsign.
- **Motion:** 0 ink separated, 6200 frames.
- **Eight gates green.**

## The creature art pass is closed

151 species, all drawn. 142 by a per-species function (now 144 with Cobblet and Icikle), 7 by the
rebuilt family plans (Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/Pyrewolf, Hearthbug). No species
falls through to the generic plan.

All eight element rules are in `docs/creature-art.md`: Verdant, Tide, Gale, Ember, Stone, Volt,
Frost, Gloom.

## What is left for the art work beyond creatures

- **BL-096, bundle size.** Sprite code is one large module; split it so the first load stays small.
- **BL-094, Android packaging.** Not started.
- **Weakest reads left:** the shared family plans (Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/
  Pyrewolf, Hearthbug) are good but not per-species. After those, the two worst dup pairs
  (Basaltine/Monolith 0.872, Glaciern/Monolith 0.868) are the next art job.

## Lessons that keep paying

- `ellipse(g, ..., null)` **erases** what it covers.
- Separate pieces must **overlap by 1 px** or the hurt warp splits them.
- **A base must reach the floor line.** Nightwarden, Sandwrithe and Cobblet all split this way.
- Build metal and glow from `body`/`belly`, never `accent`: the second type tints it.
- Rebuild `node_modules/.cache/sheet.mjs` and the dup bundle after every edit.

## Tooling

- `node scripts/art-shots.mjs` - battle and world frames for every species in `WORLD_SPECIES`.
- `python scripts/review-page.py` - rebuild `gallery.html` from those captures.
- `node scripts/_montage38.mjs <out.png> <cols> <files...>` - lay captures on one sheet.
## Current build: v0.76.46 - Gloom is finished, and the creature art pass is COMPLETE

Every element is drawn: Verdant, Tide, Gale, Ember, Stone, Volt, Frost and Gloom. The element
order in the dex is Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom.

Renders: `C:\work\wildsign-reviewrt-0.76.46\`.

## The creature art pass is closed

- **All 151 species are drawn.** 142 go to a per-species bespoke plan. 7 more are drawn by shared
  **family** plans that were rebuilt during the pass (Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/
  Pyrewolf, Hearthbug).
- **Two species are still on the plain generic plan: Cobblet and Icikle.** They are the weakest
  reads left in the dex, and they are the first job of the next art pass.
- **Dup:** 0 pairs at or above 0.90. Worst 0.872 Basaltine / Monolith, then Glaciern / Monolith 0.868
  and Hush / Wildsign 0.866. Gloomwing / Dimmoth, the worst pair at the start of this pass, is well
  clear of the top now.
- **Motion:** 0 ink separated, 155 species x 5 moods x 8 frames = 6200 frames.
- **Eight gates green:** tsc, npm test, battle:pass, play, play:trainers, test:text, build,
  playwright.

## Element rules, all in `docs/creature-art.md`

1. **Verdant** - blade edges and a growing frond count.
2. **Tide** - a wet, translucent mass with a hard waterline.
3. **Gale** - swept slates and jointed panels.
4. **Ember** - flame tongues hold a solid body, with an underlight.
5. **Stone** - flat plate faces at hard corners, the dark line on the corner, a rooted base.
6. **Volt** - straight bolts at hard angles, the bright core inside the outline, counted sparks.
7. **Frost** - a hard dome, a vertical curtain, dark seams.
8. **Gloom** - a shadow reads by its rim, not its fill: one light line on the upper edge, a counted
   element (mist, smoke, cloth, bone) holding the shape, and glow only inside a seam or an eye.

## What is left for the art work beyond creatures

- **BL-096, bundle size.** The sprite code is one large module; the build should split the bespoke
  plans so the first load stays small.
- **BL-094, Android packaging.** Not started. It needs the same gates on a device build.
- **Weakest reads left:** Cobblet and Icikle (generic plan), then the shared family plans
  (Finlet/Shoalfin/Tidalisk, Emberling/Cinderpup/Pyrewolf, Hearthbug) which are good but not
  per-species.

## Lessons that keep paying

- `ellipse(g, ..., null)` **erases** what it covers - never use it to inset a body.
- Anything drawn as separate pieces must **overlap by at least 1 px**, or it splits into two masses
  on the hurt warp (Foamwright, Scoria, Sandwrithe, Arcwyrm, Nightwarden).
- A base rim must **touch the ground line**. Nightwarden's cloak stopped 2 px above it and split on
  the hurt warp; that was the last fault of the pass.
- Build metal from `mix(body, dark)`, never from `accent`: the second type tints it.
- Rebuild the spritesheet bundle and the dup bundle after every edit, or you will review the
  previous pass.
## Current build: v0.76.45 - Volt is finished

Done: every Route 1 line, the six stone figures, and all of Verdant, Tide, Gale, Ember, Stone and
**Volt** (Capacitoad and Dynamo were already drawn and were left alone; Zaplet/Sparkspur,
Coilit/Coilfang, Staticub/Staticlaw, Battic/Batticlaw, Pylonlet/Pyloncrest, Joulet/Joulefang,
Thundershrike, Voltmane and Arcwyrm are new).

Renders: `C:\\work\\wildsign-review\\art-0.76.45\\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant,
Tide, Gale, Ember, Stone, Volt and Frost are done. **Gloom is next** and is the last element.

**Volt rules (in `docs/creature-art.md`):** a bolt is straight segments at hard angles, 1 px wide;
the bright core sits at an elbow inside the outline, never on it; the solid body holds two thirds
of the ink; sparks are counted 3/5/7; a coil, a cell, a plate and a rod are four different things;
a Volt plate stands on end; growth adds segments, arcs or beads.

**Lessons that keep paying:** `ellipse(g, ..., null)` **erases** what it covers - never use it to
inset a body. Anything drawn as separate pieces must overlap by at least 1 px or it splits into two
masses on the hurt warp. Build metal from `mix(body, dark)`, never from `accent`: the second type
tints it and a Volt/Gloom comes out mauve. Rebuild the spritesheet bundle after every edit, or you
will review the previous pass.

**Next, Gloom:** the last element. Check which of its species already have bespoke plans first, then
write the Gloom rule, then draw family by family in dex order.
## Current build: v0.76.44 - Stone is finished

Done: every Route 1 line, the six stone figures, all of Tide, all of Frost, all of Verdant, all of
Gale, all of Ember, and **all of Stone** (Cobbleknight, Obsidrake and Monolith were already drawn
and were left alone; Pebblit/Cragjaw/Titanslate, Gritling/Shalefist/Bedrockon, Flintlet/Flintlance,
Marlbug/Marlcarapace, Quarrycub/Quarryclaw, Gneissel/Sandwrithe and Basaltine are new).

Dup audit: **0 pairs >= 0.90, worst 0.872 `Basaltine / Monolith`**, then `Dimmoth / Gloomwing` 0.871
and `Glaciern / Monolith` 0.868. Cragjaw's nearest pair is Slagmaw at 0.788. Motion: **0 ink
separated**, 6200 frames. Renders: `C:\work\wildsign-review\art-0.76.44\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant,
Tide, Gale, Ember, Stone and Frost are done. **Volt is next**, then Gloom.

**Stone rules (in `docs/creature-art.md`):** flat plate faces at hard corners; three values with
the dark line at the corner; a crack dark on both sides; boulders rooted to the ground; pebbles
counted, not scattered; growth by plates, courses or blocks; grey never built from accent.

**Lessons that keep paying:** anything drawn as separate pieces must overlap by at least 1 px or it
splits into two masses on the hurt warp (Foamwright, Scoria, Sandwrithe). A base rim must touch the
body. Build grey from belly, light and dark.

**Next, Volt in dex order:** Zaplet/Sparkspur, Coilit/Coilfang, Staticub/Staticlaw, Battic/
Batticlaw, Pylonlet/Pyloncrest, Joulet/Joulefang, plus Thundershrike, Voltmane and Arcwyrm.
Capacitoad and Dynamo are already drawn. After Volt: Gloom.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet, and rebuild the dup bundle before auditing.

## Current build: v0.76.43 - Ember is finished

Done: every Route 1 line, the six stone figures, all of Tide, all of Frost, all of Verdant, all of
Gale, and **all of Ember** (Emberling/Cinderpup/Pyrewolf were already drawn and were left alone;
Coalit/Slagmaw/Magmafang, Wickling/Torchling/Pyrelord, Ashling/Ashwarden, Sootling/Sootclaw,
Kindlet/Kindlemaw, Charco/Charhide, Scoria, Cindertail are new; Hearthbug has its own bee plan).

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Glaciern / Monolith`
0.868, `Hollowling / Grimlet` 0.867 and `Hush / Wildsign` 0.866. Motion: **0 ink separated**,
6200 frames. Renders: `C:\work\wildsign-review\art-0.76.43\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant,
Tide, Gale, Ember and Frost are done. **Stone is next.**

**Ember rules (in `docs/creature-art.md`):** the solid part holds the silhouette; a flame is a
straight-sided tongue, 3-5 px at the base; three values with the brightest inside a seam or a
mouth; the dark line is a heat line, bright at the joint and dark on the plate edge; growth adds
plates, tongues or trail pieces; ash is the dull exception; check the second type before trusting
a grey.

**Lessons from this pass:** a lightened accent goes white or green, so build fire from the accent
mixed with the body. A loose pile with gaps is not one piece of ink and will split on the hurt
warp. A base rim must touch the body.

**Next, Stone in dex order:** Pebblit/Cragjaw/Titanslate, Gritling/Shalefist/Bedrockon,
Flintlet/Flintlance, Marlbug/Marlcarapace, Quarrycub/Quarryclaw, Gneissel/Sandwrithe, Basaltine.
Cobblet/Cobbleknight, Obsidrake and Monolith are already drawn. After Stone: Volt, then Gloom.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet.

## Current build: v0.76.42 - Gale is finished

Done: every Route 1 line, the six stone figures, all of Tide, all of Frost, all of Verdant, and
**all of Gale** (Pipwing/Swoopclaw/Galecrest, Mothlet/Veilmoth, Driftling/Driftwing,
Swifttail/Talonstorm, Cloudpup/Cloudhound, Kitewing/Stormcrow, Breezlet, Aetherplume).

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Glaciern / Monolith`
0.868 and `Charhide / Cragjaw` / `Hollowling / Grimlet` 0.867. Motion: **0 ink separated**,
6200 frames. Renders: `C:\work\wildsign-review\art-0.76.42\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant,
Tide, Gale and Frost are done. **Ember is next.**

**Gale rules (in `docs/creature-art.md`):** swept edges only, nothing round; the creature leans so
the silhouette is asymmetric; the trailing edge is a stair of 2 px x 3 px barbs; three values with
a dark line under every leading edge and overlap; growth adds barbs, a second feather tier and
crest slate, never wing size; a carried weight must touch the body; a base rim must touch the body.

**Gale ideas that must not be reused:** Pipwing's pebble, Swoopclaw's two stones, Galecrest's five
crown shards, Mothlet's two panels, Driftling's open kite, Swifttail's two scythes, Cloudpup's cap
row, Stormcrow's wide low back with no crown, Breezlet's single barb, Aetherplume's five slates.

**Lessons from this pass:** `accent2` follows the second type, so a "slate" part on an Ember-typed
creature comes out red - build grey from `belly` and `dark` instead. Rebuild the dup bundle before
running the audit, or it reports the previous pass.

**Next, Ember in dex order:** Emberling/Cinderpup/Pyrewolf (three stages), Coalit/Slagmaw/Magmafang,
Wickling/Torchling/Pyrelord, Ashling/Ashwarden, Sootling/Sootclaw, Kindlet/Kindlemaw,
Charco/Charhide, then Hearthbug, Scoria, Cindertail. After Ember: Stone, Volt, Gloom.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet.

## Current build: v0.76.41 - Tide finished, Gale has started

Done: every Route 1 line, the six stone figures, **all of Tide** (the Finlet ribbon family was
checked and left alone), all of Frost, all of Verdant, and the first Gale family
Pipwing/Swoopclaw/Galecrest.

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Glaciern / Monolith`
0.868 and `Charhide / Cragjaw` / `Hollowling / Grimlet` 0.867. Motion: **0 ink separated**,
6200 frames. Renders: `C:\work\wildsign-review\art-0.76.41\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant,
Tide and Frost are done; Gale is in progress.

**Gale rules (in `docs/creature-art.md`):** swept edges only, nothing round; the creature leans so
the silhouette is asymmetric; the trailing edge is a stair of 2 px x 3 px barbs; three values with
a dark line under every leading edge and overlap; growth adds barbs, a second feather tier and
crest slate, never wing size; a carried weight must touch the body.

**Ideas that must not be reused:** Pipwing carries a pebble bigger than its head; Swoopclaw hovers
with a stone in each talon; Galecrest has five upright slate shards on the crown.

**A lesson from this pass:** a 1 px dark base rim that does not touch the body counts as a second
mass on the hurt warp. Draw the drips or legs all the way to the ground line.

**Next, Gale in dex order:** Mothlet/Veilmoth, Driftling/Driftwing, Swifttail/Talonstorm,
Cloudpup/Cloudhound, Kitewing/Stormcrow, then Breezlet and Aetherplume. After Gale: Ember, Stone,
Volt, Gloom.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet.

## Current build: v0.76.40 - Verdant is finished

Done: every Route 1 line, the six stone figures, every Tide family, **all of Frost**, and **all of
Verdant** - the thorn line, the frond line, Acorny/Oakenby/Timberlord, Vinesque/Vinewrithe,
Petalpuff/Petalash, Stalklet, Rootling/Rootgrave, Sunbloom and Boughbeast.

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Glaciern / Monolith`
0.868 and `Charhide / Cragjaw` / `Hollowling / Grimlet` 0.867. Motion: **0 ink separated**,
6200 frames. Renders: `C:\work\wildsign-review\art-0.76.40\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant and
Frost are done; Tide has three families left.

**Verdant rules (in `docs/creature-art.md`):** blades not blobs; three values with the dark
overlap line; a leaf is a wedge with a midrib, a frond is a stem with paired leaflets, a thorn is
two straight segments and a family keeps one; roots and blades start 2-3 px inside; growth adds
blades and tiers, never leaf size; no horizontal bar under a canopy (it reads as a plank); petal
wedges need about 0.44 radians of span or they read as spikes.

**Ideas that must not be reused:** Timberlord is an upright trunk with three blade tiers and a
woodpecker; Boughbeast is a horizontal bough on four legs; Sunbloom a radial disc on a straight
stem; Rootgrave a wide root mass with a well mouth.

**Next, Tide leftovers in dex order:** Finlet/Shoalfin/Tidalisk (three stages), Krakenet,
Foamwright. Then Gale: Pipwing/Swoopclaw/Galecrest, Mothlet/Veilmoth, Driftling/Driftwing,
Swifttail/Talonstorm, Cloudpup/Cloudhound, Breezlet, Kitewing/Stormcrow, Aetherplume.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet.

## Current build: v0.76.39 - Verdant has started

Done: every Route 1 line, the six stone figures, every Tide family, **all of Frost**, and now the
first two Verdant families - Spriglet/Thistlevine/Briarwold (thorn line) and
Fernick/Frondrake/Elderfrond (frond line).

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Glaciern / Monolith`
0.868 and `Charhide / Cragjaw` / `Hollowling / Grimlet` 0.867. No Verdant pair in the top four.
Motion: **0 ink separated**, 6200 frames. Renders: `C:\work\wildsign-review\art-0.76.39\`.

**Element order in the dex:** Verdant, Tide, Gale, Ember, Stone, Volt, Frost, Gloom. Verdant is
first and is the current element.

**Verdant rules (in `docs/creature-art.md`):** an outline made of blades, never one smooth green
mass; three values with the dark overlap line; a leaf is a wedge with a midrib, a frond is a stem
with paired leaflets, a thorn is two straight segments and a family keeps one; everything roots
2-3 px inside; growth adds blades and canopy layers, never leaf size; `accent2` tints fruit or a
stone heart, not the leaf mass; dark base rim and a world frame for every family.

**Ideas that must not be reused:** Spriglet is a seed on split root-halves, Thistlevine a thorn
collar on a stem, Briarwold a three-layer hedge with a stone heart, Elderfrond a five-blade fan on
a short trunk.

**Next, Verdant in dex order:** Acorny/Oakenby/Timberlord (a sapling with an acorn belly, a tall
one with a stone belly, an oak on split roots), then Vinesque/Vinewrithe, Petalpuff/Petalash,
Stalklet/Stalkthorn, Rootling/Rootgrave, then Sunbloom, Boughbeast, Thistlewick and Creepcap are
already done. After Verdant: Tide leftovers (Finlet, Krakenet, Foamwright), then Gale.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`. Rebuild
`node_modules/.cache/sheet.mjs` before every 8x sheet, or the sheet shows the old sprite.

## Current build: v0.76.38 - Frost is finished

Done: every Route 1 line, the six stone figures, every Tide family, and **all of Frost** -
Snowlet/Frostail, Flurrit/Flurrend, Chillbug/Chillcarapace, Frostcub/Frostjaw, plus Glacierine,
Glaciern, Permafrost and Snowveil.

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Glaciern / Monolith`
0.868 and `Charhide / Cragjaw` 0.867. Motion: **0 ink separated**, 6200 frames.
Renders: `C:\work\wildsign-review\art-0.76.38\`.

**Frost rules (in `docs/creature-art.md`):** straight edges and corners only; three values of ice
with one dark meeting line; shards root 2-3 px inside; growth is a count, never a scale-up; one
tone per family; a dark base rim on pale ground; every Frost species gets a world frame.

**Ideas that must not be reused:** Glacierine is a five-course block stack (the widest thing in
the dex), Glaciern a four-plate cliff face, Permafrost a low ground slab with spurs into the
ground, Snowveil a hanging curtain with a cut hem.

**Next:** the families and singletons still on generic plans, from the top of the element list in
`ROADMAP.md`. Keep the battle plus world frame proof, and watch the dup pair
`Glaciern / Monolith` for any new vertical stone or ice shape.

**Tooling:** `scripts/_montage38.mjs <out.png> <cols> <files...>` lays game screenshots on one
sheet. `art-shots` writes `creature-world-<species>.png` for the names in `WORLD_SPECIES`.

## Current build: v0.76.37 — Frost has started

Done: every Route 1 line, the six stone figures, every Tide family, and now **Snowlet ->
Frostail** (the first Frost family, dex order).

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Charhide / Cragjaw`
and `Hollowling / Grimlet` at 0.867. Motion audit: **0 ink separated**, 6200 frames.
Renders: `C:\work\wildsign-reviewrt-0.76.37\`.

**Frost rules (in `docs/creature-art.md` under "Frost"):** straight edges and corners only; ice
is three values with one dark meeting line; every shard roots 2-3 px inside; growth is a count
of facets and a taller silhouette; one tone per family; a dark base rim for pale ground.

**Rules that keep paying:**
- The bespoke plan and the removal of its `SHAPE` knob row go in the same commit.
- Hooks, necks, legs and shards root 2-3 px inside the mass, checked on the hurt pose.
- Ornaments are sized in drawn pixels: 3 px vanishes, 4 px base with 6-8 px length reads.
- Per-eye brows; never one bar across both eyes.
- A static form must not sway (the idle width test catches it).
- An ornament that does not touch the body is a second mass.
- A jaw is a wedge; a claw is two fingers with a dark V cut.
- Branching creatures: mass first, notches down into it, growths last.
- One family, one mass tone — `accent2` follows the second type.
- A value claim is checked with the thing it must not look like in the same frame.
- Use `scripts/_ascii.ts` when a sprite does something you did not draw.

**Next, in Frost dex order:** Flurrit -> Flurrend, Chillbug -> Chillcarapace, Frostcub ->
Frostjaw, then the singletons (Glaciern, Snowveil, Permafrost, Glacierine). Then the dup list.

**Tooling:** `art-shots` now also writes `creature-world-<species>.png` for the names in
`WORLD_SPECIES` at the top of the script.
## Current build: v0.76.36 — the Tide line is complete

Every Tide family has a bespoke plan: Bubblit, Crabble, Eelip, Gulpip, Rayfin, Coralit,
Puddlet, plus Depthlamp. Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**,
then `Charhide / Cragjaw` and `Hollowling / Grimlet` at 0.867. Motion audit: **0 ink
separated**, 6200 frames. Renders: `C:\work\wildsign-reviewrt-0.76.36\`.

**Method, unchanged:** silhouette line from the field note first, then flat ink at 1x, then
values, then colour. One family, all stages, before the next.

**Rules that keep paying:**
- The bespoke plan and the removal of its `SHAPE` knob row go in the same commit.
- Hooks, necks and legs root 2-3 px inside the mass, checked on the hurt pose.
- Ornaments are sized in drawn pixels: 3 px vanishes, 4 px base with 6-8 px length reads.
- Per-eye brows; never one bar across both eyes.
- A static form must not sway (the idle width test catches it).
- An ornament that does not touch the body is a second mass.
- A jaw is a wedge; a claw is two fingers with a dark V cut.
- Two wide families are separated by rim and corner, never by size.
- **Branching creatures: mass first, notches down into it, growths last.**
- **One family, one mass tone** — `accent2` follows the second type and will split a family.
- **A value claim is checked with the thing it must not look like in the same frame.**
- Use `scripts/_ascii.ts` when a sprite does something you did not draw.

**Next: the Frost line**, one family per cycle, same method. Frost families with three stages
are the ones to do first. Then the dup list.
## Current build: v0.76.35 — four Tide families done

Bespoke plans: every Route 1 line, the six stone/bulk figures, Bubblit, Crabble, Eelip, and now
**Gulpip -> Mawtide** (Tide/Gloom, blob) and **Rayfin -> Skatide** (Tide/Gale, avian).

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Charhide / Cragjaw`
and `Hollowling / Grimlet` at 0.867. Motion audit: **0 ink separated**, 6200 frames.
Renders: `C:\work\wildsign-reviewrt-0.76.35\`.

**Method, unchanged:** silhouette line from the field note first, then flat ink at 1x, then
values, then colour. One family, all stages, before the next.

**Rules that keep paying:**
- The bespoke plan and the removal of its `SHAPE` knob row go in the same commit.
- Hooks, necks and legs root 2-3 px inside the mass, checked on the hurt pose.
- Ornaments are sized in drawn pixels: 3 px vanishes, 4 px base with 6-8 px length reads.
- Per-eye brows; never one bar across both eyes (a shell seam counts as a bar).
- A static form must not sway (the idle width test catches it).
- An ornament that does not touch the body is a second mass.
- **A jaw is a wedge, not two parallel bars.** A claw is two fingers with a dark V cut.
- **Two wide families are separated by rim and corner, never by size.**
- Contrast is drawn in values: if a feature has the same value as the body, it is invisible.
- Use `scripts/_ascii.ts` when a sprite does something you did not draw.

**Next, in order:** Coralit -> Coralcrest (branching, root every branch 2-3 px inside the mass
and run the motion audit on each pose), then Puddlet -> Marshwake (soft cup, lighter value than
the moss line). Then the whole Frost line, one family per cycle.

## Current build: v0.76.34 — two more Tide families done

Bespoke plans: every Route 1 line, the six stone/bulk figures, the Bubblit family, and now
**Crabble -> Shellclaw -> Deepcarapace** (Tide/Stone, insect) and **Eelip -> Slitherfin**
(Tide/Volt, serpent).

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Charhide / Cragjaw`
and `Hollowling / Grimlet` at 0.867. Motion audit: **0 ink separated**, 6200 frames.
Renders: `C:\work\wildsign-reviewrt-0.76.34\`.

**Method, unchanged:** silhouette line from the field note first, then flat ink at 1x, then
values, then colour. One family, all stages, before the next.

**Rules that keep paying:**
- The bespoke plan and the removal of its `SHAPE` knob row go in the same commit.
- Hooks, necks and legs root 2-3 px inside the mass, checked on the hurt pose.
- Ornaments are sized in drawn pixels: 3 px vanishes, 4 px base with 6-8 px length reads.
- Per-eye brows; never one bar across both eyes (a shell seam counts as a bar).
- A static form must not sway (the idle width test catches it).
- An ornament that does not touch the body is a second mass, and one that sits on a flat top
  reads as a handle. Root it or drop it.
- A claw is two fingers: a dark V cut, or it is a fin.
- Use `scripts/_ascii.ts` when a sprite does something you did not draw.

**Next, in order:** Gulpip -> Mawtide, Rayfin -> Skatide, Coralit -> Coralcrest, Puddlet ->
Marshwake (all Tide, one family at a time), then the whole Frost line. Then the dup list.

## Current build: v0.76.33 — one Tide family fully drawn

Bespoke plans: every Route 1 line, the six stone/bulk figures from 0.76.32, and now the
**Bubblit -> Frothfin -> Brinemaw** family (Tide / Frost, quad), all three stages.

Dup audit: **0 pairs >= 0.90, worst 0.871 `Dimmoth / Gloomwing`**, then `Charhide / Cragjaw`
and `Hollowling / Grimlet` at 0.867. Motion audit: **0 ink separated**, 6200 frames.
Renders: `C:\work\wildsign-reviewrt-0.76.33\`.

**Method, unchanged:** silhouette line from the field note first, then flat ink at 1x, then
values, then colour. One family, stage 1 to stage 3, before the next family.

**Rules that keep paying:**
- The bespoke plan and the removal of its `SHAPE` knob row go in the same commit.
- Hooks, necks and legs root 2-3 px inside the mass, checked on the hurt pose.
- Ornaments are sized in drawn pixels: 3 px vanishes, 4 px base with 6-8 px length reads.
- Per-eye brows; never one bar across both eyes.
- A static form must not sway (the idle width test catches it).
- **An ornament that does not touch the body is a second mass** — the motion audit will find
  it, and the fix is to root it, not to move it.
- A pale tone separates "ice hanging off it" from "more legs".
- Use `scripts/_ascii.ts` when a sprite does something you did not draw.

**Next, in order:** the rest of Tide one family at a time (`Crabble -> Shellclaw ->
Deepcarapace`, then `Eelip -> Slitherfin`, `Gulpip -> Mawtide`, `Rayfin -> Skatide`,
`Coralit -> Coralcrest`, `Puddlet -> Marshwake`), then Frost the same way. Then the dup list.

## Current build: v0.76.32 — Route 1 and the stone block done

Bespoke plans now cover every Route 1 line plus Monolith, Rimecolossus, Obsidrake,
Capacitoad, Cobbleknight and Iciknight. Dup audit: **0 pairs ≥ 0.90, worst 0.871
`Dimmoth / Gloomwing`**. Motion audit: **0 ink separated** over 6200 frames.

**Method, unchanged:** one-line silhouette statement from the field note first, then flat ink
at 1x, then values, then colour. Renders: `C:\work\wildsign-review\art-0.76.32\`.

**Rules that keep paying:**
- An ornament reads as its **base width**: 3 px vanishes, 4 px base with 6-8 px length reads
  as a spine, 1 px bolts read as nothing.
- **No single ink bar across both eyes.** Per-eye brows.
- A **hole in a sprite is not a hollow**; fill the dip with a tone.
- Every hook, neck and leg **roots 2-3 px inside its mass**, checked on the hurt pose.
- **A bespoke plan needs its `SHAPE` knob row deleted**, or `shapeBody` draws a shelf over it.
  This cost three rounds of drawing this pass.
- An idle must not change the sprite's width (the width test is exact about this).

**Tooling:** `scripts/_sil.ts` renders flat ink at 1x and 8x; `scripts/_ascii.ts` prints a
sprite as text, which is the fastest way to tell a plan bug from a pipeline bug.

**Next:** the Tide and Frost lines are still generic. Take one family from stage 1 to stage 3
before starting the next. Then re-run the dup audit and work down the list: `Dimmoth /
Gloomwing` 0.871, `Charhide / Cragjaw` 0.867, `Hollowling / Grimlet` 0.867.
## Current build: v0.76.31 — Route 1 is finished

**Every Route 1 line is now bespoke:** Creepcap, Stalkthorn, Mossip and its evolutions
(Loamling, Mossheart), Thistlewick, Fluffin and its evolutions (Skyswoop, Tempestrel),
Chirpet and its evolutions (Warblewing, Songstorm). Twelve plans, no base sprite scaled up
into a stage 3.

**Method, unchanged:** flat ink at 1x before any detail (`scripts/_sil.ts`), one render per
change, 30 minutes a species, revert with the reason written down. Renders for this pass are
in `C:\work\wildsign-review\art-0.76.31\`.

**Rules that keep paying (use them):**
- An ornament reads as its **base width**: 3 px vanishes in the down-sample, 4 px base with
  6-8 px length reads as a spine, 1 px bolts read as nothing.
- **No single ink bar across both eyes** — it reads as a visor. Per-eye brows.
- A **hole in a sprite is not a hollow**: the contour pass inks both sides and it becomes a
  black bar. Fill the dip with a tone instead.
- A coil's radius must exceed its ribbon's thickness by 3 px.

**Dup audit: 0 pairs ≥ 0.90. Worst 0.875 `Monolith / Rimecolossus`**, then
`Obsidrake / Capacitoad` 0.873 and `Cobbleknight / Iciknight` 0.873. Motion audit 0 ink
separated.

**Next:** clear Monolith/Rimecolossus with separate envelopes (a monolith is a squared
standing slab; a colossus is a bulk with shoulders), then work down the dex — the Tide and
Frost lines are still on generic plans.

Updated 2026-12-08 (v0.76.30). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.30 — Route 1's wild lines each have their own envelope

**Shipped:** Mossip (`mossCushion`), Thistlewick (`thistleBush`), Fluffin (`puffBird`) and
Chirpet (`chirpBird`), joining Creepcap (`creepCap`, 0.76.29) and Stalkthorn
(`stalkThorn`). Each is a bespoke plan rather than generic `DRAW[arch]` with shape knobs.

Mossip is a low wide dark-green cushion with no stems and a face at floor level — the fix
for the 0.76.29 battle frame where it was Spriglet's twin. Spriglet stays the bright
vertical seed.

**Method, unchanged:** flat ink at 1x before any detail (`scripts/_sil.ts`), one render per
change, 30 minutes a species, revert with the reason written down. Renders for this pass
are in `C:\work\wildsign-review\art-0.76.30\`.

**Numbers worth keeping:** an ornament reads as its base width, not its tip (4 px base,
6-8 px point); coil radius must exceed ribbon thickness by 3 px; a fan standing up reads
as ears; one ink brow across two eyes reads as a visor — use per-eye brows; the `back`
field's ornaments must be sized in drawn pixels, not cells.

**Dup audit: 0 pairs ≥ 0.90. Worst 0.896 `Depthlamp / Dynamo`**, then `Monolith /
Rimecolossus` 0.875 and `Obsidrake / Capacitoad` 0.873. Motion audit 0 ink separated.

**Next:** the evolutions of the Route 1 lines (Loamling, Mossheart, Skyswoop,
Tempestrel, Warblewing, Songstorm), then Depthlamp/Dynamo, then the rest of the 151.

Updated 2026-12-08 (v0.76.29). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.29 — the silhouette flags actually draw

**Fixed a real bug in the art plumbing.** `shapeBody`'s `ridge`/`spikes` ornament drew
one grid cell per spike on a grid at `drawScale` 2 — half a sprite pixel, which vanished
at 64×64. Every `spikes`/`ridge` row in `SHAPE_BY_NAME` now draws a triangle sized in
drawn pixels. `hump`, `shell` and `fin` were always fine (wide shapes).

**Stalkthorn** is now its own plan, `stalkThorn`: tall narrow thorn stack with a knobbed
head on top, against Oakenby's wide low stump. **Creepcap** is `creepCap`: 42 px cap, 12 px
stalk, root-feet, gill band under the rim.

**Dup audit: 0 pairs ≥ 0.90. Worst pair 0.896 `Depthlamp / Dynamo`**, then
`Monolith / Rimecolossus` at 0.875. Motion audit 0 ink separated.

**Next:** Mossip first (its battle frame shows it too close in value and envelope to
Spriglet — it needs a low cushion silhouette and a darker value), then Thistlewick,
Fluffin, Chirpet, then the rest of the 151. Method unchanged: flat ink at 1x before any
detail (`scripts/_sil.ts`), one render per change, 30 minutes a species, revert with the
reason written down.

**Numbers worth keeping:** ornaments are sized in drawn pixels, not cells; a coil's
radius must exceed its ribbon's thickness by 3 px; "bright stripe" means
`lighten(p.belly, …)`; a fan standing up reads as ears.

Updated 2026-12-08 (v0.76.28). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.28 — the Finlet line is a rope of ice, the Spriglet stands up

**The creature pass still runs silhouette-first.** `scripts/_sil.ts` renders a
species in flat Midnight ink at 1x and 8x (re-run esbuild first:
`npx esbuild scripts/_sil.ts --bundle --platform=node --format=esm --outfile=node_modules/.cache/sil.mjs`,
then `node node_modules/.cache/sil.mjs "Finlet,Shoalfin" 1 out-name`). Nothing gets
interior detail until the flat mass reads at 1x. Steps are in
`C:\work\wildsign-review\art-0.76.28\`.

**Shipped this pass:** the Finlet line (Finlet / Shoalfin / Tidalisk) rebuilt on
`ribbon()` as an ice-boned serpent — no legs, no caudal fin, ribs through pale skin,
ice plates on the back, a blade at the tail — and Spriglet, after its note's form
sentence was rewritten to a vertical seed on two split root-halves. `coldEye` is the
shared eye for both.

**Numbers worth keeping:** a coil's radius must exceed the ribbon's thickness by 3 px
or the turns merge (8 px filled in, 5 px read); "bright stripe" means
`lighten(p.belly, …)`, not body tone; a fan standing up reads as ears.

**Dup audit:** one pair at 0.905 (Oakenby / Stalkthorn, Verdant bipeds) — pre-existing, not from this pass; Stalkthorn's `back: 'spikes'` did not move its mask, so the biped builder is not reading that field. That is the first fix next pass. Snowveil's `back: 'shell'` cleared the 0.900 Breezlet/Snowveil pair.

**Next species:** Route 1's wild lines — Mossip, Creepcap, Thistlewick, Fluffin,
Chirpet, every stage — then the rest of the 151. Creepcap's note is already right
(short stalk, plate-wide cap, two root-feet, gills showing): draw the plate wide and
the stalk short.

**Rule bought with four rejections:** when a note's form sentence describes a
quadruped and the species is not one, rewrite the sentence before touching
`creatureArt.ts`.

Updated 2026-12-08 (v0.76.27). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.27 — the Emberling line is a coal on legs

Clean tree on `main`, everything pushed. All eight gates green on `d271ec1`;
dup audit 0 pairs >= 0.90 (worst 0.835, Staticlaw/Frostjaw); motion audit 0 ink
separated across 6200 frames.

**The creature pass now runs silhouette-first.** `scripts/_sil.ts` renders a
species in flat Midnight ink at 1x and 8x (`node node_modules/.cache/sil.mjs
"Emberling,Cinderpup" 1 out-name` after re-running esbuild). Nothing gets interior
detail until the flat mass reads as the animal at 1x. Steps are kept in
`C:\work\wildsign-review\art-0.76.27\`.

**Shipped:** Emberling / Cinderpup / Pyrewolf — a cone of grit on four stub legs
with a flame crown, growing into a ridge-backed heap, then a tall furnace with its
chest cracked open. Coal is `mix(p.dark, INK, 0.55)`; amber is seam and flame only.
Family eye is `coalEye` (two lit pixels under a dark lid).

**Rejected:** the Spriglet line, third attempt — four flat-ink silhouettes, every
one a llama. Reason in `docs/creature-art.md`: a horizontal 12x8 mass on four legs
reads as a quadruped at 1x whatever is drawn on it, and the cotyledons disappear
at 3 px in the body's own tone. The next attempt changes the *note's form* first (a
seed standing on two split halves rather than a loaf on four legs), then codes it.

**Next species:** the Finlet line (stage 3 is an ice-boned serpent with visible rib
arcs, no legs, no fish tail fin), then Spriglet retried from a new form sentence,
then Route 1 wild lines (Mossip, Creepcap, Thistlewick, Fluffin, Chirpet).

Updated 2026-12-08 (v0.76.23). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.23 — five feel decisions taken, Coralcrest redrawn, the tablet is a phone, the bundle measured, Android packaged

Clean tree on `main`, everything pushed to `git@github.com:ErrorSeib/wildsign.git`.
All eight gates green on this commit.

**The five parked feel decisions are decided and shipped.** The owner delegated
them ("he will act as yes man"); each is one constant so any value can be changed
in a minute without touching the others.

| decision | shipped | where |
| --- | --- | --- |
| hitstop + camera | 55 ms hold on the hit frame, then a 4-frame 4 px jolt | `BattleView.tsx` (`HITSTOP_MS`), `styles.css` (`.battle-screen.hitstop`) |
| battle speed | 1× (unchanged) | `prefs.ts` `DEFAULTS.battleSpeed` |
| trainer intro | 2.8 s kept, any key or click dismisses | `BattleView.tsx` trainer-intro effect |
| perfect window | ±0.055 (unchanged) | `StrikeMeter.tsx` |
| miss | 0.32 s dodge on the defender | `store.ts` (`missFoe`/`missMe`), `styles.css` (`miss-hop`) |

All three motions honour the save's **Animation: Reduced** setting — verified in a
browser probe: 0 hitstop frames and 0 dodges with it on.

### Things a later pass must not quietly undo

- **The camera jolt is an inline `transform` on `.battle-screen`, not a CSS class.**
  That element already owns `battle-in` (the entry flash); toggling
  `animation-name` to shake it replays the flash on every hit. If the jolt is ever
  moved into CSS it has to live on a new wrapper that owns no animation.
- **A flipped sprite needs flipped keyframes.** The player's sprite carries an
  inline `transform: scaleX(-1)`, and any animated `transform` replaces it — that
  is why `struck-shake-flip` and `faint-sink-flip` exist. Any new animation on
  `.battle-sprite` needs the same treatment or the player's creature turns round
  mid-reaction.
- **A miss carries its side.** `BattleEvent` is `missFoe | missMe`, not `miss`,
  because the dodge has to know whose creature to move. `CUE_SOUND` is exhaustive
  by type, so a new cue cannot be added without a voice.
- **Hitstop draws the shake's first frame statically.** `.battle-screen.hitstop`
  sets `animation: none` and applies the brightness/saturate filter the flash would
  have started with. Without that the "hold" is a delayed reaction, not an impact.

### Coralcrest's wings (0.76.23)

The wings were two flat tan triangles per side, filled with one tone and spanning
almost the whole grid: paper planes at 1×, and tan at the ground's own value.
They are now a **scalloped crystal fan per side** — three points, two notches, a
`dark` band underneath, `light` on the points, a three-facet crest, and a fourth
point at detail ≥ 2 — in `evolveBack()` under `blob form 4`. Same palette; no
other species uses that branch (`Scoria`, `Basaltine` and `Glaciern` are
single-stage, so `evolveBack` returns early for them).

**Contrast did not move: 48, against a roster median of 57.** That is honest, not a
miss — the metric is an area average, and the value step now lives on the wing's
edge. What changed is the silhouette. `shots/art/audit-sprites-x1.png` is the sheet
to judge it on.

## The tablet (closed)

At 560×882 the game already used the phone board, but the phone CSS was keyed on
`max-width: 480px`, so the menu, dialog and battle were the desktop card at 0.281.
The breakpoints now follow the **board**: `frameFor()` switches at
`w < 660 || h < 409`, and the phone rules fire at `(max-width: 659px),
(max-height: 408px)` — the same condition. If the board thresholds in
`src/ui/layout.ts` ever move, these numbers move with them. There is one comment
block at the top of the phone section of `styles.css` saying so; do not restate it
in three more places.

`test:text`: **216 screens (4 viewports × 3 text sizes × 18 screens), 0 failing.**
Seen by eye at 560×882: the bag is a full-width card with name/kind/description
rows; the battle is the sheet (toast, two HP cards, arena, console + two-row
button grid), identical in structure to 390×844.

## The battle sheet's creatures (closed, 0.76.24)

Both creatures were drawn **behind the HP cards**: `.battle-foe` / `.battle-player`
keep their desktop `top:` values, which point at the cards once the sheet restacks
the screen into rows. Measured at 390×844 before the fix: creatures 238–401,
player's card 220–396, console 549 — the arena between the cards and the console
was empty. (The earlier note here said the *player's* creature was missing; it was
the foe's sprite that poked out and the player's that was buried. Both were.)

Both now anchor above the console — `bottom: calc(34vh + 10px)` in one portrait
media query at the end of `styles.css`, `34vh` being the console's own cap — at
128 px. After: 408–547 at 390×844, 433–572 at 560×882.

**Do not retry the grid-row wrapper.** A `.battle-fighters` div with a row of its
own was implemented and reverted: the sheet declares `grid-template-rows` in two
portrait blocks and the later one (six tracks, spare `1fr` at 5) wins, and the
console's `auto` track sizes to its *uncapped* content — measured
`0px 124px 176px 0px 424px 0px` for a 283 px console — so the `1fr` collapses to
zero and there is no row to place anything in.

## BL-096 — measured, still 76 kB over. This needs a decision, not a technique

**677,383 bytes** against the 600 kB contract. Measured before recommending
anything:

- terser + ES2022: 672,873 (**−3.0 kB**)
- esbuild + ESNext: 674,979 (**−0.9 kB**)
- duplicated string literals ≥ 40 chars: **739 bytes** in total

The weight is content: React + shell 145 kB, `creatureArt` 113, `zones` 48,
`store` 48, `creatures` 30, `north` 25, `interiors` 24, `MenuOverlay` 22,
`lowPolyMap` 20, `act` 18, eight `acts/*` 48 together. Full table and the three
candidate options (cut content / lazy-load a screen / split the boot) are in
`docs/ARCHITECTURE.md` §Bundle budget. **Do not split the boot to make the number
pass**: no shipped byte leaves, so it is a number trick, and the contract is about
load cost.

## For the owner — what changed while you were away

**The five questions you never answered are answered.** A hit now stops the picture
for a twentieth of a second and the camera gives a small kick, so contact reads as
contact. Battles stay at 1× — you can still skip every line, so the slow default
costs you nothing. The trainer's card still plays for 2.8 seconds, but any key or
click clears it now. The timing window is unchanged at ±0.055, because the bar is
honest now and there is no play data to justify moving it. A miss finally does
something: the defender hops aside, so "that did nothing" is visible, not just a
line of log.

**Coralcrest has different wings.** They were two flat tan triangles that vanished
into the grass; they are now a fan of crystal points with a dark underside. Be aware
of what this is and is not: the measured contrast is the same as before (48), because
that number is an average and the change is in the outline. It reads as coral rather
than as a paper plane. If it still looks weak to you, it is the body next, not the
wings.

**Your tablet is a phone now.** At 560×882 the game was drawing the desktop menu
scaled to 28%. It now gets the same restacked menu, full-width dialog and battle
sheet a 390-wide phone gets, which is what it should have had since the phone board
landed. A 216-screen audit at four window sizes passes.

**The bundle is not fixed.** It is 677,383 bytes against the 600 kB contract. I
measured every way it could be squeezed and the honest answer is that there is
nothing left in the toolchain: minifiers save 4 kB, duplicated text is 739 bytes.
The 76 kB is the game's own content. Making it smaller means cutting text, or
loading a screen later than it is now (which buys a stall at the exact moment a
battle starts), or splitting the file so the number passes while the same bytes
still load. I have written all three up rather than pick one for you, because two of
them cost the player something and the third is dishonest.

**What is worse than yesterday.** One thing. Coralcrest's measured contrast is
unchanged, so if you look for an improvement in the number you will not find one.
Nothing else got worse: desktop layout is outside both new breakpoints by
construction, and the art audit's colour count is unchanged (58 colours, median 9,
max 15, 0 species over 16, hard edges 526 → 527). The battle-sheet bug that this
handoff used to list as "worse" is fixed in 0.76.24 (see above).

## Android shell (BL-094, this pass)

Capacitor 7 wraps the same bundle; `android/` is committed as source (the copied
bundle and Gradle output are ignored); icons are generated from `build/icon.png`
at every density; `npm run android:apk` does the whole build (`--sync` reuses
`dist/`).

- **A 5.44 MB debug APK builds** at
  `android/app/build/outputs/apk/debug/app-debug.apk`.
- **It has never been launched.** No device attached (`adb devices` is empty) and
  no emulator installed on this machine. Until someone installs it, treat the
  Android build as *packaged*, not *working*.
- **Hardware back is wired (0.76.25).** `@capacitor/app`'s `backButton` listener
  runs the game's **cancel** action — the same code Escape runs — so back closes a
  sheet, advances a dialog, closes a battle panel; with nothing open it calls
  `minimizeApp()` instead of quitting. The plugin is a dynamic import behind
  `window.Capacitor?.isNativePlatform?.()`, so the web bundle pays 1.6 kB rather
  than the 9.4 kB a static import cost, and the 8.2 kB plugin chunk is fetched on
  Android only (measured on the production build both ways). **The button has not
  been pressed**: no device, no emulator here.
- **Toolchain trap:** this machine's Android Studio ships **JDK 25**, and
  Capacitor 7's Gradle 8.11.1 fails on it (`Unsupported class file major version
  69`). A portable Temurin 21 in a temp folder was enough; nothing system-wide was
  installed. `JAVA_HOME` must be a JDK 17-21 and `ANDROID_HOME` the SDK
  (`C:\Android\sdk` here).
- Release signing is the owner's decision (KI-001/BL-083); the manifest's
  permissions are unchanged from the template (INTERNET only).

## Creature art (0.76.26) — notes done, sprites not yet

The owner's complaint is the creatures, and the root cause was structural:
**`creatureArt.ts` never reads a field note.** A sprite is chosen by type family
(`arch`) plus a hash of the species id, so a note could describe a walking hedge and
the code drew a green deer — which is what it did for Spriglet's whole line.

**Done:** 36 field notes rewritten (starters, first route, then id order) with the
three things a sprite needs — form as a noun, scale against a person, the one
feature — behaviour kept after the shape, and stage notes reading as growth. The rule
is now the first section of `docs/creature-art.md`; do not draw from a note that
fails it.

**Attempted and rejected:** the Spriglet line re-authored from its notes, five 8x
iterations, all reading as a green lump with legs. Reverted, `creatureArt.ts`
unchanged from 0.76.25. The five findings are in `docs/creature-art.md` and the
renders are in `C:\work\wildsign-review\art-0.76.26\`. **Read both before drawing
this line again** — the eye construction and the floating-hook trap will otherwise
cost the next pass the same hour.

**What to do next, in order:**

1. **The Spriglet line, third attempt.** Sharpened note first (what makes the loaf a
   *sprout*: a cotyledon pair lifting the front, a seed coat splitting at the back),
   a family eye of its own (2x2 dark socket, lit lower rim), every hook rooted inside
   the contour. Render at 8x after every single change, not at the end.
2. **Then Emberling and Finlet** — the other two starters, same discipline. Emberling
   is a coal on legs, not a cat with a candle; Finlet's final stage is the ice-boned
   serpent its note describes, not a bigger fish.
3. **Then route 1's wild lines**, the ones a player meets in the first hour: Mossip,
   Creepcap, Fluffin, Chirpet, Pebblit, Zaplet.
4. **Notes for the rest of the guide**, same rule, ~40 a pass.

## Next three actions

1. **Windows and Android builds of 0.76.25 — the Windows half is done.** Both
   contracted artefacts were built this pass and are unsigned (KI-001/BL-083):
   `release/desktop/Wildsign-0.76.25-Windows-Setup.exe` (117 MB) and
   `Wildsign-0.76.25-Windows-Portable.exe` (107 MB). They have not been launched.
2. **Install the APK on a real phone and play one session.** Everything mobile is
   measured and looked at in stills; nobody has walked the moor on a phone, the
   Android shell has never run at all, and its back button (0.76.25) has never been
   pressed. That judgement sets the next round.
3. **A decision on BL-096.** Cut content, load a screen later, or accept the
   overage and raise the contract with the measurement already recorded.

## Open, not blocking

- **BL-094** the APK is unlaunched and its back button (0.76.25) has never been pressed on a device (above).
- **BL-095 closed 0.76.25 — measured 56 FPS, 0 frames over budget (BACKLOG).**
  the idle-clock gate helps but the shelves still mount).
- **BL-096** the bundle, above.
- **Landscape (844×390) battle log is cramped** — three lines of log in a 40 px
  band beside the button grid; readable, but the tightest text in the game. Found
  while measuring the portrait fix; untouched.
- **Human judgement**: nobody has confirmed the 17 px pixel font reads well, or
  played a phone session.
- **Unsigned binaries** (KI-001/BL-083); Android packaging is BL-094.

## Performance (0.76.19, unchanged since)

The one bad number is still **the first battle of a session, 340–370 ms**, caused by
the first raster of the arena SVG (`docs/PERFORMANCE.md` §4). A warm behind the
title was tried and reverted (it made boot 645 ms and left 214 ms). Do not re-try it
without reading that section. Steady state is inside the budget on every screen
(p95 18.0–18.1 ms, no frame over 20 ms) on the minimum-spec laptop (i5-4200U,
HD 4400, 1366×768).

Two traps from that pass, still true: `canvas.toDataURL` is the expensive call on
this machine, so small canvases that get encoded want `willReadFrequently: true` —
except a large one drawn into a lot (the map board), where it forces software
rasterising and cost 374 ms a seam. And **re-measure after every change**; that
regression was introduced and caught by the same harness in one pass.

## Where the repository lives

`origin` → `git@github.com:ErrorSeib/wildsign.git` (push here, SSH verified).
`upstream` → `https://github.com/kidseib/wildsign.git` (read-only).
`AGENTS.md` §3 and §5 name the fork by owner decision. Do not touch
`godot-development`.

## Environment (Windows, `C:\work\wildsign`)

Node v26.14.0, npm 11.21.3; full gate suite ≈ 5.5–7.5 minutes. ffmpeg 9.1 and
ImageMagick 7.1.2-25 installed.

Traps: `core.autocrlf=false` for this repo or `gate:parity` is red for no code
reason; `npm rebuild electron` does not fetch Electron (run
`node node_modules/electron/install.js`); ImageMagick has no Chocolatey shim
(full path or a fresh shell); `test:text` needs a dev server on port 3000
(`npx vite --host 127.0.0.1 --port 3000`; stop with `netstat -ano | grep :3000`
then `taskkill //F //PID <pid>`); on Windows `/tmp` is `C:\tmp`, and
`page.locator('.frame').screenshot()` captures only the board — phone screens
pinned to the window need a full-page shot.

## Review artefacts

`C:\work\wildsign-review\` holds the `before-*`, `after-*` and `final-*` sheets,
the world screenshots, and the audit JSONs. Nothing in that folder is committed.

## How to release

Bump `package.json`, write `docs/releases/<version>.md`, commit on `main`;
`release.yml` gates, packages and publishes a non-draft prerelease. Docs-only
commits stay on the released version.

## Known gap at closeout

`wildsign-review/gallery.html` covers 143 of 151 species. Eight still have no battle capture
(Icikle, Cobblet, Loamling, Mossheart, Stalkthorn, Creepcap, Skyswoop, Warblewing); they were never
in the `SPECIES` list of `scripts/art-shots.mjs` and are added now. Run the capture script once with
the dev server up, then `python scripts/review-page.py`, and the page is complete.
