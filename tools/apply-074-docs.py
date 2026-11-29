from pathlib import Path
import subprocess


def replace_once(path: Path, old: str, new: str) -> None:
    text = path.read_text()
    count = text.count(old)
    if count != 1:
        raise SystemExit(f"expected one anchor in {path}, found {count}")
    path.write_text(text.replace(old, new))


replace_once(
    Path("HANDOFF.md"),
    """- **v0.74.0 ships from this commit.** The release id, tag SHA, workflow run ids
  and the checksum cross-check are added to `docs/releases/0.74.0-evidence.md`
  and to this file from observed API data after publication, not from a
  workflow checkmark.
""",
    """- **v0.74.0 is published.** Release id `462303693`, tag `v0.74.0` on
  `6d34017e0d5ef96375271452d583d3d8f0932f06` (`package.json` at 0.74.0), seven
  assets, `Publish and verify` green in run `46257293697`. Sizes, GitHub digests
  and the `SHA256SUMS.txt` cross-check: `docs/releases/0.74.0-evidence.md`.
- **Browser smoke on that commit:** run `46258334787`, **success** (run #139,
  job "Title to journal", 50 s).
- **Packages now travel by Actions cache.** Artifact storage was full, so
  `release.yml` stages both packages in `artifacts/`, saves them with
  `actions/cache/save` and `enableCrossOsArchive: true`, and the Linux publish
  job restores them with `fail-on-cache-miss`. The v0.74.0 run restored both and
  published without touching artifact storage.
""",
)

replace_once(
    Path("HANDOFF.md"),
    """The State block below describes v0.71.0 and is kept for history.

## State
""",
    """The State block below describes v0.71.0 and is kept for history.

## Historical state (v0.71.0)
""",
)

replace_once(
    Path("HANDOFF.md"),
    "- Latest release: **`v0.71.0`** — development prerelease, published",
    "- Latest release at that time: **`v0.71.0`** — development prerelease, published",
)

replace_once(
    Path("docs/DEVELOPMENT_LOG.md"),
    """both complete. Release run and browser smoke ids are recorded in `HANDOFF.md`
and `docs/releases/0.74.0-evidence.md` once observed.
""",
    """both complete. Release run `46257293697` green (`Gates`, `Package Linux`,
`Package Windows`, `Publish and verify`); release id `462303693`, tag `v0.74.0`
on `6d34017`, seven assets, published `SHA256SUMS.txt` matching GitHub's asset
digests line for line. Browser smoke run `46258334787` success (run #139).
""",
)

subprocess.run(["git", "config", "user.name", "github-actions[bot]"], check=True)
subprocess.run(
    ["git", "config", "user.email", "41898282+github-actions[bot]@users.noreply.github.com"],
    check=True,
)
Path("tools/apply-074-docs.py").unlink()
subprocess.run(["git", "add", "-A"], check=True)
subprocess.run(
    ["git", "commit", "-m", "docs: record the observed 0.74.0 release evidence [skip ci]"],
    check=True,
)
subprocess.run(["git", "push"], check=True)
