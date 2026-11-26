# Repository sync

This repository is the project's public-facing home. **The full source history is not here
byte-for-byte yet**: the development sandbox has no credentials to push, so only the
documentation has been mirrored through the GitHub API.

## Where the source is

- Branch: `freebuff/b41d45a065e6e4fc70ab34ee`
- Tags: v0.2.1 … v0.9.1
- Latest commits: battle speed and the rebuilt field guide (v0.9.0), save export/import (v0.9.1)

## To bring it across

From a checkout with credentials:

```bash
git push -u origin freebuff/b41d45a065e6e4fc70ab34ee
git push origin --tags
```

## State at v0.9.1

- 151 creatures, 83 evolution lines, 8 types, 11 zones, two sigils, one fusion payoff, one ending.
- `npx tsc --noEmit` clean; `npm test` 258 checks; build ~296 kB (95 kB gzip).
- `npm run play` completes the story from a fresh save; `npm run play:full` beats all trainers
  and catches the full guide.
