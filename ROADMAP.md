# Roadmap

Ordered work. Definitions and criteria live in `docs/MASTER_PLAN.md`; every item
has a stable ID in `docs/BACKLOG.md`. `TODO.md` and `PROGRESS.md` are pointers to
this file now.

Status key: **done**, **in progress**, **next**, **queued**, **later**.

---

## M1 — Foundation — done (2026-11-29)

- One authoritative branch (`main`) with recoverable checkpoints.
- The approved plan, architecture decision, quality bar, testing standards and
  stable-ID backlog committed to the repository.
- Permanent `AGENTS.md` with standing authorization and the release contract.
- Release pipeline: full gates, tagging from `package.json`, duplicate-release
  protection, source archive, `SHA256SUMS.txt`, and a verify job that
  re-downloads its own assets.

## M2 — Content honesty — done

- BL-001 to BL-003 **done** (v0.69.0): no empty or duplicated field notes, and
  the audit enforces it.
- BL-004 **done** (v0.76.0): every wild battle reads the species' authored note.
- BL-005 **done** (v0.76.7): `KNOWN_ISSUES.md` is now `KI-###` with unique ids
  and a resolved section.
- BL-006 **done** (v0.76.0): all 53 multi-stage families staged, 0 of 151 guide
  species share a note, 155 distinct notes.
- BL-007 **done** (v0.72.0): one collision rule, walked by the real `move()`.

Exit: E9 and E10 hold; the gate enforces E9 forever. **Met.**

## M3 — Combat decisions — mostly done

- BL-010 **done** (v0.70.0): per-species ACT with an effect id.
- BL-011 **done** (v0.70.0): eight effects; 137 species authored, floor pinned.
- BL-012 **done** (v0.70.0): the ACT panel shows the effect before confirming.
- BL-014 **done** (v0.69.0): every act has its own reply.
- **BL-013 open:** Mercy conditions on named trainers (currently wild only).
- **BL-015 open:** measure wild battle length against the 3–6 turn budget.
- **Feel decisions done (v0.76.23):** hitstop 55 ms + camera jolt, battle speed
  1×, dismissible trainer intro, perfect window ±0.055, miss dodge. The numbers
  and the reasoning are `docs/FEEL.md` §9.

Exit: E3 and E8 hold. E8 holds; E3 is unmeasured.

## M4 — World density — in progress

- BL-020 **done** (v0.74.0–v0.76.0): the Hum Cellar, the Bell Vault and the
  Drowned Shift.
- BL-025 **done** (v0.76.2): every visible facade door opens into a real room,
  enforced by the audit.
- BL-021 side quests, BL-022 interactive objects, BL-023 two approaches into
  three holds, BL-024 earned fast travel — **queued**.

Exit: E4 holds for a first-time player.

## M5 — Art pass 1 — queued

- BL-030 palette lock, BL-031 twenty flagship species end to end, BL-032
  silhouette test over all 155, BL-033 authoring guide.
- BL-034 cries for all 155 (moved here from audio so identity and sound ship
  together).

Exit: twenty species a player can doodle from memory.

## M6 — Boss scenes — queued

- BL-040 phase framework, BL-041 eight Warden scenes, BL-042 arena framing.

Exit: E6 holds for every Warden.

## M7 — Story pass — later

- BL-050 trainer wants and fears, BL-051 rival beats, BL-052 remembered
  choices, BL-053 legendaries with a position.

Exit: E5 and E7 hold.

## M8 — Audio — later

- BL-060 to BL-064: reactive battle music, ambience, mix options. Cries live in
  M5 now.

## M9 — Replay — partly done

- BL-071 **done** (rematch ladders, five tiers, 35% purse per tier).
- BL-070 route divergence, BL-072 post-game goals — **later**.

## M10 — Mobile — in progress (current)

The product direction now includes a phone port, and the fixed 1280×720 stage is
the blocker: a 390 px-wide phone fits it at 0.25× (320×180 px), which is not
readable.

- BL-092 **done** (v0.76.7): held touch pad, multitouch, pointer capture,
  `touch-action`, coarse-pointer sizes.
- **BL-093 done (v0.76.23):** phone board, stacked menus, battle sheet, 216-screen
  text QA, and the tablet fix that keys the phone CSS on the board switch. What
  is left is a human session on a phone, not code.
- **BL-094 in progress (v0.76.23):** Capacitor 7 shell, a 5.44 MB debug APK that
  builds, icons, and `npm run android:apk`. Not launched on a device yet; the
  back button and release signing are the next steps.

Exit: a new player can read dialogue and walk with one thumb at 390×844 and in
landscape, and desktop is unchanged.

## M11 — Release candidate — later

- Human playtest, audio review, frame budget on real hardware, code-signing
  decision, stable promotion. Owner-gated.

## Standing

- BL-080 keep the pipeline green. A red run is a P0.
- BL-081 save fixture test across releases.
- BL-082 frame budget on real hardware.
- BL-083 code signing (owner/cost decision).
- BL-084 keep `docs/README.md` accurate.
