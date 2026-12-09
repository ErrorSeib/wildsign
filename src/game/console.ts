/**
 * The cheat and debug console, 0.76.61.
 *
 * Every command writes through the store, the same way a menu does: party edits call `touch()`, a
 * spawn calls the real `beginBattle`, a warp calls the real `doWarp`. So a save written after a cheat
 * is an ordinary save, and a player who never opens the console is untouched by it.
 *
 * Kept free of React and the DOM so the parser can be tested headlessly.
 */
import { makeCreature } from './creature';
import { SPECIES } from './creatures';
import { ITEMS } from './items';
import { setWalkScale } from './motion';
import { game } from './store';
import { ZONES } from './zones';

export interface Command {
  name: string;
  usage: string;
  help: string;
}

/** The list `help` prints and an empty console shows. */
export const COMMANDS: readonly Command[] = [
  { name: 'give', usage: 'give <species> [level]', help: 'Add a creature to the party.' },
  { name: 'party', usage: 'party add <species> [level]', help: 'Add a creature to the party.' },
  { name: 'spawn', usage: 'spawn <species> [level]', help: 'Put one roamer on the current map.' },
  { name: 'fill', usage: 'fill [level]', help: 'Fill empty party slots with random species.' },
  { name: 'dex', usage: 'dex <species|all>', help: 'Mark a species seen and caught.' },
  { name: 'item', usage: 'item <name> [count]', help: 'Add an item to the bag.' },
  { name: 'money', usage: 'money <amount>', help: 'Set the wallet.' },
  { name: 'level', usage: 'level <n>', help: 'Set every party member to a level.' },
  { name: 'heal', usage: 'heal', help: 'Restore the whole party to full.' },
  { name: 'battle', usage: 'battle <species> [level]', help: 'Start a wild battle.' },
  { name: 'warp', usage: 'warp <zone>', help: 'Move to a zone.' },
  { name: 'time', usage: 'time <dawn|day|dusk|night>', help: 'Set the time of day.' },
  { name: 'sigils', usage: 'sigils', help: 'Unlock every sigil.' },
  { name: 'speed', usage: 'speed <0.5-3>', help: 'Set the walk speed multiplier.' },
  { name: 'help', usage: 'help', help: 'List every command.' },
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function findSpecies(query: string): number | null {
  const q = norm(query);
  if (!q) return null;
  const exact = SPECIES.find((s) => norm(s.name) === q);
  if (exact) return exact.id;
  const near = SPECIES.filter((s) => norm(s.name).startsWith(q));
  return near.length === 1 ? near[0].id : null;
}

const itemList = Object.values(ITEMS);

function nameOf(id: number): string {
  return SPECIES.find((s) => s.id === id)?.name ?? String(id);
}

function findItem(query: string): string | null {
  const q = norm(query);
  const exact = itemList.find((i) => norm(i.name) === q || norm(i.id) === q);
  if (exact) return exact.id;
  const near = itemList.filter((i) => norm(i.name).startsWith(q));
  return near.length === 1 ? near[0].id : null;
}

function findZone(query: string): string | null {
  const q = norm(query);
  const keys = Object.keys(ZONES);
  const exact = keys.find((k) => norm(k) === q || norm(ZONES[k].name) === q);
  if (exact) return exact;
  const near = keys.filter((k) => norm(ZONES[k].name).startsWith(q));
  return near.length === 1 ? near[0] : null;
}

/** True when there is a save to cheat on. The title screen has none. */
function needSave(): string | null {
  return game.s ? null : 'No save loaded. Start a game first.';
}

const TIME_LIFT: Record<string, number> = { dawn: 0.28, day: 0.24, dusk: 0.1, night: 0 };

/**
 * Run one line. Returns the lines to print; the first one is the echo of what was typed.
 */
export function runConsole(input: string): string[] {
  const line = input.trim();
  if (!line) return [];
  const [head, ...rest] = line.split(/\s+/);
  const cmd = head.toLowerCase();
  const arg = (i: number) => rest[i] ?? '';

  if (cmd === 'help') {
    return ['help', ...COMMANDS.map((c) => `  ${c.usage.padEnd(30)} ${c.help}`)];
  }

  if (cmd === 'give') {
    const guard = needSave();
    if (guard) return [line, guard];
    const id = findSpecies(rest.join(' ').replace(/\s*\d+$/, ''));
    if (id === null) return [line, `Unknown species: ${rest.join(' ') || '(none)'}`];
    const level = Math.max(1, Math.min(100, Number(rest[rest.length - 1]) || 5));
    if (game.s.party.length >= 6) return [line, 'Party is full (6).'];
    const c = makeCreature(id, level);
    game.s.party.push(c);
    game.touch();
    return [line, `Gave ${nameOf(id)} at level ${level}. Party ${game.s.party.length}/6.`];
  }

  if (cmd === 'party') {
    const sub = arg(0);
    const query = arg(1);
    if (sub !== 'add') return [line, 'Usage: party add <species> [level].'];
    const id = findSpecies(query);
    if (id === null) return [line, `No species matches "${query}".`];
    const level = Math.max(1, Math.min(100, Number(arg(2)) || 6));
    if (game.s.party.length >= 6) return [line, 'The party is full.'];
    game.s.party.push(makeCreature(id, level));
    game.saveGame();
    game.touch();
    return [line, `${nameOf(id)} joined the party at level ${level}.`];
  }
  if (cmd === 'spawn') {
    const query = arg(0);
    const id = findSpecies(query);
    if (id === null) return [line, `No species matches "${query}".`];
    const level = Math.max(1, Math.min(100, Number(arg(1)) || 6));
    const r = game.spawnRoamer(id, level);
    if (!r) return [line, 'That map could not take a roamer.'];
    game.saveGame();
    return [line, `${nameOf(id)} is on this map at ${r.x},${r.y}.`];
  }
  if (cmd === 'fill') {
    const guard = needSave();
    if (guard) return [line, guard];
    const level = Math.max(1, Math.min(100, Number(arg(0)) || 10));
    let added = 0;
    while (game.s.party.length < 6) {
      const id = SPECIES[Math.floor(Math.random() * SPECIES.length)].id;
      game.s.party.push(makeCreature(id, level));
      added++;
    }
    game.touch();
    return [line, `Added ${added} creature(s) at level ${level}. Party 6/6.`];
  }

  if (cmd === 'dex') {
    const guard = needSave();
    if (guard) return [line, guard];
    if (arg(0).toLowerCase() === 'all') {
      for (const s of SPECIES) {
        if (!game.s.seen.includes(s.id)) game.s.seen.push(s.id);
        if (!game.s.caught.includes(s.id)) game.s.caught.push(s.id);
      }
      game.touch();
      return [line, `Dex complete: ${SPECIES.length} species seen and caught.`];
    }
    const id = findSpecies(rest.join(' '));
    if (id === null) return [line, `Unknown species: ${rest.join(' ') || '(none)'}`];
    if (!game.s.seen.includes(id)) game.s.seen.push(id);
    if (!game.s.caught.includes(id)) game.s.caught.push(id);
    game.touch();
    return [line, `${nameOf(id)} is seen and caught.`];
  }

  if (cmd === 'item') {
    const guard = needSave();
    if (guard) return [line, guard];
    const count = Math.max(1, Math.min(99, Number(rest[rest.length - 1]) || 1));
    const id = findItem(rest.join(' ').replace(/\s*\d+$/, ''));
    if (!id) return [line, `Unknown item: ${rest.join(' ') || '(none)'}`];
    game.giveItem(id, count);
    const name = itemList.find((i) => i.id === id)?.name ?? id;
    return [line, `Gave ${count} x ${name}.`];
  }

  if (cmd === 'money') {
    const guard = needSave();
    if (guard) return [line, guard];
    const n = Number(arg(0));
    if (!Number.isFinite(n) || n < 0) return [line, 'Usage: money <amount>'];
    game.s.money = Math.floor(n);
    game.touch();
    return [line, `Money set to ${game.s.money}.`];
  }

  if (cmd === 'level') {
    const guard = needSave();
    if (guard) return [line, guard];
    const n = Math.max(1, Math.min(100, Number(arg(0)) || 0));
    if (!n) return [line, 'Usage: level <1-100>'];
    for (const c of game.s.party) c.level = n;
    game.healParty();
    game.touch();
    return [line, `Party set to level ${n}.`];
  }

  if (cmd === 'heal') {
    const guard = needSave();
    if (guard) return [line, guard];
    game.healParty();
    game.touch();
    return [line, 'Party healed.'];
  }

  if (cmd === 'battle') {
    const guard = needSave();
    if (guard) return [line, guard];
    const level = Math.max(1, Math.min(100, Number(rest[rest.length - 1]) || 5));
    const id = findSpecies(rest.join(' ').replace(/\s*\d+$/, ''));
    if (id === null) return [line, `Unknown species: ${rest.join(' ') || '(none)'}`];
    if (!game.s.party.length) return [line, 'You need a creature first: give <species>.'];
    const foe = makeCreature(id, level);
    // The same call the world uses when a roamer catches you, exposed for the console only.
    game.debugBattle({ kind: 'wild', foe, foeTeam: [foe] });
    return [line, `A wild ${nameOf(id)} (level ${level}) appears.`];
  }

  if (cmd === 'warp') {
    const guard = needSave();
    if (guard) return [line, guard];
    const zid = findZone(rest.join(' '));
    if (!zid) return [line, `Unknown zone: ${rest.join(' ') || '(none)'}`];
    const zone = ZONES[zid];
    const spawn = (zone as unknown as { spawn?: { x: number; y: number } }).spawn ?? { x: 4, y: 4 };
    game.doWarp(zid, spawn.x, spawn.y);
    return [line, `Warped to ${zone.name}.`];
  }

  if (cmd === 'time') {
    const guard = needSave();
    if (guard) return [line, guard];
    const t = arg(0).toLowerCase();
    if (!(t in TIME_LIFT)) return [line, 'Usage: time <dawn|day|dusk|night>'];
    game.s.flags.timeOfDay = t;
    game.touch();
    return [line, `Time of day: ${t}.`];
  }

  if (cmd === 'sigils') {
    const guard = needSave();
    if (guard) return [line, guard];
    const flags = game.s.flags;
    let n = 0;
    for (const zone of Object.values(ZONES)) {
      for (const object of zone.objects) {
        const key = (object as unknown as { flag?: string }).flag;
        if (key && key.startsWith('sigil') && !flags[key]) {
          flags[key] = true;
          n++;
        }
      }
    }
    game.touch();
    return [line, `Unlocked ${n} sigil flag(s).`];
  }

  if (cmd === 'speed') {
    const n = Number(arg(0));
    if (!Number.isFinite(n) || n <= 0) return [line, 'Usage: speed <0.5-3>'];
    const clamped = Math.max(0.5, Math.min(3, n));
    setWalkScale(clamped);
    return [line, `Walk speed x${clamped}.`];
  }

  return [line, `Unknown command: ${cmd}. Type help.`];
}

/** The lift the battle sky takes from the time of day. Read-only, and safe with no save. */
export function timeOfDayLift(): number {
  const t = (game.s?.flags?.timeOfDay as string | undefined) ?? 'day';
  return TIME_LIFT[t] ?? 0.24;
}
