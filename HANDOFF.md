# Handoff

Updated 2026-12-08. Read `AGENTS.md` first, then `ROADMAP.md`.

## Where the repository lives now

The working repository is **`ErrorSeib/wildsign`** (the owner's fork). The
original **`kidseib/wildsign`** is still the upstream history but the owner no
longer has access to that account, so it is read-only to us.

```
origin    git@github.com:ErrorSeib/wildsign.git     (push here)
upstream  https://github.com/kidseib/wildsign.git   (fetch patches from here)
```

Both trees share `ba8f542` and all 321 commits, and the fork inherited every
`checkpoint/*` tag. SSH authentication to `origin` is confirmed working.
`godot-development` exists on both and is deliberately untouched.

A consequence worth a decision from the owner: `AGENTS.md` §3 (standing
authorization) and §5 (release contract) and `NEEDS_USER.md` §3 describe the
`kidseib` repository. They are accurate about history but not about where work
now lands. Nobody has edited them, because they are the authorization document
and changing their terms is the owner's call, not an agent's.

## Current build: v0.76.8, unchanged

**No source file changed this session.** `package.json` is still `0.76.8`, and
per `changelog:check` the newest `CHANGELOG.md` heading must equal it. This
session deliberately landed documentation only, following the same pattern as
`facd3ad` and `ba8f542`, which are docs commits after the 0.76.8 release.

## Local environment is green and measured

Windows, `C:\work\wildsign`. Node v26.14.0, npm 11.21.3, `npm ci` 38 s. Every
gate passes, including `test:browser`, which the previous handoff recorded as
impossible outside CI:

| Gate | Time |
| --- | --- |
| `typecheck` | 22 s |
| `npm test` | 19 s |
| `battle:pass` | 5 s |
| `play` | 50 s |
| `play:trainers` | 64 s |
| `test:text` | 117 s |
| `build` | 16 s |
| `test:browser` | 34 s |

**The whole suite is about five minutes** — budget one gate cycle per change
rather than batching a day of work behind one run.

Two setup facts that will bite a fresh clone or a fresh machine:

1. **`core.autocrlf` must be `false` for this repository on Windows.** With it
   on, `scripts/gate-parity.ts` parses zero `run:` steps out of the workflows
   (it splits on `\n` and `$` will not match past `\r`) and `npm test` is red for
   a reason unrelated to the game.
2. **`npm rebuild electron` does not install Electron here.** npm 11 withholds
   the postinstall script; run `node node_modules/electron/install.js` to fetch
   the binary, and note that `npx electron-rebuild` rebuilds native modules, not
   the download. Without it `package:win` fails.

## Next three actions

1. **BL-093, BL-093, BL-093 — the responsive stage.** Investigated this session
   and deliberately not started; the measurement and the reason are in the
   2026-12-08 entry of `docs/DEVELOPMENT_LOG.md`. Do it in this order, and stop
   after step 3 if the clock runs out:
   1. `src/ui/layout.ts`: a pure `layoutFor(viewportW, viewportH, mode)` returning
      the frame size, the scale and the visible window. Desktop must reproduce
      today's formula exactly — pin its current numbers in `scripts/smoke.ts`
      before changing anything, so parity is a test and not a promise.
   2. Make `WORLD_VIEW_W` / `WORLD_VIEW_H` in `src/ui/camera.ts` derive from the
      frame size instead of the constants. The camera already centres the
      player, so a narrower logical frame shows fewer tiles at a larger scale
      with no camera rewrite.
   3. Detach the overlays — dialog, menu, battle panels — from the scaled frame
      into a sibling layer sized to the viewport. **This is the load-bearing
      step**: `.menu-card` is `904px` and `.dialog` is `1264px` in a stylesheet
      with 71 absolute positions, so until they are detached, raising the scale
      just crops them.
   4. Re-baseline `scripts/text-size-qa.mjs`: add 390×844 portrait and
      844×390 landscape to `VIEWPORTS`, and let it assert the compact rules.
   5. Only then desktop-parity check and the gate suite.
2. **BL-095, window the field guide.** All 151 cards mount at once; the guide
   sampled 29 FPS. Still the last measured frame-budget miss, and it is a
   smaller, self-contained job than BL-093.
3. **BL-096, reconcile the bundle contract.** `docs/ARCHITECTURE.md` says keep
   the renderer under 600 kB; `npm run build` here measured **669.55 kB**
   (214.82 kB gzip). Either trim with measurements or raise the contract with a
   recorded reason. Do not leave the two disagreeing.

## Blockers

- **The upstream account is gone.** Do not plan work that needs `kidseib`:
  releases, repo settings, or the `apply-reviewed-patch.yml` workflow on that
  repository. The fork's own workflows run from `ErrorSeib/wildsign`.
- **`AGENTS.md` still describes the `kidseib` repository** (§3, §5). Owner
  decision, not an agent edit.
- **Human verification is still outstanding and now cheaper than before:** this
  machine has audio, a GPU and a person. Audio mix, frame budget on real
  hardware and the stable-release playtest (§6 of `NEEDS_USER.md`) can happen
  here instead of being deferred. No human has played the current build.
- **Unsigned binaries:** Windows SmartScreen warns on first run (KI-001).
- **Android distribution is not set up** (BL-094, after BL-093 lands).

## How to release

Unchanged: bump `version` in `package.json`, write `docs/releases/<version>.md`,
land the commit on `main`, and `.github/workflows/release.yml` gates, packages
both platforms and publishes a non-draft prerelease with `SHA256SUMS.txt`. A
push to `main` on an already-released version is refused by design, which is why
documentation commits can land on 0.76.8 without a bump.
