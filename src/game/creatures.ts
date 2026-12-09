import type { TypeName } from './types';
import type { TypeMovePool } from './moves';
import { MOVES, MOVE_POOL } from './moves';

export type Arch = 'quad' | 'biped' | 'serpent' | 'avian' | 'blob' | 'insect';

interface LineDef {
  type: TypeName;
  /** Secondary type, applied to the final evolution only. */
  type2?: TypeName;
  names: string[];
  /** Levels at which each evolution step happens. */
  evo?: number[];
  arch: Arch;
  /**
   * The family's field note, used by every stage that has no note of its own.
   * Omitted when `stages` covers the whole line.
   */
  flavor?: string;
  /**
   * One field note per evolutionary stage, in stage order (BL-006).
   *
   * A family's note can only ever describe the family. The guide is opened one
   * creature at a time, so a two-stage line that shares a sentence is a page
   * that tells you nothing about the animal on it. When this is present the
   * stages read as a growth: the first is a young thing, the last an old one.
   */
  stages?: string[];
  base?: [number, number, number, number];
  catch?: number;
}

export interface Species {
  id: number;
  name: string;
  types: TypeName[];
  stage: number;
  line: number;
  evolvesAt?: number;
  evoInto?: number;
  base: { hp: number; atk: number; def: number; spd: number };
  total: number;
  catchRate: number;
  flavor: string;
  arch: Arch;
  learnset: { level: number; moveId: string }[];
  /** The keepers live outside the field guide's 151. */
  legendary?: boolean;
}

const LINES: LineDef[] = [
  { type: 'Verdant', type2: 'Stone', arch: 'quad', evo: [16, 32], names: ['Spriglet', 'Thistlevine', 'Briarwold'],
    stages: [
      'A knee-high seed standing on its two split root-halves, the coat split down its back with the pale inner seed showing through, two cotyledons lifting off its front shoulder and two blunt buds where antlers will be. Startles into thorns, then apologises.',
      'A small animal gone woody: chest-high, head carried low, its buds opened into a collar of hooked thorns grown through the shoulders. Harvests scratches off fence posts.',
      'A walking hedge the size of a cart, dense enough to hide a dog in, with a grey stone heart showing through one gap in the bramble. Birds nest in it, and it has decided to allow this.',
    ] },
  { type: 'Verdant', type2: 'Tide', arch: 'blob', evo: [16, 32], names: ['Mossip', 'Loamling', 'Mossheart'],
    stages: [
      'A palmful of wet moss with two pinprick eyes and no other shape it will commit to. Squeaks when picked up, and is damp in every direction at once.',
      'The size of a washbasin, its back grown into a shallow basin of soil. Rainwater collects there and it does not mind.',
      'A slow hill the height of a person with a heartbeat somewhere under the soil. Ferns root in it, and it walks the same circuit it walked as a Mossip.',
    ] },
  { type: 'Verdant', type2: 'Gale', arch: 'quad', evo: [16, 32], names: ['Fernick', 'Frondrake', 'Elderfrond'],
    stages: [
      'A fern-furred kit the size of a cat, its first frond still curled tight. Unrolls it at dawn and closes it again at noon, in case.',
      'Half again as long as its mother, with fronds down its spine that lift when it runs and fold flat when it is embarrassed.',
      'A grove on four legs, its fronds grown into a canopy that drips on whoever is standing closest.',
    ] },
  { type: 'Verdant', type2: 'Stone', arch: 'biped', evo: [16, 32], names: ['Acorny', 'Oakenby', 'Timberlord'],
    stages: [
      'A knee-high sapling on two legs with a hollow belly and a stolen acorn rattling in it. Pats the acorn through the bark when it is nervous.',
      'Taller than a person, its belly become a burrow and the acorns long gone. Carries stones instead, one for every winter it has counted.',
      'A full-grown oak walking on split roots, bark grown into something like a coat, and a woodpecker that will not leave.',
    ] },
  { type: 'Verdant', type2: 'Gloom', arch: 'serpent', evo: [18], names: ['Vinesque', 'Vinewrithe'],
    stages: [
      'A thin green rope of a thing, as long as an arm, that hangs out of the hedge and practises being a branch. It is not good at it yet.',
      'Long enough to reach across the lane, with leaves that flatten when it hunts so the whole length looks like wall.',
    ] },
  { type: 'Verdant', type2: 'Gale', arch: 'blob', evo: [18], names: ['Petalpuff', 'Petalash'],
    stages: [
      'A dandelion head the size of an apple, no stalk, no weight, a thin fringe of seed-parachute. Has a temper; rides the first warm air of the morning uphill and complains.',
      'Stiff and grey-edged all over, a crown of petals that leave in a spinning cut and grow back by evening.',
    ] },
  { type: 'Verdant', type2: 'Gloom', arch: 'biped', evo: [18], names: ['Stalklet', 'Stalkthorn'],
    stages: [
      'A seed-pod the size of a fist on two stilt roots, tall enough to see over the grass and too light to stand still in the wind.',
      'The stilts have thickened into legs, and the pod has split into a jaw of thorns it keeps shut while it watches.',
    ] },
  { type: 'Verdant', type2: 'Stone', arch: 'blob', evo: [18], names: ['Rootling', 'Rootgrave'],
    stages: [
      'A lump of root that digs with its face and leaves a tripwire behind on purpose. It waits at the far end to hear you fall.',
      'An old root mass the size of a well mouth, ringed with the boots it has collected and never learned to give back.',
    ] },
  { type: 'Verdant', arch: 'blob', names: ['Sunbloom'],
    flavor: 'Opens only at noon, and closes with a sound like a held breath.' },
  { type: 'Verdant', arch: 'blob', names: ['Creepcap'],
    flavor: 'A short stalk under a cap the width of a dinner plate, walking on two root-feet with its gills showing. A mushroom with opinions. Do not eat.' },
  { type: 'Verdant', arch: 'quad', names: ['Boughbeast'],
    flavor: 'An old orchard grown legs, still heavy with fruit.' },
  { type: 'Verdant', arch: 'biped', names: ['Thistlewick'],
    flavor: 'A waist-high bundle of grey thistle on two root-legs, every leaf ending in a spike. Rolls its thorns in the dust to keep them sharp.' },
  { type: 'Tide', type2: 'Frost', arch: 'serpent', evo: [16, 32], names: ['Finlet', 'Shoalfin', 'Tidalisk'],
    stages: [
      'A thumb-length bead of cold river water with a single pale spine-bead inside it and a thread of tail trailing off the back. Circles anything that splashes, including its own reflection.',
      'A hand and a half long, the bead pulled out into a short ribbon, four ribs showing through the skin for the first time and a fan on its shoulder that it flashes to keep the shoal in time. Alone, it still flashes.',
      'Longer than a lane and thin as a rope of ice, its whole spine countable through the pale skin, ice plates standing along its back and its tail ending in a flat blade. Herds whole shoals into the shallows out of habit, not hunger.',
    ] },
  { type: 'Tide', type2: 'Frost', arch: 'quad', evo: [16, 32], names: ['Bubblit', 'Frothfin', 'Brinemaw'],
    stages: [
      'A round pup the size of a melon, its fur wet and standing in spikes, a mouth built for rings. Blows bubbles to fence its food into a corner, then gets distracted by them.',
      'A span across, fur clumped into ice-weighted tufts. Shakes them out over the water to stun small fish.',
      'Shoulder-high and broad, its breath coming out as freezing spray. Clears a whole shallow by exhaling once, slowly.',
    ] },
  { type: 'Tide', type2: 'Stone', arch: 'insect', evo: [16, 32], names: ['Crabble', 'Shellclaw', 'Deepcarapace'],
    stages: [
      'A thumb-sized crab that glues bottle glass to its back and defends it with enormous seriousness.',
      'Its shell is a mosaic of river pebbles with every gap packed in green glass from the mill.',
      'The size of a cart wheel and armoured in half a drowned door. It has not left the deep channel in years.',
    ] },
  { type: 'Tide', type2: 'Volt', arch: 'serpent', evo: [18], names: ['Eelip', 'Slitherfin'],
    stages: [
      'A hand-long eel with more charge than it can hold. It hums against the iron pipes because the pipes hum back.',
      'Its fins have grown into plates that hold a day of current; it dumps the lot into the mill wheel and rides the jolt.',
    ] },
  { type: 'Tide', type2: 'Gloom', arch: 'blob', evo: [18], names: ['Gulpip', 'Mawtide'],
    stages: [
      'A floating mouth with a body attached as an afterthought. It swallows river water and spits out the boat it found in it.',
      'The mouth has outgrown the body and opens sideways; the channel goes quiet for a hundred paces when it breathes in.',
    ] },
  { type: 'Tide', type2: 'Gale', arch: 'avian', evo: [18], names: ['Rayfin', 'Skatide'],
    stages: [
      'A palm-sized skate that rows with two wing-fins and steers by tilting. It follows footsteps along the bank, mistaking them for current.',
      'Its wings have stiffened into sails it holds above the water while the tail trails a thin wake. It beaches itself deliberately, just to feel the wind change.',
    ] },
  { type: 'Tide', type2: 'Stone', arch: 'blob', evo: [18], names: ['Coralit', 'Coralcrest'],
    stages: [
      'A knuckle of pink coral that walks on its own smallest spurs. It grows one new branch for every tide it survives and remembers none of them.',
      'A shoulder-high thicket with a face worn into the oldest growth. Fish live in its hollows, and it wades the shallows so they keep moving.',
    ] },
  { type: 'Tide', type2: 'Verdant', arch: 'quad', evo: [18], names: ['Puddlet', 'Marshwake'],
    stages: [
      'A cup of pondwater on four nervous legs, keeping a swallowed frog company. It refills at every puddle it crosses and spills most of it.',
      'Its legs have grown into wading stilts and its back has silted into a reed bed. Herons land on it and it pretends not to notice.',
    ] },
  { type: 'Tide', arch: 'blob', names: ['Depthlamp'],
    flavor: 'Carries its own lantern, and its own small darkness.' },
  { type: 'Tide', arch: 'serpent', names: ['Krakenet'],
    flavor: 'Nine arms, and every one of them shy.' },
  { type: 'Tide', arch: 'blob', names: ['Foamwright'],
    flavor: 'Makes shapes out of sea foam and refuses to explain them.' },
  { type: 'Gale', type2: 'Frost', arch: 'avian', evo: [16, 32], names: ['Fluffin', 'Skyswoop', 'Tempestrel'],
    stages: [
      'A ball of down the size of a cabbage, wings too small to argue with, one tuft of a tail. Rides chimney thermals and screams at the postman.',
      'A span across the shoulders, its primaries hardened into blades it carries half-folded. Hunts by dropping off the mill roof.',
      'A wingspan wider than a barn door, every feather rimed white, and a cold front that travels with it. Sailors on the millrace read the sky for one and get the bird instead.',
    ] },
  { type: 'Gale', type2: 'Volt', arch: 'avian', evo: [16, 32], names: ['Chirpet', 'Warblewing', 'Songstorm'],
    stages: [
      'A stub-tailed squab no bigger than a fist, all gape and no neck. Sings at the ceiling because the ceiling cannot leave.',
      'Longer than a forearm, its flight feathers slate-blue, one wing permanently half-open and counting time. Answers any sound with a louder one.',
      'The size of a heron and built like a storm-front, the plumes along its back standing up before thunder does. The whole flock sings one note.',
    ] },
  { type: 'Gale', type2: 'Stone', arch: 'avian', evo: [16, 32], names: ['Pipwing', 'Swoopclaw', 'Galecrest'],
    stages: [
      'A downy chick that carries a pebble bigger than its head. It has not decided whether the pebble is a tool or a friend.',
      'Hooked talons, a flat grey face, and a habit of hovering with a stone in each foot. It drops one to see what runs.',
      'A cliff-shouldered hunter with a crest of upright slate. It hunts by dropping the whole weight of the moor on what it dislikes.',
    ] },
  { type: 'Gale', type2: 'Gloom', arch: 'insect', evo: [18], names: ['Mothlet', 'Veilmoth'],
    stages: [
      'A thumb-sized grub with wings folded like an unopened letter. It follows any lantern, including the ones it should not.',
      'Six feet of grey wing dust that makes no sound at all. It lands on lantern light and drinks the glare until the wick gives out.',
    ] },
  { type: 'Gale', type2: 'Tide', arch: 'blob', evo: [18], names: ['Driftling', 'Driftwing'],
    stages: [
      'A jelly bell the size of a fist that has never touched ground. It steers by sneezing.',
      'A wide pale sail with trailing tendrils that taste the weather. It sleeps in the jet stream for weeks and wakes up somewhere else.',
    ] },
  { type: 'Gale', type2: 'Ember', arch: 'avian', evo: [18], names: ['Swifttail', 'Talonstorm'],
    stages: [
      'A long-tailed chick with soot on its beak. It practices diving at leaves and misses with great confidence.',
      'Its tail streams sparks when it stoops, and the grass under its flight path curls up brown behind it.',
    ] },
  { type: 'Gale', type2: 'Frost', arch: 'quad', evo: [18], names: ['Cloudpup', 'Cloudhound'],
    stages: [
      'A puff of cold cloud shaped like a puppy, with thunder in its chest it has not learned to use. It barks indoors.',
      'Fog pours off its shoulders and its bark arrives before it does. It herds weather across the moor like sheep.',
    ] },
  { type: 'Gale', arch: 'blob', names: ['Breezlet'],
    flavor: 'Only ever seen out of the corner of your eye.' },
  { type: 'Gale', arch: 'avian', evo: [18], names: ['Kitewing', 'Stormcrow'],
    stages: [
      'A kite-shaped chick that cannot fly yet, so it leaps off the mill roof and screams until someone catches it.',
      'Its wings carry a small weather system. It arrives before rain and leaves an argument behind.',
    ] },
  { type: 'Gale', arch: 'avian', names: ['Aetherplume'],
    flavor: 'Feathers so light they fall upwards.' },
  { type: 'Ember', type2: 'Gloom', arch: 'quad', evo: [16, 32], names: ['Emberling', 'Cinderpup', 'Pyrewolf'],
    stages: [
      'A hearth-coal the size of a boot on four stub legs, split into glowing seams, with a snout of black cinder. Eats kindling with serious intent; sleeps in the ash pan, wakes at a creak.',
      'Knee-high and longer than a doorstep, its back crusted into a ridge of cinders it sheds on doorsteps, one flake at a time.',
      'Tall as a pony and warm as an oven, a furnace under a hide of cooled lava cracked open at the chest seams. Hunts in pairs and leaves ember prints that cool by dawn.',
    ] },
  { type: 'Ember', type2: 'Stone', arch: 'quad', evo: [16, 32], names: ['Coalit', 'Slagmaw', 'Magmafang'],
    stages: [
      'A hot pebble that chews slag for the taste of iron. Its droppings re-line the forge floors.',
      'Its throat has cooled into a cracked funnel. It eats rock and breathes out the smell of a foundry.',
      'Old enough that its hide is a crust over something still moving. It is never quite cool.',
    ] },
  { type: 'Ember', type2: 'Gale', arch: 'biped', evo: [16, 32], names: ['Wickling', 'Torchling', 'Pyrelord'],
    stages: [
      'A candle stub with arms, running on the wax it drips. It relights by rubbing its own wick on a stone, badly, and tries again.',
      'Its flame has split into three tongues it can aim separately. It carries a slow coal in its chest and feeds it splinters all day.',
      'Tall as a door and burning without consuming its own body. It keeps a ring of cold stones and stands inside it to remember rain.',
    ] },
  { type: 'Ember', type2: 'Gloom', arch: 'biped', evo: [18], names: ['Ashling', 'Ashwarden'],
    stages: [
      'A grey child-shaped spill of cinders that writes in soot with one finger. It asks every traveller for a name to keep.',
      'Its soot has compacted into armour, and the names are scratched across it in rows. It stands where fires were and refuses to move.',
    ] },
  { type: 'Ember', type2: 'Stone', arch: 'quad', evo: [18], names: ['Sootling', 'Sootclaw'],
    stages: [
      'A soot-furred pup with ember seams between its toes. It sneezes ash, then looks embarrassed at the grey star it has made.',
      'Its puppy coat has baked into a cracked mantle, and each paw is a banked coal. It marks doorframes with warm grey prints and waits to be let in.',
    ] },
  { type: 'Ember', type2: 'Verdant', arch: 'quad', evo: [18], names: ['Kindlet', 'Kindlemaw'],
    stages: [
      'A kindling-brown kit with a bell of green flame in its throat. It chews dry grass to warm its teeth and hiccups sparks when nervous.',
      'Its jaw has split into a furnace grin, and reeds grow between its teeth. It sets a firebreak with one sneeze, then sleeps in the black.',
    ] },
  { type: 'Ember', type2: 'Stone', arch: 'quad', evo: [18], names: ['Charco', 'Charhide'],
    stages: [
      'A charcoal cub with a belly of warm grit. It rolls in cold cinders until its coat is a grey crust, then shakes it off on the nearest boots.',
      'The crust has fused into a charred shell, split by seams that glow when it breathes. Every crack is a different year of burning.',
    ] },
  { type: 'Ember', arch: 'insect', names: ['Hearthbug'],
    flavor: 'Sleeps in ovens. Wakes for bread.' },
  { type: 'Ember', arch: 'blob', names: ['Scoria'],
    flavor: 'A cooled stone heart that still remembers burning.' },
  { type: 'Ember', arch: 'serpent', names: ['Cindertail'],
    flavor: 'Writes with sparks in the air at dusk.' },
  { type: 'Stone', type2: 'Gale', arch: 'quad', evo: [16, 32], names: ['Pebblit', 'Cragjaw', 'Titanslate'],
    stages: [
      'A single loose cobble the size of a fist on four legs too short to be useful, one flat face standing in for a brow. Headbutts boots and loses every time.',
      'The size of a hearth, its jaw fused into a wedge of layered rock. It uses it as a plough and, when needed, a door.',
      'A walking quarry face, taller than a house and twice as wide, shedding flat stones as it goes. Paths are made where it has been.',
    ] },
  { type: 'Stone', type2: 'Ember', arch: 'biped', evo: [16, 32], names: ['Gritling', 'Shalefist', 'Bedrockon'],
    stages: [
      'A knuckle-sized lump of grit with two arms and a grudge. It punches gravel until the gravel gives up.',
      'Its fists have set into flat slabs and its back is a ridge of loose shale. It boxes the air between steps.',
      'A walking outcrop with a furnace seam down its chest. It tests the ground by hitting it, and the ground usually fails.',
    ] },
  { type: 'Stone', type2: 'Gloom', arch: 'biped', evo: [18], names: ['Cobblet', 'Cobbleknight'],
    stages: [
      'A stack of river stones that has learned to walk but not to stop. It falls over often and reassembles.',
      'Stands so still that moss mistakes it for a wall \u2014 which is the point. It is waiting for you to stop looking.',
    ] },
  { type: 'Stone', type2: 'Ember', arch: 'biped', evo: [18], names: ['Flintlet', 'Flintlance'],
    stages: [
      'A chip of flint with a chipped tooth. When it is bored it strikes its own elbow and watches the spark fall.',
      'Its forearms have grown into long sparking blades. It walks with them crossed, and the air smells of a struck match.',
    ] },
  { type: 'Stone', type2: 'Tide', arch: 'insect', evo: [18], names: ['Marlbug', 'Marlcarapace'],
    stages: [
      'A soft clay grub that presses river silt into plates along its back. It panics when dry and burrows into the nearest wet bank.',
      'A walking segment of riverbank, its shell packed with reeds and old bricks. It opens one seam to breathe, then closes it for hours.',
    ] },
  { type: 'Stone', type2: 'Volt', arch: 'quad', evo: [18], names: ['Quarrycub', 'Quarryclaw'],
    stages: [
      'A stone-furred cub with shovel paws, digging a den it will abandon. It sneezes when it hits quartz and takes that personally.',
      'Its forelegs are breaker bars now, and its back carries the spoil it cannot leave behind. It digs only upward, for the noise.',
    ] },
  { type: 'Stone', arch: 'serpent', evo: [18], names: ['Gneissel', 'Sandwrithe'],
    stages: [
      'A short stone snake with rope-thick bands and a blunt, chipped snout. It basks on warm flagstones and refuses to move for anyone\'s shadow.',
      'Its bands have stretched into a long braid of sandstone and slate. It pours itself through cracks too narrow to see, leaving a rope of warm dust behind.',
    ] },
  { type: 'Stone', arch: 'blob', names: ['Basaltine'],
    flavor: 'Warms itself in the sun and refuses to move afterwards.' },
  { type: 'Stone', arch: 'quad', names: ['Obsidrake'],
    flavor: 'Its scales cut glass. Its temper cuts faster.' },
  { type: 'Volt', type2: 'Ember', arch: 'quad', evo: [18], names: ['Zaplet', 'Sparkspur'],
    stages: [
      'A static puff the size of a fist, its fur standing in spikes and a plain tin ring where a collar should be. Shocks on contact and sulks when you stop petting it.',
      'A span long, its ruff set into copper-hard points that carry a charge. Courts by throwing sparks at a wall and seeing who flinches.',
    ] },
  { type: 'Volt', type2: 'Gale', arch: 'serpent', evo: [18], names: ['Coilit', 'Coilfang'],
    stages: [
      'A copper-green cable of a snake, thin as a live wire. It coils around warm pipes and hums a note that makes the lamps flicker.',
      'Its coil has widened into a spring of braided copper and storm-glass. It hangs from relay towers with its jaw unhinged, drinking the hum before it strikes.',
    ] },
  { type: 'Volt', type2: 'Stone', arch: 'quad', evo: [18], names: ['Staticub', 'Staticlaw'],
    stages: [
      'A puff of fur and needles that sparks when petted. It rubs against rocks to charge and yelps at the result.',
      'Its coat has fused into a copper-wire mane that hums in dry air. It walks the ridge before storms and comes back smelling of ozone.',
    ] },
  { type: 'Volt', type2: 'Gloom', arch: 'avian', evo: [18], names: ['Battic', 'Batticlaw'],
    stages: [
      'A bat-winged chick the size of a fist, with copper fangs too big for its face. It hangs upside down in relay towers and clicks at the dark until something clicks back.',
      'Its wings have stretched into a ragged black sail, and its jaw clicks out a code only pylons answer. It drops from the tower with both fangs first and the lights stutter.',
    ] },
  { type: 'Volt', type2: 'Stone', arch: 'biped', evo: [18], names: ['Pylonlet', 'Pyloncrest'],
    stages: [
      'A knee-high post of stacked slate with a live wire for a spine. It plants its feet in struck fields and waits for the sky to notice it.',
      'A walking pylon with a crown of forked iron and a chest full of trapped thunder. It has grown taller than the fences and hums before a storm.',
    ] },
  { type: 'Volt', type2: 'Ember', arch: 'quad', evo: [18], names: ['Joulet', 'Joulefang'],
    stages: [
      'A squirrel-sized spark with a copper tooth and a guilty face. It nips a finger, panics, and discharges an apology into the nearest puddle.',
      'Its copper tooth has grown into a split fang that arcs between the tips. It bites once, then leaves a trail of small fires shaped like sorry.',
    ] },
  { type: 'Volt', arch: 'quad', names: ['Capacitoad'],
    flavor: 'Stores a whole summer storm in its cheeks.' },
  { type: 'Volt', arch: 'blob', names: ['Dynamo'],
    flavor: 'Spins for no reason and lights the entire street.' },
  { type: 'Volt', arch: 'avian', names: ['Thundershrike'],
    flavor: 'Screams downward at the sea, and the sea answers.' },
  { type: 'Frost', type2: 'Gale', arch: 'quad', evo: [18], names: ['Snowlet', 'Frostail'],
    stages: [
      'A snow-fox kit with a tail too big for its body and a crust of ice along its spine. It sleeps in a tight circle, then wakes and shakes a sheet of frost off its coat. The ice beneath it is always a perfect print of its ribs.',
      'A long snow-fox with a broom of a tail and icicles braided into its ruff. It runs the ridge at dusk, sweeping frost across its own tracks. The sheet it leaves is smooth on one side and scratched on the other, as if it turned over in its sleep.',
    ] },
  { type: 'Frost', type2: 'Stone', arch: 'biped', evo: [18], names: ['Icikle', 'Iciknight'],
    stages: [
      'A knee-high icicle with stubby legs and a chipped face. It stands in doorways and drips on purpose until someone looks up. The puddle under it is always shaped like a boot.',
      'A tall knight of blue ice with a meltwater sword and a helm that never quite fits. It salutes fences, gateposts and anything else that holds a line. Frost cracks off its joints in little white flakes whenever it turns.',
    ] },
  { type: 'Frost', type2: 'Gale', arch: 'blob', evo: [18], names: ['Flurrit', 'Flurrend'],
    stages: [
      'A fistful of snow with a face and no arms. It packs itself into shapes - a cup, a bird, a hand - and sits beside them until they melt. It always makes the shape slightly too small.',
      'A walking drift with a hollow chest and a scarf of loose snow. It builds a whole front room out of snow - chair, table, a second cup - and waits in the doorway. The room has no roof, but it keeps rebuilding it.',
    ] },
  { type: 'Frost', type2: 'Stone', arch: 'insect', evo: [18], names: ['Chillbug', 'Chillcarapace'],
    stages: [
      'A flat ice beetle with a shell like a frozen puddle. It taps the air with its mandibles and listens for the crack to come back. It answers its own echo, always a half-beat late.',
      'A long ice beetle with a shell split into plates and a ridge of frost down its back. It walks the cold seams of the quarry and clicks at anything that rings. The crack it leaves behind is a clean line, like a window deciding to open.',
    ] },
  { type: 'Frost', type2: 'Tide', arch: 'quad', evo: [18], names: ['Frostcub', 'Frostjaw'],
    stages: [
      'A round white cub with a fishing-hook claw and breath that fogs. It freezes a hole in the shallows, sits, and waits for the water to give up. Its tail thumps once whenever the line moves.',
      'A heavy white bear with a jaw of clear ice and a scarred fishing paw. It breaks the ice with its face, then sits back and waits for the lake to apologise. The hole it leaves is always wider at the bottom.',
    ] },
  { type: 'Frost', arch: 'blob', names: ['Rimecliff'],
    flavor: 'Older than the valley it sits in.' },
  { type: 'Frost', arch: 'blob', names: ['Snowveil'],
    flavor: 'Falls apart when looked at directly.' },
  { type: 'Frost', arch: 'quad', names: ['Permafrost'],
    flavor: 'Has not been warm since the world was young.' },
  { type: 'Gloom', type2: 'Frost', arch: 'blob', evo: [18], names: ['Shadeling', 'Duskwisp'],
    stages: [
      'A shadow that stayed behind after its owner left. It follows the warmest thing in the room.',
      'Thick enough to hold a shape: a hood, a hand, a door that is not there. It practises being people.',
    ] },
  { type: 'Gloom', type2: 'Gale', arch: 'biped', evo: [18], names: ['Hollowling', 'Hollowmaw'],
    stages: [
      'A small hollow-faced thing with a coat of borrowed shadow and a mouth like a keyhole. It practices your name in a voice that is almost right. When you look directly at it, the mouth closes.',
      'A tall empty coat with a split black maw and sleeves that end in fingers. It speaks in a chorus of people who are not there, then waits for you to answer one. The air around it smells of a room you have not entered in years.',
    ] },
  { type: 'Gloom', type2: 'Frost', arch: 'quad', evo: [18], names: ['Veilpup', 'Veilhound'],
    stages: [
      'A grey pup with fog caught in its fur and eyes like two wet stones. It barks once, then looks embarrassed when the fog thins. Its pawprints fill with mist and vanish behind it.',
      'A long grey hound with a mane of fog and a bark that comes from three directions. It walks the edge of the mist and will not cross into clear air. When it stops, the fog stops with it.',
    ] },
  { type: 'Gloom', type2: 'Gale', arch: 'insect', evo: [18], names: ['Dimmoth', 'Gloomwing'],
    stages: [
      'A moth the size of a hand with wings like soot and a body of soft dark. It drinks the light from a wick and leaves the room one shade dimmer. Its wings keep the shape of the flame it last ate.',
      'A wide black moth with wing patterns like a shuttered window and a fur collar of stolen dusk. It empties a lamp in three beats and then sits in the dark, glowing faintly at the edges. The pattern on its wings is always the room it was born in.',
    ] },
  { type: 'Gloom', arch: 'quad', names: ['Sablet'],
    flavor: 'Wears the dark like a coat two sizes too big.' },
  { type: 'Gloom', arch: 'biped', names: ['Grimlet'],
    flavor: 'Reads the last page of every book first.' },
  { type: 'Gloom', arch: 'serpent', names: ['Nocturne'],
    flavor: 'Hums a note that makes whole rooms yawn.' },
  { type: 'Stone', arch: 'biped', names: ['Monolith'],
    stages: [
      'A knee-high stone that grew up. It counts the years in the rings the quarry left across its back.',
    ] },
  { type: 'Volt', arch: 'quad', names: ['Voltmane'],
    flavor: 'Its mane holds a charge for three days after a storm and refuses to be brushed.' },
  { type: 'Volt', arch: 'serpent', names: ['Arcwyrm'],
    flavor: 'Its scales have fused into ceramic rings that hum in a storm. Old pylons grow warm where it sleeps.' },
  { type: 'Frost', arch: 'quad', names: ['Glacierine'],
    flavor: 'A glacier that learned to walk slowly enough to keep its shape. It is older than the road it blocks.' },
  { type: 'Frost', arch: 'biped', names: ['Rimecolossus'],
    flavor: 'A wall of blue ice with arms. It builds cairns and then stands in them for a season.' },
  { type: 'Gloom', arch: 'blob', names: ['Umbrawraith'],
    flavor: 'It pools in the low corner of a room and waits to be mistaken for a coat.' },
  { type: 'Gloom', arch: 'biped', names: ['Nightwarden'],
    flavor: 'A tall shape in a long coat that waits at the edge of lamplight and never comes closer.' },
];

const TYPE_BASE: Record<TypeName, [number, number, number, number]> = {
  Verdant: [58, 52, 60, 42],
  Ember: [50, 62, 46, 60],
  Tide: [56, 52, 58, 50],
  Volt: [48, 58, 46, 66],
  Stone: [62, 60, 70, 32],
  Gale: [50, 58, 46, 64],
  Frost: [56, 56, 58, 46],
  Gloom: [52, 60, 50, 58],
};

const ARCH_TWEAK: Record<Arch, [number, number, number, number]> = {
  quad: [4, 4, 2, 0],
  biped: [0, 6, 0, 2],
  serpent: [-2, 4, -2, 6],
  avian: [-4, 2, -6, 10],
  blob: [10, -4, 4, -6],
  insect: [-6, 2, 6, 4],
};

const STAGE_MULT = [1, 1.3, 1.62];

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function jitter(name: string): [number, number, number, number] {
  let h = hash(name);
  const next = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return (h / 0xffffffff) * 10 - 5;
  };
  return [Math.round(next()), Math.round(next()), Math.round(next()), Math.round(next())];
}

type MoveRole = keyof TypeMovePool;

/**
 * Body plans learn the same type kit in different orders. A quadruped commits
 * to a heavy hit early, a serpent drinks health before it grows a finisher, an
 * avian opens with speed and coverage, and a blob sits in its healing stance
 * while the rest of the line is still learning to bite. The late levels are
 * deliberately spread to 100 so every species has something to learn after
 * the old level-32 evolution ceiling.
 */
const ARCH_PLANS: Record<Arch, { level: number; role: MoveRole }[]> = {
  quad: [
    { level: 1, role: 't1' },
    { level: 4, role: 't1b' },
    { level: 7, role: 'status' },
    { level: 12, role: 't2' },
    { level: 18, role: 'buff' },
    { level: 26, role: 't4' },
    { level: 38, role: 'drain' },
    { level: 46, role: 't3' },
    { level: 62, role: 't5' },
    { level: 86, role: 't6' },
  ],
  biped: [
    { level: 1, role: 't1' },
    { level: 4, role: 't1b' },
    { level: 7, role: 'status' },
    { level: 12, role: 't2' },
    { level: 18, role: 'buff' },
    { level: 30, role: 't3' },
    { level: 42, role: 't4' },
    { level: 50, role: 'drain' },
    { level: 64, role: 't5' },
    { level: 88, role: 't6' },
  ],
  serpent: [
    { level: 1, role: 't1' },
    { level: 4, role: 't1b' },
    { level: 7, role: 'status' },
    { level: 14, role: 'drain' },
    { level: 20, role: 't2' },
    { level: 28, role: 'buff' },
    { level: 38, role: 't3' },
    { level: 50, role: 't4' },
    { level: 66, role: 't5' },
    { level: 90, role: 't6' },
  ],
  avian: [
    { level: 1, role: 't1' },
    { level: 4, role: 't1b' },
    { level: 10, role: 't2' },
    { level: 16, role: 'status' },
    { level: 22, role: 'buff' },
    { level: 32, role: 't3' },
    { level: 44, role: 't4' },
    { level: 52, role: 'drain' },
    { level: 64, role: 't5' },
    { level: 88, role: 't6' },
  ],
  blob: [
    { level: 1, role: 't1' },
    { level: 4, role: 't1b' },
    { level: 7, role: 'status' },
    { level: 14, role: 'buff' },
    { level: 20, role: 't2' },
    { level: 36, role: 't3' },
    { level: 48, role: 'drain' },
    { level: 54, role: 't4' },
    { level: 68, role: 't5' },
    { level: 92, role: 't6' },
  ],
  insect: [
    { level: 1, role: 't1' },
    { level: 4, role: 't1b' },
    { level: 7, role: 'status' },
    { level: 12, role: 'buff' },
    { level: 18, role: 't2' },
    { level: 26, role: 't4' },
    { level: 40, role: 't3' },
    { level: 52, role: 'drain' },
    { level: 62, role: 't5' },
    { level: 86, role: 't6' },
  ],
};

const SIGNATURE_VERB: Record<Arch, string> = {
  quad: 'Charge',
  biped: 'Hammer',
  serpent: 'Coil',
  avian: 'Dive',
  blob: 'Burst',
  insect: 'Sting',
};

/**
 * One handmade-feeling finisher per evolution family. It is built from the
 * family's first name and body plan, typed to its primary element, and learned
 * at 72: late enough to be a reward, early enough to use before the level cap.
 */
const SIGNATURE_MOVES = new Map<number, string>();
LINES.forEach((line, lineIndex) => {
  const id = `sig_${lineIndex}`;
  const baseName = line.names[0];
  const moveName = `${baseName} ${SIGNATURE_VERB[line.arch]}`;
  MOVES[id] = {
    id,
    name: moveName,
    type: line.type,
    power: 120,
    acc: 80,
    pp: 6,
    kind: 'damage',
    desc: `${baseName}'s own ${line.type} technique, shaped by its body.`,
  };
  SIGNATURE_MOVES.set(lineIndex, id);
});

function buildLearnset(
  type: TypeName,
  type2: TypeName | undefined,
  isFinal: boolean,
  arch: Arch,
  signature: string,
  stageIndex: number,
  stageCount: number,
) {
  const p = MOVE_POOL[type];
  const set = ARCH_PLANS[arch].map((entry) => ({ level: entry.level, moveId: p[entry.role] }));

  // Each evolutionary stage needs its own fourth late move. The signature,
  // late utility and t6 finisher stay shared by the family; only the capstone
  // changes. Moving the existing entry (rather than adding a duplicate move)
  // keeps the learn order clean and leaves the other family stages intact.
  if (stageCount > 1) {
    const capstoneRole: MoveRole | undefined =
      stageIndex === 0 ? 't3' : stageIndex === 1 && stageCount > 2 ? 't4' : undefined;
    if (capstoneRole) {
      const capstone = set.find((entry) => entry.moveId === p[capstoneRole]);
      if (capstone) capstone.level = 76;
    }
  }

  set.push({ level: 72, moveId: signature });
  set.push({ level: 74, moveId: p.late });
  if (type2 && isFinal) {
    const q = MOVE_POOL[type2];
    set.push(
      { level: 24, moveId: q.t1 },
      { level: 50, moveId: q.t2 },
      { level: 78, moveId: q.t3 },
    );
  }
  return set.sort((a, b) => a.level - b.level);
}

export const SPECIES: Species[] = [];
export const SPECIES_BY_NAME: Record<string, Species> = {};

LINES.forEach((line, lineIndex) => {
  const last = line.names.length - 1;
  line.names.forEach((name, stageIdx) => {
    const isFinal = stageIdx === last && line.names.length > 1;
    const types: TypeName[] = isFinal && line.type2 ? [line.type, line.type2] : [line.type];
    const stage = stageIdx + 1;
    const [b0, b1, b2, b3] = line.base ?? TYPE_BASE[line.type];
    const [t0, t1, t2, t3] = ARCH_TWEAK[line.arch];
    const [j0, j1, j2, j3] = jitter(name);
    const mult = STAGE_MULT[stageIdx] ?? 1;
    const baseStats = {
      hp: Math.round((b0 + t0 + j0) * mult),
      atk: Math.round((b1 + t1 + j1) * mult),
      def: Math.round((b2 + t2 + j2) * mult),
      spd: Math.round((b3 + t3 + j3) * mult),
    };
    const catchRate = line.catch ?? (line.names.length === 1 ? 130 : stage === 1 ? 180 : stage === 2 ? 90 : 45);
    const species: Species = {
      id: SPECIES.length + 1,
      name,
      types,
      stage,
      line: lineIndex,
      base: baseStats,
      total: baseStats.hp + baseStats.atk + baseStats.def + baseStats.spd,
      catchRate,
      flavor: line.stages?.[stageIdx] ?? line.flavor ?? '',
      arch: line.arch,
      learnset: buildLearnset(
        line.type,
        line.type2,
        isFinal,
        line.arch,
        SIGNATURE_MOVES.get(lineIndex)!,
        stageIdx,
        line.names.length,
      ),
    };
    SPECIES.push(species);
    SPECIES_BY_NAME[name] = species;
  });
});

// Wire up evolution targets now that every id exists.
LINES.forEach((line, lineIndex) => {
  const members = SPECIES.filter((s) => s.line === lineIndex);
  members.forEach((sp, i) => {
    if (i < members.length - 1) {
      sp.evolvesAt = line.evo?.[i] ?? 20;
      sp.evoInto = members[i + 1].id;
    }
  });
});

export function getSpecies(id: number): Species {
  return SPECIES[id - 1];
}

export function speciesByName(name: string): Species {
  const s = SPECIES_BY_NAME[name];
  if (!s) throw new Error(`Unknown species: ${name}`);
  return s;
}

export function movesFor(species: Species, level: number): { level: number; moveId: string }[] {
  const learned = species.learnset
    .filter((m) => m.level <= level)
    .sort((a, b) => a.level - b.level);
  return learned.slice(-4);
}

export interface StarterOption {
  species: string;
  label: string;
  blurb: string;
  blurb2: string;
}

export const STARTERS: StarterOption[] = [
  {
    species: 'Spriglet',
    label: 'Spriglet',
    blurb: 'Verdant \u2014 a stubborn sprout that grows thorns when startled.',
    blurb2: 'Steady and tough. Strong against Tide and Gloom.',
  },
  {
    species: 'Emberling',
    label: 'Emberling',
    blurb: 'Ember \u2014 a hearth-coal with legs and a taste for kindling.',
    blurb2: 'Fast and fierce. Strong against Verdant and Gale.',
  },
  {
    species: 'Finlet',
    label: 'Finlet',
    blurb: 'Tide \u2014 a river-runner that circles anything that splashes.',
    blurb2: 'Balanced and quick. Strong against Ember and Stone.',
  },
];

/** The one you have to find rather than be offered. */
export const SECRET_STARTER = 'Coilit';

// ------------------------------------------------------------- the keepers
// Outside the 151. These are the three pieces the first Seal was cut from,
// plus what they become when they are put back together.
interface LegendaryDef {
  name: string;
  types: TypeName[];
  base: [number, number, number, number];
  catchRate: number;
  arch: Arch;
  flavor: string;
  moves: string[];
  /** Keepers keep learning after the story, up to the level cap. */
  late?: { level: number; moveId: string }[];
}

const LEGENDARY_DEFS: LegendaryDef[] = [
  {
    name: 'Sunder',
    types: ['Stone'],
    base: [130, 120, 145, 70],
    // Story creatures, not slot machines: at 3/255 the fusion was a 2% dice
    // roll at one HP, which put the whole ending behind ~35 orbs.
    catchRate: 60,
    arch: 'quad',
    flavor:
      'The anchor of the first Seal. It has been holding still for twenty years and would like to stop.',
    moves: ['fault_line', 'bedrock', 'tremor_grip', 'quarry_crush'],
    late: [
      { level: 60, moveId: 'mountain_drop' },
      { level: 66, moveId: 'ore_siphon' },
      { level: 74, moveId: 'stone_stand' },
      { level: 86, moveId: 'continental_shift' },
    ],
  },
  {
    name: 'Hush',
    types: ['Gloom'],
    base: [120, 125, 105, 120],
    catchRate: 60,
    arch: 'blob',
    flavor:
      'The sound the valley did not make. It speaks only in the voices of people who are gone.',
    moves: ['hollow_requiem', 'umbral_claw', 'wither', 'umbral_ichor'],
    late: [
      { level: 60, moveId: 'nightfall' },
      { level: 66, moveId: 'soul_sip' },
      { level: 74, moveId: 'dread' },
      { level: 86, moveId: 'empty_throne' },
    ],
  },
  {
    name: 'Wander',
    types: ['Gale'],
    base: [115, 120, 95, 145],
    catchRate: 60,
    arch: 'avian',
    flavor:
      'The wind that refused to be shut in. It has been circling the same hill for two decades.',
    moves: ['skyfall', 'cyclone_cut', 'updraft', 'lulling_gale'],
    late: [
      { level: 60, moveId: 'tempest_crown' },
      { level: 66, moveId: 'breath_steal' },
      { level: 74, moveId: 'clear_air' },
      { level: 86, moveId: 'eye_of_storm' },
    ],
  },
  {
    name: 'Wildsign',
    types: ['Stone', 'Gloom', 'Gale'],
    base: [150, 145, 140, 135],
    catchRate: 25,
    arch: 'biped',
    flavor:
      'Sunder, Hush and Wander, put back together. The thing the eight sigils were cut from.',
    moves: ['unsealing', 'fault_line', 'hollow_requiem', 'skyfall'],
    late: [
      { level: 60, moveId: 'soul_sip' },
      { level: 68, moveId: 'storm_engine' },
      { level: 76, moveId: 'dread' },
      { level: 88, moveId: 'continental_shift' },
      { level: 96, moveId: 'empty_throne' },
    ],
  },
];

for (const def of LEGENDARY_DEFS) {
  const species: Species = {
    id: SPECIES.length + 1,
    name: def.name,
    types: def.types,
    stage: 3,
    line: -1,
    base: { hp: def.base[0], atk: def.base[1], def: def.base[2], spd: def.base[3] },
    total: def.base.reduce((sum, n) => sum + n, 0),
    catchRate: def.catchRate,
    flavor: def.flavor,
    arch: def.arch,
    learnset: [
      ...def.moves.map((moveId, i) => ({ level: i + 1, moveId })),
      ...(def.late ?? []),
    ].sort((a, b) => a.level - b.level),
    legendary: true,
  };
  SPECIES.push(species);
  SPECIES_BY_NAME[species.name] = species;
}

export const DEX_COUNT = SPECIES.length - LEGENDARY_DEFS.length;
export const KEEPER_NAMES = ['Sunder', 'Hush', 'Wander'];
export const WILDSIGN_NAME = 'Wildsign';
export const KEEPERS: Species[] = KEEPER_NAMES.map((n) => SPECIES_BY_NAME[n]);
export const WILDSIGN: Species = SPECIES_BY_NAME[WILDSIGN_NAME];
