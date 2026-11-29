# Security

## Secret scanning

- **Secret scanning:** enabled.
- **Push protection:** enabled — a push containing a recognised credential is
  rejected before it reaches a branch.
- Non-provider patterns and validity checks are not available here, so they stay
  off.

## History scan — 2026-11-29

Before the repository was shared, the whole history was scanned with **gitleaks
8.30.1** across every branch and tag that existed at the time (`gitleaks git
--log-opts=--all`, redacted report, 280 commits walked):

- **1 finding, a false positive.** `src/game/prefs.ts`, rule `generic-api-key`:
  `const KEY = 'wildsign-prefs-v1'` — the localStorage key that names saved
  preferences, not a credential. The constant is legitimate and stays.
- **No credentials in history.** No `ghp_`/`github_pat_`/`sk-`/`AKIA`/`xoxb-`
  tokens and no private-key blocks. A separate check of every path ever added
  (`git log --all --diff-filter=A`, 298 commits across all refs) found no `.env`,
  `.pem`, `.key`, `id_rsa`, `.p12`, `.pfx` or `credentials` file in any commit.
- **Nothing to rotate.** The single hit is a storage key, so this scan requires no
  key rotation.

## If you add automation later

Use repository or environment secrets, never committed files. Push protection
blocks most accidental credentials at push time; secret scanning alerts on
anything that slips through, and the alert is the thing to act on.

## Reporting

This is a single-maintainer project. Open an issue for anything that looks like a
security problem rather than a game bug.
