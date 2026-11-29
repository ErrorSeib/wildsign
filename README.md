# This branch is an archive

The game is not on `main`.

`main` and `development` have **unrelated histories**. `development` holds the
actual game (151 creatures, 8 types, 36 trainers, 8 sigils, five chapters) and
is the branch every release is built from.

```bash
git clone https://github.com/kidseib/wildsign.git
cd wildsign
git checkout development
```

## What lives here

- `README.md` this pointer
- `NEEDS_USER.md` owner decisions, including the one-click way to make
  `development` the default branch
- `SYNC.md` the original stub note

The former `main` tip is preserved as branch `archive-main-docs-only` and tag
`checkpoint/main-stub-2026-11-29`, so nothing was lost when `development`
became authoritative.

## Downloads

Development prereleases for Windows and Linux, with checksums, are on the
[Releases page](../../releases). The newest is built from the `development`
branch.

## Full documentation

Everything — the master plan, roadmap, backlog, quality bar, testing contract
and agent instructions — lives on `development`:

- `AGENTS.md` — read this first
- `docs/MASTER_PLAN.md`
- `ROADMAP.md`
- `docs/BACKLOG.md`
