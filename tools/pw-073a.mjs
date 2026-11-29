// One-shot applier: BL-006 batch two, the standable-tile rule, the changelog floor.
import { readFileSync, writeFileSync } from 'node:fs';

const AUDIT_RULE = Buffer.from('Ly8gQSBmYW1pbHkgbm90ZSBkZXNjcmliZXMgdGhlIGZhbWlseSwgc28gdHdvIHN0YWdlcyB0aGF0IHJlYWQgYXMgdGhlIHNhbWUKLy8gc2VudGVuY2Ugd2l0aCBvbmx5IHRoZSBzdGFnZSB3b3JkIHN3YXBwZWQgdGVsbCB0aGUgcGxheWVyIG5vdGhpbmcgKEJMLTAwNikuCmNvbnN0IFNUQUdFX1dPUkRTID0gbmV3IFNldCgKICAoJ2hhdGNobGluZyBmbGVkZ2xpbmcganV2ZW5pbGUgYWR1bHQgZWxkZXIgeW91bmcgb2xkIGJhYnkgbWF0dXJlIGZpbmFsIGZpcnN0ICcgKwogICAgJ3NlY29uZCB0aGlyZCBzdGFnZSBmb3JtIGV2b2x2ZWQgZ3Jvd24gbmV3Ym9ybiBsYXJ2YWwgcHVwYWwgZWxkZXJseScpLnNwbGl0KCcgJyksCik7CmNvbnN0IGNvbnRlbnRXb3JkcyA9IChsaW5lOiBzdHJpbmcpOiBTZXQ8c3RyaW5nPiA9PgogIG5ldyBTZXQoCiAgICBsaW5lCiAgICAgIC50b0xvd2VyQ2FzZSgpCiAgICAgIC5yZXBsYWNlKC9bXmEtelxzXS9nLCAnICcpCiAgICAgIC5zcGxpdCgvXHMrLykKICAgICAgLmZpbHRlcigod29yZCkgPT4gd29yZC5sZW5ndGggPiAzICYmICFTVEFHRV9XT1JEUy5oYXMod29yZCkpLAogICk7CmNvbnN0IHNoYXJlZENvbnRlbnQgPSAobGVmdDogU2V0PHN0cmluZz4sIHJpZ2h0OiBTZXQ8c3RyaW5nPik6IG51bWJlciA9PiB7CiAgbGV0IHNoYXJlZCA9IDA7CiAgZm9yIChjb25zdCB3b3JkIG9mIGxlZnQpIGlmIChyaWdodC5oYXMod29yZCkpIHNoYXJlZCArPSAxOwogIHJldHVybiBzaGFyZWQgLyBNYXRoLm1heCgxLCBNYXRoLm1pbihsZWZ0LnNpemUsIHJpZ2h0LnNpemUpKTsKfTsKCmZvciAoY29uc3QgYmFzZSBvZiBBVVRIT1JFRF9TVEFHRV9GQU1JTElFUykgewogIGNvbnN0IGZhbWlseU9mID0gU1BFQ0lFU19CWV9OQU1FW2Jhc2VdOwogIGlmICghZmFtaWx5T2YpIGNvbnRpbnVlOwogIGNvbnN0IGZhbWlseSA9IFNQRUNJRVMuZmlsdGVyKChzcCkgPT4gc3AubGluZSA9PT0gZmFtaWx5T2YubGluZSk7CiAgZm9yIChsZXQgaSA9IDA7IGkgPCBmYW1pbHkubGVuZ3RoOyBpICs9IDEpIHsKICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IGZhbWlseS5sZW5ndGg7IGogKz0gMSkgewogICAgICBjb25zdCBsZWZ0ID0gZmFtaWx5W2ldOwogICAgICBjb25zdCByaWdodCA9IGZhbWlseVtqXTsKICAgICAgaWYgKGxlZnQuZmxhdm9yLnRyaW0oKSA9PT0gcmlnaHQuZmxhdm9yLnRyaW0oKSkgewogICAgICAgIGZhaWwoYGZpZWxkIG5vdGU6ICR7YmFzZX0gc3RhZ2VzICR7bGVmdC5uYW1lfS8ke3JpZ2h0Lm5hbWV9IGFyZSBieXRlLWlkZW50aWNhbCAoQkwtMDA2KWApOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHNoYXJlZCA9IHNoYXJlZENvbnRlbnQoY29udGVudFdvcmRzKGxlZnQuZmxhdm9yKSwgY29udGVudFdvcmRzKHJpZ2h0LmZsYXZvcikpOwogICAgICBpZiAoc2hhcmVkID49IDAuNikgewogICAgICAgIGZhaWwoCiAgICAgICAgICBgZmllbGQgbm90ZTogJHtiYXNlfSAke2xlZnQubmFtZX0vJHtyaWdodC5uYW1lfSBkaWZmZXIgb25seSBieSBzdGFnZSB3b3JkcyBgICsKICAgICAgICAgICAgYCgke01hdGgucm91bmQoc2hhcmVkICogMTAwKX0lIHNoYXJlZCBjb250ZW50KSAoQkwtMDA2KWAsCiAgICAgICAgKTsKICAgICAgfQogICAgfQogIH0KfQoKLyoqIEZhbWlsaWVzIHdpdGggb25lIGF1dGhvcmVkIG5vdGUgcGVyIHN0YWdlLiBDb3ZlcmFnZSBjYW4gZ3Jvdzsgbm90IHNocmluay4gKi8KY29uc3QgU1RBR0VEX0ZBTUlMWV9GTE9PUiA9IDMwOwppZiAoQVVUSE9SRURfU1RBR0VfRkFNSUxJRVMubGVuZ3RoIDwgU1RBR0VEX0ZBTUlMWV9GTE9PUikgewogIGZhaWwoCiAgICBgZmllbGQgbm90ZTogJHtBVVRIT1JFRF9TVEFHRV9GQU1JTElFUy5sZW5ndGh9IGZ1bGx5IHN0YWdlZCwgYCArCiAgICAgIGB0aGUgZmxvb3IgaXMgJHtTVEFHRURfRkFNSUxZX0ZMT09SfSAoQkwtMDA2KWAsCiAgKTsKfQ==', 'base64').toString();
const STANDABLE = Buffer.from('LyoqCiAqICJBIHBsYXllciBjYW4gYmUgKnN0YW5kaW5nKiBoZXJlIiwgd2hpY2ggaXMgbm90IHRoZSBzYW1lIGFzICJub3QgYmxvY2tlZCIuCiAqCiAqIEEgbGVkZ2UgKCd2JykgaXMgaG9wcGVkIG92ZXIsIG5ldmVyIHN0b29kIG9uOiB0aGUgc3RvcmUgcmVmdXNlcyB0aGUgdXB3YXJkCiAqIHN0ZXAgb250byBpdCBhbmQgbGFuZHMgeW91IGJlbG93LiBTbyBhIHRpbGUgaW4gZnJvbnQgb2YgYSBkb29yIG9yIGFuIG9iamVjdCBpcwogKiBvbmx5IGEgcmVhbCBhcHByb2FjaCB3aGVuIGl0IGlzIHN0YW5kYWJsZSwgbm90IG1lcmVseSB1bmJsb2NrZWQg4oCUIGFza2luZyB0aGF0CiAqIHF1ZXN0aW9uIHdpdGggYGJsb2NrZWRBdGAgYWxvbmUgY291bnRlZCBhIG9uZS13YXkgaG9wIGFzIGFuIHVucmVhY2hhYmxlCiAqIGFwcHJvYWNoIGFuZCByZXBvcnRlZCBhIHNlYWxlZCBvYmplY3QgdGhhdCBhIHBsYXllciB3YWxrcyB1cCB0byBmcm9tIHRoZQogKiBub3J0aC4gVGhlIHN3ZWVwIGFza3MgdGhpcyBpbnN0ZWFkLgogKi8KZXhwb3J0IGZ1bmN0aW9uIHN0YW5kYWJsZUF0KAogIHpvbmU6IFpvbmUsCiAgeDogbnVtYmVyLAogIHk6IG51bWJlciwKICB0YWtlbj86IFJlYWRvbmx5U2V0PHN0cmluZz4sCik6IGJvb2xlYW4gewogIHJldHVybiAhYmxvY2tlZEF0KHpvbmUsIHgsIHksIHRha2VuKSAmJiB0aWxlQXQoem9uZSwgeCwgeSkgIT09ICd2JzsKfQ==', 'base64').toString();

const edits = [];
const edit = (path, from, to, label) => edits.push({ path, from, to, label });
const stage = (notes) =>
  ['    stages: [', ...notes.map((n) => `      '${n}',`), '    ] },'].join('\n');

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
  edit('src/game/creatures.ts', `    flavor: '${flavor}' },`, stage(notes), 'creatures ' + flavor.slice(0, 24));
}

edit(
  'scripts/content-audit.ts',
  "  'Gulpip',\n];",
  "  'Gulpip',\n  'Chirpet',\n  'Pipwing',\n  'Mothlet',\n  'Driftling',\n  'Swifttail',\n  'Cloudpup',\n  'Gritling',\n  'Flintlet',\n];",
  'audit families',
);
edit(
  'scripts/content-audit.ts',
  '`(\${shared.map((sp) => sp.name).join(\', \')}) (BL-006)`,\n    );\n  }\n}',
  '`(\${shared.map((sp) => sp.name).join(\', \')}) (BL-006)`,\n    );\n  }\n}\n\n' + AUDIT_RULE,
  'audit stage rule',
);

edit(
  'src/game/zones.ts',
  '): boolean {\n  return (\n    !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y) || !!objectAt(zone, x, y, taken)\n  );\n}',
  '): boolean {\n  return (\n    !WALKABLE.has(tileAt(zone, x, y)) || propAt(zone, x, y) || !!objectAt(zone, x, y, taken)\n  );\n}\n\n' + STANDABLE,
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
    console.error('anchor "' + e.label + '" matched ' + count + ' times in ' + e.path + '; nothing written.');
    process.exit(1);
  }
  touched.set(e.path, source.replace(e.from, e.to));
}
for (const [path, content] of touched) writeFileSync(path, content);
console.log('applied ' + edits.length + ' edits to ' + touched.size + ' files');
