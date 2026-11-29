// One-shot applier: BL-006 batch two, the standable-tile rule, the changelog audit.
import { readFileSync, writeFileSync } from 'node:fs';

const AUDIT_RULE = `// ------------------------------------------------- stages must actually differ
//
// A family note can only ever describe the family, so BL-006 asks for one note
// per stage. Distinct strings are not enough: "A young thrush. It is small."
// followed by "An adult thrush. It is large." passes a duplicate check and
// tells the player nothing. So the notes are compared as bags of content words
// after stage vocabulary is removed, and two stages of one family may not read
// as the same sentence with the stage word swapped (BL-006).
const STAGE_WORDS = new Set([
  'hatchling', 'fledgling', 'juvenile', 'adult', 'elder', 'young', 'old', 'baby',
  'mature', 'final', 'first', 'second', 'third', 'stage', 'form', 'forms',
  'evolved', 'evolution', 'grown', 'newborn', 'larval', 'pupal', 'elderly',
]);
const NOTE_STOP = new Set([
  'a', 'an', 'the', 'it', 'its', 'is', 'are', 'was', 'were', 'has', 'have',
  'had', 'with', 'and', 'of', 'to', 'in', 'on', 'at', 'for', 'from', 'that',
  'this', 'when', 'but', 'not', 'as', 'by', 'like', 'than', 'then', 'so',
  'up', 'out', 'off', 'over', 'into', 'under', 'about', 'their', 'they',
  'them', 'you', 'your', 'one', 'once', 'every', 'any', 'all', 'more', 'most',
  'no', 'if', 'or', 'because', 'while', 'which', 'who', 'what', 'where',
  'how', 'very', 'just', 'still', 'only', 'own', 'same', 'other', 'another',
  'there', 'here', 'now', 'until', 'before', 'after', 'does', 'can', 'will',
]);
const noteWords = (line: string): Set<string> =>
  new Set(
    line
      .toLowerCase()
      .replace(/[^a-z\\s]/g, ' ')
      .split(/\\s+/)
      .filter((word) => word.length > 2 && !STAGE_WORDS.has(word) && !NOTE_STOP.has(word)),
  );
const sharedWords = (left: Set<string>, right: Set<string>): number => {
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  return shared / Math.max(1, Math.min(left.size, right.size));
};

for (const base of AUTHORED_STAGE_FAMILIES) {
  const familyOf = SPECIES_BY_NAME[base];
  if (!familyOf) continue;
  const family = SPECIES.filter((sp) => sp.line === familyOf.line);
  for (let i = 0; i < family.length; i += 1) {
    for (let j = i + 1; j < family.length; j += 1) {
      const left = family[i];
      const right = family[j];
      if (left.flavor.trim() === right.flavor.trim()) {
        fail(`field note: ${base} stages ${left.name}/${right.name} are byte-identical (BL-006)`);
        continue;
      }
      const shared = sharedWords(noteWords(left.flavor), noteWords(right.flavor));
      if (shared >= 0.6) {
        fail(
          `field note: ${base} ${left.name}/${right.name} differ only by stage words ` +
            `(${Math.round(shared * 100)}% shared content) (BL-006)`,
        );
      }
    }
  }
}

/** The number of families with one authored note per stage. It can only grow. */
const STAGED_FAMILY_FLOOR = 30;
if (AUTHORED_STAGE_FAMILIES.length < STAGED_FAMILY_FLOOR) {
  fail(
    `field note: ${AUTHORED_STAGE_FAMILIES.length} fully staged, ` +
      `the floor is ${STAGED_FAMILY_FLOOR} (BL-006)`,
  );
}`;

const STANDABLE = `/**
 * "A player can be *standing* here", which is not the same as "not blocked".
 *
 * A ledge ('v') is hopped over, never stood on: the store refuses the upward
 * step onto it and lands you below. So a tile in front of a door or an object is
 * only a real approach when it is standable, not merely unblocked — asking that
 * question with \`blockedAt\` alone counted a one-way hop as an unreachable
 * approach and reported a sealed object that a player walks up to from the
 * north. The sweep asks this instead.
 */
export function standableAt(
  zone: Zone,
  x: number,
  y: number,
  taken?: ReadonlySet<string>,
): boolean {
  return !blockedAt(zone, x, y, taken) && tileAt(zone, x, y) !== 'v';
}`;

const edits = [];
const edit = (path, from, to, label) => edits.push({ path, from, to, label });

const stage = (notes) => `    stages: [\n${notes.map((n) => `      '${n}'`).join(',\n')},\n    ] },`;
const families = {
  'Sings a note that the whole flock answers at once.': [
    'A stub-tailed squab with a gape wide enough to see down. It sings at the ceiling because the ceiling cannot leave.',
    'Its flight feathers have come in slate-blue and one wing stays half-open, counting time. It answers any sound with a louder one.',
    'A storm-front with a beak. The plumes along its back stand up before thunder does, and the whole flock sings one note.',
  ],
  'Hunts by dropping pebbles on things it dislikes.': [
    'A downy chick that carries a pebble bigger than its head. It has not decided whether the pebble is a tool or a friend.',
    'Hooked talons, a flat grey face, and a habit of hovering with a stone in each foot. It drops one to see what runs.',
    'A cliff-shouldered hunter with a crest of upright slate. It hunts by dropping the whole weight of the moor on what it dislikes.',
  ],
  'Drawn to lantern light, and to whoever is holding the lantern.': [
    'A thumb-sized grub with wings folded like an unopened letter. It follows any lantern, including the ones it should not.',
    'Six feet of grey wing dust that makes no sound at all. It lands on lantern light and drinks the glare until the wick gives out.',
  ],
  'Rides thermals for days without once touching ground.': [
    'A jelly bell the size of a fist that has never touched ground. It steers by sneezing.',
    'A wide pale sail with trailing tendrils that taste the weather. It sleeps in the jet stream for weeks and wakes up somewhere else.',
  ],
  'Its wake is hot enough to curl the leaves behind it.': [
    'A long-tailed chick with soot on its beak. It practices diving at leaves and misses with great confidence.',
    'Its tail streams sparks when it stoops, and the grass under its flight path curls up brown behind it.',
  ],
  'A dog-shaped cloud that barks in thunder.': [
    'A puff of cold cloud shaped like a puppy, with thunder in its chest it has not learned to use. It barks indoors.',
    'Fog pours off its shoulders and its bark arrives before it does. It herds weather across the moor like sheep.',
  ],
  'Punches the ground until it finds something interesting.': [
    'A knuckle-sized lump of grit with two arms and a grudge. It punches gravel until the gravel gives up.',
    'Its fists have set into flat slabs and its back is a ridge of loose shale. It boxes the air between steps.',
    'A walking outcrop with a furnace seam down its chest. It tests the ground by hitting it, and the ground usually fails.',
  ],
  'Strikes itself for sparks when it is bored.': [
    'A chip of flint with a chipped tooth. When it is bored it strikes its own elbow and watches the spark fall.',
    'Its forearms have grown into long sparking blades. It walks with them crossed, and the air smells of a struck match.',
  ],
};
for (const [flavor, notes] of Object.entries(families)) {
  edit('src/game/creatures.ts', `    flavor: '${flavor}' },`, stage(notes), `creatures ${flavor.slice(0, 24)}`);
}

edit(
  'scripts/content-audit.ts',
  "  'Gulpip',\n];",
  "  'Gulpip',\n  'Chirpet',\n  'Pipwing',\n  'Mothlet',\n  'Driftling',\n  'Swifttail',\n  'Cloudpup',\n  'Gritling',\n  'Flintlet',\n];",
  'audit families',
);
edit(
  'scripts/content-audit.ts',
  `        \`(\${shared.map((sp) => sp.name).join(', ')}) (BL-006)\`,\n    );\n  }\n}`,
  `        \`(\${shared.map((sp) => sp.name).join(', ')}) (BL-006)\`,\n    );\n  }\n}\n\n${AUDIT_RULE}`,
  'audit stage rule',
);

edit(
  'src/game/zones.ts',
  `): boolean {\n  return (\n    !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y) || !!objectAt(zone, x, y, taken)\n  );\n}`,
  `): boolean {\n  return (\n    !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y) || !!objectAt(zone, x, y, taken)\n  );\n}\n\n${STANDABLE}`,
  'zones standableAt',
);

edit(
  'scripts/playthrough.ts',
  "import { ZONES, START_POS, WALKABLE, blockedAt, tileAt } from '../src/game/zones';",
  "import { ZONES, START_POS, WALKABLE, blockedAt, standableAt, tileAt } from '../src/game/zones';",
  'playthrough import',
);
edit(
  'scripts/playthrough.ts',
  '        const y = warp.y + dy;\n        if (blockedAt(zone, x, y)) continue;',
  '        const y = warp.y + dy;\n        if (!standableAt(zone, x, y)) continue;',
  'playthrough door approach',
);
edit(
  'scripts/playthrough.ts',
  '        const y = object.y + dy;\n        if (blockedAt(zone, x, y)) continue;',
  '        const y = object.y + dy;\n        if (!standableAt(zone, x, y)) continue;',
  'playthrough object approach',
);

const touched = new Map();
for (const e of edits) {
  const source = touched.get(e.path) ?? readFileSync(e.path, 'utf8');
  const count = source.split(e.from).length - 1;
  if (count !== 1) {
    console.error(`anchor "${e.label}" matched ${count} times in ${e.path}; nothing written.`);
    process.exit(1);
  }
  touched.set(e.path, source.replace(e.from, e.to));
}
for (const [path, content] of touched) writeFileSync(path, content);
console.log(`applied ${edits.length} edits to ${touched.size} files`);
