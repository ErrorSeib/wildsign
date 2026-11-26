# TODO (prioritised)

Ordered by player-visible impact per unit of risk. Strike through when done.

## P0 — correctness / blockers
- [x] Headless smoke suite (`npm test`, 180 checks).
- [x] **Scripted full playthrough** (`npm run play`): starter → Juno → sigil → road → keepers →
      fusion → Ashgate → foundry → counting room, with 21 assertions. Exits non-zero on failure.
- [x] Verify the fusion end-to-end in-game (done: party of 4 → Wildsign, `wildsignMade`).
- [x] Confirm no black gaps at every camera extremity (nine positions across five zones,
      including every foundry edge, verified covered).

## P1 — content the game currently promises
- [x] Slagmoor interiors: Brann's House and the Quarry Office.
- [x] Cassiel's counting room and an explicit end-of-chapter beat (stage three).
- [ ] Six more sigils and the Warden houses that hold them — the story names eight.
- [x] Something for the Wildsign to unlock: it lifts the Ashgate bar to the Foundry Yard.
- [ ] Chapter two: the north road the ending opens.

## P2 — systems
- [x] Options tab: text speed, reduced motion, sound (persisted in the save).
- [ ] A repeatable source of money. Trainer rewards are one-time, so the orb economy is finite.
- [x] Catch rates that make the story catches possible (keepers 60/255, orbs ₽90).
- [x] Every tuned device purchasable (both shops stock all eight).
- [ ] Remappable keys.
- [ ] Save slots (currently one autosave slot).
- [ ] Battle: a proper "run" formula display, and a way to see the effectiveness chart
      in-game (the Guide tab has types but not the full matrix).
- [ ] Dex completion rewards (per-species first-catch money/items).

## P3 — presentation
- [x] Weather and per-zone tint (pollen, drizzle, ash, vignette).
- [x] Procedural soundtrack per place and for battles.
- [x] Map tab drawn from the zone grid.
- [ ] Title screen art pass; credits.
- [x] Battle intro flash.
- [ ] Trainer-class battle intros.
- [ ] Dex filters (type, caught/uncaught) once the list is long enough to need them.

## P4 — performance
- [ ] Profile `WorldView` with two zones; memoise tile layers per zone so a camera pan does
      not re-render 1 200 tile divs.
- [ ] Cache creature sprite data URLs across battles (already keyed, verify hit rate).

## P5 — release
- [ ] Tauri 2 packaging for Linux/Windows/Android (blocked, see NEEDS_USER.md).
- [ ] README screenshots refreshed from the built game.
