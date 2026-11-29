# Documentation map

One topic, one authoritative file. Everything else is either a historic ledger
(kept for the record) or a generated view.

## Authoritative

| Topic | File |
| --- | --- |
| Agent rules, authorization, release contract | `../AGENTS.md` |
| Product vision, design plan, milestone definitions | `MASTER_PLAN.md` |
| Ordered next work | `../ROADMAP.md` |
| Every work item with a stable ID | `BACKLOG.md` |
| Quality bar and acceptance criteria | `QUALITY_STANDARDS.md` |
| Test strategy, gates, baselines | `TESTING_STANDARDS.md` |
| Stack decision and module boundaries | `ARCHITECTURE.md` |
| Release notes per version | `releases/` |
| Session record | `DEVELOPMENT_LOG.md` |
| Current handoff | `../HANDOFF.md` |
| Things only the owner can do | `../NEEDS_USER.md` |
| Open bugs | `../KNOWN_ISSUES.md` |
| Creature art pipeline | `creature-art.md` |

## Historic ledgers (do not extend casually)

These grew append-only over ~70 versions and are kept because they record how
decisions were reached. Git history preserves anything rewritten.

- `../CHANGELOG.md` — per-version history from v0.2.1 onward. Headings are
  sorted newest-first and gated by `npm run changelog:check`; long-form notes for
  each release live in `releases/`.
- `../DECISIONS.md` — decision record D1–D5x.
- `../TESTING.md` — the long-form test procedure the standards file summarises.
- `../PROGRESS.md` — superseded by `DEVELOPMENT_LOG.md` + `CHANGELOG.md`.
- `../TODO.md` — superseded by `../ROADMAP.md` + `BACKLOG.md`.

## Rules

1. A fact lives in exactly one authoritative file; other files link to it.
2. When you rewrite a file, the old text stays in git — do not create
   `*-old.md` copies.
3. Numbers in docs are measured, never remembered.
