# Quality standards

"Functional" is the floor. This file is the bar.

## 1. The player-facing bar

A build is acceptable for a development prerelease when it runs, saves, and does
not regress. A build is acceptable for **stable** release only when a human has
played it and the criteria below are met.

## 2. Acceptance criteria (per feature)

- **Q1** The feature is reachable in a normal playthrough, not only via a debug
  flag.
- **Q2** It has visible feedback within 100 ms of the player's action.
- **Q3** It never traps the player: every state has an exit.
- **Q4** It survives save/load at any point it can occur.
- **Q5** It is legible at 1280\u00d7720 with default text size.
- **Q6** It has keyboard and pointer parity for every action.
- **Q7** Its strings are unique and in the game's voice.
- **Q8** It is covered by either a script test or a documented manual step.

## 3. Experience criteria (per milestone)

- **E1** A new player can start, win a battle and save without a wiki.
- **E2** Three creatures are nameable after one session.
- **E3** No wild battle ends in one turn by mashing the strongest move.
- **E4** At least one optional area is discoverable before sigil 3.
- **E5** Every named trainer says something only they would say.
- **E6** A Warden fight has at least two phases and a line change.
- **E7** A choice made in chapter 1 is referenced by chapter 3.
- **E8** Mercy is achievable at least three times before sigil 4.
- **E9** No field note is empty, and no two species from different evolution
  families share one. (Stages of one family sharing a note is a known gap,
  BL-006; the gate allows exactly that and nothing else.)
- **E10** Every species has a distinct silhouette.
- **E11** Save data from the previous release loads.
- **E12** Frame budget holds at 60 fps on a 2019-class laptop.

Each criterion with an automated gate names the script that enforces it; E9 is
`npm run test:content`.

## 4. Art standards

- Cohesive 16-bit-plus pixel art, authored frame by frame.
- Palette locked per biome family; no unramped gradients.
- Readable as a 24\u00d724 silhouette.
- Animation minimum: idle 2\u20134, attack 3\u20135, hurt 1\u20132, faint 2\u20133.
- No mixing of 3D low-poly into the pixel battlefield.
- Procedural output is a placeholder and must be labelled as such in the backlog.

## 5. Writing standards

- Every line must be sayable by that character and no other.
- Humour is situational; no references that date the game.
- No line explains a mechanic the UI already shows.
- Named characters have a want and a fear recorded next to their data.
- A field note describes behaviour, not a stat block.

## 6. Definition of done

A work item is done when: it meets the acceptance criteria it claims, its gates
pass, its docs are updated, and `docs/DEVELOPMENT_LOG.md` records it.
