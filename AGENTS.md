# AGENTS.md — wrong branch

You are on `main`, which is an archive. **Do not work here.**

```bash
git checkout development
```

`development` is the authoritative branch. It holds the game, the full
documentation and the canonical `AGENTS.md` with the standing authorization, the
hard invariants (saves, roster, progression) and the release contract. Read that
file, then `HANDOFF.md`, then `ROADMAP.md`.

Background: `main` (`b171abc`) and `development` (`e05be01` at consolidation)
had unrelated histories. Rather than force a ref, both tips were tagged as
checkpoints (`checkpoint/main-stub-2026-11-29`, `checkpoint/dev-0.68.0`) and the
old tip was kept as branch `archive-main-docs-only`. Nothing was deleted and no
history was rewritten. `NEEDS_USER.md` records the owner action that reconciles
the default branch.
