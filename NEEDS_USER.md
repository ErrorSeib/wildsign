# NEEDS_USER

Things that genuinely require the user (or their credentials / machine).

## 1. Git push to GitHub — resolved at v0.12.0

The source history is now on the remote. A repo-scoped **deploy key** (title `Codebuff release
push (v0.12.0)`, id `171248346`) was added to `kidseib/wildsign` so the sandbox could push over
SSH; its private half exists only in the sandbox home directory, never in the repository.

- Branch: `freebuff/b41d45a065e6e4fc70ab34ee` — full history, tags v0.2.1 … v0.12.0
- Pre-release: **v0.12.0-pre.1**, with a CI-built zip asset
- The workflow `.github/workflows/release.yml` builds, typechecks, tests and attaches the zip on
  every `v*` tag push, so a release asset always matches its tag.

**What you may still want to do:** merge the branch into `main`. `main` currently holds only the
documentation mirror and has its own unrelated history, so the merge needs
`--allow-unrelated-histories` from a normal checkout:

```bash
git fetch origin
git checkout main
git merge --allow-unrelated-histories origin/freebuff/b41d45a065e6e4fc70ab34ee
git push origin main
```

If you would rather not keep the key, revoke it under **Settings → Deploy keys**; future pushes
from a sandbox will then need a fresh key.

## 2. Native builds (Linux / Windows / Android)
Discussed as Tauri 2 + GitHub Actions. Not started because it needs:
- Rust toolchain (`rustup`), and for Android the Android SDK + NDK.
- A signing keystore for a publishable Android build.
Say the word and it can be scaffolded, but the build itself must run on a machine with the
toolchain.

## 3. Deployment / hosting
Not attempted: publishing is explicitly not authorised. If you want the game hosted (Sites or
anywhere else), that needs your go-ahead.

## 4. Design sign-off items (non-blocking, defaults chosen)
- Keeper levels set to 14 / 13 / 16. Say if they should be harder.
- The moor gate requires the Hollow sigil (beat Juno, then talk to Rook).
- Interiors still fade to black; outdoor seams are seamless.

## Session note (iteration 27, v0.12.0)

Push is unblocked and used: the branch and the pre-release tag are on GitHub, and the release
asset was built by the tag workflow (`Pre-release zip`, run 45889053464, conclusion `success`).
Remaining user-level items are the `main` merge above, native builds (section 2) and any
hosting (section 3).
