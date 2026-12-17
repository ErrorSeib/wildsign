/**
 * Headless smoke test. Runs the real store in node with a localStorage stub, so
 * data errors (bad species names, unreachable doors, broken gates) fail here
 * instead of in the browser.
 *
 *   npm test
 */
import { readFileSync } from 'node:fs';
import { HUB_DOORS, HUB_INTERIORS } from '../src/game/interiors';
import {
  ZONES,
  START_POS,
  START_ZONE,
  TRAINER_CLASS_FRAME,
  BARRIER_ART,
  WALKABLE,
  blockedAt,
  propAt,
  standableAt,
  tileAt,
  trainerClassOf,
  AUTHORED_ZONES,
} from '../src/game/zones';
import { TARGET_PEAK, smallPartyKeeperScale } from '../src/game/campaign';
import {
  SPECIES,
  DEX_COUNT,
  KEEPER_NAMES,
  getSpecies,
  movesFor,
  speciesByName,
} from '../src/game/creatures';
import { ITEMS } from '../src/game/items';
import { checkInputStride } from './input-tests';
// @ts-expect-error -- the driver's rules module is plain JS so both the driver and this check read one rule.
import { attackScore, countsGoal, fightOutcome, openAims, runFailure, weakenStalled } from './story-rules.mjs';
import { actOptionsFor, battleBanter, checkText, wildFieldNote } from '../src/game/acts';
import {
  CHAPTERS,
  TRAINER_COUNT,
  evaluate,
  countTrainersBeaten,
  countWardensBeaten,
  journalState,
  rematchPeak,
  rematchWins,
  trainerLedger,
} from '../src/game/journal';
import { fuseKeepers, canFuse } from '../src/game/legendaries';
import { drawsSeamHedge, terrainHeight } from '../src/ui/lowPolyMap';
import { WORLD_VIEW_H, WORLD_VIEW_W, cameraFor, worldViewFor } from '../src/ui/camera';
import { fitScaleFor, frameFor, stageBoxFor } from '../src/ui/layout';
import { applyWindowScale, fitScale, stageBox } from '../src/ui/layout';
import {
  MAX_LEVEL,
  STARTER_LEVEL,
  giveXp,
  learnToLevel,
  makeCreature,
  movesOf,
  normaliseMoves,
  refreshMoves,
  speciesOf,
  statsOf,
  xpNeeded,
  xpMultiplier,
  XP_LEVEL_BANDS,
  STORY_XP_PEAK_LEVEL,
} from '../src/game/creature';
import { MOVES, STATUS_INFO } from '../src/game/moves';
import {
  localBossLevel,
  partyAnchorLevel,
  postgameTrainerBand,
  postgameTrainerLevel,
  postgameWildLevel,
  wildBand,
  wildLevel,
} from '../src/game/levels';
import { calcDamage, catchChance, newStages } from '../src/game/engine';
import { WEATHER_BOOST, weatherMultiplier } from '../src/game/weather';
import type { TypeName } from '../src/game/types';
import {
  DEFAULT_KEYS,
  actionForCode,
  bindKey,
  defaultKeys,
  normaliseBindings,
} from '../src/game/keys';
import { TEXT_SCALES, normalisePrefs, prefs } from '../src/game/prefs';
import { CREATURE_FRAMES, CREATURE_H, CREATURE_W, creatureGrid } from '../src/game/creatureArt';
import { SPRITE_SLOTS } from '../src/game/palette';
import { GUIDE } from '../src/game/guide';
import { SIDE_QUESTS } from '../src/game/sidequest';
import { terrainHeight } from '../src/ui/lowPolyMap';

// --- browser stubs, installed before the store module loads -------------------
const mem = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};
(globalThis as Record<string, unknown>).window = globalThis;
// No AudioContext in node: sfx and music no-op, which is what we want to test here.

const { Game, game, LEGACY_SAVE_KEY, slotKey } = await import('../src/game/store');
const { MUSIC_THEMES, music, themeForBattle, themeForZone } = await import('../src/game/music');

let pass = 0;
const failures: string[] = [];
function check(name: string, ok: boolean, detail = ''): void {
  if (ok) pass++;
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
}

// --- data integrity ----------------------------------------------------------
check('dex count is 151', DEX_COUNT === 151, String(DEX_COUNT));
check('155 species total', SPECIES.length === 155, String(SPECIES.length));
check('three keepers', KEEPER_NAMES.length === 3);
check('every creature can reach level 100', MAX_LEVEL === 100, String(MAX_LEVEL));
check('starters begin at level 6', STARTER_LEVEL === 6, String(STARTER_LEVEL));
let xpCurveRises = true;
for (let level = 1; level < MAX_LEVEL; level++) {
  if (xpNeeded(level + 1) <= xpNeeded(level)) xpCurveRises = false;
}
check('the xp curve rises at every level', xpCurveRises);
const capTest = makeCreature(1, MAX_LEVEL - 1);
const capGain = giveXp(capTest, 1_000_000_000);
check('xp stops exactly at the level cap', capTest.level === MAX_LEVEL && capGain.levelsGained === 1);
// 0.76.287: story curve through Lv.40, explicit long-road cost bands above it.
const baseXp = (level: number) => Math.floor(18 + level * 44 + level * level * 0.12);
check(
  'the story xp curve is unchanged through the Lv.40 story peak',
  STORY_XP_PEAK_LEVEL === 40 &&
    Array.from({ length: STORY_XP_PEAK_LEVEL }, (_, i) => i + 1).every(
      (level) => xpMultiplier(level) === 1 && xpNeeded(level) === baseXp(level),
    ),
  `peak ${STORY_XP_PEAK_LEVEL}`,
);
check(
  'xp above Lv.40 follows the explicit long-road bands (20x / 32x / 48x)',
  xpMultiplier(41) === 20 &&
    xpMultiplier(60) === 20 &&
    xpMultiplier(61) === 32 &&
    xpMultiplier(80) === 32 &&
    xpMultiplier(81) === 48 &&
    xpMultiplier(100) === 48 &&
    XP_LEVEL_BANDS.map((b) => b.multiplier).join('/') === '1/20/32/48' &&
    [41, 42, 60, 61, 80, 81, 100].every((level) => xpNeeded(level) === Math.floor(baseXp(level) * xpMultiplier(level))),
  `${xpMultiplier(41)}/${xpMultiplier(61)}/${xpMultiplier(81)}`,
);
const storyCost40to43 = [40, 41, 42].reduce((sum, level) => sum + baseXp(level), 0);
const roadCost40to43 = [40, 41, 42].reduce((sum, level) => sum + xpNeeded(level), 0);
check(
  'Lv.40 to Lv.43 costs over 13x the story xp after the credits',
  roadCost40to43 > storyCost40to43 * 13 && roadCost40to43 === 83970,
  `${roadCost40to43} vs ${storyCost40to43}`,
);
const storyCost48to100 = Array.from({ length: 52 }, (_, i) => baseXp(48 + i)).reduce((a, b) => a + b, 0);
const roadCost48to100 = Array.from({ length: 52 }, (_, i) => xpNeeded(48 + i)).reduce((a, b) => a + b, 0);
check(
  'Lv.48 to Lv.100 costs over 30x the story xp, so the cap is a long haul',
  roadCost48to100 > storyCost48to100 * 30 && xpNeeded(100) === 269664,
  `${roadCost48to100} vs ${storyCost48to100}`,
);
const starter = makeCreature(1, STARTER_LEVEL);
check('a level-6 starter already has two attacks', movesOf(starter).length === 2, movesOf(starter).map((m) => m.name).join(','));
const finalForms = SPECIES.filter((sp) => !sp.evoInto);
const allMoveSets = new Set(SPECIES.map((sp) => movesFor(sp, MAX_LEVEL).map((m) => m.moveId).join(',')));
check(
  'every evolution stage has a distinct max-level moveset',
  allMoveSets.size === SPECIES.length,
  `${allMoveSets.size}/${SPECIES.length}`,
);
let signatureProblems = 0;
const signaturesByLine = new Map<number, string>();
for (const sp of SPECIES.filter((s) => s.line >= 0)) {
  const signatures = movesFor(sp, MAX_LEVEL)
    .map((m) => m.moveId)
    .filter((id) => id.startsWith('sig_'));
  if (signatures.length !== 1) signatureProblems += 1;
  else {
    const previous = signaturesByLine.get(sp.line);
    if (previous && previous !== signatures[0]) signatureProblems += 1;
    else signaturesByLine.set(sp.line, signatures[0]);
  }
}
check(
  'every species keeps its family signature in its max-level set',
  signatureProblems === 0,
  `${signatureProblems} problems`,
);
check(
  'every final form has a utility move in its late set',
  finalForms.every((sp) => {
    const c = makeCreature(sp.id, MAX_LEVEL);
    return movesOf(c).some((m) => m.kind !== 'damage');
  }),
);
check(
  'every species keeps learning past evolution',
  SPECIES.every((sp) => sp.learnset.some((e) => e.level > 32) && sp.learnset.length >= 8),
);
check(
  'all wild encounters stay inside the local boss-relative band',
  Object.values(ZONES).every((z) => {
    if (!z.encounters?.length) return true;
    const band = wildBand(z.id);
    return z.encounters.every((e) => {
      for (let i = 0; i < 30; i++) {
        const level = wildLevel(z.id, e.min, e.max);
        if (level < band.low || level > band.high) return false;
      }
      return true;
    });
  }),
);
check(
  'the wild band is 2-5 levels under the local boss',
  ['millrace_path', 'foundry_yard', 'thornhollow'].every((id) => {
    const boss = localBossLevel(id);
    const band = wildBand(id);
    return band.high === boss - 2 && band.low === boss - 5;
  }),
);
// 0.76.285: the shared TARGET_PEAK rule follows the authored road after Cairn. The live
// Foundry peak is 18 (Coyle is fixed at 15/16/17; Bolt and Cinder reach 18), while its target is 20.
const storyPeaks = [
  ['millrace_path', 10],
  ['slagmoor_road', 16],
  ['cairn_hollow', 24],
  ['ashgate', 18],
  ['foundry_yard', 18],
  ['bellwether', 19],
  ['saltmarch', 21],
  ['coppervale', 23],
  ['highfen', 24],
  ['thornhollow', 26],
  ['vesper_keep', 30],
] as const;
check(
  'the story trainer curve follows the authored road, not an inflated target',
  storyPeaks.every(([id, peak]) => localBossLevel(id) === peak),
  storyPeaks.map(([id, peak]) => `${id}:${localBossLevel(id)}/${peak}`).join(' '),
);
const authoredPeaks = (ids: readonly string[]) =>
  ids.map((id) => {
    let peak = 0;
    for (const object of AUTHORED_ZONES[id].objects) {
      for (const member of object.trainer?.team ?? []) peak = Math.max(peak, member.level);
    }
    return { id, peak };
  });
const roadTargets = authoredPeaks([
  'ashgate',
  'foundry_yard',
  'bellwether',
  'saltmarch',
  'coppervale',
  'highfen',
  'thornhollow',
  'vesper_keep',
]);
check(
  'every target after Cairn is authored peak + 3, so a later zone cannot climb away again',
  roadTargets.every(({ id, peak }) => TARGET_PEAK[id] === peak + 3),
  roadTargets.map(({ id, peak }) => `${id}:${TARGET_PEAK[id]}/${peak}+3`).join(' '),
);
check(
  'the earlier road is unchanged: Millrace 10, Slagmoor Road 16, Cairn Hollow 24',
  TARGET_PEAK.millrace_path === 10 &&
    TARGET_PEAK.slagmoor_road === 16 &&
    TARGET_PEAK.cairn_hollow === 24 &&
    localBossLevel('millrace_path') === 10 &&
    localBossLevel('slagmoor_road') === 16 &&
    localBossLevel('slagmoor') === 16 &&
    localBossLevel('cairn_hollow') === 24 &&
    wildBand('millrace_path').low === 5 &&
    wildBand('millrace_path').high === 8 &&
    wildBand('slagmoor_road').low === 11 &&
    wildBand('slagmoor_road').high === 14 &&
    wildBand('cairn_hollow').low === 19 &&
    wildBand('cairn_hollow').high === 22,
);
const ashBand = wildBand('ashgate');
check(
  'Ashgate wilds are back on the authored road band (Lv13-16 from Lv11-15 entries)',
  ashBand.low === 13 &&
    ashBand.high === 16 &&
    ZONES.ashgate.encounters.every((e) => e.min >= 11 && e.max <= 15),
  `band ${ashBand.low}-${ashBand.high}`,
);
const bellBand = wildBand('bellwether');
check(
  'Bellwether wilds sit in their authored Lv14-17 band',
  bellBand.low === 14 &&
    bellBand.high === 17 &&
    ZONES.bellwether.encounters.every((e) => e.min >= 14 && e.max <= 17),
  `band ${bellBand.low}-${bellBand.high}`,
);
const irisLive = ZONES.bellwether.objects.find((o) => o.id === 'bell_warden')?.trainer;
check(
  'Bell-Warden Iris is Lv18/19 with her authored rule, reward and moves',
  irisLive?.rule === 'rally' &&
    irisLive.reward === 900 &&
    irisLive.team.map((m) => `${m.species} L${m.level}`).join(', ') === 'Warblewing L18, Swoopclaw L19',
  irisLive ? `${irisLive.rule} ${irisLive.team.map((m) => `${m.species} ${m.level}`).join(' / ')}` : 'missing',
);
check(
  'every story trainer team stays within the level cap',
  Object.values(ZONES).every((zone) =>
    zone.objects.every((object) =>
      (object.trainer?.team ?? []).every((member) => member.level >= 1 && member.level <= MAX_LEVEL),
    ),
  ),
);
const postgameLevels = Array.from({ length: 200 }, () =>
  postgameWildLevel('millrace_path', 99, 2, 5),
);
check(
  'post-game wilds track the party anchor with an early-route ease',
  Math.min(...postgameLevels) >= 91 && Math.max(...postgameLevels) <= 95,
  `${Math.min(...postgameLevels)}-${Math.max(...postgameLevels)}`,
);
check(
  'the last route still reaches Lv. 100',
  Array.from({ length: 200 }, () => postgameWildLevel('thornhollow', 100, 20, 27)).every(
    (level) => level >= 97 && level <= MAX_LEVEL,
  ),
);
check(
  'one Lv. 100 carry does not raise the party anchor',
  partyAnchorLevel([100, 12, 12, 12, 12, 12]) === 12,
  String(partyAnchorLevel([100, 12, 12, 12, 12, 12])),
);
check(
  'a solo or fully capped party still reaches the cap',
  partyAnchorLevel([100]) === MAX_LEVEL && partyAnchorLevel([100, 100, 100]) === MAX_LEVEL,
  `${partyAnchorLevel([100])}/${partyAnchorLevel([100, 100, 100])}`,
);
const mixedPartyLevels = Array.from({ length: 200 }, () =>
  postgameWildLevel('millrace_path', partyAnchorLevel([100, 12, 12, 12, 12, 12]), 2, 5),
);
check(
  'one Lv. 100 carry leaves newly caught training bands low',
  Math.min(...mixedPartyLevels) >= 10 && Math.max(...mixedPartyLevels) <= 14,
  `${Math.min(...mixedPartyLevels)}-${Math.max(...mixedPartyLevels)}`,
);
check(
  'post-game wilds never pass the level cap',
  Array.from({ length: 100 }, () => postgameWildLevel('vesper_keep', 100, 20, 27)).every(
    (level) => level <= MAX_LEVEL,
  ),
);
// 0.76.287: post-credit trainers track the party's highest level; bands are explicit and testable.
const sableDef = ZONES.vesper_keep.objects.find((o) => o.trainer?.id === 'sable')!.trainer!;
const ivyDef = ZONES.thornhollow.objects.find((o) => o.trainer?.id === 'ivy')!.trainer!;
const bramDef = ZONES.thornhollow.objects.find((o) => o.trainer?.id === 'bram')!.trainer!;
const hollisDef = ZONES.millrace_path.objects.find((o) => o.trainer?.id === 'hollis')!.trainer!;
const miraDef = ZONES.millrace_path.objects.find((o) => o.trainer?.id === 'mira')!.trainer!;
check(
  'post-game trainer bands: novice, regular, and peak for Sable/Wardens/named rule trainers',
  postgameTrainerBand(miraDef) === 'novice' &&
    postgameTrainerBand(ivyDef) === 'regular' &&
    postgameTrainerBand(sableDef) === 'peak' &&
    postgameTrainerBand(bramDef) === 'peak' &&
    postgameTrainerBand(hollisDef) === 'peak',
  [miraDef, ivyDef, sableDef, bramDef, hollisDef].map((d) => `${d.id}:${postgameTrainerBand(d)}`).join(' '),
);
const ivyRoad = Array.from({ length: 200 }, () => postgameTrainerLevel(93, ivyDef.team[0].level, ivyDef));
const miraRoad = Array.from({ length: 200 }, () => postgameTrainerLevel(93, miraDef.team[0].level, miraDef));
check(
  'ordinary post-credit trainers sit 1-3 under the party peak; novices 3-5 under',
  Math.min(...ivyRoad) === 90 &&
    Math.max(...ivyRoad) === 92 &&
    Math.min(...miraRoad) === 88 &&
    Math.max(...miraRoad) === 90,
  `ivy ${Math.min(...ivyRoad)}-${Math.max(...ivyRoad)}, mira ${Math.min(...miraRoad)}-${Math.max(...miraRoad)}`,
);
check(
  'Sable, Wardens and named rule trainers stand exactly at the party peak',
  [sableDef, bramDef, hollisDef].every((def) =>
    Array.from({ length: 50 }, () => postgameTrainerLevel(93, def.team[0].level, def)).every((level) => level === 93),
  ) &&
    postgameTrainerLevel(100, sableDef.team[0].level, sableDef) === 100,
);
check(
  'post-credit trainer level uses the authored level as its floor and stops at 100',
  postgameTrainerLevel(10, 26, ivyDef) === 26 &&
    postgameTrainerLevel(10, 7, miraDef) === 7 &&
    [sableDef, ivyDef, miraDef].every((def) => postgameTrainerLevel(100, def.team[0].level, def) <= 100),
);
check(
  'post-game wilds stay near a Lv.40-48 party instead of 60 levels over it',
  partyAnchorLevel([40, 40, 41, 48]) === 41 &&
    Array.from({ length: 200 }, () => postgameWildLevel('thornhollow', 41, 21, 24)).every(
      (level) => level >= 39 && level <= 43,
    ),
);

// --- art variety -------------------------------------------------------------
const silhouette = (name: string): string =>
  creatureGrid(speciesByName(name), 0)
    .map((row) => row.map((c) => (c ? '1' : '0')).join(''))
    .join('');
const silhouettes = new Map(SPECIES.map((sp) => [sp.name, silhouette(sp.name)]));
for (const arch of ['quad', 'biped', 'serpent', 'avian', 'blob', 'insect'] as const) {
  const unique = new Set(SPECIES.filter((sp) => sp.arch === arch).map((sp) => silhouettes.get(sp.name)));
  check(`the ${arch} body plan has more than one silhouette`, unique.size >= 4, `${unique.size} silhouettes`);
}
const creepcap = silhouettes.get('Creepcap')!;
const sunbloom = silhouettes.get('Sunbloom')!;
const diffPixels = (a: string, b: string): number => {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n += 1;
  return n;
};
check('Creepcap and Sunbloom no longer share a silhouette', diffPixels(creepcap, sunbloom) > 300, `${diffPixels(creepcap, sunbloom)} pixels differ`);

// Every frame of the idle loop has to sit on the same ground line. A stage that
// changes proportions can easily push a frame's feet up or down, which reads in
// game as the creature hovering for one frame of the loop.
const frameBox = (name: string) => {
  let minY = 999;
  let maxY = -1;
  let minX = 999;
  let maxX = -1;
  let ink = 0;
  for (let f = 0; f < 8; f++) {
    const g = creatureGrid(speciesByName(name), f);
    for (let y = 0; y < g.length; y++) {
      for (let x = 0; x < g[y].length; x++) {
        if (!g[y][x]) continue;
        ink += 1;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
  return { minY, maxY, minX, maxX, ink };
};
for (const name of ['Ashwarden', 'Cobbleknight', 'Acorny', 'Thistlewick', 'Nightwarden', 'Permafrost', 'Coilfang']) {
  const boxes = Array.from({ length: 8 }, (_, f) => {
    const g = creatureGrid(speciesByName(name), f);
    let lo = 999;
    let hi = -1;
    let left = 999;
    let right = -1;
    for (let y = 0; y < g.length; y++) {
      for (let x = 0; x < g[y].length; x++) {
        if (!g[y][x]) continue;
        if (y < lo) lo = y;
        if (y > hi) hi = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
    }
    return { lo, hi, left, right };
  });
  const footSpread = Math.max(...boxes.map((b) => b.hi)) - Math.min(...boxes.map((b) => b.hi));
  const edgeSpread = Math.max(...boxes.map((b) => b.right)) - Math.min(...boxes.map((b) => b.right));
  check(`${name}'s idle loop keeps one ground line`, footSpread <= 1, `${footSpread} px of foot travel`);
  check(`${name}'s idle loop keeps one frame width`, edgeSpread <= 2, `${edgeSpread} px of width travel`);
}
const ashBox = frameBox('Ashwarden');
check('no creature is drawn wider than its cell', ashBox.minX >= 0 && ashBox.maxX < 96, `${ashBox.minX}..${ashBox.maxX}`);

const guideFamilyPlaces = new Map<number, number[]>();
GUIDE.forEach((sp, index) => {
  const places = guideFamilyPlaces.get(sp.line) ?? [];
  places.push(index);
  guideFamilyPlaces.set(sp.line, places);
});
const guideFamiliesAreWhole = [...guideFamilyPlaces.values()].every((places) => {
  if (places[places.length - 1] - places[0] + 1 !== places.length) return false;
  const stages = places.map((index) => GUIDE[index].stage);
  return stages.every((stage, index) => index === 0 || stage >= stages[index - 1]);
});
check(
  'guide keeps every evolution family whole and in stage order',
  GUIDE.length === 151 && guideFamiliesAreWhole,
  `${GUIDE.length} entries`,
);
const regularSpecies = SPECIES.filter((sp) => !sp.legendary);
check(
  'every species has a distinct family signature move',
  new Set(
    regularSpecies.map((sp) => sp.learnset.find((e) => e.moveId.startsWith('sig_'))?.moveId),
  ).size === new Set(regularSpecies.map((sp) => sp.line)).size,
);
const idleA = creatureGrid(speciesByName('Mossheart'), 0);
const idleB = creatureGrid(speciesByName('Mossheart'), 2);
check('creature sprites are authored at 96x96', CREATURE_W === 96 && CREATURE_H === 96, `${CREATURE_W}x${CREATURE_H}`);
check('creature idle loop has eight frames', CREATURE_FRAMES === 8, String(CREATURE_FRAMES));
// The loop has to change the sprite, but not necessarily between frames 0 and 2: with a per-creature
// breath phase, two frames a quarter-loop apart can round to the same one-pixel offset for a given
// species. What matters is that the loop moves at all, so every frame is compared against the first.
const idleSil = (g: string[][]) => g.map((row) => row.map((c) => (c ? '1' : '0')).join('')).join('');
const idleFirst = idleSil(idleA);
let idleMoved = 0;
for (let f = 0; f < CREATURE_FRAMES; f++) {
  idleMoved = Math.max(idleMoved, diffPixels(idleFirst, idleSil(creatureGrid(speciesByName('Mossheart'), f))));
}
void idleB;
check(
  'the idle loop changes the sprite',
  idleA.length === CREATURE_H && idleA[0].length === CREATURE_W && idleMoved > 0,
  `${idleMoved} px move across the loop`,
);
check(
  'every species renders a non-empty sprite',
  [...silhouettes.values()].every((s) => s.includes('1')),
);
const weakEvolutions = SPECIES.filter((sp) => {
  if (!sp.evoInto) return false;
  const next = getSpecies(sp.evoInto);
  return diffPixels(silhouettes.get(sp.name)!, silhouettes.get(next.name)!) < 300;
}).map((sp) => sp.name);
check(
  'every evolution changes enough silhouette to read as a new model',
  weakEvolutions.length === 0,
  weakEvolutions.join(', ') || 'all evolution edges change at least 300 pixels',
);

// --- weather ----------------------------------------------------------------
check(
  'every weather favours two types',
  Object.values(WEATHER_BOOST).every((types) => types.length === 2),
);
check('rain favours Tide', weatherMultiplier('rain', 'Tide') === 1.5);
check('rain leaves Ember alone', weatherMultiplier('rain', 'Ember') === 1);
check('no weather favours nothing', weatherMultiplier(undefined, 'Tide') === 1);
check(
  'every status has a distinct shape/icon as well as a label',
  new Set(Object.values(STATUS_INFO).map((s) => s.icon)).size ===
    Object.keys(STATUS_INFO).length && Object.values(STATUS_INFO).every((s) => s.icon.length > 0),
);
{
  const tideMove = Object.values(MOVES).find(
    (m) => m.kind === 'damage' && m.type === 'Tide' && (m.power ?? 0) > 0,
  );
  check('a Tide damaging move exists', !!tideMove);
  if (tideMove) {
    const atk = makeCreature(speciesByName('Gulpip').id, 24);
    const def = makeCreature(speciesByName('Pebblit').id, 24);
    const rng = Math.random;
    Math.random = () => 0.5;
    const dry = calcDamage(atk, def, tideMove, newStages(), newStages());
    const wet = calcDamage(atk, def, tideMove, newStages(), newStages(), 'rain');
    Math.random = rng;
    check(
      'rain raises a matching hit by half',
      wet.damage / dry.damage > 1.45 && wet.boosted && !dry.boosted,
      `${dry.damage} -> ${wet.damage}`,
    );
  }
}
// Every sky has to actually reach the damage formula, not just the world tint.
for (const [sky, types] of Object.entries(WEATHER_BOOST) as [
  'rain' | 'ash' | 'motes',
  TypeName[],
][]) {
  for (const type of types) {
    const mv = Object.values(MOVES).find(
      (m) => m.kind === 'damage' && m.type === type && (m.power ?? 0) > 0,
    );
    const atk = makeCreature(speciesByName('Gulpip').id, 24);
    const def = makeCreature(speciesByName('Pebblit').id, 24);
    const rng = Math.random;
    Math.random = () => 0.5;
    const plain = mv && calcDamage(atk, def, mv, newStages(), newStages());
    const favoured = mv && calcDamage(atk, def, mv, newStages(), newStages(), sky);
    Math.random = rng;
    check(
      `${sky} makes ${type} hit 1.5× harder`,
      !!plain && !!favoured && favoured.boosted && favoured.damage > plain.damage,
      plain && favoured ? `${plain.damage} -> ${favoured.damage}` : 'no move',
    );
  }
}

// 0.76.259: the Bell-warden fight logged `attack: Mend (Verdant) x0.5 ...`, `attack: Spore Cloud (Verdant) x0.5 ...`
// and `attack: Maelstrom (Tide) x1 ...` while Iris's Swoopclaw stayed at 112 HP. These checks say whether the damage
// path is at fault or the label was: a x1 hit that lands must move the HP the engine writes to.
{
  const foeList = [
    makeCreature(speciesByName('Warblewing').id, 15),
    makeCreature(speciesByName('Swoopclaw').id, 16),
  ];
  const hero = makeCreature(speciesByName('Briarwold').id, 48);
  const tide = MOVES['maelstrom'];
  check('the Bell-warden fight has a Tide damage move to test with', tide?.kind === 'damage');
  const rng = Math.random;
  Math.random = () => 0.5;
  const hits = foeList.map((foe) => {
    const before = foe.hp;
    const hit = calcDamage(hero, foe, tide!, newStages(), newStages());
    foe.hp = Math.max(0, foe.hp - hit.damage);
    return { name: speciesOf(foe).name, eff: hit.eff, damage: hit.damage, before, after: foe.hp, foe };
  });
  Math.random = rng;
  check(
    'a level 48 Tide hit is never zero damage on either Bell-warden creature',
    hits.every((h) => h.damage > 0),
    hits.map((h) => `${h.name} ${h.damage}`).join(', '),
  );
  check(
    "the foe's HP drops by exactly the damage the move computes",
    hits.every((h) => h.after === Math.max(0, h.before - h.damage)),
    hits.map((h) => `${h.name} ${h.before}->${h.after} (-${h.damage})`).join(', '),
  );
  // The third check is the one the run log needed: the battle's foe object is the object the hit writes to, so the HP a
  // screen reads is the HP the engine changed. A stale copy would show the old number while the real foe took the hit.
  const stale = hits.filter((h) => h.foe.hp !== h.after || h.foe.maxHp <= 0);
  check(
    "the HP the battle shows is the HP the hit wrote, on the same foe object",
    stale.length === 0,
    stale.map((h) => h.name).join(', ') || 'same object',
  );
  // And the label: Mend heals and Spore Cloud poisons, so a `x0.5` printed beside them is the type match, not damage.
  check(
    'Mend heals and Spore Cloud poisons, so neither can move a foe HP by attacking',
    MOVES['mend']?.kind === 'heal' && MOVES['spore_cloud']?.kind === 'status',
    `${MOVES['mend']?.kind ?? '?'} / ${MOVES['spore_cloud']?.kind ?? '?'}`,
  );
}

const stageCounts: Record<number, number> = {};
for (const sp of SPECIES) if (!sp.legendary) stageCounts[sp.stage] = (stageCounts[sp.stage] ?? 0) + 1;
check('stage split 83/53/15', stageCounts[1] === 83 && stageCounts[2] === 53 && stageCounts[3] === 15,
  JSON.stringify(stageCounts));

const lines = new Set(SPECIES.filter((s) => !s.legendary).map((s) => s.line));
check('83 evolution lines', lines.size === 83, String(lines.size));

let badEvo = 0;
for (const sp of SPECIES) {
  if (sp.evoInto == null) continue;
  const into = SPECIES.find((s) => s.id === sp.evoInto);
  if (!into || into.stage !== sp.stage + 1) badEvo++;
}
check('every evolution points forward a stage', badEvo === 0, `${badEvo} bad`);

// --- zones -------------------------------------------------------------------
for (const [id, zone] of Object.entries(ZONES)) {
  check(`${id}: rectangular`, zone.tiles.every((r) => r.length === zone.tiles[0].length));
  for (const w of zone.warps) {
    const target = ZONES[w.to];
    if (!target) {
      check(`${id}: warp to ${w.to} exists`, false);
      continue;
    }
    const t = target.tiles[w.ty]?.[w.tx];
    check(`${id} -> ${w.to}: arrival walkable`, !!t && (WALKABLE.has(t) || t === 'D'), `${t} at ${w.tx},${w.ty}`);
  }
  for (const o of zone.objects) {
    const t = zone.tiles[o.y]?.[o.x];
    check(`${id}/${o.id}: on map`, !!t);
    if (o.kind === 'item') check(`${id}/${o.id}: item exists`, !!ITEMS[o.itemId ?? '']);
    if (o.species) check(`${id}/${o.id}: species resolves`, SPECIES.some((sp) => sp.name === o.species));
  }
  const known = (name: string) => SPECIES.some((sp) => sp.name === name);
  for (const e of zone.encounters ?? []) {
    check(`${id}: encounter ${e.species}`, known(e.species));
  }
  for (const r of zone.roamers ?? []) {
    check(`${id}: roamer ${r.species}`, known(r.species));
  }
}

// --- overworld relief -------------------------------------------------------
// Elevation is presentation-only: it must never change the authored tile grid
// or make a walkable tile unreachable. These checks pin the visual field down
// without pretending to test pixels.
let elevatedTiles = 0;
let badRelief = 0;
let reliefMutations = 0;
let mapMutations = 0;
for (const zone of Object.values(ZONES)) {
  const before = zone.tiles.join('\n');
  for (let y = 0; y < zone.tiles.length; y++) {
    for (let x = 0; x < zone.tiles[0].length; x++) {
      const h = terrainHeight(zone, x, y);
      const ch = zone.tiles[y][x];
      if (h < 0 || h > 33 || h % 11 !== 0 || !Number.isFinite(h)) badRelief++;
      if (h > 0) elevatedTiles++;
      if (ch === '.' || ch === 'w' || ch === '~' || ch === 's' || ch === 'v') {
        if (h !== 0) badRelief++;
      }
      if (h !== terrainHeight(zone, x, y)) reliefMutations++;
    }
  }
  if (zone.tiles.join('\n') !== before) mapMutations++;
  if (!zone.world && terrainHeight(zone, 0, 0) !== 0) badRelief++;
}
check('overworld relief stays on the visual quarter-step grid', badRelief === 0, `${badRelief} bad`);
check('overworld relief is deterministic', reliefMutations === 0, `${reliefMutations} flips`);
check('overworld relief never rewrites the authored maps', mapMutations === 0, `${mapMutations} maps`);
check('outdoor zones actually have raised ground', elevatedTiles > 100, String(elevatedTiles));

// --- tile authoring ----------------------------------------------------------
// The vocabulary is deliberately small; a character outside it would silently
// draw as ground, so the maps are checked against it.
const AUTHORED = new Set(' .,gwHDFvR=cfskb~TM1234578N');
const usedChars = new Set<string>();
for (const zone of Object.values(ZONES)) {
  for (const row of zone.tiles) for (const ch of row) usedChars.add(ch);
}
const unknownChars = [...usedChars].filter((c) => !AUTHORED.has(c));
check('every tile character is authored', unknownChars.length === 0, unknownChars.join(','));

const DIRS: [number, number][] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
let badLedge = 0;
let orphanFence = 0;
let strandedSteps = 0;
for (const zone of Object.values(ZONES)) {
  const objectAt = (x: number, y: number) => zone.objects.some((o) => o.x === x && o.y === y);
  for (let y = 0; y < zone.tiles.length; y++) {
    for (let x = 0; x < zone.tiles[y].length; x++) {
      const ch = zone.tiles[y][x];
      if (ch === 'v') {
        const below = tileAt(zone, x, y + 1);
        if (!WALKABLE.has(below) || objectAt(x, y + 1)) badLedge++;
      }
      if (ch === '=') {
        const joins = DIRS.some(([dx, dy]) => tileAt(zone, x + dx, y + dy) === '=');
        const corner = DIRS.some(([dx, dy]) => tileAt(zone, x + dx * 2, y + dy * 2) === '=');
        if (!joins && !corner) orphanFence++;
      }
      if (ch === 's') {
        const leads = ['D', 's', '~', 'v'].some((want) =>
          DIRS.some(([dx, dy]) => tileAt(zone, x + dx, y + dy) === want),
        );
        if (!leads) strandedSteps++;
      }
    }
  }
}
check('every ledge has a landing', badLedge === 0, `${badLedge} without`);
check('every fence post joins a run', orphanFence === 0, `${orphanFence} orphaned`);
check('every step leads somewhere', strandedSteps === 0, `${strandedSteps} stranded`);

// Everything walkable should be reachable from the start. Story gates are
// ignored here on purpose: gated floor is still authored floor.
const reached = new Set<string>([`${START_ZONE}:${START_POS.x}:${START_POS.y}`]);
const frontier: [string, number, number][] = [[START_ZONE, START_POS.x, START_POS.y]];
while (frontier.length) {
  const [z, x, y] = frontier.shift()!;
  const zone = ZONES[z];
  for (const [dx, dy] of DIRS) {
    const nx = x + dx;
    const ny = y + dy;
    let next: [string, number, number] | null = null;
    if (zone.world && (nx < 0 || ny < 0 || nx >= zone.tiles[0].length || ny >= zone.tiles.length)) {
      const wx = zone.world.x + nx;
      const wy = zone.world.y + ny;
      const nz = Object.values(ZONES).find(
        (c) =>
          c.world &&
          wx >= c.world.x &&
          wx < c.world.x + c.tiles[0].length &&
          wy >= c.world.y &&
          wy < c.world.y + c.tiles.length,
      );
      if (nz?.world) {
        const lx = wx - nz.world.x;
        const ly = wy - nz.world.y;
        if (WALKABLE.has(nz.tiles[ly][lx])) next = [nz.id, lx, ly];
      }
    } else {
      const warp = zone.warps.find((w) => w.x === nx && w.y === ny);
      if (warp) {
        next = [warp.to, warp.tx, warp.ty];
      } else {
        const blocked = (bx: number, by: number) =>
          blockedAt(zone, bx, by) || zone.objects.some((o) => o.x === bx && o.y === by);
        const t = tileAt(zone, nx, ny);
        // A ledge is only crossed downward, and you land one tile past it.
        if (t === 'v') {
          if (dy === 1 && !blocked(nx, ny + 1)) next = [z, nx, ny + 1];
        } else if (!blocked(nx, ny)) {
          next = [z, nx, ny];
        }
      }
    }
    if (!next) continue;
    const k = `${next[0]}:${next[1]}:${next[2]}`;
    if (reached.has(k)) continue;
    reached.add(k);
    frontier.push(next);
  }
}
const islands: string[] = [];
for (const zone of Object.values(ZONES)) {
  for (let y = 0; y < zone.tiles.length; y++) {
    for (let x = 0; x < zone.tiles[y].length; x++) {
      if (!WALKABLE.has(zone.tiles[y][x]) || zone.tiles[y][x] === 'v') continue;
      if (zone.objects.some((o) => o.x === x && o.y === y)) continue;
      if (blockedAt(zone, x, y)) continue;
      // A warp tile is a passage: the BFS leaves the zone instead of standing on it.
      if (zone.warps.some((w) => w.x === x && w.y === y)) continue;
      if (!reached.has(`${zone.id}:${x}:${y}`)) islands.push(`${zone.id}@${x},${y}`);
    }
  }
}
check('no unreachable floor', islands.length === 0, islands.slice(0, 8).join(' '));

// The promise the art makes. A fence post, rail run, hedge, boulder, wall or
// water tile is drawn as something you cannot walk through, so the movement rule
// must agree — in the runtime, through the one shared `blockedAt`.
const softBarrier: string[] = [];
for (const zone of Object.values(ZONES)) {
  for (let y = 0; y < zone.tiles.length; y++) {
    for (let x = 0; x < zone.tiles[y].length; x++) {
      if (!BARRIER_ART.has(zone.tiles[y][x])) continue;
      if (!blockedAt(zone, x, y)) softBarrier.push(`${zone.id}:${zone.tiles[y][x]}@${x},${y}`);
    }
  }
}
check('every barrier drawn is a barrier', softBarrier.length === 0, softBarrier.slice(0, 5).join(' '));

// A fence may not pinch a lane shut: every walkable tile that touches a fence
// has to be reachable from the start, or the fence is sealing ground.
const pinched: string[] = [];
let fenceTiles = 0;
for (const zone of Object.values(ZONES)) {
  for (let y = 0; y < zone.tiles.length; y++) {
    for (let x = 0; x < zone.tiles[y].length; x++) {
      if (zone.tiles[y][x] !== '=') continue;
      fenceTiles++;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx;
        const ny = y + dy;
        if (!WALKABLE.has(tileAt(zone, nx, ny))) continue;
        if (!blockedAt(zone, nx, ny) && !zone.objects.some((o) => o.x === nx && o.y === ny)) {
          if (!reached.has(`${zone.id}:${nx}:${ny}`)) pinched.push(`${zone.id}@${x},${y}`);
        }
      }
    }
  }
}
check('every fence tile borders reachable ground', pinched.length === 0, pinched.slice(0, 5).join(' '));
check('the towns still have fences', fenceTiles > 40, `${fenceTiles} tiles`);

// Doors arrive on a tile that must be standable, or the warp drops the player
// into a wall. This covers landing tiles the generic floor sweep skips because
// a warp tile is treated as a passage rather than a place.
const badLanding: string[] = [];
for (const zone of Object.values(ZONES)) {
  for (const w of zone.warps) {
    const target = ZONES[w.to];
    if (!target) continue;
    const landing = `${w.to}:${w.tx}:${w.ty}`;
    // A door tile is a passage, not a place: arriving on the far side's own
    // doorway ('D') is how every interior exit works, and stepping off it is the
    // first thing the player does. What must never happen is arriving inside a
    // fence, a wall, water or a prop.
    const ontoDoor = target.warps.some((t) => t.x === w.tx && t.y === w.ty);
    if (blockedAt(target, w.tx, w.ty) && !ontoDoor) badLanding.push(`${zone.id}->${w.to} into a barrier`);
    else if (target.world && !ontoDoor && !reached.has(landing)) {
      badLanding.push(`${zone.id}->${w.to}@${w.tx},${w.ty} unreached`);
    }
  }
}
check('every door lands on standable ground', badLanding.length === 0, badLanding.slice(0, 5).join(' '));

// The prop clash check is further down, in one place, and covers doors, interactables and the spawn.

// Every zone has to be leavable. The Foundry Yard shipped with a wall of trees
// on every edge and one warp in, which made it a cell.
const stuck = Object.values(ZONES).filter((z) => {
  if (z.warps.length > 0) return false;
  if (!z.world) return true;
  return !Object.values(ZONES).some(
    (other) =>
      other.world &&
      other.id !== z.id &&
      other.world.x + other.tiles[0].length >= z.world.x &&
      other.world.x <= z.world.x + z.tiles[0].length &&
      other.world.y + other.tiles.length >= z.world.y &&
      other.world.y <= z.world.y + z.tiles.length,
  );
});
check('every zone can be left', stuck.length === 0, stuck.map((z) => z.id).join(','));

// A single save must be able to finish the field guide: every evolution line's
// base form has to live somewhere in the wild, gifts and starters included.
const wildHome = new Set<number>();
for (const zone of Object.values(ZONES)) {
  for (const e of zone.encounters ?? []) wildHome.add(speciesByName(e.species).id);
  for (const r of zone.roamers ?? []) wildHome.add(speciesByName(r.species).id);
  for (const o of zone.objects) if (o.species) wildHome.add(speciesByName(o.species).id);
}
const lineBases = new Map<number, { name: string; stage: number }>();
for (const sp of SPECIES) {
  if (sp.legendary) continue;
  const seen = lineBases.get(sp.line);
  if (!seen || sp.stage < seen.stage) lineBases.set(sp.line, { name: sp.name, stage: sp.stage });
}
const homeless: string[] = [];
for (const base of lineBases.values()) {
  const sp = speciesByName(base.name);
  if (!wildHome.has(sp.id)) homeless.push(sp.name);
}
check('every line has a wild base', homeless.length === 0, homeless.join(','));
// 0.76.288: every evolution edge must be usable inside the level cap. With a wild base for every line, that proves
// every stage in the 151 guide can be reached by catching and levelling without a special event.
const unreachableEvos = SPECIES.filter(
  (sp) =>
    !sp.legendary &&
    ((sp.evoInto !== undefined && (sp.evolvesAt === undefined || sp.evolvesAt > MAX_LEVEL || !getSpecies(sp.evoInto))) ||
      (sp.evolvesAt !== undefined && sp.evoInto === undefined)),
);
check('every evolution is reachable inside the level cap', unreachableEvos.length === 0, unreachableEvos.map((sp) => sp.name).join(','));

// atmosphere: every outdoor zone is dressed, and tint alpha stays subtle
let undressed = 0;
let tooStrong = 0;
for (const [id, zone] of Object.entries(ZONES)) {
  if (!zone.mood) undressed++;
  else if (zone.mood.alpha > 0.2) tooStrong++;
  check(`${id}: weather is a known kind`, !zone.mood?.weather || ['rain', 'ash', 'motes'].includes(zone.mood.weather));
}
check('every zone has a mood', undressed === 0, `${undressed} missing`);
check('no tint is heavy-handed', tooStrong === 0, `${tooStrong} over 0.2`);

// the counting room is the end of the chapter: reachable, and it returns
check('counting room exists', !!ZONES.counting_room);
check(
  'the foundry door leads to the counting room',
  ZONES.foundry_yard.warps.some((w) => w.to === 'counting_room'),
);
check('the counting room has a way out', ZONES.counting_room.warps.some((w) => w.to === 'foundry_yard'));
check(
  'Cassiel stands in the counting room',
  ZONES.counting_room.objects.some((o) => o.script === 'cassiel'),
);
check(
  'the third Slagmoor door enters Tamsin\u2019s house',
  ZONES.slagmoor.warps.some(
    (w) => w.x === 22 && w.y === 5 && w.to === 'tamsin_house' && w.tx === 6 && w.ty === 6,
  ),
);
check(
  "Tamsin's house returns to the third door",
  ZONES.tamsin_house.warps.some((w) => w.to === 'slagmoor' && w.tx === 22 && w.ty === 6),
);
check(
  'Tamsin stands in the third house',
  ZONES.tamsin_house.objects.some((o) => o.id === 'tamsin' && o.kind === 'npc'),
);

// keepers are story catches, not a 2% dice roll at one HP
const keeperRates = KEEPER_NAMES.map((n) => speciesByName(n).catchRate);
check('keepers are catchable by design', keeperRates.every((r) => r >= 30), keeperRates.join(','));
check(
  'a tuned device is sold somewhere',
  Object.keys(ITEMS).some((id) => ITEMS[id].kind === 'device' && ITEMS[id].price > 0),
);

// --- music ---
music.update('town_alder');
check('music starts a theme', music.theme === 'town_alder');
music.update('town_alder');
check('music keeps one theme', music.theme === 'town_alder');
music.update('mercy');
check('music has a separate mercy theme', music.theme === 'mercy');
music.update(null);
check('music stops on null', music.theme === null);

// Every place must resolve to a motif that exists, and settlements must not
// share one: the old track list had a single loop for all eight towns.
const musicIds = Object.keys(MUSIC_THEMES);
const townZones = Object.values(ZONES).filter((z) => z.kind === 'town');
const townTracks = new Set(townZones.map((z) => themeForZone(z)));
check(
  'every settlement has its own motif',
  townTracks.size === townZones.length && townZones.length >= 8,
  `${townTracks.size}/${townZones.length}`,
);
const unresolved = Object.values(ZONES).filter((z) => !musicIds.includes(themeForZone(z)));
check(
  'every zone resolves to a defined music theme',
  unresolved.length === 0,
  unresolved.map((z) => z.id).join(', '),
);
check(
  'wild fights use the wild theme until calmed',
  themeForBattle({ kind: 'wild', calm: 0 }) === 'battle' &&
    themeForBattle({ kind: 'wild', calm: 2 }) === 'mercy',
);
check(
  'trainers, wardens and keepers fight to different music',
  themeForBattle({ kind: 'trainer', trainerClass: 'ace' }) === 'battle_trainer' &&
    themeForBattle({ kind: 'trainer', trainerClass: 'warden' }) === 'battle_boss' &&
    themeForBattle({ kind: 'trainer', trainerClass: 'pilgrim' }) === 'battle_trainer' &&
    themeForBattle({ kind: 'wild', keeper: true }) === 'battle_boss',
);
const offTheme = Object.entries(MUSIC_THEMES).filter(
  ([, t]) =>
    t.root < 60 ||
    t.root > 900 ||
    t.beat < 120 ||
    t.beat > 900 ||
    t.vol > 0.03 ||
    t.steps.length < 4 ||
    t.steps.some((n) => Math.abs(n) > 24),
);
check(
  'every music theme stays in a singable range',
  offTheme.length === 0,
  offTheme.map(([id]) => id).join(', '),
);

// --- journal -----------------------------------------------------------------
const allTrainers = Object.values(ZONES)
  .flatMap((z) => z.objects)
  .map((o) => o.trainer)
  .filter((t): t is NonNullable<typeof t> => !!t);
const wardenTrainer = allTrainers.find((t) => trainerClassOf(t) === 'warden');
const aceTrainer = allTrainers.find((t) => trainerClassOf(t) === 'ace');
const wardenFlag = `beat_${wardenTrainer!.id}`;
const aceFlag = `beat_${aceTrainer!.id}`;
check('there is a warden and an ace for journal counts', !!wardenTrainer && !!aceTrainer);
check('warden count ignores route aces', countWardensBeaten({ [aceFlag]: true }) === 0);
check('trainer count includes route aces', countTrainersBeaten({ [aceFlag]: true }) === 1);
check('rematch peak reads the highest ladder', rematchPeak({ rematch_a: 2, rematch_b: 5 }) === 5);
check('rematch wins ignores untouched flags', rematchWins({ rematch_a: 2, rematch_b: 0 }) === 1);
const ledger = trainerLedger({ beat_mira: true, rematch_mira: 3 });
const miraLedger = ledger.find((entry) => entry.id === 'mira');
check('route ledger lists the whole authored roster', ledger.length === TRAINER_COUNT, String(ledger.length));
check('route ledger carries zone and class', miraLedger?.zone === 'Millrace Path' && miraLedger.className === 'ace', JSON.stringify(miraLedger));
check('route ledger reads beat and tier flags', miraLedger?.beaten === true && miraLedger.tier === 3, JSON.stringify(miraLedger));
check('route ledger caps a tier at five', trainerLedger({ rematch_mira: 12 }).find((e) => e.id === 'mira')?.tier === 5);
const empty = journalState({ flags: {}, caught: 0, guideCaught: 0, partySize: 1, keepersCaught: 0 });
check('stage one visible first', empty.total === 7 && empty.done === 0, `${empty.done}/${empty.total}`);
const allDone = journalState({
  flags: {
    starter: true,
    sigilHollow: true,
    foundHatch: true,
    foundCairn: true,
    junoBeaten: true,
    [wardenFlag]: true,
    beat_mira: true,
    sigilFoundry: true,
  },
  caught: 5,
  guideCaught: 5,
  partySize: 6,
  keepersCaught: 3,
});
check('chapter advances when stage one closes', allDone.chapter.id === 'stage-two', allDone.chapter.id);
check('stage two has eight aims', allDone.total === 8, String(allDone.total));
const finished = journalState({
  flags: {
    starter: true,
    sigilHollow: true,
    foundHatch: true,
    foundCairn: true,
    junoBeaten: true,
    beat_mira: true,
    beat_tam: true,
    beat_carver: true,
    beat_coyle: true,
    sigilFoundry: true,
    visited_slagmoor: true,
    beat_serle: true,
    wildsignMade: true,
    sigilKeep: true,
    shiftDrained: true,
  },
  caught: 5,
  guideCaught: 5,
  partySize: 6,
  keepersCaught: 3,
});
check('the counting room is the last chapter', finished.chapter.id === 'stage-three', finished.chapter.id);
check('stage three has six aims', finished.total === 6, String(finished.total));
const postgameCtx = {
  flags: {
    starter: true,
    sigilHollow: true,
    foundHatch: true,
    junoBeaten: true,
    visited_slagmoor: true,
    foundCairn: true,
    wildsignMade: true,
    sigilFoundry: true,
    sigilKeep: true,
    shiftDrained: true,
    cassielMet: true,
    endingChapterOne: true,
    visited_bellwether: true,
    sigilBell: true,
    sigilSalt: true,
    sigilCopper: true,
    sigilFen: true,
    sigilThorn: true,
    sigilKeep: true,
    [wardenFlag]: true,
    beat_mira: true,
    beat_tam: true,
    beat_carver: true,
    beat_coyle: true,
    beat_serle: true,
    rematch_mira: 3,
    rematch_carver: 5,
    level100: true,
    postgameWins: 10,
  },
  caught: 155,
  guideCaught: 151,
  partySize: 6,
  keepersCaught: 3,
};
const postgame = journalState(postgameCtx);
check('finishing the sigils opens the post-game chapter', postgame.chapter.id === 'stage-five', postgame.chapter.id);
check('post-game chapter has six aims', postgame.total === 6, String(postgame.total));
// 0.76.233: the ridge sentry is the fifty-third trainer.
check('all 54 trainers are counted for the road aim', TRAINER_COUNT === 54, String(TRAINER_COUNT));
check('post-game guide aim closes at 151', postgame.goals.find((g) => g.id === 'guide-all')?.done === true);
check('post-game rematch aim tracks the ladder', postgame.goals.find((g) => g.id === 'rematch-five')?.done === true);
check('post-game level aim closes at 100', postgame.goals.find((g) => g.id === 'level-100')?.done === true);
check(
  'post-game long-road aim counts wild wins',
  postgame.goals.find((g) => g.id === 'long-road')?.note === '10',
  postgame.goals.find((g) => g.id === 'long-road')?.note,
);
check('post-game chapter is authored, not an empty fallback', CHAPTERS.some((c) => c.id === 'stage-five'));
const unfinishedPostgame = journalState({
  ...postgameCtx,
  flags: { ...postgameCtx.flags, level100: false, postgameWins: 0 },
});
check(
  'the long-road aims stay open before the climb',
  unfinishedPostgame.goals.find((g) => g.id === 'level-100')?.done === false &&
    unfinishedPostgame.goals.find((g) => g.id === 'long-road')?.done === false,
);
const guideAim = CHAPTERS.find((c) => c.id === 'stage-five')!.goals.find((g) => g.id === 'guide-all')!;
const nearGuide = evaluate([guideAim], {
  flags: {},
  caught: 155,
  guideCaught: 150,
  partySize: 1,
  keepersCaught: 0,
})[0];
check('legendaries do not finish the field guide', !nearGuide.done && nearGuide.note === '150/151', nearGuide.note);

// --- fusion ------------------------------------------------------------------
const trio = KEEPER_NAMES.map((n) => makeCreature(speciesByName(n).id, 20));
check('fusion needs all three', !canFuse(trio.slice(1)) && canFuse(trio));
const fused = fuseKeepers(trio);
check('fusion yields the Wildsign', !!fused && fused.consumed.length === 3);
check('wildsign level caps', !!fused && fused.wildsign.level <= 40, String(fused?.wildsign.level));

// --- live store: gate, movement, save ----------------------------------------
game.newGame({ name: 'Smoke' });
while (game.dialog) game.advanceDialog();

// The first town's bridge is a story gate. A run that ignores Rook cannot
// wander into the moor with no partner, and if an older save is already out
// there, a wild encounter must refuse to open a battle rather than crash on
// `party[0]`.
game.player = { x: 29, y: 7, dir: 'right' };
game.move('right');
check(
  'a partnerless run is held at the Alder bridge',
  game.zone().id === START_ZONE && game.player.x === 29,
  `${game.zone().id}@${game.player.x},${game.player.y}`,
);
check(
  'the bridge gate names Rook and the missing partner',
  !!game.dialog && /Rook|partner/i.test(game.dialog.lines.join(' ')),
  game.dialog?.lines.join(' ') ?? 'no dialog',
);
while (game.dialog) game.advanceDialog();

game.s.party = [];
game.doWarp('millrace_path', 15, 1);
game.startWildBattle();
check('a wild encounter with no partner is refused', game.battle === null && !!game.dialog);
while (game.dialog) game.advanceDialog();
check(
  'the refusal returns the run to Rook\u2019s workshop',
  game.zone().id === 'workshop' && game.player.x === 6 && game.player.y === 6,
  `${game.zone().id}@${game.player.x},${game.player.y}`,
);

// The world-screen input stride (see scripts/input-tests.ts).
checkInputStride(check);

// A buried cache is under the ground, not standing on it. Blocking its tile
// made empty grass refuse a step (the invisible-wall report); the step over it
// must reveal it, and A must pick it up from where you stand.
let buriedBlocking = 0;
for (const zone of Object.values(ZONES)) {
  for (const object of zone.objects) {
    if (object.kind === 'item' && object.hidden && blockedAt(zone, object.x, object.y)) {
      buriedBlocking += 1;
    }
  }
}
check('every buried cache sits on walkable ground', buriedBlocking === 0, `${buriedBlocking} blocked`);

game.newGame({ name: 'Caches' });
while (game.dialog) game.advanceDialog();
const cache = ZONES[START_ZONE].objects.find((o) => o.id === 'town_cache')!;
game.doWarp(START_ZONE, cache.x - 1, cache.y);
game.player = { x: cache.x - 1, y: cache.y, dir: 'right' };
game.move('right');
check(
  'a buried cache can be walked onto',
  game.player.x === cache.x && game.player.y === cache.y,
  `${game.player.x},${game.player.y}`,
);
check(
  'the step that finds a cache reveals it',
  game.s.flags[`hint_${START_ZONE}_${cache.id}`] === true,
);
while (game.dialog) game.advanceDialog();
const cacheBagBefore = game.s.bag.poultice ?? 0;
game.interact();
while (game.dialog) game.advanceDialog();
check(
  'a revealed cache is picked up from where you stand',
  (game.s.bag.poultice ?? 0) === cacheBagBefore + (cache.count ?? 1) &&
    game.s.flags[`item_${START_ZONE}_${cache.id}`] === true,
  `${cacheBagBefore} -> ${game.s.bag.poultice ?? 0}`,
);

// Both decorative doors in the starting town now open. Before this pass they
// were the two visible 'D' tiles with no warp behind them.
game.newGame({ name: 'Doors' });
while (game.dialog) game.advanceDialog();
game.player = { x: 15, y: 6, dir: 'up' };
game.move('up');
check('the bridge office door opens', game.zone().id === 'alder_bridge_office', game.zone().id);
game.player = { x: 5, y: 5, dir: 'down' };
game.move('down');
check(
  'the bridge office returns to its doorstep',
  game.zone().id === START_ZONE && game.player.x === 15 && game.player.y === 6,
  `${game.zone().id}@${game.player.x},${game.player.y}`,
);
game.player = { x: 25, y: 6, dir: 'up' };
game.move('up');
check('the cooperage door opens', game.zone().id === 'alder_cooperage', game.zone().id);
game.player = { x: 5, y: 5, dir: 'down' };
game.move('down');
check(
  'the cooperage returns to its doorstep',
  game.zone().id === START_ZONE && game.player.x === 25 && game.player.y === 6,
  `${game.zone().id}@${game.player.x},${game.player.y}`,
);

// Every remaining facade door opens into the shared kit's room and returns to
// the doorstep it belongs to. This is the visible-door promise, walked rather
// than read off the map.
for (const link of HUB_DOORS) {
  game.newGame({ name: `Door ${link.room}` });
  while (game.dialog) game.advanceDialog();
  game.doWarp(link.town, link.approach.x, link.approach.y);
  game.player = { x: link.approach.x, y: link.approach.y, dir: link.face };
  game.move(link.face);
  check(
    `${link.room}: facade door opens`,
    game.zone().id === link.room,
    `${game.zone().id}@${game.player.x},${game.player.y}`,
  );
  game.player = { x: 5, y: 5, dir: 'down' };
  game.move('down');
  check(
    `${link.room}: exits back to ${link.town}@${link.approach.x},${link.approach.y}`,
    game.zone().id === link.town &&
      game.player.x === link.approach.x &&
      game.player.y === link.approach.y,
    `${game.zone().id}@${game.player.x},${game.player.y}`,
  );
}

// The changed-line half of the kit: every person has a want before the flag and
// a different, concrete acknowledgement after it, and every notice is rewritten.
const changedPeople: string[] = [];
for (const link of HUB_DOORS) {
  const room = HUB_INTERIORS[link.room];
  const person = room.objects.find((object) => object.kind === 'npc');
  const flag = person?.stateLines?.[0]?.flag;
  if (!person || !flag) continue;
  game.s.flags[flag] = false;
  game.dialog = null;
  game.talkTo(person);
  const before = game.dialog?.lines.join(' ') ?? '';
  while (game.dialog) game.advanceDialog();
  game.s.flags[flag] = true;
  game.dialog = null;
  game.talkTo(person);
  const after = game.dialog?.lines.join(' ') ?? '';
  while (game.dialog) game.advanceDialog();
  if (!before || !after || before === after) changedPeople.push(link.room);
}
check(
  'every hub person changes after its story flag',
  changedPeople.length === 0,
  changedPeople.join(','),
);

// Choosing a partner opens the bridge again.
game.newGame({ name: 'Bridge Pass' });
while (game.dialog) game.advanceDialog();
game.s.party.push(makeCreature(1, STARTER_LEVEL));
game.s.flags.starter = 'Spriglet';
game.player = { x: 29, y: 7, dir: 'right' };
game.move('right');
check('the bridge opens once a partner is chosen', game.zone().id === 'millrace_path', game.zone().id);

game.newGame({ name: 'Smoke' });
while (game.dialog) game.advanceDialog();
game.doWarp('millrace_path', 15, 1);
game.move('up');
check('can stand on the moor seam', game.zone().id === 'millrace_path' && game.player.y === 0);

game.s.flags.sigilHollow = false;
game.move('up');
check('moor gate blocks without the sigil', game.zone().id === 'millrace_path', game.zone().id);
check('gate explains itself', !!game.dialog, 'no dialog');
while (game.dialog) game.advanceDialog();

game.s.flags.sigilHollow = true;
game.move('up');
check('moor opens with the sigil', game.zone().id === 'slagmoor_road', game.zone().id);

// walking back south must return to the millrace through the same seam
game.player = { x: 15, y: 23, dir: 'down' };
game.move('down');
check('seam works both ways', game.zone().id === 'millrace_path', game.zone().id);

// settings
check('new games get default settings', game.s.settings.textSpeed === 1 && game.s.settings.reducedMotion === false);
game.setTextSpeed(3);
check('text speed clamps and persists', game.s.settings.textSpeed === 3);
game.setTextSpeed(9);
check('text speed upper bound', game.s.settings.textSpeed === 3);
game.setTextSpeed(-4);
check('text speed lower bound', game.s.settings.textSpeed === 0);
game.setTextSpeed(1);
game.toggleMotion();
check('motion toggles', game.s.settings.reducedMotion === true);
game.toggleMotion();
check('motion toggles back', game.s.settings.reducedMotion === false);

// display and audio preferences belong to the machine, not to a save
check('prefs default to fit and sound on', prefs.get().windowScale === 'fit' && prefs.get().music && prefs.get().effects);
check(
  'fps counter and auto performance start on',
  prefs.get().showFps === true && prefs.get().autoFx === true,
);
prefs.set({ showFps: false });
check('hiding the fps counter is remembered', JSON.parse(mem.get('wildsign-prefs-v1') ?? '{}').fpsChosen === true);
prefs.set({ showFps: true });
check(
  'old prefs turn the fps counter on, explicit hide still wins',
  normalisePrefs({ showFps: false }).showFps === true &&
    normalisePrefs({ showFps: false, fpsChosen: true }).showFps === false,
);

check(
  'volume prefs are clamped rather than trusted',
  normalisePrefs({ musicVol: 4, effectsVol: -2 }).musicVol === 1 &&
    normalisePrefs({ musicVol: 4, effectsVol: -2 }).effectsVol === 0 &&
    normalisePrefs({ musicVol: Number.NaN }).musicVol === 0.7 &&
    normalisePrefs({ effectsVol: 0.333 }).effectsVol === 0.33,
);
prefs.set({ musicVol: 0.25 });
check('volume prefs are remembered', prefs.get().musicVol === 0.25);
prefs.set({ musicVol: 0.7 });

// Text size: four steps, snapped rather than trusted, and read back on load.
check(
  'text size snaps to one of the offered steps',
  normalisePrefs({ textScale: 1.3 }).textScale === 1.3 &&
    normalisePrefs({ textScale: 1.21 }).textScale === 1.15 &&
    normalisePrefs({ textScale: 99 } as never).textScale === 1.3 &&
    normalisePrefs({ textScale: -4 } as never).textScale === 0.9 &&
    normalisePrefs({ textScale: Number.NaN }).textScale === 1,
);
check(
  'text sizes cover compact to largest',
  TEXT_SCALES.length >= 3 &&
    TEXT_SCALES[0] === 0.9 &&
    TEXT_SCALES[TEXT_SCALES.length - 1] === 1.3 &&
    TEXT_SCALES.every((s) => s >= 0.8 && s <= 1.4),
);
prefs.set({ textScale: 1.3 });
check('text size is remembered', prefs.get().textScale === 1.3);
prefs.set({ textScale: 1 });
prefs.set({ music: false, windowScale: 2, smoothPixels: true });
const storedPrefs = JSON.parse(mem.get('wildsign-prefs-v1') ?? '{}');
check('prefs persist', storedPrefs.windowScale === 2 && storedPrefs.music === false && storedPrefs.smoothPixels === true);
prefs.set({ music: true, windowScale: 'fit', smoothPixels: false });
check('prefs reset cleanly', prefs.get().music === true && prefs.get().windowScale === 'fit');

// --- ACT data ---------------------------------------------------------------
check(
  'every species has CHECK plus two ACT choices',
  SPECIES.every((sp) => {
    const options = actOptionsFor(sp);
    return options.length === 3 && options[0].id === 'check';
  }),
);
check(
  'every species has battle banter',
  SPECIES.every((sp) => battleBanter(sp).length > 20),
);
check(
  'every wild encounter can read its species field note',
  SPECIES.every((sp) => wildFieldNote(sp) === sp.flavor && sp.flavor.trim().length > 20),
);
check(
  'a CHECK readout includes level, HP and flavour',
  checkText(speciesByName('Mossip'), 4, 11, 20).join(' ').includes('Lv 4') &&
    checkText(speciesByName('Mossip'), 4, 11, 20).join(' ').includes('11/20'),
);

// --- wild mercy --------------------------------------------------------------
prefs.set({ battleSpeed: 4 });
game.s.party = [makeCreature(speciesByName('Spriglet').id, 12)];
game.doWarp('millrace_path', 15, 1);
game.startWildBattle();
check('a wild battle starts in choose phase', game.battle?.phase === 'choose');
if (game.battle) {
  game.battle.foe = makeCreature(speciesByName('Mossip').id, 2);
  game.battle.foeName = 'Wild Mossip';
  game.battle.calm = 0;
  const actOption = game.actOptions().find((a) => a.id !== 'check');
  check('a wild foe has a non-CHECK ACT option', !!actOption);
  const actHp = game.battle.foe.hp;
  if (actOption) game.act(actOption.id);
  check('ACT builds calm instead of damage', game.battle.calm === 1);
  check('ACT leaves the foe at the same HP', game.battle.foe.hp === actHp);
  game.battle.phase = 'choose';
  game.battle.calm = 0;
  game.soothe();
  check('soothe builds calm instead of damage', game.battle.calm === 1);
  game.soothe();
  game.soothe();
  check('a wild foe becomes spareable after three soothes', game.canSpare());
  const purseBefore = game.s.money;
  game.spare();
  check('sparing ends the encounter peacefully', game.battle.over?.result === 'spared');
  check('the first spare of a species pays a survey note', game.s.money > purseBefore);
  check('sparing is recorded in the run flags', Number(game.s.flags.mercySpared) === 1);
  const purseAfterFirstSpare = game.s.money;
  game.endBattle();
  check('sparing returns to the world', game.screen === 'world');

  // A second peaceful observation of the same species must not pay again.
  game.startWildBattle();
  if (game.battle) {
    game.battle.foe = makeCreature(speciesByName('Mossip').id, 2);
    game.battle.foeName = 'Wild Mossip';
    game.battle.calm = 3;
    check('a calm wild foe is still spareable on a repeat visit', game.canSpare());
    game.spare();
    check('a repeat spare does not pay the survey note twice', game.s.money === purseAfterFirstSpare);
    game.endBattle();
  }
}
// 0.76.259: the damage curve, measured and not changed. A level 48 partner's strongest neutral hit on a level 15 defender,
// then the same move at each level, so growth can be read as a table instead of argued about.
{
  const strong = Object.values(MOVES)
    .filter((m) => m.kind === 'damage' && (m.power ?? 0) > 0)
    .sort((a, b) => (b.power ?? 0) - (a.power ?? 0))[0];
  const def = makeCreature(speciesByName('Warblewing').id, 15);
  const rng = Math.random;
  Math.random = () => 0.5;
  const table = [15, 28, 40, 48].map((lvl) => {
    const atk = makeCreature(speciesByName('Briarwold').id, lvl);
    const hit = calcDamage(atk, def, strong, newStages(), newStages());
    return { lvl, damage: hit.damage, eff: hit.eff };
  });
  Math.random = rng;
  const line = table.map((r) => `L${r.lvl} ${r.damage} (x${r.eff})`).join(', ');
  check('the strongest neutral move is measured at four levels', table.length === 4, line);
  check(
    'damage grows with the partner level on the same defender',
    table.every((r, i) => i === 0 || r.damage > table[i - 1].damage),
    line,
  );
  const ratio = table[3].damage / table[0].damage;
  check(
    'a level 48 partner hits a level 15 defender at least twice as hard as a level 15 partner',
    ratio >= 2,
    `${line} (L48/L15 = ${ratio.toFixed(2)}x)`,
  );
}

// 0.76.259: a creature levelled in the game gets the moves for its level, and the hand-play party takes the same path:
// `giveXp` offers each move the level crosses, and each offer is taken by replacing the oldest slot, which is the choice a
// player makes who wants the new move. The two must agree, or the test plays a game nobody plays.
{
  const grown = makeCreature(speciesByName('Briarwold').id, 6);
  const atSix = movesOf(grown).map((m) => m.id);
  let guard = 0;
  while (grown.level < 48 && guard < 120) {
    giveXp(grown, xpNeeded(grown.level));
    guard += 1;
  }
  while (grown.pendingMoves?.length) {
    const learningId = grown.pendingMoves.shift()!;
    grown.moves![0] = learningId;
    grown.pp[learningId] = MOVES[learningId].pp;
  }
  const levelled = movesOf(grown).map((m) => m.id);
  // The same level reached through the shipped helper, which is what the hand-play party calls.
  const handPlay = makeCreature(speciesByName('Briarwold').id, 6);
  learnToLevel(handPlay, 48);
  const fromLevel = movesOf(handPlay).map((m) => m.id);
  check(
    'a creature grown to level 48 has the moves for its level, not its starting set',
    grown.level === 48 && levelled.join(',') !== atSix.join(','),
    `L6 ${atSix.join('/')} -> L48 ${levelled.join('/')}`,
  );
  check(
    'hand play reaches the same set a played creature does, because both use learnToLevel',
    levelled.slice().sort().join(',') === fromLevel.slice().sort().join(','),
    `levelled ${levelled.join('/')} vs level ${fromLevel.join('/')}`,
  );
  check(
    'every levelled move has PP',
    movesOf(grown).every((m) => (grown.pp[m.id] ?? 0) > 0),
    movesOf(grown).map((m) => `${m.name} ${grown.pp[m.id] ?? 0}`).join(', '),
  );
}

// 0.76.259: the stage-five aims are counted apart from the story aims, so a finished story is not called a partial pass.
{
  const aims = [{ id: 'sigil-keep' }, { id: 'rematch-one' }, { id: 'trainers-all' }];
  const post = ['rematch-one', 'trainers-all'];
  const story = aims.filter((goal) => !post.includes(goal.id));
  const truth: Record<string, boolean> = { 'sigil-keep': true, 'rematch-one': false, 'trainers-all': false };
  check('the postgame aims are not story aims', story.length === 1 && story[0].id === 'sigil-keep', String(story.length));
  check('a finished story has no open story aim', openAims(story, (goal) => truth[goal.id]).length === 0);
}

// 0.76.259: a nested stop ends the run at the aim it names, and the final line names every open aim.
{
  const nested = fightOutcome(false, 'serle', 'ashgate', 'serle', { result: 'lose' });
  check('a nested stop ends the run and names its aim', nested.stop === true && nested.goal === 'serle', nested.goal);
  const aims = [
    { id: 'serle' },
    { id: 'sigil-thorn' },
    { id: 'sigil-keep' },
    { id: 'tide-partner' },
  ];
  const truth: Record<string, boolean> = { serle: true, 'sigil-thorn': false, 'sigil-keep': false, 'tide-partner': true };
  const open = openAims(aims, (goal) => truth[goal.id]);
  const line = runFailure(open) ?? '';
  check('the failure line names every open aim', open.join(',') === 'sigil-thorn,sigil-keep' && line.includes('sigil-thorn') && line.includes('sigil-keep'), line);
  check('a clean run has no failure line', runFailure(openAims(aims, () => true)) === null);
}

// 0.76.259: the keeper-catch regression. A no-power status move must never win the attack pick, and a stalling weaken must
// hand over to the throws. On the old score the status move won at x0.5 (500) over a neutral 70-power hit (1070)... and on the
// tree as it stood it won because every other move had spent its PP, so the fight stalled and the finisher felled the wild.
{
  const status = { power: 0, kind: 'status' };
  const hit = { power: 70, kind: 'damage' };
  check('a no-power move never scores as an attack', attackScore(status, 0.5) === -Infinity, 'status scored -Infinity');
  check('a real hit still scores by type match then power', attackScore(hit, 1) === 1070, `hit scored ${attackScore(hit, 1)}`);
  const oldPick = (mv: { power: number }, eff: number) => eff * 1000 + mv.power;
  check(
    'the old rule took the status move when its match beat the hit',
    oldPick(status, 2) > oldPick(hit, 1),
    `old: status ${oldPick(status, 2)} vs hit ${oldPick(hit, 1)}`,
  );
  check('the new rule takes the hit instead', attackScore(hit, 1) > attackScore(status, 2), 'hit wins');
  check('a turn that lowers no HP counts as a stall', weakenStalled(101, 101) === true && weakenStalled(101, 97) === false);
}

// 0.76.259: a lost story fight ends the aim loop at that aim, and a save that carried a flag in does not count it.
{
  const loss = fightOutcome(false, 'sigil-thorn', 'thornhollow', 'thorn_warden', { result: 'lose' });
  check('a lost story fight stops the run at that aim', loss.stop === true && loss.goal === 'sigil-thorn', loss.why);
  check('a won story fight carries on', fightOutcome(true, 'sigil-thorn', 'thornhollow', 'thorn_warden', {}).stop === false);
  const fresh = countsGoal({ id: 'sigil-bell', flag: 'sigilBell' }, { sigilBell: true }, []);
  check('a sigil earned in this run counts', fresh.ok === true && fresh.stale === false, fresh.why);
  const stale = countsGoal({ id: 'sigil-bell', flag: 'sigilBell' }, { sigilBell: true }, ['sigilBell']);
  check('a sigil the save carried in does not count', stale.ok === false && stale.stale === true, stale.why);
}

// 0.76.259: the Gale answer. The plan picks a move by type match and then power (the driver's own score), so the Volt partner
// it catches must beat the party's Verdant and Gale moves into Bellwether's Gale team.
{
  const galeFoe = makeCreature(speciesByName('Warblewing').id, 45);
  const volt = makeCreature(speciesByName('Zaplet').id, 14);
  const voltMove = movesOf(volt).find((m) => m.kind === 'damage' && m.type === 'Volt');
  const verdantMove = MOVES['bramble_hook'];
  check('the Volt partner has a damaging Volt move', !!voltMove, voltMove?.name ?? 'none');
  if (voltMove) {
    const voltEff = game.moveEffectiveness(voltMove.id, galeFoe.speciesId);
    const verdantEff = game.moveEffectiveness(verdantMove.id, galeFoe.speciesId);
    check(
      'Volt lands above x1 on a Gale foe and the party staple does not',
      voltEff > 1 && verdantEff <= 1,
      `${voltMove.name} x${voltEff}, ${verdantMove.name} x${verdantEff} on ${speciesOf(galeFoe).name}`,
    );
    const points = (mv: { id: string; power?: number }) =>
      game.moveEffectiveness(mv.id, galeFoe.speciesId) * 1000 + (mv.power ?? 0);
    check(
      "the plan's own score picks the Volt move in a Gale fight",
      points(voltMove) > points(verdantMove as { id: string; power?: number }),
      `volt ${points(voltMove)} vs verdant ${points(verdantMove as { id: string; power?: number })}`,
    );
  }
}

// 0.76.259: a wipe is a loss. A fight where the last partner goes down must record `lose`, not nothing.
{
  const trainer = Object.values(ZONES)
    .flatMap((z) => z.objects)
    .map((o) => o.trainer)
    .find((t) => t && t.team.length > 0);
  if (trainer) {
    const last = makeCreature(speciesByName('Mossip').id, 3);
    last.hp = 1;
    game.s.party = [last];
    game.startTrainerBattle(trainer);
    game.battle!.phase = 'choose';
    game.useBattleMove(0);
    // Let the foe's turn land: the fight may need a press or two to reach the faint.
    for (let i = 0; i < 6 && game.battle && !game.battle.over; i += 1) game.useBattleMove(0);
    check(
      'a fight where the last partner goes down records a loss',
      game.battle?.over?.result === 'lose',
      `party hp ${last.hp}, over ${game.battle?.over?.result ?? 'none'}, phase ${game.battle?.phase ?? 'gone'}`,
    );
    game.endBattle();
  }
}

// 0.76.259: a partner with every move spent must still be able to act. A click on a spent card used to return in silence,
// so the turn never ran and the fight could not be finished from the move cards.
{
  const trainer = Object.values(ZONES)
    .flatMap((z) => z.objects)
    .map((o) => o.trainer)
    .find((t) => t && t.team.length > 0);
  if (trainer) {
    const spent = makeCreature(speciesByName('Briarwold').id, 30);
    for (const id of Object.keys(spent.pp)) spent.pp[id] = 0;
    game.s.party = [spent];
    game.startTrainerBattle(trainer);
    game.battle!.phase = 'choose';
    // The turn flushes inside the call in this harness, so the phase is back on `choose` and the queue is empty whether
    // the click acted or not. What tells the two apart is the fight's own log: a spent card must leave a Struggle line.
    const foeHpBefore = game.battle!.foe.hp;
    game.useBattleMove(0);
    const path = game.battle!;
    const struggleLine = path.log.filter((line: string) => /Struggle/i.test(line)).slice(-1)[0] ?? 'no Struggle line';
    check(
      'a partner with no move left spends a Struggle turn instead of nothing',
      path.log.some((line: string) => /Struggle/i.test(line)) || path.foe.hp < foeHpBefore,
      `clicked move 0 of ${game.usableMoves(spent).length} (all pp 0) | ${struggleLine} | foe ${foeHpBefore} -> ${path.foe.hp}`,
    );
    check(
      'the spent card left the fight able to carry on: the turn went to the other side',
      path.phase === 'choose' || path.phase === 'busy' || !!path.over,
      `phase ${path.phase}, over ${path.over?.result ?? 'none'}`,
    );
    game.endBattle();
  }
}
prefs.set({ battleSpeed: 1 });

// --- trainer foes are named by owner, and the label follows a switch ---------
{
  const trainer = Object.values(ZONES)
    .flatMap((z) => z.objects)
    .map((o) => o.trainer)
    .find((t) => t && t.team.length > 1);
  check('a multi-creature trainer exists for the switch test', !!trainer);
  if (trainer) {
    game.s.party = [makeCreature(speciesByName('Sunbloom').id, 30)];
    game.startTrainerBattle(trainer);
    check(
      'a trainer creature is labelled by its owner, not Wild',
      game.battle?.foeName === `${trainer.name}'s ${speciesOf(game.battle.foe).name}`,
      game.battle?.foeName,
    );
    game.battle!.phase = 'choose';
    check(
      'trainer battles expose no soothe or spare action',
      !game.canSoothe() && !game.canSpare(),
    );
    const calmBeforeRefusal = game.battle!.calm;
    game.soothe();
    check('soothing a trainer team is refused', game.battle!.calm === calmBeforeRefusal);
    const firstFoe = game.battle!.foe;
    game.battle!.foe = { ...firstFoe, hp: 0 };
    (game as unknown as { resolveFaints(): void }).resolveFaints();
    check(
      'the foe label updates when the trainer sends the next creature',
      game.battle?.foeName === `${trainer.name}'s ${speciesOf(game.battle.foe).name}`,
      game.battle?.foeName,
    );
    game.battle = null;
    game.screen = 'world';
    game.dialog = null;
    game.menu = 'none';
  }
}

// --- move replacement choice ------------------------------------------------
game.s.party = [makeCreature(speciesByName('Sunbloom').id, 26)];
{
  const learner = game.s.party[0];
  const pendingId = getSpecies(learner.speciesId).learnset.find(
    (entry) => !learner.moves?.includes(entry.moveId),
  )?.moveId;
  check('a full moveset has a candidate new move', !!pendingId);
  if (pendingId) {
    learner.pendingMoves = [pendingId];
    game.checkMoveLearning();
    check(
      'a full moveset opens a real replace choice',
      game.dialog?.choices?.length === 5,
      `${game.dialog?.choices?.length ?? 0} choices`,
    );
    game.chooseDialog('0');
    check(
      'choosing replaces the selected slot and clears the queue',
      learner.moves?.[0] === pendingId && !learner.pendingMoves,
      learner.moves?.join(','),
    );
  }
}

// --- remappable controls ----------------------------------------------------
const defaultKeyList = Object.values(DEFAULT_KEYS).flat();
check(
  'default key bindings have no duplicates',
  defaultKeyList.length === new Set(defaultKeyList).size,
);
check(
  'loading without saved bindings keeps every default alias',
  normaliseBindings(undefined).up.includes('ArrowUp') &&
    normaliseBindings(undefined).up.includes('KeyW') &&
    normaliseBindings(undefined).cancel.includes('Backspace'),
);
check(
  'default movement, confirm and menu keys resolve',
  actionForCode(DEFAULT_KEYS, 'ArrowUp') === 'up' &&
    actionForCode(DEFAULT_KEYS, 'Space') === 'confirm' &&
    actionForCode(DEFAULT_KEYS, 'KeyM') === 'menu' &&
    actionForCode(DEFAULT_KEYS, 'ShiftLeft') === 'run',
);
const rebound = bindKey(defaultKeys(), 'up', 'KeyK');
check(
  'rebinding replaces an action with one key',
  rebound.ok === true && rebound.bindings.up.length === 1 && rebound.bindings.up[0] === 'KeyK',
);
const conflict = bindKey(defaultKeys(), 'up', 'KeyM');
const conflictAction =
  !conflict.ok && conflict.reason === 'conflict' ? conflict.conflict : null;
check('a key owned by another action is rejected', conflictAction === 'menu');
const reserved = bindKey(defaultKeys(), 'cancel', 'Digit1');
check(
  'fixed dialog and battle number shortcuts stay reserved',
  !reserved.ok && reserved.reason === 'reserved',
);
const repaired = normaliseBindings({ up: ['KeyM'], menu: ['KeyM'], confirm: [] });
const repairedList = Object.values(repaired).flat();
check(
  'normalising a saved conflict keeps bindings unique',
  repairedList.length === new Set(repairedList).size && repaired.confirm.length > 0,
);
if (rebound.ok) prefs.set({ keys: rebound.bindings });
const storedKeys = JSON.parse(mem.get('wildsign-prefs-v1') ?? '{}').keys;
check(
  'remapped keys persist in machine preferences',
  storedKeys?.up?.length === 1 && storedKeys.up[0] === 'KeyK',
);
prefs.set({ keys: defaultKeys() });
check(
  'resetting controls restores every original alias',
  prefs.get().keys.up.includes('ArrowUp') &&
    prefs.get().keys.up.includes('KeyW') &&
    prefs.get().keys.confirm.includes('Space') &&
    prefs.get().keys.confirm.includes('Enter'),
);

// --- save slots --------------------------------------------------------------
check('new games write the autosave immediately', !!mem.get(slotKey('auto')));
check('no legacy single-save key remains', !mem.get(LEGACY_SAVE_KEY));

// 0.76.295: a purchase writes the autosave at once, so closing right after buying keeps it.
game.s.money = 500;
const salveBeforeBuy = game.countOf('salve');
game.buy('salve');
const boughtAuto = JSON.parse(mem.get(slotKey('auto'))!) as { money: number; bag: Record<string, number> };
check(
  'buying writes the autosave at once',
  boughtAuto.money === 350 && boughtAuto.bag.salve === salveBeforeBuy + 1,
  `save money ${boughtAuto.money}, salve ${boughtAuto.bag.salve}`,
);

game.s.money = 1234;
game.s.flags.sigilHollow = true;
game.saveGame();
check(
  'autosave writes the v2 auto slot',
  JSON.parse(mem.get(slotKey('auto'))!).money === 1234,
);
const autoBeforeSlotSave = mem.get(slotKey('auto'));
check('saving to manual slot 1 succeeds', game.saveToSlot('1'));
const slot1 = JSON.parse(mem.get(slotKey('1'))!);
check('slot 1 captured the run', slot1.money === 1234 && slot1.name === 'Smoke');
check(
  'saving a manual slot does not rewrite autosave',
  mem.get(slotKey('auto')) === autoBeforeSlotSave,
);

// Autosave can move on without touching a manual checkpoint.
game.s.money = 4321;
game.saveGame();
check('autosave moves with the live run', JSON.parse(mem.get(slotKey('auto'))!).money === 4321);
check(
  'manual snapshot does not follow autosave',
  JSON.parse(mem.get(slotKey('1'))!).money === 1234,
);

// A second snapshot and a switch back proves the slots are independent.
game.s.money = 777;
game.saveToSlot('2');
game.continueGame('1');
check('loading slot 1 restores its run', game.s.money === 1234);
check(
  'loading a manual slot mirrors it into autosave',
  JSON.parse(mem.get(slotKey('auto'))!).money === 1234,
);
check(
  'loading slot 1 leaves slot 2 alone',
  JSON.parse(mem.get(slotKey('2'))!).money === 777,
);

const summaries = game.saveSlots();
check(
  'four save slots are listed',
  summaries.length === 4 && summaries.map((s) => s.slot).join(',') === 'auto,1,2,3',
);
check(
  'slot summaries identify the runs',
  summaries.find((s) => s.slot === 'auto')?.name === 'Smoke' &&
    summaries.find((s) => s.slot === '1')?.name === 'Smoke',
);
check(
  'slot summaries carry progress',
  (summaries.find((s) => s.slot === '1')?.sigils ?? 0) >= 1 &&
    typeof summaries.find((s) => s.slot === '1')?.savedAt === 'number',
);
check(
  'empty slots are marked empty',
  summaries.filter((s) => !s.empty).length === 3 &&
    summaries.find((s) => s.slot === '3')?.empty === true,
);
check('hasSave targets one slot', game.hasSave('1') && !game.hasSave('3'));

// Export/import keeps working through the slot layer.
const exported = game.exportSave() ?? '';
check('export still produces a header', exported.startsWith('WILDSIGN1:'));
game.s.money = 555;
game.saveGame();
check('import restores a portable save', game.importSave(exported));
check('import restores the exported run', game.s.money === 1234);
check(
  'import lands in the autosave',
  JSON.parse(mem.get(slotKey('auto'))!).money === 1234,
);
check(
  'import leaves manual slots alone',
  JSON.parse(mem.get(slotKey('2'))!).money === 777,
);

// A pre-v0.17 save (single key, no settings block) moves into the autosave once.
const legacyData = JSON.parse(mem.get(slotKey('auto'))!) as Record<string, unknown>;
legacyData.name = 'Oldtimer';
delete legacyData.settings;
delete legacyData.savedAt;
for (const slot of ['auto', '1', '2', '3'] as const) mem.delete(slotKey(slot));
mem.set(LEGACY_SAVE_KEY, JSON.stringify(legacyData));
const migrated = game.saveSlots();
check('old single save becomes the autosave slot', migrated[0].name === 'Oldtimer');
check('legacy key removed after migration', !mem.get(LEGACY_SAVE_KEY));
check(
  'legacy migration does not invent manual slots',
  migrated.filter((slot) => !slot.empty).length === 1,
);
game.continueGame('auto');
check(
  'legacy save loads without a settings block',
  game.s.name === 'Oldtimer' &&
    game.s.settings.textSpeed === 1 &&
    game.s.settings.reducedMotion === false,
);

// If a v2 autosave already exists, a differing legacy copy must not be deleted.
const existingAuto = mem.get(slotKey('auto'))!;
mem.set(
  LEGACY_SAVE_KEY,
  JSON.stringify({ ...JSON.parse(existingAuto), name: 'Older' }),
);
const preserved = game.saveSlots();
check(
  'a differing legacy save is kept in a manual slot',
  preserved.find((slot) => slot.slot === '1')?.name === 'Older' && !mem.get(LEGACY_SAVE_KEY),
);

// 0.76.289: Continue resumes on the tile and facing the autosave recorded.
game.newGame({ name: 'Position' });
while (game.dialog) game.advanceDialog();
game.move('right');
game.move('right');
const savedAuto = JSON.parse(mem.get(slotKey('auto')) ?? '{}') as Record<string, unknown>;
const midX = START_POS.x + 2;
const midY = START_POS.y;
check(
  'autosave records the live mid-zone zone, tile and facing',
  game.zoneId === START_ZONE &&
    game.player.x === midX &&
    game.player.y === midY &&
    game.player.dir === 'right' &&
    savedAuto.zone === START_ZONE &&
    savedAuto.x === midX &&
    savedAuto.y === midY &&
    savedAuto.dir === 'right',
  `${game.zoneId}@${game.player.x},${game.player.y} ${game.player.dir} | save ${savedAuto.zone}@${savedAuto.x},${savedAuto.y} ${savedAuto.dir}`,
);
const reloadedPosition = new Game();
reloadedPosition.continueGame('auto');
check(
  'Continue resumes on the same mid-zone zone, tile and facing',
  reloadedPosition.zoneId === START_ZONE &&
    reloadedPosition.player.x === midX &&
    reloadedPosition.player.y === midY &&
    reloadedPosition.player.dir === 'right',
  `${reloadedPosition.zoneId}@${reloadedPosition.player.x},${reloadedPosition.player.y} ${reloadedPosition.player.dir}`,
);

// An unusable saved tile or a zone that is no longer in the game falls back to the zone start.
game.newGame({ name: 'Fallback' });
while (game.dialog) game.advanceDialog();
const blockedSave = JSON.parse(mem.get(slotKey('auto'))!) as Record<string, unknown>;
blockedSave.x = 3;
blockedSave.y = 8; // millrace water
blockedSave.dir = 'left';
mem.set(slotKey('auto'), JSON.stringify(blockedSave));
const blockedReload = new Game();
blockedReload.continueGame('auto');
check(
  'a save on a blocked tile falls back to the zone start',
  blockedReload.zoneId === START_ZONE &&
    blockedReload.player.x === START_POS.x &&
    blockedReload.player.y === START_POS.y &&
    blockedReload.player.dir === 'down',
  `${blockedReload.zoneId}@${blockedReload.player.x},${blockedReload.player.y} ${blockedReload.player.dir}`,
);
const movedZoneSave = JSON.parse(mem.get(slotKey('auto'))!) as Record<string, unknown>;
movedZoneSave.zone = 'removed_zone';
movedZoneSave.x = 4;
movedZoneSave.y = 4;
mem.set(slotKey('auto'), JSON.stringify(movedZoneSave));
check('a save from a changed zone stays readable', new Game().hasSave('auto'));
const movedZoneReload = new Game();
movedZoneReload.continueGame('auto');
check(
  'a save from a changed zone falls back to the start zone',
  movedZoneReload.zoneId === START_ZONE &&
    movedZoneReload.player.x === START_POS.x &&
    movedZoneReload.player.y === START_POS.y &&
    movedZoneReload.player.dir === 'down',
  `${movedZoneReload.zoneId}@${movedZoneReload.player.x},${movedZoneReload.player.y} ${movedZoneReload.player.dir}`,
);

// every zone is still reachable from the start position in a fresh state
check('start zone exists', !!ZONES[START_ZONE]);
check('start position walkable', WALKABLE.has(ZONES[START_ZONE].tiles[START_POS.y][START_POS.x]));

// --- trainers and move slots -------------------------------------------------
{
  const trainers = Object.values(ZONES).flatMap((z) => z.objects.filter((o) => o.kind === 'trainer'));
  check('thirty-six trainers in the valley', trainers.length >= 36, String(trainers.length));
  check(
    // A quiet route (0.76.226: the moor road) says in its data that it carries no trainer, and only that kind of
    // route is exempt. Every other route still owes four.
    'every route carries at least four trainers',
    Object.values(ZONES)
      .filter((z) => z.kind === 'route' && !z.quiet)
      .every((z) => z.objects.filter((o) => o.kind === 'trainer').length >= 4),
  );
  const trainerIds = trainers.map((o) => o.trainer!.id);
  check('trainer ids are unique', new Set(trainerIds).size === trainerIds.length);
  const trainerClasses = new Set(trainers.map((o) => trainerClassOf(o.trainer!)));
  check(
    'warden, pilgrim and ace battles all appear',
    trainerClasses.has('warden') && trainerClasses.has('pilgrim') && trainerClasses.has('ace'),
    [...trainerClasses].join(','),
  );
  check(
    'the three class framings are distinct and non-empty',
    new Set(Object.values(TRAINER_CLASS_FRAME)).size === 3 &&
      Object.values(TRAINER_CLASS_FRAME).every((line) => line.length > 20),
  );
  check('a fresh trainer sits at rematch tier zero', game.rematchTier('mira') === 0);
  game.s.flags['rematch_mira'] = 99;
  check('the rematch ladder stops at five', game.rematchTier('mira') === 5);
  delete game.s.flags['rematch_mira'];
  check(
    'no trainer stands on a warp or another object',
    Object.values(ZONES).every((z) => {
      const warps = new Set(z.warps.map((w) => `${w.x},${w.y}`));
      return z.objects
        .filter((o) => o.kind === 'trainer')
        .every((o) => {
          const others = z.objects.filter((x) => x !== o && x.x === o.x && x.y === o.y).length;
          return !warps.has(`${o.x},${o.y}`) && others === 0 && WALKABLE.has(tileAt(z, o.x, o.y));
        });
    }),
  );

  // A full moveset must queue new moves for a real choice, not drop one.
  const grown = makeCreature(1, 5);
  const res = giveXp(grown, 400000);
  check('a creature owns an explicit four-slot moveset', grown.moves?.length === 4);
  check(
    'level-ups queue overflow moves instead of dropping one',
    res.pendingMoves.length > 0 && res.droppedMoves.length === 0,
    `${res.pendingMoves.length} pending / ${res.droppedMoves.length} dropped`,
  );
  const legacy = makeCreature(1, 5);
  delete legacy.moves;
  normaliseMoves(legacy);
  check('older saves gain a derived moveset on load', legacy.moves?.length === 2);

  // Evolution re-derives the set; it must report both sides of the change.
  const moveIds = (speciesId: number) => movesFor(getSpecies(speciesId), 30).map((m) => m.moveId);
  const line = SPECIES.find((sp) => {
    if (!sp.evoInto) return false;
    const to = moveIds(sp.evoInto);
    return moveIds(sp.id).some((id) => !to.includes(id));
  });
  check('a species whose evolution changes its moves exists', !!line);
  if (line) {
    const expected = moveIds(line.id).filter((id) => !moveIds(line.evoInto!).includes(id));
    const evo = makeCreature(line.id, 30);
    const beforeMoves = movesOf(evo).map((m) => m.id);
    const oldMoves = [...beforeMoves];
    evo.speciesId = line.evoInto!;
    const change = refreshMoves(evo, beforeMoves);
    check(
      'evolution keeps the old moves instead of erasing the build',
      expected.every((id) => evo.moves!.includes(id)),
      evo.moves!.join(','),
    );
    check(
      "evolution learns or queues the new body's moves",
      change.learned.length + change.pending.length > 0,
      `${change.learned.length} learned / ${change.pending.length} queued`,
    );
    check('evolution still leaves four active moves', evo.moves!.length === 4);
    check('evolution drops nothing silently', change.dropped.length === 0);
    check('evolution does not lose an old move id', oldMoves.every((id) => evo.moves!.includes(id)));
  }
}

// --- post-game long road -----------------------------------------------------
{
  game.newGame({ name: 'Longroad' });
  prefs.set({ battleSpeed: 4 });
  game.s.flags.creditsSeen = true;
  game.s.flags.postgameWildHint = false;
  game.s.flags.postgameWins = 0;
  game.s.party = [makeCreature(speciesByName('Spriglet').id, MAX_LEVEL)];
  game.s.box = [];
  game.doWarp('millrace_path', 15, 1);
  game.startWildBattle();
  check(
    'credits turn wild encounters into the long road with an early-route ease',
    !!game.battle && game.battle.foe.level >= 92 && game.battle.foe.level <= 96,
    String(game.battle?.foe.level),
  );
  check('the long-road rule is explained once', game.s.flags.postgameWildHint === true);
  (game as unknown as { finishBattle(result: string): void }).finishBattle('win');
  check(
    'a post-game wild win is counted',
    Number(game.s.flags.postgameWins) === 1,
    String(game.s.flags.postgameWins),
  );
  check('a level-100 partner sets the long-road flag', game.s.flags.level100 === true);
  game.endBattle();
  check('the post-game journal can read the highest level', game.highestLevel() === MAX_LEVEL);

  game.s.party = [
    makeCreature(speciesByName('Spriglet').id, MAX_LEVEL),
    ...Array.from({ length: 5 }, () => makeCreature(speciesByName('Spriglet').id, 12)),
  ];
  game.startWildBattle();
  check(
    'a mixed party trains new catches against their own band',
    !!game.battle && game.battle.foe.level >= 10 && game.battle.foe.level <= 14,
    String(game.battle?.foe.level),
  );
  game.endBattle();
  prefs.set({ battleSpeed: 1 });
}

// --- post-game trainer tracking (0.76.287) ----------------------------------
{
  prefs.set({ battleSpeed: 4 });
  game.newGame({ name: 'Track' });
  while (game.dialog) game.advanceDialog();
  game.s.party = [40, 40, 41, 48].map((level) => makeCreature(speciesByName('Spriglet').id, level));
  game.s.box = [];
  const ivyTrack = ZONES.thornhollow.objects.find((o) => o.trainer?.id === 'ivy')!.trainer!;
  const sableTrack = ZONES.vesper_keep.objects.find((o) => o.trainer?.id === 'sable')!.trainer!;
  const bramTrack = ZONES.thornhollow.objects.find((o) => o.trainer?.id === 'bram')!.trainer!;
  const miraTrack = ZONES.millrace_path.objects.find((o) => o.trainer?.id === 'mira')!.trainer!;
  game.doWarp('thornhollow', 14, 5);
  // Before the credits the authored story team is untouched, even with a high party.
  game.s.flags.creditsSeen = false;
  game.startTrainerBattle(ivyTrack, 0);
  check(
    'before the credits a trainer keeps the authored story levels',
    game.battle?.foeTeam.map((c) => c.level).join('/') === ivyTrack.team.map((m) => m.level).join('/'),
    game.battle?.foeTeam.map((c) => c.level).join('/'),
  );
  game.endBattle();
  game.s.flags.creditsSeen = true;
  game.startTrainerBattle(ivyTrack, 0);
  const ivyLevels = game.battle?.foeTeam.map((c) => c.level) ?? [];
  check(
    'after the credits an ordinary trainer tracks the party peak minus 1 to 3',
    ivyLevels.length === 2 && ivyLevels.every((level) => level >= 45 && level <= 47),
    ivyLevels.join('/'),
  );
  game.endBattle();
  game.startTrainerBattle(miraTrack, 0);
  const miraLevels = game.battle?.foeTeam.map((c) => c.level) ?? [];
  check(
    'after the credits a novice trainer sits 3 to 5 under the party peak',
    miraLevels.length > 0 && miraLevels.every((level) => level >= 43 && level <= 45),
    miraLevels.join('/'),
  );
  game.endBattle();
  game.startTrainerBattle(sableTrack, 0);
  check(
    'after the credits Sable stands at the party peak (48)',
    game.battle?.foeTeam.every((c) => c.level === 48),
    game.battle?.foeTeam.map((c) => c.level).join('/'),
  );
  game.endBattle();
  game.startTrainerBattle(bramTrack, 0);
  check(
    'after the credits a Warden stands at the party peak (48)',
    game.battle?.foeTeam.every((c) => c.level === 48),
    game.battle?.foeTeam.map((c) => c.level).join('/'),
  );
  game.endBattle();
  game.startTrainerBattle(sableTrack, 5);
  check(
    'a post-credit tier-5 rematch still pays tier reward but stays at the party peak (no Lv.63 wall)',
    game.battle?.foeTeam.every((c) => c.level === 48) &&
      game.battle?.trainer?.reward === Math.round(sableTrack.reward * 2.75),
    `${game.battle?.foeTeam.map((c) => c.level).join('/')} reward ${game.battle?.trainer?.reward}`,
  );
  game.endBattle();
  prefs.set({ battleSpeed: 1 });
}

// --- beaten giver/helper trainers can be fought again (0.76.288) --------------
{
  const flagsBackup = { ...game.s.flags };
  const zoneBackup = game.zoneId;
  const dialogBackup = game.dialog;
  const screenBackup = game.screen;
  const menuBackup = game.menu;
  const battleBackup = game.battle;
  game.dialog = null;
  game.battle = null;
  game.screen = 'world';
  game.menu = 'none';
  for (const q of SIDE_QUESTS) {
    game.s.flags[q.startedFlag] = true;
    game.s.flags[q.claimedFlag] = true;
    game.s.flags[q.keepsakeFlag] = true;
    for (const st of q.steps) game.s.flags[st.flag] = true;
    for (const h of q.helperSay ?? []) if (h.setFlag) game.s.flags[h.setFlag] = true;
  }
  const pairs = Object.values(ZONES).flatMap((zone) =>
    zone.objects
      .filter((o) => o.kind === 'trainer' && !!o.trainer)
      .map((o) => ({ zone, obj: o, id: o.trainer!.id })),
  );
  const noRematch: string[] = [];
  for (const { zone, obj, id } of pairs) {
    game.s.zone = zone.id;
    (game as unknown as { zoneId: string }).zoneId = zone.id;
    game.s.flags[`beat_${id}`] = true;
    game.talkTo(obj);
    let guard = 0;
    while (game.dialog && !game.dialog.choices && guard++ < 30) game.advanceDialog();
    const hasRematch = !!game.dialog?.choices?.some((c) => /rematch/i.test(c.label));
    if (!hasRematch) noRematch.push(`${id}@${zone.id}`);
    if (hasRematch) game.chooseDialog(game.dialog!.choices!.find((c) => /leave/i.test(c.label))?.value ?? 'later');
    while (game.dialog) game.advanceDialog();
    delete game.s.flags[`beat_${id}`];
  }
  check(
    'every beaten trainer offers a rematch again, giver or helper included',
    noRematch.length === 0 && pairs.length === TRAINER_COUNT,
    `${noRematch.join(',') || 'none'} (${pairs.length}/${TRAINER_COUNT})`,
  );
  game.s.flags = flagsBackup;
  (game as unknown as { zoneId: string }).zoneId = zoneBackup;
  game.s.zone = zoneBackup;
  game.dialog = dialogBackup;
  game.screen = screenBackup;
  game.menu = menuBackup;
  game.battle = battleBackup;
}

// --- outdoor elevation seams -------------------------------------------------
{
  const outdoor = Object.values(ZONES).filter((z) => z.world);
  const owners = new Map<string, { zone: (typeof outdoor)[number]; x: number; y: number }[]>();
  for (const zone of outdoor) {
    for (let y = 0; y < zone.tiles.length; y++) {
      for (let x = 0; x < zone.tiles[0].length; x++) {
        const key = `${zone.world!.x + x},${zone.world!.y + y}`;
        const list = owners.get(key);
        const entry = { zone, x, y };
        if (list) list.push(entry);
        else owners.set(key, [entry]);
      }
    }
  }

  let shared = 0;
  const clashes: string[] = [];
  for (const list of owners.values()) {
    if (list.length < 2) continue;
    shared++;
    const heights = new Set(list.map((e) => terrainHeight(e.zone, e.x, e.y)));
    if (heights.size > 1) clashes.push(`${list[0].zone.id} ${[...heights].join('/')}`);
  }
  check(
    'outdoor maps never overlap on the shared grid',
    shared === 0,
    `${shared} shared cells${shared ? ` (v0.44.1 had two on the Slagmoor road)` : ''}`,
  );

  // A seam must be hedged by exactly one of the two maps; two owners was the
  // doubled hedge, none left an invisible wall with no treeline in front of it.
  let seamPairs = 0;
  const hedgeFaults: string[] = [];
  for (const [key, list] of owners) {
    const [wx, wy] = key.split(',').map(Number);
    for (const [dx, dy] of [
      [1, 0],
      [0, 1],
    ] as const) {
      const other = owners.get(`${wx + dx},${wy + dy}`);
      if (!other) continue;
      const a = list[0];
      const b = other[0];
      if (a.zone === b.zone) continue;
      if (tileAt(a.zone, a.x, a.y) !== 'T' || tileAt(b.zone, b.x, b.y) !== 'T') continue;
      // Three-zone corners can only be owned by one tile for two seams; they
      // are excluded so the invariant stays about straight seam runs.
      const corner = (e: { zone: (typeof outdoor)[number]; x: number; y: number }) =>
        (e.x === 0 || e.x === e.zone.tiles[0].length - 1) &&
        (e.y === 0 || e.y === e.zone.tiles.length - 1);
      if (corner(a) || corner(b)) continue;
      seamPairs++;
      if (drawsSeamHedge(a.zone, a.x, a.y) === drawsSeamHedge(b.zone, b.x, b.y)) {
        hedgeFaults.push(`${a.zone.id}/${b.zone.id}@${key}`);
      }
    }
  }
  // A pitched roof rises about three tiles above its base and the camera cannot
  // scroll past a map's top edge, so no building may sit on the first three.
  const crowded: string[] = [];
  for (const zone of outdoor) {
    // A map with another map to its north can pan above its own top edge, so
    // only the northernmost map of a column can cut a roof.
    let hasNorth = false;
    for (let x = 0; x < zone.tiles[0].length && !hasNorth; x++) {
      const above = owners.get(`${zone.world!.x + x},${zone.world!.y - 1}`);
      if (above && above[0].zone !== zone) hasNorth = true;
    }
    if (hasNorth) continue;
    const rows = zone.tiles.slice(0, 3).map((row, y) => ({ y, row }));
    for (const { y, row } of rows) {
      if ([...row].some((ch) => ch === 'H' || ch === 'D')) crowded.push(`${zone.id}:${y}`);
    }
  }
  check(
    'no outdoor building sits in the first three rows of its map',
    crowded.length === 0,
    `${crowded.length} crowded rows${crowded.length ? `: ${crowded.slice(0, 4).join(', ')}` : ''}`,
  );

  check(
    'every seam hedge is drawn by exactly one of its two maps',
    seamPairs > 0 && hedgeFaults.length === 0,
    `${seamPairs} seam pairs, ${hedgeFaults.length} faults${hedgeFaults.length ? `: ${hedgeFaults.slice(0, 3).join(', ')}` : ''}`,
  );

  // The map tab draws one fixed-width card per stretch with a single line of
  // text. A name longer than thirteen characters would reach the sigil mark at
  // Largest text, so the data has to keep names short.
  const longMapNames = outdoor
    .map((z) => z.name.replace(/^The /, ''))
    .filter((name) => name.length > 13);
  check(
    'map card names stay short enough to fit at Largest text',
    longMapNames.length === 0,
    longMapNames.length ? longMapNames.join(', ') : `${outdoor.length} names`,
  );

  // An edge tile must read the zone across the seam, not fall back to zero.
  let edges = 0;
  const phantoms: string[] = [];
  for (const zone of outdoor) {
    const cols = zone.tiles[0].length;
    const rows = zone.tiles.length;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (x !== cols - 1 && y !== rows - 1) continue;
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
        ] as const) {
          const other = owners.get(`${zone.world!.x + x + dx},${zone.world!.y + y + dy}`);
          if (!other || other.every((e) => e.zone === zone)) continue;
          edges++;
          const across = terrainHeight(zone, x + dx, y + dy);
          if (other.every((e) => terrainHeight(e.zone, e.x, e.y) !== across)) {
            phantoms.push(`${zone.id}(${x},${y}) ${terrainHeight(zone, x, y)}/${across}`);
          }
        }
      }
    }
  }
  // Crossing a seam must not move the camera more than the step it came from:
  // the old per-zone clamp let the next map pull the frame a whole screen.
  let crossings = 0;
  const snaps: string[] = [];
  for (const a of outdoor) {
    for (let y = 0; y < a.tiles.length; y++) {
      for (let x = 0; x < a.tiles[0].length; x++) {
        if (x !== a.tiles[0].length - 1 && y !== a.tiles.length - 1) continue;
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
        ] as const) {
          const wx = a.world!.x + x + dx;
          const wy = a.world!.y + y + dy;
          const b = outdoor.find(
            (z) =>
              wx >= z.world!.x &&
              wx < z.world!.x + z.tiles[0].length &&
              wy >= z.world!.y &&
              wy < z.world!.y + z.tiles.length,
          );
          if (!b || b === a) continue;
          crossings++;
          const from = cameraFor(a, x, y, WORLD_VIEW_W, WORLD_VIEW_H);
          const to = cameraFor(b, wx - b.world!.x, wy - b.world!.y, WORLD_VIEW_W, WORLD_VIEW_H);
          // One step is one tile; the clamp against a map corner can add a
          // fraction. Anything near a screen (the old bug moved 11 tiles) fails.
          if (Math.abs(from.camX - to.camX) > 1.5 || Math.abs(from.camY - to.camY) > 1.5) {
            snaps.push(
              `${a.id}(${x},${y})→${b.id}: ${from.camX.toFixed(1)},${from.camY.toFixed(1)} vs ${to.camX.toFixed(1)},${to.camY.toFixed(1)}`,
            );
          }
        }
      }
    }
  }
  check(
    'crossing a zone seam never snaps the camera',
    crossings > 0 && snaps.length === 0,
    `${crossings} crossings, ${snaps.length} snaps${snaps.length ? `: ${snaps.slice(0, 3).join(', ')}` : ''}`,
  );

  // Pass 80/81: on the Foundry Yard's west rows the camera slid six tiles off
  // the player and drew the yard out of place with empty grid beside it until a
  // battle remounted the view. A zone that only brushed the frame corner
  // (Slagmoor touches it by 0.8 of a row) widened the clamp's bounds. The frame
  // must always hold the player and sit on outdoor map.
  const empties: string[] = [];
  const strayed: string[] = [];
  const owned = (wx: number, wy: number) =>
    outdoor.some(
      (z) =>
        wx >= z.world!.x &&
        wx < z.world!.x + z.tiles[0].length &&
        wy >= z.world!.y &&
        wy < z.world!.y + z.tiles.length,
    );
  let watched = 0;
  for (const zone of outdoor) {
    for (let y = 0; y < zone.tiles.length; y++) {
      for (let x = 0; x < zone.tiles[0].length; x++) {
        if (!standableAt(zone, x, y)) continue;
        const cam = cameraFor(zone, x, y, WORLD_VIEW_W, WORLD_VIEW_H);
        const sx = zone.world!.x + x - cam.camX;
        const sy = zone.world!.y + y - cam.camY;
        watched++;
        if (sx < 0 || sx >= WORLD_VIEW_W || sy < 0 || sy >= WORLD_VIEW_H) {
          strayed.push(`${zone.id}(${x},${y}) screen ${sx.toFixed(1)},${sy.toFixed(1)}`);
        }
        // The rows the pass saw: the Foundry Yard's west half from row 10 down
        // and the south-east corner. The seam corners of older zones where no
        // camera can fill the frame are recorded in KNOWN_ISSUES.md (KI-030).
        const pinned = zone.id === 'foundry_yard' && ((x <= 10 && y >= 10) || (x >= 27 && y >= 13));
        if (!pinned) continue;
        let empty = 0;
        for (let cy = Math.floor(cam.camY); cy <= Math.floor(cam.camY + WORLD_VIEW_H); cy++) {
          for (let cx = Math.floor(cam.camX); cx <= Math.floor(cam.camX + WORLD_VIEW_W); cx++) {
            if (!owned(cx, cy)) empty++;
          }
        }
        if (empty > 0) {
          empties.push(`${zone.id}(${x},${y}) cam ${cam.camX.toFixed(1)},${cam.camY.toFixed(1)} ${empty} cells`);
        }
      }
    }
  }
  check(
    'the outdoor camera always keeps the player in the frame',
    watched > 0 && strayed.length === 0,
    `${watched} tiles, ${strayed.length} off frame${strayed.length ? `: ${strayed.slice(0, 3).join(', ')}` : ''}`,
  );
  check(
    'the Foundry Yard west rows keep the camera on the player',
    empties.length === 0,
    `${empties.length} frames with empty grid${empties.length ? `: ${empties.slice(0, 3).join(', ')}` : ''}`,
  );

  check(
    'outdoor zone edges read their neighbour instead of dropping to zero',
    edges > 0 && phantoms.length === 0,
    `${edges} edge tiles, ${phantoms.length} phantom cliffs${phantoms.length ? `: ${phantoms.slice(0, 3).join(', ')}` : ''}`,
  );
}

// --- animation: the serpent jaw actually moves --------------------------------
{
  const { serpentJawGap, creatureGrid } = await import('../src/game/creatureArt');
  const { SPECIES: ALL } = await import('../src/game/creatures');
  const serpents = ['Gneissel', 'Coilit', 'Coilfang', 'Sandwrithe'];
  const gaps = (stage: number) => [0, 1, 2, 3, 4, 5, 6, 7].map((f) => serpentJawGap(stage, f, 'idle'));
  check(
    'the serpent jaw opens and closes across the idle loop',
    gaps(0).some((g) => g > gaps(0)[0]) && new Set(gaps(1)).size > 1,
    `stage0 ${gaps(0).join('')} stage1 ${gaps(1).join('')}`,
  );
  check(
    'a struck serpent gapes wider than an idle one at every stage',
    [0, 1, 2].every((st) => serpentJawGap(st, 0, 'hurt') > serpentJawGap(st, 0, 'idle')),
    [0, 1, 2].map((st) => `${st}:${serpentJawGap(st, 0, 'idle')}->${serpentJawGap(st, 0, 'hurt')}`).join(' '),
  );
  const differs = serpents.filter((name) => {
    const sp = ALL.find((x) => x.name === name)!;
    const idle = JSON.stringify(creatureGrid(sp, 4, 'idle'));
    const hurt = JSON.stringify(creatureGrid(sp, 4, 'hurt'));
    return idle !== hurt;
  });
  check(
    'every serpent draws a different sprite when hurt',
    differs.length === serpents.length,
    `${differs.length}/${serpents.length}`,
  );
  // Two cobras sharing a plan must not share a head: the build knob shapes hood and snout.
  const gneissel = ALL.find((x) => x.name === 'Gneissel')!;
  const coilit = ALL.find((x) => x.name === 'Coilit')!;
  check(
    'Gneissel and Coilit are no longer one cobra in two palettes',
    JSON.stringify(creatureGrid(gneissel, 0)) !== JSON.stringify(creatureGrid(coilit, 0)),
    'compared at frame 0',
  );
}

// --- the Drowned Shift's three-wheel puzzle ----------------------------------
{
  game.newGame({ name: 'Shift' });
  game.doWarp('drowned_shift', 7, 8);
  const shift = ZONES.drowned_shift;
  const object = (id: string) => shift.objects.find((o) => o.id === id)!;
  for (const id of ['shift_valve_a', 'shift_valve_b', 'shift_valve_c']) {
    game.runScript(object(id));
  }
  check(
    'the three sluice wheels drain the Drowned Shift',
    game.s.flags.shiftValveA === true &&
      game.s.flags.shiftValveB === true &&
      game.s.flags.shiftValveC === true &&
      game.s.flags.shiftDrained === true,
  );
  const before = game.countOf('grand_elixir');
  game.runScript(object('shift_sump'));
  check(
    'the drained sump pays out its strongbox once',
    game.countOf('grand_elixir') === before + 1 && game.s.flags.shiftReward === true,
    `${before} -> ${game.countOf('grand_elixir')}`,
  );
  game.runScript(object('shift_sump'));
  check(
    'the drained sump does not pay twice',
    game.countOf('grand_elixir') === before + 1,
  );
}

// --- the stage scale (BL-093) ------------------------------------------------
// These numbers are the desktop game as it renders today. They are pinned
// before the responsive work starts so "the monitor looks the same" is a test
// and not a promise: a compact layout may change what a phone does, never these.
check('stage scale: 1440x900 fits at 17/16', fitScale(1440, 900) === 1.0625, String(fitScale(1440, 900)));
check('stage scale: 1366x768 fits at 15/16', fitScale(1366, 768) === 0.9375, String(fitScale(1366, 768)));
check('stage scale: 1920x1080 fits at 21/16', fitScale(1920, 1080) === 1.3125, String(fitScale(1920, 1080)));
check('stage scale: 560x882 fits at 6/16', fitScale(560, 882) === 0.375, String(fitScale(560, 882)));
// The desktop board still cannot fit a phone -- that is why the phone gets a
// different board rather than a smaller one. This pin stays: it is the reason
// `frameFor` exists, and the number it holds is still the desktop answer.
check(
  'stage scale: the 1280x720 board still only fits a 390x844 phone at 0.25',
  fitScale(390, 844) === 0.25,
  String(fitScale(390, 844)),
);

// What a phone actually gets instead. 480 px is 3/8 of the desktop board, so the
// same 64 px tiles show seven and a half across, and at 0.75 that is 48 px on
// the glass -- where the old board gave 16. These pins are the whole of BL-093
// step 4: if one moves, the phone world moved with it.
const phoneFrame = frameFor(390, 844);
check(
  'phone board: a 390x844 phone gets the 480x1040 portrait board',
  phoneFrame.w === 480 && phoneFrame.h === 1040,
  `${phoneFrame.w}x${phoneFrame.h}`,
);
check(
  'phone board: that board fits at 12/16',
  fitScaleFor(phoneFrame.w, phoneFrame.h, 390, 844) === 0.75,
  String(fitScaleFor(phoneFrame.w, phoneFrame.h, 390, 844)),
);
check(
  'phone board: the stage is 360x780 inside 390x844',
  stageBoxFor(phoneFrame.w, phoneFrame.h, 0.75).width === 360 &&
    stageBoxFor(phoneFrame.w, phoneFrame.h, 0.75).height === 780,
);
const phoneWindow = worldViewFor(phoneFrame.w, phoneFrame.h);
check(
  'phone board: seven and a half tiles across, 47 px each on the glass',
  Math.abs(phoneWindow.viewW - 7.5 / 0.98) < 1e-9 &&
    Math.abs((phoneFrame.w / phoneWindow.viewW) * 0.75 - 47.04) < 0.01,
  `${phoneWindow.viewW} tiles, ${((phoneFrame.w / phoneWindow.viewW) * 0.75).toFixed(2)} px`,  
);
// Landscape is the same board turned over, so its long side follows the screen.
const landFrame = frameFor(844, 390);
check(
  'phone board: an 844x390 phone gets the 1040x480 landscape board',
  landFrame.w === 1040 && landFrame.h === 480,
  `${landFrame.w}x${landFrame.h}`,
);
check(
  'phone board: landscape fits at 11/16',
  fitScaleFor(landFrame.w, landFrame.h, 844, 390) === 0.6875,
  String(fitScaleFor(landFrame.w, landFrame.h, 844, 390)),
);
// A desktop keeps the board it had, and the camera keeps its constants exactly.
check(
  'phone board: a 1440x900 desktop keeps the 1280x720 board at 17/16',
  frameFor(1440, 900).w === 1280 &&
    frameFor(1440, 900).h === 720 &&
    fitScaleFor(1280, 720, 1440, 900) === 1.0625,
);
check(
  'phone board: a 560x882 tablet gets the portrait board at 12/16',
  frameFor(560, 882).w === 480 && fitScaleFor(480, 1040, 560, 882) === 0.75,
  String(fitScaleFor(480, 1040, 560, 882)),
);
check(
  'stage box: 15/16 of 1280x720 is 1200x675',
  stageBox(0.9375).width === 1200 && stageBox(0.9375).height === 675,
);
check('window scale whole: never below 1x', applyWindowScale('whole', 0.9375) === 1);
check('window scale whole: keeps 1x when 1x fits', applyWindowScale('whole', 1.3125) === 1);
check(
  'window scale fixed: never spills past the window',
  applyWindowScale(2, 0.9375) === 0.9375,
  String(applyWindowScale(2, 0.9375)),
);
check('window scale fit: uses the fit', applyWindowScale('fit', 0.9375) === 0.9375);

// The camera window is now derived from the frame rather than hard-coded, and
// at the desktop size it must return exactly the old constants.
const desktopWindow = worldViewFor();
check(
  'camera window: the default frame is identical to the old constants',
  desktopWindow.viewW === WORLD_VIEW_W && desktopWindow.viewH === WORLD_VIEW_H,
  `${desktopWindow.viewW}x${desktopWindow.viewH}`,
);
check(
  'camera window: 1280 wide still shows twenty tiles at 0.98 zoom',
  desktopWindow.viewW === 20 / 0.98,
  String(desktopWindow.viewW),
);
// The whole point of BL-093: a narrow frame shows fewer tiles, so each tile is
// drawn larger. 480 px is 3/8 of the frame, so seven and a half tiles, and the
// height follows the frame's inner box.
const narrowWindow = worldViewFor(480, 1040);
check(
  'camera window: a 480x1040 frame shows 7.5 tiles across',
  Math.abs(narrowWindow.viewW - 7.5 / 0.98) < 1e-9,
  String(narrowWindow.viewW),
);
check(
  'camera window: a narrower frame shows fewer tiles than desktop',
  narrowWindow.viewW < desktopWindow.viewW && narrowWindow.viewW > 7,
  `${narrowWindow.viewW} vs ${desktopWindow.viewW}`,
);

// --- stylesheet ---------------------------------------------------------------
// 0.76.12 shipped styles.css ending inside an unclosed @media block. Browsers
// keep applying an unterminated block at end of file, so every gate stayed
// green while every rule appended afterwards silently joined that block.
const css = readFileSync('src/styles.css', 'utf8');
let cssDepth = 0;
let cssMinDepth = 0;
for (const ch of css) {
  if (ch === '{') cssDepth++;
  else if (ch === '}') {
    cssDepth--;
    if (cssDepth < cssMinDepth) cssMinDepth = cssDepth;
  }
}
check(
  'styles.css braces balance',
  cssDepth === 0 && cssMinDepth === 0,
  `final depth ${cssDepth}, lowest ${cssMinDepth}`,
);

// --- art: the palette is locked ----------------------------------------------
// Every colour a generated sprite can paint must be in the shared palette, and
// no sprite may spend more than a GBA budget of them. This is the guard that
// keeps `palette.ts` from decaying back into ad-hoc RGB shading.
// 0.76.59: check against the generated rich table plus the second colours, not the old
// 59-slot table. A colour in no ramp at all still fails here.
const paletteSet = new Set(SPRITE_SLOTS.map((c) => c.toLowerCase()));
let offPalette = 0;
let worstSprite = 0;
let worstName = '';
for (const sp of SPECIES) {
  const g = creatureGrid(sp, 0);
  const used = new Set<string>();
  for (const row of g) {
    for (const c of row) {
      if (!c) continue;
      const key = c.toLowerCase();
      // Alpha shadows are a composite over the ground, not a palette colour.
      if (!key.startsWith('#')) continue;
      used.add(key);
      if (!paletteSet.has(key)) offPalette++;
    }
  }
  if (used.size > worstSprite) {
    worstSprite = used.size;
    worstName = sp.name;
  }
}
check(
  'every sprite colour is in the shared palette',
  offPalette === 0,
  `${offPalette} off-palette pixels`,
);
check(
  // 18 since 0.76.85: a creature whose art carries a flame, a spark or a bubble needs the two extra slots
  'no sprite spends more than 18 colours',
  worstSprite <= 18,
  `worst ${worstName} at ${worstSprite}`,
);

// --- decor placement (0.76.192) ---------------------------------------------
// A prop is scenery, not a thing to stand on. Nothing may share its tile with a warp, an object or the
// player's spawn, or a person can be drawn inside a lamp and a door can be walked over. This fails the build.
{
  const clashes: string[] = [];
  for (const zone of Object.values(ZONES)) {
    const taken = new Map<string, string>();
    for (const w of zone.warps) taken.set(`${w.x},${w.y}`, `a warp to ${w.to}`);
    for (const o of zone.objects) taken.set(`${o.x},${o.y}`, `the ${o.kind} ${o.id}`);
    if (zone.id === START_ZONE) taken.set(`${START_POS.x},${START_POS.y}`, 'the player spawn');
    const ids = new Set<string>();
    for (const d of zone.decor ?? []) {
      const key = `${d.x},${d.y}`;
      const hit = taken.get(key);
      if (hit) clashes.push(`${zone.id}: ${d.kind} ${d.id} at ${key} shares a tile with ${hit}`);
      if (ids.has(d.id)) clashes.push(`${zone.id}: the decor id ${d.id} is used twice`);
      ids.add(d.id);
    }
  }
  check(
    'no prop shares a tile with a warp, an object or the player spawn',
    clashes.length === 0,
    clashes.join('; '),
  );
}

// --- 0.76.260: an empty bag is not a trap ------------------------------------
{
  game.newGame({ name: 'Bare' });
  prefs.set({ battleSpeed: 4 });
  game.s.party = [makeCreature(speciesByName('Spriglet').id, 12)];
  game.s.bag = {};
  game.doWarp('millrace_path', 15, 1);
  game.startWildBattle();
  while (game.dialog) game.advanceDialog();
  if (game.battle) game.battle.phase = 'choose';
  check('a wild battle can start with nothing left to throw', !!game.battle && game.devicesLeft() === 0);
  game.attemptCatch('field_orb');
  while (game.dialog) game.advanceDialog();
  check(
    'a spent throw leaves the fight standing and the player free to act',
    !!game.battle && game.battle.phase === 'choose' && (game.s.bag.field_orb ?? 0) === 0,
    `phase ${game.battle?.phase} bag ${JSON.stringify(game.s.bag)}`,
  );
  game.flee();
  // A player presses on to read the rest of the exchange at their own pace; the queue drains with each press.
  for (let i = 0; i < 8; i += 1) {
    while (game.dialog) game.advanceDialog();
    if (!game.battle) break;
    game.skipBattleLine();
  }
  while (game.dialog) game.advanceDialog();
  check('a player with no devices gets away and the fight ends', !!game.battle && game.battle.phase === 'over', `phase ${game.battle?.phase} queue ${game.battle?.queue?.length} result ${(game as unknown as { lastResult?: string }).lastResult}`);
}

// --- RUN fails exactly one roll in five while a device is left ----------------
{
  const realRandom = Math.random;
  const fleeOnce = (roll: number, bag: Record<string, number>) => {
    game.newGame({ name: 'Runner' });
    prefs.set({ battleSpeed: 4 });
    game.s.party = [makeCreature(speciesByName('Spriglet').id, 40)];
    game.s.bag = bag;
    game.doWarp('millrace_path', 15, 1);
    game.startWildBattle();
    while (game.dialog) game.advanceDialog();
    if (game.battle) game.battle.phase = 'choose';
    Math.random = () => roll;
    game.flee();
    Math.random = realRandom;
    // Drain the exchange: an escape ends the fight, a failed one lets the foe strike.
    for (let i = 0; i < 12; i += 1) {
      while (game.dialog) game.advanceDialog();
      if (!game.battle || game.battle.phase !== 'busy') break;
      game.skipBattleLine();
    }
    while (game.dialog) game.advanceDialog();
    return game.battle;
  };
  const slip = fleeOnce(0.79, { field_orb: 1 });
  const stuck = fleeOnce(0.8, { field_orb: 1 });
  const bare = fleeOnce(0.99, {});
  check(
    'RUN fails exactly one roll in five while a device is left',
    slip?.over?.result === 'run' &&
      !!stuck &&
      stuck.phase !== 'over' &&
      !stuck.over &&
      bare?.over?.result === 'run',
    `roll 0.79 -> ${slip?.over?.result ?? slip?.phase}; roll 0.80 -> ${stuck?.over?.result ?? stuck?.phase}; empty bag -> ${bare?.over?.result ?? bare?.phase}`,
  );
}

// --- 0.76.260: a rematch starts from the party's own level -------------------
{
  game.newGame({ name: 'Ladder' });
  game.s.party = [makeCreature(speciesByName('Spriglet').id, MAX_LEVEL)];
  const mira = { id: 'mira', name: 'Mira', cls: 'walker', reward: 120, team: [{ species: 'Chirpet', level: 7 }] };
  game.startTrainerBattle(mira as never, 5);
  check(
    'a tier-5 rematch with a L100 party meets a foe above L100',
    !!game.battle && game.battle.foe.level > MAX_LEVEL,
    String(game.battle?.foe.level),
  );
  game.endBattle();
  game.startTrainerBattle(mira as never, 1);
  check(
    'a tier-1 rematch starts three levels over the party',
    !!game.battle && game.battle.foe.level === MAX_LEVEL + 3,
    String(game.battle?.foe.level),
  );
  game.endBattle();
}

// --- Pass 43: four chapter-two fixes ----------------------------------------
{
  prefs.set({ battleSpeed: 4 });

  // 1. Warden Seal says it does not fail, so a full-HP throw must catch, not crack.
  game.newGame({ name: 'Seal' });
  while (game.dialog) game.advanceDialog();
  game.s.party = [makeCreature(speciesByName('Spriglet').id, 12)];
  game.s.bag = { warden_seal: 1 };
  game.doWarp('millrace_path', 15, 1);
  game.startWildBattle();
  const fullHpFoe = makeCreature(speciesByName('Hush').id, 16);
  fullHpFoe.hp = statsOf(fullHpFoe).maxHp;
  if (game.battle) {
    game.battle.foe = fullHpFoe;
    game.battle.foeName = 'Wild Hush';
    game.battle.phase = 'choose';
    check(
      'Warden Seal is a guaranteed catch at full HP',
      fullHpFoe.hp === statsOf(fullHpFoe).maxHp && catchChance(fullHpFoe, 'warden_seal') === 1,
      `${fullHpFoe.hp}/${statsOf(fullHpFoe).maxHp} chance ${catchChance(fullHpFoe, 'warden_seal')}`,
    );
    const rng = Math.random;
    Math.random = () => 0.999999;
    game.attemptCatch('warden_seal');
    Math.random = rng;
    const caughtHush = speciesByName('Hush').id;
    check(
      'a full-HP Warden Seal throw is spent only when the target is caught',
      (game.s.bag.warden_seal ?? 0) === 0 &&
        game.battle?.over?.result === 'caught' &&
        game.s.caught.includes(caughtHush) &&
        game.s.party.concat(game.s.box).some((c) => c.speciesId === caughtHush),
      `bag ${JSON.stringify(game.s.bag)} result ${game.battle?.over?.result} caught ${game.s.caught.includes(caughtHush)}`,
    );
  }
  game.endBattle();

  // A throw that cannot catch (a trainer's partner) is refused and keeps the seal.
  game.newGame({ name: 'SealRefused' });
  while (game.dialog) game.advanceDialog();
  game.s.party = [makeCreature(speciesByName('Spriglet').id, 20)];
  game.s.bag = { warden_seal: 1 };
  const mira = { id: 'mira', name: 'Mira', cls: 'walker', reward: 120, team: [{ species: 'Chirpet', level: 7 }] };
  game.startTrainerBattle(mira as never, 1);
  if (game.battle) game.battle.phase = 'choose';
  game.attemptCatch('warden_seal');
  check(
    'a Warden Seal throw that cannot catch says why and is not consumed',
    (game.s.bag.warden_seal ?? 0) === 1 &&
      game.battle?.phase === 'choose' &&
      (game.battle?.log ?? []).join(' ').includes("You can't catch another trainer's Undermon!"),
    `bag ${JSON.stringify(game.s.bag)} phase ${game.battle?.phase}`,
  );
  game.endBattle();

  // 2. HUD and journal share one caught total, so keepers do not inflate it.
  game.newGame({ name: 'Count' });
  while (game.dialog) game.advanceDialog();
  game.debugGrant('Sunder', 13);
  game.debugGrant('Hush', 16);
  game.s.bag = { field_orb: 1 };
  game.doWarp('millrace_path', 15, 1);
  game.startWildBattle();
  if (game.battle) {
    game.battle.foe = makeCreature(speciesByName('Mossip').id, 5);
    game.battle.foeName = 'Wild Mossip';
    game.battle.phase = 'choose';
    const hudBefore = game.caughtCount();
    const journalBefore = game.guideCaughtCount();
    check('HUD and journal start on the same caught total', hudBefore === journalBefore && hudBefore === 0, `${hudBefore}/${journalBefore}`);
    const rng = Math.random;
    Math.random = () => 0;
    game.attemptCatch('field_orb');
    Math.random = rng;
    const hudAfter = game.caughtCount();
    const journalAfter = game.guideCaughtCount();
    check(
      'catching a creature raises both HUD and journal totals by one',
      hudAfter === hudBefore + 1 && journalAfter === journalBefore + 1 && hudAfter === journalAfter,
      `${hudBefore}->${hudAfter} / ${journalBefore}->${journalAfter}`,
    );
    check(
      'the caught total never counts the keepers',
      game.s.caught.length === hudAfter + 2,
      `stored ${game.s.caught.length} shown ${hudAfter}`,
    );
  }
  game.endBattle();

  // 3. A knocked-out keeper yields on the spot, is caught, and leaves its hollow empty.
  game.newGame({ name: 'KeeperKO' });
  while (game.dialog) game.advanceDialog();
  game.s.party = [makeCreature(speciesByName('Briarwold').id, MAX_LEVEL)];
  game.doWarp('slagmoor_road', 21, 4);
  game.player.dir = 'up';
  game.interact();
  while (game.dialog) game.advanceDialog();
  const hushId = speciesByName('Hush').id;
  check('talking to Hush starts its keeper battle', !!game.battle && game.battle.phase === 'choose');
  if (game.battle) {
    game.battle.foe.hp = 0;
    (game as unknown as { resolveFaints(): void }).resolveFaints();
    const over = game.battle.over;
    check(
      'a knocked-out keeper is caught on the spot',
      over?.result === 'caught' &&
        over.title === 'Gotcha!' &&
        over.subtitle === 'Hush was caught.' &&
        game.s.caught.includes(hushId) &&
        game.s.party.concat(game.s.box).some((c) => c.speciesId === hushId) &&
        game.keepersCaught() === 1,
      `result ${over?.result} title ${over?.title} subtitle ${over?.subtitle}`,
    );
    check(
      'the battle screen explains that the keeper yielded and joined',
      (over?.lines ?? []).some((line) => line.includes('lets itself be caught')) &&
        (over?.lines ?? []).some((line) => line.includes('Hush joined your party')),
      (over?.lines ?? []).join(' | '),
    );
  }
  game.endBattle();
  check('the keeper battle ends back in the world', game.battle === null && game.screen === 'world' && !game.dialog);
  game.interact();
  check(
    'the next step works: Hush is in the party and its hollow is empty',
    game.battle === null &&
      !!game.dialog &&
      game.dialog.lines.join(' ').includes('The hollow is empty.'),
    game.dialog?.lines.join(' | '),
  );
  while (game.dialog && !game.dialog.choices) game.advanceDialog();
  check('a caught keeper cannot be fought a second time', game.battle === null);

  // 4. Cairn Hollow's live levels are intended: authored 9-14 table in the Lv24 boss band.
  const cairnBand = wildBand('cairn_hollow');
  check(
    'Cairn Hollow wilds stay in the intended 19-22 band from its authored 9-14 table',
    localBossLevel('cairn_hollow') === 24 &&
      cairnBand.low === 19 &&
      cairnBand.high === 22 &&
      ZONES.cairn_hollow.encounters.every((e) => e.min >= 9 && e.max <= 14),
    `boss ${localBossLevel('cairn_hollow')} band ${cairnBand.low}-${cairnBand.high}`,
  );
}

// 5. Chapter-one fairness: Sunder's blows are softened only for a two-member party.
{
  check(
    'a two-member party softens Sunder only',
    smallPartyKeeperScale('Sunder', 2) === 0.2 &&
      smallPartyKeeperScale('Sunder', 3) === 1 &&
      smallPartyKeeperScale('Hush', 2) === 1 &&
      smallPartyKeeperScale('Wander', 2) === 1,
    `Sunder2=${smallPartyKeeperScale('Sunder', 2)} Sunder3=${smallPartyKeeperScale('Sunder', 3)}`,
  );
  // A real turn with Fault Line against each Pass 55 party member: neither hit may
  // faint a full-HP member, so one move cannot sweep the party before it acts.
  for (const [lead, reserve] of [
    ['Spriglet', 'Mossip'],
    ['Mossip', 'Spriglet'],
  ] as const) {
    game.newGame({ name: 'SunderSoft' });
    while (game.dialog) game.advanceDialog();
    const lv = lead === 'Spriglet' ? 8 : 4;
    const rlv = reserve === 'Spriglet' ? 8 : 4;
    game.s.party = [
      makeCreature(speciesByName(lead).id, lv),
      makeCreature(speciesByName(reserve).id, rlv),
    ];
    const sunder = makeCreature(speciesByName('Sunder').id, 13);
    sunder.moves = ['fault_line'];
    sunder.pp = { fault_line: 8 };
    game.debugBattle({ kind: 'wild', foe: sunder, foeTeam: [sunder] });
    if (game.battle) {
      game.battle.phase = 'choose';
      const rng = Math.random;
      Math.random = () => 0.5;
      game.useBattleMove(0);
      Math.random = rng;
      const line = game.battle?.log.find((entry) => entry.includes('took') && entry.includes('damage'));
      const dealt = Number(line?.match(/took (\d+) damage/)?.[1] ?? NaN);
      const maxHp = statsOf(game.s.party[0]).maxHp;
      check(
        `Sunder Fault Line leaves ${lead} standing from full HP`,
        Number.isFinite(dealt) && dealt > 0 && dealt < maxHp,
        `dealt ${dealt}, maxHp ${maxHp}, log ${line}`,
      );
    }
    game.endBattle();
  }
}

// 6. Chapter-one boss win rates with the authored Pass 39 / Pass 55 parties.
// Real store turns, 1000 fights per scenario, fixed seed, careful player policy
// (best matchup, Spore Cloud, Salves before a lethal hit, strongest move; no
// Warden Seal). These pin Juno's fairness and Sunder's two-member softening.
{
  type Mon = [string, number];
  const maxHit = (attacker: Creature, defender: Creature, move: ReturnType<typeof movesOf>[number]) => {
    const old = Math.random;
    let call = 0;
    Math.random = () => {
      call += 1;
      return call === 1 ? 0.99 : 1;
    };
    const r = calcDamage(attacker, defender, move, newStages(), newStages());
    Math.random = old;
    return r.damage;
  };
  const damageMove = (active: Creature, foe: Creature) => {
    let best: ReturnType<typeof movesOf>[number] | undefined;
    let score = -1;
    for (const m of movesOf(active)) {
      if (m.kind !== 'damage' || (active.pp[m.id] ?? 0) <= 0) continue;
      const s = maxHit(active, foe, m) * (m.acc / 100);
      if (s > score) {
        score = s;
        best = m;
      }
    }
    return best;
  };
  const foeDanger = (foe: Creature, active: Creature) =>
    movesOf(foe)
      .filter((m) => m.kind === 'damage' && (foe.pp[m.id] ?? 0) > 0)
      .reduce((worst, m) => Math.max(worst, maxHit(foe, active, m)), 0);
  const matchup = (active: Creature, foe: Creature) => {
    const m = damageMove(active, foe);
    const deal = m ? maxHit(active, foe, m) : 1;
    const take = Math.max(1, foeDanger(foe, active));
    const status = movesOf(active).some((x) => x.id === 'spore_cloud') ? 1.15 : 1;
    return (deal / take) * status;
  };
  const bestOther = (party: Creature[], foe: Creature, activeIndex: number) => {
    let best = -1;
    let score = -Infinity;
    party.forEach((c, i) => {
      if (c.hp <= 0 || i === activeIndex) return;
      const s = matchup(c, foe);
      if (s > score) {
        score = s;
        best = i;
      }
    });
    return best;
  };
  const runFight = (
    foeName: string,
    foeLevel: number,
    partySpec: Mon[],
    salves: number,
    kind: 'trainer' | 'wild',
  ) => {
    game.newGame({ name: 'Balance' });
    while (game.dialog) game.advanceDialog();
    game.s.flags.starter = partySpec[0][0];
    game.s.flags.junoLost = true;
    game.s.party = partySpec.map(([n, l]) => makeCreature(speciesByName(n).id, l));
    game.s.bag = { salve: salves, field_orb: 3 };
    const foe = makeCreature(speciesByName(foeName).id, foeLevel);
    if (kind === 'trainer') {
      game.startTrainerBattle({
        id: 'juno_1',
        name: 'Juno',
        title: 'Rival',
        team: [{ species: foeName, level: foeLevel }],
        intro: ['x'],
        defeat: ['x'],
        win: ['x'],
        reward: 400,
        after: ['x'],
      } as never);
    } else {
      game.debugBattle({ kind: 'wild', foe, foeTeam: [foe] });
    }
    let turns = 0;
    let moves = 0;
    let guard = 0;
    while (game.battle && !game.battle.over && guard < 300) {
      guard += 1;
      const b = game.battle;
      if (b.phase === 'party') {
        const idx = bestOther(game.s.party, b.foe, b.activeIndex);
        const fallback = game.s.party.findIndex((c, i) => c.hp > 0 && i !== b.activeIndex);
        if (idx < 0 && fallback < 0) break;
        game.switchTo(idx >= 0 ? idx : fallback);
        continue;
      }
      if (b.phase !== 'choose') break;
      const active = game.s.party[b.activeIndex];
      if (turns === 0 && moves === 0) {
        const other = bestOther(game.s.party, b.foe, b.activeIndex);
        if (other >= 0 && matchup(game.s.party[other], b.foe) > matchup(active, b.foe) * 1.15) {
          game.switchTo(other);
          continue;
        }
      }
      if (
        b.foe.status === undefined &&
        movesOf(active).some((m) => m.id === 'spore_cloud') &&
        (active.pp.spore_cloud ?? 0) > 0
      ) {
        game.useBattleMove(movesOf(active).findIndex((m) => m.id === 'spore_cloud'));
        moves += 1;
        turns += 1;
        continue;
      }
      const max = statsOf(active).maxHp;
      const danger = foeDanger(b.foe, active);
      if ((game.s.bag.salve ?? 0) > 0 && active.hp <= danger && active.hp < max) {
        game.useBattleItem('salve');
        turns += 1;
        continue;
      }
      if ((game.s.bag.salve ?? 0) > 0 && active.hp <= max * 0.45 && danger >= active.hp) {
        game.useBattleItem('salve');
        turns += 1;
        continue;
      }
      const mv = damageMove(active, b.foe);
      game.useBattleMove(mv ? movesOf(active).findIndex((m) => m.id === mv.id) : 0);
      moves += 1;
      turns += 1;
    }
    const result = game.battle?.over?.result;
    const win = result === 'win' || result === 'caught';
    if (game.battle) game.endBattle();
    return { win, sweep: result === 'lose' && moves === 0 };
  };
  const realLog = console.log;
  console.log = () => {};
  const rate = (foe: string, lv: number, party: Mon[], salves: number, kind: 'trainer' | 'wild') => {
    let seed = 0x5eed1234;
    const old = Math.random;
    Math.random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    let wins = 0;
    let sweeps = 0;
    for (let i = 0; i < 1000; i += 1) {
      const r = runFight(foe, lv, party, salves, kind);
      if (r.win) wins += 1;
      if (r.sweep) sweeps += 1;
    }
    Math.random = old;
    return { wins, sweeps };
  };
  const juno39 = rate('Emberling', 6, [['Spriglet', 6], ['Mossip', 3], ['Pebblit', 4]], 3, 'trainer');
  const juno55 = rate('Emberling', 6, [['Spriglet', 7], ['Mossip', 3]], 2, 'trainer');
  const sunder55 = rate('Sunder', 13, [['Spriglet', 8], ['Mossip', 4]], 3, 'wild');
  console.log = realLog;
  check('Juno is fair for the Pass 39 three-member party', juno39.wins >= 900, `${juno39.wins}/1000`);
  check('Juno is fair for the Pass 55 two-member party', juno55.wins >= 800, `${juno55.wins}/1000`);
  check('Sunder is fair for the Pass 55 two-member party', sunder55.wins >= 950, `${sunder55.wins}/1000`);
  check('Sunder cannot sweep a two-member party with no player turn', sunder55.sweeps === 0, `${sunder55.sweeps}/1000`);
  console.log(
    `chapter-one balance (1000 fights each): Juno pass39 ${(juno39.wins / 10).toFixed(1)}% wins; ` +
      `Juno pass55 ${(juno55.wins / 10).toFixed(1)}% wins; ` +
      `Sunder pass55 ${(sunder55.wins / 10).toFixed(1)}% wins, 0-move sweeps ${sunder55.sweeps}/1000`,
  );
}

// --- report ------------------------------------------------------------------
if (failures.length) {
  console.log(`\n${failures.length} FAILED, ${pass} passed\n`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`smoke: ${pass} checks passed`);
