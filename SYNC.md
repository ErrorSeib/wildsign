# Repository sync

This repository is the project's home. **The full source history is not here byte-for-byte
yet**: the development sandbox has no credentials to push, so only documentation is mirrored
through the GitHub API.

## Where the source is

- Branch: `freebuff/b41d45a065e6e4fc70ab34ee`
- Tags: v0.2.1 … v0.11.0
- Latest: **Poketales: Undermon** rebrand (v0.11.0), five more trainers + rematches (v0.10.0),
  guide bounties and milestones (v0.10.1)

## To bring it across

From a checkout with credentials:

```bash
git push -u origin freebuff/b41d45a065e6e4fc70ab34ee
git push origin --tags
```

## State at v0.11.0

- 151 Undermon, 83 evolution lines, 8 types, 11 zones, 10 trainers with rematches, two sigils,
  one fusion payoff, one ending.
- The field guide lists all 151 with habitat and evolution; first catches and 25/50/100/151
  milestones pay.
- Battle speed (Normal/Fast/Instant), save download/load, settings and the box UI are in.
- `npx tsc --noEmit` clean; `npm test` 267 checks; build ~300 kB (96 kB gzip).
- `npm run play` completes the story; `npm run play:full` beats every trainer and catches the
  full guide.

## Naming

The product is **Poketales: Undermon**; in-world creatures are Undermon. The **Wildsign** is
the legendary at the end of chapter one, not the product name. Storage keys
(`wildsign-save-v1`, `wildsign-prefs-v1`) and the `.wsave` header were deliberately left
unchanged so existing runs still load.
