/**
 * One-shot evidence printer for BL-006. It selects the stages authored in the
 * current batch and prints the same fields the Guide tab renders when a species
 * is caught: guide number, name, types, homes and `sp.flavor`.
 */
import { SPECIES_BY_NAME } from '../src/game/creatures';
import { wildFieldNote } from '../src/game/acts';
import { GUIDE_NO } from '../src/game/guide';
import { ZONES } from '../src/game/zones';

const STAGES = [
  'Snowlet',
  'Frostail',
  'Icikle',
  'Iciknight',
  'Flurrit',
  'Flurrend',
  'Chillbug',
  'Chillcarapace',
  'Frostcub',
  'Frostjaw',
  'Hollowling',
  'Hollowmaw',
  'Veilpup',
  'Veilhound',
  'Dimmoth',
  'Gloomwing',
];

const homes = new Map<number, string[]>();
for (const zone of Object.values(ZONES)) {
  const note = (name: string) => {
    const species = SPECIES_BY_NAME[name];
    if (!species) return;
    const list = homes.get(species.id) ?? [];
    if (!list.includes(zone.name)) list.push(zone.name);
    homes.set(species.id, list);
  };
  for (const encounter of zone.encounters ?? []) note(encounter.species);
  for (const roamer of zone.roamers ?? []) note(roamer.species);
  for (const object of zone.objects) if (object.species) note(object.species);
}

for (const name of STAGES) {
  const sp = SPECIES_BY_NAME[name];
  const number = String(GUIDE_NO.get(sp.id) ?? sp.id).padStart(3, '0');
  console.log(`#${number} ${sp.name} — ${sp.types.join(' / ')}`);
  console.log(`home: ${(homes.get(sp.id) ?? []).join(' · ') || 'not found in the wild'}`);
  console.log(sp.flavor);
  console.log(`wild: A wild ${sp.name} appeared! ${wildFieldNote(sp)}`);
  console.log('');
}
