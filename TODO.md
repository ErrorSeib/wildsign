# TODO (prioritised)

Ordered by player-visible impact per unit of risk. Strike through when done.

## P0 — correctness / blockers
- [x] Headless smoke suite (`npm test`, 126 checks). Still missing: a scripted playthrough of
      the full story beats (starter → Juno → sigil) — those remain browser-verified by hand.
- [x] Verify the fusion end-to-end in-game (done: party of 4 → Wildsign, `wildsignMade`).
- [ ] Confirm no black gaps at every camera extremity in all six outdoor zones.

## P1 — content the game currently promises
- [x] Slagmoor interiors: Brann's House and the Quarry Office.
- [ ] Seven more sigils and the Warden houses that hold them — the story names eight.
- [ ] Something for the Wildsign to unlock (post-fusion payoff).
- [ ] A third settlement beyond the Ashgate, or an explicit "end of chapter two" beat.

## P2 — systems
- [ ] Settings panel: text speed, reduced motion, remappable keys; persist mute to the save.
- [ ] Save slots (currently one autosave slot).
- [ ] Battle: a proper "run" formula display, and a way to see the effectiveness chart
      in-game (the Guide tab has types but not the full matrix).
- [ ] Dex completion rewards (per-species first-catch money/items).

## P3 — presentation
- [ ] Weather / day-night tint per zone.
- [ ] Title screen art pass; credits.
- [ ] Battle intro animations per trainer class.

## P4 — performance
- [ ] Profile `WorldView` with two zones; memoise tile layers per zone so a camera pan does
      not re-render 1 200 tile divs.
- [ ] Cache creature sprite data URLs across battles (already keyed, verify hit rate).

## P5 — release
- [ ] Tauri 2 packaging for Linux/Windows/Android (blocked, see NEEDS_USER.md).
- [ ] README screenshots refreshed from the built game.
