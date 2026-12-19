// Wildsign: The Making of a World — book content.
// STORY holds the 65 pages of Part One (book pages 4-68). A page with no `body`
// is planned in the map and not written yet; the renderer refuses to print it
// unless --allow-empty is passed.
// Line pages (book pages 69-151) are generated from GUIDE_LINES in the build.

export const CHAPTERS = [
  { n: 1, title: 'A Laptop in the Corner', page: 4, span: '4-9', kicker: 'Chapter One' },
  { n: 2, title: 'What the Game Is', page: 10, span: '10-16', kicker: 'Chapter Two' },
  { n: 3, title: 'The Art Fight', page: 17, span: '17-26', kicker: 'Chapter Three' },
  { n: 4, title: 'Battles and Feel', page: 27, span: '27-34', kicker: 'Chapter Four' },
  { n: 5, title: 'Catches, Shelves and Quiet Bugs', page: 35, span: '35-42', kicker: 'Chapter Five' },
  { n: 6, title: 'The Long Road', page: 43, span: '43-51', kicker: 'Chapter Six' },
  { n: 7, title: 'The Great Redraw', page: 52, span: '52-63', kicker: 'Chapter Seven' },
  { n: 8, title: 'How the Work Was Run', page: 64, span: '64-68', kicker: 'Chapter Eight' },
];

export const FRONT = {
  cover: {
    title: 'Wildsign',
    subtitle: 'The Making of a World',
    author: 'by ErrorSeib',
    credits: 'made with Buffy',
    sprites: ['spriglet', 'emberling', 'finlet'],
  },
  title: {
    kicker: 'A Vespera Chronicle',
    title: 'Wildsign',
    subtitle: 'The Making of a World',
    author: 'by ErrorSeib',
    credits: 'made with Buffy',
    note: 'How a valley, its people and its 151 creatures were made, with the complete field guide.',
    edition: 'First edition. Built from the 0.76.305 sources.',
  },
};

// kind: 'open' = chapter opener, 'story' = one idea on one page.
export const STORY = [
  // ---------- Chapter One: A Laptop in the Corner (p4-9) ----------
  { chapter: 1, kind: 'open', title: 'A Laptop in the Corner',
    lead: 'Wildsign was not made in a studio. It was made on an old Dell in the corner of a room, on two cores and a lot of patience. This is where the book begins: with the machine, the folder, and the first line of the game.' },
  { chapter: 1, kind: 'story', title: 'The old Dell',
    body: [
      'On 7 and 8 December 2026, an old Dell Latitude E5540 was turned into an always-on development box. It is not a fast machine: a two-core Intel i5 and 16 GB of memory. It was set up to stay on, with git, Node and VS Code, and the whole project lived there day and night.',
      'A two-core laptop changes how you work. You can run one heavy thing at a time. You learn to close what you are not using. A build that would be nothing on a new machine becomes a small event. Every pass of the work took this into account, and the habit stayed even when the machine was not the reason.',
      'The Dell is still the box the game is built on. Version 0.76.305 was put together here, twelve days after 0.76.9, with the same two cores doing the same patient work.',
    ] },
  { chapter: 1, kind: 'story', title: 'Cloned, forked, kept close',
    body: [
      'The project lives at ErrorSeib/wildsign. It was cloned and forked there, so every change has a home and a history. The git log is the honest record of this book. It starts on 26 November 2026, with two cloud imports and one big first commit: "WILDSIGN: GBA-spec pixel engine, 151-creature roster and Alder Hollow intro."',
      'Read that first commit again. The engine, the full roster and the opening place were already there on day one. What followed was not the invention of a game out of nothing. It was a run of December days that took an existing game and made it feel, look and play the way it should.',
      'Because the work is committed, nothing is lost when a pass ends. Every experiment has a hash. Every fix can be read back. When the creatures were redrawn, the old code was still in the repository, so the change from then to now is not a story someone remembers. It is a diff.',
    ] },
  { chapter: 1, kind: 'story', title: 'React, TypeScript, Vite, and Electron around them',
    body: [
      'Wildsign is a web game inside a desktop shell. The screens are written in TypeScript with React, bundled by Vite. Electron wraps the page so it opens like any other Windows program: a window, a title bar, a save on the local disk.',
      'That shape was chosen early and then defended. A browser game can be opened anywhere, but it cannot easily keep a save file, read the keyboard the way a game needs, or sit on a desktop beside other apps. Electron gave the project a local app without a rewrite.',
      'The stack did change once, on 8 December. Version 0.76.49 replaced React with Preact and cut the boot chunk by 129 kB. The change has its own title in the changelog. The laptop had two cores; every kilobyte of startup work had to be earned.',
    ] },
  { chapter: 1, kind: 'story', title: 'The game leaves the browser',
    body: [
      'One of the early changelog titles is "the game leaves the browser". That is the whole idea: Wildsign is a Windows program you install or run from a folder, not a tab.',
      'Building it makes two files. The installer, Setup, puts the game on the machine and writes the shortcuts. The portable exe runs from wherever it is put and keeps its save and logs beside itself. Both come out of the same Electron build, made by the package:win script from the same sources on the same laptop.',
      'Being a local app is why the Long Road is possible at all. The catch run happens in the real installed game, with real saves written to disk between passes. The same EXE a player gets is the one the work is tested on. By 0.76.305 the installer is 122,897,689 bytes and the portable exe is 111,918,543 bytes.',
    ] },
  { chapter: 1, kind: 'story', title: 'The names before the name',
    body: [
      'The changelog goes back further than the December dates. It holds about 398 versions, and the early ones carry other names and other moods. Version 0.11.0 is titled "Poketales: Undermon". Later come "the game leaves the browser", "the frame rate strikes back", "a little more Undertale in the turn", "a low-poly valley, 96-pixel creatures", "the wild can be spared" and "eight towns, eight sigils, one Provost".',
      'Read that list in order and you can watch the game decide what it is. A pixel engine with an Undertale streak. A valley of towns and sigils. Creatures that can be spared instead of only beaten. The name Wildsign settled over all of it, with the subtitle "A Vespera Chronicle" on the title screen.',
      'The book will come back to those earlier versions. For now, the important thing is that by December the game already had a long past. The twelve days were not a beginning from zero.',
    ] },

  // ---------- Chapter Two: What the Game Is (p10-16) ----------
  { chapter: 2, kind: 'open', title: 'What the Game Is',
    lead: 'Before the story of how it was made, one chapter for what it is: a valley, a field guide, and a road that keeps going after the credits.' },
  { chapter: 2, kind: 'story', title: 'Eight sigils, three keepers, and a road north',
    body: [
      'Wildsign is a creature-collecting role-playing game set in a valley. The title screen says what you are in for in one line: "Eight sigils, three keepers, and a road north." You begin in Alder Hollow, pick one of three starters, and walk out into the grass.',
      'Progress is measured in sigils. There are eight towns and eight sigils, and along the way you fight trainers and keepers in houses, on routes, in a foundry and on a moor. It is not an open world and never pretended to be one: it is a road with stops, and many of those stops have someone standing on them.',
      'The valley is also where the catch run happens. The Long Road this book returns to later is simply the same map, walked again with a field guide to fill.',
    ] },
  { chapter: 2, kind: 'story', title: 'A story that ends, and a road that does not',
    body: [
      'The main story runs through chapters to a set of credits. Passes in the log talk about "chapter one played to its end", "chapter two played to the end by hand", and a BOT run to credits. A chapter is finished when a person or a bot has played it from the first screen to the last, not when the code compiles.',
      'After the credits the game does not stop. The postgame is called the Long Road: harder trainers, higher levels, wild species that fill the last gaps in the guide, and a save that keeps going. Version 0.76.260 added "the postgame target, and a save that outlives the run". Version 0.76.290 added Long Road journal onboarding.',
      'That second road is where much of this book happens. The Long Road was built as a place for players to keep going. It became the place where the game was tested the hardest.',
    ],
    figure: { src: 'shots/ux/pass305-release-title.png', caption: 'The title screen of 0.76.305. Spriglet, Emberling and Finlet stand under the moon; the tagline names the journey.' } },
  { chapter: 2, kind: 'story', title: 'One hundred and fifty-five in the data, one hundred and fifty-one in the guide',
    body: [
      'The species data holds 155 creatures. The field guide numbers 151 of them, from 1 to 151, and they form 83 evolution lines: three-stage families, two-stage families, and species that do not evolve at all. The four outside the guide are keepers, marked in the data as legendary.',
      'Every species has a name, one or two types, base stats, a catch rate, a learnset and a field note. The notes are not decoration. They are the authority for how a creature looks and behaves, and the art has been corrected to match them more than once.',
      'The guide is the spine of the second half of this book. Pages 69 to 151 give each line one page, in guide order, with the final 0.76.305 sprite for every member, its number and types, and one line from its own field note.',
    ] },
  { chapter: 2, kind: 'story', title: 'Trainers, Wardens and aces',
    body: [
      'The game has 14 trainers, and they are not all the same kind of fight. Three kinds of rule got special attention in the changelog: the keeper fights, the Warden rules, and the rule for an ace.',
      'A Warden is a battle with a rule attached, proved in the engine rather than described in a document. Version 0.76.202 is titled "The Warden rules, proved in the engine", and 0.76.201 is "A rule for every Warden". An ace is a trainer\'s strongest creature, and the ace has its own rule: "The rules hold on every ace, and the audit keeps them true" (0.76.206), and "The band check reads the authored level, on every ace" (0.76.207).',
      'Those titles share a habit. A rule is not finished when it is written. It is finished when an audit checks every case, every ace and every route, and fails when one of them is wrong.',
    ] },
  { chapter: 2, kind: 'story', title: 'Act, spare, and the pair',
    body: [
      'Wildsign\'s battles owe as much to Undertale as to Pokémon. One early changelog title is "a little more Undertale in the turn", and another is "the wild can be spared". You can fight a creature the usual way, or you can use Act to soothe it, read it and spare it. Act moves come in pairs: one move opens a response in a wild creature and its partner closes the encounter.',
      'The feel of the turn was not left to chance. The Act system has its own checks: 1,691 of 1,691 act checks pass in the test suite. Spare, soothe and catch each write their own lines and play their own sounds.',
      'Pressing the timing meter at the right moment makes a hit cleaner; pressing it at the wrong moment makes a glancing hit. And after the battle is won or the creature is spared, the field guide records what you have seen and caught. Everything in the game points back to that little book.',
    ] },
  { chapter: 2, kind: 'story', title: 'Freeware, Windows first, no engine migration',
    body: [
      'Two decisions stayed fixed. Wildsign is freeware, and it is a Windows game first. The build is a local Electron app that installs with Setup or runs as a portable exe. There is no account, no store login, no server holding the save.',
      'The other decision is a refusal: no engine migration. It would have been reasonable to move the project into a game engine built for the job. The project did not. The stack of TypeScript, Vite and Electron was kept, and every problem that a different engine would have made easy was solved inside the stack that already existed.',
      'This is why the changelog reads the way it does. Camera, fog, frame budget, keyboard focus, the Windows installer: all of them were fixed in the code that shipped. The game is one thing, grown in one place. Nothing was thrown away to start again somewhere else.',
    ] },

  // ---------- Chapter Three: The Art Fight (p17-26) ----------
  { chapter: 3, kind: 'open', title: 'The Art Fight',
    lead: 'Every creature in Wildsign is pixels. Getting those pixels right took the longest argument of the project, and the most changes of mind. His first word on the art was no.' },
  { chapter: 3, kind: 'story', title: 'The first verdicts were no',
    body: [
      'The owner\'s verdict on the first art was no. Not once, but as a pattern. The changelog and the development log are full of version titles about the art being wrong: "the roster stops repeating itself", "the four weak at 1x fixed", "real shape changes: Breezlet a wisp with a tail", "Pipwing redrawn as a bird, Bubblit spiky with bubbles", "Chirpet, Fernick, Duskwisp and Cobblet get their own outlines".',
      'Each of those titles is a fix after someone looked at the sprite at its real size and saw that it did not read. Many were found at 1x, the size a player sees on a 1366 × 768 screen. A shape that looks fine at eight times its size can be a blob at one.',
      'Saying no was not a rejection of the work. It was the standard. The art was not accepted because it existed, or because it was finished. It was accepted only when the creature read.',
    ] },
  { chapter: 3, kind: 'story', title: 'They feel like AI pixel monsters',
    body: [
      'In the development log, Entry 59 for version 0.76.50 quotes the owner on the roster: "they feel like AI pixel monsters". The log agrees with him, and says why. Every species was assembled from the same parts, a plate, a spike, a cap, a glowing seam and a wedge jaw, so all 151 read as one toy in different colours.',
      'That was a method problem, not a paint problem. More rules would not fix it. So the method changed. Instead of building creatures out of parts, each new creature would start from a real animal: a squirrel, a badger cub, a minnow, a toad, a tortoise, a sparrow, a seal pup, an arctic hare. The first ten made this way were Spriglet, Emberling, Finlet, Coilit, Mossip, Pebblit, Fluffin, Bubblit, Snowlet and Shadeling.',
      'AI-looking art was not a style to argue about. It was rejected, and the way the art was made was rebuilt from the animal up.',
    ] },
  { chapter: 3, kind: 'story', title: 'More saturated colour with real shading',
    body: [
      'What he wanted was concrete: "more saturated colour with real shading". Not flat fills, not soft gradients, but colour with weight. The saturated body colour carries most of the form, with a pale belly or inner surface, one accent, and hard, deliberate steps between light and shadow.',
      'This became the palette rules. Each type has a ramp; shadows move toward the cool side of their own hue, highlights toward yellow. The code-drawn roster was pulled tight, from 1,160 unique colours at 0.76.20 down to 58 by the final code pass. When pre-drawn sprites came in, the intake script held them to a cap of 14 colours, with 18 allowed for creatures that glow.',
      'The demand for real shading is why the review counts colour. The 0.76.305 review measured every sprite: the smallest count was 12 colours, the median 16, the largest 18. A creature with too few colours reads as a flat sticker, and a flat sticker is not a Wildsign creature.',
    ],
    quote: 'more saturated colour with real shading' },
  { chapter: 3, kind: 'story', title: 'The look he named',
    body: [
      'He named the look with reference points, not adjectives: the Pokémon of Generation IV, Undertale and Deltarune, Coromon, Eastward and Sea of Stars. Those are games with clear, readable sprites, saturated jewel colour, and a turn of story that is warmer and stranger than a straight battler.',
      'The references were a measuring stick, not a style to copy. The development log records that the boards showed mostly environments, so the work took the creatures that sat large enough to read: the Sea of Stars coral creature, the Monster Sanctuary party line, the Cassette Beasts creatures. Those carried the rules for a while: three tones, one ink outline, detail on the head, gaps between clumps.',
      'The dreamcore mood was approved separately, in the places and the light. The creatures stayed bright and readable. The world around them did the dreaming.',
    ] },
  { chapter: 3, kind: 'story', title: 'Start with the animal',
    body: [
      'Entry 59 lists the animals the ten rebuilt creatures came from. Spriglet is a squirrel sitting up. Emberling is a badger cub with its nose in the ash. Finlet is a minnow. Coilit is a grass snake. Mossip is a toad. Pebblit is a tortoise. Fluffin is a sparrow. Bubblit is a seal pup. Snowlet is an arctic hare. Shadeling is a cat in a doorway\'s shadow.',
      'Each of those ten got one closed body, a head with the eye where that animal\'s eye sits, feet on the ground line, and two ink tones checked at 1x. The head was drawn first and the body built around it.',
      'Wildsign still has creatures that are not real animals, and the field notes say so. The point was not to make a nature documentary. It was to give each creature a body that could exist, so a player could look at it and think "that is a toad" before reading a single word.',
    ] },
  { chapter: 3, kind: 'story', title: 'Hand-drawn, never HD',
    body: [
      'The creatures are drawn in pixels, on a fixed grid, by hand or by a hand-written recipe. They are never HD illustrations, and never smooth vector art with a pixel filter laid over it. A Wildsign sprite is a small piece of pixel work with one ink outline, three tones, and detail placed where it reads.',
      'The rule is not a dislike of big art. It is that the game shows creatures in a small box next to a small character in a 1366 × 768 world. A sprite has to look right at the size it is used. When a creature was weak at 1x it was fixed, even if it looked fine enlarged. "The four weak at 1x fixed" is a real changelog title (0.76.274).',
      'The instruction for the pre-drawn work was equally plain: genuine new sprites, not recolours, drawn in the same pixels as the rest of the guide. Chapter Seven tells that story in full.',
    ] },
  { chapter: 3, kind: 'story', title: 'A body written as code',
    body: [
      'For most of the game\'s life every creature was procedural: no PNG in the repository. The grid was computed by creatureGrid() in src/game/creatureArt.ts, from a body plan (quad, biped, serpent, avian, blob or insect), a palette derived from the type, and a set of detail calls. The sprite was drawn into a 96-pixel box, and the body filled more of it as the drawing improved: drawn height went from 66 pixels to 90 of the 96 in version 0.76.52.',
      'The code drew in stages. First the face: a six-pixel eye with white, pupil, highlight and brow, the head two-fifths of the body. Then the body with shoulder, waist and hip, the tail and legs as separate clumps with ink between them. Then one lighter pixel of rim light along the top-left contour.',
      'Writing a creature as code made attack, hurt and faint frames possible for every species without extra drawings. It also set the limits. A code-drawn creature can only be as good as the shapes a program can describe, and some animals needed a hand instead.',
    ] },
  { chapter: 3, kind: 'story', title: 'About fourteen colours, a box of 64',
    body: [
      'A Wildsign sprite is 64 × 64 pixels. In the code-drawn era the creature was built in a 96-pixel buffer and placed into that 64-pixel grid. The colours stayed close to fourteen: the intake script that brought pre-drawn art into the game enforced a cap of 14, with 18 allowed for creatures with a glow.',
      'The number is a discipline, not a limit for its own sake. Fewer colours force clear shapes. Fourteen tones are enough for a saturated body with three or four steps of shading, a pale underside and one accent, and not enough to hide a weak drawing behind detail.',
      'At 1x the sprite is the size of a fingernail on the laptop screen. Everything a player learns about a creature, its type, its mood, whether it is a threat or a friend, has to arrive in 64 pixels square. The last 83 pages of this book show every one of them.',
    ] },
  { chapter: 3, kind: 'story', title: 'Whoa, cool, it evolved',
    body: [
      'His rule for evolutions was exact: "diffrent enough that players go whoa cool it evolved!!" A grown form is not a bigger copy. It is a new body. Spriglet the squirrel becomes Thistlevine, with thorns grown into a collar at the shoulders. Mossip the toad becomes a heavier thing that keeps the wet.',
      'The code followed the same rule. Body plans changed at evolution. Stage one was round and big-headed; stage two was taller with one new feature; in stage three the feature became the body\'s mass. When two stages still looked too alike, the changelog says so and the sprite was redrawn.',
      'By 0.76.304 this was checked by shape. Silhouettes are compared pairwise; pairs that were too close were opened one by one with real changes, not nudges. The final check measured every silhouette in the roster and every colour count. The field guide in Part Two shows the result.',
    ],
    quote: 'diffrent enough that players go whoa cool it evolved!!' },

  // ---------- Chapter Four: Battles and Feel (p27-34) ----------
  { chapter: 4, kind: 'open', title: 'Battles and Feel',
    lead: 'A creature can look right and still feel wrong in your hands. The battle screen went through an audit, a set of measured fixes, four fun passes, and one merge.' },
  { chapter: 4, kind: 'story', title: 'The battle answers the press',
    body: [
      'The battles were aimed at three feelings: the clear turn of a Pokémon battle, the readable numbers of Coromon, and the personal turn of Undertale, where you can talk to the thing in front of you before you fight it. Wildsign\'s battle has Fight, Act, Bag, Party and Mercy. You can weaken, catch, spare or soothe.',
      'The biggest feel change landed as 0.76.159, "The battle answers the press", merged on 11 December 2026 in commit a27e7c2. Its title says what was wrong before. A press of a key should be answered by the game at once, and the battle had moments where the press went in and nothing answered.',
      'The audit behind it is in docs/FEEL.md, and its opening line is a rule for the whole project: "measured, not vibed". The next pages follow what it found.',
    ] },
  { chapter: 4, kind: 'story', title: 'The dreamcore atmosphere he approved',
    body: [
      'Places in Wildsign have weather, fog, night light and a dreamlike quiet that the owner approved as the dreamcore atmosphere. The mood is not a filter laid over the whole screen. It lives in single things: a ring of fog around the edge of a map, a stone row on the bay, a moon over dark mountains on the title screen, the look of a lit window at night.',
      'The fog shows how the mood is kept honest. "One fog ring" (0.76.229) and "Rim fog, a stone row on the bay, and one line said once" (0.76.228) are changelog titles. The performance gate checks the fog by pixel: corners 16.6% fog, middle 0.0%, PASS. Atmosphere is allowed to cost frames only if the budget says yes.',
      'The dream is in the world. The creatures are the bright, awake things that walk through it.',
    ] },
  { chapter: 4, kind: 'story', title: 'Measured, not vibed',
    body: [
      'docs/FEEL.md is an audit of feel with numbers, measured on the minimum-spec laptop: i5-4200U, Intel HD 4400, 1366 × 768, Chromium. An in-page probe recorded performance.now() at the real keydown and again at the first frame the screen changed.',
      'What it measured: walking answered in 7 to 12 ms, a strike in 2.7 ms, the timing meter in 20.7 ms. There was no latency bug. The problems were elsewhere. One battle exchange took five full seconds with no way to skip it. The timing bar drew a bright band 40 ms wider than the band it actually scored, so a stop that looked perfect counted only as good. Perfect and good printed the same sentence. A miss answered in one channel out of four: text. And a hit did not stop the frame.',
      'None of that needed a new battle. It needed someone to measure what the player sees, and then fix the gaps.',
    ] },
  { chapter: 4, kind: 'story', title: 'A hit stops the picture',
    body: [
      'The fixes from 0.76.23 and the feel passes are small on paper and large in the hand. A damaging hit now stops the frame for 55 milliseconds and jolts the camera by 4 pixels for four frames. A miss makes the defender hop back 12 pixels in 0.32 s and plays its own dull tone, so a miss answers in text, sound and motion instead of text alone. Every battle line can be advanced by pressing confirm or cancel, which cut one exchange from about 4.99 s to 1.10 s for an impatient player, with no line lost.',
      'The timing bar now draws the window it scores: 158 ms drawn against 161 ms scored. A good stop says "Good timing. The hit lands true." A perfect stop keeps its old line. Five taste calls were made once and shipped as single constants that can be reversed one at a time.',
      'The audit found one more bug by doing the work. Any animated transform on the player\'s sprite wiped out its mirrored direction, so a struck creature turned around mid-hit. It was fixed.',
    ] },
  { chapter: 4, kind: 'story', title: 'The four fun passes' },
  { chapter: 4, kind: 'story', title: 'Merged: a27e7c2' },
  { chapter: 4, kind: 'story', title: 'One constant each' },

  // ---------- Chapter Five: Catches, Shelves and Quiet Bugs (p35-42) ----------
  { chapter: 5, kind: 'open', title: 'Catches, Shelves and Quiet Bugs',
    lead: 'Between the big fights there is the ordinary work: a catch that must not trap the game, a shop that must remember a shelf, a save that must survive a close.' },
  { chapter: 5, kind: 'story', title: 'The catch, and the bugs in it' },
  { chapter: 5, kind: 'story', title: 'Shop shelves and the shop\'s own name' },
  { chapter: 5, kind: 'story', title: 'Saved at once' },
  { chapter: 5, kind: 'story', title: 'Postgame trainers track the party' },
  { chapter: 5, kind: 'story', title: 'Anti-regression checks' },
  { chapter: 5, kind: 'story', title: 'The people and the props' },
  { chapter: 5, kind: 'story', title: 'Borrowed base shapes, credited' },

  // ---------- Chapter Six: The Long Road (p43-51) ----------
  { chapter: 6, kind: 'open', title: 'The Long Road',
    lead: 'A 151-species catch run, played by hand through the real installed game, over nine days of passes. It was not a test script. It was a person with a keyboard and a field guide to fill.' },
  { chapter: 6, kind: 'story', title: 'What the Long Road is' },
  { chapter: 6, kind: 'story', title: 'Nine days of passes' },
  { chapter: 6, kind: 'story', title: '93 of 151' },
  { chapter: 6, kind: 'story', title: 'The camera fault' },
  { chapter: 6, kind: 'story', title: 'The Slagmoor door' },
  { chapter: 6, kind: 'story', title: 'Eight of eight sigils' },
  { chapter: 6, kind: 'story', title: 'Keep going' },
  { chapter: 6, kind: 'story', title: 'What the Long Road found' },

  // ---------- Chapter Seven: The Great Redraw (p52-63) ----------
  { chapter: 7, kind: 'open', title: 'The Great Redraw',
    lead: 'His words were "if we need 105 make all 105". One hundred and five old code-drawn sprites were replaced with genuine new drawings in seven passes: 0.76.298 to 0.76.304.' },
  { chapter: 7, kind: 'story', title: '105: the count and the decision' },
  { chapter: 7, kind: 'story', title: 'Pass 1: ten' },
  { chapter: 7, kind: 'story', title: 'Pass 2: fourteen' },
  { chapter: 7, kind: 'story', title: 'Pass 3: sixteen' },
  { chapter: 7, kind: 'story', title: 'Pass 4: sixteen' },
  { chapter: 7, kind: 'story', title: 'Pass 5: sixteen, and Wildsign' },
  { chapter: 7, kind: 'story', title: 'Pass 6: the skipped low-count sprites' },
  { chapter: 7, kind: 'story', title: 'Pass 7: the last seventeen' },
  { chapter: 7, kind: 'story', title: 'Not just recoloring' },
  { chapter: 7, kind: 'story', title: 'Go back over each one, once' },
  { chapter: 7, kind: 'story', title: 'The all-151 review: 143 kept, 8 redrawn' },

  // ---------- Chapter Eight: How the Work Was Run (p64-68) ----------
  { chapter: 8, kind: 'open', title: 'How the Work Was Run',
    lead: 'The rules of the workshop were as deliberate as the rules of the art: a pass with an end, a handoff before it, one chat at a time, and a build on the Desktop at every milestone.' },
  { chapter: 8, kind: 'story', title: 'Passes under 110 minutes' },
  { chapter: 8, kind: 'story', title: 'One chat at a time' },
  { chapter: 8, kind: 'story', title: 'Mirrored to the desktop build' },
  { chapter: 8, kind: 'story', title: '0.76.305 on the Desktop' },
];

if (STORY.length !== 65) throw new Error('STORY must hold 65 pages, has ' + STORY.length);
