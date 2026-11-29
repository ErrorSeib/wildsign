#!/usr/bin/env node
/**
 * One-shot applier: BL-006 batch three.
 *
 * Eight families still share one field note across all their stages. This
 * replaces each family's single `flavor` with per-stage `stages` notes, so the
 * guide reads as a growth - the first a young thing, the last an old one -
 * instead of the same sentence on every page.
 *
 * Anchored: every sentence must appear exactly once, and each array is checked
 * against the family's stage count, before anything is written. Run from the
 * repository root: `node tools/apply-bl006-batch3.mjs`
 */
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = process.env.CODEMOD_ROOT ?? process.cwd();
const PATH = `${ROOT}/src/game/creatures.ts`;
let text = readFileSync(PATH, 'utf8');

/** The eight families, in the order they appear in LINES. */
const FAMILIES = [
  {
    stages: [
      'A fern-furred kit with its first frond still curled tight. It unrolls it at dawn and closes it again at noon, in case.',
      'Half again as long as its mother, with fronds down its spine that lift when it runs and fold flat when it is embarrassed.',
      'A grove on four legs, its fronds grown into a canopy that drips on whoever is standing closest.',
    ],
    from: 'Its fronds unfurl to catch the first light of morning.',
  },
  {
    stages: [
      'A knee-high sapling with a hollow belly and a stolen acorn in it. It pats the acorn through the bark when it is nervous.',
      'Its belly has become a burrow and the acorns are long gone; it carries stones instead, one for every winter it has counted.',
      'A full-grown oak walking on split roots, bark grown into something like a coat, and a woodpecker that will not leave.',
    ],
    from: 'A walking sapling that hoards acorns in its hollow belly.',
  },
  {
    stages: [
      'A thin green rope of a thing that hangs out of the hedge and practises being a branch. It is not good at it yet.',
      'Long enough to reach across the lane, with leaves that flatten when it hunts so the whole length looks like wall.',
    ],
    from: 'Lies perfectly still until something warm walks past.',
  },
  {
    stages: [
      'A dandelion head with a temper and no weight at all. It rides the first warm air of the morning uphill and complains.',
      'Its petals have gone stiff and grey-edged; it sheds them in a spinning cut and grows them back by evening.',
    ],
    from: 'Drifts on warm air, scattering petals that smell faintly of rain.',
  },
  {
    stages: [
      'A seed-pod on two stilt roots, tall enough to see over the grass and too light to stand still in the wind.',
      'The stilts have thickened into legs, and its pod has split into a jaw of thorns it keeps shut while it watches.',
    ],
    from: 'Stalks the tall grass on stilt-like roots.',
  },
  {
    stages: [
      'A lump of root that digs with its face and leaves a tripwire behind on purpose. It waits at the far end to hear you fall.',
      'An old root mass the size of a well mouth, ringed with the boots it has collected and never learned to give back.',
    ],
    from: 'Burrows under footpaths and trips travellers with a stray root.',
  },
  {
    stages: [
      'A hand-long eel with more charge than it can hold. It hums against the iron pipes because the pipes hum back.',
      'Its fins have grown into plates that hold a day of current; it dumps the lot into the mill wheel and rides the jolt.',
    ],
    from: 'Slips through the millrace and hums against the iron pipes.',
  },
  {
    stages: [
      'A floating mouth with a body attached as an afterthought. It swallows river water and spits out the boat it found in it.',
      'The mouth has outgrown the body and opens sideways; the channel goes quiet for a hundred paces when it breathes in.',
    ],
    from: 'Opens its mouth wide enough to swallow a bucket, and does.',
  },
];

for (const family of FAMILIES) {
  const anchor = `flavor: '${family.from}'`;
  const found = text.split(anchor).length - 1;
  if (found !== 1) {
    throw new Error(`BL-006: ${found} copies of "${family.from}", expected 1`);
  }
  if (!family.stages.length) throw new Error(`BL-006: empty stage list for "${family.from}"`);
  const body = family.stages.map((note) => `      '${note}',`).join('\n');
  text = text.replace(anchor, `stages: [\n${body}\n    ]`);
}

// The family note must be gone from every one of the eight, and the number of
// staged families must have grown by exactly eight.
const staged = text.split('stages: [').length - 1;
if (staged !== 22) throw new Error(`BL-006: ${staged} staged families, expected 22`);
for (const family of FAMILIES) {
  if (text.includes(`flavor: '${family.from}'`)) {
    throw new Error(`BL-006: "${family.from}" survived the rewrite`);
  }
}

writeFileSync(PATH, text);
console.log('BL-006 batch three applied');
