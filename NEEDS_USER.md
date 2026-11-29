# Needs the owner

Only you can do these. Each is either a decision only you can make or an action
that needs your account, hardware or money. Nothing here blocks pre-releases.

---

## 1. The name (done)

The project says `Wildsign` everywhere a player can see it: the page title, the
window title, `productName`, the installer and download filenames, the release
title and the README headline. The old working title is retired.

Two identifiers keep the old name on purpose, because changing them costs
players their install or their saves:

- **`appId: com.kidseib.poketalesundermon`** — the installed app's identity; a new
  id would install alongside the old copy instead of over it.
- **the user-data folder** — Electron names it after the product, so
  `electron/profile.cjs` copies the pre-rename profile across on first launch
  rather than opening on an empty save list.

The save and preference keys (`wildsign-save-v2:*`, `wildsign-prefs-v1`) already
matched the new name and did not change.

Left for you: nothing on the name. No formal trademark search has been run, and
that is still worth doing before anything commercial.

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
