# Poketales: Undermon — Project Goal (source of truth)

This is the authoritative statement of what the game is meant to be. If context is lost, read this
first, then `PROGRESS.md`, then `TODO.md`. `CHANGELOG.md` records how it got here.

## Vision

A creature-capture RPG about a valley where the Wardens cut **eight sigils** out of something that
was whole, and the road north has been shut by the people who hold the foundry. You are Rook's
apprentice. You pick one of three creatures, beat your rival, and then go and find out what the
sigils were for.

In-world the creatures are called **Undermon**, and the product is **Poketales: Undermon**
(previously worked as *WILDSIGN*; the Wildsign itself remains the legendary fusion, not the title).
Internal identifiers, storage keys and file names keep the old spelling on purpose.

It must read as an authentic Game Boy Advance-era pixel game: 16px tiles drawn at 4x, 16x32
walkers, 64x64 creatures, a 20 x 11.25 tile widescreen view, stepped camera movement, chunky UI.
Not a tech demo — a game with authored routes, towns with opinions, and a proper ending.

## Hard requirements carried through the whole project

### Content

- **151 creatures** in the field guide (`DEX_COUNT` = 151), all original names and designs.
- **4 legendaries** outside the guide: the three Keepers — **Sunder, Hush, Wander** — and the fused
  **Wildsign**.
- Evolution structure: **83 lines** = 15 three-stage (45 species, 29.8%), 38 two-stage (76 species,
  50.3%), 30 single-stage (30 species, 19.9%).
- **8 types**: Verdant, Tide, Ember, Volt, Stone, Gale, Gloom, Frost — with an effectiveness chart,
  status effects, and type-tuned capture devices.
- **8 device types** (one neutral + one per type), **3 healing tiers**, status cures, revives.
- **36 authored trainers**, with at least four new faces on each of the five routes, level bands that
  follow the route, and short intro/defeat/win/after lines. Every beaten trainer has a repeatable
  **five-tier rematch ladder** (+3 levels and +35% purse per tier, capped at tier 5).
- **17 areas**: 8 towns, 5 routes, 4 interiors, with 8 sigils and a two-chapter ending.

### Mechanics

- Turn-based battles: moves with PP, type effectiveness, STAB, stages, statuses, switching, running,
  catching, trainer teams, XP share, level-up move learning, evolution.
- **Wild Mercy is a real alternative to fighting**: Soothe a wild Undermon for three turns, then
  Spare it. A wary foe still gets its turn; a calm one lowers its guard. The first peaceful
  observation of a species pays a survey note, so the pacifist path is not a dead end.
- **Battle pacing is adjustable** (Normal 620 ms a line, Fast 310, Instant 155) and remembered per
  machine: a thousand-battle post-game must not be gated behind reading speed.
- **The long road is reachable**: after the credits, wild encounters follow the party's median
  level up to level 100, with early routes easing down a few levels and the last route keeping the
  cap. One high-level partner does not pin the road while a newly caught creature is trained, and
  the cap and field guide can still be finished without a second region or a separate
  battle-facility map. Story bands stay authored until the credits.
- **Weather is mechanical**: rain favours Tide/Frost, ashfall favours Ember/Stone, and motes favour
  Verdant/Gloom, at **1.5x to both sides**. It is shown in the battle HUD, in the opening line, over
  the arena, on boosted moves, and in the damage log.
- **The field guide is a plan, not a trophy case**: all 151 entries are always listed, unseen ones as
  numbered slots, and a caught entry names its habitat and its evolution.
- **The box is manageable**: sort by Dex / Level / A–Z (preference remembered), release a spare with
  an inline confirmation, and keepers and the Wildsign locked against release.
- **Controls fit the player and the machine**: movement (all four directions), confirm, cancel, menu
  and run are remappable in Settings. A key owned by another action is refused rather than silently
  reassigned, Reset defaults restores every original alias, and bindings are stored per machine.
- **Move changes are never silent**: a new move fills a free slot or opens a real forget/replace
  dialog with an explicit keep-unlearned option. The four-move set is stored on the creature, evolves
  with it, and survives a save/reload while a choice is pending.
- **One-way ledges**: a ledge is hopped over, never stood on, so it is genuinely one-way.
- **UI regressions are automated**: `npm run test:browser` drives the real title → new trainer →
  starter → first battle → journal path in Chromium, so the first-session flow does not depend on a
  manual checklist.
- **Seamless outdoor world**: outdoor zones share one tile grid; walking across a boundary is an
  ordinary step, the camera pans, both zones are drawn. Interiors are entered through doors and fade.
- **Journal aims as data**: goals declare a flag or a counter; new chapters are data edits.
- Save/load to `localStorage` with an autosave and three manual slots, a title-screen slot picker,
  plus a plain-JSON `.wsave` export/import. Old single-key saves migrate automatically.
- **The ending lands**: the Provost's defeat shows a one-time credits screen with the run's own
  trainer name, playtime, sigils, guide count, lead creature and Wildsign state.

### World

- **Eight towns**, each with a shop, a mender, people to talk to and a reason to exist:
  Alder Hollow (home), Slagmoor (quarry), Bellwether (market and bell), Saltmarch (tide flats),
  Coppervale (smelter), Highfen (fresh water), Thornhollow (orchard) and Vesper Keep (the Ashguild
  seat, where the Provost holds the eighth sigil).
- Routes and shrines between them: Millrace Path, Slagmoor Road, Cairn Hollow, The Ashgate, the
  Foundry Yard, plus interiors.
- **One sigil per town**, eight in total. Each town's Warden must be beaten before its north gate
  opens; the eighth is held by the final boss.
- Wild zones with authored encounter tables, visible roamers, trainers, NPCs, signs, items.
- The **Cairn** is the only place the three Keepers can be put back together; the fusion is wired to
  `canFuseNow()` and produces the Wildsign.
- Story gates: the moor is closed until the Hollow sigil; the Ashgate needs the Wildsign; the north
  road needs chapter one ended.

### Presentation

- Every tile and creature is generated pixel art (`pixel.ts`), no external art assets.
- Creatures carry species markings and stage-one silhouette features; townsfolk get deterministic
  skin, hair, hat and outfit variation; houses get timber frames, stone footings, framed windows,
  flower boxes, glazed doors, roof detail and chimneys; towns get non-blocking street props.
- Animated tiles (grass, water, flowers) pre-baked into 3-frame strips, played by CSS.
- WebAudio synthesised music and sound effects; no audio files, no external licences.
- Battle and zone transitions are wipes, not cuts; weather, vignette, camera pan and battle juice.
- A title screen with New game / Continue / Settings, and a credits screen at the end.
- **Standing priority:** gameplay and feel, then art/presentation, then sound. Presentation work must
  not delay a playable, tested loop.

## Acceptance criteria

A build is "release quality" when all of these are true:

1. A new player can start, choose a starter, win the first rival fight, earn the Hollow sigil, cross
   into the moor, reach Slagmoor, find the Cairn and fight a Keeper without a dead end or a missing
   interaction.
2. The main story completes: eight sigils, the north road, all five Warden towns, Vesper Keep and the
   Provost, ending on the credits screen with the run's real statistics.
3. Every warp and world seam is walkable in both directions and no object, item or NPC is
   unreachable (checked by reachability passes and the playthrough bot, not by eye).
4. No runtime console errors during a scripted playthrough.
5. Battle, catch, level-up, evolution, healing, shopping, saving, loading and export/import all work
   from the UI, not just the store.
6. The journal shows the current chapter and completes aims as they are achieved.
7. `npm run build` (tsc + vite) is clean.
8. The game holds 60fps while walking with two zones rendered; the camera pan does not allocate a new
   tile layer per frame.
9. Documentation (this file, PROGRESS, CHANGELOG, TODO, KNOWN_ISSUES, TESTING, DECISIONS) is current
   and honest.
10. The guide lists all 151 species at every stage of a run, shows habitat and evolution for caught
    species, and its data is derived from the encounter tables rather than hand-written.
11. Battle pacing can be changed to Fast or Instant from Settings and survives a reload.
12. All eight sigils exist, each with its Warden and its town; the last is held by the boss.
13. Money has a repeatable source, so the orb economy cannot dead-end (wild wins pay, survey bounties
    pay, guide milestones pay).
14. A run can be exported to a file and loaded again, so one browser profile is not a single point of
    failure.
15. Every route between towns has at least four authored trainers, all reachable and beatable; rematches
    are available after the fusion and climb five tiers.
16. Catching pays: a first entry earns a survey bounty and every 25 entries earns a milestone, so
    completing the guide funds the orbs it consumes.
17. Weather visibly changes the fight and applies 1.5x to both sides; no story fight depends on a
    hidden multiplier.
18. The box can be sorted three ways, releases a duplicate after confirmation, and refuses to release
    the keepers or the Wildsign.
19. A full four-move set never drops a move silently: every new move is either learned into a free
    slot or offered as a forget/keep choice, and the result is stored on the creature.
20. The title screen and credits contain no stale chapter-one-only copy.
21. Movement, confirm, cancel, menu and run can each be remapped from Settings; a conflicting key is
    rejected, Reset defaults restores all original aliases, and bindings survive a reload.
22. Wild battles have a working Mercy path: Soothe builds calm, a wary foe still acts, Spare at full
    calm ends the encounter without a capture or faint, and the first peaceful observation of a
    species pays once.
23. A fifth move arriving prompts a real forget/replace choice, the result is stored on the creature
    rather than derived only from species and level, and an unresolved choice survives a reload.
24. Help shows the full eight-type effectiveness matrix and the escape/run formula; it is not only a
    prose summary.
25. Trainer-class battles (Warden, Ace, Pilgrim) open with distinct authored framing rather than one
    generic intro.
26. Battle status is conveyed by shape/icon as well as colour, and touch layouts expose the 1–4 move
    shortcuts.
27. The journal has a deliberate post-game chapter after the eighth sigil, with visible chapter
    titles, a route ledger naming every trainer's class, zone, beaten state and rematch tier, and
    truthful counters for rematches, the trainer roster, Wardens and the 151-species guide;
    legendaries do not count as field-guide completion.
28. Mercy has a distinct audio identity: Soothe, Spare and a declined Spare each have a cue, and a
    calmed wild battle shifts to a slower, quieter theme without affecting trainer battles.
29. Every visible door either opens into a real interior with a return warp, or is visibly sealed;
    entering a building never strands the player on its exit tile.
30. Every release checkpoint has passing typecheck, smoke suite, production build and scripted
    campaign playthrough, current docs/changelog, and a pushed Git commit.
31. After the credits, wild encounters follow the party's median level up to Lv. 100, so one
    high-level partner does not pin a newly caught creature's encounters to the cap; post-credits
    wild wins increment the long-road journal aim, and a level-100 partner marks the cap aim; the
    normal story bands are untouched before the credits.

## Release quality bar

A build is not finished because every menu exists. It must be intentionally playable end to end:

- The opening ten minutes teach movement, catching, battle, Mercy and saving without a wiki.
- Every route has a reason to walk it; every town has a shop, mender, people and a landmark; every
  battle command has a readable result.
- No placeholder screens, dead interactions, silent move changes, unreachable content or stale copy.
- A new player can recover from a loss, a bad save or a mis-thrown device without losing the run.
- The game holds its frame budget, has no unhandled runtime errors, and saves on the transitions that
  matter.
- The final pass is judged by a human playing, not only by the bot completing the campaign.

Each development iteration records a short self-assessment (feature completeness, entertainment,
mechanical depth, visual quality, UX, performance, stability, content, polish and vision alignment)
with specific reasons for the weakest scores; the next iteration starts from the weakest area that
block release.

## Explicitly out of scope (discussed and deferred)

- Native Linux/Windows builds: shipped with Electron in v0.35.0. Android, macOS and code signing
  remain out of scope for this release.
- Public hosting/deployment — not authorised.
- Online trading, multiplayer, a battle facility and additional regions — not part of this release;
  the two-chapter arc is the finished story.
- A reskin/recompilation of an existing commercial game — rejected; this is an original game.

## Non-negotiables

- Never reduce scope to declare completion.
- Never claim untested behaviour as verified.
- Never publish, spend money, or make public anything without permission.
