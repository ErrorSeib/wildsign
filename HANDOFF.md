# Handoff

Updated 2026-12-08 (v0.76.10). Read `AGENTS.md` first, then `ROADMAP.md`.

## Current build: v0.76.10 — BL-093 step 3, the layer and the dialog

**Overlays no longer render inside the scaled frame.** `.dialog-stage` (dialog)
and `.overlay-stage` (menu, shop) are siblings of `.frame` that copy its
transform and mirror its 1272×712 content box, so desktop is identical. Proven
by measurement, not by eye: 27 element rects at 1440×900, 1366×768 and
1920×1080, before and after, **0 differences**.

**The dialog is phone-ready.** At ≤480 px wide or ≤460 px tall it leaves the
board: pinned to the window, full width, 17 px text, stacked choices.
Measured 390×844 → 382 px wide, 0 elements outside the viewport; 844×390 →
836 px, 0 outside.

**Still on the board:** the menu (904 px card, twelve fixed grid templates, an
820 px shop table, 260 px columns) and the battle panels. They are correct at
desktop sizes and unusable at phone width. That is the remaining work.

## Where the repository lives

`origin` → `git@github.com:ErrorSeib/wildsign.git` (push here, SSH verified).
`upstream` → `https://github.com/kidseib/wildsign.git` (read-only history).
`AGENTS.md` §3 and §5 name the fork by owner decision. Do not touch
`godot-development`.

## Environment (Windows, `C:\work\wildsign`)

Node v26.14.0, npm 11.21.3. Full gate suite ≈ **5.5 minutes**. ffmpeg 9.1 and
ImageMagick 7.1.2-25 are installed for art and audio work.

Traps that cost an hour if forgotten:

1. **`core.autocrlf=false` for this repo**, or `gate:parity` parses zero `run:`
   steps and `npm test` is red for no code reason.
2. **`npm rebuild electron` does not fetch Electron** — run
   `node node_modules/electron/install.js`.
3. **ImageMagick has no Chocolatey shim** — its install directory is on the user
   PATH directly; stale shells need the full path.
4. **`test:text` needs a dev server on port 3000** (`npm run dev -- --host
   127.0.0.1 --port 3000`), and the breakpoint at 480 px was chosen so its
   560×882 viewport keeps the desktop layout. If that audit is re-baselined to
   phone widths, this can move to 560.

## Next three actions

1. **Reflow the menu at phone width — the biggest remaining piece of BL-093.**
   The layer already exists, so this is CSS inside `.overlay-stage`'s narrow
   block plus whatever markup changes the grids need. What must give, in order:
   `.menu-card` (904 px), the twelve `grid-template-columns` in the menu region
   of `styles.css`, the 820 px shop table, and the 260 px / 160 px / 128 px
   fixed columns. Acceptance: at 390×844 every tab — party, bag, guide, journal,
   map, help, options — scrolls vertically with **0 elements outside the
   viewport**, measured the way 0.76.10 measured the dialog.
2. **Battle panels.** `.battle-screen` is a screen, not an overlay, so it was
   left in the frame. Its console, HUD and `.panel-card` insets need a narrow
   layout; decide then whether it moves into a third layer.
3. **Re-baseline the text audit.** Add 390×844 and 844×390 to `VIEWPORTS` in
   `scripts/text-size-qa.mjs`. Until this happens the audit only proves desktop
   and 560×882, which is why the 480 px breakpoint exists.

## Open, not blocking

- **BL-095** window the field guide (151 cards mount at once, 29 FPS).
- **BL-096** the renderer is 669.8 kB against `docs/ARCHITECTURE.md`'s 600 kB
  contract — trim or raise with a recorded reason.
- **KI-013** mobile remains groundwork until 1–3 above land.
- **Human verification**: no one has looked at the phone dialog, played a
  phone-width session, heard the audio or measured the frame budget. This
  machine can now do all four.
- **Unsigned binaries** (KI-001/BL-083); Android packaging is BL-094.

## How to release

Bump `package.json`, write `docs/releases/<version>.md`, commit on `main`;
`.github/workflows/release.yml` gates, packages and publishes a non-draft
prerelease with `SHA256SUMS.txt`. Docs-only commits stay on the released
version, per the owner's standing decision.
