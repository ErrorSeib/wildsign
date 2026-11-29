# Needs the owner

Only you can do these. Each is either a decision only you can make or an action
that needs your account, hardware or money. Nothing here blocks
pre-releases.

---

## 1. The name (decision)

The working title, *Poketales: Undermon*, sits close to two well-known
commercial marks in a genre those marks already police. That is a real risk for
anything that gets distributed more widely than this repository.

The code still carries the older internal name **`wildsign`** (npm package name,
save keys `wildsign-save-v2:*`, preferences key `wildsign-prefs-v1`), which
matches the game's own vocabulary (sigils, Wardens, Vespera) and is distinctive
on its own. The lowest-risk option, if you want one, is to promote `Wildsign` to
the front-facing title and keep *Poketales: Undermon* as a retired subtitle.

**Nothing in the build has been renamed.** Renaming would touch save keys and the
bundle id (`com.kidseib.poketalesundermon`), which would break existing saves and
installed copies, so it is a deliberate decision, not a cleanup. The repository
name was changed to `poketales-undermon` on 2026-11-29; switching that to
`wildsign` later is a single rename, not a migration.

What I need from you: **yes to the rename**, **no**, or **a different name**. Then
I will do the build-side migration properly in one release, with a
save-compatibility shim.

I have not run a formal trademark search — that needs a professional search in
the jurisdictions you care about, not a web result.

## 2. Branch layout (done)

`main` is the only branch and the default branch, and it holds the full game:
151 creatures, 8 types, 36 trainers, 8 sigils, five chapters, Lv. 100 campaign.

Nothing was lost when the branches were collapsed. The three-file stub that used
to be `main` is kept at tag `checkpoint/main-stub-final-2026-11-29` (its previous
tip is `checkpoint/main-stub-2026-11-29`), and the old `development` tip is
`checkpoint/dev-0.68.0`. `archive-main-docs-only`, `docs/0.76.0`,
`release/0.76.0` and `freebuff/b41d45a065e6e4fc70ab34ee` were deleted only after
confirming every commit they held was already reachable from `main`.

## 3. Repository metadata (done)

Public since 2026-11-29. Description names the current prerelease, topics are set,
the code is under the MIT `LICENSE`, and secret scanning plus push protection are
on. The history scan for leaked credentials is recorded in
`docs/SECURITY.md`.

## 4. Code signing (decision, costs money)

Windows SmartScreen and some Linux distributions distrust unsigned binaries. A
certificate is a recurring cost, so it is your call. Tracked as BL-083. Until
then, the release notes say plainly that the builds are unsigned.

## 5. A human playtest (needs hardware)

Every automated gate passes, but no person has played the current build in this
environment — there is no audio device, no real GPU and no human here. The
protocol is in `docs/TESTING_STANDARDS.md`; the release-specific pass sheet is
`docs/releases/0.76.3-human-verification.md`. It takes about an hour and its
results gate stable promotion; prereleases continue without them.

## 6. Stable promotion (decision)

Prereleases are automatic. Marking a build as a stable release is not, by design:
it needs your go-ahead after the human playtest, a name decision and a signing
decision.
