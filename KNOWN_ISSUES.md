# KNOWN ISSUES

Honest list of what is broken, thin, or unverified. Newest first.

## Open

1. **River geometry at the Alder Hollow / Millrace seam.** Alder's millrace runs east-west and
   stops at the tree line; the Millrace's stream runs north-south. The walk across the seam is
   seamless but the water is not. Fixing it properly means a shared channel in both maps, which
   would cut the Millrace's west route — needs a map redesign, not a patch.
2. **Slagmoor has no interiors.** The town's houses are scenery; only Rook's Workshop is
   enterable. Doors that do nothing are a placeholder smell.
3. **The Wildsign has no payoff.** It can be fused and caught, but nothing in the world reacts
   to it yet.
4. **Only one of eight sigils exists.** Rook says eight houses hold eight sigils; the game has
   one.
5. **No automated test suite.** Verification so far is scripted browser automation plus
   static reachability passes; there is no CI.
6. **`WorldView` re-renders every tile div on each camera step.** Fine at 60fps in testing
   (two zones, ~1 200 divs) but not measured under stress; see TODO P4.
7. **One save slot.** Autosave only; no manual saves, no slot selection, no "continue from
   checkpoint".
8. **Text speed is fixed.** No setting, no fast-forward.
9. **No reduced-motion option.** Wipes, shakes and idle bobbing are always on.

## Resolved (kept for reference)
- Battle sounds depend on log text → engine cue queue.
- HUD painted over menus → z-index lowered.
- Cairn rendered as a person → stone sprite.
- Fence tiles rendered as loose posts → edge bits inverted.
- Vertical seam camera snapped 11 tiles → camera settles both axes.
- Keepers were unobtainable → static encounters added.
- Player could walk to stage-two content immediately → sigil gate added.
