
### Entry 58 - 0.76.49: React to Preact, 129 kB off the boot chunk

BL-096. The boot chunk was 775.79 kB against a 600 kB contract - over by 184.79 kB, not the 79 kB in
ARCHITECTURE.md, because the art pass added about 88 kB of species code after that measurement.

Weight: creature art 201 kB, React runtime 137 kB, zones 47, store 45, dex prose 31, north 24,
interiors 24, menu 22, map 20, acts 48, everything else ~145.

There was no dead code to remove: of 323 art functions, only six are not called by name and all six
are reached through the body-plan map. So the one safe big lever was the React runtime: six APIs, no
portals, no Suspense, no lazy, so React 18 is aliased to Preact 11 through `preact/compat`. Boot
chunk 775.79 to 646.25 kB (gzip -38.95 kB), startup 357 to 343 ms.

The contract is still over by 46.25 kB. Cutting content or lazy-loading art would meet the number by
trading something the player pays for, so it is a decision for the owner, written into HANDOFF.

### Entry 59 - 0.76.50: the ten-species method pass

The owner's words were "they feel like AI pixel monsters". Correct, and it was a method problem:
every species was assembled from a plate, a spike, a cap, a glowing seam and a wedge jaw, so all 151
read as one toy in different colours. More material rules cannot fix that.

The method now starts with a real animal. Spriglet is a squirrel sitting up, Emberling a badger cub
with its nose in the ash, Finlet a minnow, Coilit a grass snake, Mossip a toad, Pebblit a tortoise,
Fluffin a sparrow, Bubblit a seal pup, Snowlet an arctic hare, Shadeling a cat in a doorway's shadow.
Each gets one closed body, a head with the eye where that animal's eye sits, feet on the ground line,
and two ink tones checked at 1x.

Ten of 151 are done. Emberling, Bubblit, Spriglet and Shadeling still read weakly - written up in
docs/releases/0.76.50.md rather than talked up. Dup holds at 0.872 worst, none of the ten in the top
eleven pairs.

### Entry 60 - 0.76.52: the face-first study pass

Three creatures, not 151. The boards show mostly environments; only the Sea of Stars coral creature,
the Monster Sanctuary party line and the Cassette Beasts creature sit large enough to read, so those
three carried the rules.

What changed is the order of work: the face is drawn first and the body is built around it. Eyes are
a 6 px white sclera with a 2 x 3 pupil, a highlight and a brow. Heads are two fifths of the body.
Legs are cut apart with ink so the base is two legs, not a slab. Drawn height is 90 px of the 96 px
buffer, up from 66.

Mossip reads as a frog with a face. Emberling's head reads and its body does not. Spriglet's face
reads and the squirrel does not. There is still no pale rim light, because the renderer has no rim
pass.

### Entry 61 - 0.76.53: rim pass, mood faces, and bodies that are still the weak part

The reference sheets this time were close-ups, so the rules were concrete: eye 6-8 px with a white, a
pupil, a highlight and a brow; one outline; three tones; detail on the head only; clumps with gaps;
diagonal poses.

Three changes. Bodies got a shoulder, a waist and a hip, and the tail and legs became separate
clumps. The renderer got a rim pass - one lighter pixel on the top-left, inside the contour, opt-in
per species - and a cell compare of all 155 sprites proves only the three changed. Faces now read the
mood: brow down for attack, eye half shut for hurt.

The honest result: Mossip passes as a creature, Spriglet and Emberling do not, because their torsos
are still slabs. The next pass should build the body from the animal's chest and shoulder first, the
way the head was built here.

### Entry 62 - 0.76.54: hand-drawn base shapes under our species

The owner's call: our shapes are mediocre, so start from real hand-drawn creature sprites and rebuild
on them. Willibab's Retromon pack allows commercial use with credit, so six species now start from a
base body: Firefox, Firehound, Ghost, Fish, Turtle, Eel.

The rule that made this work: read the base's body plan by eye at the same scale - shoulder, hip,
head join, ink gaps between limbs - then keep its proportions and pose and put our species on it. Not
a recolour: our palette, our outline, our three tones, our rim.

Mossip, Finlet and Pebblit pass. Spriglet and Shadeling pass weakly. Emberling fails on the torso,
which is still a rectangle. The next pass should take the base's chest and belly curve, not just its
head.

### Entry 63 - 0.76.55: the faults fixed, and a whole line on one base

Six targeted fixes, each one the fault named last pass: chest curve and shoulder line on Spriglet,
a hound chest that drops below the front legs and a belly that rises on Emberling, two-segment arms
and 2 px wisps on Mossip, a curved gill on Finlet, four dome-following plates on Pebblit, a furry
three-clump tail on Shadeling.

Then the method was proved on a line: Thistlevine and Briarwold now use the same Firefox base as
Spriglet. Stage 2 stands up and opens a collar of hooked thorns; stage 3 turns the collar into a
bramble mantle with the stone heart in a gap. At 1x the three read as one creature growing, with one
weak point: Briarwold's mantle is much darker than its body, so it can read as a cloak.

### Entry 64 - 0.76.56: the palette was the flat part

Measured first: 49 distinct colours in the art files, mean saturation 57%, nine of the 32 type
colours under 40% saturation, and every family's four colours inside a 2-5 degree hue range. The
shading rule already shifted shadows toward violet and highlights toward yellow - but every derived
colour was snapped to a 59-colour table, which pulled the shift back onto three tones of one hue.

The rich table is 164 entries: 23 ramps of seven steps plus three neutrals, with the five anchors
kept and ten hues added. The three proof species now draw four tones per material from it.

The proof sheet settles the question: new colours with the old three-tone shading is just a brighter
flat sprite; the four-tone hue-shifted version is the one that reads. The next step is a second
material colour per creature, because each one is still a single hue.

### Entry 65 - 0.76.57: two colours per creature, and the ground behind it

Every creature was one hue because the belly was a pale body and the accent a light of the same
family. `secondHues` now takes the belly from the anchor opposite the body and the accent from the
anchor beside it, so a green creature has a lavender underside and a teal husk. It is one function, so
all 155 species got it at once, and the three study species take it through `heroTones`.

The whole dex is on `rich4`; `old` is only reachable from the proof sheet. The ground follows through
`richTile`, which keeps the hue and gives up 12% saturation so the creature stays the brightest thing.

The battle backdrop is painted, not tiled, and is still muted - that is the gap this pass leaves.

### Entry 66 - 0.76.58: the backdrop was code all along

The battle scene looked like a painting but it is SVG built from the zone palette, so `richScene` was
a fifteen-line change: hue kept, saturation down 14%, lightness up 6. The composition did not move.

The two flat cases were one problem: a foe whose hue sits on the ground's hue. The arena now measures
the gap and turns the ground 150 degrees when it is under 45, which fixes Spriglet and Thistlevine on
Verdant and Pebblit on sand without touching the layout.

The accent now draws from the fifteen hues and never repeats the belly, so all eight elements have two
distinct second colours. I checked the running build in the browser, but the panel pauses timers, so
the check is still frames and not motion.

### Entry 67 - 0.76.59: the guard was stale, not the sprites

The red test compared sprite pixels against the old 59-slot table, so every rich-table colour counted
as off-palette. The fix is `SPRITE_SLOTS` - the rich table plus the second colours - and the answer is
0 pixels outside out of 253,839. Nothing was snapped.

The sky and the ridge now turn away from a foe of the same hue, like the floor. A Verdant battle reads
as violet floor, grey-violet ridge, dark violet-green sky.

The fight was played for real this time: a temporary Playwright script walked, took the starter and
fought three turns with keys. The encounter itself came from the game's API because roamers are random.

### Entry 68 - 0.76.60: the first four battlers

The target is a picture and the picture would not open, so this pass worked from the written rules:
silhouette first, one saturated colour with a belly and an accent, a family eye shape, a pose that
shows what the creature does. Four species are rebuilt - Spriglet, Mossip, Acorny, Vinesque - one per
eye family, so the rule is proved before it is spread over the other twenty.

`battlerEye` is the reusable part: slit, round, dot and hollow, each with its own shut-eye. The next
pass is fourteen hours of the same work, not a new idea.

### Entry 69 - 0.76.61: the exe runs, and there is a console

Priority is Windows until the packaged app works. The unpacked build was launched and its window
captured with PowerShell: the app has never been started since it was built, and it starts fine.

The console is the other half. It is one component, one command table and one key listener, so it costs
almost nothing when it is closed, and it writes through the store rather than around it: the battle
command goes through a named `debugBattle` door instead of making `beginBattle` public, and `speed`
moves the real stride clock in `motion.ts`.

### Entry 70 - 0.76.62: the proof found the bug

Driving the packaged app with real keys showed that Enter never submitted a console command: the game's
own window listener eats Enter for confirm and dialog advance before the form sees it. The console now
handles Enter in the capture phase and stops it there. That is the whole reason to prove a build instead
of a screenshot of a dev server.

Package order is now close, delete win-unpacked, build, package, launch.

### Entry 71 - 0.76.63: the window was shot in the back during a repack

Two launches lost their window. Both were started while electron-builder was rewriting win-unpacked,
so the renderer was reading a bundle that was being replaced. Clean launches live: 22 s watched, and a
full session of over twenty minutes with the console, F11 and a save across a restart.

The app had no file log, which is why the first diagnosis was a guess. It has one now, and it records
every way a window can die.

### Entry 72 - 0.76.289: Continue resumes on the saved tile; portable logs stay beside portable data

The release test found two faults. Continue always sent the player back to Alder Hollow's start tile even after
walking elsewhere, because `saveGame()` wrote the stale `save` object while `move()` updated only `player`. The
autosave now copies the live zone, tile and facing before writing, and updates on walking/turning. On load, a
standable saved tile restores zone, tile and facing; a blocked tile or removed zone falls back to the zone start.
Smoke covers the mid-zone save/reload (same zone, tile and facing), blocked-tile fallback and changed-zone fallback
(smoke 965).

The portable build resolved its `WildsignData` profile after opening the diagnostic log, so portable logs went to
`%APPDATA%\Wildsign\diag`. Profile resolution now runs first; portable logs sit in `WildsignData\diag`. Settings →
Save file shows the folder the running build uses, and README/INSTALL state the installed, portable and browser save
folders. No art, story, level, XP, aim or catch-rate changes. Eight gates passed once on fresh `127.0.0.1:3000`.

### Entry 73 - 0.76.290: BOT run to credits and the Long Road journal entry

Pass 54 drove the packaged portable 0.76.289 exe from a fresh profile through title, new game, chapter one,
chapter two, all eight sigils and the credits in **3m32.9s** (46 fights, 8/8 sigils, guide 9/151) with a
scripted Playwright CDP bridge: this was a **BOT** run, not hand play (corrected in Pass 55; hand baselines were
17m44s chapter one and 11m09s chapter two). The BOT run saw zero page errors, console errors, failed requests
or broken steps, but a BOT run can prove a fault exists and cannot prove the game plays; the "no release-only
faults" claim is withdrawn. Every zone held 56–57 FPS median (17.6–17.8 ms); worst frames were open/menu hitches
(thornhollow 796.4 ms, alder_hollow 721.6 ms). The heaviest fog zone `far_moor_ridge` held **56 FPS sustained**
both with default Auto performance (LITE) and with full effects (worst frame 376.2 ms / 426.6 ms). Seven Warden
fights held **57 FPS sustained**, worst frame 463.5 ms (Tace).

After the credits the game returned to Vesper Keep with no toast or dialog. The journal had the stage-five
Long Road aims, stats, ledger and scaling note, but did not plainly say ordinary trainers would fight again,
that Sable has a rematch ladder, or where to go next. One new `journal-note` entry in `MenuOverlay.tsx` now
names the Long Road, Sable's ladder in Vesper Keep with its current tier, ordinary trainers and their tier-5
ladders, the 151-species field guide with live caught/trainers-beaten/road-win counts, and the south road out
of the Keep. No screen, art, zone, level, XP, aim, catch rate or other story text changed.
Eight gates passed once on fresh `127.0.0.1:3000`; merge `6912de3` pushed to main; 0.76.290 Setup and
Portable rebuilt and the portable exe verified the new journal entry on the copied post-credits save.

### Entry 74 - 0.76.291: HAND/BOT run labels; real HAND chapter-one run; zone-entry prewarm

Pass 55 made run provenance a permanent rule in `AGENTS.md` §8: every run is labelled **HAND** (real keyboard and
mouse, no bridge, no bot, no console/devtools shortcuts) or **BOT** (scripted driver, bridge, injected automation
or console shortcut); a BOT run can prove a fault exists, only a HAND run proves the game plays. Pass 54's 3m32.9s /
46-fight packaged run is corrected to **BOT** in `HANDOFF.md`, `CHANGELOG.md`, `docs/releases/0.76.290.md`,
`docs/DEVELOPMENT_LOG.md` and `shots/ux/pass54-packaged.md`, and its "no release-only faults" claim is withdrawn.

**HAND run (not bot), installed 0.76.290 exe, fresh profile:** OS-level keyboard/mouse only, no CDP bridge, no
Playwright driver, no console/devtools shortcuts. Title → Sunder fight at Cairn Hollow, healed at Mender Ilse and
Brann's House: **69m54s** (4194 s) against the Pass 38 HAND baseline 17m44s (1064 s); +52m10s, not within two
minutes. Baseline stopped at 5/151 caught and 0/8 sigils before Juno; this run also lost ~10+ minutes to input/focus
and menu troubleshooting, lost Juno once and retrained, then continued through the Hollow sigil, Slagmoor/Brann and
Cairn/Sunder. 11 fights: 6 wins, 1 caught, 2 losses, 2 fled; faints: Spriglet and Mossip in the Juno loss and both
to Sunder's Fault Line (39/27 dmg) in the final loss; end state after blackout Alder Hollow, healed, 1/8 sigils,
2/151 caught, ₽855. **No packaged-only faults seen.** Log `shots/ux/pass55-hand.md`; sheet
`C:\Users\ErrorServer\Desktop\Wildsign hand run.png`.

**Zone-entry prewarm:** `src/ui/lowPolyMap.ts` now splits the low-poly ground board and tall scenery strips into
idle-slice builders with asynchronous PNG encoding into blob URLs, cached under the same keys and producing the same
board art (synchronous path kept as fallback). New `src/ui/zonePrewarm.ts` warms the current board, nearby outdoor
neighbours (adjacent seams first) and door rooms one idle slice at a time; `src/App.tsx` starts Alder Hollow warm-up
on the title and `src/ui/WorldView.tsx` moves the queue on zone changes. BOT dev measurement (headless Chromium,
predecessor-zone warm 5.5 s, entry rAF frame before → after, ms): alder_hollow 233 → 100; millrace_path 467 → 217;
slagmoor_road 317 → 100; slagmoor 250 → 100; cairn_hollow 267 → 83; ashgate 233 → 100; foundry_yard 183 → 83;
far_moor_gate 117 → 33; far_moor_ridge 133 → 33; bellwether 267 → 150; saltmarch 217 → 67; coppervale 283 → 150;
highfen 233 → 83; thornhollow 333 → 100; vesper_keep 250 → 83; workshop 83 → 33; brann_house 67 → 17. Median
16.7 ms unchanged. No packaged 0.76.291 frame run.

Eight gates passed once on fresh `127.0.0.1:3000` (07:41:25–07:52:11 UTC; HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free; `.perf-play/pass55-gates.log`, `.perf-play/pass55-gates-status.txt`): tsc 0; npm test 0 (smoke 965; content 155/84; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 384 newest 0.76.291); build 0; art:audit 0; art:pose 0; art:sheet 0; perf:budget 0 (fog PASS 16.6% corners / 0.0% middle; hand play all true, nine 26.8s ten 74.7s eleven 18.8s); art:motion 0. No hand-play step false; no rerun needed. Feature commit `18d724c` on `pass55`; merged `--no-ff` to `main` = `d148779`; pushed `69fe0bb..d148779 main -> main` (no force-push). Repackage: `npm run package:win` exit 0; 0.76.291 Setup (122,797,746 bytes, sha256 `01e2488d...30649`) and Portable (111,816,440 bytes, sha256 `fd99c00f...6a52`) copied with `README.txt` to `C:/work/release/0.76.291-release/` and Desktop `Wildsign release 0.76.291`; SHA-256 matched; version checks app.asar 0.76.291, unpacked exe 0.76.291.0, Setup/Portable 0.76.291. No packaged 0.76.291 play or frame run.

### Entry 75 - 0.76.292: packaged focus and menu keys; Sunder fair for a two-member party

Pass 56 fixed packaged input/focus and first-chapter boss fairness only. No art, story, zones, XP, aims, catch
rates or Long Road changes. Base `main` `3e821e0` (0.76.291); feature `5d986d7`; merge `3101d15` pushed.

**Input baseline on installed 0.76.291:** launch took foreground here (`APP_HAS_FOCUS=True`), so launch focus
loss did not reproduce on this machine; first click Continue opened the world; click Menu opened Journal.
**ArrowRight (Left/A/D) was eaten** (Journal stayed); **Tab focused a hidden D-pad button behind the overlay and
Enter did nothing**, so Party was unreachable by keyboard. No renderer focus bridge existed for clicks delivered
while another app held foreground.

**Fixes:** `electron/main.cjs` `bringToFront(win)` on `ready-to-show`, a 180 ms refocus check if not focused,
second-instance activation, and focus/blur logs; new minimal `electron/preload.cjs` exposes only
`window.wildsignDesktop.focusWindow()`; `src/App.tsx` capture pointerdown/keydown calls it when
`!document.hasFocus()`. `src/ui/MenuOverlay.tsx` focuses the menu card on open/tab change and cycles pages on
first press with Left/Right (bound keys including A/D) and Tab/Shift+Tab, ignoring inputs/selects/
contentEditable/key capture/repeat; Help text updated. `src/styles.css` hides the card focus outline only.

**Proof on installed 0.76.292.0** (`C:/work/release/pass56-installed/Wildsign.exe`, no focus prelude):
Freebuff foreground -> Wildsign `APP_HAS_FOCUS=True` on launch; diag `boot version=0.76.292` -> `window focus`.
First click Continue -> world; click Menu once -> Journal; **Right once -> Party** (Spriglet Lv8, Mossip Lv4);
**Tab once -> Bag**; Esc closed; from world **M once -> Journal**, Right -> Party. With Notepad foreground
(`DUMMY_HAS_FOCUS=True`), one click on HUD Menu focused Wildsign (`GAME_HAS_FOCUS=True`) and opened Journal on
that first click. Logs `.perf-play/pass56-proof-292.log`, `.perf-play/pass56-clickfocus-292.log`; frames
`shots/ux/pass56-291-*` and `pass56-292-*`.

**Juno (unchanged):** Emberling Lv6 Cinder Pop 55 pow/100 acc. Pass 39 party: Spriglet Lv6 23 HP takes 11-13
(crit 20), 3 hits min/2 max; Mossip Lv3 17 HP takes 14-16 (25), 2 hits; Pebblit Lv4 19 HP takes 6-7 (11),
4 min/3 max. Emberling is faster, but needs >=7 turns for the party, >=5 for Pass 55 Spriglet Lv7 25 HP (10-12
crit 18, 3 hits) + Mossip Lv3 (2 hits): no sweep, no one-shot. Seeded 2000 / smoke 1000 wins before and after:
Pass 39 **98.2% / 97.8%**; Pass 55 **86.8% / 86.6%**.

**Sunder (fixed):** Lv13 Fault Line 110 pow/80 acc, Spd 23. Pass 55 Cairn party: Spriglet Lv8 27 HP and Mossip
Lv4 19 HP. Before: 34-40 (crit 60) and 50-59 (crit 88) -> 1 hit each, sweep with 0 player turns; **0/2000 =
0.0%** wins (0/1000 smoke). After: `SMALL_PARTY_KEEPER_DAMAGE_SCALE={Sunder:0.2}` in `campaign.ts`, applied in
`store.ts` `performMove` only when wild battle, `user === battle.foe`, `party.length === 2`: 7-8 (crit 12),
4 hits on Spriglet; 10-12 (crit 18), 2 hits on Mossip; crits cannot faint a full-health member; no sweep.
Seeded 2000 **1992/2000 = 99.6%**; smoke 1000 **995/1000 = 99.5%**, 0 zero-turn sweeps. Hush, Wander, Juno and
3+ member parties unchanged. Smoke 972 checks pass.

**Gates/merge/package:** eight gates PASS in one clean run on fresh `127.0.0.1:3000` (08:26:20-08:36:49 UTC;
HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free): tsc 0; npm test 0 (smoke 972;
content 155/84; act 1691/1691; collision 10123 steps/39 zones/217 objects; gate parity 10; changelog 385 newest
0.76.292); build 0; art:audit 0; art:pose 0; art:sheet 0; perf:budget 0 (fog PASS; hand play all true, nine
26.7s ten 61.4s eleven 16.8s); art:motion 0. No rerun. Feature `5d986d7` merged `--no-ff` to main `3101d15`,
pushed. `npm run package:win` exit 0: Setup 122,798,954 B sha256 `9ef3c6b6...d479b`; Portable 111,821,384 B
sha256 `77652362...6caf`; copied with README to `C:/work/release/0.76.292-release/` and Desktop `Wildsign
release 0.76.292`; hashes matched; installed exe 0.76.292.0 proved above. Log `shots/ux/pass56-input.md`;
desktop sheet `C:/Users/ErrorServer/Desktop/Wildsign first chapter.png` (viewed, 0 broken images).

### Entry 76 - 0.76.294: mender heal saved at once

**HAND Pass 64 on installed 0.76.293** (`C:/work/release/pass58-installed/Wildsign.exe`, PID 5280, same
Pass 63 profile, Foundry Yard `(23,13)`): 29m38s (15:32:01→16:01:39 UTC). Bought 15 Field Orbs + 5 Salve
at Highfen `(10,9)` (₽33377→31727); walked Moor Road gate to gate (quiet); caught Warblewing Lv45 on the
first Field Orb in Thornhollow orchard grass (+₽310, guide 15/151→16/151); won Lissen ordinary rematch
tier 4 of 5 (+₽1248), Coyle tier 3 of 5 after Mender Ash (+₽1845, Wildsign Lv46), Thane tier 1 of 5
after Mender Thorne (+₽756); final journal 16:00:50: 3/6 aims, 16 recorded, Fight any trainer again 4,
trainers 11/84, guide 16/151, highest Lv46, ₽35886; 0 losses, 0 faints; 1 Task View overlay episode at
start; 0 confirmed eaten keys/clicks. Log `shots/ux/pass64-longroad.md`; desktop sheet
`C:/Users/ErrorServer/Desktop/Wildsign long road hand 5.png` (viewed, 9 frames, 0 broken).

**Guide total:** real total is **151** (`DEX_COUNT = SPECIES.length - LEGENDARY_DEFS.length = 151`;
151 ordinary + 4 legendaries = 155 total; `guide.ts` 151; `journal.ts` aim `atLeast: 151, of: 151`;
`MenuOverlay.tsx` prints `totalSpecies()` = 151). Save `caught` length 20 includes the 4 legendaries, so
guide count is 16/151. "191" was a pixel-font misread of 151 (the 5 glyph looks like a 9 at 1×).

**Heal-save fault (real, fixed):** `src/game/store.ts` `case 'mender'` called `healParty()` (only
`touch()`) and never `saveGame()`; autosave only runs on movement turn/step. Confirmed in Pass 64: after
Mender Ash healed at 15:50:53, the save still showed Wildsign 179/190 until movement. Fix: added
`this.saveGame()` right after `this.healParty()` in the mender branch. No balance change. Pass 63's
wrong 19/191 notes corrected to 15/151 in `HANDOFF.md` and `shots/ux/pass63-longroad.md`.

**Gates/merge/package:** eight gates PASS in one run on fresh `127.0.0.1:3000` (16:03:51–16:14:55 UTC;
HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free): tsc 0; npm test 0
(smoke 972; content 155 species = 151 guide + 4 keepers / 84 families; act 1691/1691; collision 10123
steps / 39 zones / 217 objects; gate parity 10; changelog 387 newest 0.76.294); build 0; art:audit 0;
art:pose 0; art:sheet 0; perf:budget 0 (fog PASS ring 16.6% corners / 0.0% middle; hand play all true,
nine 26.3s ten 71.2s eleven 19.8s); art:motion 0. No rerun. Feature `10ac81a` merged `--no-ff` to main `f2d09cc`, pushed. `npm run package:win` exit 0: Setup 122,798,854 B sha256 `d6bc1b49...d479`; Portable 111,811,998 B sha256 `73f1e238...17b2`; copied with README to `C:/work/release/0.76.294-release/` and Desktop `Wildsign release 0.76.294`; hashes matched. Portable launched (PID 8164, title Wildsign); installer exit 0, fresh `C:/work/release/pass64-installed/Wildsign.exe` version 0.76.294.0. Log `shots/ux/pass64-longroad.md`; desktop sheet `C:/Users/ErrorServer/Desktop/Wildsign long road hand 5.png` (viewed, 9 frames, 0 broken).

### Entry 77 - 0.76.295: shop purchases saved at once; mender heal save proved by hand

**Installed app:** desktop and Start menu shortcuts point to `C:/work/release/pass64-installed/Wildsign.exe`, already 0.76.294.0 from Pass 64 (the older `pass58-installed` folder is gone).

**HAND heal-save proof on installed 0.76.294.0:** launched PID 9820, clicked Continue (overlay refocused),
walked from Thornhollow (15,11) to Mender Thorne (19,9) and pressed Space; Wildsign was 105/194. Closed the
app without moving (16:29:13 UTC); the save showed Wildsign **194/194** at the same tile (19,10 facing up).
Relaunched PID 1020, clicked Continue; HUD full, zone badge `16 / 151 CAUGHT`. Fix confirmed by hand.

**Buy save gap (real, fixed):** `Game.buy()` changed money and bag and only called `giveItem`/`showToast`;
no `saveGame()`, so closing before moving lost the purchase. Added `this.saveGame()` after `giveItem` in
`buy()` (`src/game/store.ts`). Engine test in `scripts/smoke.ts`: "buying writes the autosave at once" sets
money 500, buys `salve`, checks the autosave has money 350 and salve +1. Failed before the fix (`.perf-play/
pass65-smoke-before.log`: `save money 463, salve 2`, 1 failed / 972 passed); passed after (`.perf-play/
pass65-smoke-after.log`: `smoke: 973 checks passed`).

**Gates/merge/package:** eight gates PASS in one run on fresh `127.0.0.1:3000` (16:31:14–16:41:14 UTC; HTTP 200 before gates and before `perf:budget`; HTTP 000 after stop; port free): tsc 0; npm test 0 (smoke 973; content 155 species = 151 guide + 4 keepers / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 388 newest 0.76.295); build 0; art:audit 0; art:pose 0; art:sheet 0; perf:budget 0 (fog PASS ring 16.6% corners / 0.0% middle; hand play all true, nine 26.7s ten 68.2s eleven 13.9s); art:motion 0. No rerun. Feature `100e972` merged `--no-ff` to main `7804ad8`, pushed. `npm run package:win` exit 0: Setup 122,798,966 B sha256 `84c40b75...6615`; Portable 111,815,054 B sha256 `a441e6bb...93e4`; copied with README to `C:/work/release/0.76.295-release/` and Desktop `Wildsign release 0.76.295`; hashes matched. Portable launched (PID 3864, title Wildsign); installer exit 0 over `C:/work/release/pass64-installed` -> version 0.76.295.0; desktop shortcut points there.

**HAND Pass 65 sitting on installed 0.76.295.0** (`C:/work/release/pass64-installed/Wildsign.exe`, PID 3224, same profile): 33m16s (16:51:09->17:24:25 UTC). Healed at Mender Thorne; won Thane rematch tier 2 of 5 (+P952, `rematch_thane=2`), Lissen tier 5 of 5 (+P1430, `rematch_lissen=5`, ladder done; party to Lv45/45/45/45, Wildsign 46, Marshwake 44), Coyle tier 4 of 5 after Mender Ash (+P2160, `rematch_coyle=4`, Wildsign Lv47). Final journal 3/6 aims, 16 recorded, Fight any trainer again 4, trainers 11/84, guide 16/151, highest Lv47, P40428. Catch try: wild Vinesque Lv44 in Thornhollow right orchard grass, all 14 Field Orbs cracked (P(14 failures) ~7.4% at ~17% per orb, not a fault), Got away safely; orbs 14->0, caught stayed 16/151. 3 Task View overlay episodes at Continue clicks (each refocused and landed); one focus/input quirk (keys dropped until click at 700,300); no fault. Stop: Thornhollow (23,9) facing right, clean close; Wildsign 24/198 poison, lead Briarwold 63/141 poison, second Briarwold 42/141, Salve 5, Warden Seal 3. Log `shots/ux/pass65-longroad.md`; desktop sheet `C:/Users/ErrorServer/Desktop/Wildsign long road hand 6.png` (viewed).

### Entry 78 - 0.76.296: art check - route row shadowed Charhide, Cinderpup and Nightwarden plans

**Question (owner):** the creatures in the game and on the desktop sheets look like the old bad originals, not the
hand-drawn code sprites. Long Road play stopped (Pass 79 not started); read-only check first.

**Which exe runs:** desktop `Wildsign.lnk` and the Start menu shortcut both target
`C:/work/release/pass64-installed/Wildsign.exe` (0.76.295.0, built 2026-12-16 08:46). Desktop folders
`Wildsign release 0.76.288` ... `0.76.295` and `C:/work/release/0.76.288-release` ... `0.76.295-release` hold
Setup + Portable exes whose file versions match their folder names; no shortcut points at them. No Wildsign
process was running at check time. The installed `resources/app.asar` (package version 0.76.295) contains
`dist/assets/index-CfK6wFhF.js` with sha256 `334d503a...8b37`, byte-identical to the repo `dist` build of HEAD
`100e972` (last commit touching `src/`, 08:41:29 Dec 16), so the installed build runs the source art code.

**Every display path:** `CreatureSprite` in `src/ui/sprites.tsx` calls `creatureGrid` and encodes a data URL;
BattleView, WorldView, MenuOverlay (party, box, guide, keepers) and TitleScreen use only that. `public/` holds
only audio; no creature PNG sheets, atlases or emoji exist outside `src/game/art/generated/`. Focus loss cannot
change art: the URL depends only on species, frame and mood and is cached by those three; LITE mode is CSS only.

**What the renderer draws:** 50 of 155 species come from the pre-drawn intake pictures in
`src/game/art/generated/` (the pictures are detailed owner drawings, updated through 0.76.152); 105 come from
code in `creatureArt.ts`: 64 through the hand-drawn sets (0.76.160-173), 18 through forced plans (0.76.177-189),
23 through name/family branches or line plans. A dispatch probe over all 155 species found three code species
drawn by the generic route row instead of their own plans: **Charhide, Cinderpup, Nightwarden** - all three
Foundry Yard wilds seen in the Pass 76-78 frames.

**Cause:** `creatureGrid()` computes `handSpec = ROUTE_HAND[species.name]` and the `else if (handSpec) routeOne(...)`
branch sits before the per-name plan branches and the family-line sets. `routeOne` draws the generic route body in
`heroTones`' default green (`RICH_BASE` has only Spriglet, Emberling, Pebblit; everything else gets `#5aa03c`).
So the green stacked box (Charhide), green pup (Cinderpup) and green bottle (Nightwarden) on the desktop sheets
are route-row sprites, and `charhideShell`, `wolfCinder` (WOLF_LINE -> emberWolf) and `nightwardenHood` never ran.
The 0.76.278 Charhide sweep edit (commit `789163a`) changed `charhideShell`, a plan that never ran, which is why
the sheet after that fix still showed the same green box.

**Fix:** delete the three `ROUTE_HAND` rows (Charhide, Cinderpup, Nightwarden) with a comment; same rule as
0.76.160/163/177. **Test:** `scripts/art-paths.ts` now parses the `ROUTE_HAND` rows and the renderer's dispatch
and fails on any route row held by a non-picture, non-forced, non-hand-set species that has a name branch or a
line plan. Before the fix `npm run art:paths` exit 1 with three FAIL rows (Charhide `charhideShell`, Cinderpup
`WOLF_LINE`, Nightwarden `nightwardenHood`); after the fix exit 0 with `paths: 50 pre-drawn, 105 plan, 50 hidden
plans (155 species checked)`.

**Desktop art PNGs (43, not deleted):** 5 render sheets - `Wildsign all creatures.png` (Dec 13 11:04, rendered
before the 0.76.269-278 redraws: Mossip, Obsidrake and others show their old shapes), `Wildsign art check.png`
(0.76.274), `Wildsign creature check.png` (0.76.278; its Charhide panel shows the route-row sprite because the
edit never ran), `Wildsign people check.png` and `Wildsign props check.png` (Dec 15). 38 gameplay capture sheets
(`Wildsign long road hand*.png`, `Wildsign hand run*.png`, `Wildsign first hour.png` and so on) are frames of the
installed builds; the latest are 0.76.295 and show current renderer output, which for those three species was
the route-row sprite. Desktop folder `Wildsign starter evolutions` holds six owner JPGs (reference art).

**Second fix (first gate run):** with `nightwardenHood` now running, the smoke ground-line check failed
(`Nightwarden's idle loop keeps one ground line - 2 px of foot travel`). The hood plan's third lantern crack
(`[31, cy + 31, 1]`) ended at unit row 61 on the raised breath frame (bob = +1), 2 rows below the hem row 59,
as a single stray pixel; frames 0, 6 and 7 reached row 92 and frames 1-5 row 90. The crack moved to `cy + 28`
(still inside the coat on every frame); idle frame bottoms are now row 90 on all eight frames. Rendered the 8
idle frames at 3x and viewed them: the violet hooded warden reads clean. Gates rerun clean after this edit.

**Gates and release:** eight gates passed in one run on fresh `127.0.0.1:3000` (02:51:22-03:03:46 UTC; HTTP 200
before gates and before perf, HTTP 000 after stop, port free): tsc 0; test 0 (smoke 973; content 155 species / 84
families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 389 newest
0.76.296); build 0; artaudit 0 (silhouette median 0.352, worst Marlbug 0.310, no pairs under 0.30; people 137 of
137; props 27 of 27; paths 50 pre-drawn, 105 plan, 155 checked); artpose 0; artsheet 0; perf 0 (fog PASS; hand
play all true, nine 27.8s ten 64.3s eleven 14.0s); motion 0 (`motion audit: 155 species x 5 moods x 8 frames =
6200 frames`, worst 0.853 Spriglet vs Fluffin walk f0, no collisions). Feature `6cb72fc` merged `--no-ff` to main
`8bac41d`, pushed. `npm run package:win` exit 0: Setup 122,798,911 B sha256 `e93f9e3a...a50b17`; Portable
111,790,914 B sha256 `0c316470...14a89`; copied with README to `C:/work/release/0.76.296-release/` and Desktop
`Wildsign release 0.76.296`; hashes matched. Portable launched: its `Wildsign` window appeared 18 s after start
(the unpack takes longer than the 15 s wait in the install script). Setup exit 0 over `pass64-installed` ->
0.76.296.0; desktop and Start menu shortcuts unchanged; installed `app.asar` 0.76.296 with entry bundle
`dist/assets/index-uRA5yds3.js` 2,726,554 B sha256 `c68aa1b9...3ef333b` equal to the repo `dist` entry. Release
folder `WildsignData` removed. Pass 79 not started.

### Entry 79 - 0.76.297: Pass 82 - overworld camera no longer slides off the player; RUN odds pinned

Pass 82. Two items: the view offset seen by hand in Passes 80 and 81 on installed 0.76.296.0, and a check of RUN's
real chance.

**The offset.** `cameraFor()` in `src/ui/camera.ts` clamps the camera against the union of every outdoor zone that
touches the frame, and `visible()` counted a zone that merely touched it (inclusive comparisons on all four sides).
The Slagmoor shelf (world 30,-42, 30x18) touches the Foundry Yard frame by 0.8 of a row when the player stands on
the yard's west half from row 10 down. Its west edge (30) entered the union, the clamp bounds became [30, 90] x
[-60, -24] and the camera returned the unclamped centre: (54,-57) at (4,10), (54,-56) at (4,11), (59,-57) at
(9,10). The yard was drawn six tiles to the right with empty grid on the left and below, the player sprite at the
frame centre (660,340) instead of its tile (360,410) - the Pass 80 frames. In Pass 81 the grind loop crossed row
10 on the west patch, so the offset came and went with the player's row and cleared when a battle ended on row 9
(Monolith GOT AWAY at (5,9), 12:53:03). The view remounting after a battle was a coincidence of position, not the
cause. `visible()` now counts a zone only when it covers at least one full tile of the frame in both directions.
Foundry Yard (4,10) -> (60,-60), (4,11) -> (60,-60), (28,14) -> (68.59,-60) (was (68.59,-53)); the south rows no
longer pan into the gap below the yard. Probe: `.perf-play/probe-inv.ts` (old vs new over all 6944 standable
outdoor tiles: frames with empty grid 1393 -> 1136, Foundry Yard 67 -> 1, seam crossings unchanged at 0 jumps).
The one Foundry tile left is (14,15), the gap below the yard; recorded as KI-020 with the other seam corners.

**RUN odds.** `flee()` in `src/game/store.ts`: wild battles only, `devicesLeft() === 0 || Math.random() < 0.8` ->
80% escape, 20% failure while any device is left, 100% with an empty bag, never from a trainer fight. No speed,
level or species factor. Pass 81's 10 failures in 25 RUNs is a 2.7% tail of the 20% roll. No balance change; a
smoke check now pins the roll boundary.

**Tests:** smoke 976 (three new checks: the Foundry Yard west rows keep the camera on the player - fails on the old
`visible()` with 51 frames of empty grid; the outdoor camera always keeps the player in the frame; RUN fails
exactly one roll in five while a device is left).

**Two red gates on main, fixed in the same pass.** The first gate run failed `battle:pass` (3991/3992) and
`play:trainers`; both failed the same way on clean HEAD without this pass's changes. `battle:pass`: "a zero-PP move
is refused and logs nothing" predates the 0.76.259 rule that a spent card with no PP left anywhere falls back to
Struggle; the test now uses two moves (a spent card is refused while another holds PP) and a second check pins the
Struggle fallback. `play:trainers`: "beat every trainer (54)" left `orla,hollis` unbeaten; both stand behind Orla's
count chain (giver and helper) and the bot never walked its `mill_rows` spot, so the chain was never claimed and
`talkTo` kept answering with the chain. The trainer sweep now completes a side chain that gates an unbeaten trainer
(brief the giver, take the helper's word, walk the spot, claim) before it fights. No game rule changed.

**Gates (one run, 13:47:03-13:54:14 UTC; HTTP 200 before gates, HTTP 000 after stop, port free):** tsc 0; test 0
(smoke 976; content 155 species / 84 families; act 1691/1691; collision 10123 steps / 39 zones / 217 objects; gate
parity 10; changelog 390 versions newest 0.76.297); battle:pass 0 (3993/3993); play 0 (complete); play:trainers 0
(complete); test:text 0 (216 screens, 4x3 matrix, 0 failing); build 0; playwright 0 (2 passed). Log
`.perf-play/pass82-gates.log`.

**Release and hand check.** `npm run package:win` exit 0: Setup 122,798,805 B sha256 `71775b0a...61df`, Portable
111,813,316 B sha256 `8fb6b474...a70bf`, copied with README to `C:/work/release/0.76.297-release/` and Desktop
`Wildsign release 0.76.297` (hashes matched; the 0.76.296 desktop folder deleted, its copies stay in
`C:/work/release/0.76.296-release/`). Installer exit 0 over `pass64-installed` -> 0.76.297.0; desktop and Start
menu shortcuts -> `pass64-installed/Wildsign.exe`; installed `app.asar` entry bundle `dist/assets/index-CM_Xf_wE.js`
sha256 `d9fa9661...77b6` == repo `dist` entry. Hand check on the installed build (no Long Road play): Continue ->
Foundry Yard (24,12) view normal; walked the west grass (3 wild battles, RUN -> GOT AWAY each first try) to (1,12)
on the old-fault rows: west border at the frame's left edge, ground filling the frame, no empty grid, no offset
(`shots/ux/pass82-hand-1-10.png`). Save `000239.log` (1,12) down, full HP, Field Orb 12, Salve 12, P49835; clean
close. The leveldb save file lags plain steps by 30-60 s (seen again during the hand check).

### Entry 80 - 0.76.298: Redraw pass 1 - ten flat sprites replaced by pre-drawn art

BL-006 follow-up on art. Ten species whose code plans were the flattest on the roster (4-7 colours) were redrawn
from their field notes as full-size art in `refrence/incoming/` and reduced with `scripts/art-intake.ts` into
`src/game/art/generated/` and the generated index. Colour counts old -> new: Frostjaw 4 -> 12, Shellclaw 5 -> 14,
Flurrend 5 -> 14, Chillcarapace 5 -> 14, Shoalfin 6 -> 14, Joulefang 6 -> 16, Cinderpup 7 -> 14, Pyrewolf 7 -> 14,
Thundershrike 7 -> 18, Frostail 7 -> 14. `Thundershrike` leaves `SKIP_GENERATED`; all ten keys join
`art.redraw.json`. `art:paths` now reads 60 pre-drawn, 95 plan, 57 hidden plans. Art only; no stat, move, encounter,
save or layout change. The old-vs-new sheet is `shots/art/old-vs-new-redraw1.png`.

The intake was run on the ten new drawings only (the fast decode path in a working copy, byte-identical to the
script's decode) and their index rows merged into the committed table, so the other 82 generated sprites stay
untouched. Frostjaw stopped at 12 colours; every other one landed at 14 or more. 38 species at 10 colours or fewer
remain for redraw pass 2.

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 57 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 391 versions newest 0.76.298); build 0;
`art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.853 Spriglet vs Fluffin walk f0, 0 ink
separated). `perf:budget` not run (frame budget, not art) and `package:win` not run (by request); the game was not
launched and no desktop input was sent.

### Entry 81 - 0.76.299: Redraw pass 2 - fourteen more flat sprites replaced by pre-drawn art

Continues the BL-006 art follow-up after pass 1 (9e0db3f). Fourteen species at 8 or 9 colours were redrawn from their
field notes as full-size art in `refrence/incoming/` and reduced with `scripts/art-intake.ts` into
`src/game/art/generated/` and the generated index. Colour counts old -> new: Tidalisk 8 -> 14, Coralcrest 8 -> 14,
Talonstorm 8 -> 14, Cloudhound 8 -> 14, Shalefist 8 -> 13, Quarryclaw 8 -> 14, Wander 8 -> 14, Frothfin 9 -> 14,
Deepcarapace 9 -> 14, Gulpip 9 -> 18, Veilmoth 9 -> 13, Stormcrow 9 -> 14, Pyrelord 9 -> 18, Ashwarden 9 -> 14.
`Gulpip` and `Ashwarden` leave `SKIP_GENERATED`; all fourteen keys join `art.redraw.json`. `art:paths` now reads
74 pre-drawn, 81 plan, 69 hidden plans. Art only; no stat, move, encounter, save or layout change. The old-vs-new
sheet is `shots/art/old-vs-new-redraw2.png`, with both pass sheets copied to `C:/work/review/redraw/`.

The intake ran on the fourteen new drawings only and their rows were merged into the committed table; the other
generated sprites stay untouched except `gulpip.png`, which had an old skipped picture and now carries the new one.
Every new sprite is 13 colours or more. 81 of the 105 code-art species remain for later passes.

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 69 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 392 versions newest 0.76.299); build 0;
`art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.853 Spriglet vs Fluffin walk f0, 0 ink
separated). `perf:budget` not run (not an art gate) and `package:win` not run (by request); the game was not
launched and no desktop input was sent.

### Entry 82 - 0.76.300: Redraw pass 3 - sixteen more flat sprites replaced by pre-drawn art

Continues the BL-006 art follow-up after passes 1 and 2 (9e0db3f, d5355f3). Sixteen species at 9 or 10 colours were
redrawn from their field notes as full-size art in `refrence/incoming/` and reduced with `scripts/art-intake.ts`
into `src/game/art/generated/` and the generated index. Colour counts old -> new (rendered grid): Sootclaw 9 -> 18,
Kindlemaw 9 -> 18, Sparkspur 9 -> 18, Staticlaw 9 -> 14, Pyloncrest 9 -> 13, Icikle 9 -> 18, Duskwisp 9 -> 17,
Hollowling 9 -> 18, Veilhound 9 -> 14, Gloomwing 9 -> 14, Voltmane 9 -> 18, Arcwyrm 9 -> 18, Vinewrithe 10 -> 14,
Slitherfin 10 -> 14, Torchling 10 -> 15, Charhide 10 -> 14. `Icikle`, `Hollowling`, `Voltmane` and `Arcwyrm` leave
`SKIP_GENERATED`; all sixteen keys join `art.redraw.json`. `art:paths` now reads 90 pre-drawn, 65 plan, 85 hidden
plans. Art only; no stat, move, encounter, save or layout change. The old-vs-new sheet is
`C:/work/review/redraw/old-vs-new-redraw3.png` (copy in `shots/art/`).

The intake ran on the sixteen new drawings only and their rows were merged into the committed table. Four of them
(`arcwyrm`, `hollowling`, `icikle`, `voltmane`) had old skipped pictures and now carry the new drawings. Every new
sprite is 13 colours or more (Duskwisp and Hollowling read 17 and 18 in the rendered grid after their outline
nudge). Passes 1-3 cover 40 of the 105 code-art species; 65 remain.

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 85 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 393 versions newest 0.76.300); build 0;
`art:audit` 0; `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.853 Spriglet vs Fluffin walk f0, 0 ink
separated). `perf:budget` not run (not an art gate) and `package:win` not run (by request); the game was not
launched and no desktop input was sent.

### Entry 83 - 0.76.301: Redraw pass 4 - sixteen more code sprites replaced by pre-drawn art

Continues the BL-006 art follow-up after passes 1-3 (9e0db3f, d5355f3, b3d2194). Sixteen species were redrawn as full
new drawings (new pose or build where the old sprite was weak) from their field notes and designs, full-size art in
`refrence/incoming/` reduced with `scripts/art-intake.ts` into `src/game/art/generated/` and the generated index. The
first eight are the last 10-colour species: Cragjaw 10 -> 14, Cobbleknight 10 -> 14, Flintlance 10 -> 14, Marlbug
10 -> 15, Sandwrithe 10 -> 14, Iciknight 10 -> 14, Grimlet 10 -> 18, Hush 10 -> 14. The other eight are the next
lowest old colour counts, counted from the old code sprites: the 11-colour group, tie broken by roster order:
Frondrake 11 -> 14, Stalkthorn 11 -> 14, Skatide 11 -> 14, Skyswoop 11 -> 14, Tempestrel 11 -> 14, Songstorm 11 -> 14,
Galecrest 11 -> 14, Driftwing 11 -> 13. Eleven more 11-colour code-art species remain (Slagmaw, Scoria, Pebblit,
Titanslate, Obsidrake, Batticlaw, Permafrost, Shadeling, Veilpup, Monolith, Wildsign), then the 12-18 colour group
(Timberlord, Brinemaw, Marshwake, Warblewing, Magmafang, Bedrockon, Marlcarapace, Hollowmaw, Sunder, and the Verdant
line Briarwold 16, Oakenby 16, Thistlevine 17, Mossheart 18 and others; Acorny was already pre-drawn).

`Grimlet`, `Marlbug` and `Hush` leave `SKIP_GENERATED`; all sixteen keys join `art.redraw.json`. `art:paths` now reads
106 pre-drawn, 49 plan, 100 hidden plans. Art only; no stat, move, encounter, save or layout change. The old-vs-new
sheet is `C:/work/review/redraw/old-vs-new-redraw4.png` (copy in `shots/art/`).

The intake ran on the sixteen new drawings only and their rows were merged into the committed table (131 keys).
`grimlet.png` and `marlbug.png` had old skipped pictures and now carry the new drawings. Every new sprite is 13
colours or more. Passes 1-4 cover 56 of the 105 code-art species; 49 remain.

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 100 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 394 versions newest 0.76.301); build 0;
`art:audit` 0 (silhouette median 0.333, worst Frostjaw vs Hollowling 0.207); `art:pose` 0; `art:sheet` 0; `art:motion`
0 (worst 0.853 Spriglet vs Fluffin walk f0, 0 ink separated). `perf:budget` not run (not an art gate) and
`package:win` not run (by request); the game was not launched and no desktop input was sent.

### Entry 84 - 0.76.302: Redraw pass 5 - sixteen more code sprites replaced by pre-drawn art, including Wildsign

Continues the BL-006 art follow-up after passes 1-4 (9e0db3f, d5355f3, b3d2194, 9448922). Sixteen species were redrawn
as full new drawings from their field notes and designs, full-size art in `refrence/incoming/` reduced with
`scripts/art-intake.ts` into `src/game/art/generated/` and the generated index. The first eleven are the last
11-colour species: Slagmaw 11 -> 18, Scoria 11 -> 13, Pebblit 11 -> 17, Titanslate 11 -> 14, Obsidrake 11 -> 18,
Batticlaw 11 -> 14, Permafrost 11 -> 18, Shadeling 11 -> 18, Veilpup 11 -> 17, Monolith 11 -> 18, Wildsign 11 -> 14.
The next five are the lowest old counts after those, all 12 colours, tie broken by roster order: Timberlord 12 -> 14
(id 12), Thistlewick 12 -> 18 (24), Brinemaw 12 -> 13 (30), Marshwake 12 -> 14 (43), Warblewing 12 -> 18 (51).
Wildsign got a hero drawing: a towering sandstone-and-cloak guardian with a bone mask, antler crown, pale cyan wind
wings, glowing seal disc and eight sigil beads over a pedestal. All 64x64 sprites sit at 13 colours or more; Shadeling
was redrawn a third time to remove a second creature from the frame.

`Scoria`, `Pebblit`, `Obsidrake`, `Permafrost`, `Shadeling`, `Veilpup`, `Monolith` and `Thistlewick` leave
`SKIP_GENERATED`; all sixteen keys join `art.redraw.json`. `art:paths` now reads 122 pre-drawn, 33 plan, 115 hidden
plans. Art only; no stat, move, encounter, save or layout change. The old-vs-new sheet is
`C:/work/review/redraw/old-vs-new-redraw5.png` (copy in `shots/art/`).

The intake ran on the sixteen new drawings only and their rows were merged into the committed table (139 keys). Eight
of them had old skipped pictures and now carry the new drawings. Permafrost and Monolith read 18 colours on the
rendered grid after their outline nudge. Passes 1-5 cover 72 of the 105 code-art species; 33 remain: 14 skipped
low-count species (6-10 colours), Magmafang, Bedrockon, Marlcarapace, Hollowmaw, Sunder (12), Rootgrave, Creepcap,
Boughbeast, Swoopclaw, Hearthbug, Coilfang (13), Elderfrond, Petalash (14), Loamling, Mawtide (15), Briarwold, Oakenby,
Thistlevine, Mossheart (16-18).

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 115 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 395 versions newest 0.76.302); build 0;
`art:audit` 0 (silhouette median 0.326, worst Cobbleknight 0.178); `art:pose` 0; `art:sheet` 0; `art:motion` 0
(worst 0.853 Spriglet vs Fluffin walk f0, 0 ink separated). `perf:budget` not run (not an art gate) and `package:win`
not run (by request); the game was not launched and no desktop input was sent.

### Entry 85 - 0.76.303: Redraw pass 6 - the skipped low-count code sprites replaced by pre-drawn art

Continues the BL-006 art follow-up after passes 1-5 (9e0db3f, d5355f3, b3d2194, 9448922, bc76392). Sixteen species
were redrawn as full new drawings from their field notes and designs, full-size art in `refrence/incoming/` reduced
with `scripts/art-intake.ts` into `src/game/art/generated/` and the generated index. The first fourteen are the
skipped low-count species (6-10 colours): Snowlet 6 -> 18, Snowveil 7 -> 15, Gritling 8 -> 18, Pylonlet 8 -> 15,
Nocturne 8 -> 18, Nightwarden 8 -> 18, Cindertail 9 -> 18, Flintlet 9 -> 18, Capacitoad 9 -> 16, Dynamo 9 -> 18,
Dimmoth 9 -> 18, Sablet 9 -> 14, Umbrawraith 9 -> 18, Basaltine 10 -> 18. The next two are the lowest old counts
after those, both 12 colours, in roster order: Magmafang 12 -> 18 (id 73) and Bedrockon 12 -> 14 (id 93). Every
sprite reads 14 colours or more on the rendered grid. Magmafang shares Slagmaw's slag palette and plating as its
stage-three form; Bedrockon shares Gritling's warm shale, ember seams and oversized fists.

The skipped low-count species all leave `SKIP_GENERATED`; it now holds only `Creepcap`, `Boughbeast` and `Hearthbug`,
whose code plans still draw them until their own pass. All sixteen keys join `art.redraw.json`. `art:paths` now reads
138 pre-drawn, 17 plan, 131 hidden plans. Art only; no stat, move, encounter, save or layout change. The old-vs-new
sheet is `C:/work/review/redraw/old-vs-new-redraw6.png` (copy in `shots/art/`).

The intake ran on the sixteen new drawings only and their rows were merged into the committed table (141 keys).
Fourteen of them had old skipped pictures and now carry the new drawings. Cindertail, Flintlet, Dynamo and Dimmoth
read 18 colours on the rendered grid after their outline nudge, Pylonlet 15. Passes 1-6 cover 88 of the 105
code-art species; 17 remain: Marlcarapace, Hollowmaw, Sunder (12), Rootgrave, Creepcap, Boughbeast, Swoopclaw,
Hearthbug, Coilfang (13), Elderfrond, Petalash (14), Loamling, Mawtide (15), Briarwold, Oakenby (16), Thistlevine (17),
Mossheart (18).

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 131 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 396 versions newest 0.76.303); build 0;
`art:audit` 0 (silhouette median 0.316, worst Pyrelord 0.172; sprite colours min 12, median 17, max 18); `art:pose` 0;
`art:sheet` 0; `art:motion` 0 (worst 0.884 Coalit vs Sablet attack f0 from Sablet's wide coat, 0 ink separated).
`perf:budget` not run (not an art gate) and `package:win` not run (by request); the game was not launched and no
desktop input was sent.
### Entry 86 - 0.76.304: Redraw pass 7 - the last seventeen code sprites, all 105 redraws done, full roster sheet

The last seventeen old code-art species get new pre-drawn drawings from `refrence/incoming/` via `art-intake`:
Marlcarapace 12 -> 14, Hollowmaw 12 -> 14, Sunder 12 -> 14 (the hero drawing of the anchor-beast, with a
gone-to-rust hoist ring, anchor-fluke tail, moss and verdigris), Rootgrave 13 -> 14, Creepcap 13 -> 14,
Boughbeast 13 -> 13, Swoopclaw 13 -> 14, Hearthbug 13 -> 18, Coilfang 13 -> 14, Elderfrond 14 -> 14,
Petalash 14 -> 14, Loamling 15 -> 13, Mawtide 15 -> 14, Briarwold 16 -> 14, Oakenby 16 -> 14,
Thistlevine 17 -> 14, Mossheart 18 -> 14. All seventeen keys join `art.redraw.json`; Creepcap, Boughbeast and
Hearthbug leave `SKIP_GENERATED`, which is now empty. Art only; no stat, move, encounter, save or layout change.
The old-vs-new sheet is `C:/work/review/redraw/old-vs-new-redraw7.png` (copy in `shots/art/`).

The intake ran on the seventeen new drawings only and their rows were merged into the committed table (155 keys).
Loamling, Thistlevine and Mossheart first came in at 10 colours and were redrawn; Creepcap and Rootgrave at 11, and
Rootgrave and Creepcap were redrawn too, so every one of the seventeen reads 13 to 18 colours on the rendered grid.
`art:paths` now reads 155 pre-drawn, 0 plan, 146 hidden plans: every species draws its pre-drawn picture and no
species draws a code plan any more. Passes 1-7 cover 10 + 14 + 16 + 16 + 16 + 16 + 17 = 105 of the 105 old
code-art species; the redraw is done.

A new full roster sheet was made for the next job: `C:/work/review/redraw/all-151-final.png` (copy in
`shots/art/`). It shows all 151 guide species in guide order, one box per evolution line (83 lines) with stages
left to right, every in-game 64 px sprite drawn at 2x (128 px), with the name, guide number and rendered colour
count under each. Colour counts across the 151: min 12, median 17, max 18. The next job is the all-151 consistency
review: bring every species to the same quality level and art direction, starting from this sheet.

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 146 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 397 versions newest 0.76.304); build 0
(6.70s); `art:audit` 0 (silhouette median 0.297, worst Mossheart 0.161; sprite colours min 12, median 17, max 18;
people 137 of 137, props 27 of 27, 0 off-palette); `art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.884 Coalit
vs Sablet attack f0, 0 ink separated). `perf:budget` not run (not an art gate) and `package:win` not run (by
request); the game was not launched and no desktop input was sent.
### Entry 87 - 0.76.305: consistency review of all 151 sprites, eight redrawn

One careful pass over every guide species' in-game sprite, the 105 redraws and the earlier generated ones judged
by the same standard. Review sheets: all 151 at game size on grey, light and dark backgrounds; all 151 at 3x in
83 evolution-line boxes; a shortlist sheet at 64 px on three backgrounds, 96 px box and 3x; plus per-sprite
metrics (colours, ink share, saturation, value). 143 of 151 were judged to hold up and left untouched.

Eight failed and were redrawn from their notes through `refrence/incoming/` and `art-intake`: Eelip (flat beige
eel, 3% ink, no electric cue), Breezlet (plain white wisp, 3% ink), Pipwing (pale cream chick, 12% saturation,
no pebble), Frostcub (7% saturation, fox-like not bear-like), Chirpet (washed lavender bird, 12 colours, off
note), Fernick (near-black muddy cat, 40% value), Cobblet (pale low-contrast stack) and Creepcap (pale white
stalk, the known item). Rendered colours old -> new: Eelip 18 -> 18, Breezlet 18 -> 18, Pipwing 18 -> 18,
Frostcub 18 -> 18, Chirpet 12 -> 14, Fernick 18 -> 18, Cobblet 18 -> 16, Creepcap 14 -> 14.

The fixes found five leftover code-surgery blocks in `nudgeOutline` written for the old drawings: Pipwing's
cleared the grid and drew a code chick over the generated picture, and Chirpet, Fernick, Cobblet and Breezlet
cut away parts of the new drawings and added old-coloured shapes. All five were removed. `Pipwing` was added to
`art.redraw.json` because its intake first kept the old colour mapping. The light pass was left unchanged.

Sheets: `C:/work/review/redraw/all-151-reviewed.png` (copy in `shots/art/`) and
`C:/work/review/redraw/consistency-fixes.png` (copy in `shots/art/`). The written review is
`docs/consistency-review-0.76.305.md`. The 105 redraws and the consistency review are done; the next job can be
a fresh desktop build for the user.

**Tests:** tsc 0; `npm test` 0 (smoke 976; content 155 species / 84 families with 146 hidden plans; act 1691/1691;
collision 10123 steps / 39 zones / 217 objects; gate parity 10; changelog 398 versions newest 0.76.305); build 0
(7.05s); `art:audit` 0 (silhouette median 0.292, worst Mossheart 0.161; sprite colours min 12, median 16, max 18;
people 137 of 137, props 27 of 27, 0 off-palette); `art:paths` 155 pre-drawn, 0 plan, 146 hidden plans;
`art:pose` 0; `art:sheet` 0; `art:motion` 0 (worst 0.884 Coalit vs Sablet attack f0, 0 ink separated).
`perf:budget` not run (not an art gate) and `package:win` not run (by request); the game was not launched and no
desktop input was sent.
