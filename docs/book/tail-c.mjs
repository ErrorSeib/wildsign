// Part One pages 64-68: Chapter Eight (How the Work Was Run).
// Book pages: story entry index 60..64 (page 64..68).
export const C = [
  { chapter: 8, kind: 'open', title: 'How the Work Was Run',
    lead: 'The rules of the workshop were as deliberate as the rules of the art: a pass with an end, a handoff before it, one chat at a time, and a build on the Desktop at every milestone.' },
  { chapter: 8, kind: 'story', title: 'Passes under 110 minutes',
    body: [
      'The work was done in passes, and a pass has a hard shape. It aims at one job, works for less than 110 minutes, stops in time, saves its files and commits them. HANDOFF.md is the baton: each pass opens a new block at the top with the start state, what was done, the gates, the logs and the stop state. The file is 5,142 lines long because every pass left its block there.',
      'A handoff has to be specific enough that the next pass does not have to work anything out again. A Long Road block names the tile the save stands on, the money, the caught and seen counts, the devices in the bag and the next grass patch. A code pass names the version, the commit, the gate run and the log file.',
      'Pass 102 took 75 minutes 34 seconds. Pass 79 took 101 minutes 20 seconds. Pass 97 took 69 minutes 27 seconds. The limit is not a suggestion; it is what keeps a long project steady on a small machine and in a single day of work.',
    ] },
  { chapter: 8, kind: 'story', title: 'One chat at a time',
    body: [
      'The laptop has two cores, so the work runs one heavy thing at a time. The owner made that a rule in his own words: "kool just jump back on it when it works dont do too many chats only 1 or 2 at a time at most".',
      'One chat means one running job: one build, one gate run, one pass. Two builds at once on two cores slow each other and blur which one broke. A pass also finishes cleanly before the next starts, so the save and the handoff always match the git tree.',
      'Keep going, but not all at once. Those two lines, read together, are the whole operating manual of the project in December.',
    ],
    quote: 'kool just jump back on it when it works dont do too many chats only 1 or 2 at a time at most' },
  { chapter: 8, kind: 'story', title: 'Mirrored to the desktop build',
    body: [
      'At each milestone the game was packed for Windows with npm run package:win. That makes two files: Setup, the installer, and Portable, the exe that runs from a folder. Both were copied with a README to a release folder on C:\\work\\release and to a folder on the Desktop named with the version, such as Wildsign release 0.76.305.',
      'The copies were checked, not assumed. The SHA-256 hash of each file was compared between the two folders. The installed game was launched, the diagnostic log read for its boot version, Continue clicked, the save checked, and the app closed. Where a fix was about saving, like the mender heal in 0.76.294, the check was done by hand on the installed exe.',
      'The Desktop held one release folder at a time; the older 0.76.297 folder was moved to C:\\work\\desktop-archive when 0.76.305 arrived. A build is a milestone only when it stands on the Desktop and opens.',
    ] },
  { chapter: 8, kind: 'story', title: '0.76.305 on the Desktop',
    body: [
      'The current build is 0.76.305. The Setup installer is 122,897,689 bytes with SHA-256 389b43e6...7438; the Portable exe is 111,918,543 bytes with SHA-256 081f857b...19f5. The zip in the repo\'s release/desktop folder is 154,961,402 bytes. The first installer of December was 0.76.297; 0.76.305 replaces it on the Desktop.',
      'The install was run over the existing C:\\work\\release\\pass64-installed copy and came out as Wildsign.exe 0.76.305.0. The shortcuts on the Desktop and Start menu point at it. When it was launched, the diagnostic log showed boot version=0.76.305, the title screen offered CONTINUE, and one click on CONTINUE opened Cairn Hollow.',
      'The save held: 8 of 8 sigils, 93 of 151 caught, 57,955 in money, a party at Lv.45 to 48. That is the whole state of the book\'s first half in one file on one disk: the last build of the redraw, standing in the same save as the Long Road.',
    ] },
];
