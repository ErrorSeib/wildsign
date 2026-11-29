# Roadmap

Ordered work. Definitions and criteria live in `docs/MASTER_PLAN.md`; every item
has a stable ID in `docs/BACKLOG.md`. `TODO.md` and `PROGRESS.md` are pointers to
this file now.

Status key: **done**, **next**, **queued**, **later**.

---

## M1 — Foundation — done (2026-11-29)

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

Gate to close: the v0.68.0 release exists, its assets download and their
checksums verify.

## M2 — Content honesty — next

Make the roster stop looking quota-fitted. No new species.

- BL-001, BL-002 write the 2 empty and 7 duplicated flavour lines.
- BL-003 a test that fails on empty or duplicate flavour text.
- BL-004 one behaviour line per species, used in the wild.
- BL-005 `KI-###` ids for known issues.

Exit: E9 and E10 hold, and the gate enforces E9 forever.

## M3 — Combat decisions — next

Make a turn a choice.

- BL-010 per-species ACT, BL-011 effect vocabulary, BL-012 battle UI,
  BL-013 Mercy on named trainers, BL-014 teach-by-log, BL-015 length budget.

Exit: E3 and E8 hold; wild battles median 3–6 turns.

## M4 — World density — queued

- BL-020 three optional areas, BL-021 six journal-backed side quests,
  BL-022 interactive objects, BL-023 two approaches into three holds,
  BL-024 earned fast travel.

Exit: E4 holds for a first-time player.

## M5 — Art pass 1 — queued

- BL-030 palette lock, BL-031 twenty flagship species authored end to end,
  BL-032 silhouette test over all 155, BL-033 authoring guide.

Exit: twenty species that a player can doodle from memory.

## M6 — Boss scenes — queued

- BL-040 phase framework, BL-041 eight Warden scenes, BL-042 arena framing.

Exit: E6 holds for every Warden.

## M7 — Story pass — later

- BL-050 want/fear sheets, BL-051 rival beats, BL-052 choice memory,
  BL-053 legendaries with a position.

Exit: E5 and E7 hold.

## M8 — Audio — later

- BL-060 cry generator, BL-061 155 cries, BL-062 reactive battle music,
  BL-063 ambient beds, BL-064 persisted mix options.

## M9 — Replay — later

- BL-070 route divergence, BL-071 rematch tiers, BL-072 post-game goals.

## M10 — Release candidate — later

Stable promotion requires the human playtest protocol in
`docs/TESTING_STANDARDS.md`, a signed build decision (BL-083) and a name
decision (`NEEDS_USER.md`).

---

## Standing engineering work

Runs alongside every milestone: keep the pipeline green (BL-080), save fixture
coverage (BL-081), frame budget measurement (BL-082), docs map accuracy
(BL-084).

## Sequencing rule

Nothing from a later milestone starts while the current one has an open P1 item,
unless it is a one-line fix. The failure mode this project already has is
breadth without depth.
