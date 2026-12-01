import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { actsFor, EFFECTS, MERCY_CALM } from '../../src/game/act';
import { STARTER_LEVEL } from '../../src/game/creature';
import { movesFor, speciesByName } from '../../src/game/creatures';
import { MOVES } from '../../src/game/moves';
import { TYPES, typeMult } from '../../src/game/types';
import { blockedAt, START_POS, zoneOf } from '../../src/game/zones';

// Widen these selections as the native scenes gain support for more content.
const selection = [
  { name: 'Spriglet', level: STARTER_LEVEL },
  { name: 'Crabble', level: 5 },
];
const zones = ['alder_hollow', 'millrace_path'].map((id) => {
  const zone = zoneOf(id);
  return {
    ...zone,
    walkable: zone.tiles.map((row, y) =>
      Array.from(row, (_, x) => blockedAt(zone, x, y) ? '0' : '1').join(''),
    ),
  };
});
const species = selection.map(({ name, level }) => {
  const definition = speciesByName(name);
  if (definition.name !== name) throw new Error(`Unknown species ${name}`);
  return {
    ...definition,
    level,
    equipped: movesFor(definition, level).map((entry) => entry.moveId),
    acts: actsFor(definition),
  };
});
const moveIds = new Set(species.flatMap((definition) =>
  definition.learnset.map((entry) => entry.moveId),
));
const snapshot = {
  schema: 1,
  source: {
    release: 'v0.76.8',
    commit: execFileSync('git', ['rev-parse', 'v0.76.8'], {encoding: 'utf8'}).trim(),
    contentCommit: execFileSync('git', ['log', '-1', '--format=%H', '--', 'src/game'], {
      encoding: 'utf8',
    }).trim(),
  },
  start: START_POS,
  zones,
  species,
  moves: Object.fromEntries([...moveIds].sort().map((id) => [id, MOVES[id]])),
  typeChart: Object.fromEntries(TYPES.map((attack) => [
    attack, Object.fromEntries(TYPES.map((defend) => [defend, typeMult(attack, defend)])),
  ])),
  actEffects: EFFECTS,
  mercyCalm: MERCY_CALM,
};
writeFileSync('godot/content/legacy_slice.json', JSON.stringify(snapshot, null, 2) + '\n');
