import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ZONES, START_ZONE, START_POS, WALKABLE, blockedAt, trainerClassOf, TrainerDef } from '../src/game/zones';
import { HUB_DOORS, HUB_INTERIOR_IDS, HUB_ROOM_SPECS } from '../src/game/interiors';
import { ITEMS } from '../src/game/items';
import { shelvesForShop, stockForShop } from '../src/game/shopStock';
import { WARDEN_RULES } from '../src/game/wardenRule';
import { TARGET_PEAK } from '../src/game/campaign';
import { SKIP_GENERATED } from '../src/game/creatureArt';
import { ACE_RULE_IDS, AUTHORED_ZONES, NEW_ROUTE_IDS, ZONE_POOL_OVERRIDE } from '../src/game/zones';
import type { Zone } from '../src/game/zones';
import { SPECIES, SPECIES_BY_NAME, DEX_COUNT } from '../src/game/creatures';
import { MOVES } from '../src/game/moves';
import { actOptionsFor, actReaction } from '../src/game/acts';
import type { ActDef, EffectId } from '../src/game/act';
import { EFFECTS, MERCY_CALM, actSource, actsFor, authoredActSpecies, spareCalm } from '../src/game/act';

/**
 * Families whose stages each have their own note (BL-006).
 *
 * Kept as an explicit list so a batch that gets reverted is caught, and
extended as the work lands family by family. Listing the base species keeps
this independent of ids and of the order families appear in `creatures.ts`.
 */
const AUTHORED_STAGE_FAMILIES = [
  'Spriglet',
  'Emberling',
  'Finlet',
  'Kitewing',
  'Zaplet',
  'Shadeling',
  'Mossip',
  'Fluffin',
  'Pebblit',
  'Coalit',
  'Crabble',
  'Bubblit',
  'Cobblet',
  'Fernick',
  'Acorny',
  'Vinesque',
  'Petalpuff',
  'Stalklet',
  'Rootling',
  'Eelip',
  'Gulpip',
  'Chirpet',
  'Pipwing',
  'Mothlet',
  'Driftling',
  'Swifttail',
  'Cloudpup',
  'Gritling',
  'Flintlet',
  'Rayfin',
  'Coralit',
  'Puddlet',
  'Wickling',
  'Ashling',
  'Marlbug',
  'Quarrycub',
  'Staticub',
  'Sootling',
  'Kindlet',
  'Charco',
  'Gneissel',
  'Coilit',
  'Battic',
  'Pylonlet',
  'Joulet',
  'Snowlet',
  'Icikle',
  'Flurrit',
  'Chillbug',
  'Frostcub',
  'Hollowling',
  'Veilpup',
  'Dimmoth',
];

const failures: string[] = [];
const fail = (message: string) => failures.push(message);

const byId = new Map(SPECIES.map((sp) => [sp.id, sp]));
const keepers = SPECIES.filter((sp) => sp.legendary);

if (DEX_COUNT !== 151) fail(`roster: expected 151 field-guide species, found ${DEX_COUNT}`);
if (keepers.length !== 4) fail(`roster: expected 4 keepers, found ${keepers.length}`);
if (SPECIES.length !== 155) fail(`roster: expected 155 total, found ${SPECIES.length}`);

SPECIES.forEach((sp, index) => {
  if (sp.id !== index + 1) fail(`roster: ${sp.name} has id ${sp.id} at index ${index}`);
});

// ---------------------------------------------------------------- field notes
const noteOwner = new Map<string, { name: string; line: number }>();
for (const sp of SPECIES) {
  const note = sp.flavor.trim();
  if (!note) {
    fail(`field note: ${sp.name} is empty (BL-001)`);
    continue;
  }
  if (note.length < 24) fail(`field note: ${sp.name} is only ${note.length} characters (BL-002)`);
  if (!/[.!?]$/.test(note)) fail(`field note: ${sp.name} does not end in punctuation`);
  const seen = noteOwner.get(note);
  if (!seen) {
    noteOwner.set(note, { name: sp.name, line: sp.line });
  } else if (seen.line !== sp.line) {
    fail(`field note: ${sp.name} reuses ${seen.name}'s line verbatim (BL-002)`);
  }
}

for (const base of AUTHORED_STAGE_FAMILIES) {
  const anchor = SPECIES_BY_NAME[base];
  if (!anchor) {
    fail(`field note: ${base} is not in the roster`);
    continue;
  }
  const family = SPECIES.filter((sp) => sp.line === anchor.line);
  const notes = new Set(family.map((sp) => sp.flavor.trim()));
  if (notes.size !== family.length) {
    const shared = family.filter(
      (sp) => family.filter((other) => other.flavor.trim() === sp.flavor.trim()).length > 1,
    );
    fail(
      `field note: ${base} family still shares a note ` +
        `(${shared.map((sp) => sp.name).join(', ')}) (BL-006)`,
    );
  }
}

// A family note describes the family, so two stages that read as the same
// sentence with only the stage word swapped tell the player nothing (BL-006).
const STAGE_WORDS = new Set(
  ('hatchling fledgling juvenile adult elder young old baby mature final first ' +
    'second third stage form evolved grown newborn larval pupal elderly').split(' '),
);
const contentWords = (line: string): Set<string> =>
  new Set(
    line
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 3 && !STAGE_WORDS.has(word)),
  );
const sharedContent = (left: Set<string>, right: Set<string>): number => {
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
      const shared = sharedContent(contentWords(left.flavor), contentWords(right.flavor));
      if (shared >= 0.6) {
        fail(
          `field note: ${base} ${left.name}/${right.name} differ only by stage words ` +
            `(${Math.round(shared * 100)}% shared content) (BL-006)`,
        );
      }
    }
  }
}

/** Families with one authored note per stage. Coverage can grow; not shrink. */
const STAGED_FAMILY_FLOOR = 53;
if (AUTHORED_STAGE_FAMILIES.length < STAGED_FAMILY_FLOOR) {
  fail(
    `field note: ${AUTHORED_STAGE_FAMILIES.length} fully staged, ` +
      `the floor is ${STAGED_FAMILY_FLOOR} (BL-006)`,
  );
}

// Count how many species still lean on their family's note, so the next batch
// has a number to move instead of an impression.
const notesByLine = new Map<number, string[]>();
for (const sp of SPECIES) {
  if (sp.legendary) continue;
  const notes = notesByLine.get(sp.line) ?? [];
  notes.push(sp.flavor.trim());
  notesByLine.set(sp.line, notes);
}
let sharedStageNotes = 0;
for (const notes of notesByLine.values()) {
  const counts = new Map<string, number>();
  for (const note of notes) counts.set(note, (counts.get(note) ?? 0) + 1);
  for (const note of notes) if ((counts.get(note) ?? 0) > 1) sharedStageNotes++;
}

// ---------------------------------------------------------------- learnsets
for (const sp of SPECIES) {
  if (!sp.learnset.length) {
    fail(`learnset: ${sp.name} learns nothing`);
    continue;
  }
  let previous = 0;
  for (const entry of sp.learnset) {
    if (entry.level < 1 || entry.level > 100) {
      fail(`learnset: ${sp.name} has a move at level ${entry.level}`);
    }
    if (entry.level < previous) {
      fail(`learnset: ${sp.name} is not ordered (${entry.level} after ${previous})`);
    }
    previous = entry.level;
    if (!MOVES[entry.moveId]) fail(`learnset: ${sp.name} references unknown move ${entry.moveId}`);
  }
  if (sp.learnset.length < 6) {
    fail(`learnset: ${sp.name} only ever learns ${sp.learnset.length} moves`);
  }
}

// ---------------------------------------------------------------- evolution
for (const sp of SPECIES) {
  if (sp.evolvesAt === undefined) {
    if (sp.evoInto !== undefined) fail(`evolution: ${sp.name} has a target but no level`);
    continue;
  }
  if (sp.evoInto === undefined) {
    fail(`evolution: ${sp.name} evolves at ${sp.evolvesAt} into nothing`);
    continue;
  }
  const next = byId.get(sp.evoInto);
  if (!next) {
    fail(`evolution: ${sp.name} points at missing id ${sp.evoInto}`);
    continue;
  }
  if (next.line !== sp.line) fail(`evolution: ${sp.name} evolves into ${next.name} from another family`);
  if (next.stage !== sp.stage + 1) fail(`evolution: ${sp.name} (stage ${sp.stage}) evolves into stage ${next.stage}`);
  if (sp.evolvesAt < 1 || sp.evolvesAt > 99) fail(`evolution: ${sp.name} evolves at ${sp.evolvesAt}`);
}

// ---------------------------------------------------------------- acts
for (const sp of SPECIES) {
  const options = actOptionsFor(sp);
  if (options.length !== 3) {
    fail(`act: ${sp.name} offers ${options.length} options, expected Check plus two`);
    continue;
  }
  if (options[0].id !== 'check') fail(`act: ${sp.name} does not lead with Check`);
  const ids = new Set(options.map((option) => option.id));
  if (ids.size !== options.length) fail(`act: ${sp.name} repeats an option id`);
  const labels = new Set(options.map((option) => option.label));
  if (labels.size !== options.length) fail(`act: ${sp.name} repeats an option label`);

  const answers = options.slice(1).map((option) => actReaction(sp, option.id));
  for (const option of options.slice(1)) {
    const line = actReaction(sp, option.id);
    if (!line || line.length < 20) fail(`act: ${sp.name} ${option.label} replies with nothing`);
  }
  if (answers[0] === answers[1]) {
    fail(`act: ${sp.name} gives the same reply to ${options[1].label} and ${options[2].label} (BL-014)`);
  }
}

// ------------------------------------------------------------------- act effects
//
// The 0.69.0 pass made acts *say* different things. This pass makes them *do*
// different things, so the gate has to check the doing or the next refactor
// quietly turns every act back into a sentence (BL-010 / BL-011).

/** What an effect does to the fight, as a comparable signature. */
function effectSignature(def: ActDef): string {
  const spec = EFFECTS[def.effect];
  const weaken = spec.weaken ? `${spec.weaken.stat}${spec.weaken.stages}` : '-';
  return [spec.calm, weaken, spec.mend ?? 0, spec.opens ? 'open' : '-', spec.delay ? 'delay' : '-'].join('/');
}

const usedEffects = new Set<EffectId>();
for (const sp of SPECIES) {
  const options = actOptionsFor(sp);
  for (const option of options.slice(1)) {
    if (!option.effect) {
      fail(`act effect: ${sp.name} ${option.label} names no effect (BL-010)`);
      continue;
    }
    if (!EFFECTS[option.effect]) {
      fail(`act effect: ${sp.name} ${option.label} points at unknown effect ${option.effect}`);
      continue;
    }
    usedEffects.add(option.effect);
  }

  const [first, second] = actsFor(sp);
  if (effectSignature(first) === effectSignature(second)) {
    fail(`act effect: ${sp.name}'s ${first.label} and ${second.label} do the same thing (BL-011)`);
  }
  const calmGain = Math.max(EFFECTS[first.effect].calm, EFFECTS[second.effect].calm);
  if (calmGain < 1) {
    fail(`act effect: ${sp.name} cannot build calm, so the mercy route is impossible`);
  }
  if (spareCalm(false) > MERCY_CALM) {
    fail(`act effect: sparing costs more calm than an act can ever reach`);
  }
}

/** How many species carry authored acts. Coverage may grow; it may not shrink (BL-011). */
const AUTHORED_ACT_FLOOR = 155;
if (authoredActSpecies().length < AUTHORED_ACT_FLOOR) {
  fail(
    `act: only ${authoredActSpecies().length} species have authored acts, ` +
      `the floor is ${AUTHORED_ACT_FLOOR} (BL-011)`,
  );
}

// v0.76.198: a floor is a low-water mark, not the whole job. Every species must now own a
// pair, so the body-plan fallback in `Arch_ACTS` is a safety net for a new roster entry and
// never the answer a player reads in a fight.
const withoutActs = SPECIES.filter((sp) => actSource(sp) !== 'authored');
if (withoutActs.length > 0) {
  fail(
    `act: ${withoutActs.length} species still read the body-plan fallback: ` +
      `${withoutActs.map((sp) => sp.name).join(', ')}`,
  );
}

// Two species may not share a pair. The lines are the test: a copy that swapped the name
// would pass every other check here.
const pairText = new Map<string, string>();
for (const sp of SPECIES) {
  const [a, b] = actsFor(sp);
  const key = JSON.stringify([a.line, b.line]);
  const other = pairText.get(key);
  if (other) fail(`act: ${sp.name} has the same pair as ${other}`);
  pairText.set(key, sp.name);
}

for (const id of Object.keys(EFFECTS) as EffectId[]) {
  if (!usedEffects.has(id)) fail(`act effect: ${id} is defined but no act uses it (orphan id)`);
}

// ---------------------------------------------------------------- shop stock
// v0.76.199: a shop's shelf has to be its own. Every shop object is checked, so a new placement with no
// stock entry fails here instead of opening an empty counter in play.
const shopObjects = Object.values(ZONES).flatMap((zone) =>
  ((zone.objects ?? []) as unknown as { id: string; kind: string }[])
    .filter((o) => o.kind === 'shop')
    .map((o) => ({ id: o.id, zone: zone.id })),
);
const stockLists = new Map<string, string>();
for (const shop of shopObjects) {
  const shelves = shelvesForShop(shop.id);
  if (shelves.some((shelf) => !shelf || shelf.length === 0)) {
    fail(`shop: ${shop.id} in ${shop.zone} sells nothing`);
    continue;
  }
  for (const stock of shelves) {
    for (const id of stock) {
      const item = ITEMS[id];
      if (!item) fail(`shop: ${shop.id} sells ${id}, which is not in the item table`);
      // v0.76.200: a key item is a door you find, never stock. The rule is the owner's, and it is enforced.
      else if (item.kind === 'key') {
        fail(`shop: ${shop.id} sells ${id}, which is a key item (a key is found, not bought)`);
      }
      // v0.76.201: and a Warden's seal is a gift. It has a price field of 0 and must never appear on a shelf.
      else if (id === 'warden_seal') {
        fail(`shop: ${shop.id} sells warden_seal, which is a gift and never stock`);
      }
    }
    const key = [...stock].sort().join(',');
    const twin = stockLists.get(key);
    if (twin) fail(`shop: ${shop.id} sells the same list as ${twin}`);
    stockLists.set(key, shop.id);
  }
}

// ------------------------------------------------------------- warden rules
// v0.76.201: every Warden carries a rule, and the rule is one this build knows. A Warden with no rule is the
// old eight-identical-fights problem; a rule id with no entry is a fight whose marker can never appear.
const wardenDefs = Object.values(ZONES).flatMap((zone) =>
  ((zone.objects ?? []) as unknown as { trainer?: TrainerDef }[])
    .map((o) => o.trainer)
    .filter((t): t is TrainerDef => !!t && trainerClassOf(t) === 'warden'),
);
if (wardenDefs.length === 0) fail('warden: no Warden is placed, so the rule check tests nothing');
for (const def of wardenDefs) {
  if (!def.rule) fail(`warden: ${def.id} has no rule`);
  else if (!WARDEN_RULES[def.rule]) fail(`warden: ${def.id} carries the unknown rule ${def.rule}`);
}
// 0.76.204: the four named route aces. The list is explicit data, so the audit tests exactly four fights and
// not the 30 trainers the class helper calls `ace`.
const aceDefs = ACE_RULE_IDS.map((id) =>
  Object.values(ZONES)
    .flatMap((zone) => ((zone.objects ?? []) as unknown as { trainer?: TrainerDef }[]).map((o) => o.trainer))
    .find((t): t is TrainerDef => !!t && t.id === id),
);
ACE_RULE_IDS.forEach((id, i) => {
  const def = aceDefs[i];
  if (!def) fail(`ace: ${id} is on the rule list but is not placed in any zone`);
  else if (!def.rule) fail(`ace: ${id} has no rule`);
  else if (!WARDEN_RULES[def.rule]) fail(`ace: ${id} carries the unknown rule ${def.rule}`);
});
// ----------------------------------------------------------- route trainers
// 0.76.205: every outdoor zone has someone to fight, and their creatures live there. The start town is
// exempt: it has no wild pool and no band, so a trainer there would break the level rule it cannot meet.
const OUTDOOR_EXEMPT = new Set(['alder_hollow']);
for (const zone of Object.values(ZONES)) {
  if (!zone.world) continue;
  const all = ((zone.objects ?? []) as unknown as { trainer?: TrainerDef }[])
    .map((o) => o.trainer)
    .filter((t): t is TrainerDef => !!t);
  // The pool rule is for route aces. A Warden is a boss with the zone's best team, and a pilgrim carries a
  // travelling team, so both are allowed a wider list than the local spawns.
  const defs = all.filter((t) => trainerClassOf(t) === 'ace');
  if (all.length === 0) {
    // 0.76.226: a quiet road (the moor road) carries no trainer and says so in its data. Its fights come from the
    // wild pool instead. Every other outdoor zone still owes one.
    if (!OUTDOOR_EXEMPT.has(zone.id) && !zone.quiet) fail(`zone: ${zone.id} is outdoor and has no trainer`);
    continue;
  }
  const pool = new Set([
    ...((zone.encounters ?? []) as unknown as { species: string }[]).map((e) => e.species),
    ...(ZONE_POOL_OVERRIDE[zone.id] ?? []),
  ]);
  if (pool.size === 0) fail(`zone: ${zone.id} has trainers but no creature pool`);
  for (const def of defs) {
    for (const m of def.team) {
      if (!pool.has(m.species)) fail(`zone: ${zone.id} trainer ${def.id} uses ${m.species}, which is not in the zone pool`);
    }
    const seen = new Set<string>();
    for (const m of def.team) {
      if (seen.has(m.species)) fail(`zone: ${zone.id} trainer ${def.id} has two of ${m.species}`);
      seen.add(m.species);
    }
  }
}
// ------------------------------------------------------------ level bands
// 0.76.207: the band rule reads the authored level only. `AUTHORED_ZONES` is the table before campaign
// scaling; `ZONES` is the same table after `scaleCampaignTrainers` lifts each zone to its target peak, so a
// built level is always authored * factor and never the number to test. A Warden has no rematch team in the
// data at all: `startTrainerBattle` adds three levels per rematch tier at fight time, so `team` is the base.
const bandChecked: string[] = [];
const authoredList = [
  ...Object.keys(TARGET_PEAK).map((id) => AUTHORED_ZONES[id]).filter((z): z is Zone => !!z),
  ...Object.values(AUTHORED_ZONES).filter((z) => !(z.id in TARGET_PEAK)),
];
for (const zone of authoredList) {
  const all = ((zone.objects ?? []) as unknown as { trainer?: TrainerDef }[])
    .map((o) => o.trainer)
    .filter((t): t is TrainerDef => !!t);
  if (all.length === 0) continue;
  const later = authoredList.slice(authoredList.indexOf(zone) + 1);
  const nextWarden = later
    .flatMap((z2) => ((z2.objects ?? []) as unknown as { trainer?: TrainerDef }[]).map((o) => o.trainer))
    .find((t): t is TrainerDef => !!t && trainerClassOf(t) === 'warden');
  const nextAuthored = nextWarden ? Math.min(...nextWarden.team.map((m) => m.level)) : Infinity;
  for (const def of all.filter((t) => trainerClassOf(t) === 'ace')) {
    bandChecked.push(`${zone.id}/${def.id}`);
    const others = all.filter((t) => t !== def).flatMap((t) => t.team.map((m) => m.level));
    if (others.length > 0) {
      const low = Math.min(...others);
      const high = Math.max(...others);
      for (const m of def.team) {
        if (m.level < low || m.level > high) {
          fail(`level: ${zone.id} trainer ${def.id} has authored level ${m.level} (team[].level), outside the authored band ${low}-${high}`);
        }
      }
    }
    for (const m of def.team) {
      if (m.level > nextAuthored) {
        fail(`level: ${zone.id} trainer ${def.id} has authored level ${m.level} (team[].level), not under the next Warden ${nextWarden?.id ?? '?'} at ${nextAuthored}`);
      }
    }
  }
}

for (const name of authoredActSpecies()) {
  if (!SPECIES_BY_NAME[name]) fail(`act: authored acts for ${name}, which is not in the roster`);
}

console.log(`band: ${bandChecked.length} route trainers checked against an authored band.`);

// 0.76.213: how many code plans a pre-drawn picture hides. A count, not a render: the plan list is read from the
// source, the picture list is the file list, and the skip list is the one the renderer itself uses.
{
  const artLines = readFileSync('src/game/creatureArt.ts', 'utf8').split(String.fromCharCode(10));
  const plans = new Set<string>();
  // A plan is a real branch: the name test ends in ') {' and the next line calls a function with (ctx).
  const cleanLines = artLines.map((l) => l.trim());
  for (let i = 0; i < cleanLines.length - 1; i++) {
    const m = cleanLines[i].match(/species\.name === '([A-Za-z0-9]+)'\) \{$/);
    if (m && cleanLines[i + 1].endsWith('(ctx);')) plans.add(m[1]);
  }
  const hidden = [...plans].filter(
    (name) => !SKIP_GENERATED.has(name) && existsSync(`src/game/art/generated/${name.toLowerCase()}.png`),
  );
  console.log(`plans hidden by a picture: ${hidden.length} species have a code plan the pre-drawn picture overrides.`);
}

// ---------------------------------------------------------------- one name
//
// v0.76.4 retired the working title everywhere a player can see, but the title
// screen and the credits are React components, not metadata, so they kept
// drawing the old logo for two releases. A rename is not done until the screen
// the player looks at says the right word, so this stays enforced.
const uiDir = join(process.cwd(), 'src', 'ui');
for (const file of readdirSync(uiDir).filter((name) => name.endsWith('.tsx'))) {
  const text = readFileSync(join(uiDir, file), 'utf8');
  if (/POKETALES/i.test(text)) {
    fail(`name: src/ui/${file} still prints the retired working title`);
  }
}

// ---------------------------------------------------------------- world layout

/**
 * What the player cannot stand on: the map's own idea of a barrier, plus the
 * standing objects the store refuses to walk through. This mirrors
 * `scripts/playthrough.ts`, which had to learn the same lesson the hard way.
 */
function solid(zone: Zone, x: number, y: number): boolean {
  return blockedAt(zone, x, y);
}

const DELTAS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

/** Shortest legal walk between two tiles, in steps, or null when walled off. */
function stepsBetween(
  zone: Zone,
  from: { x: number; y: number },
  to: { x: number; y: number },
): number | null {
  const key = (x: number, y: number) => `${x},${y}`;
  if (from.x === to.x && from.y === to.y) return 0;
  const seen = new Set([key(from.x, from.y)]);
  let frontier: { x: number; y: number; d: number }[] = [{ ...from, d: 0 }];
  while (frontier.length) {
    const next: { x: number; y: number; d: number }[] = [];
    for (const point of frontier) {
      for (const [dx, dy] of DELTAS) {
        const nx = point.x + dx;
        const ny = point.y + dy;
        if (seen.has(key(nx, ny))) continue;
        if (solid(zone, nx, ny)) continue;
        if (nx === to.x && ny === to.y) return point.d + 1;
        seen.add(key(nx, ny));
        next.push({ x: nx, y: ny, d: point.d + 1 });
      }
    }
    frontier = next;
  }
  return null;
}

/** The tile in front of Rook's door, which is the doorway at (6,5). */
const FIRST_OBJECTIVE = { x: 6, y: 6 };
/** Where the millrace bridge steps off into the square. */
const BRIDGEHEAD = { x: 8, y: 6 };
/** Anything longer than this is a detour the player is not told about. */
const DIRECT_WALK = 3;

const town = ZONES[START_ZONE];
if (!town) {
  fail(`layout: start zone ${START_ZONE} is missing`);
} else {
  const fromBridge = stepsBetween(town, BRIDGEHEAD, FIRST_OBJECTIVE);
  if (fromBridge === null) {
    fail('layout: the bridgehead cannot reach the first objective at all (BL-088)');
  } else if (fromBridge > DIRECT_WALK) {
    fail(
      `layout: the first objective is ${fromBridge} steps from the bridgehead, ` +
        `not a direct walk of ${DIRECT_WALK} or fewer (BL-088)`,
    );
  }
  const fromSpawn = stepsBetween(town, START_POS, FIRST_OBJECTIVE);
  if (fromSpawn === null) fail('layout: the spawn point cannot reach the first objective');
}

// Every door needs somewhere legal to stand. A door you can see and not reach
// is the same defect as the bench, one zone at a time.
for (const [zoneId, zone] of Object.entries(ZONES)) {
  for (const warp of zone.warps ?? []) {
    const approach = DELTAS.some(([dx, dy]) => !solid(zone, warp.x + dx, warp.y + dy));
    if (!approach) {
      fail(`layout: ${zoneId} door at ${warp.x},${warp.y} (${warp.to}) has no walkable approach`);
    }
  }
}

// A visible door is a promise. Every door tile must own a warp, the warp must
// land in an existing room on ground the player can stand on, and that room must
// have a way back out. Lines of copy are not doors.
for (const [zoneId, zone] of Object.entries(ZONES)) {
  zone.tiles.forEach((row, y) => {
    [...row].forEach((tile, x) => {
      if (tile !== 'D') return;
      const warp = zone.warps.find((candidate) => candidate.x === x && candidate.y === y);
      if (!warp) {
        fail(`layout: ${zoneId} visible door at ${x},${y} has no working warp`);
        return;
      }
      const target = ZONES[warp.to];
      if (!target) {
        fail(`layout: ${zoneId} door at ${x},${y} warps to missing zone ${warp.to}`);
        return;
      }
      if (!target.warps.length) {
        fail(`layout: ${zoneId} door at ${x},${y} enters ${warp.to}, which has no exit`);
      }
      // Some older interior exits land on the far side's own door tile and
      // step off it; that is a threshold, not a wall. The shared hub rooms land
      // on their doormat and are checked strictly below.
      const ontoDoor = target.warps.some(
        (candidate) => candidate.x === warp.tx && candidate.y === warp.ty,
      );
      if (!ontoDoor && blockedAt(target, warp.tx, warp.ty)) {
        fail(
          `layout: ${zoneId} door at ${x},${y} lands in a barrier at ${warp.to}:${warp.tx},${warp.ty}`,
        );
      }
    });
  });
}

// The shared kit is only a kit if every room built from it carries the three
// things that make it a place: a person with a want, a notice or line that
// changes after a flag set elsewhere, and a reward worth finding.
const anchorFlags = new Set<string>();
for (const zone of Object.values(ZONES)) {
  for (const warp of zone.warps) if (warp.requires) anchorFlags.add(warp.requires.flag);
  for (const object of zone.objects) {
    if (object.trainer?.sigil) anchorFlags.add(object.trainer.sigil.flag);
  }
}
for (const roomId of HUB_INTERIOR_IDS) {
  const room = ZONES[roomId];
  if (!room) {
    fail(`hub room: ${roomId} is not in the assembled map`);
    continue;
  }
  if (room.kind !== 'interior') fail(`hub room: ${roomId} is not an interior`);
  const person = room.objects.find(
    (object) => object.kind === 'npc' && (object.stateLines?.length ?? 0) > 0,
  );
  const notice = room.objects.find(
    (object) => object.kind === 'sign' && (object.stateLines?.length ?? 0) > 0,
  );
  const secret = room.objects.find(
    (object) => object.kind === 'item' && object.hidden === true,
  );
  if (!person) fail(`hub room: ${roomId} has no person with a changed line`);
  if (!notice) fail(`hub room: ${roomId} has no notice that changes after a flag`);
  if (!secret) fail(`hub room: ${roomId} has no hidden reward`);
  if (person && !person.lines?.length) fail(`hub room: ${roomId} person has no concrete want`);
  const flag = person?.stateLines?.[0]?.flag;
  if (!flag) fail(`hub room: ${roomId} has no flag gating its changed line`);
  else if (!anchorFlags.has(flag)) {
    fail(`hub room: ${roomId} waits for ${flag}, which nothing else sets`);
  }
}
// The point of the room pass is that these are places, not one room wearing
// thirteen signs. These checks reject the exact ways that premise could rot:
// the same prop set, the same palette wash, the same want shape, the same
// reward, or a changed-after-flag line shared between rooms.
if (HUB_ROOM_SPECS.length !== 13) {
  fail(`hub rooms: expected 13 authored rooms, found ${HUB_ROOM_SPECS.length}`);
}

const normalLine = (line: string) => line.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const propOwner = new Map<string, string>();
const paletteOwner = new Map<string, string>();
const moodOwner = new Map<string, string>();
const wantOwner = new Map<string, string>();
const rewardOwner = new Map<string, string>();
const afterLineOwner = new Map<string, string>();
const noticeAfterLineOwner = new Map<string, string>();
const layoutOwner = new Map<string, string>();
const ambientOwner = new Map<string, string>();
const dialogueOwner = new Map<string, string>();
const roomNameOwner = new Map<string, string>();
const tradeKinds = new Set([
  'wick_rack', 'loom', 'net_rack', 'brine_kettle', 'assay_scale', 'dye_vat',
  'mold_shelf', 'herb_drier', 'reed_bundle', 'cider_casks', 'graft_table',
  'press_screw', 'ossuary_niche',
]);
const roomIds = new Set<string>();
const roomAudio = new Map<string, string>();

const audioDir = join(process.cwd(), 'public', 'audio', 'rooms');
let audioFiles: string[] = [];
try {
  audioFiles = readdirSync(audioDir).filter((file) => file.endsWith('.wav'));
} catch {
  fail(`hub audio: ${audioDir} is missing`);
}
const audioHashes = new Map<string, string>();
for (const file of audioFiles) {
  const buffer = readFileSync(join(audioDir, file));
  const hash = createHash('sha256').update(buffer).digest('hex');
  const prior = audioHashes.get(hash);
  if (prior) fail(`hub audio: ${file} is byte-identical to ${prior}`);
  else audioHashes.set(hash, file);
}

for (const spec of HUB_ROOM_SPECS) {
  const room = ZONES[spec.id];
  if (!room) {
    fail(`hub room: ${spec.id} is missing from the assembled map`);
    continue;
  }
  if (room.name !== spec.name) fail(`hub room: ${spec.id} name drifted from its spec`);
  if (roomIds.has(spec.id)) fail(`hub room: duplicate id ${spec.id}`);
  roomIds.add(spec.id);
  const namePrior = roomNameOwner.get(spec.name);
  if (namePrior) fail(`hub room: ${spec.id} reuses ${namePrior}'s name`);
  else roomNameOwner.set(spec.name, spec.id);
  if (spec.person.want.length < 2) fail(`hub room: ${spec.id} person needs at least two want lines`);
  if (spec.person.after.length < 2) fail(`hub room: ${spec.id} person needs at least two changed lines`);
  if (spec.notice.lines.length < 2) fail(`hub room: ${spec.id} notice needs at least two original lines`);
  if (spec.notice.after.length < 2) fail(`hub room: ${spec.id} notice needs at least two changed lines`);

  // Editorial pass. The room copy is short, so a placeholder or a line that
  // belongs to another room is an obvious clone tell. Every authored line is
  // checked once, here, before it can ship.
  const allDialogue = [
    ...spec.person.want,
    ...spec.person.after,
    ...spec.notice.lines,
    ...spec.notice.after,
    spec.secret.line,
  ];
  for (const line of allDialogue) {
    const text = line.trim();
    if (text.length < 16) fail(`hub room: ${spec.id} has a stub line: “${text}”`);
    if (!/[.!?”"]$/.test(text)) fail(`hub room: ${spec.id} line does not close: “${text}”`);
    if (/\b(TODO|TBD|lorem ipsum|placeholder|dummy|copy goes here)\b/i.test(text)) {
      fail(`hub room: ${spec.id} contains placeholder copy: “${text}”`);
    }
    if (/\?\?\?|\.\.\.$/.test(text)) fail(`hub room: ${spec.id} contains unfinished punctuation: “${text}”`);
    const key = normalLine(text);
    const prior = dialogueOwner.get(key);
    if (prior) fail(`hub room: ${spec.id} reuses a dialogue line from ${prior}: “${text}”`);
    else dialogueOwner.set(key, spec.id);
  }
  const wantLines = new Set(spec.person.want.map(normalLine));
  if (spec.person.after.some((line) => wantLines.has(normalLine(line)))) {
    fail(`hub room: ${spec.id} changed line repeats an unchanged line`);
  }

  // Layout: a unique plan with a usable mat and door, and the same dimensions
  // are allowed only when the internal walls actually differ.
  const widths = new Set(room.tiles.map((row) => row.length));
  if (widths.size !== 1) fail(`hub room: ${spec.id} has ragged rows`);
  if (room.tiles[5]?.[5] !== 'M') fail(`hub room: ${spec.id} has no mat at 5,5`);
  if (room.tiles[6]?.[5] !== 'D') fail(`hub room: ${spec.id} has no door at 5,6`);
  const layoutKey = room.tiles.join('|');
  const layoutPrior = layoutOwner.get(layoutKey);
  if (layoutPrior) fail(`hub room: ${spec.id} reuses ${layoutPrior}'s floor plan`);
  else layoutOwner.set(layoutKey, spec.id);

  // Palette treatment: the whole palette matters, not one shared tint.
  const paletteKey = JSON.stringify(spec.palette);
  const palettePrior = paletteOwner.get(paletteKey);
  if (palettePrior) fail(`hub room: ${spec.id} reuses ${palettePrior}'s palette`);
  else paletteOwner.set(paletteKey, spec.id);
  const moodKey = JSON.stringify({ tint: spec.mood.tint, alpha: spec.mood.alpha, lights: spec.mood.lights });
  const moodPrior = moodOwner.get(moodKey);
  if (moodPrior) fail(`hub room: ${spec.id} reuses ${moodPrior}'s light and tint treatment`);
  else moodOwner.set(moodKey, spec.id);
  if (!spec.mood.lights?.length) fail(`hub room: ${spec.id} has no authored light pool`);
  if (!spec.mood.alpha) fail(`hub room: ${spec.id} has no atmospheric tint`);

  // Props: the complete set must differ, and the trade prop must be present.
  const propKinds = spec.props.map((prop) => prop.kind).sort();
  const propKey = propKinds.join(',');
  const propPrior = propOwner.get(propKey);
  if (propPrior) fail(`hub room: ${spec.id} reuses ${propPrior}'s prop set`);
  else propOwner.set(propKey, spec.id);
  if (!propKinds.some((kind) => tradeKinds.has(kind))) {
    fail(`hub room: ${spec.id} has no trade-specific prop`);
  }
  const solidProp = spec.props.find(
    (prop) => prop.solid && room.decor?.some((decor) => decor.x === prop.x && decor.y === prop.y),
  );
  if (!solidProp) fail(`hub room: ${spec.id} has no solid furniture to give its plan texture`);

  // Want shape and changed line. A different noun with the same ask is still a
  // duplicate, so the shape is an explicit axis and the prose must differ too.
  const wantPrior = wantOwner.get(spec.wantKind);
  if (wantPrior) fail(`hub room: ${spec.id} repeats the ${spec.wantKind} want shape from ${wantPrior}`);
  else wantOwner.set(spec.wantKind, spec.id);
  const firstWant = normalLine(spec.person.want[0] ?? '');
  if (!firstWant) fail(`hub room: ${spec.id} person has no concrete first want line`);
  for (const line of spec.person.after) {
    const key = normalLine(line);
    if (!key) continue;
    const prior = afterLineOwner.get(key);
    if (prior) fail(`hub room: ${spec.id} shares a changed-after-flag line with ${prior}`);
    else afterLineOwner.set(key, spec.id);
  }
  for (const line of spec.notice.after) {
    const key = normalLine(line);
    if (!key) continue;
    const prior = noticeAfterLineOwner.get(key);
    if (prior) fail(`hub room: ${spec.id} shares a changed notice line with ${prior}`);
    else noticeAfterLineOwner.set(key, spec.id);
  }

  // Reward identity. A different count of the same salve is not a room secret.
  const item = ITEMS[spec.secret.itemId];
  if (!item) fail(`hub room: ${spec.id} rewards missing item ${spec.secret.itemId}`);
  else {
    if (item.kind !== 'key') fail(`hub room: ${spec.id} reward ${item.id} is not a keepsake`);
    if (item.name.trim() === '' || item.desc.trim().length < 20) {
      fail(`hub room: ${spec.id} reward ${item.id} has no authored identity`);
    }
    if (!/[.!?”"]$/.test(item.desc.trim())) {
      fail(`hub room: ${spec.id} reward ${item.id} description does not close`);
    }
    if (/\b(TODO|TBD|lorem ipsum|placeholder|dummy)\b/i.test(item.desc)) {
      fail(`hub room: ${spec.id} reward ${item.id} contains placeholder copy`);
    }
    const rewardPrior = rewardOwner.get(item.id);
    if (rewardPrior) fail(`hub room: ${spec.id} reuses ${rewardPrior}'s reward ${item.id}`);
    else rewardOwner.set(item.id, spec.id);
  }
  if (!spec.secret.line.trim()) fail(`hub room: ${spec.id} hidden reward has no discovery line`);

  // Ambient: a signature file, unique per room and distinct by bytes.
  const audioPrior = ambientOwner.get(spec.ambientTrack);
  if (audioPrior) fail(`hub room: ${spec.id} reuses ${audioPrior}'s ambient track name`);
  else ambientOwner.set(spec.ambientTrack, spec.id);
  const expectedAudio = `${spec.ambientTrack}.wav`;
  if (!audioFiles.includes(expectedAudio)) {
    fail(`hub room: ${spec.id} is missing public/audio/rooms/${expectedAudio}`);
  } else {
    const buffer = readFileSync(join(audioDir, expectedAudio));
    const hash = createHash('sha256').update(buffer).digest('hex');
    const prior = roomAudio.get(hash);
    if (prior) fail(`hub room: ${spec.id} ambient file is byte-identical to ${prior}`);
    else roomAudio.set(hash, expectedAudio);
    if (buffer.length < 44 + 8000) fail(`hub room: ${spec.id} ambient file is too short to hear`);
  }

  // Reachability inside the room: the mat must reach the door and every
  // authored person/notice/secret must be approachable from the mat.
  const seen = new Set<string>();
  const queue: Array<[number, number]> = [[5, 5]];
  if (blockedAt(room, 5, 5)) fail(`hub room: ${spec.id} mat 5,5 is blocked`);
  while (queue.length) {
    const [x, y] = queue.pop()!;
    const key = `${x},${y}`;
    if (seen.has(key) || blockedAt(room, x, y)) continue;
    seen.add(key);
    for (const [dx, dy] of DELTAS) queue.push([x + dx, y + dy]);
  }
  const approachable = (x: number, y: number) =>
    DELTAS.some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`));
  if (!approachable(5, 6)) fail(`hub room: ${spec.id} cannot stand in front of its door`);
  for (const [label, obj] of [
    ['person', spec.person],
    ['notice', spec.notice],
    ['secret', spec.secret],
  ] as const) {
    if (!approachable(obj.x, obj.y)) {
      fail(`hub room: ${spec.id} ${label} at ${obj.x},${obj.y} has no reachable approach`);
    }
  }
}

for (const link of HUB_DOORS) {
  const town = ZONES[link.town];
  const room = ZONES[link.room];
  if (!town || !room) {
    fail(`hub door: ${link.room} is missing its town or room`);
    continue;
  }
  const warp = town.warps.find((candidate) => candidate.x === link.door.x && candidate.y === link.door.y);
  if (!warp) fail(`hub door: ${link.town} has no warp at ${link.door.x},${link.door.y}`);
  else if (warp.to !== link.room) fail(`hub door: ${link.town}@${link.door.x},${link.door.y} goes to ${warp.to}, not ${link.room}`);
  if (!room.warps.some((candidate) => candidate.to === link.town)) {
    fail(`hub door: ${link.room} has no way back to ${link.town}`);
  }
  if (blockedAt(room, 5, 5)) {
    fail(`hub door: ${link.room} entrance at 5,5 is not standable`);
  }
}

// Every authored object must agree with the walk grid (BL-007). Since
// `blockedAt` is now the one rule, this is a regression guard as much as a
// check: take objects back out of that function and every person, sign and
// cache in the valley becomes a tile the player walks through.
let objectCount = 0;
let wallObjects = 0;
for (const [zoneId, zone] of Object.entries(ZONES)) {
  for (const object of zone.objects) {
    objectCount += 1;
    const row = zone.tiles[object.y];
    if (!row || object.x < 0 || object.x >= row.length) {
      fail(`layout: ${zoneId} object ${object.id} sits outside the map at ${object.x},${object.y}`);
      continue;
    }
    // A buried cache is under the grass: it must be standable instead. Anything
    // standing on the tile still blocks it.
    const buried = object.kind === 'item' && object.hidden === true;
    if (buried) {
      if (blockedAt(zone, object.x, object.y)) {
        fail(`layout: ${zoneId} buried cache ${object.id} blocks its own tile`);
      }
    } else if (!blockedAt(zone, object.x, object.y)) {
      fail(`layout: ${zoneId} object ${object.id} does not block its own tile (BL-007)`);
    }
    if (!WALKABLE.has(row[object.x])) wallObjects += 1;
    const approach = DELTAS.some(([dx, dy]) => !blockedAt(zone, object.x + dx, object.y + dy));
    if (!approach) {
      fail(`layout: ${zoneId} object ${object.id} has no walkable approach from any side`);
    }
  }
}

// ---------------------------------------------------------------- report
const families = new Map<number, number>();
for (const sp of SPECIES) families.set(sp.line, (families.get(sp.line) ?? 0) + 1);

if (failures.length) {
  console.error(`content audit failed: ${failures.length} problem(s)\n`);
  for (const message of failures) console.error(`  - ${message}`);
  console.error('');
  process.exit(1);
}

console.log(
  `content audit passed: ${SPECIES.length} species ` +
    `(${DEX_COUNT} guide + ${keepers.length} keepers), ` +
    `${families.size} families, ${noteOwner.size} distinct field notes, ` +
    `${sharedStageNotes} of ${DEX_COUNT} still share a family note (BL-006), ` +
    `${AUTHORED_STAGE_FAMILIES.length} families fully staged, ` +
    `every learnset ordered, every act answered uniquely and with an effect, ` +
    `${authoredActSpecies().length} species with authored acts, ` +
    `${objectCount} objects (${wallObjects} drawn on wall art), every standing one blocking its ` +
    `own tile and every buried cache walkable, all approachable, ` +
    `${HUB_ROOM_SPECS.length} authored hub rooms with unique layouts, palettes, light ` +
    `pools, prop sets, want shapes and reward identities, ` +
    `${roomAudio.size} distinct room ambient beds, ` +
    `the first objective a direct walk, every door approachable, ` +
    `and every visible door a warp into an enterable, exitable room.`,
);
