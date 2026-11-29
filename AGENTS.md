# AGENTS.md — Poketales: Undermon (`kidseib/wildsign`)

Permanent instructions for every agent session. Read this first, then
`HANDOFF.md`, then `ROADMAP.md`.

---

## 1. Orientation in one paragraph

Poketales: Undermon is a complete creature-collecting RPG set in Vespera: 151
creatures plus 4 legendaries, 8 types, 36 trainers, 8 sigils, a five-chapter
story and a Lv. 100 campaign. It ships as a React + TypeScript + Vite renderer
wrapped in Electron for Windows and Linux. The game is *complete and playable*
but sits at roughly 5/10 against the bar set in `docs/MASTER_PLAN.md`: the
systems work, the texture (creature identity, side content, encounter design)
does not yet do the work that makes an RPG memorable. The job is to raise the
texture without breaking what already works.

## 2. Authoritative branch (read this before any command)

| Ref | Role |
| --- | --- |
| `development` | **Authoritative.** All work happens here. All releases are tagged here. |
| `main` | Legacy docs-only stub (`b171abc`, unrelated history). Not the source of truth. |
| `archive-main-docs-only` | Frozen copy of the old `main` tip, kept so the stub history is never lost. |
| `checkpoint/main-stub-2026-11-29` | Tag on `b171abc`. |
| `checkpoint/dev-0.68.0` | Tag on `e05be01`, the last pre-consolidation game commit. |

`main` and `development` have **unrelated histories**. Do not "fix" that by
force-pushing or by rewriting refs. See `docs/DEVELOPMENT_LOG.md` for the
consolidation record and `NEEDS_USER.md` for the single owner action that
reconciles the default branch.

## 3. Standing authorization (owner approved 2026-11-29)

Without asking each time, an agent session **may**:

- commit and push to `development` (never force-push);
- create annotated or lightweight tags of the form `v<semver>` and
  `checkpoint/<name>`;
- publish **development prereleases** to this repository's existing Releases
  page (prerelease flag on, never marked latest);
- edit documentation, CI workflows and release tooling;
- add a dependency when the task genuinely needs it, with a note in the commit.

An agent session **must not**, even with this authorization:

- spend money, enable paid services, or add paid CI runners;
- promote a prerelease to a stable release, or set `make_latest`;
- publish or distribute anything outside this repository's existing settings;
- force-push, delete a branch or tag, delete a release, or rewrite history;
- delete creatures, save keys, zones, chapters or trainers;
- rename the game (see §9).

## 4. Hard invariants

1. **Saves keep loading.** Keys `wildsign-save-v2:*` (1 autosave + 3 manual) and
the `.wsave` export must keep parsing. Additive migrations only; never
reinterpret an existing field.
2. **The roster never shrinks.** 151 creatures + 4 legendaries stay addressable
by id. Weak designs are *redesigned*, never removed.
3. **Progression stays completable.** A normal playthrough must still reach
Lv. 100 and all 8 sigils.
4. **No new runtime dependency for the renderer** unless the plan justifies it.
The renderer is one boot chunk by design (see `docs/ARCHITECTURE.md`).
5. **Deployable build stays deployable.** `npm run build` plus the electron
packaging scripts must keep working on `development`.

## 5. Release contract

The pipeline is `.github/workflows/release.yml`. It runs on a `v*` tag push, on
a push to `development`, and on manual dispatch.

A build counts as **published** only when all of the following are true:

1. the workflow run for that tag is `completed`/`success`;
2. a release object exists for the tag with `draft: false`;
3. the workflow's verify job downloaded every asset and `sha256sum -c` passed
   against the published `SHA256SUMS.txt`;
4. the release target commit equals the commit the tag points at.

Commits, tags, workflow artifacts and drafts are **not** releases. Never report
"released" on the strength of a green packaging job.

## 6. Where the truth lives

| Question | File |
| --- | --- |
| What are we building and why | `docs/MASTER_PLAN.md` |
| What is next, in order | `ROADMAP.md` |
| Every open work item, stable IDs | `docs/BACKLOG.md` |
| How good is good enough | `docs/QUALITY_STANDARDS.md` |
| How to test and what gates apply | `docs/TESTING_STANDARDS.md` |
| Why the stack is what it is | `docs/ARCHITECTURE.md` |
| Per-version history (frozen ledger) | `CHANGELOG.md` |
| Notes for the current release | `docs/releases/<version>.md` |
| Session-by-session record | `docs/DEVELOPMENT_LOG.md` |
| Decision rationale (historic) | `DECISIONS.md` |
| Test procedure detail (historic) | `TESTING.md` |
| Bugs | `KNOWN_ISSUES.md` |
| What the owner must do | `NEEDS_USER.md` |

The map itself is `docs/README.md`. If two files disagree, the one listed here as
authoritative wins; fix the other in the same commit.

## 7. Gates

Run before every push that touches `src/`, `scripts/` or `electron/`:

```bash
npx tsc --noEmit
npm test
npm run battle:pass
npm run play
npm run play:trainers
npm run test:text
npm run build
```

`npm run test:browser` needs Chromium (`npx playwright install --with-deps
chromium`) and is also run by `.github/workflows/browser-smoke.yml` on every
push. `npm run art:motion` is an art audit; run it when sprites or motion
change.

If a gate fails, fix the cause. Never weaken an assertion, skip a test or add a
suppression to get green.

## 8. Working rules

- Conventional commit subjects; explain *why* in the body.
- One concern per commit. Documentation and behaviour do not share a commit
  unless they are the same change.
- Any new player-visible string must be reachable — no dead tables.
- Any numbers quoted in docs (test counts, bundle size, creature counts) must be
  measured in the same change, not remembered.
- Save-format or roster changes require a note in `docs/releases/`.
- Prefer editing an existing system over adding a parallel one.

## 9. Naming

The current working title is close to two well-known marks. **Do not rename
unilaterally.** `NEEDS_USER.md` lists the approved shortlist and the decision
the owner still has to make. Internal identifiers (`wildsign-*` save keys,
`com.kidseib.poketalesundermon`) are deliberately left alone until that decision
lands, because renaming them would break saves and installed apps.

## 10. Art direction contract

Target: handcrafted 16-bit-plus pixel art with a cohesive palette, readable at
1x and 2x, animated with hand-authored frames.

- Procedural generation stays as **scaffolding** — it guarantees all 151 species
  have a distinct silhouette and palette today, and it is the fallback for any
  species that has not been authored yet.
- Authored assets **replace** a procedural result species by species; they never
  fork into a second rendering path.
- Every species eventually gets: unique sprite set, palette lock, personality,
  behaviour line, battle dialogue, an idle/attack animation and a cry.
- No mixing of low-poly 3D into the pixel battlefield, except the existing
  established UI affordances.

## 11. Environment limits (be honest, do not paper over)

Cloud sessions have no audio device, no GPU and no human playtester. Therefore:

- audio balance, mix and cry design are **unverified by ear**;
- visual polish is **unverified by eye** beyond DOM/layout assertions;
- game feel is **unverified** — only scripted playthroughs run.

These limits do not block development prereleases. They block stable release
promotion, which needs a human pass. State the limitation in the release notes
instead of implying the build was played.

## 12. Session protocol

Start: read `HANDOFF.md`, then the relevant section of `ROADMAP.md`.

End, always:

1. run the gates for what you touched;
2. append a dated entry to `docs/DEVELOPMENT_LOG.md`;
3. rewrite `HANDOFF.md` (state, next three actions, blockers);
4. update `ROADMAP.md` statuses and `docs/BACKLOG.md` items you closed;
5. if you released, record the tag, run id and verification result.
