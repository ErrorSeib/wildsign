# Needs the owner

Only you can do these. Each is either a decision only you can make or an action
that needs your account, hardware or money. Nothing here blocks development
prereleases.

---

## 1. The name (decision)

The working title, *Poketales: Undermon*, sits close to two well-known
commercial marks in a genre those marks already police. That is a real risk for
anything that gets distributed more widely than this repository.

The repository is already called **`wildsign`**, which matches the game's own
vocabulary (sigils, Wardens, Vespera) and is distinctive on its own. The
lowest-risk option, if you want one, is to promote `Wildsign` to the front-facing
title and keep *Poketales: Undermon* as a retired subtitle.

**Nothing has been renamed.** Renaming would touch save keys
(`wildsign-save-v2:*`) and the bundle id (`com.kidseib.poketalesundermon`), which
would break existing saves and installed copies, so it is a deliberate decision,
not a cleanup.

What I need from you: **yes to the rename**, **no**, or **a different name**. Then
I will do the migration properly in one release with a save-compatibility shim.

I have not run a formal trademark search — that needs a professional search in
the jurisdictions you care about, not a web result.

## 2. Make `development` the default branch (one click, recommended)

There were two branches with unrelated histories: `main` (a three-file stub) and
the real game. Rather than force a ref, both tips were tagged
(`checkpoint/main-stub-2026-11-29`, `checkpoint/dev-0.68.0`) and a branch
`archive-main-docs-only` was created, then `development` was made authoritative.

Simplest fix, and it rewrites nothing:

> **Settings → General → Default branch → switch to `development`.**

Everything then lands on the branch people see by default, and `main` keeps its
history as an archive.

If you specifically want `main` to *contain* the game, that is a real merge of
unrelated histories and needs a local clone (it cannot be done safely through the
API):

```bash
git clone git@github.com:kidseib/wildsign.git
cd wildsign
git checkout main
git merge -X theirs --allow-unrelated-histories development \
  -m "merge: adopt development as the source of truth"
git push origin main
```

`-X theirs` takes `development`'s version of every conflicted file, which is what
you want: the stub has nothing worth keeping.

## 3. Repository description (copy/paste)

It still advertises v0.42.0. Suggested replacement:

> Poketales: Undermon — a creature-collecting RPG in Vespera. 151 creatures, 8
types, 36 trainers, 8 sigils, five chapters, Lv. 100 campaign. Windows and Linux
development prereleases with checksums in Releases.

## 4. Code signing (decision, costs money)

Windows SmartScreen and some Linux distributions distrust unsigned binaries. A
certificate is a recurring cost, so it is your call. Tracked as BL-083. Until
then, the release notes say plainly that the builds are unsigned.

## 5. A human playtest (needs hardware)

Every automated gate passes, but no person has played the current build in this
environment — there is no audio device, no real GPU and no human here. The
protocol is in `docs/TESTING_STANDARDS.md` and takes about an hour. Its results
gate stable promotion; development prereleases continue without them.

## 6. Stable promotion (decision)

Prereleases are automatic now. Marking a build as a stable release is not, by
design: it needs your go-ahead after the human playtest, a name decision and a
signing decision.
