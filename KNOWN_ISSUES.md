# KNOWN ISSUES

Honest list of what is broken, thin, or unverified. Newest first.

## Open

1. **Only two of eight sigils exist.** Rook says eight houses hold eight sigils; the game has
   two (Hollow, Foundry) and no Warden houses for the other six. The journal still tracks 2/8.
2. **The economy has no repeatable income.** Trainer rewards are one-time and wild battles pay
   nothing, so a player who spends badly before the keepers can end up unable to buy orbs. The
   bot hit exactly this on its second run. Field Orbs are cheaper now, which softens it; it does
   not fix it.
3. **River geometry at the Alder Hollow / Millrace seam.** Alder's millrace runs east-west and
   stops at the tree line; the Millrace's stream runs north-south. The walk across the seam is
   seamless but the water is not. Fixing it properly means a shared channel in both maps, which
   would cut the Millrace's west route — a map redesign, not a patch.
4. **One Slagmoor house still has a dead door** — the third house's door is scenery.
5. **One save slot.** Autosave only; no manual saves, no slot selection.
6. **`WorldView` re-renders every tile div on each camera step.** Fine at 60fps in testing
   (two zones, ~1 200 divs) but not measured under stress; see TODO P4.
7. **Hidden items are not hidden.** They render a sparkle, so the `hidden` flag is decoration.
   Caches are all walk-up visible. Deliberate for now — invisible items would be unfindable.
8. **The bot is a decent player, not a good one.** It does not switch on type as well as a
   person would, and it grinds rather than planning. A clean bot run means the game *can* be
   finished, not that it is balanced for a speedrunner.

## Resolved (kept for reference)

- Keepers had a 3/255 catch rate (≈2% at one HP), putting the fusion behind ~35 orbs → 60/255.
- Tuned devices were sold nowhere → both shops stock all eight.
- The foundry door warped back to the Ashgate → it opens the Counting Room.
- The journal's sigil count ignored `sigilFoundry` → `game.sigilCount()`.
- `playtimeSec` was never written → ticked once a second, shown in the journal.
- The Warden Seal was unobtainable → Rook gives one with the Hollow Sigil.
- Cassiel stood directly above the counter and merged with the player sprite → moved side-on.
- Battle sounds depend on log text → engine cue queue.
- HUD painted over menus → z-index lowered.
- Cairn rendered as a person → stone sprite.
- Fence tiles rendered as loose posts → edge bits inverted.
- Vertical seam camera snapped 11 tiles → camera settles both axes.
- Keepers were unobtainable → static encounters added.
- Player could walk to stage-two content immediately → sigil gate added.
- Text speed and reduced motion were fixed → Options tab.

## Trainer and rematch notes (v0.10.0)

- Rematches are gated behind `wildsignMade`; there is no rematch before the fusion, by design.
- Cairn Hollow still has no trainer of its own; its fights are the Keepers.
- A scripted probe that called `newGame()` while another run was live left `#root` empty once.
  A clean reload and the same flow rendered normally and it has not reproduced; treat it as a
  watch item, not a confirmed player-facing bug.
