/**
 * The field guide's catchability list (0.76.265).
 *
 * For every species in the 151, say where a player can get it: the wild zones and their weights, a starter, a static gift, a
 * keeper, or evolution only. A species with no wild slot can never come from a catch sweep, so this list is the ceiling the
 * guide can reach by catching alone. Read-only: it changes no data.
 */
import { writeFileSync } from 'node:fs';
import { DEX_COUNT, KEEPER_NAMES, SECRET_STARTER, SPECIES, STARTERS, speciesByName } from '../src/game/creatures';
import { ZONES } from '../src/game/zones';

interface WildSlot {
  zone: string;
  weight: number;
  min: number;
  max: number;
}

const wild = new Map<string, WildSlot[]>();
const roamers = new Map<string, string[]>();
const statics = new Map<string, string[]>();
const push = <T,>(m: Map<string, T[]>, k: string, v: T) => {
  const a = m.get(k) ?? [];
  a.push(v);
  m.set(k, a);
};
for (const z of Object.values(ZONES)) {
  for (const e of z.encounters ?? []) push(wild, e.species, { zone: z.id, weight: e.weight, min: e.min, max: e.max });
  for (const r of z.roamers ?? []) push(roamers, r.species, z.id);
  for (const o of z.objects ?? []) {
    if ((o as { species?: string }).species) push(statics, (o as { species?: string }).species!, z.id);
  }
}
const starters = new Set<string>([...STARTERS.map((s) => s.species), SECRET_STARTER]);
const keepers = new Set<string>(KEEPER_NAMES);

const dex = SPECIES.filter((s) => !s.legendary);
const rows: string[] = [];
const counts: Record<string, number> = { wild: 0, starter: 0, static: 0, keeper: 0, evolution: 0, other: 0 };
const wildNames = new Set<string>();
for (const sp of dex) {
  const slots = wild.get(sp.name) ?? [];
  const roam = roamers.get(sp.name) ?? [];
  const stat = statics.get(sp.name) ?? [];
  let kind: string;
  let detail: string;
  if (slots.length) {
    kind = 'wild';
    wildNames.add(sp.name);
    detail = slots.map((s) => `${s.zone}(${s.weight})`).join(' ');
  } else if (starters.has(sp.name)) {
    kind = 'starter';
    detail = 'chosen at the start';
  } else if (stat.length) {
    kind = 'static';
    detail = `${stat.join(' ')} (given or met, not caught)`;
  } else if (roam.length) {
    kind = 'keeper';
    detail = `roamer ${roam.join(' ')}`;
  } else if (keepers.has(sp.name)) {
    kind = 'keeper';
    detail = 'keeper';
  } else if (sp.stage > 1) {
    kind = 'evolution';
    detail = `evolves from stage ${sp.stage - 1} of line ${sp.line}`;
  } else {
    kind = 'other';
    detail = 'no source found';
  }
  counts[kind] = (counts[kind] ?? 0) + 1;
  rows.push(
    `${String(sp.id).padStart(3)} ${sp.name.padEnd(14)} st${sp.stage} ${kind.padEnd(9)} sweep=${slots.length ? 'yes' : 'no '} ${detail}`,
  );
}
const head = `catch list: ${dex.length} in the guide (DEX_COUNT ${DEX_COUNT}); wild ${counts.wild}, starter ${counts.starter}, static ${counts.static}, keeper ${counts.keeper}, evolution ${counts.evolution}, other ${counts.other}`;
const tail = `ceiling by catching (species with a wild slot): ${wildNames.size} of ${dex.length}; unreachable by a catch sweep: ${dex.length - wildNames.size}`;
const zoneRows: string[] = [];
for (const z of Object.values(ZONES)) {
  const enc = z.encounters ?? [];
  if (!enc.length) continue;
  const grass = (z.tiles ?? []).reduce((n, row) => n + [...row].filter((c) => c === 'g').length, 0);
  const lo = Math.min(...enc.map((e) => e.min));
  const hi = Math.max(...enc.map((e) => e.max));
  const w = enc.reduce((n, e) => n + e.weight, 0);
  zoneRows.push(`${z.id.padEnd(16)} band ${lo}-${hi} grass ${String(grass).padStart(3)} species ${String(enc.length).padStart(2)} weight ${w}`);
}
const ztext = ['zones with wild encounters: ' + zoneRows.length, ...zoneRows].join(String.fromCharCode(10));
writeFileSync('node_modules/.cache/zone-list.txt', ztext);
console.log(ztext);
const text = [head, '', ...rows, '', tail].join('\n');
writeFileSync('node_modules/.cache/catch-list.txt', text);
console.log(head);
console.log(tail);
for (const name of ['evolution', 'static', 'starter', 'keeper', 'other']) {
  const list = dex.filter((sp) => {
    const row = rows.find((r) => r.includes(` ${sp.name} `))!;
    return row.includes(` ${name} `);
  });
  if (name === 'evolution' || name === 'static' || name === 'keeper' || name === 'other')
    console.log(`  ${name}: ${list.map((s) => s.name).join(', ')}`);
}
void speciesByName;
