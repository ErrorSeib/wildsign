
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

### Entry 73 - 0.76.290: packaged run to credits and the Long Road journal entry

Pass 54 played the packaged portable 0.76.289 exe from a fresh profile through title, new game, chapter one,
chapter two, all eight sigils and the credits in **3m32.9s** (46 fights, 8/8 sigils, guide 9/151), using only
real UI input and DOM reads. No release-only fault appeared: zero page errors, console errors, failed requests
or broken steps. Every zone held 56–57 FPS median (17.6–17.8 ms); worst frames were open/menu hitches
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
