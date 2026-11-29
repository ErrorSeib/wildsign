# Roadmap

Ordered work. Definitions and criteria live in `docs/MASTER_PLAN.md`; every item
has a stable ID in `docs/BACKLOG.md`. `TODO.md` and `PROGRESS.md` are pointers to
this file now.

Status key: **done**, **in progress**, **next**, **queued**, **later**.

---

## M1 \u2014 Foundation \u2014 done (2026-11-29)

- One authoritative branch (`development`) with recoverable checkpoints for both
  pre-consolidation tips.
- The approved master plan, architecture decision, quality bar, testing
  standards and stable-ID backlog committed to the repository.
- Permanent `AGENTS.md` with the standing authorization and the release
  contract.
- Release pipeline rewritten: full gates, automatic tagging from
  `package.json`, duplicate-release protection, source archive, `SHA256SUMS.txt`,
  and a verify step that re-downloads its own assets.
- First published build since v0.42.0.

## M2 \u2014 Content honesty \u2014 in progress

Make the roster stop looking quota-fitted. No new species.

- BL-001, BL-002 \u2014 **done** (v0.69.0): the 2 empty and 7 duplicated field notes
  are rewritten.
- BL-003 \u2014 **done** (v0.69.0): `npm test` runs a content audit that fails on
  an empty note or a cross-family duplicate.
- BL-004 — **done** (v0.76.0): every wild battle intro reads the species'
  authored field note through `wildFieldNote()`.
- BL-005 `KI-###` ids for known issues.
- BL-006 — **done** (v0.76.0): all 53 multi-stage families staged, 0 of 151
  guide species share a note, 155 distinct field notes.
- BL-007 reconcile `blockedAt()` with whatever actually blocks zone `objects`.

Exit: E9 and E10 hold, and the gate enforces E9 forever.

## M3 \u2014 Combat decisions \u2014 next

Make a turn a choice.

- BL-010 per-species ACT, BL-011 effect vocabulary, BL-012 battle UI,
  BL-013 Mercy on named trainers, BL-014 teach-by-log (done), BL-015 length
  budget.

Exit: E3 and E8 hold; wild battles median 3\u20136 turns.

## M4 \u2014 World density \u2014 queued

- BL-020 — **done** (v0.74.0–v0.76.0): the Hum Cellar, the Bell Vault and the
  Drowned Shift.
- BL-025 — **done** (v0.76.2): all thirteen remaining facade doors in Bellwether,
  Saltmarch, Coppervale, Highfen, Thornhollow and the Bell Vault open into the
  shared interior kit; every visible door in the game now warps into an
  enterable, exitable room, and the content audit enforces it.
- BL-021 six journal-backed side quests, BL-022 interactive objects, BL-023 two
  approaches into three holds, BL-024 earned fast travel.

Exit: E4 holds for a first-time player.

## M5 \u2014 Art pass 1 \u2014 queued

- BL-030 palette lock, BL-031 twenty flagship species authored end to end,
  BL-032 silhouette test over all 155, BL-033 authoring guide.

Exit: twenty species that a player can doodle from memory.

## M6 \u2014 Boss scenes \u2014 queued

- BL-040 phase framework, BL-041 eight Warden scenes, BL-042 arena framing.

Exit: E6 holds for every Warden.

## M7 \u2014 Story pass \u2014 later

- BL-050 trainer wants and fears, BL-051 rival beats, BL-052 remembered
  choices, BL-053 legendaries with a position.

Exit: E5 and E7 hold.

## M8 \u2014 Audio \u2014 later

- BL-060 to BL-064: cries, reactive battle music, ambience, mix options.

## M9 \u2014 Replay \u2014 later

- BL-070 to BL-072: route divergence, rematch tiers, post-game goals.

## Standing

- BL-080 keep the pipeline green. `browser-smoke.yml` is diagnosed in v0.69.0 and
  is expected to be green from here; treat a red run as a P0.
