# NEEDS_USER

Things that genuinely require the user (or their credentials / machine).

## 1. Git push to GitHub
The repository `kidseib/wildsign` exists but **nothing has been pushed** from this sandbox: no
`gh` CLI, no SSH key, no credential helper, and no Personal Access Token is available here.

To publish the checkpoints, on your machine:

```bash
git remote add origin https://github.com/kidseib/wildsign.git   # if missing
git push -u origin freebuff/b41d45a065e6e4fc70ab34ee
git push origin --tags
```

Or paste the branch state wherever you like. Every iteration is committed locally, so nothing
is lost — it just is not on GitHub yet.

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

## Session note (iteration 26, v0.9.1)

Still the same single blocker: nothing can be pushed. The repository is created and private,
but empty; all history and 11 tags (v0.2.1 … v0.9.1) sit in the sandbox checkout only.

From a machine with credentials, in the checkout:

```bash
git push -u origin freebuff/b41d45a065e6e4fc70ab34ee
git push origin --tags
```

A fine-grained PAT with `Contents: write` on `kidseib/wildsign` is enough. Please do not paste
it into chat; use it from your own terminal. The docs are mirrored to the repo through the
GitHub integration so the repository is not blank.
