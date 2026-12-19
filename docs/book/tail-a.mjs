// Part One pages 32-42: end of Chapter Four and Chapter Five.
// Book pages: story entry index 28..38 (page 32..42).
export const A = [
  // Chapter Four: Battles and Feel (p32-34)
  { chapter: 4, kind: 'story', title: 'The four fun passes',
    body: [
      'The changelog calls 0.76.20 "measured fun": the audit that found what the numbers said was broken. Version 0.76.23 took the five taste calls it had parked. Then came the pass that landed as 0.76.159, and with it four ways to press a move.',
      'Four kinds of damaging move now sit on the card, read from the move\'s own power, so nothing is stored and no save changes. Plain (40 power) resolves on the press with no meter. Charge (55) holds to build and pays 1.65 times in a gold band. Risk (65) is one coin at the odds printed on the card, 1.9 times or 0.7. Timing stays the strike bar for the heavy moves. The kind is printed on the move row before the move is picked.',
      'The same pass made the battle answer faster. The first line lands on the frame of the action, 7 to 9 ms where it was about 650 ms. The panel returns 220 ms after the last line. A damaging move leans in for 150 ms before it resolves, so the pose leads the hit instead of arriving with it.',
    ] },
  { chapter: 4, kind: 'story', title: 'Merged: a27e7c2',
    body: [
      'The release was merged on 11 December 2026. Commit a27e7c2 carries the message "Merge feel-0.76.158: the battle answers the press". The branch name says 0.76.158; the work inside it is 0.76.159, with two commits: "the battle answers the press" and "the calm settle reads in a still".',
      'The diff is not large, and it is easy to read. Nine files changed, 775 lines added, 36 removed. Three files are new: src/game/strike.ts for the press of a move, src/ui/ChargeMeter.tsx for the charge band, and src/ui/RiskRoll.tsx for the coin. The rest is wiring in the store, the sound list, the battle view and the styles.',
      'The note under the release is as important as the code. No creature art, sprite, palette or map changed. No stat or balance number changed. The pace of a battle can change how the turn feels without changing what the creatures are worth. The merge only touched how the press is read and how the screen answers it.',
    ] },
  { chapter: 4, kind: 'story', title: 'One constant each',
    body: [
      'The taste calls in 0.76.23 were made once, then shipped as single constants so any one of them can be reversed without touching the others. Hitstop became a 55 ms hold with a 4-frame, 4-pixel camera jolt on damaging hits. Battle speed stayed at 1x. The trainer intro kept its 2.8 seconds and gained a dismissal by any key or click. The perfect window stayed at plus or minus 0.055. A miss gave the defender a 0.32 s hop back.',
      'The same habit runs through the later work. The Animation setting of Reduced skips hitstop and dodges, and a probe measured 0 hitstop frames and 0 dodges when it is on. Hitstop lives in a class and an inline transform chosen so it cannot restart the battle-entry flash.',
      'One decision, one place to change it, one measurement to prove it. That is how a feeling becomes part of the build.',
    ] },

  // Chapter Five: Catches, Shelves and Quiet Bugs (p35-42)
  { chapter: 5, kind: 'open', title: 'Catches, Shelves and Quiet Bugs',
    lead: 'Between the big fights there is the ordinary work: a catch that must not trap the game, a shop that must remember a shelf, a save that must survive a close.' },
  { chapter: 5, kind: 'story', title: 'The catch, and the bugs in it',
    body: [
      'A catch in an ordinary battle is one thing. A catch inside a side-quest chain is another, and the chains found the bugs. Version 0.76.239 fixed a faint that trapped the catch: when a wild creature fainted the fight was over, but the chain kept throwing devices at the fainted creature for every turn left. It now reads the step flag and goes back to the sweep.',
      'The same release found a copy of chain eleven pasted inside chain ten, so chain ten read a name it did not own and stopped. Chain ten then failed its catch step in 0.76.240: the driver beat the wild Charhide and then struck a fainted creature, so the step that marks the catch never set. The driver now reads the engine\'s own catchChance and throws while the creature still stands.',
      'Further passes closed the same family of faults: the sweep now leaves fights it did not come for (0.76.241), RUN works on the first turn (0.76.244), and 0.76.284 fixed the catch counter and the keeper knock-out catch. A catch must leave the creature standing.',
    ] },
  { chapter: 5, kind: 'story', title: 'Shop shelves and the shop\'s own name',
    body: [
      'Version 0.76.199 gave every shop its own shelf. The stock lists moved into src/game/shopStock.ts, one list per shop keyed by the shop object, with sizes of 3, 5, 6, 6, 5, 5, 5 and 8 items. No two lists are the same: Harlow sells a beginner\'s three, and the Keep sells the full revive and the Grand Elixir. The content audit now fails when a shop sells nothing, when an item is not in the table, or when two shops share a list.',
      'The same pass fixed a small lie in the title bar. Every shop menu read "Harlow\'s stall" because the title was hard-coded. The store now keeps the name of the counter the player spoke to, so Seppa\'s stall says Seppa. Sunder\'s second act label changed from "Lean off", which names no object, to "Ease the seal".',
      'The figure shows the stall after that pass: one name, one shelf, and prices that match what the bag charges.',
    ],
    figure: { src: 'shots/ux/pass96-shop1.png', caption: 'Pass 96, 0.76.297: Seppa\'s stall on screen carries its own name and its own shelf.', maxHeight: '88mm' } },
  { chapter: 5, kind: 'story', title: 'Saved at once',
    body: [
      'Two small gaps cost real progress, and both were the same shape: a change to the save that waited for the next step. Version 0.76.294 fixed the mender. Pass 64 watched Mender Ash heal the party at 15:50:53, and the save still showed Wildsign at 179 of 190 because the heal called the party heal but never wrote the save. The fix is one call, and a hand check proved it on the installed 0.76.294: healed to 194 of 194, closed the app without moving, and the save showed 194 of 194 at the same tile.',
      'Version 0.76.295 fixed the shop in the same way. Buying changed money and bag but did not write the save, so closing before moving lost the purchase. A new engine test failed first (money 463, salve 2) and passed after the fix (smoke 973).',
      'Around them: 0.76.289 made Continue resume on the saved tile and kept portable logs beside the portable save. 0.76.293 gave the creator name field focus on open.',
    ] },
  { chapter: 5, kind: 'story', title: 'Postgame trainers track the party',
    body: [
      'After the credits, trainers who stayed at their story levels were no longer a fight. Version 0.76.287 made post-credit trainers track the party. Regular trainers now fight one to three levels below the party\'s peak; novices three to five below; Sable, the Wardens and the named rule trainers fight at the exact peak. The authored level is the floor, and the cap is Lv.100.',
      'The XP curve slowed at the same time. The story curve is unchanged through Lv.40. Above it, the bands are 20 times for Lv.41 to 60, 32 times for 61 to 80 and 48 times for 81 to 100. Going from Lv.40 to 43 now costs 83,970 XP against 6,070 on the story curve. In a 30-minute engine run, the party moved from levels 40 to 43 where it had shot to 100, and the gap from an ordinary trainer to the party fell from 67 levels to 1 to 3.',
      'Version 0.76.288 let beaten giver and helper trainers fight again. The Long Road is a road, not a hallway of one-time gates.',
    ] },
  { chapter: 5, kind: 'story', title: 'Anti-regression checks',
    body: [
      'Before a pass was allowed to merge, the same gates ran in one clean run. They are listed in every pass record: tsc with no type errors; the test suite; the build; art:audit; art:pose; art:sheet; art:motion; perf:budget; and the play and text runs where they apply.',
      'The numbers in them grow with the game. By 0.76.305 the test suite ran smoke 976, content at 155 species (151 in the guide and 4 keepers) in 84 families, act checks 1,691 of 1,691, collision 10,123 steps across 39 zones and 217 objects, gate parity 10, and the changelog at 398 versions. The battle test ran 3,993 of 3,993. art:audit now checks that all 137 people and all 27 props are drawn with 0 off-palette pixels.',
      'A gate is only useful if it fails on the fault it describes. The records show the failing run first where it exists: the shop test failing before its fix, the camera check failing on 51 frames before its fix. The check comes with the cure.',
    ] },
  { chapter: 5, kind: 'story', title: 'The people and the props',
    body: [
      'The creatures were not the only art read at 1x. Version 0.76.275 removed the old people block, one chibi body with hash-varied hair and clothes, and drew all 137 people sprites by role: 10 player looks and 127 placed people. They are 52 townsfolk, 54 trainers (8 wardens, 4 pilgrims, 42 aces), 9 menders, 8 shopkeepers and 4 story people. Each is drawn at 16 by 32 with a bold navy ink outline, hard cel shading and no gradients.',
      'Pass 34 redrew nine weak props and locked art:people into art:audit. Pass 35 redrew all 27 world props so each reads by shape at 1x. The brief said 24 props; the code held 27. The extra three, a stone row and a gate post with its bar, were placed on the moor but missing from the audit list. They were drawn and added, and the prop colour cap fell from 23 to 18.',
      'No figure is needed here. The measure is plain: people 137 of 137, props 27 of 27, 0 off-palette.',
    ] },
  { chapter: 5, kind: 'story', title: 'Borrowed base shapes, credited',
    body: [
      'In the code-drawn era the shapes were the weak point. Version 0.76.54 says it plainly: "Our own shapes were mediocre." Six species were rebuilt on hand-drawn base sprites from Willibab\'s Retromon pack on itch.io: Spriglet on Firefox, Emberling on Firehound, Mossip on Ghost, Finlet on Fish, Pebblit on Turtle and Shadeling on Eel.',
      'Each base was read for its body plan, shoulder, hip, head join and ink gaps, and then the Wildsign species was drawn on top in its own palette and outline. It was not a recolour. The credit is recorded in docs/ART.md and on the sheet. The licence allows use and changes in a commercial game with credit to the author, forbids reselling the sprites as assets and forbids claiming them as one\'s own.',
      'The base sprites are not in the repository and are not shipped. The verdicts at the time were honest too: Mossip, Finlet and Pebblit passed; Spriglet and Shadeling passed weakly; Emberling did not, because its torso was still a rectangle.',
    ] },
];
