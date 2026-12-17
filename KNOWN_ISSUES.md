# Known issues

Honest list of what is broken, thin, or unverified. Newest first. Every item has
a stable id; ids are never reused.

## Open

**KI-001 — The desktop builds are unsigned and only lightly launched.**
The Windows installer and portable exe have no code-signing certificate, so
SmartScreen warns. Electron could not be launched in the headless Linux build
container (no GUI libraries), so first launch, packaged save persistence and the
installer UI need a real Windows test. The packages were built and inspected,
not played from the packaged binary.

**KI-002 — The autosave is still one live run.**
Starting a new game replaces it after a confirmation; manual slots protect only
the checkpoints the player explicitly saves. There is no slot delete or rename,
and two tabs can still race on the autosave. Export is the off-machine backup.

**KI-003 — The move dialog has not been seen from every natural path.**
Stored sets, replacement, skip and reload are tested, and the logic paths are
asserted in smoke. Nobody has watched the prompt appear from a normal battle
level-up or immediately after an evolution, nor verified the final-battle
credits delay in a browser.

**KI-004 — Text size is audited geometrically, in Chromium only.**
v0.48.0 runs a 108-screen matrix at 1440×900 and 560×882, at 0.9×, 1× and 1.3×,
with zero findings; the checks prove nothing is clipped, off-frame or
overlapping — not that a screen looks its best. The stage is a fixed 1280×720
scaled by CSS, so the narrow window repeats the same layout at 0.375 scale
rather than relaying out, and windows narrower than 560, the 'whole'/'2×' scale
modes, and phone widths are outside the matrix. This is the same defect as
KI-013's mobile gap and BL-093 is the fix.

**KI-005 — The soundtrack has not been heard by a human.**
Every settlement has a motif and fights route by trainer class; the browser
confirmed routing, AudioContext state and the sliders. Nobody has listened to
the levels, loop seams or whether a motif suits its town: the build container has
no audio output. Ear-check on real hardware before a public build.

**KI-006 — Frame rate is measured on one cloud browser, not low-end hardware.**
v0.34.0 measured 60 FPS idle in battle and the world at 1440×900; v0.37.0
sampled 33–54 FPS at the dense Alder tree edge; v0.40.0 sampled 45 FPS with
`LITE` engaged; v0.39.0/0.45.0 sampled 29–60 FPS in the guide depending on
whether the page or the menu body was scrolled. A physical low-end device,
phone-width battle, disabled GPU acceleration and long thermal runs remain
unprofiled. Weather motion is static by design (D23).

**KI-007 — Alder/Millrace water seam.**
The millrace is east-west in Alder Hollow and the stream is north-south in
Millrace Path; the land seam is seamless, the water is not. A shared channel
would cut the Millrace's west route, so it is a map redesign rather than a
patch.

**KI-008 — The bot is a decent player, not a good one.**
It does not switch on type as well as a person and grinds rather than planning.
A clean bot run proves the game can be finished, not that it is tuned for a
speedrunner.

**KI-009 — One branch.**
`main` holds the full source and is the only branch; older tips are preserved as
`checkpoint/*` tags (see `NEEDS_USER.md`).

**KI-010 — Renamed to Wildsign; no formal trademark search.**
The build says Wildsign everywhere a player can see it, including the title
screen and credits since v0.76.7. No trademark search has been run, which is
still worth doing before anything commercial.

**KI-011 — The post-game journal has not been played through live.**
Its chapter, counts and long-road goals were checked against a valid injected
late-game save, and the bot reaches Lv. 100 and records post-credits wild wins,
but nobody has completed a genuine post-game rematch/guide run in a browser.

**KI-012 — Creature art is being reworked line by line.**
Ten families are hand-built end to end (Emberling's wolf, Finlet's fish,
Spriglet's deer, the boar, bird, beetle, drake, mantis and bee plans), and ~80
species carry authored silhouettes. 0.76.269 gave the last two species that
still reached the generic `DRAW[arch]` fallback in the current art mode their
own plans (Sunder, Wander), so no species draws from a shared body plan there;
the generic `bipedHooded`, `serpent` and `quad` forms remain only for `old`
mode. Phone-width battles, every idle frame of every species, and every
evolution in motion remain unreviewed.

**KI-013 — Mobile is groundwork, not a port.**
v0.76.7 made the pad a held control with multitouch, pointer capture,
`touch-action` and coarse-pointer sizes. But the game is still one fixed
1280×720 stage: a 390×844 phone fits it at 0.25× (320×180 px) with ~4 px text
and ~13 px pad buttons. There is no portrait camera, no responsive menu stack
and no Android package. BL-093/BL-094 are the work.

**KI-014 — Timing and ACT are desktop-checked only.**
The timing bar, fifth console button and ACT panel were reviewed at 1440×900 in
one real wild battle. Phone-width wrapping, touch timing, the reduced-motion
path, and the perfect/good bands by hand remain unverified.

**KI-015 — The low-poly overworld is a 2.5D stage set.**
It has cosmetic terraces, a fixed south-east camera, faceted cliffs, contact
shadows and row-sorted trees/buildings, but it is still a 64 px tile grid rather
than a rotating 3D scene. A seam treeline is one row of small pines, the far side
of a seam is brush only, and plateau edges are discrete terraces. Terrain height
is not collision. A real 3D renderer would be a separate engine change.

**KI-016 — The field guide is not windowed.**
All 151 cards mount at once, even though sprites and card layout are skipped
off-screen. The guide sampled 29 FPS with the creature clock stopped in the cloud
browser. Virtualising the shelves is the next meaningful performance step and is
BL-095.

**KI-017 — The post-credits long road still grinds at the cap.**
The v0.43.1 median anchor keeps a mixed party at its own band and eases early
routes, but Thornhollow still rolls Lv. 98–100, so the last guide slots are
slower than the authored route bands. A five-catch browser loop was quick; a full
151-species human run is unmeasured.

**KI-018 — The new story level curve is bot-tuned.**
The deterministic bot reaches the cap with only the required story fights, but a
human who swaps, heals and uses items differently may finish a few levels lower
or higher. There has not been a human full playthrough since v0.42.0.

**KI-019 — The map is a schematic, not a survey.**
It draws one card per outdoor stretch, the roads that join them and where the
player is standing; it does not draw terrain inside a stretch, unopened
interiors, or trainers still standing on a route. The Alder/Millrace water seam
does not appear on it at all.

**KI-020 — A few outdoor seam corners still show a strip of empty grid.**
The camera clamps against the union of the maps that touch the frame, and where two maps are offset (Cairn Hollow
against Slagmoor, the Slagmoor road corners, the gap between the Foundry Yard's bottom row and Ashgate) no camera
can fill the 21 x 16 tile frame: the frame shows a strip of the dark dotted background there (Foundry Yard (14,15)
shows a six-row band; the other zones have similar corners). Pass 82 fixed the camera sliding off the player on the
Foundry Yard west rows and left these corners as they were.

## Resolved (kept for reference)

- The post-credits journal did not plainly introduce the Long Road, Sable's rematch ladder, ordinary trainer
  rematches or where to go next; a live-count journal entry now does (v0.76.290).
- Continue loaded the zone-entry tile instead of the tile where the player stopped, and portable logs went to
  `%APPDATA%\Wildsign\diag` instead of `WildsignData\diag` (v0.76.289). The autosave now keeps zone, tile and
  facing with fallback to the zone start; Settings → Save file shows the active save folder.
- Hidden caches used to block their own tile, so thirty patches of empty grass
  refused a step and read as invisible objects (v0.76.6). A cache is under
  walkable ground now: the step that crosses it reveals the sparkle and the
  toast, and A picks it up from where you stand. Standing objects still block,
  and `content-audit` enforces both halves.
- The zone plate never left the screen, and the HUD and controls never dimmed
  (v0.76.6).
- The on-screen d-pad stepped one tile per click with no hold and no touch
  semantics (v0.76.7).
- The title screen and credits printed `POKETALES` three releases after the
  product was renamed (v0.76.7).
- One Lv. 100 partner pinned every post-credits wild to Lv. 99–100 → long-road
  scaling follows the party median with an early-route ramp (v0.43.1).
- The level cap was ahead of the story → story trainers and Wardens scale to
  Lv. 100, post-credits wilds rise with the party median (v0.42.0/v0.36.0).
- Fit cropped the right edge below 640 px → the scale floor is 0.25.
- Slagmoor's third house had a door with no interior → Tamsin's House.
- The Map tab drew at a fixed six pixels per tile and clipped → fitted schematic
  (v0.48.0).
- Battle panels covered the player's own HP card → every panel head carries the
  vitals (v0.48.0).
