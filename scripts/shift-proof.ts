/**
 * One-shot evidence printer for the Drowned Shift (BL-020/BL-023).
 *
 * It drives the real store, not a copy of the puzzle logic: three sluice
 * wheels, then the sump. It prints the exact lines the player sees and the
 * flags/item the interaction leaves behind.
 */
import { game } from '../src/game/store';
import { ZONES } from '../src/game/zones';

const shift = ZONES.drowned_shift;
const object = (id: string) => shift.objects.find((o) => o.id === id)!;

function interact(id: string): void {
  const obj = object(id);
  game.talkTo(obj);
  console.log(`\n> ${obj.name ?? obj.id}`);
  console.log((game.dialog?.lines ?? []).join('\n'));
}

game.newGame({ name: 'Shift Proof' });
game.doWarp('drowned_shift', 7, 8);
console.log('zone:', game.s.zone, `(${game.s.x},${game.s.y})`);

interact('shift_nell');
interact('shift_valve_a');
interact('shift_valve_b');
interact('shift_valve_c');
interact('shift_sump');

console.log('\nflags:', {
  shiftValveA: game.s.flags.shiftValveA === true,
  shiftValveB: game.s.flags.shiftValveB === true,
  shiftValveC: game.s.flags.shiftValveC === true,
  shiftDrained: game.s.flags.shiftDrained === true,
  shiftReward: game.s.flags.shiftReward === true,
});
console.log('grand elixir:', game.countOf('grand_elixir'));
