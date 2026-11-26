# Repository sync

**The source history is on this repository.** The development sandbox pushes over SSH with a
repo-scoped deploy key; the full history, all tags and the pre-release live here.

## Where things are

| What | Where |
| --- | --- |
| Full source + history | branch `freebuff/b41d45a065e6e4fc70ab34ee` |
| Pre-release | tag **v0.12.0-pre.1** → [release](https://github.com/kidseib/wildsign/releases/tag/v0.12.0-pre.1) |
| Release zip | `poketales-undermon-v0.12.0-pre.1.zip` on that release (290 KB) |
| Documentation mirror | `main` (this branch) |
| Build + release automation | `.github/workflows/release.yml` on the source branch |

`main` and the source branch have unrelated histories (the docs were committed through the API
first). Merging them from a normal checkout needs:

```bash
git fetch origin
git checkout main
git merge --allow-unrelated-histories origin/freebuff/b41d45a065e6e4fc70ab34ee
git push origin main
```

## The release zip

The workflow runs on every `v*` tag push: `npm ci`, `tsc --noEmit`, `npm test`, `npm run build`,
then it packs the tracked source plus `dist/` and attaches the zip to the matching release.
Nothing is attached by hand, so an asset cannot drift from its tag.

## State at v0.12.0

- **17 areas, 8 towns, 8 sigils**, 151 Undermon, 83 evolution lines, 10 trainers + 6 Warden/boss
  fights, one fused legendary, two chapters.
- Every town has a shop (18 kinds), a mender, three or more people, a Warden and a reason: a
  bell, salt flats, a smelter, fresh water, an orchard, the guild seat.
- `npm run play` completes the whole game in one run, ending at Vesper Keep with `sigils 8 / 8`.
- `npx tsc --noEmit` clean; `npm test` 368 checks; build ~321 kB (102 kB gzip).

## Naming

The product is **Poketales: Undermon**; in-world creatures are Undermon. The **Wildsign** is
the legendary at the end of chapter one, not the product name. Storage keys
(`wildsign-save-v1`, `wildsign-prefs-v1`) and the `.wsave` header were deliberately left
unchanged so existing runs still load.

## Push credentials

A deploy key titled **Codebuff release push (v0.12.0)** (id 171248346) has write access. Revoke it
under Settings → Deploy keys if you prefer to push from your own machine; nothing in the repo
depends on it.
