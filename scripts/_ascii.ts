import { creatureGrid } from '../src/game/creatureArt';
import { speciesByName } from '../src/game/creatures';
const names = (process.argv[2] ?? 'Monolith').split(',');
for (const n of names) {
  const s = speciesByName(n);
  const g = creatureGrid(s, 0);
  const rows: string[] = g.map((row) => row.map((c) => (!c ? '.' : c.toUpperCase() === '#202039' ? '#' : 'o')).join(''));
  const keep = rows.map((r, i) => [r, i] as const).filter(([r]) => /[#o]/.test(r));
  const first = keep.length ? keep[0][1] : 0;
  const last = keep.length ? keep[keep.length - 1][1] : 0;
  const cols = keep.map(([r]) => r);
  let lo = 999, hi = 0;
  for (const r of cols) { const a = r.search(/[#o]/); const b = r.length - 1 - [...r].reverse().join('').search(/[#o]/); if (a >= 0) { lo = Math.min(lo, a); hi = Math.max(hi, b); } }
  console.log('==== ' + n + ' rows ' + first + '-' + last + ' cols ' + lo + '-' + hi);
  for (const [r] of keep) console.log(r.slice(lo, hi + 1));
}
