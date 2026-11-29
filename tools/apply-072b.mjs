/**
 * One-shot applier, part two (BL-007): the store.
 *
 * The store used to hold its own object check next to blockedAt. Now it hands
 * blockedAt the set of items already picked up and gets out of the way.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const j = (...lines) => lines.join('\n');

const EDITS = [
  {
    file: 'src/game/store.ts',
    old: j(
      '  blockedAt,',
      '  ZONES,',
    ),
    new: j(
      '  blockedAt,',
      '  objectAt as objectAtIn,',
      '  ZONES,',
    ),
  },
  {
    file: 'src/game/store.ts',
    old: j(
      '    const next = tileAt(zone, nx, ny);',
      '    // Fences, hedges, walls, water and standing props all come through here.',
      '    if (blockedAt(zone, nx, ny)) {',
      '      this.touch();',
      '      return;',
      '    }',
    ),
    new: j(
      '    const next = tileAt(zone, nx, ny);',
      '    const taken = this.takenObjects(zone.id);',
      '    // Fences, hedges, walls, water, props and everything standing on the map',
      '    // come through this one rule now (BL-007).',
      '    if (blockedAt(zone, nx, ny, taken)) {',
      '      const blocking = objectAtIn(zone, nx, ny, taken);',
      '      if (blocking) this.hintHidden(blocking);',
      '      this.touch();',
      '      return;',
      '    }',
    ),
  },
  {
    file: 'src/game/store.ts',
    old: j(
      '    if (this.objectAt(nx, ny)) {',
      '      this.touch();',
      '      return;',
      '    }',
    ),
    new: '',
  },
  {
    file: 'src/game/store.ts',
    old: '      if (!blockedAt(zone, bx, by) && !this.objectAt(bx, by)) {',
    new: '      if (!blockedAt(zone, bx, by, taken)) {',
  },
  {
    file: 'src/game/store.ts',
    old: j(
      "    if (blockedAt(next, lx, ly) || (t === 'v' && dir !== 'down')) {",
      '      this.touch();',
      '      return true;',
      '    }',
      '    if (next.objects.some((o) => o.x === lx && o.y === ly)) {',
      '      this.touch();',
      '      return true;',
      '    }',
    ),
    new: j(
      "    if (blockedAt(next, lx, ly, this.takenObjects(next.id)) || (t === 'v' && dir !== 'down')) {",
      '      this.touch();',
      '      return true;',
      '    }',
    ),
  },
  {
    file: 'src/game/store.ts',
    old: j(
      '  objectAt(x: number, y: number): Interactable | undefined {',
      '    return this.zone().objects.find((o) => {',
      '      if (o.x !== x || o.y !== y) return false;',
      "      if (o.kind === 'item' && this.s.flags[`item_${this.zoneId}_${o.id}`]) return false;",
      '      return true;',
      '    });',
      '  }',
    ),
    new: j(
      '  /**',
      '   * The item objects this zone has already given up. `blockedAt` needs it so a',
      '   * cleared cache stops blocking the tile it was buried in, and nothing else',
      '   * about an object is state-dependent (BL-007).',
      '   */',
      '  private takenObjects(zoneId = this.zoneId): Set<string> {',
      '    const taken = new Set<string>();',
      '    for (const object of ZONES[zoneId]?.objects ?? []) {',
      '      if (object.kind === \'item\' && this.s.flags[`item_${zoneId}_${object.id}`]) {',
      '        taken.add(object.id);',
      '      }',
      '    }',
      '    return taken;',
      '  }',
      '',
      '  objectAt(x: number, y: number): Interactable | undefined {',
      '    return objectAtIn(this.zone(), x, y, this.takenObjects());',
      '  }',
      '',
      '  /** A secret cache is invisible until you walk into it; bumping it is the tell. */',
      '  private hintHidden(object: Interactable): void {',
      '    if (!object.hidden) return;',
      '    const flag = `hint_${this.zoneId}_${object.id}`;',
      '    if (this.s.flags[flag]) return;',
      '    this.s.flags[flag] = true;',
      "    this.say(object.lines?.length ? object.lines : ['Something here is not quite ground.']);",
      '  }',
    ),
  },
  {
    file: 'src/game/store.ts',
    old: '        if (inRange && !blockedAt(zone, nx, ny) && !this.objectAt(nx, ny)) {',
    new: '        if (inRange && !blockedAt(zone, nx, ny, this.takenObjects(zone.id))) {',
  },
];

for (const edit of EDITS) {
  const hits = readFileSync(edit.file, 'utf8').split(edit.old).length - 1;
  if (hits !== 1) {
    console.error(`anchor in ${edit.file} matched ${hits} times; nothing written.`);
    process.exit(1);
  }
}
for (const edit of EDITS) {
  writeFileSync(edit.file, readFileSync(edit.file, 'utf8').replace(edit.old, edit.new));
  console.log(`applied ${edit.file}`);
}
