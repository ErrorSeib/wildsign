# Repository sync

This repository is the project's home. **The full source history is not here byte-for-byte
yet**: the development sandbox has no credentials to push, so only documentation is mirrored
through the GitHub API.

## Where the source is

- Branch: `freebuff/b41d45a065e6e4fc70ab34ee`
- Tags: v0.2.1 … v0.12.0
- Latest: **the northern reach** (v0.12.0) — six new towns, five sigils and the Provost

## To bring it across

From a checkout with credentials:

```bash
git push -u origin freebuff/b41d45a065e6e4fc70ab34ee
git push origin --tags
```

## State at v0.12.0

- **17 areas, 8 towns, 8 sigils**, 151 Undermon, 83 evolution lines, 10 trainers + 6 Warden/boss
  fights, one fused legendary and two chapters of story.
- Every town has a shop (18 kinds), a mender, three or more people, a Warden and a reason: a
  bell, salt flats, a smelter, fresh water, an orchard, the guild seat.
- `npm run play` completes the whole game in one run, ending at Vesper Keep with `sigils 8 / 8`.
- `npx tsc --noEmit` clean; `npm test` 368 checks; build ~321 kB (102 kB gzip).

## Naming

The product is **Poketales: Undermon**; in-world creatures are Undermon. The **Wildsign** is
the legendary at the end of chapter one, not the product name. Storage keys
(`wildsign-save-v1`, `wildsign-prefs-v1`) and the `.wsave` header were deliberately left
unchanged so existing runs still load.
