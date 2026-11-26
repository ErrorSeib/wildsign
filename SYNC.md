# Repository sync

This repository is the project's home. **The full source history is not here byte-for-byte
yet**: the development sandbox has no credentials to push, so only documentation is mirrored
through the GitHub API.

## Where the source is

- Branch: `freebuff/b41d45a065e6e4fc70ab34ee`
- Tags: v0.2.1 … v0.10.1
- Latest: five new trainers + post-fusion rematches (v0.10.0), guide bounties and milestones
  (v0.10.1)

## To bring it across

From a checkout with credentials:

```bash
git push -u origin freebuff/b41d45a065e6e4fc70ab34ee
git push origin --tags
```

## State at v0.10.1

- 151 creatures, 83 evolution lines, 8 types, 11 zones, **10 trainers with rematches**, two
  sigils, one fusion payoff, one ending.
- The field guide lists all 151 with habitat and evolution, and catching pays a survey bounty
  plus 25/50/100/151 milestones.
- Battle speed (Normal/Fast/Instant), save download/load, settings, and the box UI are in.
- `npx tsc --noEmit` clean; `npm test` 267 checks; build ~300 kB (96 kB gzip).
- `npm run play` completes the story; `npm run play:full` beats every trainer and catches the
  full guide.
