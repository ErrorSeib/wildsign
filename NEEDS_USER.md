# NEEDS_USER

Things that genuinely require the user (or their credentials / machine). Everything else is handled
in the repository.

## 1. Merge the development branch into `main`

The full source history is on `freebuff/b41d45a065e6e4fc70ab34ee` and pushes work through a
repo-scoped deploy key (`Codebuff release push (v0.12.0)`, id `171248346`). `main` is a separate,
docs-only history, so it needs an unrelated-histories merge from a normal checkout:

```bash
git fetch origin
git checkout main
git merge --allow-unrelated-histories origin/freebuff/b41d45a065e6e4fc70ab34ee
git push origin main
```

If you would rather not keep the key, revoke it under **Settings → Deploy keys**; future sandbox
pushes will then need a fresh key.

## 2. Native builds (Linux / Windows / Android / macOS)

Done for Windows and Linux with Electron 45 in v0.35.0. The remaining user-level items are:

- A Windows code-signing certificate to stop SmartScreen warnings (the current installer is unsigned).
- An Apple developer certificate and a macOS runner if a `.dmg` is wanted; there is no macOS build yet.
- Android is not covered by Electron and would need a separate wrapper/toolchain.

No action is needed to download or test the Windows/Linux builds from the private release page.

## 3. Deployment / hosting

Not attempted: publishing is explicitly not authorised. If you want the game hosted (Sites or
anywhere else), that needs your go-ahead. A Cloudflare/Sites deploy would need a server-compatible
build; the current Vite client build is static and can be served anywhere.

## 4. Name check before public release

“Poketales” is close to a well-known trademark. Nothing is published and the whole brand lives in the
title block and page title, so a rename is small, but do a name check before any public launch.

## 5. Design sign-off items (non-blocking, defaults chosen)

- Keeper levels are 16 / 22 / 32; the Provost's team is 89–100.
- The moor gate requires the Hollow sigil; the Ashgate requires the Wildsign; the north road requires
  the counting-room choice.
- Interiors fade to black; outdoor seams are seamless.
- The game ends on chapter two and a credits screen. Post-game rematches remain available, but there
  is no battle facility or third chapter.

## Session note (v0.16.0)

Pushes are working. Latest source checkpoint is committed and pushed to the development branch; no
new tag or public release has been created since v0.14.0. Remaining user-level items are the `main`
merge, native builds, hosting authorization and the name check.
