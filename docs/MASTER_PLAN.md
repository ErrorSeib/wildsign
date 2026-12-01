# Master plan — Wildsign

Status: approved 2026-11-29. This is the design authority; `ROADMAP.md` sequences
it and `docs/BACKLOG.md` itemises it.

---

## 1. What this game is

A creature-collecting RPG in the region of Vespera. The player crosses eight
sigil holds, collects creatures, and follows a five-chapter story about a
region whose wild creatures have started choosing sides. Combat is turn-based
with an eight-type reaction table. The tone is warm, funny and occasionally
sincere — Undertale-hearted rather than Pokémon-shaped in its writing.

The systems are shipped. The *texture* is not.

## 2. Where it actually stands

Verified from source and gates at v0.76.7:

- 151 creatures + 4 legendaries, 8 types, 36 trainers, 8 sigil holds, 36 zones,
  190 objects, 13 authored interiors.
- 19 music themes, 10 sound cues, 13 room beds; still no per-species cry.
- Five journal chapters; objectives are automatic, not quested.
- Zones still gated by story flags; routes and holds are authored around them.
- Save: 1 autosave + 3 manual slots, JSON `.wsave` export, keys v2.
- One renderer bundle at 669.49 kB (214.80 kB gzip), CSS 56.69 kB.
- 803 smoke checks, act 1,342/1,342, 7,639 collision steps, 3,992 battle
  checks, two full playthroughs and a Chromium text audit.

Scorecard: **6/10** as a shipped game, **7.5/10** as a foundation. It is
complete, stable and finishable. It is more textured than v0.68.0 — every
species has its own note, ACT does something, all thirteen facades are rooms,
three optional areas exist — but it is not yet memorable, and the difference is
still authored detail plus a mobile layout that can actually be read.

## 3. Three structural causes

**C1 — A 151-species quota produced filler.** When the roster target is a
number, species get made to hit it. Seven species literally share another
species' flavour text; two have none. The fix is not more species. It is giving
every species one authored thing that only it does.

**C2 — Procedural art is doing character work.** Generated sprites guarantee
distinct silhouettes and keep 151 creatures shippable, but they cannot carry
personality: no expression, no motion language, no silhouette you would doodle.
Procedural generation is scaffolding. It must not be the finished surface.

**C3 — Eight sigils became eight gyms.** The gate chain is `requires: {flag}`, so
progression is a corridor. Every hold tests the same thing in a different
colour. Exploration has no reward loop because there is nothing to find off the
path.

## 4. The pillars

Everything below serves these, in priority order.

1. **A world worth walking through.** Nonlinear routes, optional areas, things
   that respond to you.
2. **Creatures with identity.** One authored behaviour, one authored line, one
   authored cry each — before any new species is considered.
3. **Battles with decisions.** Every species has an ACT that changes the fight;
   Mercy is a real alternative to damage.
4. **Story that earns its turns.** Named antagonists with motives, choices that
   are remembered, humour that is modern without being dated.
5. **Replayability.** Route divergence, rematch depth, collection goals that
   survive a second run.

Explicitly **not** pillars: more tiles, more particles, more geometry tweaks.
Those are polish on a shape that still needs designing.

## 5. Art direction (decided)

**Handcrafted 16-bit-plus pixel art**, one cohesive palette, authored frame by
frame. Procedural generation remains as scaffolding and fallback.

- Resolution: authored at 2–4× the current sprite grid so animation detail is
  possible, downsampled with a fixed palette ramp.
- Palette: one master ramp per biome family; species palettes lock to it.
- Silhouette rule: each species must be identifiable as a 24×24 black shape.
- Motion: minimum idle (2–4 frames), attack (3–5), hurt (1–2), faint (2–3).
- Every authored species ships with a cry built from the existing synth
  primitives, so audio stays dependency-free.

Migration is species-by-species, driven by the backlog, never a big-bang
rewrite.

## 6. Combat direction

Current: 2 ACT verbs per archetype, 8 reaction strings, 2 banter lines per type.
That is enough to *play* and not enough to *choose*.

Target model:

- **C1 Species ACT.** Each species gets one ACT with a mechanical effect
  (lower guard, reveal a weakness, steal a turn, calm a rage counter).
- **C2 Mercy conditions.** Named trainers and bosses expose a condition; meeting
  it ends the fight without a KO and changes what happens next.
- **C3 Reaction depth.** Reactions should change state, not just multiply
  damage.
- **C4 Encounter design.** Wild encounters get authored packs with a reason to
  exist (a nest, a patrol, a scavenger), not uniform random draws.
- **C5 Boss identity.** Each of the 8 holds needs a Warden whose fight is a
  *scene* with phases and dialogue, not a stat block.
- **C6 Difficulty honesty.** `TARGET_PEAK` per area is the contract; keep the
  curve visible to the player.
- **C7 Rematch value.** Post-sigil rematches at a higher tier with new lines.
- **C8 Status readability.** Every status must be legible without a tooltip.
- **C9 Battle length budget.** 3–6 turns for wild, 8–14 for a Warden.

## 7. Narrative direction

- **N1** Every named trainer gets a want, a fear and one line that reveals it.
- **N2** The rival's level-10 encounter is a character beat, not a checkpoint.
- **N3** Choices are recorded in the journal and referenced later.
- **N4** Humour is situational and modern; no pop-culture timestamping.
- **N5** Chapter endings land on a decision, not a reveal.
- **N6** The legendaries are characters with a position in the argument.

## 8. World direction

- **W1** At least three optional areas reachable before the third sigil.
- **W2** Side quests with authored outcomes, tracked in the journal.
- **W3** Interactive environment objects that persist their state.
- **W4** Non-linear routing inside each hold (two approaches minimum).
- **W5** Fast travel earned, not granted.
- **W6** Every zone has one thing you cannot see from the main path.

## 9. Audio direction

- **A1** A cry per species, derived from the existing synth primitives.
- **A2** Battle music that reacts to state (low HP, Mercy path).
- **A3** Distinct hold themes with a shared motif.
- **A4** UI sounds for every confirmation.
- **A5** Ambient layer per biome.
- **A6** Volume/mix options that persist in prefs.
- **A7** No new audio dependency.

## 10. Engineering decision

**Retain React + TypeScript + Vite + Electron.** The bottleneck is content and
design, not the stack. The renderer already produces a 546 kB single-chunk app
with deterministic turn logic that is testable in Node, which is exactly what a
content-heavy RPG wants. Migration trigger conditions (revisit only if one is
met): sustained frame budget misses on target hardware, a need for real-time
physics, or renderer code exceeding ~40% of total source. None are close.
See `ARCHITECTURE.md`.

## 11. Milestones

| # | Name | Outcome |
| --- | --- | --- |
| M1 | Foundation | One authoritative branch, saved plan, automated verified prereleases |
| M2 | Content honesty | No empty or duplicated flavour text; every species has one authored line |
| M3 | Combat decisions | Per-species ACT, Mercy on named trainers |
| M4 | World density | 3 optional areas, 6 side quests, interactive objects |
| M5 | Art pass 1 | 20 flagship species hand-authored end to end |
| M6 | Boss scenes | 8 Warden fights rebuilt as scenes |
| M7 | Story pass | Named wants/fears for all 36 trainers, choice memory |
| M8 | Audio pass | Cries for 151, 8 hold themes, reactive battle music |
| M9 | Replay | Route divergence, rematch tiers, post-game goals |
| M10 | Mobile | Responsive stage, touch-native play, Android packaging |
| M11 | Release candidate | Human playtest, stable promotion |

M1–M2 are done, M3 is nearly done, and M4–M9 have their first passes in. **M10
(mobile) is the current milestone**: the fixed 1280×720 stage is the one thing
that stops the game being playable on a phone, and the product direction now
includes one. M5 (art identity) and M6 (boss scenes) remain the changes that
raise the game from competent to memorable.

## 12. Success metrics

- A first-time player names three creatures unprompted after one session.
- Median wild battle: 3–6 turns; no battle is won by mashing one move.
- At least two optional areas found by an average player before sigil 3.
- Every trainer line is unique (measurable: no duplicate flavour strings).
- Save data survives every prerelease (measurable: fixture load test).
- Bundle stays under 600 kB; boot under 1.5 s on a 2019 laptop.

## 13. What to stop doing

- Adding geometry, tiles and particles to existing rooms.
- Counting creatures as progress.
- Shipping versions without tags (this produced 26 unreleased versions).
- Long append-only documents that disagree with each other. The 0.76.4–0.76.6
  releases skipped their handoff edits and this file still described v0.68.0;
  v0.76.7 reconciled all of it.
- New systems before existing systems have content.
- Declaring a rename finished without checking the screens the player actually
  looks at (the title logo survived three releases, v0.76.7).
- Quoting a technical check as a player-facing one: a green sweep proves the map
  is walkable, not that the game feels right.

## 14. Risks

| Risk | Mitigation |
| --- | --- |
| Scope creep across 151 species | Species-by-species backlog with flagship-first ordering |
| Save breakage during redesigns | Additive migrations only; fixture tests in the gate |
| Trademark exposure from the working title | Renamed to Wildsign in v0.76.4; no formal search yet (KI-010) |
| Unsigned binaries trigger SmartScreen | Documented; code signing is an owner/cost decision |
| No human playtesting in cloud sessions | Prerelease only; stable promotion gated on a human pass |
