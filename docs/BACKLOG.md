# Backlog

Stable IDs. Never renumber; close and add. Priority: P0 blocks a release, P1 is
the current milestone, P2 next, P3 later.

## M2 — content honesty (P1)

- **BL-001** `Kitewing`/`Stormcrow` ship with empty flavour text. Write both.
- **BL-002** Seven species reuse another species' flavour verbatim (Monolith,
  Voltmane, Arcwyrm, Glacierine, Rimecolossus, Umbrawraith, Nightwarden).
  Rewrite each.
- **BL-003** Add a test that fails on any duplicate or empty flavour string.
- **BL-004** Give every species exactly one behaviour line used in the wild.
- **BL-005** Renumber `KNOWN_ISSUES.md` to `KI-###` and cross-reference here.

## M3 — combat decisions (P1)

- **BL-010** Data model: one ACT per species with an effect id.
- **BL-011** Implement effect vocabulary (guard down, reveal, delay, calm).
- **BL-012** Battle UI: show the ACT and its effect before confirming.
- **BL-013** Mercy conditions on named trainers.
- **BL-014** Log line for every ACT so the player can learn the system.
- **BL-015** Balance pass: wild battles 3–6 turns.

## M4 — world density (P2)

- **BL-020** Three optional areas with a reason to visit.
- **BL-021** Journal-backed side quest system (6 quests).
- **BL-022** Interactive objects with persisted state.
- **BL-023** Two approaches into each of the first three holds.
- **BL-024** Earned fast travel between discovered holds.

## M5 — art pass 1 (P2)

- **BL-030** Lock the master palette and document it.
- **BL-031** Author 20 flagship species end to end (sprite, motion, cry, lines).
- **BL-032** Silhouette test for all 155 species.
- **BL-033** Authoring guide update in `creature-art.md`.

## M6 — boss scenes (P2)

- **BL-040** Phase framework for Warden fights.
- **BL-041** Rewrite 8 Warden encounters as scenes with dialogue beats.
- **BL-042** Unique arena framing per hold.

## M7 — story pass (P3)

- **BL-050** Want/fear sheet for all 36 trainers.
- **BL-051** Rival encounters as character beats.
- **BL-052** Record choices; reference them two chapters later.
- **BL-053** Legendaries as characters with a position.

## M8 — audio (P3)

- **BL-060** Cry generator over existing synth primitives.
- **BL-061** Per-species cry table for 155.
- **BL-062** Reactive battle music (low HP, Mercy path).
- **BL-063** Ambient bed per biome.
- **BL-064** Mix options persisted in prefs.

## M9 — replay (P3)

- **BL-070** Route divergence at the midpoint.
- **BL-071** Rematch tiers with new lines.
- **BL-072** Post-game collection goals.

## Engineering (mixed)

- **BL-080** Keep the release pipeline green; fix red within one session.
- **BL-081** Save fixture test across releases.
- **BL-082** Measure the frame budget on real hardware.
- **BL-083** Investigate code signing (owner/cost decision).
- **BL-084** Docs: keep the map in `docs/README.md` accurate.
