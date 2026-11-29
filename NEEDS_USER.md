# Needs the owner

Only you can do these. Each is either a decision only you can make or an action
that needs your account, hardware or money. Nothing here blocks pre-releases.

---

## 1. The in-game title (decision)

The title the build still shows, *Poketales: Undermon*, sits close to two
well-known commercial marks in a genre those marks already police. That is a real
risk for anything distributed beyond this repository.

The repository itself is now **`wildsign`** (renamed 2026-11-29), matching the
game's own vocabulary — sigils, Wardens, Vespera — and distinctive on its own.
The remaining step is to make the build say so: window title, `productName`, the
release title in `release.yml` and the README headline.

**Nothing in the build has been renamed.** Renaming touches save keys
(`wildsign-save-v2:*`) and the bundle id (`com.kidseib.poketalesundermon`), which
would break existing saves and installed copies, so it is a deliberate decision,
not a cleanup.

What I need from you: **yes, finish the rename in the build**, **no, keep the
title**, or **a different name**. Then I will do the migration in one release,
with a save-compatibility shim so existing saves still load.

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

Public since 2026-11-29. The description names the project and its prerelease
builds, topics are set, the code is under the MIT `LICENSE`, and secret scanning
plus push protection are on. The history scan for leaked credentials is recorded
in `docs/SECURITY.md`.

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
