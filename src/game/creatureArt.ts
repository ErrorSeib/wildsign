import { SPECIES, type Arch, type Species } from './creatures';
import { SKIN_TONES, type Look } from './looks';
import {
  ellipse as ellipsePx,
  grid,
  poly as polyPx,
  put as putPx,
  rect as rectPx,
  thickLine as thickLinePx,
  type Grid,
} from './pixel';
import { activeMode, blend, lift, luminance, paletteModeFor, rampOf, richBaseFor, secondHues, setActiveMode, sink, snap } from './palette';
import { generatedGrid } from './generatedArt';
import { FORM, FORM_TUNE, GENTLE, LIGHT_PASS, NEUTRAL, lightPass } from './creatureLight';

/*
 * Shading goes through the shared palette (see `palette.ts`).
 *
 * `lighten`/`darken` are kept as names because 237 call sites use them, but they
 * now move along a hue-shifted ramp and snap to the shared palette instead of
 * scaling RGB in place; `mix` snaps its blend for the same reason. One module,
 * every sprite, no call site touched.
 */
const lighten = lift;
const darken = sink;
const mix = (a: string, b: string, t: number): string => blend(a, b, t);
import type { TypeName } from './types';
import { TYPE_STYLE } from './types';

const INK = '#0a0c11';
const EYE_W = '#f7f6f0';

/**
 * Creature art is authored on a 64-unit grid and rendered at 96x96. Scaling the
 * drawing primitives rather than the finished bitmap gives curves and contours
 * real extra pixels instead of a chunky nearest-neighbour resize. People art
 * opts out by setting the scale back to 1.
 */
export const CREATURE_W = 96;
export const CREATURE_H = 96;
export const CREATURE_FRAMES = 8;
const CREATURE_SCALE = 1.5;
let drawScale = 1;
let blinking = false;
/** 1 for the species in `LOW_CONTRAST`: heavier cel band, wider pupil, shifted body. */
let contrastBoost = 0;

function s(n: number): number {
  return Math.round(n * drawScale);
}

function put(g: Grid, x: number, y: number, c: string | null): void {
  putPx(g, s(x), s(y), c);
}

function rect(g: Grid, x: number, y: number, w: number, h: number, c: string | null): void {
  rectPx(g, s(x), s(y), Math.max(1, s(w)), Math.max(1, s(h)), c);
}

function ellipse(g: Grid, cx: number, cy: number, rx: number, ry: number, c: string | null): void {
  ellipsePx(g, s(cx), s(cy), Math.max(1, s(rx)), Math.max(1, s(ry)), c);
}

function poly(g: Grid, pts: [number, number][], c: string | null): void {
  polyPx(g, pts.map(([x, y]) => [s(x), s(y)] as [number, number]), c);
}

function thickLine(
  g: Grid,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  c: string | null,
): void {
  thickLinePx(g, s(x0), s(y0), s(x1), s(y1), Math.max(1, s(thickness)), c);
}

interface Pal {
  body: string;
  light: string;
  dark: string;
  belly: string;
  accent: string;
  accent2: string;
}

/** How many distinct silhouettes each body plan has. */
const FORM_COUNT: Record<Arch, number> = {
  quad: 6,
  biped: 6,
  serpent: 6,
  avian: 6,
  blob: 9,
  insect: 6,
};

/**
 * Species whose flavour is inseparable from their shape. Everything else
 * gets a stable form from its line and id, so an evolution keeps its family
 * silhouette while neighbouring lines do not become palette swaps.
 */
const FORM_BY_NAME: Record<string, number> = {
  // Blobs: slime, mushroom, flower, jelly, crystal, wisp, lantern, root, wraith.
  Mossip: 0,
  Gulpip: 0,
  Creepcap: 1,
  Sunbloom: 2,
  Petalpuff: 2,
  Foamwright: 3,
  Coralit: 4,
  Scoria: 4,
  Basaltine: 4,
  // Slagmoor's four landmarks: their plans are bespoke, the form knob is unchanged.
  Obsidrake: 3,
  Monolith: 1,
  Rimecliff: 4,
  Driftling: 5,
  Breezlet: 5,
  Flurrit: 5,
  Snowveil: 5,
  Depthlamp: 6,
  Dynamo: 6,
  Rootling: 7,
  Shadeling: 8,
  Umbrawraith: 8,
  Hush: 8,
  // Quadrupeds: wolf, stag, boar, drake, armoured, floof.
  // Kindlet / Kindlemaw: a low hearth-fox under a leaf frill, its own skeleton.
  Kindlet: 6,
  Fernick: 3,
  Boughbeast: 2,
  Coalit: 4,
  Sootling: 2,
  Charco: 4,
  Pebblit: 4,
  Quarrycub: 2,
  Snowlet: 5,
  Glacierine: 1,
  // Permafrost drew the same stag body as Glacierine with a colder palette. It is now a
  // shaggy ice bear: floof form, short-and-tall build, opposite the stag's tall neck.
  Permafrost: 5,
  // Bipeds: imp, golem, knight, scarecrow, brute, hooded.
  Acorny: 3,
  Stalklet: 3,
  Thistlewick: 4,
  Gritling: 1,
  Cobblet: 2,
  Flintlet: 2,
  Pylonlet: 1,
  Icikle: 2,
  Rimecolossus: 1,
  Hollowling: 5,
  Grimlet: 5,
  Nightwarden: 5,
  // Avians: songbird, owl, crow, bat, kite, phoenix.
  // Tempestrel, Songstorm and Wander all drew the phoenix display body at stage three,
  // so three different lines ended in the same bird with three palettes.
  // A sleek storm crow: it was the same fan as the wanderer's phoenix display.
  Tempestrel: 2,
  // A storm bird with membrane wings, not a second phoenix display.
  Songstorm: 3,
  Fluffin: 0,
  Chirpet: 0,
  Pipwing: 1,
  Swifttail: 2,
  Kitewing: 4,
  Stormcrow: 2,
  Aetherplume: 5,
  // A ray is a flat glider, and it was drawing the same small kite as Kitewing.
  Rayfin: 3,
  Battic: 3,
  // The storm herald flies like a kite; it was the same crow as Stormcrow.
  Thundershrike: 4,
  // The wanderer keeps the phoenix display, which is what makes it the road's bird.
  Wander: 5,
  // Serpents: cobra, eel, wyrm, vine, kraken.
  Eelip: 1,
  Vinesque: 3,
  Cindertail: 2,
  Krakenet: 4,
  Gneissel: 0,
  Coilit: 0,
  Sandwrithe: 5,
  Arcwyrm: 2,
  Nocturne: 2,
  // Insects: beetle, moth, spider, mantis, bee, crab.
  Crabble: 5,
  Mothlet: 1,
  Hearthbug: 4,
  Chillbug: 2,
  Dimmoth: 1,
  Marlbug: 3,
};

/** A few lines need their secondary trait pinned rather than hashed. */
const SIGNATURE_BY_NAME: Record<string, number> = {
  Rayfin: 0,
  Kitewing: 1,
  Wander: 2,
  // Snowveil and Flurrit were the same wisp with a different palette; the halo
  // reads at battle size and costs nothing.
  Snowveil: 0,
};

const LINE_FIRST = new Map<number, string>();
const LINE_FIRST_ID = new Map<number, number>();
for (const sp of SPECIES) {
  if (sp.line >= 0 && !LINE_FIRST.has(sp.line)) {
    LINE_FIRST.set(sp.line, sp.name);
    LINE_FIRST_ID.set(sp.line, sp.id);
  }
}

export function formFor(sp: Species): number {
  const lineName = sp.line >= 0 ? LINE_FIRST.get(sp.line) : undefined;
  const chosen = FORM_BY_NAME[sp.name] ?? (lineName ? FORM_BY_NAME[lineName] : undefined);
  const count = FORM_COUNT[sp.arch];
  // An authored form is returned as written, not wrapped into the hash range: the
  // quadruped frill is form 6 of six hashed forms, and wrapping it turned Kindlet back
  // into the base animal. Bumping the count instead would have reshuffled the hashed
  // fallback for forty other species.
  if (chosen !== undefined) return chosen;
  return Math.abs(sp.id * 13 + (sp.line + 1) * 7) % count;
}

function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Species whose sprite measured below the roster's median value separation from
 * the ground (median 50 of 255; these five sat at 33–38). They are pushed one
 * ramp step away from the mid-tone ground and get a heavier cel band and a wider
 * pupil — all inside the locked palette, no new colours.
 *
 * Petalash, Batticlaw and Gloomwing were on the same list in the audit but measure
 * 55, 65 and 64, above the median; they are left alone rather than darkened for no
 * measured reason.
 */
const LOW_CONTRAST = new Set(['Deepcarapace', 'Mawtide', 'Coralcrest', 'Shadeling', 'Duskwisp']);
const GROUND_LUM = 96;

function palette(
  type: TypeName,
  alt: TypeName | undefined,
  rnd: () => number,
  form: number,
  signature: number,
  boost = 0,
): Pal {
  const main = TYPE_STYLE[type].main;
  const base = mix(main, '#1a1d24', 0.1);
  const tint =
    ([0, 0.06, -0.05, 0.1, -0.08, 0.04, 0.09, -0.03, 0.07][form] ?? 0) +
    ([0, 0.025, -0.018][signature] ?? 0);
  let body = tint > 0 ? lighten(base, tint) : darken(base, -tint);
  // Separation from the ground: a creature that sits at the ground's own value
  // disappears into it at 1x, so move it one step away and keep the rest of the
  // ramp derived from the moved body.
  if (boost) body = luminance(body) < GROUND_LUM ? darken(body, 0.22) : lighten(body, 0.25);
  const second = alt ? TYPE_STYLE[alt].main : main;
  // 0.76.57: on the rich palette every creature gets a second material colour - a belly from the
  // anchor opposite its body hue and an accent from the anchor beside it. The old palette keeps the
  // pale-body belly and the same-family accent.
  const rich = activeMode() !== 'old';
  const two = rich ? secondHues(body) : null;
  return {
    body,
    light: lighten(body, 0.3 + rnd() * 0.05),
    dark: darken(body, 0.3),
    belly: two ? two.belly : lighten(mix(body, second, 0.2), 0.62),
    accent: two ? two.accent : alt ? lighten(second, 0.1) : lighten(body, 0.45),
    accent2: two ? darken(two.accent, 0.2) : darken(second, 0.12),
  };
}

/**
 * The drawn rim light, for species that ask for it.
 *
 * `finish()` lights every top edge the same way, which is a flat band and not a rim: it follows
 * every bump on the silhouette. This pass puts a single one-pixel line one step lighter than the
 * body on the top-left edge only, and it stops where a limb covers the body, because that pixel has
 * its own top edge. It is off for every species not in the set, so no old sprite changes.
 */
/**
 * The tones a study creature draws with.
 *
 * `old` is the flat table the rest of the dex still uses: three tones, all the same hue, the fourth a
 * near-black ink. `rich3` is the new table with that same three-tone rule, so the two changes can be
 * judged apart. `rich4` is the new rule: four tones from the hue-shifted ramp, shadow toward purple,
 * highlight toward yellow.
 */
function heroTones(p: Pal, key: string): { base: string; dark: string; deep: string; light: string; hi: string } {
  const m = paletteModeFor(key);
  if (m === 'old') {
    return {
      base: p.body,
      dark: p.dark,
      deep: darken(p.dark, 0.25),
      light: lighten(p.body, 0.28),
      hi: lighten(p.belly, 0.3),
    };
  }
  const base = richBaseFor(key);
  const steps = rampOf(base);
  if (m === 'rich3') {
    // The new colours, shaded the old way: darker and lighter, never warmer or cooler.
    return { base, dark: darken(base, 0.24), deep: darken(base, 0.36), light: lighten(base, 0.26), hi: lighten(base, 0.26) };
  }
  // The second material colour: the belly is the anchor opposite the body hue, the accent the one
  // beside it, so the study species are no longer one hue either.
  return { base: steps[3], dark: steps[1], deep: steps[0], light: p.belly, hi: p.accent };
}

const RIM_LEFT = new Set(['Spriglet', 'Emberling', 'Mossip', 'Finlet', 'Pebblit', 'Shadeling', 'Thistlevine', 'Briarwold']);

function rimLight(g: Grid): void {
  const h = g.length;
  const w = g[0].length;
  const src = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = src[y][x];
      if (!c || c === INK) continue;
      const up = y > 0 ? src[y - 1][x] : '';
      const left = x > 0 ? src[y][x - 1] : '';
      const upLeft = y > 0 && x > 0 ? src[y - 1][x - 1] : '';
      // The outer edge is the ink contour, so the rim is the first body pixel inside it: the
      // pixel above is ink, or empty where the contour has not reached this row yet.
      const onRim = up === INK || !up || (left === INK && upLeft === INK);
      if (!onRim) continue;
      g[y][x] = lighten(c, 0.5);
    }
  }
}

/**
 * Cel finish: interior rim light at the top, rim shadow at the bottom, and a
 * hard one-pixel contour inside the silhouette so it reads on any ground.
 */
function finish(g: Grid): void {
  const h = g.length;
  const w = g[0].length;
  const src = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = src[y][x];
      if (!c) continue;
      const up = y > 0 ? src[y - 1][x] : '';
      const down = y < h - 1 ? src[y + 1][x] : '';
      if (!up) g[y][x] = lighten(c, 0.28 + 0.12 * contrastBoost);
      else if (!down) g[y][x] = darken(c, 0.3 + 0.2 * contrastBoost);
    }
  }
  const edge = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!edge[y][x]) continue;
      const open =
        !edge[y - 1]?.[x] || !edge[y + 1]?.[x] || !edge[y][x - 1] || !edge[y][x + 1];
      if (open) g[y][x] = INK;
    }
  }
}

function eye(g: Grid, x: number, y: number, w = 4, h = 5, iris?: string): void {
  if (blinking) {
    rect(g, x, y + Math.floor(h / 2), w, 1, INK);
    return;
  }
  rect(g, x, y, w, h, EYE_W);
  rect(g, x + w - 2 - contrastBoost, y + 1, 2 + contrastBoost, h - 2, INK);
  put(g, x + 1, y + 1, '#ffffff');
  if (iris) {
    put(g, x + 1, y + 2, iris);
    put(g, x + 1, y + 3, darken(iris, 0.22));
  }
  rect(g, x, y + h, w, 1, INK); // lower lid
}

function eyes(g: Grid, x1: number, x2: number, y: number, w = 4, h = 5, iris?: string): void {
  eye(g, x1, y, w, h, iris);
  eye(g, x2, y, w, h, iris);
}

/**
 * Faces are a language per family, not a palette swap.
 *
 * Six biped families and six ways of making an eye: the generic creature's round
 * eye with a white and a pupil, a reptile's slit, a brute's deep socket with a
 * point of light in it, a construct's glowing lens, a scarecrow's sewn button and
 * the hooded plan's two pinpricks in a void. A face is therefore an eye geometry
 * plus a brow/jaw structure plus whether there is a mouth at all, and each plan
 * places it on its own head.
 */
type FaceEye = 'round' | 'slit' | 'socket' | 'lens' | 'button' | 'pinprick';

function faceEye(g: Grid, p: Pal, kind: FaceEye, x: number, y: number, w: number, h: number): void {
  if (kind === 'round') {
    eye(g, x, y, w, h, eyeIris(p));
    return;
  }
  if (kind === 'slit') {
    // A reptile's eye: an amber iris with a vertical pupil and a brow above it.
    rect(g, x, y, w, h, p.accent);
    rect(g, x + Math.floor(w / 2), y, 1, h, INK);
    put(g, x, y, lighten(p.accent, 0.4));
    rect(g, x, y + h, w, 1, p.dark);
    return;
  }
  if (kind === 'socket') {
    // A recess in the skull with one point of light at the back of it.
    ellipse(g, x + w / 2, y + h / 2, w / 2 + 1, h / 2 + 1, p.dark);
    rect(g, x, y, w, h, INK);
    put(g, x + 1, y + 1, lighten(p.accent, 0.55));
    return;
  }
  if (kind === 'lens') {
    // A machined aperture: a dark housing with a lit bar inside it.
    rect(g, x - 1, y - 1, w + 2, h + 2, p.dark);
    rect(g, x, y, w, h, p.accent);
    rect(g, x + 1, y + Math.floor(h / 2), Math.max(1, w - 2), 1, lighten(p.accent, 0.6));
    return;
  }
  if (kind === 'button') {
    // A sewn button: round, with two holes and a thread cross.
    ellipse(g, x + w / 2, y + h / 2, w / 2 + 0.5, h / 2 + 0.5, p.belly);
    put(g, x + 1, y + 1, INK);
    put(g, x + w - 1, y + h - 1, INK);
    put(g, x + 1, y + h - 1, p.accent2);
    return;
  }
  // A pinprick of light, all that a hollow has.
  put(g, x, y, p.accent);
  put(g, x, y + 1, mix(p.accent, INK, 0.5));
}

/** A stitched mouth of dashes, used by anything sewn rather than grown. */
function stitchedMouth(g: Grid, p: Pal, cx: number, y: number, half: number, bite: number): void {
  for (let i = -half; i <= half; i += 2) {
    put(g, cx + i, y + (i < 0 ? 0 : bite), i % 4 === 0 ? p.dark : INK);
  }
}

/** A jaw line with a lip under it, used by anything with a mouth and a chin. */
function jawLine(g: Grid, p: Pal, x0: number, x1: number, y: number, lip: boolean): void {
  rect(g, x0, y, x1 - x0, 1, INK);
  if (lip) rect(g, x0 + 1, y + 1, x1 - x0 - 2, 1, p.dark);
}

/**
 * A limb with a joint. Every quadruped in the game used to stand on one rectangle with a
 * pale paw, which is why six plans read as one doll with different ornaments: the limb had
 * no knee, no cannon and no foot that said what kind of animal owned it.
 *
 * The limb is thigh → knee → cannon → foot. The knee breaks toward `dir` (+1 forward, -1
 * back), the cannon is one pixel narrower and offset by that break, and the foot is drawn
 * per style: a cloven hoof, a hocked toe block with nails, a wide flat paw, three raised
 * raptor toes, or the original blunt paw.
 */
type LimbStyle = 'paw' | 'digitigrade' | 'ungulate' | 'plantigrade' | 'raptor';

function limb(
  g: Grid,
  p: Pal,
  x: number,
  y: number,
  w: number,
  h: number,
  style: LimbStyle = 'paw',
  dir: 1 | -1 = -1,
  far = false,
): void {
  const body = far ? darken(p.body, 0.14) : p.body;
  const shade = far ? darken(p.dark, 0.08) : p.dark;
  // Short-legged forms (boar, drake) only have six or seven pixels of limb, so the joint
  // has to sit at the half-way mark to read at all; longer legs use the anatomical 42%.
  const knee = h <= 9 ? Math.max(3, Math.round(h * 0.5)) : Math.max(3, Math.round(h * 0.42));
  const lower = Math.max(2, h - knee);
  // The cannon is two pixels narrower than the thigh: a step that survives the 1.5x pixel
  // grid instead of the one-pixel sliver the first attempt drew.
  const lw = Math.max(2, w - 2);
  // Thigh, widest at the hip.
  rect(g, x, y, w, knee, body);
  rect(g, x + w - 1, y, 1, knee, shade);
  // A lit front edge gives the thigh volume instead of leaving it a flat block.
  if (!far) rect(g, x, y + 1, 1, Math.max(1, knee - 2), lighten(body, 0.12));
  // The joint: a full-width dark crease, a lit knee cap on the leading side and a bump on
  // the trailing side. This is the row that makes a leg read as bent at battle size.
  rect(g, x, y + knee - 1, w, 1, p.dark);
  rect(g, x + (dir > 0 ? 1 : w - 2), y + knee - 2, 1, 1, lighten(body, 0.22));
  rect(g, x + (dir > 0 ? w - 2 : 1), y + knee, 2, 1, darken(body, 0.12));
  // A digitigrade hind leg steps back at the hock and forward at the toe: that zig-zag is
  // the read-at-1x difference between a hound and a pony, so it gets two pixels, not one.
  const cx = style === 'digitigrade' && dir < 0 ? x - 2 : x + dir * 2;
  rect(g, cx, y + knee, lw, lower, body);
  rect(g, cx + lw - 1, y + knee, 1, lower, shade);
  const fy = y + h;
  if (style === 'ungulate') {
    // Pastern, then a cloven hoof in the accent tone.
    rect(g, cx + (dir > 0 ? 1 : 0), fy - 1, Math.max(2, lw - 1), 2, darken(p.belly, 0.12));
    rect(g, cx, fy + 1, lw + 1, 3, p.accent2);
    rect(g, cx + Math.floor((lw + 1) / 2), fy + 1, 1, 3, p.dark);
    put(g, cx, fy + 1, lighten(p.accent2, 0.25));
  } else if (style === 'digitigrade') {
    // A hock pad and a toe block with two nails.
    rect(g, cx, fy - 1, lw + 1, 2, darken(body, 0.1));
    rect(g, cx - 1, fy + 1, lw + 2, 2, p.belly);
    put(g, cx - 1, fy + 1, darken(p.belly, 0.24));
    put(g, cx + lw, fy + 1, darken(p.belly, 0.24));
    put(g, cx, fy + 2, p.dark);
  } else if (style === 'plantigrade') {
    // A wide flat paw with a wrist crease and three toes.
    rect(g, cx - 1, fy, lw + 3, 3, p.belly);
    rect(g, cx - 1, fy, lw + 3, 1, lighten(p.belly, 0.18));
    for (let i = 0; i < 3; i++) put(g, cx + i * 2 - 1, fy + 2, darken(p.belly, 0.22));
  } else if (style === 'raptor') {
    // Three raised toes and a spur: a scaled foot, not a paw.
    rect(g, cx, fy, lw, 2, body);
    for (let i = 0; i < 3; i++) {
      rect(g, cx - 1 + i * 2, fy + 2, 1, 2, p.belly);
      put(g, cx - 1 + i * 2, fy + 3, p.dark);
    }
    put(g, cx + lw - 1, fy, p.accent);
  } else {
    rect(g, x - 1, fy, w + 2, 4, p.belly);
    rect(g, x - 1, fy, w + 2, 1, lighten(p.belly, 0.2));
    rect(g, x - 1, fy + 3, w + 2, 1, p.dark);
    put(g, x, fy + 2, darken(p.belly, 0.24));
    put(g, x + w - 1, fy + 2, darken(p.belly, 0.24));
  }
}

/**
 * A torso is a backline and a belly, not an ellipse.
 *
 * Every generic creature used to hang off `ellipse(body)` plus `ellipse(belly)`: a circle with
 * trim. That is why the blob families read as "a shape with a face" and why a wisp, a slime and a
 * lantern were the same animal in three palettes. `torsoMass` fills the body column by column
 * between an authored backline and an authored belly line, so the *contour* is the anatomy: a
 * slime pools to one side and hangs past its base, a drift-shroud gathers at the hem, a bird has
 * withers behind and a breast in front, a standing mass has a waist.
 *
 * The lit top pixel is not decoration. The backline is what reads at 1x in battle, so the contour
 * it draws has to be a lighter tone than the body or it becomes one more soft ellipse.
 */
type MassPreset =
  | 'slime'
  | 'sag'
  | 'column'
  | 'squat'
  | 'drape'
  | 'bell'
  | 'breast'
  | 'sprint'
  | 'heavy'
  | 'sway'
  | 'low';

/** Linear sample of a per-point list, clamped at both ends. */
function sampleList(list: number[], at: number): number {
  const i = Math.min(list.length - 2, Math.max(0, Math.floor(at)));
  const t = Math.min(1, Math.max(0, at - i));
  return list[i] + (list[i + 1] - list[i]) * t;
}

function torsoMass(
  g: Grid,
  p: Pal,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  preset: MassPreset,
  belly = 0.34,
  variant = 0,
): void {
  const cols = Math.max(14, Math.round(rx * 2.2));
  const tops: number[] = [];
  const bots: number[] = [];
  for (let i = 0; i <= cols; i++) {
    const u = i / cols;
    const s = Math.sin(Math.PI * u);
    // A bell curve is the workhorse: an asymmetric bulge is what makes a mass look soft and
    // off-centre rather than constructed. A ramp cannot do it — it reads as a tilted plane.
    // `variant` slides the asymmetric bulges: two species that share a plan can carry the same
    // mass in a different place instead of being the same animal twice (the audit said so).
    const vs = variant * 0.07;
    const hump = (c: number, w: number): number => Math.exp(-Math.pow((u - c - vs) / w, 2));
    let top = cy - ry * Math.pow(s, 0.72);
    let bot = cy + ry * Math.pow(s, 0.8);
    switch (preset) {
      case 'slime':
        // Pools to the right: a hump on the near shoulder, the mass overhanging its base
        // on the far side. The hump is a bell curve, not a ramp — a linear top reads as a
        // tilted hat, which is exactly what the first version looked like.
        top += ry * (0.22 * hump(0.32, 0.24) - 0.06);
        bot += ry * (0.36 * hump(0.6, 0.3) + 0.04);
        break;
      case 'sag':
        // Bottom-heavy: the belly hangs past the base on the left and creases there.
        top = cy - ry * (0.78 * Math.pow(s, 0.55) + 0.16 * hump(0.62, 0.3));
        bot = cy + ry * (0.6 * Math.pow(s, 0.45) + 0.34 * hump(0.34, 0.34));
        break;
      case 'drape':
        // A shroud: shoulders narrow, hem gathered wide and ragged.
        top = cy - ry * 0.85 * Math.pow(s, 0.55);
        bot = cy + ry * (0.5 + 0.5 * Math.pow(s, 0.32)) + (i % 5 === 0 ? ry * 0.14 : 0);
        break;
      case 'bell':
        top = cy - ry * (0.35 + 0.65 * Math.pow(s, 1.9));
        bot = cy + ry * (0.8 + 0.2 * Math.pow(s, 0.3));
        break;
      case 'breast':
        // A bird: withers high behind, a full breast hanging in front, a tucked belly.
        top = cy - ry * 0.78 * Math.pow(s, 0.65) - ry * 0.14 * Math.max(0, u - 0.55);
        bot = cy + ry * 0.4 * Math.pow(s, 0.7) + ry * 0.5 * Math.pow(Math.max(0, u - 0.3) / 0.7, 1.5);
        break;
      case 'column':
        top = cy - ry * (0.5 + 0.5 * Math.pow(s, 2.2));
        bot = cy + ry * (0.72 + 0.28 * Math.pow(s, 0.5));
        break;
      case 'squat':
        top = cy - ry * (0.45 + 0.4 * Math.pow(s, 1.5));
        bot = cy + ry * (0.68 + 0.32 * Math.pow(s, 0.6));
        break;
      case 'sprint':
        // Greyhound frame: withers high behind the neck, a dip behind them, and a belly
        // tucked up over the loin. The three contour features are what a sprint-built animal
        // reads by at 1x — a longer body is not the same thing.
        top = cy - ry * (0.72 * Math.pow(s, 0.55) + 0.34 * hump(0.82, 0.18));
        bot = cy + ry * (0.6 * Math.pow(s, 0.7) - 0.3 * hump(0.3, 0.24) + 0.26 * hump(0.85, 0.18));
        break;
      case 'heavy':
        // Mass over the forelegs: a deep chest in front, thin hips, the backline falling away
        // toward the rear. Front-loaded, not symmetric.
        top = cy - ry * (0.58 * Math.pow(s, 0.7) + 0.3 * hump(0.8, 0.28));
        bot = cy + ry * (0.42 * Math.pow(s, 0.8) + 0.55 * hump(0.82, 0.26));
        break;
      case 'sway':
        // Long-bodied with a swayed spine: the backline dips in the middle and the belly hangs
        // under it, so the animal reads as a length of body between two lifts.
        top = cy - ry * (0.82 * Math.pow(s, 0.75) - 0.24 * hump(0.45, 0.28));
        bot = cy + ry * (0.6 * Math.pow(s, 0.7) + 0.3 * hump(0.5, 0.32));
        break;
      case 'low':
        // Low-slung and wide: a flat backline carried near the floor, a heavy wide belly.
        top = cy - ry * 0.82 * Math.pow(s, 0.45);
        bot = cy + ry * 0.95 * Math.pow(s, 0.32);
        break;
    }
    tops.push(top);
    bots.push(bot);
  }
  for (let i = 0; i <= cols; i++) {
    const x = Math.round(cx - rx + (2 * rx * i) / cols);
    const taper = Math.sin(Math.PI * (i / cols));
    const top = Math.round(tops[i]);
    const bot = Math.round(bots[i]);
    if (bot - top < 1) continue;
    rect(g, x, top, 1, bot - top + 1, p.body);
    // The belly is an oval *inside* the body, so it thins to nothing at the flanks. Filling a
    // flat fraction of every column drew a pale stripe right across the animal; two blob
    // families spent a render looking like they were wearing a visor because of it.
    const bh = Math.max(1, Math.round((bot - top) * belly * Math.pow(taper, 0.55)));
    rect(g, x, bot - bh + 1, 1, bh, p.belly);
    put(g, x, top, p.light);
    rect(g, x, bot, 1, 1, p.dark);
  }
  // The crease is what says "this mass is hanging over something". Without it the overhang
  // just reads as a wide ellipse, which is the bug this whole primitive exists to fix.
  if (preset === 'slime' || preset === 'sag') {
    const cy0 = Math.round(cy + ry * 0.42);
    thickLine(g, cx - rx * 0.45, cy0, cx + rx * 0.55, cy0 - ry * 0.12, 1, p.dark);
  }
  if (preset === 'drape') {
    // Hem points, so the skirt reads as cloth and not a mushroom.
    for (let i = 1; i < 4; i++) {
      const x = Math.round(cx - rx + (2 * rx * i) / 4);
      put(g, x, Math.round(cy + ry * 1.02), p.dark);
    }
  }
}

/**
 * The standing-creature twin of `torsoMass`: rows between a left edge and a right edge.
 *
 * A quadruped's backline runs along x, so `torsoMass` samples columns. A biped stands up, so its
 * backline is the *back* (left edge) and its breast is the front (right edge), and sampling rows is
 * the only way to author a hunch, a tapered chest or a slouch. Every biped in the game was a
 * trapezoid before this, which is why the rosters of knights and golems read as the same slab.
 */
type ColumnPreset = 'hunch' | 'upright' | 'slouch';

function torsoColumn(
  g: Grid,
  p: Pal,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  preset: ColumnPreset,
  belly = 0.3,
  hipRatio = 1,
): void {
  const rows = Math.max(14, Math.round(ry * 2.6));
  for (let i = 0; i <= rows; i++) {
    const v = i / rows; // 0 at the shoulders, 1 at the hips
    const s = Math.sin(Math.PI * v);
    const hump = (c: number, w: number): number => Math.exp(-Math.pow((v - c) / w, 2));
    let half = rx * Math.pow(s, 0.55);
    let shift = 0;
    switch (preset) {
      case 'hunch':
        // Shoulders rolled forward, chest pushed out in front of the hips: the mass sits
        // forward of the stance and the head has somewhere to hang.
        half = rx * Math.pow(s, 0.45) * (0.85 + 0.35 * hump(0.2, 0.28));
        shift = rx * 0.2 * Math.max(0, 0.6 - v);
        break;
      case 'upright':
        // Tapered chest: broad at the shoulders, narrow at the waist, a small flare at the hips.
        half = rx * Math.pow(s, 0.3) * (0.7 + 0.4 * hump(0.16, 0.3) + 0.18 * hump(0.86, 0.2));
        break;
      case 'slouch':
        // Hangs over its own stance: the chest sags forward and the hips trail behind it.
        half = rx * Math.pow(s, 0.55) * (0.9 + 0.28 * hump(0.58, 0.3));
        shift = rx * 0.24 * (v - 0.3);
        break;
    }
    half *= 1 + (hipRatio - 1) * v;
    const y = Math.round(cy - ry + (2 * ry * i) / rows);
    const left = Math.round(cx - half + shift);
    const right = Math.round(cx + half + shift);
    if (right - left < 1) continue;
    rect(g, left, y, right - left + 1, 1, p.body);
    if (belly > 0) {
      const bh = Math.max(1, Math.round((right - left) * belly * Math.pow(s, 0.55)));
      rect(g, right - bh + 1, y, bh, 1, p.belly);
    }
    put(g, left, y, p.light);
    rect(g, right, y, 1, 1, p.dark);
  }
}

/**
 * An insect's body: a segmented abdomen and a hard thorax, not a mammal ribcage.
 *
 * Insects read by *segment* — stacked chitin plates with dark seams between them — and by a thorax
 * that is a separate, rimmed mass with shoulder spurs. An ellipse with a belly is the one thing an
 * insect body is not.
 */
function insectAbdomen(g: Grid, p: Pal, cx: number, cy: number, w: number, h: number, plates = 3): void {
  torsoColumn(g, p, cx, cy, w, h, 'upright', 0.18);
  for (let i = 0; i < plates; i++) {
    const y = Math.round(cy + h * (0.05 + i * 0.26));
    const halfw = Math.round(w * (0.92 - i * 0.2));
    rect(g, cx - halfw, y, halfw * 2, 1, p.dark);
    rect(g, cx - halfw + 1, y + 1, Math.max(1, halfw * 2 - 2), 1, p.light);
  }
}

function insectThorax(g: Grid, p: Pal, cx: number, cy: number, w: number, h: number): void {
  torsoColumn(g, p, cx, cy, w, h, 'upright', 0.1);
  // A rim across the shoulders and a spur each side: the thorax is armour, not flesh.
  rect(g, cx - w + 1, Math.round(cy - h * 0.15), Math.max(2, w * 2 - 2), 1, p.dark);
  for (const side of [-1, 1]) {
    // Short spurs, body-coloured with a dark edge: a long accent wedge read as a bib over the
    // wings on the moth line.
    poly(
      g,
      [
        [cx + side * (w - 1), cy - h * 0.5],
        [cx + side * (w + 2), cy - h * 0.8],
        [cx + side * (w + 1), cy - h * 0.1],
      ],
      p.body,
    );
    put(g, Math.round(cx + side * (w + 2)), Math.round(cy - h * 0.8), p.dark);
  }
}

/**
 * A folded wing lying along the flank: covert mass, trailing feather tips, one lit leading edge.
 * The spread-wing plans keep their spread; this is the mass under it, so a bird has a shoulder
 * even at stage one instead of an ellipse with a fan glued to it.
 */
function wingFold(g: Grid, p: Pal, cx: number, cy: number, r: number, side: 1 | -1, extra = 0): void {
  const bx = cx + side * Math.max(1, r - 3);
  const reach = r + 2 + extra;
  poly(
    g,
    [
      [bx, cy - r * 0.5],
      [bx - side * reach, cy - r * 0.1],
      [bx - side * (reach - 2), cy + r * 0.6],
      [bx + side, cy + r * 0.35],
    ],
    p.dark,
  );
  for (let i = 0; i < 3; i++) {
    const t = (i + 1) / 4;
    const fx = bx - side * reach * t;
    const fy = cy - r * 0.1 + r * 0.5 * t;
    poly(g, [[fx + side * 2, fy - 2], [fx - side * 2, fy + 1], [fx + side, fy + 3]], i % 2 ? p.accent : p.body);
  }
  put(g, Math.round(bx), Math.round(cy - r * 0.5), p.light);
}

/** A fan of tapering tail feathers spreading back from the rump. */
function tailFan(g: Grid, p: Pal, x: number, y: number, len: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const tipX = x - len - (i % 2) * 2;
    const tipY = y - len * 0.5 + len * t;
    poly(g, [[x + 2, y - 2], [tipX, tipY], [x + 2, y + 2]], i % 2 ? p.accent : p.accent2);
    put(g, Math.round(tipX), Math.round(tipY), p.light);
  }
}

/**
 * A bird's leg: feathered thigh, a scaly tarsus with a visible hock, three forward toes and a
 * hind toe, all with dark nails. Every avian plan used to draw two 3 px rectangles with a flat
 * bar for a foot, which is why twenty birds stood like tables however good their breasts got.
 */
function avianFoot(g: Grid, p: Pal, x: number, top: number, ground: number, thick = 2): void {
  // Three pixels of tarsus with a lit front edge and a shaded back. Two pixels read as a
  // wire once the outline pass inks both sides; three keeps a body between the lines.
  const w = Math.max(3, thick + 1);
  // A leg that starts too low leaves the foot floating under the belly (the connectivity
  // sweep caught four birds doing exactly that). Clamp so there is always a real tarsus.
  const topY = Math.min(top, ground - 6);
  rect(g, x - 1, topY, w + 1, 3, p.dark);
  rect(g, x, topY + 2, w, Math.max(2, ground - topY - 3), p.accent);
  rect(g, x, topY + 2, 1, Math.max(2, ground - topY - 4), p.light);
  rect(g, x + w - 1, topY + 3, 1, Math.max(2, ground - topY - 4), p.dark);
  // Foot: three forward toes and one hind toe, nails only at the tips.
  const fy = ground - 1;
  for (let i = -1; i <= 1; i++) {
    rect(g, x + i * 2, fy, 3, 1, p.accent);
    put(g, x + i * 2 + 2, fy, INK);
  }
  rect(g, x - 3, fy - 1, 3, 1, p.accent);
  put(g, x - 4, fy - 1, INK);
}

/**
 * A serpent trunk: the spine is an authored path, the thickness an authored list, and the body is
 * stamped along it. Tapering to the tail, swelling at the shoulder, banded belly scutes underneath
 * and a lit dorsal ridge on top. The "neck/shoulder break" is the collar ring at the front: after
 * it the neck is narrow, which is what stops a snake reading as a sock.
 */
/** The ridge point one step back along the trunk, for a continuous dorsal line. */
function spineIndexBefore(
  spine: [number, number][],
  i: number,
  t: number,
  steps: number,
): [number, number, number] | null {
  const back = Math.max(0, i + t - 1 / steps);
  const idx = Math.min(spine.length - 2, Math.floor(back));
  const frac = back - idx;
  const [ax, ay] = spine[idx];
  const [bx, by] = spine[idx + 1];
  return [Math.round(ax + (bx - ax) * frac), Math.round(ay + (by - ay) * frac), 0];
}

function serpentTrunk(
  g: Grid,
  p: Pal,
  spine: [number, number][],
  thick: number[],
  opts: { scutes?: boolean; ridge?: boolean } = {},
): void {
  const { scutes = true, ridge = true } = opts;
  for (let i = 0; i < spine.length - 1; i++) {
    const [x0, y0] = spine[i];
    const [x1, y1] = spine[i + 1];
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const r = sampleList(thick, i + t);
      ellipse(g, x, y, r, r, p.body);
    }
  }
  // Underside, scutes and ridge in a second pass so they are not buried by later stamps.
  for (let i = 0; i < spine.length - 1; i++) {
    const [x0, y0] = spine[i];
    const [x1, y1] = spine[i + 1];
    const steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    const horizontal = Math.abs(y1 - y0) < Math.abs(x1 - x0) * 0.55;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      const r = Math.max(2, Math.round(sampleList(thick, i + t)));
      rect(g, x, y + r, 1, 1, p.dark);
      // A continuous dorsal ridge. Stamping one lit pixel per step leaves a row of beads at 2x,
      // which turned a coiled serpent into a striped tower.
      if (ridge) {
        const prev = spineIndexBefore(spine, i, t, steps);
        if (prev) thickLine(g, prev[0], prev[1] - prev[2], x, y - r, 1, p.light);
      }
      // Scutes are belly plates, not stripes: one every five steps reads as a snake, one every
      // three reads as a stack of bands.
      if (scutes && horizontal && k % 5 === 0) {
        rect(g, x - Math.max(1, r - 3), y + Math.round(r * 0.15), Math.max(2, 2 * r - 3), 1, p.belly);
        rect(g, x - Math.max(1, r - 3), y + Math.round(r * 0.15) + 1, Math.max(2, 2 * r - 3), 1, p.dark);
      }
    }
  }
  // Collar: a dark ring where the trunk ends and the neck begins.
  const last = spine[spine.length - 1];
  const rLast = Math.max(2, Math.round(thick[thick.length - 1]));
  poly(
    g,
    [
      [last[0] - rLast, last[1] - 1],
      [last[0] + rLast, last[1] - 1],
      [last[0] + rLast - 1, last[1] + 1],
      [last[0] - rLast + 1, last[1] + 1],
    ],
    p.dark,
  );
}


/**
 * Species markings sit on the body only, below the face. The palette still
 * carries the type; these marks carry the individual creature.
 */
function markings(g: Grid, p: Pal, arch: Arch, id: number, geo: Record<string, number> = {}): void {
  const [x0, y0, x1, y1] = {
    quad: [10, 30, 52, 56],
    biped: [18, 30, 46, 53],
    serpent: [14, 28, 52, 56],
    avian: [20, 29, 44, 48],
    blob: [16, 43, 48, 56],
    insect: [20, 33, 44, 55],
  }[arch];
  const isBody = (x: number, y: number) => g[s(y)]?.[s(x)] === p.body;
  const rnd = seeded(id * 2654435761 + 19);
  const style = id % 4;

  if (style === 0) {
    // Paired flank spots, with a lit pixel so they sit in the cel shading.
    for (let i = 0; i < 5; i++) {
      const x = x0 + 2 + Math.floor(rnd() * Math.max(1, x1 - x0 - 4));
      const y = y0 + 2 + Math.floor(rnd() * Math.max(1, y1 - y0 - 4));
      if (!isBody(x, y) || !isBody(x + 1, y) || !isBody(x, y + 1)) continue;
      rect(g, x, y, 2, 2, p.accent);
      put(g, x, y, lighten(p.accent, 0.3));
      if (isBody(x + 3, y + 1)) put(g, x + 3, y + 1, p.accent2);
    }
  } else if (style === 1) {
    // Rows of bands; the offset keeps them from reading as ribs. A plan that puts
    // armour on the back records the height it starts at, and the bands stop there.
    const bandTop = Math.max(y0 + 2, Math.ceil(geo.markTop ?? y0 + 2));
    // On a blob the body *is* the face: a band across the torso draws a mask over the
    // mouth. Mossheart wore a blue moustache for two versions because of this, so bands
    // now start below the face on the one arch whose body carries the eyes.
    const faceBottom = arch === 'blob' ? Math.round((geo.cy ?? 44) + 7) : -1;
    for (let y = bandTop; y <= y1; y += 5) {
      if (y <= faceBottom) continue;
      for (let x = x0 + 1; x <= x1; x++) {
        if (!isBody(x, y)) continue;
        put(g, x, y, p.accent2);
        if ((x + y) % 3 === 0) put(g, x, y + 1, p.accent);
      }
    }
  } else if (style === 2) {
    // A saddle patch and a spray of dapple on the opposite flank.
    const px = x0 + Math.floor((x1 - x0) * 0.35);
    const py = y0 + Math.floor((y1 - y0) * 0.35);
    for (let y = py; y < py + 4; y++) {
      for (let x = px; x < px + 5; x++) if (isBody(x, y)) put(g, x, y, p.accent2);
    }
    for (let i = 0; i < 7; i++) {
      const x = x0 + Math.floor(rnd() * (x1 - x0));
      const y = y0 + Math.floor(rnd() * (y1 - y0));
      if (isBody(x, y)) put(g, x, y, p.accent);
    }
  } else {
    // Chevrons down the centre: a quick, readable species signature.
    const cx = Math.round((x0 + x1) / 2);
    for (let y = y0 + 3; y < y1 - 2; y += 6) {
      for (let d = 0; d < 4; d++) {
        const left = cx - d;
        const right = cx + d;
        if (isBody(left, y + d)) put(g, left, y + d, p.accent);
        if (isBody(right, y + d)) put(g, right, y + d, p.accent);
      }
    }
  }

  // Belly plates are rare in the silhouettes; a few light dashes make them
  // look like part of the creature rather than a flat fill.
  for (let y = y0 + 4; y < y1; y += 6) {
    for (let x = x0 + 2; x < x1 - 2; x++) {
      if (g[s(y)]?.[s(x)] !== p.belly) continue;
      if ((x + y) % 9 === 0) put(g, x, y, mix(p.belly, p.accent2, 0.42));
    }
  }
}

function eyeIris(p: Pal): string {
  return mix(p.accent2, INK, 0.25);
}

interface Ctx {
  g: Grid;
  arch: Arch;
  p: Pal;
  rnd: () => number;
  detail: number;
  type: TypeName;
  type2?: TypeName;
  bob: number;
  feature: number;
  form: number;
  /** 0 = first form, 1 = second form, 2 = final form. */
  evoStage: number;
  /** A second, slower hash used for markings within a silhouette family. */
  signature: number;
  /** Species id, for plans that need a deterministic per-species difference. */
  id: number;
  /** Species name, for the few plans that carry one species' own silhouette trait. */
  name: string;
  /** This frame's motion: breath, appendage lag, walk stride and sway. */
  motion: Motion;
  /** The idle frame, 0..7, for art that needs more than the breathing bob. */
  frame: number;
  /**
   * What the creature is doing right now. `hurt` is set by the battle view while the
   * creature is struck, so the art can react to the beat instead of guessing from the
   * frame number alone.
   */
  mood: CreatureMood;
  /**
   * A per-species proportion knob (0 default). 1 is long and low, 2 is short
   * and tall, so two species on the same plan are different animals rather than
   * one animal in two palettes (KNOWN_ISSUES 19).
   */
  build: number;
  /** Authored body shape, applied over the plan after it draws (see `shapeBody`). */
  shape: Silhouette;
  /**
   * Where this frame's masses ended up, written by the base plan and read by the
   * ornament layers. Without it an overlay has to guess the body position, which
   * is why growth could only ever be a horn: the coordinate was fixed.
   */
  geo: Record<string, number>;
}

function ears(ctx: Ctx, cx: number, cy: number, long: boolean, scale = 1): void {
  const { g, p, bob } = ctx;
  const h = Math.round((long ? 11 : 8) * scale);
  const w = Math.round((long ? 5 : 6) * scale);
  for (const side of [-1, 1]) {
    const ex = side < 0 ? cx - 7 : cx + 2;
    poly(g, [[ex, cy + 2 + bob], [ex + side * 1 + (side < 0 ? 0 : w), cy - h + bob], [ex + w, cy + 2 + bob]], p.body);
    poly(
      g,
      [
        [ex + 2, cy + bob],
        [ex + (side < 0 ? 1 : w - 1), cy - h + 4 + bob],
        [ex + w - 2, cy + bob],
      ],
      p.accent,
    );
  }
}

function horn(ctx: Ctx, cx: number, cy: number): void {
  const { g, p, bob } = ctx;
  poly(g, [[cx - 2, cy + bob], [cx, cy - 8 + bob], [cx + 3, cy + bob]], p.accent);
  put(g, cx, cy - 5 + bob, lighten(p.accent, 0.3));
}

function quadBase(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // Walk stride and tail lag come from the motion profile: the far diagonal swings one way while
  // the near one swings the other, and the tail trails the breathing body by a fifth of a cycle.
  const stride = ctx.motion.stride;
  const lag = ctx.motion.lag;
  // Growth, not decoration. A first stage is a big head on short legs; a final
  // stage stands taller on longer legs under a small head and a heavy chest, so
  // the three stages of a line read as three animals instead of one animal that
  // grew a horn. Everything the ornament layers need is written to `geo`.
  const ground = 60;
  const cy = 38 + bob;
  // The build knob: 1 is long and low, 2 is short and tall. Two lone species of the
  // same arch and stage used to be the same animal in two palettes; this is the
  // cheapest way to make them different animals.
  const build = ctx.build;
  const longBody = build === 1 ? 2 : build === 2 ? -2 : 0;
  const tall = build === 2 ? 2 : build === 1 ? -1 : 0;
  const rx = [13, 16, 19][st] + longBody;
  const ry = [10, 11, 12][st] + (build === 2 ? 1 : 0);
  const headR = [12, 11, 9][st];
  const hx = 45;
  const hy = cy - [6, 9, 12][st] - tall * 2;
  const legTop = cy + ry - 3 - tall;
  ctx.geo = { cx: 32, cy, rx, ry, hx, hy, hr: headR, legTop, ground };

  // Far pair first, so the near pair overlaps it.
  limb(g, p, 21 - stride, legTop - 5, 5 + st, ground - legTop + 5, 'digitigrade', -1, true);
  limb(g, p, 37 - stride, legTop - 5, 5 + st, ground - legTop + 5, 'digitigrade', 1, true);
  // Body and chest. The frame is a property of the *body plan*, not of the species: wolves and
  // deer carry high withers and a tucked loin, the armoured line is long and sway-backed, the low
  // build is carried near the floor, and the two-stage build knob can drop a lone species onto the
  // low frame so two same-stage creatures in one arch are not the same animal.
  const frame: MassPreset =
    ctx.form === 2
      ? 'heavy'
      : ctx.form === 3
        ? 'low'
        : ctx.form === 4 || ctx.form === 6
          ? 'sway'
          : ctx.build === 1
            ? 'low'
            : ctx.build === 2
              ? 'sway'
              : 'sprint';
  torsoMass(g, p, 32, cy, rx, ry, frame, 0.34);
  // Tail: one tapered sweep from the body's back edge. Drawn *after* the body, because a
  // later silhouette narrowing trimmed the body edge back off the tail root and left the
  // tail hanging in the air beside the animal.
  const tipX = 32 - rx - 3 - st * 2;
  const tipY = cy - 4 - st * 2 + lag;
  // The root starts deep inside the torso (not at its edge): a silhouette that narrows
  // the body trims the edge back past a shallow root and leaves the tail floating.
  thickLine(g, 32 - rx + 16, cy - 1, tipX, tipY, 2 + st, p.body);
  rect(g, tipX - 1, tipY - 1, 4, 3, p.accent);
  // Near pair.
  limb(g, p, 25 + stride, legTop, 6 + st, ground - legTop, 'digitigrade', -1);
  limb(g, p, 41 + stride, legTop, 6 + st, ground - legTop, 'digitigrade', 1);
  // Shoulder and neck; the neck length is the stage's whole silhouette change.
  ellipse(g, 40, cy - ry + 4, 7 + st, 6 + st, p.body);
  poly(g, [[37, cy + 1], [hx - 5, hy + 1], [hx + 2, hy + 3], [hx - 2, cy - 2]], p.body);
  // Head, cheek and muzzle.
  ellipse(g, hx, hy, headR, Math.max(6, headR - 2), p.body);
  ellipse(g, hx + 1, hy + 3, Math.max(4, headR - 4), 4, p.belly);
  rect(g, hx + headR - 4, hy - 1, 7, 5, p.body);
  rect(g, hx + headR - 4, hy + 3, 7, 1, p.dark);
  put(g, hx + headR + 2, hy, INK);
  rect(g, hx + headR - 1, hy + 1, 3, 1, INK);
  // Ears keep their place on the skull, so a cub reads as all ears and an adult
  // reads as a small head on a long neck. They are drawn *before* the face: on a
  // late stage the skull is small enough that the far ear's base covered the far
  // eye and the animal looked one-eyed.
  if (detail > 0 || feature === 0) ears(ctx, hx, hy - headR + 3, false, headR > 10 ? 1.15 : 0.95);
  // Both eyes are the same width at every stage. A three-pixel eye is two thirds
  // pupil once the lid is drawn, so a late stage read as a smudge rather than a face.
  const eyeW = 4;
  // The far eye sits one pixel further in than the near one and both brows float a
  // pixel clear of the lid, so neither eye is capped by a dark bar and the skull
  // keeps body colour around the far eye instead of ending at the socket.
  eyes(g, hx - 4, hx + 3, hy - 3, eyeW, eyeW + 1, eyeIris(p));
  // A second catchlight on each sclera column and a soft brow instead of a black bar:
  // beside a wolf or a fish — whose eyes are big and pale — a one-pixel-highlight eye
  // under a hard brow read as a smudge rather than a face.
  put(g, hx - 4, hy - 2, '#ffffff');
  put(g, hx + 4, hy - 2, '#ffffff');
  const brow = mix(p.dark, p.body, 0.45);
  rect(g, hx - 4, hy - 5, 5, 1, brow);
  rect(g, hx + 3, hy - 5, 5, 1, brow);
  if (feature === 1) {
    // A back fin rooted on the body. It used to be drawn at a fixed x behind the animal,
    // where it read as a detached plate floating beside every third first-stage quadruped.
    const finX = 32 - rx + 3;
    poly(g, [[finX, cy - 1], [finX - 7, cy - 11], [finX - 5, cy]], p.accent);
  }
  if (detail > 1) {
    for (let i = 0; i < 3; i++) {
      const bx = 26 + i * 7;
      poly(g, [[bx, cy - ry + 4], [bx + 2, cy - ry - 4], [bx + 5, cy - ry + 4]], p.accent);
    }
  } else if (feature === 2) {
    for (let i = 0; i < 2; i++) {
      const bx = 28 + i * 9;
      poly(g, [[bx, cy - ry + 5], [bx + 2, cy - ry], [bx + 5, cy - ry + 5]], p.accent2);
    }
  }
}

function quadStag(ctx: Ctx): void {
  const { g, p, detail, feature } = ctx;
  quadBase(ctx);
  const geo = ctx.geo;
  // Antlers root on the skull that was just drawn and rise clear of it; the
  // branches fork differently by species.
  const rootY = geo.hy - geo.hr + 3;
  for (const side of [-1, 1]) {
    const bx = side < 0 ? geo.hx - 7 : geo.hx + 2;
    rect(g, bx, rootY - 12, 2, 13, p.accent2);
    rect(g, bx + 1, rootY - 8, 6, 2 + (detail > 0 ? 1 : 0), p.accent2);
    rect(g, bx + 5, rootY - 13, 2, 6, p.accent2);
    put(g, bx, rootY - 13, p.accent);
    if (detail > 0) {
      rect(g, bx + 3, rootY - 5, 6, 2, p.accent2);
      rect(g, bx + 7, rootY - 9, 2, 5, p.accent2);
    }
    if (feature === 1) put(g, bx - side * 2, rootY - 9, p.belly);
  }
  // A long pale throat marks the stag apart from the wolves.
  rect(g, geo.hx + 1, geo.hy + geo.hr - 2, 3, 5, p.belly);
}

function quadBoar(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  const ground = 60;
  const legH = [6, 7, 8][st];
  const cy = ground - legH - 13 + bob;
  const rx = [16, 19, 22][st];
  ctx.geo = { cx: 31, cy, rx, ry: 12, hx: 46, hy: cy - 8, hr: 11, legTop: cy + 9, ground };
  const stride = ctx.motion.stride;
  limb(g, p, 21 - st - stride, cy + 4, 8, ground - cy - 4, 'ungulate', -1, true);
  limb(g, p, 35 + stride, cy + 4, 8, ground - cy - 4, 'ungulate', 1);
  // Front-loaded: the chest over the forelegs is the boar's whole read.
  // Two species share this plan at the same stage, so parity decides the build: one is long and
  // low, the other shorter and taller. Sliding the hump a few tenths was not enough to separate
  // them at the audit — the aspect has to change.
  const tallBoar = ctx.id % 2 === 1;
  // The second frame is a long-backed boar rather than a front-loaded one: same family, different
  // animal. Aspect alone left the pair at 0.900 on the audit, because 2 px of height disappears
  // when the mask is resampled to 24x24 — the backline is what actually differs.
  torsoMass(
    g,
    p,
    31,
    cy - (tallBoar ? 1 : 0),
    tallBoar ? rx + 1 : rx,
    tallBoar ? 13 : 12,
    tallBoar ? 'sway' : 'heavy',
    0.36,
  );
  ellipse(g, 33, cy + 4, rx - 6, 7, p.belly);
  // Shaggy mane across the shoulders, taller on the last stage.
  for (let i = 0; i < 7; i++) {
    const x = 16 - st * 2 + i * 5;
    poly(g, [[x, cy - 7], [x + 2, cy - 13 - (i % 2) * 2 - st * 2], [x + 5, cy - 6]], p.accent2);
  }
  // Head and snout, longer with every stage.
  const headR = [10, 11, 12][st];
  ellipse(g, 46, cy - 8, headR, headR - 1, p.body);
  rect(g, 51, cy - 8, 6 + st * 2, 7, p.body);
  rect(g, 51, cy - 3, 6 + st * 2, 1, p.dark);
  put(g, 56 + st * 2, cy - 7, INK);
  put(g, 56 + st * 2, cy - 3, INK);
  // Tusks, which are the one thing that should grow with age.
  poly(g, [[54, cy - 2], [52 - st, cy + 3 + st], [56, cy + 1]], p.belly);
  poly(g, [[58, cy - 2], [61 + st, cy + 3 + st], [56, cy + 1]], p.belly);
  eyes(g, 42, 50, cy - 14, 4, 4, eyeIris(p));
  rect(g, 42, cy - 15, 4, 1, p.dark);
  rect(g, 50, cy - 15, 4, 1, p.dark);
  // Curled tail, rooted in the rump and curling up behind it. A lone ellipse at a fixed
  // x read as a ball floating beside the animal — and a narrowed silhouette cut it off
  // completely, which is what the duplicate audit's own sprites showed.
  thickLine(g, 31 - rx + 3, cy - 1, 10 - st, cy - 3, 4, p.body);
  ellipse(g, 10 - st, cy - 3, 4, 5, p.body);
  put(g, 7 - st, cy - 5, p.accent);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 25 + i * 6, cy - 10, p.accent);
  }
  if (feature === 2) {
    rect(g, 18, cy + 2, 4, 9, p.accent);
  }
}

function quadDrake(ctx: Ctx): void {
  const { g, p, bob, feature } = ctx;
  const st = ctx.evoStage;
  const ground = 60;
  const legH = [4, 6, 8][st];
  const cy = ground - legH - 10 + bob;
  const len = [17, 20, 23][st];
  ctx.geo = { cx: 32, cy, rx: len, ry: 9, hx: 52, hy: cy - 13, hr: 10, legTop: cy + 4, ground };
  // Long tail behind the body.
  for (let i = 0; i < len; i++) {
    const x = 26 - i;
    const y = cy + 2 - Math.round(Math.sin(i / 4) * 3);
    rect(g, x, y, 2, 3, i % 4 === 0 ? p.accent2 : p.body);
  }
  // Dorsal sail: each stage raises another pair of spines.
  const spines = 3 + st * 2;
  for (let i = 0; i < spines; i++) {
    const x = 20 + i * (len * 2 / spines);
    poly(g, [[x, cy - 7], [x + 3, cy - 14 - (i % 2) * 2 - st], [x + 6, cy - 7]], p.accent);
  }
  // Low and wide, backline flat: a drake is carried near the floor, not stacked on legs.
  torsoMass(g, p, 32, cy, len, 9, 'low', 0.32);
  ellipse(g, 34, cy + 3, len - 6, 5, p.belly);
  const stride = ctx.motion.stride;
  limb(g, p, 20 - stride, cy + 4, 7, ground - cy - 4, 'raptor', -1, true);
  limb(g, p, 38 + stride, cy + 4, 7, ground - cy - 4, 'raptor', 1);
  // Neck and long snout; the neck gets longer with every stage.
  const headR = [9, 10, 10][st];
  poly(g, [[41, cy], [47, cy - 12 - st * 2], [55, cy - 8 - st * 2], [50, cy + 2]], p.body);
  ellipse(g, 52, cy - 12 - st * 2, headR, headR - 2, p.body);
  rect(g, 57, cy - 12 - st * 2, 6, 5, p.body);
  rect(g, 57, cy - 8 - st * 2, 6, 1, INK);
  eyes(g, 49, 57, cy - 17 - st * 2, 4, 4, eyeIris(p));
  rect(g, 49, cy - 18 - st * 2, 4, 1, p.dark);
  rect(g, 57, cy - 18 - st * 2, 4, 1, p.dark);
  poly(g, [[48, cy - 19 - st * 2], [46, cy - 26 - st * 2], [51, cy - 21 - st * 2]], p.accent2);
  put(g, 60, cy - 7 - st * 2, p.accent);
  if (feature === 0) {
    rect(g, 15, cy - 3, 2, 8, p.accent2);
    rect(g, 20, cy - 1, 2, 6, p.accent2);
  }
}

function quadArmored(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  quadBase(ctx);
  // Short separated plates along the spine. Overlapping slabs read as cargo; a
  // ridge with gaps between plates reads as armour.
  for (let i = 0; i < 4 + detail; i++) {
    const x = 20 + i * 6;
    const h = 5 + (i % 2) * 2 + detail;
    poly(g, [[x, 41 + bob], [x + 3, 41 - h + bob], [x + 6, 41 + bob]], p.accent2);
    put(g, x + 3, 40 - h + bob, p.light);
  }
  // A brow horn and heavier cheek.
  poly(g, [[52, 18 + bob], [49, 9 + bob], [55, 16 + bob]], p.accent);
  rect(g, 55, 22 + bob, 5, 3, p.accent2);
  if (detail > 0) {
    poly(g, [[24, 42 + bob], [22, 49 + bob], [28, 45 + bob]], p.belly);
  }
  if (feature === 2) {
    rect(g, 12, 36 + bob, 5, 3, p.accent);
    rect(g, 19, 39 + bob, 4, 3, p.accent);
  }
}

function quadFloof(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A cloud made of overlapping tufts. It stands on the same growth rule as the
  // rest of the quadrupeds: a small round cub, a longer adult.
  const ground = 60;
  const legH = [5, 6, 7][st];
  const cy = ground - legH - 11 + bob;
  const grow = [0, 3, 5][st];
  ctx.geo = { cx: 34, cy, rx: 12 + grow, ry: 10, hx: 46, hy: cy - 10, hr: 9, legTop: cy + 7, ground };
  const tufts: [number, number, number, number][] = [
    [24 - grow, cy - 2, 10, 9],
    [34, cy - 6 - grow, 11, 10],
    [42 + grow, cy + 1, 9, 8],
    [28, cy + 5, 13, 8],
  ];
  // A real mass under the tufts: front-loaded and heavy, so the floof is not a cloud of circles.
  torsoMass(g, p, 34, cy + 1 + bob, 15 + grow, 9, 'heavy', 0.34);
  for (const [x, y, rx, ry] of tufts) ellipse(g, x, y + bob, rx, ry, p.body);
  const stride = ctx.motion.stride;
  const lag = ctx.motion.lag;
  limb(g, p, 24 - stride, cy + 7 + bob, 7, ground - (cy + 7 + bob), 'plantigrade', -1, true);
  limb(g, p, 37 + stride, cy + 7 + bob, 7, ground - (cy + 7 + bob), 'plantigrade', 1);
  // A fluffy tail instead of a thin one. The lobes are joined to the torso by a shaft:
  // drawn alone at a fixed x, a narrower silhouette trimmed the body back off them and
  // the tail read as a ball floating beside the animal.
  thickLine(g, 24, cy + 1 + bob, 12 - grow, cy - 1 + bob + lag, 6, p.body);
  ellipse(g, 12 - grow, cy - 1 + bob + lag, 7, 6, p.light);
  ellipse(g, 7 - grow, cy - 4 + bob + lag, 5, 5, p.body);
  // Small head with round ears, on the drawn skull line.
  ellipse(g, 46, cy - 10 + bob, 9, 8, p.body);
  ellipse(g, 42, cy - 18 + bob, 4, 4, p.body);
  ellipse(g, 51, cy - 18 + bob, 4, 4, p.body);
  eyes(g, 42, 51, cy - 14 + bob, 3, 4, eyeIris(p));
  rect(g, 45, cy - 8 + bob, 5, 1, INK);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) ellipse(g, 20 + i * 8, cy - 9 + bob, 4, 3, p.light);
  }
  if (feature === 1) {
    rect(g, 18, cy - 8 + bob, 3, 6, p.accent);
  }
}

function quadFrill(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  const ground = 60;
  const legH = [5, 6, 7][st];
  const cy = ground - legH - 15 + bob;
  const rx = [14, 17, 20][st];
  const headR = [10, 10, 9][st];
  const hx = 47;
  const hy = cy - 9 - st * 2;
  const legTop = cy + 8;
  const groundY = ground;
  ctx.geo = { cx: 32, cy, rx, ry: 11, hx, hy, hr: headR, legTop, ground: groundY };

  // The frill is the whole idea of this animal: a fan of leaf blades standing up behind
  // the skull. It is drawn first so the neck and head sit in front of it, and it grows a
  // blade per stage so the second stage reads as the same animal older.
  // Far legs, then the body: low and long, sitting closer to the ground than the wolf.
  const stride = ctx.motion.stride;
  limb(g, p, 21 - stride, legTop - 3, 6 + st, ground - legTop + 3, 'digitigrade', -1, true);
  limb(g, p, 35 - stride, legTop - 3, 6 + st, ground - legTop + 3, 'digitigrade', 1, true);
  // Long-backed and sway-backed, so the frill line is not the wolf line with a fan.
  torsoMass(g, p, 32, cy, rx, 11, 'sway', 0.32);
  ellipse(g, 33, cy + 4, rx - 5, 6, p.belly);
  // Brush tail, rooted in the rump and flipping up: a hearth spark, not a whip.
  thickLine(g, 32 - rx + 15, cy, 32 - rx - 2 - st, cy - 4 - st * 2, 4 + st, p.body);
  ellipse(g, 32 - rx - 4 - st, cy - 6 - st * 2, 4, 5, p.accent);
  limb(g, p, 24 + stride, legTop, 7 + st, ground - legTop, 'digitigrade', -1);
  limb(g, p, 38 + stride, legTop, 7 + st, ground - legTop, 'digitigrade', 1);
  // The frill: a filled fan behind the head with dark ribs, like a ruff of leaves. Three
  // earlier shapes failed the same way — separate blades rooted inside the torso were
  // swallowed by the body and read as a few specks at 1x. A filled sector plus ribs reads
  // as one structure at play scale, and the ribs give it the leaf idea without needing
  // colour separation from the body.
  const fanX = hx - 6;
  // The fan is carried: it trails the head by the profile's lag instead of moving with it.
  const fanY = hy + 6 + ctx.motion.lag;
  const fanR = 13 + st * 2;
  const arc: [number, number][] = [[fanX, fanY]];
  for (let i = 0; i <= 12; i++) {
    const ang = Math.PI * (1.06 - (i / 12) * 1.12);
    arc.push([fanX + Math.cos(ang) * fanR, fanY - Math.sin(ang) * fanR * 0.92]);
  }
  poly(g, arc, p.accent2);
  for (let i = 1; i < 6; i++) {
    const ang = Math.PI * (1.06 - (i / 6) * 1.12);
    thickLine(
      g,
      fanX,
      fanY,
      fanX + Math.cos(ang) * (fanR - 1),
      fanY - Math.sin(ang) * (fanR - 1) * 0.92,
      1,
      p.dark,
    );
  }
  // A lit rim so the fan separates from a dark background as well as from the body.
  for (let i = 1; i <= 12; i += 2) put(g, Math.round(arc[i][0]), Math.round(arc[i][1]), lighten(p.accent, 0.3));
  // Neck into a broad flat skull with a short muzzle: a fox under a fern.
  poly(g, [[38, cy - 2], [hx - 5, hy + 3], [hx + 3, hy + 6], [36, cy + 4]], p.body);
  ellipse(g, hx, hy, headR, headR - 2, p.body);
  poly(
    g,
    [
      [hx + headR - 3, hy - 2],
      [hx + headR + 6, hy + 1],
      [hx + headR + 5, hy + 5],
      [hx + headR - 3, hy + 5],
    ],
    p.body,
  );
  rect(g, hx + headR - 1, hy + 4, 6, 1, p.dark);
  put(g, hx + headR + 6, hy + 1, INK);
  // Eyes on the shared language: sclera, pupil, catchlight, a brow that clears the lid.
  const ex = hx - 3;
  const ey = hy - 2;
  rect(g, ex, ey, 4, 4, EYE_W);
  rect(g, ex + 2, ey, 2, 4, INK);
  put(g, ex, ey, '#ffffff');
  put(g, ex + 2, ey + 1, lighten(p.accent, 0.45));
  rect(g, ex - 1, ey - 2, 6, 1, mix(p.dark, p.body, 0.35));
  // Small upright ears in front of the frill, so the head keeps its own outline.
  for (const side of [-1, 1]) {
    const earX = side < 0 ? hx - 6 : hx + 3;
    poly(
      g,
      [
        [earX, hy - headR + 5],
        [earX + (side < 0 ? -2 : 3), hy - headR - 4],
        [earX + 4, hy - headR + 5],
      ],
      p.body,
    );
  }
  // A lit chest ember, and heavier shoulders on the last stage.
  if (feature === 1) poly(g, [[34, cy - 1], [32, cy + 5], [37, cy + 5]], p.accent);
  if (detail > 0) {
    for (let i = 0; i < 2 + st; i++) put(g, 20 + i * 7, cy - 9, p.accent2);
  }
}

function quad(ctx: Ctx): void {
  switch (ctx.form) {
    case 1:
      quadStag(ctx);
      break;
    case 2:
      quadBoar(ctx);
      break;
    case 3:
      quadDrake(ctx);
      break;
    case 4:
      quadArmored(ctx);
      break;
    case 5:
      quadFloof(ctx);
      break;
    case 6:
      quadFrill(ctx);
      break;
    default:
      quadBase(ctx);
  }
}

function bipedBase(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // The same growth rule as the quadrupeds: legs lengthen, the body broadens and
  // the head shrinks, so a first stage reads as a child and a third as an adult.
  const ground = 62;
  const rx = [11, 12, 14][st];
  const ry = [12, 13, 15][st];
  const headR = [13, 12, 10][st];
  const cy = 38 + bob;
  const bodyBottom = cy + ry - 2;
  const headCy = cy - 17;
  ctx.geo = { cx: 32, cy, rx, ry, hx: 32, hy: headCy, hr: headR, legTop: bodyBottom - 3, ground };

  // Legs and feet.
  const stride = ctx.motion.stride;
  limb(g, p, 25 - stride, bodyBottom - 3, 7, ground - bodyBottom + 3, 'plantigrade', 1);
  limb(g, p, 35 + stride, bodyBottom - 3, 7, ground - bodyBottom + 3, 'plantigrade', 1);
  // Body and belly. A hunched frame: shoulders rolled forward and the chest ahead of the hips,
  // which is what every generic biped was missing while it stood on an ellipse.
  torsoColumn(g, p, 32, cy, rx, ry, 'hunch', 0.34);
  // Arms: one continuous limb from shoulder to paw. A limb plus a separate ball
  // hand reads as a floating ball at battle size, so the paw is part of the same
  // shape and only the shading separates it.
  const armLen = [9, 11, 14][st];
  const armW = [4, 5, 6][st];
  for (const side of [-1, 1]) {
    const ax = side < 0 ? 32 - rx + 1 : 32 + rx - armW - 1;
    const ay = cy - ry + 4;
    const px = ax + (side < 0 ? -1 : armW + 1);
    poly(
      g,
      [
        [ax, ay],
        [ax + armW, ay],
        [ax + armW + (side < 0 ? -1 : 1), ay + armLen],
        [px + (side < 0 ? 2 : -2) - armW + armW, ay + armLen + 3 + st],
        [px + (side < 0 ? -1 : 1), ay + armLen + 3 + st],
        [ax + (side < 0 ? -1 : 1), ay + armLen - 2],
      ],
      p.body,
    );
    rect(g, ax + (side < 0 ? 0 : armW - 2), ay, 2, armLen - 1, p.dark);
  }
  // Head on a short neck.
  rect(g, 30, headCy + headR - 2, 5, 4, p.body);
  ellipse(g, 32, headCy, headR, headR - 2, p.body);
  ellipse(g, 32, headCy + 4, headR - 5, 4, p.belly);
  // Muzzle and the friendly face: round eyes with whites, a cheek on each side and a
  // small smile. This is the "creature" language, and no specialised plan uses it.
  rect(g, 29, headCy + 3, 7, 4, p.body);
  put(g, 32 - headR + 2, headCy + 4, p.accent);
  put(g, 32 + headR - 3, headCy + 4, p.accent);
  put(g, 31, headCy + 7, INK);
  put(g, 33, headCy + 7, INK);
  put(g, 32, headCy + 6, INK);
  const eyeW = headR > 11 ? 5 : 4;
  eyes(g, 32 - headR + 3, 32 + headR - 3 - eyeW, headCy - 2, eyeW, eyeW + 1, eyeIris(p));
  rect(g, 32 - headR + 3, headCy - 3, eyeW, 1, p.dark);
  rect(g, 32 + headR - 3 - eyeW, headCy - 3, eyeW, 1, p.dark);
  if (detail > 0 || feature === 0) ears(ctx, 32, headCy - headR + 3, ctx.type === 'Verdant', headR > 11 ? 1.1 : 0.95);
  if (detail > 1 || (detail > 0 && feature === 1)) horn(ctx, 32, headCy - headR - 2);
  if (detail === 0 && feature === 2) {
    poly(g, [[32, headCy - headR - 1], [28, headCy - headR + 5], [36, headCy - headR + 5]], p.accent);
  }
  // Chest spike.
  if (detail > 0) poly(g, [[32, cy - 4], [29, cy + 3], [35, cy + 3]], p.accent);
  if (detail === 0 && feature === 1) {
    rect(g, 32 - rx - 1, cy - 5, 3, 8, p.accent2);
    rect(g, 32 + rx - 2, cy - 5, 3, 8, p.accent2);
  }
}

/**
 * A tapered limb segment: a quad from one joint to the next, with its own width at
 * each end. Plans place the joints; nothing here guesses anatomy, and an arm can be
 * thick at the shoulder and thin at the wrist without a second ellipse.
 */
function taperedLimb(
  g: Grid,
  p: Pal,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  aw: number,
  bw: number,
  col: string,
): void {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  poly(
    g,
    [
      [ax + nx * (aw / 2), ay + ny * (aw / 2)],
      [bx + nx * (bw / 2), by + ny * (bw / 2)],
      [bx - nx * (bw / 2), by - ny * (bw / 2)],
      [ax - nx * (aw / 2), ay - ny * (aw / 2)],
    ],
    col,
  );
  // The lit edge runs down the outside of the limb, which is what stops a thin
  // limb reading as a wire at battle size.
  put(g, ax + nx * (aw / 2), ay + ny * (aw / 2), p.light);
  put(g, ax + nx * (aw / 2 - 1), ay + ny * (aw / 2 - 1), p.light);
}

type HandKind = 'fist' | 'claw' | 'glove' | 'mitt' | 'hoof' | 'straw' | 'cuff';
type FootKind = 'slab' | 'hoof' | 'stake' | 'greave' | 'claw';

/** A jointed arm: upper segment, forearm and a hand that belongs to the arm. */
function jointedArm(
  g: Grid,
  p: Pal,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  wx: number,
  wy: number,
  w: number,
  hand: HandKind,
  col: string,
  fore: string = col,
): void {
  taperedLimb(g, p, sx, sy, ex, ey, w, w * 0.9, col);
  taperedLimb(g, p, ex, ey, wx, wy, w * 0.9, w * 0.8, fore);
  // One dark pixel in the crook is the whole difference between a joint and a tube.
  put(g, ex, ey, p.dark);
  put(g, ex + (wx > ex ? -1 : 1), ey, p.dark);
  if (hand === 'fist') {
    const half = Math.max(2, Math.round(w * 0.5));
    rect(g, wx - half, wy - half, half * 2, half * 2 - 1, col);
    rect(g, wx - half, wy - half, half * 2, 1, p.light);
    rect(g, wx - half, wy + half - 2, half * 2, 1, p.dark);
    put(g, wx, wy - 1, p.dark);
  } else if (hand === 'claw') {
    for (let i = 0; i < 3; i++) thickLine(g, wx, wy + i - 1, wx + 4, wy + i * 2 - 1, 1, p.light);
    put(g, wx + 2, wy - 2, p.dark);
  } else if (hand === 'glove') {
    poly(g, [[wx - 2, wy - 2], [wx + 2, wy - 2], [wx + 2, wy + 3], [wx - 2, wy + 3]], p.accent2);
    put(g, wx, wy + 1, p.dark);
  } else if (hand === 'hoof') {
    rect(g, wx - 2, wy - 1, 5, 3, p.dark);
    put(g, wx - 2, wy - 2, p.light);
  } else if (hand === 'straw') {
    for (let i = 0; i < 4; i++) thickLine(g, wx, wy, wx + (i - 1.5) * 3, wy + 3 - Math.abs(i - 1.5) * 2, 1, p.accent);
  } else if (hand === 'cuff') {
    ellipse(g, wx, wy, w * 0.9, w * 0.55, p.accent2);
    poly(g, [[wx - w * 0.9, wy], [wx + w * 0.9, wy], [wx, wy + w * 0.9]], p.accent2);
  } else {
    ellipse(g, wx, wy, w * 0.62, w * 0.58, col);
  }
}

/** A jointed leg: thigh, shin and a planted foot. */
function jointedLeg(
  g: Grid,
  p: Pal,
  hx: number,
  hy: number,
  kx: number,
  ky: number,
  fx: number,
  fy: number,
  w: number,
  col: string,
  foot: FootKind,
): void {
  taperedLimb(g, p, hx, hy, kx, ky, w + 1, w, col);
  taperedLimb(g, p, kx, ky, fx, fy, w, w * 0.82, col);
  put(g, kx, ky, p.dark);
  put(g, kx + 1, ky, p.dark);
  if (foot === 'slab') {
    rect(g, fx - 3, fy - 1, 7, 3, p.dark);
    rect(g, fx - 3, fy, 7, 1, p.body);
  } else if (foot === 'hoof') {
    rect(g, fx - 2, fy - 1, 5, 3, p.dark);
    put(g, fx, fy - 2, p.light);
  } else if (foot === 'stake') {
    poly(g, [[fx - 2, fy - 2], [fx + 2, fy - 2], [fx, fy + 3]], p.accent2);
  } else if (foot === 'greave') {
    rect(g, fx - 3, fy - 2, 7, 3, p.accent2);
    rect(g, fx - 3, fy + 1, 6, 1, p.dark);
  } else {
    for (let i = 0; i < 3; i++) thickLine(g, fx, fy, fx - 3 + i * 3, fy + 3, 1, p.light);
  }
}

function bipedGolem(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A boulder construct. The outline is the species: square shoulders wider than
  // the hips, a wedge head with no neck, and forearms ending in knuckles beside the
  // waist. Nothing above the knees is round, which is what tells it apart from the
  // generic biped and from the brute at battle size.
  const shoulder = 10 + st * 2;
  const hip = 6 + st;
  const top = 26 - st + bob;
  const waist = 45 + st * 2;
  const headY = top - 11;
  const fistY = waist + 1;

  // Legs: columns with a knee notch and slab feet.
  for (const side of [-1, 1]) {
    jointedLeg(
      g,
      p,
      32 + side * (hip - 1),
      waist - 2,
      32 + side * hip,
      waist + 8,
      32 + side * hip,
      60,
      5 + st,
      p.body,
      'slab',
    );
  }
  // Torso: a hard-edged trapezoid, lit from the left, shadowed down the right.
  // A tapered slab: broad at the shoulders, narrower at the waist, from an authored contour.
  torsoColumn(g, p, 32, (top + waist) / 2, shoulder, (waist - top) / 2, 'upright', 0.1, hip / shoulder);
  rect(g, 32 + hip - 3, top + 2, 3, waist - top - 2, p.dark);
  rect(g, 32 - shoulder + 1, top + 1, 3, 9, p.light);
  // Waist band: two bands of a different rock, so the torso is not one flat slab.
  rect(g, 32 - hip - 1, waist - 4, hip * 2 + 2, 3, p.accent2);
  rect(g, 32 - hip - 1, waist - 4, hip * 2 + 2, 1, lighten(p.accent2, 0.22));
  // Shoulders: stepped blocks, the golem's loudest silhouette feature.
  for (const side of [-1, 1]) {
    const bx = 32 + side * shoulder - (side < 0 ? 5 : 0);
    rect(g, bx, top - 4, 5, 6, p.accent2);
    rect(g, bx + (side < 0 ? 1 : 0), top - 6 - st, 4, 3, p.accent2);
    put(g, bx + (side < 0 ? 1 : 4), top - 4, lighten(p.accent2, 0.3));
  }
  // Arms: shoulder into a slab forearm, fists beside the waist.
  for (const side of [-1, 1]) {
    const sx = 32 + side * (shoulder - 1);
    const ex = 32 + side * (shoulder + 2);
    const wx = 32 + side * (hip + 3);
    jointedArm(g, p, sx, top + 3, ex, top + 9 + st * 2, wx, fistY, 4 + st, 'fist', p.body, p.accent2);
  }
  // Head: a wedge sunk between the shoulders, glowing slit eyes under a brow slab.
  poly(g, [[32 - 8, headY + 10], [32 - 6, headY], [32 + 6, headY], [32 + 8, headY + 10]], p.body);
  // Face: two machined lenses under a brow that overhangs them, and no mouth — the
  // "mouth" is a seam with two crack ticks, because this is a stone with a light in it.
  rect(g, 32 - 7, headY + 1, 14, 2, p.accent2);
  rect(g, 32 - 8, headY + 3, 16, 2, p.dark);
  faceEye(g, p, 'lens', 32 - 6, headY + 6, 4, 2);
  faceEye(g, p, 'lens', 32 + 2, headY + 6, 4, 2);
  rect(g, 32 - 4, headY + 9, 9, 1, INK);
  put(g, 32 - 6, headY + 8, p.dark);
  put(g, 32 + 5, headY + 10, p.dark);
  // A core between the shoulder blades and cracks that spread from it.
  poly(g, [[32, top + 8], [28, top + 14], [36, top + 14]], p.accent);
  put(g, 32, top + 11, lighten(p.accent, 0.4));
  if (detail > 0) {
    thickLine(g, 30, top + 14, 26, top + 22, 1, p.dark);
    thickLine(g, 34, top + 14, 38, top + 20, 1, p.dark);
  }
  if (feature === 2) {
    // Moss on the shoulder of a stone that has been standing a long time.
    for (let i = 0; i < 3; i++) put(g, 32 - shoulder + 2 + i, top - 1, p.belly);
  }
}

function bipedKnight(ctx: Ctx): void {
  const { g, p, bob, detail, feature, signature } = ctx;
  const st = ctx.evoStage;
  // An armoured sentinel: tall, narrow-waisted, symmetrical, every mass a plate.
  // Where the golem is wide and blunt, this is narrow and vertical, and the helm is
  // the only pointed thing on the field.
  const waist = 41;
  const top = 26 + bob;
  const helmY = 15 - st + bob;
  // Legs: thigh inside a greave, knee cop, pointed sabaton.
  for (const side of [-1, 1]) {
    jointedLeg(g, p, 32 + side * 4, waist - 1, 32 + side * 5, waist + 8, 32 + side * 5, 60, 4, p.body, 'greave');
    ellipse(g, 32 + side * 5, waist + 8, 3, 2, p.accent2);
  }
  // Fauld: overlapping skirt plates over the hips.
  for (let i = 0; i < 3; i++) {
    poly(
      g,
      [[32 - 8 + i, waist - 4], [32 + 8 - i, waist - 4], [32 + 6 - i, waist + 3], [32 - 6 + i, waist + 3]],
      i % 2 ? p.accent2 : p.body,
    );
  }
  // Breastplate with a V waist, lit on the left, edged on the right.
  // Breastplate: a tapered chest contour with a V at the waist, not a five-point trapezoid.
  torsoColumn(g, p, 32, (top + waist) / 2, 8, (waist - top) / 2, 'upright', 0.16, 0.78);
  poly(g, [[32 - 6, top + 2], [32, top + 2], [32, waist - 7], [32 - 4, waist - 5]], p.light);
  rect(g, 32 + 3, top + 1, 5, waist - top - 6, p.accent2);
  rect(g, 31, top + 3, 2, waist - top - 4, p.accent);
  // Pauldrons: two stacked plates each side, a spike at the last stage.
  for (const side of [-1, 1]) {
    ellipse(g, 32 + side * 8, top - 1, 4, 3, p.accent2);
    ellipse(g, 32 + side * 9, top + 2, 3, 2, p.body);
    put(g, 32 + side * 10, top - 2, lighten(p.accent2, 0.3));
    if (st >= 2) poly(g, [[32 + side * 12, top - 2], [32 + side * 15, top - 7], [32 + side * 13, top + 1]], p.accent);
  }
  // Arms: vambrace forearms, gauntlets.
  for (const side of [-1, 1]) {
    jointedArm(g, p, 32 + side * 8, top + 3, 32 + side * 11, top + 11, 32 + side * 11, top + 18, 4, 'glove', p.body, p.accent2);
  }
  // Helm: a bell with a breathing slit, a crest and a plume on the last stage.
  poly(
    g,
    [[32 - 6, helmY + 8], [32 - 7, helmY - 2], [32 - 3, helmY - 6], [32 + 3, helmY - 6], [32 + 7, helmY - 2], [32 + 6, helmY + 8]],
    p.accent2,
  );
  // Face: one visor slit, split by a nasal bar, with two glints behind it. A helm has
  // no mouth and no cheeks; the whole face is the gap in the steel.
  rect(g, 32 - 5, helmY + 1, 10, 3, INK);
  rect(g, 32 - 5, helmY + 1, 10, 1, p.accent2);
  faceEye(g, p, 'pinprick', 32 - 3, helmY + 2, 1, 1);
  faceEye(g, p, 'pinprick', 32 + 2, helmY + 2, 1, 1);
  rect(g, 31, helmY + 1, 2, 3, p.body);
  rect(g, 31, helmY - 3, 2, 4, p.accent);
  rect(g, 32 - 4, helmY - 5, 8, 2, p.accent);
  if (st >= 1) {
    poly(g, [[32, helmY - 5], [29, helmY - 11], [32, helmY - 9], [35, helmY - 11]], p.accent);
    put(g, 32, helmY - 8, lighten(p.accent, 0.4));
  }
  if (signature === 1) {
    // A tower shield on the near arm.
    poly(g, [[32 - 16, helmY + 10], [32 - 11, helmY + 7], [32 - 11, helmY + 24], [32 - 16, helmY + 21]], p.accent2);
    rect(g, 32 - 15, helmY + 11, 3, 8, p.accent);
  } else if (signature === 2 && detail > 0) {
    // A cape behind the shoulder line, drawn here so it stays inside the frame.
    poly(g, [[32 + 6, top + 2], [32 + 13, top + 16], [32 + 10, waist + 6], [32 + 4, waist + 2]], p.dark);
  }
  if (feature === 1) rect(g, 32 - 2, waist - 3, 4, 3, p.accent);
}

function bipedScarecrow(ctx: Ctx): void {
  const { g, p, bob, detail, feature, signature } = ctx;
  const st = ctx.evoStage;
  // A field effigy: a cross of poles, a burlap sack, straw at every joint. The
  // horizontal crossbar is the one silhouette on the field that is wider than it is
  // tall, so it cannot be confused with any other biped.
  const armY = 28 - st + bob;
  const armLen = 14 + st * 4;
  const sackTop = 23 - st + bob;
  const sackBottom = 43 + st;
  const headY = 14 - st + bob;

  // Stake legs, bowed slightly outward, with knotted knees.
  for (const side of [-1, 1]) {
    jointedLeg(g, p, 32 + side * 4, sackBottom - 2, 32 + side * 5, sackBottom + 8, 32 + side * 6, 60, 3, p.body, 'stake');
    put(g, 32 + side * 5, sackBottom + 8, p.dark);
  }
  // Burlap torso: narrow at the shoulders, tied at the waist, ragged at the hem.
  // A sack that hangs over its own stake: narrow at the shoulders, sagging wide at the hem.
  torsoColumn(g, p, 32, (sackTop + sackBottom) / 2, 7.5, (sackBottom - sackTop) / 2, 'slouch', 0.12, 1.25);
  // The hem is still ragged: five points of burlap below the contour.
  for (let i = 0; i < 5; i++) {
    const x = 24 + i * 4;
    poly(g, [[x, sackBottom - 2], [x + 2, sackBottom + 2], [x + 4, sackBottom - 2]], p.body);
  }
  rect(g, 32 - 7, armY - 4, 3, 12, p.light);
  // Stitches down the seam and a patch on the chest.
  for (let i = 0; i < 4; i++) put(g, 32, sackTop + 3 + i * 4, p.dark);
  rect(g, 27, sackTop + 8, 5, 4, p.accent2);
  put(g, 30, sackTop + 12, lighten(p.accent2, 0.3));
  // Rope belt.
  rect(g, 32 - 9, sackBottom - 8, 18, 2, p.accent2);
  put(g, 32 - 10, sackBottom - 7, p.accent);
  put(g, 32 + 9, sackBottom - 8, p.accent);
  // The crossbar: a pole through the shoulders, straw hanging off both ends.
  rect(g, 32 - armLen, armY + ctx.motion.lag, armLen * 2, 3, p.body);
  rect(g, 32 - armLen, armY + 2, armLen * 2, 1, p.dark);
  for (const side of [-1, 1]) {
    const tx = 32 + side * armLen;
    rect(g, tx - (side < 0 ? 2 : 0), armY - 1, 3, 5, p.accent2);
    for (let i = 0; i < 4; i++) {
      thickLine(g, tx, armY + 4, tx + side * (2 + i * 2), armY + 8 + (i % 2) * 3, 1, p.accent);
    }
  }
  // The head, with four hats so the line has four faces: acorn cap, field hat,
  // tall hat and a stitched hood.
  ellipse(g, 32, headY, 7, 7, p.body);
  ellipse(g, 32, headY + 3, 5, 4, p.accent2);
  // Acorny and Stalklet are both sprout children on this plan and used to be the same figure in two
  // greens. They now differ where the eye lands first: Acorny grows a wide pair of side leaves that
  // broaden the head and the silhouette; Stalklet grows one tall bare stalk, which makes it narrow
  // and high. Both are carried on the head, so they move with the body instead of floating.
  if (ctx.name === 'Acorny') {
    poly(g, [[23, headY - 2], [14, headY - 6], [19, headY + 1]], p.light);
    poly(g, [[41, headY - 2], [50, headY - 7], [45, headY + 1]], p.accent);
    ellipse(g, 32, headY - 6, 9, 4, p.accent2);
  } else if (ctx.name === 'Stalklet') {
    rect(g, 31, headY - 18, 2, 12, p.body);
    poly(g, [[31, headY - 14], [24, headY - 17], [26, headY - 10]], p.light);
    poly(g, [[33, headY - 16], [40, headY - 19], [38, headY - 12]], p.accent);
  }
  if (signature === 0) {
    const cap = mix(p.accent2, '#6b4a2a', 0.6);
    ellipse(g, 32, headY - 5, 9, 5, cap);
    rect(g, 23, headY - 5, 18, 2, darken(cap, 0.18));
    rect(g, 31, headY - 11, 2, 5, darken(cap, 0.3));
    put(g, 28, headY - 8, lighten(cap, 0.2));
  } else if (signature === 1) {
    ellipse(g, 32, headY - 5, 11, 3, p.accent2);
    ellipse(g, 32, headY - 8, 6, 4, p.accent2);
    rect(g, 31, headY - 13, 2, 6, p.dark);
    put(g, 34, headY - 10, p.light);
  } else if (signature === 2) {
    poly(g, [[25, headY - 4], [29, headY - 14], [35, headY - 14], [39, headY - 4]], p.accent2);
    rect(g, 28, headY - 15, 8, 2, p.dark);
  } else {
    for (let i = 0; i < 4; i++) rect(g, 26 + i * 4, headY - 6, 1, 6, p.accent2);
    rect(g, 24, headY - 7, 16, 3, p.accent2);
    rect(g, 30, headY - 10, 4, 3, p.dark);
  }
  // Face: two sewn buttons, one a pixel lower than the other, and a stitched grin.
  // Nothing on this plan is symmetrical, which is the whole tell.
  faceEye(g, p, 'button', 28, headY - 1, 3, 3);
  faceEye(g, p, 'button', 34, headY, 3, 3);
  stitchedMouth(g, p, 32, headY + 4, 3, 1);
  put(g, 26, headY + 5, p.accent);
  put(g, 38, headY + 6, p.accent);
  if (detail > 0) {
    // Crows take the straw; a few loose stalks stuck in the hem.
    thickLine(g, 32 - 7, sackBottom, 32 - 10, sackBottom + 5, 1, p.accent);
    thickLine(g, 32 + 7, sackBottom, 32 + 11, sackBottom + 4, 1, p.accent);
  }
  if (feature === 2) put(g, 32 + 3, armY - 2, p.accent);
}

function bipedBrute(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A hunched brute: the shoulder mass is the animal, the head sits low and forward
  // under it, and the arms are longer than the legs. At the last stage the knuckles
  // rest on the ground, which no other biped does.
  const shoulder = 12 + st * 2;
  const top = 27 + bob;
  const hip = 9 + st;
  const waist = 47 + st;
  const headY = top - 6;
  const knuckle = [49, 55, 60][st];

  for (const side of [-1, 1]) {
    jointedLeg(g, p, 32 + side * (hip - 2), waist - 1, 32 + side * (hip + 1), waist + 6, 32 + side * (hip + 1), 60, 6, p.body, 'hoof');
  }
  // Torso: a hunched mass with the shoulder hump built into the contour, belly slung low.
  torsoColumn(g, p, 32, (top + 3 + waist) / 2, shoulder - 1, (waist - top - 3) / 2, 'hunch', 0.3, hip / shoulder);
  ellipse(g, 32, top + 2, shoulder - 5, 4, p.light);
  rect(g, 32 + hip - 3, top + 6, 3, waist - top - 8, p.dark);
  // Head: small, low, set forward of the chest, with tusks and a heavy brow.
  ellipse(g, 32, headY + 5, 8, 7, p.body);
  rect(g, 25, headY + 1, 15, 2, p.accent2);
  ellipse(g, 32, headY + 8, 6, 3, p.belly);
  for (const side of [-1, 1]) {
    poly(g, [[32 + side * 3, headY + 8], [32 + side * 6, headY + 13], [32 + side * 4, headY + 8]], p.light);
  }
  // Face: deep sockets under a heavy brow, a wide jaw line with a lip. The tusks
  // above sit outside the mouth, which is what makes it a brute and not a bear.
  rect(g, 27, headY + 1, 11, 1, p.dark);
  faceEye(g, p, 'socket', 27, headY + 4, 3, 3);
  faceEye(g, p, 'socket', 34, headY + 4, 3, 3);
  jawLine(g, p, 28, 36, headY + 9, true);
  // Arms: outside the torso, elbows out, knuckles low.
  for (const side of [-1, 1]) {
    const sx = 32 + side * (shoulder - 2);
    const ex = 32 + side * (shoulder + 4);
    jointedArm(g, p, sx, top + 5, ex, top + 14, 32 + side * (shoulder + 2), knuckle, 5 + st, 'fist', p.body, p.dark);
  }
  // Shoulder spikes at the last stage; a scar down the chest earlier.
  if (st >= 2) {
    for (const side of [-1, 1]) {
      poly(g, [[32 + side * (shoulder - 4), top + 1], [32 + side * (shoulder - 1), top - 7], [32 + side * (shoulder + 1), top + 2]], p.accent2);
    }
  }
  if (detail > 0) {
    thickLine(g, 32 - 4, top + 12, 32 + 1, top + 16, 1, p.dark);
    thickLine(g, 32 - 4, top + 16, 32 + 2, top + 19, 1, p.dark);
  }
  if (feature === 1) rect(g, 30, waist - 9, 5, 2, p.accent);
}

function bipedHooded(ctx: Ctx): void {
  const { g, p, bob, detail, signature } = ctx;
  const st = ctx.evoStage;
  // A robed figure: no visible legs, a long tapering cone of cloth, wide bell
  // sleeves and a hood with a void where a face should be. The cone is the
  // silhouette; the ornaments hang off it.
  const top = 20 - st + bob;
  const hem = 60;
  const halfTop = 7 + st;
  const halfHem = 11 + st * 2;
  const headY = top - 2;

  // Robe: a slouched cone — it hangs forward over its own hem instead of standing straight —
  // with the ragged hem kept as points below the contour.
  // Narrower than the wraith's cloak on purpose: a hooded biped is a tall cone, and a robe as wide
  // as the blob wraith's shroud made the two silhouettes interchangeable at the audit.
  torsoColumn(g, p, 32, (top + hem) / 2, halfHem * 0.82, (hem - top) / 2, 'slouch', 0.08, 1.05);
  // The points start *inside* the hem and stay within the narrower contour: a point hung past
  // the robe's own edge is a detached fragment (the connectivity sweep caught the outer one).
  for (const [x, dy] of [
    [-halfHem * 0.6, 0],
    [-4, -2],
    [0, 1],
    [4, -2],
    [halfHem * 0.6, 0],
  ] as [number, number][]) {
    poly(g, [[32 + x - 2, hem - 6], [32 + x, hem + dy], [32 + x + 2, hem - 6]], p.body);
  }
  // The lit fold down the left and a dark fold down the right.
  poly(g, [[32 - halfTop + 1, top + 2], [32 - 2, top + 2], [32 - 2, hem - 8], [32 - halfHem + 3, hem - 8]], p.light);
  poly(g, [[32 + 3, top + 3], [32 + halfTop - 1, top + 2], [32 + halfHem - 3, hem - 8], [32 + 3, hem - 9]], p.dark);
  // Sleeves: tapered to a bell cuff, hanging past the waist.
  for (const side of [-1, 1]) {
    jointedArm(g, p, 32 + side * (halfTop - 1), top + 4, 32 + side * (halfHem + 1), top + 12, 32 + side * (halfHem + 2), top + 20, 6, 'cuff', p.body);
  }
  // Hood: a pointed cowl over a void.
  poly(
    g,
    [[32 - 10, top + 2], [32 - 8, headY - 5], [32, headY - 8 - st], [32 + 8, headY - 5], [32 + 10, top + 2]],
    p.body,
  );
  ellipse(g, 32, top - 1, 7, 7, INK);
  ellipse(g, 33, top + 1, 5, 5, '#05070c');
  // A fold of cloth across the opening, so the void has depth to it.
  poly(g, [[32 - 5, top - 3], [32 + 5, top - 3], [32 + 3, top + 1], [32 - 3, top + 1]], '#03050a');
  // Face: no eyes, no mouth, no brow — two pinpricks of light deep in the dark. The
  // hood is the face, and anything more stops it being a void.
  faceEye(g, p, 'pinprick', 29, top - 2, 1, 1);
  faceEye(g, p, 'pinprick', 34, top - 1, 1, 1);

  // A rope belt once the robe is long enough to need one.
  if (st >= 1) {
    rect(g, 32 - halfHem + 3, top + 22, (halfHem - 3) * 2, 2, p.accent2);
    put(g, 32 - halfHem + 2, top + 24, p.accent);
  }
  if (signature === 0) {
    // A lantern keeper: hooked staff and a warm lure hung from it.
    rect(g, 32 - 16, top + 6, 2, 26, p.accent2);
    rect(g, 32 - 15, top + 7, 6, 2, p.accent2);
    thickLine(g, 32 - 10, top + 9, 32 - 10, top + 14, 1, p.dark);
    ellipse(g, 32 - 10, top + 18, 4, 4, p.accent);
    ellipse(g, 32 - 10, top + 18, 2, 2, lighten(p.accent, 0.5));
  } else if (signature === 1) {
    // An antlered seer: bare branches growing out of the cowl.
    thickLine(g, 27, top - 6, 19, top - 17, 2, p.accent2);
    thickLine(g, 37, top - 6, 45, top - 17, 2, p.accent2);
    thickLine(g, 23, top - 11, 17, top - 19, 1, p.light);
    thickLine(g, 41, top - 11, 47, top - 19, 1, p.light);
  } else {
    // A crowned wraith: an iron crown of five points and a sigil over the heart.
    for (let i = 0; i < 5; i++) {
      const x = 26 + i * 3;
      poly(g, [[x, top - 4], [x + 1.5, top - 10 - (i % 2) * 2], [x + 3, top - 4]], p.accent2);
    }
    rect(g, 25, top - 5, 15, 2, p.accent);
    poly(g, [[32, top + 12], [29, top + 18], [35, top + 18]], p.accent);
  }
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 28 + i * 4, top + 16, p.accent2);
  }
}

function biped(ctx: Ctx): void {
  switch (ctx.form) {
    case 1:
      bipedGolem(ctx);
      break;
    case 2:
      bipedKnight(ctx);
      break;
    case 3:
      bipedScarecrow(ctx);
      break;
    case 4:
      bipedBrute(ctx);
      break;
    case 5:
      bipedHooded(ctx);
      break;
    default:
      bipedBase(ctx);
  }
}

/**
 * A reptile head, shared by every serpent plan.
 *
 * The mouth is a *line*, not a slab: a lit snout above it, a jaw slab below it, and a
 * hinge pixel at the corner where the two meet. The jaw drops one pixel per stage, so
 * a hatchling's mouth is shut and an adult's is open with fangs hanging into the gap.
 * A wedge snout with a thick dark band under it reads as a beak; a line with a jaw
 * under it reads as a reptile.
 */
/**
 * How far the lower jaw hangs open, in design pixels.
 *
 * Pure and exported so a test and the animation sheet can assert the mouth actually
 * moves: the idle loop breathes 0,0,1,1,2,1,1,0 and a struck creature gapes.
 */
export function serpentJawGap(stage: number, frame: number, mood: CreatureMood): number {
  const st = Math.max(0, Math.min(2, stage));
  if (mood === 'hurt') return [3, 4, 5][st];
  return Math.min(3, [0, 1, 2][st] + [0, 0, 1, 1, 2, 1, 1, 0][((frame % 8) + 8) % 8]);
}

function serpentHead(ctx: Ctx, hx: number, hy: number, hr: number, len: number): void {
  const { g, p } = ctx;
  const st = ctx.evoStage;
  const tip = hx + len;
  const hingeX = hx - Math.round(hr * 0.45);
  const mouthY = hy + 3;
  // Two things move the jaw. The idle loop breathes it open and shut across the eight
  // frames, so the mouth is never a fixed wedge; a struck creature gapes wide. Before
  // v0.61 the drop was a constant per stage and looked like a drawn beak.
  const open = serpentJawGap(st, ctx.frame, ctx.mood);
  // Skull: flattened on top, widest at the hinge, jaw line low on the side.
  ellipse(g, hx, hy, hr + 1, hr - 3, p.body);
  rect(g, hx - hr + 1, hy - 2, hr * 2 - 2, 1, p.dark);
  // Snout: two rows, lit on top, running out to a blunt tip.
  rect(g, hx - 1, hy + 1, tip - hx, 2, p.body);
  rect(g, hx - 1, hy + 1, tip - hx, 1, p.light);
  // The mouth: one line from the hinge to the tip corner.
  rect(g, hingeX, mouthY, tip - hingeX - 1, 1, INK);
  // The throat, a tongue and then the lower jaw itself.
  if (open >= 2) {
    rect(g, hingeX + 1, mouthY + 1, tip - hingeX - 3, Math.min(open - 1, 4), p.accent2);
  }
  if (open >= 4) rect(g, hingeX + 3, mouthY + open - 1, Math.max(2, tip - hingeX - 8), 1, p.belly);
  rect(g, hingeX + 1, mouthY + 1, tip - hingeX - 3, 1 + open, p.body);
  rect(g, hingeX + 1, mouthY + 1, tip - hingeX - 3, 1, p.light);
  rect(g, hingeX + 1, mouthY + 1 + open, tip - hingeX - 3, 1, p.dark);
  put(g, hingeX, mouthY, INK);
  put(g, hingeX, mouthY + 1, p.dark);
  // Fangs hang from the top jaw into the gap, more of them every stage.
  put(g, tip - 4, mouthY + 1, EYE_W);
  if (st >= 1) put(g, tip - 7, mouthY + 1, EYE_W);
  if (st >= 2) {
    put(g, tip - 6, mouthY + 2, EYE_W);
    put(g, tip - 10, mouthY + 1, EYE_W);
  }
  put(g, tip - 3, hy + 2, INK);
  // Eyes on the side of the skull under a brow ridge: the reptile's slit.
  const eyeW = hr > 9 ? 4 : 3;
  rect(g, hx - 6, hy - 2, hr + 4, 1, p.dark);
  faceEye(g, p, 'slit', hx - 5, hy - 1, eyeW, 2);
  faceEye(g, p, 'slit', hx + 1, hy - 1, eyeW, 2);
}

function serpentBase(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A coiled cobra is *one* animal wound once round itself, not a stack of loops. The old plan
  // drew each coil as a separate horizontal trunk, one per stage, which is why an adult read as a
  // three-tier pagoda at play scale. This is a single spiral spine: it starts at a tail tip hooking
  // out of the bottom of the coil, winds inwards for one and a half to two and a half turns, and
  // continues up the same tube into the neck. The spine is sampled once and stamped once, so the
  // ridge, the shadowed underside and the taper are continuous from tail to jaw.
  // Turns end on a half-turn so the innermost point is the *top* of the coil: the neck rises from the
  // middle, which is the pose a resting cobra actually holds.
  // One animal wound round itself. Two constructions failed here before this one: separate
  // horizontal loops per stage (a three-tier pagoda) and a hollow rising helix (its far pass lay
  // across the hole as a dark bar, so the coil read as a mouth). What a coiled snake looks like
  // from the side is a *solid* disc of body with one continuous spiral line through it, so that is
  // what this draws: the trunk fills the disc, then the same spine is walked again a half pitch
  // inwards to score the seam between turns. Turns still end on a half turn, so the innermost point
  // is the top of the coil and the neck rises out of the middle of it.
  const turns = [1.25, 1.5, 1.75][st];
  const tube = [2.9, 3.1, 3.3][st];
  const R = [12, 13, 14][st];
  const rise = [1.6, 1.8, 2][st];
  const cx = [27, 27, 27][st];
  // The coil rests on the ground, so its lowest row does not breathe: the breath travels up into
  // the neck and the head, and the silhouette heaves with the pose's shear. Bobbing the whole pile
  // moved the ground line four pixels across the idle loop, which is a hovering coil.
  const cy = [52, 51, 50][st];
  // One open loop, and the neck crosses over it on the way to the head. Every construction that
  // filled the loop (stacked loops, an inward spiral, a solid disc) read as a pagoda, a sack or a
  // shell; what says "coiled snake" at forty pixels is the *hole* plus a body crossing in front of
  // it. The tube stays uniform — thinning the pass at the back put a two-tone bar over the hole.
  const flatten = 0.62;
  const rOuter = R + tube * 0.5;
  const headR = [10, 9, 8][st] + (ctx.build === 1 ? -1 : 0);
  const snout = 6 + st * 2 + (ctx.build === 1 ? 3 : 0);
  const headY = [23, 21, 19][st] + bob;
  ctx.geo = { cx, cy, rx: rOuter, ry: tube + 2, hx: 33, hy: headY, hr: headR, legTop: cy + 6, ground: 60 };

  const angleAt = (u: number): number => -Math.PI / 2 + turns * Math.PI * 2 * u;
  const pointAt = (u: number): [number, number] => {
    const th = angleAt(u);
    return [cx + Math.cos(th) * R, cy - Math.sin(th) * R * flatten - u * rise * turns];
  };

  const spine: [number, number][] = [];
  const thick: number[] = [];

  // Tail: out of the bottom of the outermost turn, hooking left and then lifting to a point. It
  // lags the coil, so the one part of a coiled animal that can trail still does.
  // The tail trails sideways, not downwards: it is the lowest ink on a coil, so a vertical trail
  // moved the ground line, while a lateral one keeps the hook's tip on its row and still flicks.
  const lagX = ctx.motion.lag;
  const tailRoot = pointAt(0);
  const hook: [number, number][] = [
    [tailRoot[0] - 6 + lagX, tailRoot[1] + 1],
    [tailRoot[0] - 10 + lagX * 1.5, tailRoot[1] - 2],
    [tailRoot[0] - 12 + lagX * 2, tailRoot[1] - 6],
  ];
  for (const [i, pt] of hook.entries()) {
    spine.push(pt);
    thick.push(1.1 + i * 0.7);
  }

  // The body: one continuous path, one tube call, wound from the tail inwards. Turns end on a half
  // turn, so the innermost point is the top of the coil and the neck leaves it there.
  const steps = 170 + st * 30;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    spine.push(pointAt(u));
    const swell = Math.min(1, u * 6);
    const taper = 1 - 0.1 * Math.max(0, u - 0.88) / 0.12;
    thick.push(Math.max(1.5, tube * (0.4 + 0.6 * swell) * taper));
  }

  // Neck: the same tube rising out of the middle of the coil into the jaw, so the last stretch of
  // the body carries the neck and head instead of parking them on the coil.
  const innerTop = spine[spine.length - 1];
  const bx = 33;
  const by = headY + headR * 0.75;
  const segs = 16 + st * 2;
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    // A deliberate S: out of the loop, across the top of it, then up under the hood. The crossing
    // is visible on purpose — that is the coil read at play scale.
    const x = innerTop[0] + (bx - innerTop[0]) * t + Math.sin(t * Math.PI) * 5;
    const y = innerTop[1] + (by - innerTop[1]) * t;
    spine.push([x, y]);
    thick.push(Math.max(2.2, tube * 1.05 * (1 - 0.16 * t)));
  }

  serpentTrunk(g, p, spine, thick, { scutes: false, ridge: true });

  if (ctx.build >= 2) {
    // Sand-cobra fins ride the tail hook: rooted on the tube, not floating beside it.
    for (let i = 0; i < 3; i++) {
      const [hx, hy] = hook[Math.min(hook.length - 1, i)];
      rect(g, hx - 2, hy - 2 - i, 4 - i, 2, i % 2 ? p.accent2 : p.belly);
    }
  }

  // Hood: what makes a cobra a cobra. A hatchling's is a small collar, an adult's is the full
  // spread; it is carried on the neck, so it rides the motion lag while the head leads.
  {
    const hy = headY + headR + ctx.motion.lag;
    const flare = [2, 5, 7][st] + (ctx.build === 2 ? 3 : ctx.build === 1 ? -2 : 0);
    poly(
      g,
      [[33, headY + 4], [33 - 6 - flare, hy], [33 - 5 - flare, hy + 7], [33, hy + 9], [33 + 5 + flare, hy + 7], [33 + 6 + flare, hy]],
      p.body,
    );
    poly(g, [[33, headY + 3], [25, hy], [27, hy + 5], [33, hy + 7], [39, hy + 5], [41, hy]], p.belly);
    // A rim of scale tips along the hood, which is what reads as a hood and not a bag.
    for (let i = 0; i < 4; i++) {
      const hx = 24 + i * 6;
      poly(g, [[hx, hy + 1], [hx + 2, hy + 6], [hx + 4, hy + 1]], p.accent2);
    }
  }

  // Head: one shared reptile head with a hinged jaw, longer snout every stage. Drawn after the
  // carried hood, so the draw order stays body → carried structure → head → face.
  serpentHead(ctx, 33, headY, headR, snout);

  // Crest and dorsal spines, keyed to stage so they build up. The stone cobra has no crest, which
  // is the other half of what tells it apart from the dune cobra. The spines are rooted on the
  // outer turn of the coil, at the angle where the rim is nearest the viewer.
  if ((detail > 0 || feature === 0) && ctx.build !== 1) {
    poly(g, [[33, headY - headR - 1], [29, headY - headR + 4], [37, headY - headR + 4]], p.accent);
    for (let i = 0; i < 2 + st; i++) {
      const a = Math.PI * (0.62 + i * 0.16);
      const rx = rOuter - tube * 0.35;
      const rx2 = cx + Math.cos(a) * rx;
      const ry2 = cy - Math.sin(a) * rx * flatten - 2;
      poly(g, [[rx2 - 2, ry2 + 1], [rx2 - 6, ry2 - 5], [rx2 + 1, ry2 - 3]], p.accent2);
    }
  }
  if (detail > 1) horn(ctx, 32, headY - headR + 1);
  if (feature === 1) {
    for (let i = 0; i < 3; i++) put(g, 46 + i, headY + 8 + i + bob, p.accent);
  }
}

function serpentDune(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A sand serpent that never coils: one long S lying on the floor with the head
  // raised at the far end. The lowest and widest serpent outline in the game, so a
  // dune serpent cannot be mistaken for one of the cobras.
  const thick = [4, 5, 6][st];
  const floor = 50 + bob;
  const segs = 26;
  const step = 44 / (segs - 1);
  // The same S, but as a trunk: banded belly scutes underneath and a lit ridge along the back,
  // so the sand serpent has a *body* and not a row of circles.
  const spine: [number, number][] = [];
  const trunkThick: number[] = [];
  for (let i = 0; i < segs; i++) {
    const t = i / (segs - 1);
    spine.push([6 + i * step, floor + Math.sin(t * 4.6) * (3 + st) - t * 3]);
    trunkThick.push(Math.max(2, thick * (1 - t * 0.6)));
  }
  serpentTrunk(g, p, spine, trunkThick);
  // Raised neck out of the last coil and a spade-shaped head.
  const headY = 16 + bob;
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    ellipse(g, 50 + t * 4, floor - 3 - t * (floor - 3 - headY - 6), thick - 1 - Math.round(t * 2), thick - 1 - Math.round(t * 2), p.body);
  }
  ctx.geo = { cx: 26, cy: floor, rx: 22, ry: thick, hx: 55, hy: headY, hr: 9, legTop: floor, ground: 58 };
  // A low crest behind the skull — not a plate over it, which read as a mushroom cap.
  for (let i = 0; i < 3; i++) {
    poly(g, [[47 + i * 3, headY - 2], [49 + i * 3, headY - 8 + i], [51 + i * 3, headY - 2]], p.accent2);
  }
  serpentHead(ctx, 54, headY, 8, 7);
  // A dorsal ridge of sand plates down the whole back.
  for (let i = 0; i < 5 + st; i++) {
    const t = 0.16 + i * 0.13;
    const x = 6 + t * 44;
    const y = floor + Math.sin(t * 4.6) * (3 + st) - t * 3;
    poly(g, [[x, y - thick], [x + 2, y - thick - 4 - st], [x + 4, y - thick]], p.accent2);
  }
  if (detail > 0) {
    for (let i = 0; i < 4; i++) put(g, 12 + i * 8, floor + 8 + (i % 2), p.accent);
  }
  if (feature === 1) rect(g, 8, floor - 2, 4, 2, p.accent2);
}

function serpentEel(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 42;
  // A long horizontal ribbon rather than a coil. It stops short of the head so
  // the skull sits on the neck instead of merging into the tail.
  // A rounded, tapering trunk instead of a 2 px ribbon: the eel was a striped rectangle.
  const spine: [number, number][] = [];
  const thick: number[] = [];
  for (let i = 0; i < 19; i++) {
    const t = i / 18;
    spine.push([6 + i * 2, cy + Math.round(Math.sin(i * 0.35) * 5) + bob]);
    thick.push(4.2 - t * 1.8);
  }
  serpentTrunk(g, p, spine, thick);
  for (let i = 0; i < 19; i += 5) {
    const x = 6 + i * 2;
    const y = cy + Math.round(Math.sin(i * 0.35) * 5) + bob;
    poly(g, [[x, y - 3], [x - 2, y - 9], [x + 4, y - 7]], p.accent2);
  }
  // Pectoral fin and tail fan.
  poly(g, [[18, cy + 3 + bob], [10, cy + 10 + bob], [24, cy + 7 + bob]], p.accent);
  poly(g, [[52, 43 + bob], [59, 36 + bob], [58, 52 + bob]], p.accent2);
  // Eel head, on a short neck: skull, jaw, brow.
  ellipse(g, 47, 36 + bob, 11, 9, p.body);
  rect(g, 41, 40 + bob, 8, 2, p.dark);
  for (let i = 0; i < 3; i++) rect(g, 38 + i * 2, 34 + bob, 1, 3, p.accent2);
  ellipse(g, 48, 38 + bob, 10, 8, p.body);
  ellipse(g, 50, 41 + bob, 7, 4, p.belly);
  rect(g, 54, 35 + bob, 8, 5, p.body);
  rect(g, 54, 39 + bob, 8, 1, INK);
  put(g, 61, 37 + bob, INK);
  eyes(g, 45, 53, 32 + bob, 4, 4, eyeIris(p));
  rect(g, 45, 31 + bob, 4, 1, p.dark);
  rect(g, 53, 31 + bob, 4, 1, p.dark);
  if (detail > 0) {
    for (let i = 0; i < 4; i++) put(g, 18 + i * 8, 34 + bob, p.accent);
  }
  if (feature === 1) {
    rect(g, 34, 32 + bob, 2, 3, p.accent2);
  }
}

function serpentWyrm(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  serpentBase(ctx);
  // Wings emerge from the coil; they are drawn after the body so the
  // silhouette reads even at battle size.
  for (const side of [-1, 1]) {
    const bx = side < 0 ? 25 : 39;
    const tipX = side < 0 ? 4 : 60;
    poly(
      g,
      [
        [bx, 28 + bob],
        [tipX, 9 + bob],
        [side < 0 ? 12 : 52, 37 + bob],
        [bx, 35 + bob],
      ],
      p.accent2,
    );
    poly(
      g,
      [[bx, 28 + bob], [side < 0 ? 15 : 49, 18 + bob], [side < 0 ? 21 : 43, 34 + bob]],
      p.accent,
    );
    poly(g, [[bx, 29 + bob], [side < 0 ? 10 : 54, 27 + bob], [side < 0 ? 16 : 48, 33 + bob]], p.light);
  }
  poly(g, [[32, 3 + bob], [27, 12 + bob], [36, 12 + bob]], p.accent);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 12 + i * 4, 30 + bob + i, p.light);
  }
  if (feature === 2) rect(g, 20, 46 + bob, 4, 2, p.belly);
}

function serpentVine(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  // A climbing segmented stem instead of a snake's coil.
  for (let i = 0; i < 9; i++) {
    const x = 28 + Math.round(Math.sin(i * 0.55) * 5);
    const y = 58 - i * 5;
    ellipse(g, x, y + bob, 8 - Math.floor(i / 5), 5, i % 2 ? p.body : p.light);
    if (i % 2 === 0) {
      poly(g, [[x - 6, y - 1 + bob], [x - 15, y - 7 + bob], [x - 10, y + 4 + bob]], p.accent);
    } else {
      poly(g, [[x + 6, y - 2 + bob], [x + 16, y - 8 + bob], [x + 11, y + 4 + bob]], p.accent2);
    }
  }
  // Head at the tip, surrounded by a leaf collar.
  ellipse(g, 32, 13 + bob, 10, 8, p.body);
  ellipse(g, 32, 16 + bob, 7, 4, p.belly);
  eyes(g, 27, 35, 9 + bob, 3, 4, eyeIris(p));
  rect(g, 30, 17 + bob, 4, 1, INK);
  poly(g, [[22, 10 + bob], [13, 3 + bob], [24, 3 + bob]], p.accent);
  poly(g, [[42, 10 + bob], [51, 3 + bob], [40, 3 + bob]], p.accent2);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 22 + i * 8, 24 + bob + i * 8, p.accent);
  }
  if (feature === 1) {
    rect(g, 31, 26 + bob, 2, 7, p.accent2);
  }
}

function serpentKraken(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 29;
  // Bulbous mantle and five spread tentacles: unmistakably not a snake.
  const arms: [number, number, number, number][] = [
    [22, 7, 5, 27],
    [27, 8, 13, 30],
    [32, 9, 30, 33],
    [37, 8, 47, 30],
    [42, 7, 59, 27],
  ];
  for (const [bx, by, tx, ty] of arms) {
    let px = bx;
    let py = cy + by;
    for (let j = 1; j <= 8; j++) {
      const f = j / 8;
      const nx = bx + (tx - bx) * f + Math.sin(f * 8 + bx) * 2;
      const ny = cy + by + (ty - by) * f;
      thickLine(g, px, py + bob, nx, ny + bob, 4, j % 3 === 0 ? p.light : p.body);
      px = nx;
      py = ny;
    }
    ellipse(g, tx, cy + ty + bob, 2, 3, p.accent);
  }
  // Mantle.
  ellipse(g, 32, cy + bob, 14, 13, p.body);
  ellipse(g, 32, cy + 3 + bob, 9, 7, p.belly);
 // Fins and crown.
  poly(g, [[20, cy - 2 + bob], [10, cy - 13 + bob], [23, cy - 8 + bob]], p.accent);
  poly(g, [[44, cy - 2 + bob], [54, cy - 13 + bob], [41, cy - 8 + bob]], p.accent2);
  poly(g, [[32, cy - 14 + bob], [28, cy - 23 + bob], [36, cy - 23 + bob]], p.light);
  // Big wet eyes.
  ellipse(g, 27, cy - 2 + bob, 5, 5, EYE_W);
  ellipse(g, 38, cy - 2 + bob, 5, 5, EYE_W);
  rect(g, 26, cy - 2 + bob, 3, 4, INK);
  rect(g, 37, cy - 2 + bob, 3, 4, INK);
  put(g, 28, cy - 3 + bob, EYE_W);
  put(g, 39, cy - 3 + bob, EYE_W);
  // Beak.
  poly(g, [[30, cy + 7 + bob], [32, cy + 11 + bob], [34, cy + 7 + bob]], p.accent);
  if (detail > 0) {
    for (let i = 0; i < 4; i++) put(g, 18 + i * 9, cy + 5 + bob, p.belly);
  }
  if (feature === 1) {
    rect(g, 30, cy + 12 + bob, 4, 2, p.accent2);
  }
}

function serpent(ctx: Ctx): void {
  switch (ctx.form) {
    case 1:
      serpentEel(ctx);
      break;
    case 2:
      serpentWyrm(ctx);
      break;
    case 3:
      serpentVine(ctx);
      break;
    case 4:
      serpentKraken(ctx);
      break;
    case 5:
      serpentDune(ctx);
      break;
    default:
      serpentBase(ctx);
  }
}

function avianBase(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A chick is a round body with a huge head; a grown bird has a longer body,
  // a wider wing and a beak that has grown into a proper bill.
  // Legs were a third of the body height, which made every songbird a wader. A shorter
  // tarsus under a deeper breast is what makes the flock look like songbirds.
  const ground = 57;
  const bodyR = [11, 12, 14][st];
  const cy = 34 + bob;
  const headR = [10, 9, 8][st];
  const headCy = cy - 14;
  // The form decides how the adult grows. Every stage-three bird used to spread an
  // 18 px wing and grow a long tail, which made five lines one fan with five palettes.
  const longWing = ctx.form === 4 || ctx.form === 5;
  // Birds on the same form still need their own body: the build knob sets the stance and
  // the wing span, which is what separates a manta-glider from a bat and one owl from the
  // other when both are the same stage of the same form.
  const spread = ctx.build === 1 ? 4 : ctx.build === 2 ? -3 : 0;
  const wing = [11, 14, 18][st] + (longWing ? 0 : -4) + (ctx.build === 1 ? 2 : ctx.build === 2 ? -3 : 0);
  const longTail = ctx.form === 2 || ctx.form === 4 || ctx.form === 5;
  ctx.geo = { cx: 32, cy, rx: bodyR, ry: bodyR, hx: 32, hy: headCy, hr: headR, legTop: cy + bodyR - 4, ground };
  // Legs.
  for (const lx of [28 - Math.round(spread / 2), 35 + Math.round(spread / 2)]) {
    avianFoot(g, p, lx, cy + bodyR - 4, ground, 2);
  }
  // The folded wing is drawn *before* the body: a fold drawn on top of the chest read as a
  // pale bib, because the feather tips were lying across the breast.
  wingFold(g, p, 32, cy + 1, bodyR - 1, -1, ctx.evoStage);
  // Breast and withers: the body is the bird's chest, not two circles.
  torsoMass(g, p, 32, cy, bodyR, bodyR - 1, 'breast', 0.4);
  // Wings: layered feathers, spread wider with each stage.
  for (const side of [-1, 1]) {
    const bx = side < 0 ? 32 - bodyR + 1 : 32 + bodyR - 1;
    poly(
      g,
      [
        [bx, cy - 6],
        [bx - side * wing, cy + 1],
        [bx - side * (wing - 5), cy + 9],
        [bx + side * 2, cy + 3],
      ],
      p.dark,
    );
    for (let i = 0; i < 3; i++) {
      const fx = bx - side * (3 + i * (wing / 4));
      poly(g, [[fx, cy], [fx - side * 5, cy + 6 + i * 2], [fx - side * 1, cy + 8 + i * 2]], i % 2 ? p.body : p.accent);
    }
  }
  // Head and bill.
  ellipse(g, 32, headCy, headR, headR - 1, p.body);
  const bill = 6 + st * 2;
  poly(g, [[32 + headR - 3, headCy - 1], [32 + headR + bill, headCy + 1], [32 + headR - 3, headCy + 4]], p.accent);
  rect(g, 32 + headR - 3, headCy + 1, bill, 1, INK);
  const eyeW = headR > 9 ? 4 : 3;
  eyes(g, 32 - 3, 32 + 3, headCy - 3, eyeW, eyeW + 1, eyeIris(p));
  rect(g, 32 - 3, headCy - 4, eyeW, 1, p.dark);
  rect(g, 32 + 3, headCy - 4, eyeW, 1, p.dark);
  // Crest: songbirds, owls and kites have one, the crow and the bat do not.
  if (ctx.form !== 2 && ctx.form !== 3 && (detail > 0 || feature === 0)) {
    poly(g, [[32, headCy - headR - 1], [29, headCy - headR - 7 - st], [35, headCy - headR - 3]], p.accent);
  }
  if (detail > 1 || (detail === 0 && feature === 1)) {
    poly(g, [[34, headCy - headR - 1], [40, headCy - headR - 8 - st], [40, headCy - headR + 1]], p.accent2);
  }
  if (feature === 2) {
    for (let i = 0; i < 3; i++) put(g, 44 + i, cy - 3 + i + bob, p.accent);
  }
  // Tail feathers grow with the body — but only on the birds whose form has a tail.
  const tail = longTail ? 4 + st * 3 : 1 + st;
  tailFan(g, p, 32 - bodyR + 2, cy + ctx.motion.lag, tail + 2, longTail ? 3 + st : 2);
}

function avianOwl(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 40;
  // Body and tucked wings.
  // Folded wings go behind the breast, then a deep chest in front of them.
  wingFold(g, p, 32, cy + 1 + bob, 13, -1, 1);
  wingFold(g, p, 32, cy + 1 + bob, 13, 1, 1);
  torsoMass(g, p, 32, cy + bob, 15, 13, 'breast', 0.34);
  for (const side of [-1, 1]) {
    const x = side < 0 ? 19 : 40;
    ellipse(g, x, cy + 1 + bob, 6, 9, p.dark);
    for (let i = 0; i < 3; i++) put(g, x - side * 1, cy - 4 + i * 5 + bob, p.accent2);
  }
  // Huge round head and ear tufts.
  ellipse(g, 32, cy - 15 + bob, 17, 15, p.body);
  ellipse(g, 32, cy - 11 + bob, 11, 8, p.belly);
  poly(g, [[17, cy - 20 + bob], [12, cy - 31 + bob], [22, cy - 24 + bob]], p.body);
  poly(g, [[47, cy - 20 + bob], [52, cy - 31 + bob], [42, cy - 24 + bob]], p.body);
  eyes(g, 23, 36, cy - 21 + bob, 6, 7, eyeIris(p));
  poly(g, [[30, cy - 13 + bob], [34, cy - 13 + bob], [32, cy - 8 + bob]], p.accent);
  rect(g, 31, cy - 13 + bob, 3, 1, INK);
  // Talons. These start inside the breast — an owl's body tapers at the flanks, so a leg
  // starting at the body's lowest line hangs off the animal (the connectivity sweep caught it).
  for (const lx of [26, 37]) {
    avianFoot(g, p, lx, cy + 6 + bob, cy + 20 + bob, 3);
  }
  if (detail > 1) {
    for (let i = 0; i < 3; i++) put(g, 18 + i * 5, cy + 2 + bob, p.accent);
  }
  if (feature === 1) {
    rect(g, 14, cy - 8 + bob, 3, 5, p.accent2);
  }
}

function avianCrow(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 39;
  // Long tail feathers behind the body.
  for (let i = 0; i < 4; i++) {
    poly(g, [[26, cy + 2 + bob], [10 - i * 2, cy + 8 + i * 3 + bob], [22, cy + 12 + bob]], i % 2 ? p.dark : p.body);
  }
  wingFold(g, p, 35, cy + 1 + bob, 11, -1, 2);
  torsoMass(g, p, 35, cy + bob, 12, 12, 'breast', 0.3);
  // Angular folded wing.
  poly(g, [[25, cy - 5 + bob], [18, cy + 9 + bob], [28, cy + 12 + bob], [34, cy + 2 + bob]], p.dark);
  for (let i = 0; i < 3; i++) put(g, 23 + i * 2, cy + 4 + i * 2 + bob, p.accent2);
  // Head, crest, and long beak.
  ellipse(g, 40, cy - 13 + bob, 10, 9, p.body);
  poly(g, [[39, cy - 16 + bob], [44, cy - 27 + bob], [47, cy - 16 + bob]], p.body);
  poly(g, [[47, cy - 14 + bob], [59, cy - 10 + bob], [47, cy - 8 + bob]], p.accent);
  rect(g, 48, cy - 10 + bob, 9, 1, INK);
  eyes(g, 37, 45, cy - 17 + bob, 3, 4, eyeIris(p));
  rect(g, 37, cy - 18 + bob, 3, 1, p.dark);
  rect(g, 45, cy - 18 + bob, 3, 1, p.dark);
  for (const lx of [31, 38]) {
    avianFoot(g, p, lx, cy + 10 + bob, cy + 21 + bob, 2);
  }
  if (detail > 0) poly(g, [[16, cy + 7 + bob], [6, cy + 14 + bob], [20, cy + 13 + bob]], p.accent2);
  if (feature === 2) put(g, 44, cy - 20 + bob, p.belly);
}

function avianBat(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 39;
  // Wide scalloped wings behind everything else.
  // Two bat species share this plan: one is a tall bat with a narrow wing, the other a wide one
  // with a shorter body. Span alone left them at 0.90, so the body aspect changes too.
  const tallBat = ctx.signature === 1;
  const span = tallBat ? 4 : 0;
  const tipY = cy - 3 + bob;
  for (const side of [-1, 1]) {
    poly(
      g,
      [
        [32, cy - 8 + bob],
        [side < 0 ? 2 - span : 62 + span, tipY],
        [side < 0 ? 8 : 56, cy + 10 + bob],
        [side < 0 ? 17 : 47, cy + 7 + bob],
        [side < 0 ? 13 : 51, cy + 17 + bob],
        [28, cy + 8 + bob],
      ],
      side < 0 ? p.dark : p.accent2,
    );
    for (let i = 0; i < 3; i++) {
      const x = side < 0 ? 10 + i * 6 : 48 - i * 6;
      put(g, x, cy + 4 + i * 3 + bob, p.accent);
    }
  }
  // A bat hangs from a slung torso: narrow shoulders, heavy hips. Two species share this plan,
  // so the signature picks between a shroud torso and a compressed upright one.
  torsoMass(g, p, 32, cy + 2 + bob, tallBat ? 8 : 12, tallBat ? 13 : 9, tallBat ? 'column' : 'drape', 0.3);
  // Ears and face.
  poly(g, [[24, cy - 9 + bob], [21, cy - 21 + bob], [30, cy - 12 + bob]], p.body);
  poly(g, [[40, cy - 9 + bob], [43, cy - 21 + bob], [34, cy - 12 + bob]], p.body);
  ellipse(g, 32, cy - 8 + bob, 10, 8, p.body);
  eyes(g, 27, 35, cy - 10 + bob, 3, 4, eyeIris(p));
  poly(g, [[29, cy - 3 + bob], [31, cy + 2 + bob], [32, cy - 3 + bob]], p.light);
  poly(g, [[33, cy - 3 + bob], [35, cy + 2 + bob], [36, cy - 3 + bob]], p.light);
  // Hooked feet with visible toes.
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 15 + i * 6, cy + 2 + i * 2 + bob, p.light);
  }
  if (feature === 1) rect(g, 30, cy + 7 + bob, 5, 1, INK);
}

function avianKite(ctx: Ctx): void {
  const { g, p, bob, detail, feature, signature } = ctx;
  const cy = 37;
  // Long swept wings and a forked tail.
  for (const side of [-1, 1]) {
    poly(
      g,
      [
        [32, cy - 4 + bob],
        [side < 0 ? 1 : 63, cy - 9 + bob],
        [side < 0 ? 10 : 54, cy + 5 + bob],
        [side < 0 ? 22 : 42, cy + 7 + bob],
      ],
      p.accent2,
    );
    poly(
      g,
      [[32, cy - 2 + bob], [side < 0 ? 8 : 56, cy - 4 + bob], [side < 0 ? 24 : 40, cy + 4 + bob]],
      p.accent,
    );
  }
  if (signature === 0) {
    // Two long ribbon streamers below the body.
    thickLine(g, 29, cy + 9 + bob, 17, 63, 4, p.accent);
    thickLine(g, 35, cy + 9 + bob, 47, 63, 4, p.accent2);
    ellipse(g, 17, 62, 3, 2, p.light);
    ellipse(g, 47, 62, 3, 2, p.light);
  } else if (signature === 2) {
    // Broad five-feather fan.
    for (let i = 0; i < 5; i++) {
      const tx = 13 + i * 9;
      const ty = 57 + (i % 2) * 5;
      poly(g, [[30, cy + 6 + bob], [tx, ty + bob], [tx + 4, ty + 2 + bob], [34, cy + 9 + bob]], i % 2 ? p.accent : p.light);
    }
  } else {
    poly(g, [[32, cy + 7 + bob], [23, cy + 20 + bob], [29, cy + 17 + bob], [32, cy + 23 + bob], [35, cy + 17 + bob], [41, cy + 20 + bob]], p.body);
    thickLine(g, 24, cy + 20 + bob, 20, 60 + bob, 3, p.accent2);
    thickLine(g, 40, cy + 20 + bob, 44, 60 + bob, 3, p.accent2);
  }
  torsoMass(g, p, 32, cy + 2 + bob, 9, 9, 'squat', 0.3);
  wingFold(g, p, 32, cy + 2 + bob, 8, 1, 1);
  ellipse(g, 32, cy - 9 + bob, 8, 7, p.body);
  poly(g, [[37, cy - 9 + bob], [45, cy - 7 + bob], [37, cy - 5 + bob]], p.accent);
  eyes(g, 28, 36, cy - 11 + bob, 3, 3, eyeIris(p));
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 12 + i * 6, cy - 3 + bob, p.light);
  }
  if (feature === 2) {
    rect(g, 31, cy + 9 + bob, 2, 5, p.accent2);
  }
}

function avianPhoenix(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 34;
  // Swept wings behind the body.
  for (const side of [-1, 1]) {
    poly(
      g,
      [[32, cy - 2 + bob], [side < 0 ? 5 : 59, cy - 9 + bob], [side < 0 ? 10 : 54, cy + 11 + bob], [32, cy + 7 + bob]],
      p.accent2,
    );
    poly(g, [[32, cy + bob], [side < 0 ? 13 : 51, cy - 1 + bob], [side < 0 ? 19 : 45, cy + 8 + bob]], p.accent);
    thickLine(g, 32, cy - 1 + bob, side < 0 ? 8 : 56, cy - 8 + bob, 3, p.light);
  }
  // Tall body and small head.
  torsoMass(g, p, 32, cy + 3 + bob, 10, 12, 'column', 0.34);
  wingFold(g, p, 32, cy + 3 + bob, 9, -1, 2);
  ellipse(g, 32, cy - 12 + bob, 8, 7, p.body);
  poly(g, [[38, cy - 12 + bob], [46, cy - 10 + bob], [38, cy - 8 + bob]], p.accent);
  eyes(g, 28, 36, cy - 14 + bob, 3, 3, eyeIris(p));
  // Broad crest feathers, drawn with enough width to keep their colour.
  thickLine(g, 29, cy - 17 + bob, 17, cy - 30 + bob, 4, p.accent);
  thickLine(g, 33, cy - 18 + bob, 35, cy - 31 + bob, 4, p.light);
  thickLine(g, 37, cy - 16 + bob, 48, cy - 25 + bob, 4, p.accent2);
  // Fan tail: five wide feathers below the body, drawn on top so the
  // silhouette survives the outline pass at battle scale.
  for (let i = 0; i < 5; i++) {
    const tx = 5 + i * 13;
    const ty = 56 + (i % 2) * 6;
    poly(
      g,
      [[28, cy + 8 + bob], [tx, ty + bob], [tx + 4, ty + 3 + bob], [36, cy + 11 + bob]],
      i % 2 ? p.accent : p.light,
    );
    thickLine(g, 32, cy + 10 + bob, tx + 2, ty - 2 + bob, 2, i % 2 ? p.light : p.accent);
    put(g, tx + 2, ty + 2 + bob, p.accent2);
  }
  // Legs sit in front of the fan.
  rect(g, 27, cy + 15 + bob, 2, 7, p.accent2);
  rect(g, 36, cy + 15 + bob, 2, 7, p.accent2);
  if (detail > 0) {
    for (let i = 0; i < 4; i++) put(g, 18 + i * 9, cy + 12 + (i % 2) * 4 + bob, p.belly);
  }
  if (feature === 1) put(g, 32, cy - 6 + bob, p.light);
}

function avian(ctx: Ctx): void {
  switch (ctx.form) {
    case 1:
      avianOwl(ctx);
      break;
    case 2:
      avianCrow(ctx);
      break;
    case 3:
      avianBat(ctx);
      break;
    case 4:
      avianKite(ctx);
      break;
    case 5:
      avianPhoenix(ctx);
      break;
    default:
      avianBase(ctx);
  }
}

function blobSlime(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const st = ctx.evoStage;
  // A puddle grows into a body: taller, heavier, and finally with arms.
  const cy = 42 + bob;
  // A low wide puddle and a tall standing jelly are different animals, not two palettes.
  const rx = [14, 17, 20][st] + (ctx.build === 1 ? 3 : ctx.build === 2 ? -3 : 0);
  const ry = [12, 14, 16][st] + (ctx.build === 1 ? -3 : ctx.build === 2 ? 4 : 0);
  ctx.geo = { cx: 32, cy, rx, ry, hx: 32, hy: cy - 4, hr: 5, legTop: cy + ry, ground: 62 };
  // Feet first, so the body sits on them.
  rect(g, 32 - rx + 3, cy + ry - 4, 6, 4, p.belly);
  rect(g, 32 + rx - 9, cy + ry - 4, 6, 4, p.belly);
  // Arms, only once the line has grown them.
  if (st >= 1) {
    for (const side of [-1, 1]) {
      const ax = side < 0 ? 32 - rx - 2 : 32 + rx - 2;
      ellipse(g, ax, cy + 2, 3 + st, 4 + st, p.body);
    }
  }
  // A pooled mass, not a circle: it hangs past its base to the right and creases there.
  torsoMass(g, p, 32, cy, rx, ry, 'slime', 0.32);
  // The face stays small on a big body and big on a small one.
  const eyeW = st === 0 ? 4 : 3;
  eyes(g, 32 - 7, 32 + 4, cy - ry / 2 + 1, eyeW, eyeW + 1, eyeIris(p));
  rect(g, 30, cy + 2, 1, 1, INK);
  rect(g, 31, cy + 3, 4, 1, INK);
  rect(g, 35, cy + 2, 1, 1, INK);
  put(g, 32 - rx + 2, cy + 2, p.accent);
  put(g, 32 + rx - 2, cy + 2, p.accent);
  if (detail > 0 || feature === 0) {
    rect(g, 31, cy - ry - 6, 2, 9, p.accent2);
    ellipse(g, 26, cy - ry - 8, 5, 3, p.accent);
    ellipse(g, 38, cy - ry - 8, 5, 3, p.accent);
  }
  if (feature === 1) {
    rect(g, 32 - rx - 1, cy - 2, 2, 9, p.accent);
    rect(g, 32 + rx - 1, cy - 2, 2, 9, p.accent);
  }
  if (detail > 1) {
    for (let i = 0; i < 4; i++) {
      const x = 32 - rx + 4 + i * 7;
      const y = cy - ry + 3 + (i % 2) * 4;
      rect(g, x, y, 3, 2, p.accent);
      put(g, x, y, lighten(p.accent, 0.35));
    }
  }
}

function blobMushroom(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  const capY = 33 + bob;
  // Feet and a short stem first, so the cap reads as a separate mass.
  rect(g, 23, 58, 6, 4, p.belly);
  rect(g, 35, 58, 6, 4, p.belly);
  // A stem with a waist under the cap instead of a second circle.
  torsoMass(g, p, 32, 51 + bob, 11, 11, 'column', 0.4);
  // Arms tucked against the stem.
  rect(g, 18, 49 + bob, 3, 8, p.dark);
  rect(g, 43, 49 + bob, 3, 8, p.dark);
  // Cap.
  ellipse(g, 32, capY, 24, 13, p.body);
  ellipse(g, 32, capY + 6, 20, 5, p.dark);
  ellipse(g, 30, capY - 3, 17, 7, p.light);
  // Gills under the brim.
  for (let x = 17; x <= 47; x += 4) rect(g, x, capY + 7, 1, 4, p.dark);
  // Spots: deliberately asymmetrical so two mushroom species do not match.
  const spots = detail > 0
    ? [[23, capY - 5, 4, 3], [38, capY - 7, 3, 4], [30, capY - 1, 2, 2], [42, capY + 1, 2, 2]]
    : [[25, capY - 4, 3, 3], [38, capY - 3, 3, 2], [31, capY + 2, 2, 2]];
  for (const [x, y, w, h] of spots) {
    ellipse(g, x, y, w, h, p.belly);
    put(g, x, y - 1, lighten(p.belly, 0.35));
  }
  eyes(g, 27, 37, 47 + bob, 3, 4, eyeIris(p));
  rect(g, 31, 54 + bob, 3, 1, INK);
  if (detail > 1) {
    put(g, 18, capY + 1, p.accent);
    put(g, 46, capY - 2, p.accent);
  }
}

function blobFlower(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  const cy = 35 + bob;
  const petals = detail > 0 ? 10 : 8;
  // Petal ring behind the face.
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
    const tipX = 32 + Math.cos(a) * 24;
    const tipY = cy + Math.sin(a) * 18;
    const b1X = 32 + Math.cos(a - 0.38) * 12;
    const b1Y = cy + Math.sin(a - 0.38) * 10;
    const b2X = 32 + Math.cos(a + 0.38) * 12;
    const b2Y = cy + Math.sin(a + 0.38) * 10;
    poly(g, [[b1X, b1Y], [tipX, tipY], [b2X, b2Y]], i % 2 ? p.light : p.accent);
    put(g, Math.round(tipX), Math.round(tipY - 1), lighten(p.accent, 0.35));
  }
  // Face disc.
  // Bottom-heavy: the flower head sits on a mass that sags to one side under the petals.
  torsoMass(g, p, 32, cy + 4, 14, 12, 'sag', 0.34);
  eyes(g, 26, 35, cy + 1, 3, 4, eyeIris(p));
  rect(g, 29, cy + 9, 1, 1, INK);
  rect(g, 30, cy + 10, 4, 1, INK);
  rect(g, 34, cy + 9, 1, 1, INK);
  // Stem, leaves and roots.
  rect(g, 30, cy + 14, 4, 10, p.body);
  poly(g, [[30, cy + 17], [16, cy + 14], [22, cy + 24]], p.accent2);
  poly(g, [[34, cy + 17], [47, cy + 12], [42, cy + 24]], p.body);
  // Root pads sit on the stem, not on the tile: at a fixed y they separate from the stem as soon as
  // the body breathes or flinches, which reads as two loose shoes under the flower.
  rect(g, 23, cy + 22, 5, 3, p.belly);
  rect(g, 35, cy + 22, 5, 3, p.belly);
  if (detail > 1) {
    for (let i = 0; i < petals; i += 2) {
      const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
      put(g, 32 + Math.round(Math.cos(a) * 19), cy + Math.round(Math.sin(a) * 14), p.accent2);
    }
  }
}

function blobJelly(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  const bellY = 29 + bob;
  // Bell.
  // A bell does not sag like a slime: broad shoulders, gathered skirt.
  torsoMass(g, p, 32, bellY, 20, 14, 'bell', 0.3);
  ellipse(g, 30, bellY - 4, 12, 6, p.light);
  rect(g, 12, bellY + 11, 41, 3, p.body);
  // Tentacles, each a short wavy strand so the silhouette stays airy.
  for (let i = 0; i < (detail > 0 ? 6 : 4); i++) {
    const baseX = 18 + i * 5;
    for (let y = bellY + 13, step = 0; y < 62; y += 3, step++) {
      const x = baseX + Math.round(Math.sin(step * 0.9 + i) * 2);
      rect(g, x, y, 2, 3, i % 2 ? p.accent2 : p.body);
      if (step === 0) put(g, x, y, p.light);
    }
  }
  // Face sits on the bell, not below it.
  eyes(g, 25, 35, bellY - 4, 3, 4, eyeIris(p));
  rect(g, 30, bellY + 4, 5, 1, INK);
  put(g, 24, bellY + 2, p.accent);
  put(g, 40, bellY + 2, p.accent);
  if (detail > 1) {
    for (let x = 20; x <= 44; x += 8) put(g, x, bellY + 7, p.belly);
  }
}

function blobCrystal(ctx: Ctx): void {
  const { g, p, bob, detail, feature, signature } = ctx;
  const baseY = 56;
  const variant = (signature + feature) % 3;
  const bodyPts: [number, number][] =
    variant === 0
      ? [[25, 58], [27, 39], [32, 27], [39, 35], [40, 59]]
      : variant === 2
        ? [[13, 57], [18, 44], [29, 35], [43, 37], [51, 49], [47, 59]]
        : [[18, 52], [23, 35], [37, 29], [50, 38], [47, 58], [22, 60]];
  // Shards behind the body; each colony grows differently.
  const shards: [number, number, number, number, number][] =
    variant === 0
      ? [[19, 43, 25, 18, 30], [27, 31, 32, 8, 37], [38, 40, 43, 20, 46]]
      : variant === 2
        ? [[12, 54, 18, 30, 24], [24, 44, 29, 22, 35], [36, 42, 42, 25, 48], [48, 50, 55, 33, 57]]
        : [[15, 39, 23, 14, 31], [27, 27, 34, 10, 40], [40, 22, 47, 16, 49]];
  for (const [x1, y1, x2, y2, x3] of shards) {
    poly(g, [[x1, baseY], [x2, y1], [x3, baseY]], p.accent2);
    put(g, x2, y2, p.light);
  }
  if (detail > 0) poly(g, [[47, 48], [54, 30], [58, 50]], p.accent2);
  // Faceted body.
  poly(g, bodyPts, p.body);
  const faceY = variant === 0 ? 38 : variant === 2 ? 44 : 43;
  poly(g, [[bodyPts[0][0] + 5, faceY - 5], [bodyPts[1][0] + 4, faceY - 11], [34, faceY + 2], [bodyPts[0][0] + 7, faceY + 5]], p.light);
  poly(g, [[38, faceY + 1], [bodyPts[3][0] - 1, faceY - 5], [bodyPts[3][0], baseY], [38, baseY - 1]], p.dark);
  rect(g, 24, 58, 6, 5, p.belly);
  rect(g, 36, 58, 6, 5, p.belly);
  eyes(g, 27, 37, faceY + bob, 3, 4, eyeIris(p));
  rect(g, 30, faceY + 6 + bob, 5, 1, INK);
  if (detail > 1) {
    for (let y = 34; y < 53; y += 5) put(g, 34, y, p.accent);
  }
  if (feature === 2) put(g, 44, faceY - 8 + bob, p.accent);
}

function blobWisp(ctx: Ctx): void {
  const { g, p, bob, detail, feature, signature } = ctx;
  const cy = 36 + bob;
  // Three wisp silhouettes: haloed breeze, streamer-tailed drift, and
  // antlered frost. Same family, visibly different creatures.
  const bodyW = signature === 1 ? 13 : 13;
  const bodyH = signature === 1 ? 16 : signature === 2 ? 14 : 15;
  // A gathered shroud: narrow shoulders, ragged hem, so a drift is not a ball with a tail.
  torsoMass(g, p, 32, cy, bodyW, bodyH, 'drape', 0.28);
  if (signature === 1) {
    // Long ribbon tails trailing down and out, thick enough for the cel
    // finish to leave a coloured core.
    for (const side of [-1, 1]) {
      let px = 32 + side * 7;
      let py = cy + 9;
      for (let j = 0; j < 9; j++) {
        const nx = px + side * 2.2 + Math.sin(j * 0.8) * 1.3;
        const ny = py + 2;
        thickLine(g, px, py, nx, ny, 3, j % 3 === 0 ? p.light : p.body);
        px = nx;
        py = ny;
      }
      ellipse(g, px, py, 3, 3, p.accent);
    }
  } else {
    ellipse(g, 32, cy + 12, 8, 7, p.body);
    ellipse(g, 32, cy + 18, 5, 5, p.accent2);
    for (let i = 0; i < 3; i++) {
      const y = cy + 22 + i * 2;
      rect(g, 31 - Math.round(i / 2), y, 3 - (i % 2), 2, p.accent2);
    }
    poly(g, [[20, cy + 1], [9, cy + 7], [18, cy + 11]], p.accent);
    poly(g, [[44, cy + 1], [55, cy + 7], [46, cy + 11]], p.accent);
  }
  // Halo for the breeze wisps: a real ring, not loose pixels.
  if (signature === 0) {
    ellipse(g, 32, cy - 20, 13, 5, p.accent);
    put(g, 20, cy - 21, p.light);
    put(g, 43, cy - 19, p.light);
  }
  // Antler prongs for the frost wisps, thickened so they keep their colour.
  if (signature === 2) {
    for (const side of [-1, 1]) {
      const x = 32 + side * 8;
      thickLine(g, x, cy - 16, x + side * 2, cy - 25, 3, p.accent2);
      thickLine(g, x + side * 1, cy - 20, x + side * 6, cy - 24, 3, p.accent);
      put(g, x + side * 2, cy - 26, p.light);
    }
  }
  eyes(g, 26, 35, cy - 5, 3, 4, eyeIris(p));
  rect(g, 30, cy + 3, 4, 1, INK);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 20 + i * 10, cy - 12 + (i % 2) * 5, p.accent);
  }
  if (feature === 2) put(g, 32, cy - 9, p.light);
}

function blobLantern(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  // Stalk and lure.
  rect(g, 31, 27 + bob, 2, 12, p.accent2);
  ellipse(g, 32, 22 + bob, 7, 7, p.accent);
  ellipse(g, 32, 21 + bob, 4, 4, lighten(p.accent, 0.45));
  put(g, 29, 17 + bob, p.light);
  put(g, 36, 25 + bob, p.light);
  // Body.
  // Low and wide, so the lure above it has distance to hang.
  torsoMass(g, p, 32, 47 + bob, 16, 13, 'squat', 0.32);
  rect(g, 23, 58, 6, 4, p.belly);
  rect(g, 35, 58, 6, 4, p.belly);
  eyes(g, 25, 35, 43 + bob, 3, 4, eyeIris(p));
  rect(g, 30, 50 + bob, 4, 1, INK);
  if (detail > 1) {
    for (let i = 0; i < 4; i++) put(g, 18 + i * 9, 36 + bob + (i % 2) * 4, p.accent);
  }
}

function blobRoot(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  const cy = 44 + bob;
  // Roots first; they spread below the body.
  for (let i = 0; i < 3; i++) {
    const x = 22 + i * 10;
    for (let s = 0; s < 8; s++) {
      rect(g, x + Math.round(Math.sin(s * 0.8 + i) * 2), cy + 10 + s, 2, 2, i % 2 ? p.dark : p.body);
    }
  }
  // Root-heavy: the mass slumps toward the roots it grows from.
  torsoMass(g, p, 32, cy, 17, 13, 'sag', 0.36);
  // Sprout.
  rect(g, 31, cy - 22, 2, 10, p.body);
  poly(g, [[32, cy - 20], [19, cy - 28], [24, cy - 16]], p.accent);
  poly(g, [[32, cy - 22], [45, cy - 30], [40, cy - 16]], p.accent2);
  eyes(g, 25, 35, cy - 3, 3, 4, eyeIris(p));
  rect(g, 30, cy + 4, 4, 1, INK);
  if (detail > 0) {
    for (let i = 0; i < 4; i++) put(g, 20 + i * 7, cy + 8 - (i % 2) * 4, p.accent);
  }
}

function blobWraith(ctx: Ctx): void {
  const { g, p, bob, detail } = ctx;
  const top = 19 + bob;
  // Ragged cloak.
  poly(g, [[24, top], [40, top], [49, 58], [44, 55], [39, 62], [33, 56], [27, 62], [22, 55], [15, 59]], p.body);
  poly(g, [[27, top + 5], [37, top + 5], [42, 52], [22, 53]], p.dark);
  // Hood opening and empty face.
  ellipse(g, 32, top + 8, 11, 12, p.body);
  ellipse(g, 32, top + 10, 8, 9, INK);
  rect(g, 27, top + 7, 3, 2, p.accent);
  rect(g, 34, top + 7, 3, 2, p.accent);
  // Sleeves.
  poly(g, [[22, top + 17], [8, top + 25], [18, top + 30]], p.body);
  poly(g, [[42, top + 17], [56, top + 25], [46, top + 30]], p.body);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 26 + i * 5, top + 14, p.accent2);
  }
}

function blob(ctx: Ctx): void {
  switch (ctx.form) {
    case 1:
      blobMushroom(ctx);
      break;
    case 2:
      blobFlower(ctx);
      break;
    case 3:
      blobJelly(ctx);
      break;
    case 4:
      blobCrystal(ctx);
      break;
    case 5:
      blobWisp(ctx);
      break;
    case 6:
      blobLantern(ctx);
      break;
    case 7:
      blobRoot(ctx);
      break;
    case 8:
      blobWraith(ctx);
      break;
    default:
      blobSlime(ctx);
  }
}

function insectBase(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 42;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const x = side < 0 ? 20 - i : 40 + i;
      const y = cy - 4 + i * 4 + bob;
      rect(g, x, y, 5, 2, p.accent2);
      put(g, x + (side < 0 ? -1 : 5), y + 2, INK);
    }
  }
  // abdomen
  ellipse(g, 32, cy + 1 + bob, 13, 12, p.body);
  for (let i = 0; i < 3; i++) {
    ellipse(g, 32, cy + 6 - i * 5 + bob, 11 - i * 2, 2, p.dark);
  }
  // thorax
  ellipse(g, 32, cy - 10 + bob, 9, 6, p.body);
  // head
  ellipse(g, 32, cy - 18 + bob, 9, 8, p.body);
  // mandibles
  poly(g, [[28, cy - 12 + bob], [31, cy - 8 + bob], [33, cy - 12 + bob]], p.accent2);
  eyes(g, 25, 34, cy - 21 + bob, 5, 6, eyeIris(p));
  if (detail > 0 || feature < 2) {
    rect(g, 27, cy - 27 + ctx.motion.lag, 1, 4 + feature, p.accent2);
    rect(g, 36, cy - 27 + ctx.motion.lag, 1, 4 + feature, p.accent2);
    put(g, 26, cy - 28 + bob, p.accent);
    put(g, 37, cy - 28 + bob, p.accent);
  }
  if (detail > 1) {
    poly(g, [[22, cy - 8 + bob], [7, cy - 16 + bob], [18, cy - 1 + bob]], p.accent);
    poly(g, [[42, cy - 8 + bob], [57, cy - 16 + bob], [46, cy - 1 + bob]], p.accent);
  }
}

function insectMoth(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 40;
  // Broad, powdery wings.
  for (const side of [-1, 1]) {
    poly(
      g,
      [
        [32, cy - 9 + bob],
        [side < 0 ? 3 : 61, cy - 14 + bob],
        [side < 0 ? 4 : 60, cy + 10 + bob],
        [side < 0 ? 20 : 44, cy + 8 + bob],
      ],
      p.accent,
    );
    poly(
      g,
      [
        [32, cy + 1 + bob],
        [side < 0 ? 12 : 52, cy + 12 + bob],
        [side < 0 ? 22 : 42, cy + 20 + bob],
      ],
      p.accent2,
    );
    for (let i = 0; i < 3; i++) {
      put(g, side < 0 ? 12 + i * 5 : 50 - i * 5, cy - 5 + i * 5 + bob, p.light);
    }
  }
  // Fuzzy body and head: a segmented abdomen under a fur band, then a hard thorax.
  insectAbdomen(g, p, 32, cy + 3 + bob, 8, 13, 4);
  for (let i = 0; i < 3; i++) ellipse(g, 32, cy + 1 + i * 4 + bob, 4, 1, p.light);
  insectThorax(g, p, 32, cy - 8 + bob, 6, 5);
  ellipse(g, 32, cy - 13 + bob, 7, 6, p.body);
  // Feathery antennae.
  for (const side of [-1, 1]) {
    const x = side < 0 ? 29 : 34;
    rect(g, x, cy - 18 + bob, 1, 6, p.accent2);
    for (let i = 0; i < 3; i++) put(g, x + side * (2 + i), cy - 18 - i + bob, p.accent);
  }
  eyes(g, 28, 35, cy - 13 + bob, 3, 4, eyeIris(p));
  rect(g, 31, cy - 7 + bob, 3, 1, INK);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 18 + i * 7, cy + 4 + bob, p.belly);
  }
  if (feature === 1) {
    rect(g, 30, cy + 10 + bob, 4, 2, p.accent);
  }
}

function insectSpider(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 41;
  // Eight long jointed legs, drawn thick enough to read at battle size.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const sx = side < 0 ? 24 : 40;
      const sy = cy - 6 + i * 4 + bob;
      const kneeX = side < 0 ? 12 - (i % 2) : 52 + (i % 2);
      const kneeY = cy - 17 + i * 5 + bob;
      const ex = side < 0 ? 4 + i : 60 - i;
      const ey = cy - 8 + i * 7 + bob;
      thickLine(g, sx, sy, kneeX, kneeY, 3, p.accent2);
      thickLine(g, kneeX, kneeY, ex, ey, 3, p.body);
      ellipse(g, ex, ey, 2, 2, p.accent2);
    }
  }
  // Abdomen, thorax, head.
  insectAbdomen(g, p, 32, cy + 7 + bob, 13, 11, 3);
  for (let i = 0; i < 3; i++) put(g, 27 + i * 5, cy + 3 + bob, p.accent);
  insectThorax(g, p, 32, cy - 4 + bob, 7, 7);
  ellipse(g, 32, cy - 13 + bob, 8, 7, p.body);
  // Four bright eyes.
  eyes(g, 27, 35, cy - 16 + bob, 3, 4, eyeIris(p));
  put(g, 30, cy - 19 + bob, EYE_W);
  put(g, 36, cy - 19 + bob, EYE_W);
  // Fangs.
  poly(g, [[29, cy - 8 + bob], [27, cy - 3 + bob], [31, cy - 6 + bob]], p.light);
  poly(g, [[35, cy - 8 + bob], [37, cy - 3 + bob], [33, cy - 6 + bob]], p.light);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 27 + i * 5, cy + 7 + bob, p.accent);
  }
  if (feature === 2) rect(g, 28, cy + 3 + bob, 8, 1, p.accent2);
}

function insectMantis(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  // Narrow upright body: a plated abdomen under an armoured thorax.
  insectAbdomen(g, p, 32, 51 + bob, 7, 8, 2);
  insectThorax(g, p, 32, 38 + bob, 8, 10);
  ellipse(g, 32, 39 + bob, 5, 7, p.belly);
  for (const side of [-1, 1]) {
    const sx = side < 0 ? 28 : 36;
    poly(g, [[sx, 34 + bob], [side < 0 ? 15 : 49, 24 + bob], [side < 0 ? 20 : 44, 37 + bob]], p.accent2);
    poly(g, [[side < 0 ? 16 : 48, 24 + bob], [side < 0 ? 8 : 56, 19 + bob], [side < 0 ? 20 : 44, 31 + bob]], p.accent);
  }
  // Long folded legs.
  for (const side of [-1, 1]) {
    rect(g, side < 0 ? 24 : 37, 50 + bob, 3, 10, p.accent2);
    rect(g, side < 0 ? 19 : 42, 58 + bob, 8, 2, p.accent2);
  }
  // Triangular head with antennae.
  poly(g, [[32, 12 + bob], [22, 28 + bob], [42, 28 + bob]], p.body);
  eyes(g, 25, 35, 19 + bob, 4, 5, eyeIris(p));
  rect(g, 30, 25 + bob, 5, 1, INK);
  for (const side of [-1, 1]) {
    rect(g, 30 + side * 4, 8 + bob, 1, 7, p.accent2);
  }
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 20 + i * 3, 34 + i * 3 + bob, p.light);
  }
  if (feature === 1) rect(g, 30, 43 + bob, 4, 2, p.accent);
}

function insectBee(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 43;
  // Wings behind the striped abdomen.
  for (const side of [-1, 1]) {
    poly(
      g,
      [[32, cy - 12 + bob], [side < 0 ? 12 : 52, cy - 22 + bob], [side < 0 ? 16 : 48, cy - 4 + bob]],
      p.light,
    );
    poly(
      g,
      [[32, cy - 8 + bob], [side < 0 ? 17 : 47, cy - 16 + bob], [side < 0 ? 20 : 44, cy - 4 + bob]],
      p.accent,
    );
  }
  insectAbdomen(g, p, 32, cy + 5 + bob, 11, 10, 3);
  for (let i = 0; i < 3; i++) {
    rect(g, 22 + i, cy + 1 + i * 4 + bob, 20 - i * 2, 2, i % 2 ? p.dark : p.accent2);
  }
  insectThorax(g, p, 32, cy - 10 + bob, 8, 7);
  // Stinger and antennae.
  poly(g, [[32, cy + 14 + bob], [30, cy + 20 + bob], [34, cy + 14 + bob]], p.accent2);
  for (const side of [-1, 1]) {
    rect(g, 30 + side * 3, cy - 18 + bob, 1, 5, p.dark);
    put(g, 30 + side * 4, cy - 19 + bob, p.accent);
  }
  eyes(g, 27, 35, cy - 13 + bob, 3, 4, eyeIris(p));
  rect(g, 31, cy - 7 + bob, 3, 1, INK);
  for (const lx of [26, 34]) {
    rect(g, lx, cy + 12 + bob, 2, 5, p.dark);
  }
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 20 + i * 4, cy + 8 + bob, p.light);
  }
  if (feature === 2) rect(g, 34, cy - 15 + bob, 3, 2, p.accent);
}

function insectCrab(ctx: Ctx): void {
  const { g, p, bob, detail, feature } = ctx;
  const cy = 40;
  // Stalk eyes above a wide shell.
  for (const side of [-1, 1]) {
    const x = side < 0 ? 23 : 39;
    rect(g, x, cy - 18 + bob, 2, 10, p.body);
    ellipse(g, x + 1, cy - 19 + bob, 4, 4, p.body);
    put(g, x + 1, cy - 20 + bob, EYE_W);
    put(g, x + 2, cy - 20 + bob, INK);
  }
  // A crab's shell is segments, not a belly: a plated abdomen under a low carapace. The carapace is
  // narrower than the claws' reach, and the claws sit clear of it — at the old width the two claws
  // and the shell merged into one flat slab that ran to both edges of the box.
  insectAbdomen(g, p, 32, cy + bob, 15, 10, 2);
  // Claws, each on its own short arm so there is a gap between claw and shell. The grown crab
  // carries one oversized claw — a fiddler's asymmetry, and the structural difference that keeps
  // the two stages from being the same silhouette at a different size.
  const big = ctx.evoStage >= 1;
  for (const side of [-1, 1]) {
    const x = side < 0 ? 14 : 50;
    const rx2 = big && side < 0 ? 9 : 6;
    const ry2 = big && side < 0 ? 7 : 5;
    rect(g, side < 0 ? x + rx2 - 1 : x - 8, cy + 4 + bob, 3, 2, p.accent2);
    ellipse(g, x, cy + 5 + bob, rx2, ry2, p.body);
    poly(g, [[x + side * 2, cy + 2 + bob], [x - side * 3, cy + bob], [x + side, cy + 7 + bob]], p.accent2);
    put(g, x - side * 2, cy + bob, p.light);
    if (big && side < 0) {
      // Serrations on the big claw's inner edge.
      for (let i = 0; i < 3; i++) put(g, x + 4 + i, cy + 1 + i * 2 + bob, p.light);
    }
  }
  // Walking legs.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const sx = side < 0 ? 22 : 42;
      const ex = side < 0 ? 13 + i * 2 : 51 - i * 2;
      poly(g, [[sx, cy + 6 + i * 2 + bob], [ex, cy + 13 + i * 4 + bob], [ex + side * 2, cy + 18 + i * 3 + bob]], p.accent2);
    }
  }
  eyes(g, 26, 35, cy + 1 + bob, 3, 3, eyeIris(p));
  rect(g, 30, cy + 7 + bob, 5, 1, INK);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 23 + i * 8, cy - 3 + bob, p.accent);
  }
  if (feature === 1) {
    rect(g, 30, cy - 6 + bob, 4, 2, p.accent2);
  }
}

function insect(ctx: Ctx): void {
  switch (ctx.form) {
    case 1:
      insectMoth(ctx);
      break;
    case 2:
      insectSpider(ctx);
      break;
    case 3:
      insectMantis(ctx);
      break;
    case 4:
      insectBee(ctx);
      break;
    case 5:
      insectCrab(ctx);
      break;
    default:
      insectBase(ctx);
  }
}

const DRAW: Record<Arch, (ctx: Ctx) => void> = { quad, biped, serpent, avian, blob, insect };

/**
 * Evolution back layer: wings, mantles, tails and hoods drawn before the body
 * so they sit behind the face and read as new anatomy rather than decals.
 */
function evolveBack(ctx: Ctx): void {
  if (ctx.evoStage < 1) return;
  const { g, p, bob, form, signature } = ctx;
  const detail = ctx.evoStage;
  if (ctx.arch === 'blob') {
    if (form === 0 && detail >= 2) {
      // Mossheart: a leaf mantle and roots behind the old slime body.
      for (const side of [-1, 1]) {
        const bx = side < 0 ? 28 : 36;
        poly(g, [[bx, 30 + bob], [side < 0 ? 4 : 60, 17 + bob], [side < 0 ? 8 : 56, 34 + bob], [bx, 40 + bob]], p.accent2);
        poly(g, [[bx, 36 + bob], [side < 0 ? 10 : 54, 44 + bob], [side < 0 ? 18 : 46, 55 + bob], [bx, 48 + bob]], p.accent);
      }
      for (const x of [23, 32, 41]) thickLine(g, x, 52 + bob, x + (x - 32) * 0.3, 63, 3, p.dark);
    }
    if (form === 2) {
      // Petalash: a second, larger petal ring behind the face.
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        poly(
          g,
          [[32, 37 + bob], [32 + Math.cos(a) * 28, 37 + Math.sin(a) * 22 + bob], [32 + Math.cos(a + 0.28) * 12, 37 + Math.sin(a + 0.28) * 10 + bob]],
          i % 2 ? p.accent : p.light,
        );
      }
    }
    if (form === 4) {
      // Coralcrest: a scalloped crystal fan on each side, not one flat slab.
      //
      // The old wings were a single tan triangle each, filled flat, spanning almost
      // the whole grid. At 1x they read as two paper planes and — measured — the
      // tan sat at the ground's own value, so the wing mass disappeared into the
      // grass and only the body was left. The fan keeps a mass (a mass is what
      // reads against grass) but notches its outer edge into three crystal points,
      // and carries a `dark` band along the underside, which is the step that
      // separates wing from ground. Same palette: accent2 mid, dark under, light
      // on the tips.
      for (const side of [-1, 1]) {
        const m = (x: number): number => (side < 0 ? x : 64 - x);
        // Root at the shoulder, three points on the outer edge, two notches between.
        poly(
          g,
          [
            [m(29), 35 + bob],
            [m(19), 21 + bob],
            [m(11), 20 + bob],
            [m(16), 29 + bob],
            [m(5), 31 + bob],
            [m(14), 39 + bob],
            [m(3), 45 + bob],
            [m(20), 53 + bob],
          ],
          p.accent2,
        );
        // The underside turns away from the light: one dark edge, not a gradient.
        // Kept to the trailing edge — a wide band read as a second sail under the
        // wing and pulled the fan's weight down away from the body.
        poly(
          g,
          [
            [m(13), 40 + bob],
            [m(3), 45 + bob],
            [m(17), 53 + bob],
          ],
          p.dark,
        );
        // The points catch the light, and the root edge stays lit so the fan reads as
        // attached to the shoulder rather than floating beside it.
        put(g, m(11), 20 + bob, p.light);
        put(g, m(10), 21 + bob, p.light);
        put(g, m(5), 31 + bob, p.light);
        put(g, m(3), 45 + bob, p.light);
        thickLine(g, m(24), 28 + bob, m(15), 21 + bob, 1, p.light);
      }
      // The crest: one tall shard, lit down its face so it is not blue on blue.
      poly(g, [[28, 32 + bob], [32, 6 + bob], [36, 32 + bob]], p.accent2);
      thickLine(g, 31, 9 + bob, 31, 31 + bob, 1, p.light);
      thickLine(g, 33, 10 + bob, 35, 31 + bob, 1, p.dark);
      if (detail >= 2) {
        // A fourth point on each fan, set between the crest and the first lobe: the
        // evolutions grow more crystal without growing a second shape.
        for (const side of [-1, 1]) {
          const m = (x: number): number => (side < 0 ? x : 64 - x);
          poly(g, [[m(27), 32 + bob], [m(22), 14 + bob], [m(24), 30 + bob]], p.accent2);
          put(g, m(22), 14 + bob, p.light);
        }
      }
    }
    if (form === 5 && signature === 2 && detail >= 1) {
      // Flurrend's frost aura: a wide ring behind the body, so the creature
      // stands inside it instead of being painted out by it.
      ellipse(g, 32, 34 + bob, 21, 25, p.accent);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        put(g, 32 + Math.round(Math.cos(a) * 19), 34 + Math.round(Math.sin(a) * 23) + bob, p.light);
      }
    }
    if (form === 5) {
      if (signature === 1) {
        // Driftwing: the ribbons become broad swept fins and a dorsal crest.
        poly(g, [[28, 34 + bob], [30, 16 + bob], [38, 32 + bob]], p.light);
        for (const side of [-1, 1]) {
          for (let j = 0; j < 6; j++) {
            const x = 32 + side * (8 + j * 4);
            const y = 32 + j * 5;
            poly(g, [[32, 34 + bob], [x, y + bob], [x - side * 2, y + 8 + bob], [30, 44 + bob]], j % 2 ? p.accent2 : p.accent);
          }
        }
        thickLine(g, 31, 48 + bob, 26, 63, 4, p.accent);
      }
      if (signature === 2) {
        thickLine(g, 27, 20 + bob, 16, 1 + bob, 4, p.accent2);
        thickLine(g, 37, 20 + bob, 48, 1 + bob, 4, p.accent2);
        thickLine(g, 22, 12 + bob, 10, 8 + bob, 3, p.light);
        thickLine(g, 42, 12 + bob, 54, 8 + bob, 3, p.light);
        for (let j = 0; j < 6; j++) {
          const a = (j / 6) * Math.PI * 2;
          ellipse(g, 32 + Math.round(Math.cos(a) * 20), 34 + Math.round(Math.sin(a) * 22) + bob, 3, 3, p.accent);
        }
      }
    }
    if (form === 7) {
      // Rootgrave: a spreading trunk-canopy and root limbs behind the old body.
      thickLine(g, 24, 42 + bob, 5, 20 + bob, 5, p.body);
      thickLine(g, 40, 42 + bob, 59, 20 + bob, 5, p.body);
      for (let i = 0; i < 6; i++) ellipse(g, 10 + i * 9, 15 + (i % 2) * 5 + bob, 8, 5, i % 2 ? p.accent : p.accent2);
      thickLine(g, 18, 26 + bob, 7, 10 + bob, 3, p.dark);
      thickLine(g, 46, 26 + bob, 57, 10 + bob, 3, p.dark);
      thickLine(g, 22, 50 + bob, 8, 60, 4, p.dark);
      thickLine(g, 42, 50 + bob, 56, 60, 4, p.dark);
    }
    if (form === 8) {
      // Wraith evolutions grow a longer, torn cloak and then real wings.
      for (const side of [-1, 1]) {
        const x = side < 0 ? 24 : 40;
        poly(g, [[x, 24 + bob], [side < 0 ? 8 : 56, 45 + bob], [side < 0 ? 16 : 48, 60 + bob], [x, 48 + bob]], p.dark);
      }
      if (detail >= 2) {
        for (const side of [-1, 1]) {
          poly(g, [[22, 31 + bob], [side < 0 ? 2 : 62, 10 + bob], [side < 0 ? 8 : 56, 42 + bob], [28, 38 + bob]], p.accent2);
        }
      }
    }
  }

  if (ctx.arch === 'quad') {
    if (form === 0) {
      ellipse(g, 7, 41 + bob, 8, 6, p.light);
      if (detail >= 2) {
        for (const side of [-1, 1]) {
          poly(g, [[28, 33 + bob], [side < 0 ? 2 : 62, 8 + bob], [side < 0 ? 8 : 56, 36 + bob], [26, 38 + bob]], p.accent2);
          poly(g, [[28, 31 + bob], [side < 0 ? 10 : 54, 14 + bob], [side < 0 ? 16 : 48, 34 + bob]], p.accent);
        }
      } else {
        for (let x = 14; x <= 34; x += 5) poly(g, [[x, 34 + bob], [x + 2, 24 + bob], [x + 5, 34 + bob]], p.accent2);
      }
    }
    if (form === 1) {
      if (detail >= 1) {
        for (const side of [-1, 1]) {
          poly(g, [[26, 36 + bob], [side < 0 ? 4 : 60, 20 + bob], [side < 0 ? 12 : 52, 47 + bob], [28, 42 + bob]], p.accent2);
          poly(g, [[28, 36 + bob], [side < 0 ? 13 : 51, 25 + bob], [side < 0 ? 19 : 45, 44 + bob]], p.accent);
        }
      }
      thickLine(g, 40, 22 + bob, 28, 5 + bob, 4, p.dark);
      thickLine(g, 46, 22 + bob, 54, 4 + bob, 4, p.dark);
      thickLine(g, 32, 12 + bob, 24, 2 + bob, 3, p.accent2);
      thickLine(g, 54, 12 + bob, 60, 3 + bob, 3, p.accent2);
      if (detail >= 2) {
        for (let i = 0; i < 6; i++) poly(g, [[28 + i * 3, 33 + bob], [24 + i * 5, 22 + bob], [30 + i * 3, 29 + bob]], i % 2 ? p.accent : p.accent2);
      }
    }
    if (form === 2) {
      // A mane of single spikes. The old row of parallel oblique bars read as a
      // crate strapped to the animal's back at battle size.
      for (let x = 16; x <= 38; x += 5) {
        const h = 6 + (x % 3);
        poly(g, [[x, 33 + bob], [x + 2, 33 - h + bob], [x + 4, 33 + bob]], p.accent2);
        put(g, x + 2, 31 + bob, p.dark);
      }
      if (detail >= 2) {
        for (const side of [-1, 1]) poly(g, [[28, 34 + bob], [side < 0 ? 6 : 58, 18 + bob], [side < 0 ? 15 : 49, 38 + bob]], p.accent);
      }
    }
    if (form === 3) {
      for (let x = 14; x <= 36; x += 4) thickLine(g, x, 32 + bob, x - 1, 20 + bob, 3, p.accent);
      if (detail >= 2) {
        for (const side of [-1, 1]) {
          poly(g, [[28, 31 + bob], [side < 0 ? 2 : 62, 7 + bob], [side < 0 ? 10 : 54, 38 + bob], [26, 37 + bob]], p.accent2);
          thickLine(g, 32, 29 + bob, side < 0 ? 10 : 54, 12 + bob, 2, p.light);
        }
      }
    }
    if (form === 4) {
      // A stone mantle behind the body. The old version was one five-point
      // polygon whose horizontal base edge spilled a five-pixel band across the
      // whole sprite (Magmafang, Quarryclaw). Two ellipses and separate spikes
      // give the same silhouette with nothing for the scanline to smear.
      if (detail >= 2) {
        ellipse(g, 32, 33 + bob, 14, 14, p.accent2);
        ellipse(g, 32, 29 + bob, 10, 11, p.accent);
        for (let i = 0; i < 3; i++) {
          const x = 22 + i * 9;
          // Bases are one pixel apart in y: a perfectly horizontal base edge is
          // what the scanline fill smears across the row.
          poly(g, [[x, 24 + bob], [x + 3, 15 + bob], [x + 7, 25 + bob]], p.accent2);
          put(g, x + 3, 17 + bob, p.light);
        }
      } else {
        ellipse(g, 32, 33 + bob, 13, 13, p.accent2);
        for (let i = 0; i < 4; i++) poly(g, [[20 + i * 6, 30 + bob], [22 + i * 6, 21 + bob], [25 + i * 6, 30 + bob]], p.accent);
      }
    }
    if (form === 5) {
      ellipse(g, 8, 39 + bob, 8, 7, p.light);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) ellipse(g, side < 0 ? 10 + i * 4 : 54 - i * 4, 24 + i * 5 + bob, 7, 6, i % 2 ? p.body : p.light);
      }
      if (detail >= 2) {
        for (const side of [-1, 1]) ellipse(g, side < 0 ? 18 : 46, 40 + bob, 8, 5, p.accent2);
      }
    }
  }

  if (ctx.arch === 'biped') {
    if (form === 0) {
      thickLine(g, 39, 46 + bob, 52, 56 + bob, 3, p.accent2);
      ellipse(g, 53, 56 + bob, 4, 3, p.accent);
      if (detail >= 2) {
        for (const side of [-1, 1]) {
          poly(g, [[22, 27 + bob], [side < 0 ? 2 : 62, 8 + bob], [side < 0 ? 8 : 56, 39 + bob], [27, 37 + bob]], p.accent2);
          poly(g, [[22, 29 + bob], [side < 0 ? 10 : 54, 14 + bob], [side < 0 ? 16 : 48, 36 + bob]], p.accent);
        }
      }
    }
    if (form === 1 && detail >= 2) {
      poly(g, [[14, 50 + bob], [18, 22 + bob], [32, 10 + bob], [46, 22 + bob], [50, 50 + bob]], p.accent2);
      for (let i = 0; i < 3; i++) poly(g, [[22 + i * 9, 22 + bob], [24 + i * 9, 10 + bob], [28 + i * 9, 22 + bob]], p.accent);
    }
    if (form === 2) {
      poly(g, [[20, 26 + bob], [8, 37 + bob], [12, 54 + bob], [24, 48 + bob]], p.accent2);
      poly(g, [[44, 26 + bob], [56, 37 + bob], [52, 54 + bob], [40, 48 + bob]], p.accent2);
    }
    if (form === 3 && detail >= 2) {
      for (let i = 0; i < 5; i++) ellipse(g, 12 + i * 10, 12 + (i % 2) * 4 + bob, 9, 5, i % 2 ? p.accent : p.accent2);
    }
    if (form === 5) {
      for (const side of [-1, 1]) {
        poly(g, [[24, 27 + bob], [side < 0 ? 2 : 62, 14 + bob], [side < 0 ? 9 : 55, 47 + bob], [28, 39 + bob]], p.dark);
        if (detail >= 2) poly(g, [[24, 31 + bob], [side < 0 ? 8 : 56, 25 + bob], [side < 0 ? 14 : 50, 43 + bob]], p.accent2);
      }
    }
  }

  if (ctx.arch === 'serpent') {
    if (form === 0) {
      // A short flare off the neck, not a sail. The old fan crossed the cell edge and
      // was clipped into a flat sheet of card behind the head.
      if (detail >= 1) {
        for (let i = 0; i < 3; i++) {
          poly(g, [[40 + i * 2, 24 + bob + i * 4], [50 + i * 2, 16 + bob + i * 4], [48 + i * 2, 26 + bob + i * 4]], p.accent2);
        }
      }
    }
    if (form === 1) {
      for (let x = 12; x <= 46; x += 5) poly(g, [[x, 42 + bob], [x + 2, 29 + bob], [x + 5, 42 + bob]], p.accent2);
      poly(g, [[6, 52 + bob], [15, 58 + bob], [20, 48 + bob]], p.accent);
      if (detail >= 2) {
        for (let x = 12; x <= 46; x += 6) thickLine(g, x, 37 + bob, x + 1, 24 + bob, 3, p.light);
      }
    }
    if (form === 2 && detail >= 2) {
      for (const side of [-1, 1]) {
        poly(g, [[30, 28 + bob], [side < 0 ? 2 : 62, 7 + bob], [side < 0 ? 12 : 52, 39 + bob], [28, 35 + bob]], p.accent2);
      }
    }
    if (form === 3) {
      for (const side of [-1, 1]) {
        poly(g, [[28, 38 + bob], [side < 0 ? 4 : 60, 15 + bob], [side < 0 ? 12 : 52, 40 + bob]], p.accent);
      }
      ellipse(g, 32, 6 + bob, 7, 5, p.accent2);
    }
    if (form === 4) {
      for (let i = 0; i < 3; i++) {
        thickLine(g, 20 + i * 6, 42 + bob, 8 + i * 8, 62, 3, p.accent2);
        thickLine(g, 40 + i * 3, 42 + bob, 56 + i * 2, 62, 3, p.accent2);
      }
    }
  }

  if (ctx.arch === 'avian') {
    if (form === 5) {
      // Long display streamers belong to the phoenix body. Drawn for forms 0 and 4 they
      // gave every adult bird the same five-feather fan.
      const count = detail >= 2 ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const tx = 20 + i * (24 / Math.max(1, count - 1));
        poly(g, [[31, 44 + bob], [tx, 60 + bob], [tx + 4, 62 + bob], [34, 46 + bob]], i % 2 ? p.accent : p.light);
      }
    }
    if (form === 1 && detail >= 2) {
      for (const side of [-1, 1]) {
        poly(g, [[26, 36 + bob], [side < 0 ? 2 : 62, 16 + bob], [side < 0 ? 10 : 54, 45 + bob], [28, 40 + bob]], p.accent2);
        poly(g, [[28, 36 + bob], [side < 0 ? 12 : 52, 23 + bob], [side < 0 ? 18 : 46, 42 + bob]], p.accent);
      }
    }
    if (form === 3) {
      for (const side of [-1, 1]) {
        poly(g, [[32, 40 + bob], [side < 0 ? 1 : 63, 24 + bob], [side < 0 ? 10 : 54, 44 + bob], [32, 45 + bob]], p.accent2);
      }
    }
    if (form === 5) {
      for (let i = 0; i < 4; i++) thickLine(g, 18 + i * 8, 44 + bob, 6 + i * 16, 61 + bob, 3, p.accent);
    }
  }

  if (ctx.arch === 'insect') {
    if (form === 1) {
      poly(g, [[32, 34 + bob], [8, 18 + bob], [12, 42 + bob], [26, 40 + bob]], p.accent2);
      poly(g, [[32, 34 + bob], [56, 18 + bob], [52, 42 + bob], [38, 40 + bob]], p.accent2);
      if (detail >= 2) {
        poly(g, [[32, 38 + bob], [4, 38 + bob], [10, 50 + bob], [28, 45 + bob]], p.accent);
        poly(g, [[32, 38 + bob], [60, 38 + bob], [54, 50 + bob], [36, 45 + bob]], p.accent);
      }
    }
    if (form === 2) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i++) thickLine(g, side < 0 ? 22 : 42, 36 + i * 4 + bob, side < 0 ? 6 + i : 58 - i, 55 + i * 3 + bob, 3, p.accent2);
      }
    }
    if (form === 3) {
      for (const side of [-1, 1]) {
        poly(g, [[32, 32 + bob], [side < 0 ? 12 : 52, 26 + bob], [side < 0 ? 18 : 46, 51 + bob], [32, 43 + bob]], p.accent2);
      }
    }
    if (form === 5 && detail >= 2) {
      for (let i = 0; i < 4; i++) thickLine(g, 18 + i * 8, 48 + bob, 8 + i * 12, 62, 3, p.accent2);
    }
  }

  if (detail >= 2) {
    // Final forms carry a crown of light behind the body, so stage three has
    // a silhouette no stage two can be mistaken for.
    // The rays must not run along the horizontal. The first and last ray of a
    // half-circle do exactly that: a fat horizontal line at the body's own height,
    // which is why every third stage carried a five-pixel band across its sprite.
    for (let i = 0; i < 8; i++) {
      const a = Math.PI + 0.34 + (i / 7) * (Math.PI - 0.68);
      const x1 = 32 + Math.cos(a) * 18;
      const y1 = 34 + Math.sin(a) * 18;
      const x2 = 32 + Math.cos(a) * 31;
      const y2 = 34 + Math.sin(a) * 31;
      thickLine(g, x1, y1 + bob, x2, y2 + bob, i % 2 ? 3 : 4, i % 2 ? p.accent : p.accent2);
      put(g, Math.round(x2), Math.round(y2 + bob), p.light);
    }
  }
}

/** Evolution front layer: horns, crowns, shields and extra claws on top. */
function evolveFront(ctx: Ctx): void {
  if (ctx.evoStage < 1) return;
  const { g, p, bob, form, signature } = ctx;
  const detail = ctx.evoStage;
  if (ctx.arch === 'blob') {
    if (form === 0) {
      ellipse(g, 10, 44 + bob, 6, 5, p.body);
      ellipse(g, 54, 44 + bob, 6, 5, p.body);
      thickLine(g, 15, 44 + bob, 22, 42 + bob, 3, p.accent2);
      thickLine(g, 49, 44 + bob, 42, 42 + bob, 3, p.accent2);
      thickLine(g, 31, 24 + bob, 28, 11 + bob, 3, p.accent2);
      ellipse(g, 26, 10 + bob, 5, 3, p.accent);
      if (detail >= 2) {
        thickLine(g, 28, 19 + bob, 17, 5 + bob, 3, p.dark);
        thickLine(g, 36, 19 + bob, 47, 5 + bob, 3, p.dark);
        ellipse(g, 32, 45 + bob, 8, 4, p.accent);
      }
    }
    if (form === 2) {
      for (const side of [-1, 1]) {
        poly(g, [[22, 44 + bob], [side < 0 ? 5 : 59, 32 + bob], [side < 0 ? 12 : 52, 52 + bob], [26, 54 + bob]], p.accent2);
      }
      for (let i = 0; i < 5; i++) put(g, 16 + i * 8, 18 + (i % 2) * 6 + bob, p.light);
    }
    if (form === 4) {
      for (let i = 0; i < 4; i++) poly(g, [[14 + i * 10, 48 + bob], [18 + i * 10, 32 + bob], [23 + i * 10, 48 + bob]], p.accent);
      thickLine(g, 32, 28 + bob, 32, 10 + bob, 3, p.light);
    }
    if (form === 5 && detail >= 1 && signature === 2) {
      // Frost motes, in front. The aura itself is drawn behind the body in
      // evolveBack: a ring drawn here used to erase the creature it circled.
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.4;
        put(g, 32 + Math.round(Math.cos(a) * 19), 34 + Math.round(Math.sin(a) * 21) + bob, p.light);
      }
    }
    if (form === 5 && detail >= 1 && signature === 1) {
      put(g, 32, 31 + bob, p.light);
      put(g, 32, 30 + bob, p.accent);
      for (let i = 0; i < 3; i++) put(g, 24 + i * 8, 20 + (i % 2) * 5 + bob, p.accent2);
    }
    if (form === 6) {
      ellipse(g, 51, 22 + bob, 6, 6, p.accent);
      ellipse(g, 51, 21 + bob, 3, 3, p.light);
      thickLine(g, 50, 28 + bob, 46, 34 + bob, 2, p.accent2);
      if (detail >= 2) {
        ellipse(g, 14, 30 + bob, 4, 4, p.accent2);
        thickLine(g, 15, 34 + bob, 22, 42 + bob, 2, p.accent2);
      }
    }
    if (form === 7) {
      thickLine(g, 22, 50 + bob, 10, 62, 4, p.accent2);
      thickLine(g, 42, 50 + bob, 54, 62, 4, p.accent2);
      thickLine(g, 28, 30 + bob, 16, 12 + bob, 3, p.accent);
      thickLine(g, 36, 30 + bob, 48, 12 + bob, 3, p.accent);
    }
    if (form === 8) {
      thickLine(g, 25, 24 + bob, 17, 9 + bob, 3, p.accent2);
      thickLine(g, 39, 24 + bob, 47, 9 + bob, 3, p.accent2);
      if (detail >= 2) {
        for (let i = 0; i < 5; i++) poly(g, [[22 + i * 5, 18 + bob], [24 + i * 5, 5 + bob], [28 + i * 5, 18 + bob]], p.accent2);
      }
    }
  }

  if (ctx.arch === 'quad') {
    if (form === 0) {
      for (let i = 0; i < 4; i++) poly(g, [[36 + i * 3, 28 + bob], [34 + i * 4, 19 + bob], [40 + i * 3, 27 + bob]], p.accent2);
      if (detail >= 2) {
        thickLine(g, 49, 24 + bob, 45, 12 + bob, 3, p.accent);
        thickLine(g, 49, 24 + bob, 55, 12 + bob, 3, p.accent);
        for (let i = 0; i < 4; i++) poly(g, [[10 + i * 4, 44 + bob], [6 + i * 4, 55 + bob], [15 + i * 4, 49 + bob]], p.light);
      }
    }
    if (form === 1 && detail >= 2) {
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ellipse(g, 34 + Math.round(Math.cos(a) * 13), 35 + Math.round(Math.sin(a) * 10) + bob, 5, 3, i % 2 ? p.accent : p.accent2); }
    }
    if (form === 2) {
      poly(g, [[43, 32 + bob], [50, 41 + bob], [47, 44 + bob], [40, 36 + bob]], p.light);
      thickLine(g, 52, 31 + bob, 57, 38 + bob, 3, p.accent2);
      if (detail >= 2) {
        for (let i = 0; i < 3; i++) ellipse(g, 24 + i * 8, 30 + bob, 7, 4, p.accent2);
      }
    }
    if (form === 3) {
      thickLine(g, 47, 24 + bob, 52, 14 + bob, 3, p.accent);
      thickLine(g, 49, 24 + bob, 58, 18 + bob, 3, p.accent2);
    }
    if (form === 4) {
      for (let i = 0; i < 4; i++) poly(g, [[12 + i * 2, 46 + bob], [10 + i * 2, 34 + bob], [18 + i * 2, 43 + bob]], p.accent);
      if (detail >= 2) { thickLine(g, 47, 25 + bob, 40, 10 + bob, 3, p.accent); thickLine(g, 47, 25 + bob, 55, 10 + bob, 3, p.accent2); }
    }
    if (form === 5) {
      for (let i = 0; i < 3; i++) ellipse(g, 34 + i * 5, 30 + bob, 5, 4, p.light);
      if (detail >= 2) { thickLine(g, 46, 20 + bob, 42, 9 + bob, 3, p.accent); thickLine(g, 46, 20 + bob, 51, 9 + bob, 3, p.accent); }
    }
  }

  if (ctx.arch === 'biped') {
    if (form === 0) {
      thickLine(g, 27, 23 + bob, 20, 9 + bob, 3, p.accent2);
      thickLine(g, 37, 23 + bob, 44, 9 + bob, 3, p.accent2);
      if (detail >= 2) {
        for (let i = 0; i < 5; i++) poly(g, [[24 + i * 4, 12 + bob], [26 + i * 4, 1 + bob], [29 + i * 4, 12 + bob]], p.accent);
      }
    }
    if (form === 1) {
      // The old plan hung its fists at x=7 and x=57; the arms come off the shoulders
      // now, so those two ellipses were dark balls floating at the cell edges — the
      // "full-bleed band" that was reported against stage-three bipeds.

      if (detail >= 2) {
        for (let i = 0; i < 3; i++) poly(g, [[22 + i * 8, 20 + bob], [24 + i * 8, 7 + bob], [28 + i * 8, 20 + bob]], p.accent2);
      }
    }
    if (form === 2) {
      poly(g, [[8, 34 + bob], [2, 42 + bob], [7, 52 + bob], [18, 46 + bob], [18, 34 + bob]], p.accent2);
      rect(g, 8, 36 + bob, 10, 2, p.light);
      thickLine(g, 32, 7 + bob, 32, 1 + bob, 3, p.accent);
      if (detail >= 2) { poly(g, [[44, 34 + bob], [36, 38 + bob], [38, 50 + bob], [46, 46 + bob]], p.accent2); }
    }
    if (form === 3) {
      thickLine(g, 24, 28 + bob, 8, 17 + bob, 3, p.accent2);
      thickLine(g, 40, 28 + bob, 56, 17 + bob, 3, p.accent2);
      ellipse(g, 8, 16 + bob, 5, 4, p.accent);
      ellipse(g, 56, 16 + bob, 5, 4, p.accent);
      if (detail >= 2) { thickLine(g, 27, 15 + bob, 18, 3 + bob, 3, p.dark); thickLine(g, 37, 15 + bob, 46, 3 + bob, 3, p.dark); }
    }
    if (form === 4) {
      for (const side of [-1, 1]) { thickLine(g, side < 0 ? 16 : 48, 28 + bob, side < 0 ? 6 : 58, 18 + bob, 3, p.accent2); }
    }
    if (form === 5) {
      ellipse(g, 32, 24 + bob, 8, 4, p.accent);
      if (detail >= 2) {
        for (let i = 0; i < 5; i++) poly(g, [[23 + i * 4, 18 + bob], [25 + i * 4, 3 + bob], [29 + i * 4, 18 + bob]], p.accent2);
        rect(g, 23, 17 + bob, 18, 2, p.accent);
      }
    }
  }

  if (ctx.arch === 'serpent') {
    if (form === 0) {
      for (let i = 0; i < 3; i++) thickLine(g, 40 + i * 4, 30 + bob, 36 + i * 5, 20 + bob, 2, p.light);
      if (detail >= 2) {
        thickLine(g, 39, 25 + bob, 32, 10 + bob, 3, p.accent);
        thickLine(g, 45, 25 + bob, 52, 10 + bob, 3, p.accent2);
      }
    }
    if (form === 1) {
      poly(g, [[14, 42 + bob], [24, 30 + bob], [31, 42 + bob]], p.light);
      if (detail >= 2) { for (let x = 14; x <= 42; x += 6) poly(g, [[x, 36 + bob], [x + 2, 23 + bob], [x + 5, 36 + bob]], p.accent); }
    }
    if (form === 2 && detail >= 2) { thickLine(g, 40, 24 + bob, 48, 8 + bob, 3, p.accent); }
    if (form === 3) {
      for (let i = 0; i < 4; i++) ellipse(g, 32 + (i - 1.5) * 6, 8 + (i % 2) * 3 + bob, 4, 3, i % 2 ? p.light : p.accent);
    }
  }

  if (ctx.arch === 'avian') {
    if (form === 0 || form === 4) {
      thickLine(g, 32, 24 + bob, 25, 10 + bob, 3, p.accent);
      thickLine(g, 32, 24 + bob, 39, 10 + bob, 3, p.accent2);
      if (detail >= 2) { for (let i = 0; i < 3; i++) put(g, 20 + i * 4, 18 + (i % 2) * 4 + bob, p.light); }
    }
    if (form === 1) {
      for (const side of [-1, 1]) { poly(g, [[32 + side * 10, 16 + bob], [32 + side * 16, 3 + bob], [32 + side * 6, 9 + bob]], p.accent2); }
      if (detail >= 2) { for (const side of [-1, 1]) thickLine(g, 32 + side * 10, 15 + bob, 32 + side * 20, 4 + bob, 3, p.accent); }
    }
    if (form === 3) { poly(g, [[29, 27 + bob], [27, 32 + bob], [31, 30 + bob]], p.light); poly(g, [[35, 27 + bob], [37, 32 + bob], [33, 30 + bob]], p.light); }
    if (form === 5) {
      thickLine(g, 32, 16 + bob, 22, 2 + bob, 4, p.accent);
      thickLine(g, 32, 16 + bob, 42, 2 + bob, 4, p.light);
      if (detail >= 2) { for (let i = 0; i < 4; i++) put(g, 15 + i * 10, 20 + (i % 2) * 5 + bob, p.accent2); }
    }
  }

  if (ctx.arch === 'insect') {
    if (form === 1) {
      for (let i = 0; i < 4; i++) ellipse(g, 20 + i * 6, 35 + (i % 2) * 7 + bob, 4, 5, i % 2 ? p.light : p.accent2);
      if (detail >= 2) { for (const side of [-1, 1]) thickLine(g, 32 + side * 8, 18 + bob, 32 + side * 18, 7 + bob, 3, p.accent); }
    }
    if (form === 2) {
      thickLine(g, 27, 14 + bob, 22, 5 + bob, 3, p.accent2);
      thickLine(g, 37, 14 + bob, 42, 5 + bob, 3, p.accent2);
      if (detail >= 2) { ellipse(g, 32, 46 + bob, 9, 5, p.accent2); }
    }
    if (form === 3) {
      poly(g, [[26, 34 + bob], [10, 18 + bob], [17, 39 + bob]], p.accent2);
      poly(g, [[38, 34 + bob], [54, 18 + bob], [47, 39 + bob]], p.accent2);
      thickLine(g, 32, 12 + bob, 32, 2 + bob, 3, p.accent);
    }
    if (form === 5) {
      // A second, larger pair of claws used to be drawn here on top of the crab's own claws. The two
      // pairs overlapped into one flat slab that reached both edges of the box, so the stage-two crab
      // read as a pancake. The growth is now a carapace ridge along the shell, drawn inside it.
      for (let i = 0; i < 3; i++) poly(g, [[27 + i * 4, 44 + bob], [29 + i * 4, 38 + bob], [31 + i * 4, 44 + bob]], p.light);
      if (detail >= 2) { for (let i = 0; i < 3; i++) poly(g, [[24 + i * 6, 34 + bob], [26 + i * 6, 28 + bob], [29 + i * 6, 34 + bob]], p.accent); }
    }
  }
}

/* ------------------------------------------------------- the Spriglet line */

/**
 * A bespoke stag family. The shared quadruped plan put a horse's head on a long
 * neck and hung the antlers off the same cluster, so all three stages read as
 * one animal with more spikes: the neck and the head were the same column, and
 * the crown became a hat. Here the head is a small cranium carried forward on a
 * narrow neck, the antlers fork upward with sky between the tines, and the
 * stages grow like a deer does — fawn proportions, then legs, then mass.
 */

/** A bone beam, 3 px wide so the cel finish leaves a lit core rather than ink. */
function beam(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, col: string, w = 3): void {
  const { g } = ctx;
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x1 + (x2 - x1) * t);
    const y = Math.round(y1 + (y2 - y1) * t);
    rect(g, x - 1, y, w, 2, col);
    put(g, x - 1, y, lighten(col, 0.24));
  }
}

/**
 * One antler: a main beam leaning out from the crown, a brow tine forward, and
 * up to three upper tines. `dir` is -1 for the far side.
 */
function antler(ctx: Ctx, rootX: number, rootY: number, dir: -1 | 1, tines: number, sway: number): void {
  const { p } = ctx;
  const bone = p.belly;
  const tipX = rootX + dir * (3 + tines);
  const tipY = rootY - (5 + tines);
  beam(ctx, rootX, rootY, tipX, tipY, bone, 4);
  // Brow tine: forward and level, so the crown never closes into a solid hat.
  beam(ctx, rootX + dir, rootY - 2, rootX + dir * 6, rootY - 3, bone, 3);
  if (tines >= 1) beam(ctx, tipX - dir, tipY + 4, tipX + dir * 4, tipY + 2, bone, 3);
  if (tines >= 2) beam(ctx, tipX, tipY + 2, tipX - dir * 3, tipY - 4, bone, 2);
  if (tines >= 3) beam(ctx, tipX + dir * 2, tipY + 6, tipX + dir * 6, tipY + 4, bone, 2);
  if (tines >= 4) beam(ctx, tipX + dir * 3, tipY + 2, tipX + dir * 6, tipY - 1 + sway, bone, 2);
  put(ctx.g, tipX, tipY - 1, lighten(bone, 0.3));
}

/** A young deer's ear: a leaf swept back off the cranium. */
function deerEar(ctx: Ctx, ex: number, ey: number, len: number, sway: number, far: boolean): void {
  const { g, p, bob } = ctx;
  const y = ey + bob;
  const col = far ? darken(p.body, 0.18) : p.body;
  poly(g, [[ex, y + 1], [ex - 5, y - len + sway], [ex - 8, y - len + 3 + sway], [ex - 3, y + 2]], col);
  poly(
    g,
    [
      [ex - 1, y],
      [ex - 5, y - len + 4 + sway],
      [ex - 6, y - len + 6 + sway],
      [ex - 2, y + 1],
    ],
    far ? p.accent2 : p.belly,
  );
}

/** Cranium, wedge muzzle, nose pad, jaw, eye and cheek. */
function deerHead(
  ctx: Ctx,
  hx: number,
  hy: number,
  skull: [number, number],
  muzzle: number,
  brow: boolean,
): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  // Jaw behind the cheek, so the head reads as a head and not a ball.
  poly(g, [[hx - skull[0] + 2, y + 1], [hx - skull[0] - 1, y + 7], [hx + 5, y + 6]], p.body);
  ellipse(g, hx, y, skull[0], skull[1], p.body);
  poly(
    g,
    [
      [hx + 2, y - 3],
      [hx + muzzle + 3, y - 1],
      [hx + muzzle + 3, y + 3],
      [hx + 2, y + 4],
    ],
    p.body,
  );
  poly(g, [[hx + 4, y + 3], [hx + muzzle + 1, y + 3], [hx + muzzle - 1, y + 6]], p.belly);
  put(g, hx + muzzle + 3, y, INK);
  rect(g, hx + muzzle - 3, y + 3, 3, 1, INK);
  // The eye sits on the face plane, one row above the muzzle root — not on the
  // forehead, which is where a corner-pixel beast eye read as a floating chip.
  // Sclera, pupil, catchlight — the same eye language as the rest of the cast. A dark
  // three-by-three block with one pale pixel in it was eight-ninths shadow, so beside a
  // wolf or a fish the deer looked like it had a smudge on its cheek instead of an eye.
  const ex = hx + 1;
  const ey = y - 3;
  rect(g, ex, ey, 4, 4, EYE_W);
  rect(g, ex + 2, ey, 2, 4, INK);
  put(g, ex, ey, '#ffffff');
  put(g, ex + 2, ey + 1, lighten(p.accent, 0.45));
  rect(g, ex, ey + 4, 4, 1, mix(p.dark, p.body, 0.3));
  if (brow) rect(g, ex - 1, ey - 2, 5, 1, p.dark);
  put(g, hx + 5, y + 5, p.accent);
}

/** Pastern and hoof: two pale pixels under a dark horn. */
function hoof(ctx: Ctx, x: number, y: number, w: number, far: boolean): void {
  const { g, p } = ctx;
  const col = far ? darken(p.belly, 0.22) : p.belly;
  rect(g, x, y, w, 3, col);
  rect(g, x, y + 3, w, 2, p.accent2);
  put(g, x + w - 1, y + 4, INK);
}

/** A slim deer leg with a knee: thigh, cannon, hoof. */
function deerLeg(ctx: Ctx, x: number, y: number, w: number, h: number, far: boolean): void {
  const { g, p } = ctx;
  const col = far ? darken(p.body, 0.16) : p.body;
  const knee = Math.max(2, Math.round(h * 0.45));
  rect(g, x, y, w, knee, col);
  rect(g, x + 1, y + knee, w - 1, h - knee, col);
  rect(g, x + w - 2, y, 1, h, far ? darken(p.dark, 0.1) : p.dark);
  hoof(ctx, x + 1, y + h, w - 1, far);
}

/** The short upright deer tail, with the white underside. */
function deerTail(ctx: Ctx, x: number, y: number, len: number, sway: number): void {
  const { g, p, bob } = ctx;
  const yy = y + bob;
  poly(g, [[x + 1, yy], [x - 2 + sway, yy - len], [x + 4 + sway, yy - len + 1], [x + 5, yy + 1]], p.body);
  poly(g, [[x + 2, yy - 1], [x - 1 + sway, yy - len + 2], [x + 3 + sway, yy - len + 3]], p.belly);
}

function stagSpriglet(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 44 + bob;
  const breath = frame === 2 || frame === 5 ? 1 : 0;
  /*
   * Silhouette first, third attempt (0.76.28), and this attempt started by
   * changing the note rather than the code.
   *
   * The first three attempts were all a horizontal loaf on four legs with a head
   * on a neck, and all three read as a llama at 1x — a horizontal mass on four
   * legs *is* a quadruped, whatever is painted on it. So the form changed: the
   * seed stands up. Body vertical and taller than wide, two root-halves split at
   * the bottom as its only legs, the coat split down the back with the pale inner
   * seed showing through, and the two cotyledons lifting off the front shoulder
   * line rather than out of the neck. Nothing horizontal above the roots, so it
   * cannot read as an animal with a spine at 1x.
   */
  // The two root-halves: the whole of its leg budget, split like a germinating seed.
  poly(g, [[34, cy + 8], [36, cy + 18], [31, cy + 18], [30, cy + 9]], p.dark);
  poly(g, [[40, cy + 10], [43, cy + 18], [38, cy + 18], [37, cy + 10]], p.body);
  // The seed body: upright, heavy in the hip, narrowing at the crown.
  ellipse(g, 38, cy, 10, 14, p.body);
  ellipse(g, 38, cy + 7, 9, 8, p.body);
  poly(g, [[34, cy - 12], [43, cy - 13], [45, cy - 4], [44, cy + 6], [33, cy + 6]], p.body);
  // The coat split down the back: pale inner seed through a two-pixel seam.
  for (let y = cy - 10; y < cy + 8; y++) {
    put(g, 31, y, y % 4 === 0 ? p.dark : mix(p.body, p.dark, 0.5));
    put(g, 32, y, lighten(p.belly, 0.2));
  }
  // Hip highlight, so the mass has a light side and a dark side.
  rect(g, 38, cy + 6, 5, 2, lighten(p.body, 0.28));
  rect(g, 33, cy + 12, 4, 1, darken(p.body, 0.25));
  // The two cotyledons, lifting off the FRONT shoulder line (the animal faces right).
  poly(g, [[44, cy - 6], [56, cy - 14 - breath], [59, cy - 9 - breath], [46, cy - 1]], p.light);
  poly(g, [[43, cy - 1], [55, cy - 6], [56, cy - 1], [45, cy + 4]], mix(p.light, p.body, 0.45));
  // Leaf midribs, so they read as leaves and not as blades.
  for (let i = 1; i < 9; i++) put(g, 45 + i, cy - 4 - Math.round(i * 0.9), p.body);
  put(g, 48, cy + 1, p.body);
  // Two buds at the crown: vertical domes on short stems, never horizontal tines.
  rect(g, 35, cy - 18, 2, 5, p.body);
  ellipse(g, 35, cy - 20, 3, 3, p.body);
  put(g, 34, cy - 21, p.accent);
  rect(g, 41, cy - 17, 2, 4, mix(p.body, p.dark, 0.3));
  ellipse(g, 41, cy - 19, 2.5, 2.5, mix(p.body, p.dark, 0.3));
  put(g, 41, cy - 20, p.accent);
  coldEye(ctx, 44, cy - 7);
  ctx.geo = { cx: 38, cy, rx: 10, ry: 14, hx: 41, hy: cy - 8, hr: 7, legTop: cy + 10, ground: cy + 18 };
}

function stagThistle(ctx: Ctx): void {
  const { g, p, bob, frame, detail } = ctx;
  const cy = 41;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  deerLeg(ctx, 15, cy + 3 + bob, 5, 9, true);
  deerLeg(ctx, 31, cy + 3 + bob, 5, 9, true);
  deerTail(ctx, 14, cy - 3, 8, sway);
  ellipse(g, 29, cy + bob, 15, 9, p.body);
  poly(g, [[19, cy + 5 + bob], [29, cy + 7 + bob], [38, cy + 5 + bob], [36, cy + 9 + bob], [22, cy + 9 + bob]], mix(p.belly, p.body, 0.4));
  // Shoulder: a shadow under the blade, not a pale patch on the flank.
  poly(g, [[34, cy - 5 + bob], [39, cy - 6 + bob], [40, cy + 1 + bob], [35, cy + 1 + bob]], p.dark);
  put(g, 36, cy - 4 + bob, p.body);
  put(g, 35, cy - 2 + bob, p.body);
  deerLeg(ctx, 22, cy + 4 + bob, 6, 10, false);
  deerLeg(ctx, 39, cy + 4 + bob, 6, 10, false);
  poly(g, [[33, cy - 4 + bob], [39, cy - 15 + bob], [47, cy - 12 + bob], [43, cy + 1 + bob]], p.body);
  // The first mane: three tufts down the back of the neck.
  for (let i = 0; i < 3; i++) {
    const mx = 32 + i * 2;
    const my = cy - 5 - i * 3 + bob;
    poly(g, [[mx, my], [mx - 3, my - 4], [mx + 3, my - 1]], p.accent2);
    put(g, mx - 2, my - 4, p.accent);
  }
  deerEar(ctx, 40, cy - 24, 11, sway, true);
  deerHead(ctx, 45, cy - 19, [8.5, 7], 8, true);
  antler(ctx, 42, cy - 27 + bob, -1, 2, sway);
  antler(ctx, 47, cy - 27 + bob, 1, 2, -sway);
  deerEar(ctx, 39, cy - 23, 10, sway, false);
  if (detail > 0) {
    for (let i = 0; i < 3; i++) put(g, 24 + i * 6, cy - 2 + bob + (i % 2) * 3, p.accent);
  }
}

function stagBriar(ctx: Ctx): void {
  const { g, p, bob, frame, detail } = ctx;
  const cy = 38;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  deerLeg(ctx, 13, cy + 3 + bob, 6, 10, true);
  deerLeg(ctx, 30, cy + 3 + bob, 6, 10, true);
  deerTail(ctx, 12, cy - 4, 10, sway);
  ellipse(g, 28, cy + bob, 18, 10, p.body);
  poly(g, [[17, cy + 5 + bob], [28, cy + 8 + bob], [40, cy + 6 + bob], [38, cy + 11 + bob], [20, cy + 10 + bob]], mix(p.belly, p.body, 0.4));
  // Stone shoulder plates: the Verdant/Stone half of the family.
  poly(g, [[31, cy - 8 + bob], [40, cy - 9 + bob], [42, cy - 1 + bob], [33, cy + 1 + bob]], p.accent2);
  poly(g, [[33, cy - 7 + bob], [38, cy - 8 + bob], [39, cy - 4 + bob], [34, cy - 3 + bob]], p.dark);
  for (let i = 0; i < 3; i++) put(g, 33 + i * 2, cy - 6 + bob, p.belly);
  deerLeg(ctx, 21, cy + 4 + bob, 7, 12, false);
  deerLeg(ctx, 40, cy + 4 + bob, 7, 12, false);
  poly(g, [[33, cy - 4 + bob], [39, cy - 16 + bob], [48, cy - 13 + bob], [44, cy + 1 + bob]], p.body);
  // A heavier mane, moss on the crest of the neck.
  for (let i = 0; i < 5; i++) {
    const mx = 33 + i * 2;
    const my = cy - 5 - i * 2.4 + bob;
    poly(g, [[mx, my], [mx - 4, my - 5], [mx + 3, my - 1]], p.accent2);
    put(g, mx - 3, my - 5, p.accent);
    if (i % 2 === 0) put(g, mx - 2, my - 3, p.belly);
  }
  deerEar(ctx, 41, cy - 24, 12, sway, true);
  deerHead(ctx, 46, cy - 18, [9, 7.5], 9, true);
  antler(ctx, 42, cy - 26 + bob, -1, 4, sway);
  antler(ctx, 48, cy - 26 + bob, 1, 4, -sway);
  deerEar(ctx, 40, cy - 23, 11, sway, false);
  // Moss and stone chips down the flank.
  if (detail > 0) {
    for (let i = 0; i < 4; i++) put(g, 22 + i * 5, cy - 3 + bob + (i % 2) * 4, p.accent);
    put(g, 25, cy + 1 + bob, p.belly);
  }
}

function stagFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) stagSpriglet(ctx);
  else if (ctx.evoStage === 1) stagThistle(ctx);
  else stagBriar(ctx);
}

/** The three names drawn as a deer instead of the shared quadruped plan. */
const STAG_LINE = new Set(['Spriglet', 'Thistlevine', 'Briarwold']);

/* --------------------------------------------------------- the Finlet line */

/**
 * A bespoke fish family. The shared serpent plan drew a coil under a snout,
 * which for these three read as a spiky ball with a face: no pectoral, no
 * caudal, nothing that said "this swims". These are drawn as fish — a tapering
 * body, a forked tail that drives it, a dorsal sail and paired pectorals, an
 * eye and mouth on the front of the head, and a belly that is lighter than the
 * back so the light comes from above.
 */




/**
 * The fish family, second pass. The first pass drew each stage as one wide
 * polygon, so there was no caudal peduncle to break the tail off the body and
 * the tail fin came out as a stub. Every stage now has a waist: a tapering
 * body, a narrow peduncle, then a large forked tail. The dorsal, anal and
 * paired pectoral fins are rooted on the body, not floating beside it, and the
 * light comes from above — lit back, mid flank, dark waterline, pale belly.
 */
/**
 * A ribbon: one tapering stroke along a centreline. The ice-boned line is built
 * out of these, because a serpent is a thickness that changes, and every polygon
 * version of it rounded off into a fish.
 */
function ribbon(
  ctx: Ctx,
  pts: [number, number][],
  radii: number[],
  col: string,
  shift = 0,
): void {
  const { g } = ctx;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const t = (radii[i] + radii[i + 1]) / 2 + shift;
    thickLine(g, x0, y0, x1, y1, t * 2, col);
  }
}

/**
 * The ice-boned line's eye: two lit pixels under one dark lid pixel, the same
 * construction as the coal family (0.76.27). A pale sclera reads as a goggle and
 * a dark block reads as a speck on a 6 px skull; light under a lid is the only
 * shape that survived.
 */
function coldEye(ctx: Ctx, x: number, y: number): void {
  const { g, p } = ctx;
  rect(g, x, y, 2, 2, lighten(p.belly, 0.35));
  put(g, x + 1, y + 1, '#ffffff');
  rect(g, x - 1, y - 1, 4, 1, INK);
}

/** Ribs and spine plates along a ribbon: what makes it a skeleton, not a snake. */
function iceRibs(
  ctx: Ctx,
  pts: [number, number][],
  radii: number[],
  every: number,
  ribCol: string,
  plateCol: string,
  plateSide: 1 | -1,
): void {
  const { g, p } = ctx;
  for (let i = 1; i < pts.length - 1; i++) {
    if (i % every !== 0) continue;
    const [x, y] = pts[i];
    const r = Math.max(1, radii[i]);
    const dirX = pts[i + 1][0] - pts[i - 1][0];
    const dirY = pts[i + 1][1] - pts[i - 1][1];
    const len = Math.hypot(dirX, dirY) || 1;
    // Perpendicular across the body: the rib crosses the ribbon from spine to skin.
    const nx = -dirY / len;
    const ny = dirX / len;
    for (let k = 1; k <= Math.max(1, r); k++) {
      const px = Math.round(x + nx * k);
      const py = Math.round(y + ny * k);
      put(g, px, py, k === r ? ribCol : mix(ribCol, p.belly, 0.55));
    }
    // Spine plate: a two-pixel tooth on the outside of the curve.
    const sx = Math.round(x - nx * plateSide * (r + 0.5));
    const sy = Math.round(y - ny * plateSide * (r + 0.5));
    put(g, sx, sy, plateCol);
    put(g, sx - 1, sy - plateSide, plateCol);
    put(g, sx, sy - plateSide, lighten(plateCol, 0.25));
  }
}

function fishFinlet(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 46 + bob;
  const wag = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  /*
   * Silhouette first (0.76.28). The note: "a finger-length river-runner, no
   * longer than a thumb, all tail and one bright stripe."
   *
   * The brief for the line: stage one is a small cold blob with a visible spine
   * bead; growth is length and ribs, not a new accessory. So this is a drop of
   * cold water — pale skin, a thread of tail off the back of it, one bright
   * stripe — and the spine bead is the only hard thing visible inside it.
   */
  ribbon(
    ctx,
    [
      [34, cy + 7],
      [41, cy + 3],
      [47, cy - 3],
      [48, cy - 11 + wag],
      [44, cy - 15 + wag],
    ],
    [2, 2, 2, 2, 1],
    p.body,
  );
  put(g, 48, cy - 12 + wag, p.body);
  ellipse(g, 45, cy - 3, 7, 7, p.light);
  ellipse(g, 47, cy + 2, 4, 4, p.light);
  // The one bright stripe: a band across the drop, and the pale under-edge.
  rect(g, 40, cy + 1, 9, 2, lighten(p.belly, 0.3));
  rect(g, 42, cy + 4, 7, 1, mix(p.light, p.belly, 0.5));
  // The spine bead, and its echo at the tail root.
  rect(g, 46, cy - 2, 2, 2, lighten(p.belly, 0.45));
  put(g, 46, cy - 2, '#ffffff');
  put(g, 41, cy + 4, lighten(p.belly, 0.3));
  coldEye(ctx, 48, cy - 5);
  ctx.geo = { cx: 45, cy: cy - 3, rx: 7, ry: 7, hx: 47, hy: cy - 2, hr: 5, legTop: cy + 8, ground: cy + 12 };
}

function fishShoal(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 44 + bob;
  const wag = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 3);
  /*
   * Stage two: the bead stretched into a short ribbon. The note says the fins
   * grew into a fan it flashes; the brief says the ribs start showing here. Both:
   * the ribbon, the fan standing off the shoulder, and four rib ticks with a
   * spine plate over each of them — the first time the skeleton is visible.
   */
  const path: [number, number][] = [
    [30, cy + 8],
    [38, cy + 4],
    [43, cy - 2],
    [44, cy - 9],
    [48, cy - 14 + wag],
    [46, cy - 19 + wag],
  ];
  const radii = [1, 3, 4, 4, 2, 1];
  ribbon(ctx, path, radii, p.light);
  ellipse(g, 47, cy + 2, 6, 5, p.light);
  // The fan: a slab standing off the back, one lit glint along its leading edge.
  poly(g, [[41, cy - 1], [28, cy - 10], [33, cy - 15], [44, cy - 10], [45, cy - 4]], p.body);
  rect(g, 33, cy - 11, 5, 1, p.light);
  iceRibs(ctx, path, radii, 1, p.body, p.body, 1);
  // The stripe that ties it to stage one, and the spine bead at the tail root.
  rect(g, 42, cy + 2, 6, 2, p.body);
  rect(g, 44, cy - 4, 2, 2, lighten(p.belly, 0.45));
  coldEye(ctx, 48, cy - 1);
  ctx.geo = { cx: 42, cy: cy - 2, rx: 9, ry: 8, hx: 48, hy: cy + 2, hr: 5, legTop: cy + 8, ground: cy + 12 };
}

function fishTidal(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 26 + bob;
  const wag = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  /*
   * Stage three, the ice-boned serpent: "longer than a lane and thin as a rope of
   * ice, its spine countable through the skin."
   *
   * No legs and no fish tail fin. One tapering ribbon half as thick as the first
   * two attempts — at 5 px the coil showed daylight between its turns, at 8 px it
   * filled in and read as a boot both times. Pale translucent skin over a paler
   * spine band, the ribs crossing it in mid tone, ice plates along the outside of
   * the curve, and a flat blade at the end of the tail.
   */
  const path: [number, number][] = [
    [52, cy + 3],
    [47, cy + 8],
    [43, cy + 15],
    [41, cy + 23],
    [44, cy + 30],
    [50, cy + 35],
    [52, cy + 42],
    [47, cy + 47],
    [39, cy + 46],
    [34, cy + 41],
    [35, cy + 35],
  ];
  const radii = [1, 1.5, 2, 2.5, 2.5, 2, 2, 1.5, 1.5, 1, 1];
  ribbon(ctx, path, radii, p.light);
  // The spine band: the body is translucent, so the skeleton is darker, not
  // lighter, and it runs one pixel wide down the centre of the rope.
  ribbon(ctx, path, radii.map((r) => Math.max(0.5, r * 0.35)), mix(p.light, p.body, 0.35));
  iceRibs(ctx, path, radii, 1, p.body, mix(p.body, p.dark, 0.3), 1);
  // Head: the only solid part of the animal, chin forward, jaw line in ink.
  poly(g, [[48, cy + 1], [55, cy + 1], [59, cy + 5], [55, cy + 8], [49, cy + 7]], p.light);
  poly(g, [[50, cy + 6], [56, cy + 7], [55, cy + 9], [50, cy + 8]], p.body);
  rect(g, 52, cy + 2, 5, 1, p.belly);
  // Blade at the tail: flat ice, with one edge lit.
  poly(g, [[34, cy + 39], [28, cy + 32 + wag], [33, cy + 34], [37, cy + 39]], p.light);
  put(g, 31, cy + 34 + wag, mix(p.light, p.body, 0.4));
  // Gills: two ticks behind the jaw, which is where a serpent's neck reads.
  put(g, 50, cy + 4, p.body);
  put(g, 49, cy + 5, p.body);
  coldEye(ctx, 54, cy + 3);
  ctx.geo = { cx: 44, cy: cy + 24, rx: 14, ry: 24, hx: 55, hy: cy + 4, hr: 6, legTop: cy + 45, ground: cy + 49 };
  if (frame === 3 || frame === 6) put(g, 40, cy + 20, lighten(p.belly, 0.4));
}

function fishFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) fishFinlet(ctx);
  else if (ctx.evoStage === 1) fishShoal(ctx);
  else fishTidal(ctx);
}

/** The three names drawn as fish instead of the shared serpent plan. */
const FISH_LINE = new Set(['Finlet', 'Shoalfin', 'Tidalisk']);

/** Krakenet (Tide), 0.76.41. The legs are the shape: a hard-edged mantle with a clear rim,
 *  and eight arms counted and evenly spaced, each with a visible joint. The dex flavour says
 *  "nine arms"; the element rule caps the count at eight so the arms can be counted at 1x. */
function krakenetArms(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 20 + bob;
  const mid = p.body;
  const pale = p.belly;
  const dark = p.dark;
  const edge = mix(dark, INK, 0.55);
  const rim = lighten(pale, 0.2);
  const wave = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 1);
  // Eight arms, evenly spaced, each two straight segments with a joint bead. Arms start
  // 3 px inside the mantle so they cannot come free on the hurt warp.
  // Nine arms, as the dex text says, evenly spaced around the mantle: five forward, four behind.
  const arms: [number, number][] = [
    [-21, 13], [-16, 18], [-9, 21], [-2, 22], [5, 21], [13, 18], [20, 14], [-23, 7], [22, 6],
  ];
  for (let i = 0; i < arms.length; i++) {
    const [dx, dy] = arms[i];
    const sx = 32 + Math.round(dx * 0.25);
    const sy = cy + 7;
    const kx = 32 + Math.round(dx * 0.62);
    const ky = sy + Math.round(dy * 0.5);
    const tx = 32 + dx;
    const ty = sy + dy + wave;
    thickLine(g, sx, sy, kx, ky, 4, mid);
    thickLine(g, kx, ky, tx, ty, 2, mid);
    // The joint: one pale bead and one dark pixel, so every arm has a kink you can count.
    rect(g, kx - 1, ky - 1, 2, 2, rim);
    put(g, kx + 1, ky + 1, edge);
    put(g, tx, ty, edge);
    if (i < 8) put(g, tx, ty - 1, rim);
  }
  // The mantle: a hard hexagon, wider than the head, with a clear rim band on top.
  poly(g, [[20, cy + 8], [22, cy - 6], [30, cy - 12], [40, cy - 11], [46, cy - 4], [44, cy + 8], [32, cy + 12]], mid);
  poly(g, [[23, cy - 4], [30, cy - 10], [40, cy - 9], [43, cy - 3], [25, cy + 2]], lighten(mid, 0.16));
  // The rim: a pale band along the top edge, and the dark meeting line under it.
  rect(g, 24, cy - 10, 14, 2, rim);
  thickLine(g, 22, cy - 8, 44, cy - 6, 1, edge);
  thickLine(g, 25, cy + 2, 43, cy - 3, 1, edge);
  // Two eyes low on the mantle, each under its own lid.
  rect(g, 28, cy - 2, 2, 2, pale);
  rect(g, 36, cy - 2, 2, 2, pale);
  put(g, 29, cy - 1, '#ffffff');
  put(g, 37, cy - 1, '#ffffff');
  rect(g, 27, cy - 3, 4, 1, INK);
  rect(g, 35, cy - 3, 4, 1, INK);
  // Three suckers on the front arms: pale beads, so the arms read as arms.
  for (const [x, y] of [[22, cy + 14], [32, cy + 16], [42, cy + 14]] as [number, number][]) {
    put(g, x, y, rim);
  }
  rect(g, 10, ground - 1, 44, 1, edge);
  ctx.geo = { cx: 32, cy, rx: 13, ry: 10, hx: 32, hy: cy - 2, hr: 6, legTop: cy + 7, ground };
}

/** Foamwright (Tide). Foam is round, so the foam is a row of round caps on a straight line,
 *  each cap with the dark line under it, and the row is dead level. */
function foamwrightCaps(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const rim = lighten(pale, 0.25);
  // Four caps in a row along one straight line: each a circle, each overlapping the last,
  // with the dark line under every cap where it meets the one below.
  const caps: [number, number, number][] = [[19, cy, 7], [28, cy - 2, 8], [37, cy, 7], [44, cy + 2, 5]];
  for (const [x, y, r] of caps) {
    ellipse(g, x, y, r, r, mid);
    ellipse(g, x - 1, y - 1, r - 2, r - 2, rim);
    // The dark line under the cap: what separates one bubble from the next at 1x.
    thickLine(g, x - r + 1, y + r - 1, x + r - 1, y + r - 1, 1, edge);
  }
  // The shape it made: a hard arch of foam grown out of the last cap, not standing beside the
  // row. It shares three pixels with cap four, so the hurt warp cannot pull it free.
  poly(g, [[39, cy + 4], [40, cy - 3], [44, cy - 7], [48, cy - 3], [49, cy + 4]], lighten(pale, 0.1));
  thickLine(g, 40, cy - 3, 44, cy - 7, 1, edge);
  thickLine(g, 44, cy - 7, 48, cy - 3, 1, edge);
  rect(g, 42, cy + 1, 5, 1, edge);
  // Two eyes on the second cap, each under its own wet lid.
  rect(g, 26, cy - 3, 2, 2, pale);
  rect(g, 30, cy - 3, 2, 2, pale);
  put(g, 27, cy - 2, '#ffffff');
  put(g, 31, cy - 2, '#ffffff');
  rect(g, 25, cy - 4, 4, 1, INK);
  rect(g, 29, cy - 4, 4, 1, INK);
  // Drips under the caps. Two of them run all the way to the ground line, so the foam and the
  // dark base rim are one piece of ink - a 1 px rim floating under the row counted as a second
  // mass on the hurt warp.
  for (const [x, d] of [[22, 3], [27, ground - 1 - (cy + 6)], [33, 4], [38, ground - 1 - (cy + 6)]] as [number, number][]) {
    rect(g, x, cy + 6, 1, d, rim);
  }
  rect(g, 12, ground - 1, 47, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 16, ry: 9, hx: 29, hy: cy - 2, hr: 6, legTop: cy + 5, ground };
}

/** Stone, 0.76.44. A rock is flat plate faces meeting at hard corners. Three values: a lit face,
 *  a mid face and a shadow face, with a dark line where two faces meet. A crack is a dark line on
 *  both sides, never a channel of background. Grey is built from belly, light and dark - never
 *  from accent, because accent2 follows the second type. */
function stoneFace(
  g: Ctx['g'],
  x: number,
  y: number,
  w: number,
  h: number,
  lit: string,
  mid: string,
  edge: string,
): void {
  // A quad face with a lit top strip and a dark corner line: the three values of one plate.
  poly(g, [[x, y + h], [x + 1, y], [x + w - 1, y], [x + w, y + h]], mid);
  rect(g, x + 1, y, w - 2, 2, lit);
  thickLine(g, x + 1, y, x + 1, y + h, 1, edge);
  thickLine(g, x + 1, y, x + w - 1, y, 1, edge);
  rect(g, x + 1, y + h - 1, w - 2, 1, edge);
}

/** Pebblit: one loose cobble on four legs too short to be useful, one flat face as a brow. */
function pebblitCobble(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 10 + bob;
  const mid = mix(p.body, p.belly, 0.35);
  const lit = lighten(mid, 0.2);
  const edge = mix(p.dark, INK, 0.5);
  for (const x of [22, 27, 33, 38]) rect(g, x, cy + 4, 3, ground - cy - 4, mix(p.dark, mid, 0.3));
  // One cobble: five faces, hard corners.
  poly(g, [[20, cy + 5], [21, cy - 3], [28, cy - 6], [37, cy - 4], [40, cy + 2], [36, cy + 6], [24, cy + 7]], mid);
  stoneFace(g, 22, cy - 3, 8, 7, lit, lighten(mid, 0.08), edge);
  stoneFace(g, 30, cy - 4, 8, 8, lit, mid, edge);
  // The brow: one flat face standing out over the eyes.
  rect(g, 24, cy - 5, 12, 2, lit);
  thickLine(g, 24, cy - 3, 36, cy - 3, 1, edge);
  rect(g, 27, cy - 1, 2, 2, edge);
  rect(g, 32, cy - 1, 2, 2, edge);
  rect(g, 20, ground - 1, 21, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 10, ry: 7, hx: 31, hy: cy - 2, hr: 5, legTop: cy + 4, ground };
}

/** Cragjaw: hearth-sized, the jaw fused into a wedge of layered rock, used as a plough. */
function cragjawPlough(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 14 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const edge = mix(p.dark, INK, 0.5);
  for (const [x, k] of [[17, -1], [23, 1], [33, -1], [39, 1]] as [number, number][]) {
    poly(g, [[x, cy + 6], [x + 4, cy + 6], [x + 4 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.3));
  }
  // Three courses of plate, each narrower than the one below.
  stoneFace(g, 15, cy - 2, 16, 9, lit, mid, edge);
  stoneFace(g, 28, cy - 5, 12, 12, lit, lighten(mid, 0.06), edge);
  stoneFace(g, 19, cy - 9, 12, 7, lit, mid, edge);
  // The jaw: a wedge of three layered courses, plough-shaped, at the front.
  for (let i = 0; i < 3; i++) {
    const y = cy - 4 + i * 3;
    poly(g, [[38, y], [50 - i, y + 1], [49 - i, y + 3], [38, y + 3]], i === 1 ? lit : mid);
    thickLine(g, 38, y, 50 - i, y + 1, 1, edge);
  }
  rect(g, 41, cy - 4, 2, 2, edge);
  rect(g, 40, cy - 6, 4, 1, INK);
  rect(g, 14, ground - 1, 37, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 9, hx: 44, hy: cy - 4, hr: 5, legTop: cy + 6, ground };
}

/** Titanslate: a walking quarry face, taller than a house, shedding flat stones. */
function titanslateQuarry(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 26 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const edge = mix(p.dark, INK, 0.5);
  // Four thick legs, and three flat stones shed at the base.
  for (const [x, k] of [[12, -2], [20, 2], [34, -2], [42, 2]] as [number, number][]) {
    poly(g, [[x, cy + 18], [x + 6, cy + 18], [x + 6 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.3));
  }
  for (const [x, w] of [[8, 7], [46, 8], [30, 6]] as [number, number][]) {
    poly(g, [[x, ground - 2], [x + 1, ground - 5], [x + w - 1, ground - 5], [x + w, ground - 2]], lit);
    thickLine(g, x + 1, ground - 5, x + w - 1, ground - 5, 1, edge);
  }
  // Five courses, each wider than the one above, so it is a quarry face and not a tower.
  const courses: [number, number, number][] = [[10, cy + 16, 44], [13, cy + 4, 38], [16, cy - 8, 32], [20, cy - 18, 24], [24, cy - 26, 16]];
  for (let i = 0; i < courses.length; i++) {
    const [x, y, w] = courses[i];
    stoneFace(g, x, y, w, 12, lit, i % 2 === 0 ? mid : lighten(mid, 0.06), edge);
  }
  // Two cracks: a dark line on both sides with the mid face between them.
  for (const [x, y, h] of [[22, cy + 6, 10], [36, cy - 6, 9]] as [number, number, number][]) {
    thickLine(g, x, y, x, y + h, 1, edge);
    thickLine(g, x + 2, y, x + 2, y + h, 1, edge);
  }
  rect(g, 28, cy - 22, 3, 3, edge);
  rect(g, 34, cy - 22, 3, 3, edge);
  rect(g, 27, cy - 25, 5, 1, INK);
  rect(g, 33, cy - 25, 5, 1, INK);
  rect(g, 9, ground - 1, 46, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 22, ry: 22, hx: 32, hy: cy - 22, hr: 6, legTop: cy + 18, ground };
}

/** Gritling: a knuckle of grit with two arms and a grudge, gravel at its feet. */
function gritlingLump(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.2);
  const edge = mix(p.dark, INK, 0.5);
  // Three counted pebbles at the feet, spaced, not scattered.
  for (const [x, w] of [[20, 4], [27, 3], [35, 4]] as [number, number][]) {
    poly(g, [[x, ground - 1], [x + 1, ground - 3], [x + w - 1, ground - 3], [x + w, ground - 1]], lit);
    thickLine(g, x + 1, ground - 3, x + w - 1, ground - 3, 1, edge);
  }
  // The lump: four faces, and two arms of two segments each.
  poly(g, [[24, cy + 6], [25, cy - 4], [31, cy - 8], [38, cy - 5], [39, cy + 5], [31, cy + 8]], mid);
  stoneFace(g, 26, cy - 4, 7, 8, lit, lighten(mid, 0.08), edge);
  stoneFace(g, 33, cy - 4, 6, 8, lit, mid, edge);
  for (const [x, dir] of [[24, -1], [39, 1]] as [number, number][]) {
    thickLine(g, x, cy - 1, x + dir * 6, cy - 4, 2, mid);
    poly(g, [[x + dir * 6, cy - 6], [x + dir * 9, cy - 4], [x + dir * 6, cy - 1]], lit);
    thickLine(g, x + dir * 6, cy - 6, x + dir * 9, cy - 4, 1, edge);
  }
  rect(g, 28, cy - 2, 2, 2, edge);
  rect(g, 33, cy - 2, 2, 2, edge);
  rect(g, 27, cy - 4, 4, 1, INK);
  rect(g, 32, cy - 4, 4, 1, INK);
  rect(g, 19, ground - 1, 22, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 9, ry: 8, hx: 31, hy: cy - 2, hr: 5, legTop: cy + 6, ground };
}

/** Shalefist: fists set into flat slabs, back a ridge of loose shale. */
function shalefistSlabs(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 15 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const edge = mix(p.dark, INK, 0.5);
  for (const [x, k] of [[19, -1], [26, 1]] as [number, number][]) {
    poly(g, [[x, cy + 8], [x + 5, cy + 8], [x + 5 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.3));
  }
  stoneFace(g, 18, cy - 6, 18, 14, lit, mid, edge);
  // The back: five loose shale plates, each overlapping the one below.
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 3;
    const y = cy - 10 - i * 2;
    poly(g, [[x, y + 5], [x + 1, y], [x + 7, y - 1], [x + 8, y + 4]], i % 2 === 0 ? lit : mid);
    thickLine(g, x + 1, y, x + 7, y - 1, 1, edge);
  }
  // The fists: two flat slabs, held forward.
  for (const [x, y] of [[36, cy - 2], [38, cy + 4]] as [number, number][]) {
    poly(g, [[x, y], [x + 8, y - 1], [x + 8, y + 5], [x, y + 6]], lit);
    thickLine(g, x, y, x + 8, y - 1, 1, edge);
    thickLine(g, x, y, x, y + 6, 1, edge);
  }
  rect(g, 24, cy - 2, 2, 2, edge);
  rect(g, 29, cy - 2, 2, 2, edge);
  rect(g, 23, cy - 4, 4, 1, INK);
  rect(g, 28, cy - 4, 4, 1, INK);
  rect(g, 18, ground - 1, 28, 1, edge);
  void frame;
  ctx.geo = { cx: 28, cy, rx: 12, ry: 11, hx: 28, hy: cy - 2, hr: 5, legTop: cy + 8, ground };
}

/** Bedrockon: a walking outcrop with a furnace seam down the chest. */
function bedrockonOutcrop(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 22 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const heat = lighten(p.accent, 0.1);
  const edge = mix(p.dark, INK, 0.5);
  for (const [x, k] of [[15, -2], [23, 2], [33, -2], [41, 2]] as [number, number][]) {
    poly(g, [[x, cy + 14], [x + 6, cy + 14], [x + 6 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.3));
  }
  // Two squat courses and two heavy arms, so it is a boxer and not a stepped pyramid:
  // Titanslate already owns the stepped quarry face.
  stoneFace(g, 12, cy + 8, 36, 12, lit, mid, edge);
  stoneFace(g, 16, cy - 4, 28, 12, lit, lighten(mid, 0.06), edge);
  for (const [x, dir] of [[12, -1], [48, 1]] as [number, number][]) {
    poly(g, [[x, cy + 2], [x + dir * 8, cy - 2], [x + dir * 9, cy + 6], [x, cy + 10]], lit);
    thickLine(g, x, cy + 2, x + dir * 8, cy - 2, 1, edge);
    thickLine(g, x + dir * 8, cy - 2, x + dir * 9, cy + 6, 1, edge);
  }
  // The furnace seam: a bright line down the chest with a dark line on each side.
  rect(g, 30, cy - 6, 2, 18, heat);
  thickLine(g, 29, cy - 6, 29, cy + 12, 1, edge);
  thickLine(g, 32, cy - 6, 32, cy + 12, 1, edge);
  rect(g, 25, cy - 12, 2, 2, edge);
  rect(g, 34, cy - 12, 2, 2, edge);
  rect(g, 24, cy - 14, 4, 1, INK);
  rect(g, 33, cy - 14, 4, 1, INK);
  rect(g, 12, ground - 1, 36, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 17, ry: 18, hx: 30, hy: cy - 12, hr: 5, legTop: cy + 14, ground };
}

/** Flintlet: a chip of flint with a chipped tooth, one spark. */
function flintletChip(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 10 + bob;
  const mid = mix(p.dark, p.body, 0.5);
  const lit = lighten(mid, 0.25);
  const edge = mix(p.dark, INK, 0.5);
  for (const x of [26, 32]) rect(g, x, cy + 4, 2, ground - cy - 4, mid);
  // The chip: a sharp wedge, three faces, one chipped tooth at the front.
  poly(g, [[22, cy + 5], [23, cy - 5], [30, cy - 9], [37, cy - 3], [36, cy + 5], [28, cy + 7]], mid);
  stoneFace(g, 24, cy - 4, 7, 8, lit, lighten(mid, 0.1), edge);
  stoneFace(g, 31, cy - 4, 5, 8, lit, mid, edge);
  poly(g, [[37, cy - 2], [41, cy], [37, cy + 2]], lit);
  thickLine(g, 37, cy - 2, 41, cy, 1, edge);
  // One spark: a 2 px bright cross, inside the outline of the chip.
  put(g, 33, cy - 6, lighten(p.accent, 0.35));
  put(g, 34, cy - 6, lighten(p.accent, 0.2));
  rect(g, 27, cy - 2, 2, 2, edge);
  rect(g, 32, cy - 2, 2, 2, edge);
  rect(g, 26, cy - 4, 4, 1, INK);
  rect(g, 31, cy - 4, 4, 1, INK);
  rect(g, 24, ground - 1, 16, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 8, ry: 7, hx: 32, hy: cy - 2, hr: 5, legTop: cy + 4, ground };
}

/** Flintlance: forearms grown into long sparking blades, walked with them crossed. */
function flintlanceBlades(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 15 + bob;
  const mid = mix(p.dark, p.body, 0.5);
  const lit = lighten(mid, 0.25);
  const edge = mix(p.dark, INK, 0.5);
  for (const [x, k] of [[22, -1], [30, 1]] as [number, number][]) {
    poly(g, [[x, cy + 8], [x + 5, cy + 8], [x + 5 + k, ground - 1], [x + k, ground - 1]], mid);
  }
  stoneFace(g, 21, cy - 7, 16, 15, lit, mid, edge);
  // Two long blades, crossed in front of the chest, each a straight wedge.
  for (const [x, y, dx, dy] of [[36, cy - 4, 10, 12], [37, cy + 4, 9, -12]] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + dx, y + dy], [x + dx - 3, y + dy + 2], [x - 1, y + 3]], lit);
    thickLine(g, x, y, x + dx, y + dy, 1, edge);
    put(g, x + dx - 1, y + dy + 1, lighten(p.accent, 0.3));
  }
  rect(g, 25, cy - 3, 2, 2, edge);
  rect(g, 30, cy - 3, 2, 2, edge);
  rect(g, 24, cy - 5, 4, 1, INK);
  rect(g, 29, cy - 5, 4, 1, INK);
  rect(g, 21, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 28, cy, rx: 11, ry: 11, hx: 28, hy: cy - 3, hr: 5, legTop: cy + 8, ground };
}

/** Marlbug: a soft clay grub pressing river silt into plates along its back. Chalk pale, low
 *  contrast, and the plates are thin so it never reads as the Frost plate or the Verdant shell. */
function marlbugGrub(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 9 + bob;
  const mid = mix(p.belly, p.body, 0.35);
  const lit = lighten(mid, 0.15);
  const edge = mix(p.dark, INK, 0.35);
  // Four thin silt plates along the back, each 2 px thick.
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 6;
    poly(g, [[x, cy - 2], [x + 1, cy - 5], [x + 5, cy - 5], [x + 6, cy - 2]], i % 2 === 0 ? lit : mid);
    thickLine(g, x + 1, cy - 5, x + 5, cy - 5, 1, edge);
  }
  // The soft body: a low grub, straight edges but thin, with six short legs.
  poly(g, [[18, cy + 4], [19, cy - 2], [26, cy - 4], [38, cy - 3], [43, cy + 1], [41, cy + 5], [22, cy + 6]], mid);
  rect(g, 21, cy, 18, 2, lit);
  for (const x of [22, 27, 32, 37]) rect(g, x, cy + 5, 1, ground - cy - 5, edge);
  rect(g, 40, cy - 1, 2, 2, edge);
  rect(g, 39, cy - 3, 4, 1, INK);
  rect(g, 18, ground - 1, 26, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 13, ry: 5, hx: 41, hy: cy - 1, hr: 5, legTop: cy + 5, ground };
}

/** Marlcarapace: a walking segment of riverbank, six plates packed with reeds and bricks. */
function marlcarapaceBank(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 13 + bob;
  const mid = mix(p.belly, p.body, 0.35);
  const lit = lighten(mid, 0.15);
  const brick = mix(p.dark, p.body, 0.4);
  const edge = mix(p.dark, INK, 0.35);
  // Six plates in two rows, each with a brick or a reed in it.
  const plates: [number, number, number, number][] = [
    [14, cy + 2, 10, 7], [25, cy + 3, 10, 7], [36, cy + 2, 9, 7],
    [17, cy - 5, 9, 6], [27, cy - 4, 9, 6], [36, cy - 5, 8, 5],
  ];
  for (let i = 0; i < plates.length; i++) {
    const [x, y, w, h] = plates[i];
    stoneFace(g, x, y, w, h, lit, i % 2 === 0 ? mid : lighten(mid, 0.08), edge);
    if (i % 2 === 0) rect(g, x + 2, y + 3, 3, 2, brick);
    else rect(g, x + 3, y + 2, 1, 3, mix(p.accent, INK, 0.3));
  }
  // One seam open: a dark gap with a pale inner edge, so it breathes.
  rect(g, 34, cy + 4, 2, 4, mix(p.dark, INK, 0.6));
  rect(g, 36, cy + 4, 1, 4, lit);
  for (const x of [18, 24, 31, 38]) rect(g, x, cy + 8, 1, ground - cy - 8, edge);
  rect(g, 43, cy - 1, 2, 2, edge);
  rect(g, 42, cy - 3, 4, 1, INK);
  rect(g, 13, ground - 1, 32, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 8, hx: 44, hy: cy - 1, hr: 5, legTop: cy + 8, ground };
}

/** Quarrycub: a stone-furred cub with shovel paws. */
function quarrycubShovel(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const edge = mix(p.dark, INK, 0.5);
  for (const x of [21, 27, 33]) rect(g, x, cy + 5, 3, ground - cy - 5, mix(p.dark, mid, 0.3));
  stoneFace(g, 19, cy - 4, 14, 10, lit, mid, edge);
  stoneFace(g, 31, cy - 6, 11, 12, lit, lighten(mid, 0.06), edge);
  // Head: a block with a flat brow, and two shovel paws in front.
  poly(g, [[40, cy - 6], [47, cy - 7], [48, cy - 1], [41, cy + 1]], mid);
  rect(g, 41, cy - 6, 6, 2, lit);
  rect(g, 43, cy - 3, 2, 2, edge);
  rect(g, 42, cy - 5, 4, 1, INK);
  for (const [x, y] of [[37, cy + 2], [42, cy + 4]] as [number, number][]) {
    poly(g, [[x, y], [x + 5, y - 1], [x + 6, y + 3], [x + 1, y + 4]], lit);
    thickLine(g, x, y, x + 5, y - 1, 1, edge);
  }
  rect(g, 18, ground - 1, 31, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 13, ry: 8, hx: 44, hy: cy - 4, hr: 5, legTop: cy + 5, ground };
}

/** Quarryclaw: breaker-bar forelegs and the spoil it cannot leave behind. */
function quarryclawBreaker(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 17 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const edge = mix(p.dark, INK, 0.5);
  for (const [x, k] of [[18, -1], [25, 1], [34, -1], [41, 1]] as [number, number][]) {
    poly(g, [[x, cy + 8], [x + 5, cy + 8], [x + 5 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.3));
  }
  stoneFace(g, 16, cy - 6, 18, 14, lit, mid, edge);
  stoneFace(g, 32, cy - 8, 12, 16, lit, lighten(mid, 0.06), edge);
  // Spoil on the back: four counted blocks, spaced.
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 5;
    poly(g, [[x, cy - 8], [x + 1, cy - 12], [x + 4, cy - 12], [x + 5, cy - 8]], i % 2 === 0 ? lit : mid);
    thickLine(g, x + 1, cy - 12, x + 4, cy - 12, 1, edge);
  }
  // Breaker bars: two long forelegs ending in a flat chisel.
  for (const [x, y] of [[43, cy - 2], [44, cy + 5]] as [number, number][]) {
    poly(g, [[x, y], [x + 7, y + 6], [x + 6, y + 9], [x, y + 4]], lit);
    thickLine(g, x, y, x + 7, y + 6, 1, edge);
    rect(g, x + 6, y + 8, 3, 2, mid);
  }
  rect(g, 45, cy - 6, 2, 2, edge);
  rect(g, 44, cy - 8, 4, 1, INK);
  rect(g, 15, ground - 1, 33, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 11, hx: 46, hy: cy - 5, hr: 5, legTop: cy + 8, ground };
}

/** Gneissel: a short stone snake with rope-thick bands and a blunt chipped snout. */
function gneisselBands(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 8 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const dark = mix(p.dark, mid, 0.3);
  const edge = mix(p.dark, INK, 0.5);
  // Three bands, each a block of stone, alternating tone, laid along a straight line.
  const bands: [number, number, number][] = [[16, 8, 0], [25, 9, 1], [35, 8, 0]];
  for (const [x, w, tone] of bands) {
    poly(g, [[x, cy + 5], [x + 1, cy - 3], [x + w - 1, cy - 4], [x + w, cy + 4]], tone === 0 ? mid : dark);
    rect(g, x + 1, cy - 3, w - 2, 2, tone === 0 ? lit : lighten(dark, 0.15));
    thickLine(g, x + 1, cy - 3, x + 1, cy + 5, 1, edge);
    rect(g, x + 1, cy + 4, w - 2, 1, edge);
  }
  // The snout: blunt, chipped, with two eyes under one brow.
  poly(g, [[43, cy - 3], [48, cy - 2], [48, cy + 3], [43, cy + 4]], mid);
  put(g, 48, cy - 1, lit);
  rect(g, 44, cy - 1, 2, 2, edge);
  rect(g, 43, cy - 3, 4, 1, INK);
  rect(g, 15, ground - 1, 34, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 5, hx: 45, hy: cy - 1, hr: 5, legTop: cy + 5, ground };
}

/** Sandwrithe: a long braid of sandstone and slate, seven bands, pouring through cracks. */
function sandwritheBraid(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 10 + bob;
  const mid = mix(p.body, p.belly, 0.3);
  const lit = lighten(mid, 0.18);
  const dark = mix(p.dark, mid, 0.3);
  const edge = mix(p.dark, INK, 0.5);
  // Seven bands along a shallow S, each a block, alternating sandstone and slate.
  // Each band overlaps the next by 1 px. Bands that only touch split into two masses on the
  // hurt warp, the same fault as Scoria's pile.
  const bands: [number, number, number, number][] = [
    [8, cy + 2, 8, 0], [15, cy - 2, 8, 1], [22, cy - 5, 8, 0], [29, cy - 6, 8, 1],
    [36, cy - 4, 8, 0], [43, cy - 1, 8, 1], [50, cy + 2, 7, 0],
  ];
  for (const [x, y, w, tone] of bands) {
    poly(g, [[x, y + 5], [x + 1, y - 2], [x + w - 1, y - 3], [x + w, y + 4]], tone === 0 ? mid : dark);
    rect(g, x + 1, y - 2, w - 2, 2, tone === 0 ? lit : lighten(dark, 0.15));
    thickLine(g, x + 1, y - 2, x + 1, y + 5, 1, edge);
    rect(g, x + 1, y + 4, w - 2, 1, edge);
  }
  // The head at the front: blunt, with two eyes under one brow. It overlaps the last band.
  poly(g, [[55, cy], [60, cy + 2], [58, cy + 6], [54, cy + 5]], mid);
  rect(g, 56, cy + 2, 2, 2, edge);
  rect(g, 55, cy, 4, 1, INK);
  // Two feet of stone reach the ground line, so the braid and the base rim are one piece of ink.
  rect(g, 12, cy + 4, 3, ground - cy - 4, mid);
  rect(g, 40, cy + 2, 3, ground - cy - 2, mid);
  rect(g, 7, ground - 1, 54, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 26, ry: 6, hx: 57, hy: cy + 2, hr: 5, legTop: cy + 5, ground };
}

/** Basaltine: the heaviest read in Stone by width and course count, not by scale. Four
 *  courses, a 30 px base, and no legs at all. */
function basaltineColumn(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  const mid = mix(p.dark, p.body, 0.45);
  const lit = lighten(mid, 0.2);
  const edge = mix(p.dark, INK, 0.5);
  // Four courses of the SAME width on a wider plinth: a column, not a pyramid. Titanslate
  // already owns the tapering quarry face, so Basaltine is heavy by width and course count.
  const courses: [number, number, number][] = [[13, cy + 8, 34], [15, cy + 1, 30], [15, cy - 5, 30], [15, cy - 11, 30]];
  for (let i = 0; i < courses.length; i++) {
    const [x, y, w] = courses[i];
    stoneFace(g, x, y, w, 7, lit, i % 2 === 0 ? mid : lighten(mid, 0.06), edge);
  }
  // Two vertical joints, so the courses read as blocks and not as a stack of planks.
  for (const x of [24, 36]) rect(g, x, cy + 1, 1, 7, edge);
  // The face, low in the second course, each eye under its own brow.
  rect(g, 26, cy + 3, 3, 3, edge);
  rect(g, 33, cy + 3, 3, 3, edge);
  rect(g, 25, cy + 1, 5, 1, INK);
  rect(g, 32, cy + 1, 5, 1, INK);
  rect(g, 14, ground - 1, 32, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 12, hx: 31, hy: cy + 3, hr: 6, legTop: cy + 8, ground };
}

/** A counted bolt: straight 1 px segments at hard angles, one bright core at the first elbow. */
function boltG(
  g: Grid,
  pts: [number, number][],
  edge: string,
  body: string,
  core: string,
): void {
  for (let i = 1; i < pts.length; i++) thickLine(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, body);
  for (const [x, y] of pts) put(g, x, y, body);
  if (pts.length > 2) put(g, pts[1][0], pts[1][1], core);
  put(g, pts[0][0], pts[0][1], edge);
}

/** Zaplet: a fist-sized puff with spiked fur, a tin collar ring and one two-segment bolt. */
function zapletPuff(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.3);
  const lit = lighten(fur, 0.22);
  // Seven spikes of standing fur, counted around the top of the puff.
  for (let i = 0; i < 7; i++) {
    const x = 24 + i * 3;
    poly(g, [[x, cy - 3], [x + 1, cy - 8 - (i % 2)], [x + 2, cy - 3]], fur);
    thickLine(g, x, cy - 3, x + 1, cy - 8 - (i % 2), 1, edge);
  }
  ellipse(g, 32, cy + 1, 9, 6, fur);
  rect(g, 25, cy - 1, 14, 4, lit);
  // Tin collar ring: one small use of the accent.
  rect(g, 27, cy + 5, 10, 1, mix(p.body, p.dark, 0.32));
  put(g, 27, cy + 4, edge);
  put(g, 36, cy + 4, edge);
  // One bolt of two segments over the back, core inside.
  boltG(g, [[43, cy - 13], [46, cy - 8], [44, cy - 4], [47, cy + 1]], edge, mix(mix(p.body, p.dark, 0.32), p.light, 0.45), lighten(mix(p.body, p.dark, 0.32), 0.35));
  eye(g, 28, cy - 2, 2, 3);
  eye(g, 35, cy - 2, 2, 3);
  for (const x of [28, 34]) rect(g, x, cy + 6, 2, ground - cy - 6, mix(p.dark, fur, 0.3));
  rect(g, 26, ground - 1, 14, 1, edge);
}

/** Sparkspur: the ruff set into five copper points and six bolt segments in three forks. */
function sparkspurRuff(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 19 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.25);
  const lit = lighten(fur, 0.2);
  const arc = mix(mix(p.body, p.dark, 0.32), p.light, 0.45);
  // Five copper points of the ruff, each 2 px apart, on a hard rim.
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 5;
    poly(g, [[x, cy - 2], [x + 2, cy - 13 - (i === 2 ? 2 : 0)], [x + 4, cy - 2]], fur);
    thickLine(g, x, cy - 2, x + 2, cy - 13 - (i === 2 ? 2 : 0), 1, edge);
    put(g, x + 2, cy - 13 - (i === 2 ? 2 : 0), mix(p.body, p.dark, 0.32));
  }
  ellipse(g, 32, cy + 4, 12, 8, fur);
  rect(g, 22, cy + 1, 20, 4, lit);
  eye(g, 26, cy, 3, 4);
  eye(g, 35, cy, 3, 4);
  jawLine(g, p, 27, 37, cy + 8, true);
  // Three forks of two segments: six bolts, a bead at each fork tip.
  boltG(g, [[16, cy - 6], [12, cy - 11], [14, cy - 15]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  boltG(g, [[48, cy - 5], [52, cy - 9], [50, cy - 13]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  boltG(g, [[32, cy - 16], [35, cy - 21], [39, cy - 19]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  for (const [x, y] of [[14, cy - 15], [50, cy - 13], [39, cy - 19]]) put(g, x, y, mix(p.body, p.dark, 0.32));
  for (const x of [26, 37]) rect(g, x, cy + 11, 3, ground - cy - 11, mix(p.dark, fur, 0.3));
  rect(g, 23, ground - 1, 18, 1, edge);
}

/** Coilit: a live-wire snake in a flat coil, one turn per 2 px, lamp-bright eye. */
function coilitCable(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const wire = mix(p.body, p.belly, 0.2);
  const lit = lighten(wire, 0.25);
  // A cable spiral, four turns, 3 px apart, with a riser at the open end of every turn so it
  // reads as one wire coiled and not as a stack of bars.
  for (let i = 0; i < 4; i++) {
    const y = cy + 8 - i * 3;
    const x0 = 24 + i;
    const x1 = 40 - i;
    thickLine(g, x0, y, x1, y, 2, i % 2 === 0 ? wire : lit);
    thickLine(g, x0, y + 1, x1, y + 1, 1, p.dark);
    thickLine(g, x1, y, x1 + 1, y - 3, 1, lit);
    put(g, x0 - 1, y, edge);
    put(g, x1, y, edge);
  }
  // Head raised off the top turn on a bent neck, blunt with a copper bead for an eye.
  thickLine(g, 38, cy - 2, 45, cy - 6, 3, wire);
  thickLine(g, 38, cy - 1, 45, cy - 5, 1, lit);
  thickLine(g, 45, cy - 6, 52, cy - 9, 3, wire);
  ellipse(g, 54, cy - 10, 4, 3, wire);
  put(g, 56, cy - 12, edge);
  put(g, 50, cy - 12, edge);
  put(g, 52, cy - 11, mix(p.body, p.dark, 0.32));
  // Two sparks, counted, on the coil.
  put(g, 21, cy + 3, lighten(mix(p.body, p.dark, 0.32), 0.35));
  put(g, 25, cy - 1, lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 20, ground - 1, 26, 1, edge);
}
function coilfangSpring(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 26 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const wire = mix(p.body, p.belly, 0.15);
  const lit = lighten(wire, 0.22);
  const arc = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  // Five turns of a braided spring, each turn two tones, with a riser between turns.
  for (let i = 0; i < 5; i++) {
    const y = cy + 14 - i * 4;
    const x0 = 22 + i;
    const x1 = 42 - i;
    rect(g, x0, y, x1 - x0, 2, i % 2 === 0 ? wire : lit);
    rect(g, x0, y + 2, x1 - x0, 1, p.dark);
    thickLine(g, x1, y, x1 + 1, y - 4, 1, lit);
    put(g, x0 - 1, y, edge);
    put(g, x1 + 1, y - 4, edge);
  }
  // Neck rising from the top turn, jaw unhinged, storm-glass cheek.
  thickLine(g, 30, cy - 4, 38, cy - 9, 3, wire);
  thickLine(g, 30, cy - 3, 38, cy - 8, 1, lit);
  poly(g, [[36, cy - 9], [48, cy - 14], [50, cy - 7], [38, cy - 4]], wire);
  poly(g, [[38, cy - 4], [48, cy - 5], [46, cy], [39, cy - 1]], p.dark);
  put(g, 50, cy - 7, edge);
  put(g, 48, cy - 14, edge);
  put(g, 40, cy - 11, mix(p.body, p.dark, 0.32));
  // One live arc between the jaws: five segments, hard angles, core inside.
  boltG(g, [[44, cy - 13], [46, cy - 9], [43, cy - 7], [46, cy - 4], [44, cy - 1]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  for (const [x, y] of [[18, cy + 12], [20, cy + 8], [30, cy + 16]]) put(g, x, y, lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 16, ground - 1, 32, 1, edge);
}
function staticubPuff(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 10 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.35);
  const lit = lighten(fur, 0.25);
  ellipse(g, 32, cy + 2, 10, 6, fur);
  rect(g, 24, cy, 16, 3, lit);
  // Three needles on the back, counted, 4 px apart, each with a bright tip.
  for (let i = 0; i < 3; i++) {
    const x = 26 + i * 5;
    thickLine(g, x, cy - 3, x + 1, cy - 9, 1, edge);
    put(g, x + 1, cy - 9, lighten(mix(p.body, p.dark, 0.32), 0.3));
  }
  eye(g, 28, cy - 1, 3, 3);
  eye(g, 35, cy - 1, 3, 3);
  jawLine(g, p, 29, 36, cy + 6, false);
  for (const x of [26, 35]) rect(g, x, cy + 7, 3, ground - cy - 7, mix(p.dark, fur, 0.3));
  // One spark at the paw, and the rock it rubbed on.
  boltG(g, [[41, cy + 5], [44, cy + 8], [42, cy + 10]], edge, mix(mix(p.body, p.dark, 0.32), p.light, 0.4), lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 17, ground - 4, 7, 3, mix(p.dark, p.belly, 0.4));
  rect(g, 17, ground - 4, 7, 1, lighten(mix(p.dark, p.belly, 0.4), 0.2));
  rect(g, 24, ground - 1, 16, 1, edge);
}

/** Staticlaw: a ridge walker with a mane of five standing wire loops and an ozone smell. */
function staticlawMane(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.3);
  const lit = lighten(fur, 0.2);
  const wire = mix(mix(p.body, p.dark, 0.32), p.light, 0.45);
  // Low long body, four legs, tail.
  ellipse(g, 30, cy + 5, 16, 7, fur);
  rect(g, 16, cy + 2, 28, 3, lit);
  ellipse(g, 46, cy - 1, 8, 7, fur);
  rect(g, 41, cy - 3, 10, 3, lit);
  for (const x of [19, 25, 36, 43]) rect(g, x, cy + 10, 3, ground - cy - 10, mix(p.dark, fur, 0.3));
  rect(g, 10, cy + 1, 7, 2, mix(p.dark, fur, 0.4));
  // Five wire loops standing along the spine, counted, 5 px apart.
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 5;
    thickLine(g, x, cy + 1, x + 1, cy - 7, 1, wire);
    thickLine(g, x + 1, cy - 7, x + 3, cy - 2, 1, wire);
    put(g, x + 1, cy - 7, lighten(mix(p.body, p.dark, 0.32), 0.35));
  }
  put(g, 53, cy - 1, edge);
  eye(g, 45, cy - 2, 3, 3);
  jawLine(g, p, 46, 54, cy + 4, true);
  rect(g, 16, ground - 1, 32, 1, edge);
}

/** Battic: a bat chick hanging upside down, two copper fangs too big for its face. */
function batticChick(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const top = ground - 26 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const body = mix(p.body, p.dark, 0.15);
  const lit = lighten(body, 0.22);
  // Feet grip the wire at the top; the body hangs from them.
  rect(g, 30, top, 2, 5, edge);
  rect(g, 34, top, 2, 5, edge);
  rect(g, 24, top, 18, 1, edge);
  ellipse(g, 32, top + 11, 8, 9, body);
  rect(g, 26, top + 8, 9, 4, lit);
  // Folded wings, two horns, and the fangs: two copper points below the face.
  poly(g, [[24, top + 8], [20, top + 18], [26, top + 20], [27, top + 11]], mix(body, p.dark, 0.3));
  poly(g, [[40, top + 8], [44, top + 18], [38, top + 20], [37, top + 11]], mix(body, p.dark, 0.3));
  for (const [x, d] of [[28, -1], [36, 1]]) {
    thickLine(g, x, top + 5, x + d * 2, top + 1, 1, edge);
  }
  eye(g, 27, top + 12, 3, 4);
  eye(g, 34, top + 12, 3, 4);
  // Two fangs, counted, one bright pixel in each.
  poly(g, [[29, top + 18], [30, top + 23], [32, top + 18]], mix(p.body, p.dark, 0.32));
  poly(g, [[33, top + 18], [34, top + 22], [36, top + 18]], mix(p.body, p.dark, 0.32));
  put(g, 30, top + 21, lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 22, ground - 1, 20, 1, edge);
}

/** Batticlaw: ragged sail wings spread, jaw clicking a code between the fangs. */
function batticlawSail(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 18 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const body = mix(p.body, p.dark, 0.2);
  const lit = lighten(body, 0.18);
  const arc = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  // Body in the middle, held by two ragged sails with torn edges.
  ellipse(g, 32, cy + 4, 7, 9, body);
  rect(g, 27, cy + 1, 8, 4, lit);
  for (const d of [-1, 1]) {
    poly(g, [
      [32 + d * 6, cy - 2], [32 + d * 18, cy - 8], [32 + d * 20, cy + 2],
      [32 + d * 16, cy + 1], [32 + d * 18, cy + 8], [32 + d * 12, cy + 5], [32 + d * 6, cy + 8],
    ], mix(body, p.dark, 0.35));
    thickLine(g, 32 + d * 6, cy - 2, 32 + d * 18, cy - 8, 1, edge);
    thickLine(g, 32 + d * 18, cy - 8, 32 + d * 20, cy + 2, 1, edge);
  }
  // Head with the jaw open: two fangs and a four-segment code between them.
  ellipse(g, 32, cy - 5, 5, 4, body);
  put(g, 28, cy - 5, edge);
  put(g, 36, cy - 5, edge);
  eye(g, 29, cy - 6, 3, 3);
  eye(g, 33, cy - 6, 3, 3);
  poly(g, [[29, cy - 1], [30, cy + 4], [32, cy - 1]], mix(p.body, p.dark, 0.32));
  poly(g, [[33, cy - 1], [34, cy + 4], [36, cy - 1]], mix(p.body, p.dark, 0.32));
  boltG(g, [[31, cy - 1], [32, cy + 1], [30, cy + 2], [32, cy + 4]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  for (const [x, y] of [[14, cy - 12], [18, cy - 15], [50, cy - 12], [46, cy - 15]]) put(g, x, y, lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 14, ground - 1, 36, 1, edge);
}

/** Pylonlet: a knee-high post of two slate blocks with a live wire for a spine. */
function pylonletPost(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 2 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const stone = mix(p.body, p.belly, 0.35);
  const lit = lighten(stone, 0.2);
  const wire = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  // Two narrow blocks, one on the other: a post, not a pyramid.
  rect(g, 27, base - 9, 12, 9, stone);
  rect(g, 28, base - 9, 10, 2, lit);
  rect(g, 27, base - 1, 12, 1, p.dark);
  put(g, 27, base - 9, edge);
  put(g, 38, base - 9, edge);
  rect(g, 28, base - 17, 10, 8, stone);
  rect(g, 29, base - 17, 8, 2, lit);
  put(g, 28, base - 17, edge);
  put(g, 37, base - 17, edge);
  // Live wire spine: one straight run up the back, two segments, core inside.
  boltG(g, [[37, base - 4], [38, base - 11], [37, base - 17], [38, base - 23]], edge, wire, lighten(mix(p.body, p.dark, 0.32), 0.35));
  // Two stub feet planted in the struck ground, and a scar of burnt earth.
  rect(g, 25, base - 2, 4, ground - base + 2, mix(p.dark, stone, 0.4));
  rect(g, 37, base - 2, 4, ground - base + 2, mix(p.dark, stone, 0.4));
  rect(g, 22, ground - 1, 22, 1, edge);
  eye(g, 30, base - 14, 2, 3);
  eye(g, 34, base - 14, 2, 3);
}

/** Pyloncrest: a walking pylon, a forked iron crown and a chest of trapped thunder. */
function pyloncrestTower(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 2 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const stone = mix(p.body, p.belly, 0.3);
  const lit = lighten(stone, 0.18);
  const wire = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  // Narrow body of three stacked blocks, two legs, two arms: a pylon that walks.
  rect(g, 24, base - 30, 16, 14, stone);
  rect(g, 25, base - 30, 14, 3, lit);
  rect(g, 24, base - 30, 1, 14, p.dark);
  put(g, 39, base - 30, edge);
  put(g, 24, base - 30, edge);
  rect(g, 26, base - 16, 12, 8, mix(stone, p.dark, 0.15));
  rect(g, 26, base - 16, 12, 2, lit);
  for (const x of [26, 34]) rect(g, x, base - 8, 4, ground - base + 8, mix(p.dark, stone, 0.45));
  for (const [x, d] of [[24, -1], [40, 1]]) {
    rect(g, x + (d < 0 ? -3 : 0), base - 27, 3, 10, mix(stone, p.dark, 0.2));
  }
  // Forked iron crown: three points, the middle one taller, each on a 1 px rod.
  rect(g, 26, base - 34, 12, 4, mix(p.dark, p.belly, 0.35));
  for (const [x, h] of [[27, 4], [31, 7], [35, 4]]) {
    thickLine(g, x, base - 33, x, base - 34 - h, 1, mix(p.dark, INK, 0.7));
    put(g, x, base - 34 - h, lighten(mix(p.body, p.dark, 0.32), 0.35));
  }
  // Chest full of thunder: a cell with a bright cap and one bolt inside.
  rect(g, 29, base - 26, 6, 8, p.dark);
  rect(g, 29, base - 26, 6, 1, lit);
  boltG(g, [[30, base - 24], [32, base - 21], [31, base - 19]], edge, wire, lighten(mix(p.body, p.dark, 0.32), 0.35));
  eye(g, 27, base - 28, 3, 3);
  eye(g, 34, base - 28, 3, 3);
  rect(g, 20, ground - 1, 26, 1, edge);
}

/** Joulet: a squirrel-sized spark with a copper tooth and a guilty face. */
function jouletSpark(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.3);
  const lit = lighten(fur, 0.22);
  // Narrow body, big tail up behind, four small feet.
  ellipse(g, 30, cy + 2, 7, 8, fur);
  rect(g, 25, cy - 1, 8, 4, lit);
  ellipse(g, 24, cy + 2, 5, 6, fur);
  rect(g, 20, cy - 1, 7, 3, lit);
  // Tail standing up in a hook.
  thickLine(g, 37, cy + 6, 42, cy - 2, 3, fur);
  thickLine(g, 42, cy - 2, 40, cy - 10, 3, fur);
  thickLine(g, 37, cy + 6, 42, cy - 2, 1, lit);
  thickLine(g, 42, cy - 2, 40, cy - 10, 1, lit);
  eye(g, 27, cy - 2, 3, 3);
  eye(g, 32, cy - 2, 3, 3);
  // One copper tooth, and one spark from the paw.
  poly(g, [[29, cy + 5], [31, cy + 9], [32, cy + 5]], mix(p.body, p.dark, 0.32));
  put(g, 30, cy + 8, lighten(mix(p.body, p.dark, 0.32), 0.35));
  for (const x of [26, 32]) rect(g, x, cy + 9, 2, ground - cy - 9, mix(p.dark, fur, 0.3));
  boltG(g, [[40, cy + 6], [43, cy + 10], [41, cy + 12]], edge, mix(mix(p.body, p.dark, 0.32), p.light, 0.4), lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 22, ground - 1, 16, 1, edge);
}

/** Joulefang: a split fang that arcs between the tips, and three small fires behind it. */
function joulefangFang(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.25);
  const lit = lighten(fur, 0.2);
  const arc = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  ellipse(g, 34, cy + 4, 11, 10, fur);
  rect(g, 25, cy, 18, 5, lit);
  ellipse(g, 24, cy - 1, 7, 7, fur);
  rect(g, 19, cy - 4, 10, 4, lit);
  thickLine(g, 44, cy + 10, 50, cy - 2, 4, fur);
  thickLine(g, 50, cy - 2, 46, cy - 13, 4, fur);
  thickLine(g, 44, cy + 10, 50, cy - 2, 1, lit);
  eye(g, 21, cy - 3, 3, 4);
  eye(g, 27, cy - 3, 3, 4);
  // Split fang: two copper points with a live arc between the tips.
  poly(g, [[28, cy + 8], [29, cy + 15], [32, cy + 8]], mix(p.body, p.dark, 0.32));
  poly(g, [[33, cy + 8], [35, cy + 14], [37, cy + 8]], mix(p.body, p.dark, 0.32));
  boltG(g, [[29, cy + 15], [31, cy + 13], [33, cy + 14], [35, cy + 14]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  // Three small fires behind it, counted, 5 px apart, each a two-segment flame.
  for (let i = 0; i < 3; i++) {
    const x = 12 + i * 5;
    poly(g, [[x, ground - 2], [x + 2, ground - 7], [x + 4, ground - 2]], mix(p.body, p.dark, 0.32));
    put(g, x + 2, ground - 5, lighten(mix(p.body, p.dark, 0.32), 0.35));
  }
  rect(g, 22, ground - 1, 22, 1, edge);
}

/** Thundershrike: a tall bird with a bolt for a tail and five counted arcs on the wing. */
function thundershrikeTall(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 20 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const body = mix(p.body, p.belly, 0.25);
  const lit = lighten(body, 0.2);
  const arc = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  ellipse(g, 30, cy + 6, 9, 10, body);
  rect(g, 24, cy + 2, 12, 4, lit);
  ellipse(g, 36, cy - 7, 5, 5, body);
  put(g, 33, cy - 7, edge);
  put(g, 40, cy - 7, edge);
  poly(g, [[41, cy - 7], [46, cy - 5], [41, cy - 4]], mix(p.body, p.dark, 0.32));
  eye(g, 34, cy - 8, 3, 3);
  // Two long legs, and the wing folded with five arcs along the leading edge.
  for (const x of [27, 32]) rect(g, x, cy + 15, 2, ground - cy - 15, mix(p.dark, body, 0.3));
  poly(g, [[24, cy + 4], [17, cy + 10], [23, cy + 15], [27, cy + 9]], mix(body, p.dark, 0.3));
  for (let i = 0; i < 5; i++) put(g, 20 + (i % 2), cy + 6 + i * 2, lighten(mix(p.body, p.dark, 0.32), 0.35));
  // Tail: two flat bolt segments, not a fan.
  boltG(g, [[33, cy + 14], [38, cy + 18], [36, cy + 24], [40, cy + 27]], edge, arc, lighten(mix(p.body, p.dark, 0.32), 0.35));
  rect(g, 20, ground - 1, 22, 1, edge);
}
/** Voltmane: a heavy cat wearing a fan of seven standing wires. Heavy by width, not by scale. */
function voltmaneFan(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 17 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const fur = mix(p.body, p.belly, 0.3);
  const lit = lighten(fur, 0.2);
  const wire = mix(mix(p.body, p.dark, 0.32), p.light, 0.45);
  // A wide low body, 30 px across, on four thick legs: the heaviest quad in Volt.
  ellipse(g, 30, cy + 6, 16, 8, fur);
  rect(g, 14, cy + 3, 32, 4, lit);
  ellipse(g, 12, cy - 1, 8, 8, fur);
  rect(g, 5, cy - 4, 12, 4, lit);
  for (const x of [18, 26, 38, 45]) {
    rect(g, x, cy + 12, 5, ground - cy - 12, mix(p.dark, fur, 0.35));
    rect(g, x, cy + 12, 5, 2, fur);
  }
  rect(g, 46, cy + 2, 7, 3, mix(p.dark, fur, 0.4));
  eye(g, 8, cy - 3, 3, 3);
  eye(g, 15, cy - 3, 3, 3);
  jawLine(g, p, 8, 19, cy + 4, true);
  // Seven wires standing in a fan behind the head, counted, 4 px apart, taller in the middle.
  for (let i = 0; i < 7; i++) {
    const x = 14 + i * 4;
    const h = 10 + (i === 3 ? 7 : i === 2 || i === 4 ? 4 : 0);
    thickLine(g, x, cy - 1, x + 1, cy - 1 - h, 2, wire);
    put(g, x + 1, cy - 1 - h, lighten(mix(p.body, p.dark, 0.32), 0.35));
  }
  put(g, 24, cy - 12, edge);
  rect(g, 12, ground - 1, 34, 1, edge);
}

/** Arcwyrm: a long serpent with six counted arcs jumping between its body segments. */
function arcwyrmSegments(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 2 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const body = mix(p.body, p.belly, 0.2);
  const lit = lighten(body, 0.2);
  const arc = mix(mix(p.body, p.dark, 0.32), p.light, 0.4);
  const ys = [0, -2, -4, -5, -5, -4, -2, 0];
  // One cable runs the whole length first, so the blocks sit on a body and the ink never splits.
  for (let i = 0; i < 7; i++) {
    thickLine(g, 10 + i * 6, base - 8 + ys[i], 16 + i * 6, base - 8 + ys[i + 1], 3, mix(body, p.dark, 0.25));
  }
  // Eight plates on the cable, each 2 px proud of it: the banded armour of the wyrm.
  for (let i = 0; i < 8; i++) {
    const x = 8 + i * 6;
    const y = base - 10 + ys[i];
    rect(g, x, y, 7, 3, i % 2 === 0 ? body : mix(body, p.dark, 0.2));
    rect(g, x, y, 7, 1, lit);
    put(g, x, y, edge);
  }
  // Head at the front, blunt with a bright eye.
  ellipse(g, 58, base - 9, 5, 4, body);
  put(g, 54, base - 9, edge);
  put(g, 62, base - 11, edge);
  eye(g, 57, base - 11, 3, 3);
  // Six arcs over the seams, counted, each 3 px tall and 1 px wide.
  for (let i = 0; i < 6; i++) {
    const x = 15 + i * 6;
    const y = base - 11 + ys[i + 1];
    put(g, x, y, arc);
    put(g, x + 1, y - 2, arc);
    put(g, x + 2, y, lighten(mix(p.body, p.dark, 0.32), 0.35));
  }
  // Two feet of the same cable reach the ground line: the wyrm and the floor are one piece.
  rect(g, 20, base - 9 + ys[2], 3, ground - (base - 9 + ys[2]), body);
  rect(g, 44, base - 9 + ys[6], 3, ground - (base - 9 + ys[6]), body);
  rect(g, 8, ground - 1, 56, 1, edge);
}

function emberPlate(
  g: Ctx['g'],
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  edge: string,
  heat: string,
): void {
  poly(g, [[x, y + h], [x + 1, y], [x + w - 1, y], [x + w, y + h]], col);
  thickLine(g, x + 1, y, x + w - 1, y, 1, edge);
  thickLine(g, x + 1, y, x + 1, y + h, 1, edge);
  // The heat line: bright at the joint, dark on the plate edge.
  rect(g, x + 2, y + h - 1, w - 4, 1, heat);
  rect(g, x + 2, y + h, w - 4, 1, edge);
}

/** A flame tongue: a straight-sided wedge, 3-5 px at the base, pointed at the tip. */
function tongue(g: Ctx['g'], x: number, y: number, w: number, h: number, col: string, hot: string, edge: string): void {
  poly(g, [[x, y], [x + Math.floor(w / 2), y - h], [x + w, y]], col);
  // The pale core is the bottom third only. A whole pale tongue reads as ice, not fire.
  poly(g, [[x + 1, y], [x + Math.floor(w / 2), y - Math.floor(h * 0.35)], [x + w - 1, y]], hot);
  thickLine(g, x, y, x + Math.floor(w / 2), y - h, 1, edge);
}

/** Coalit: a small rock quadruped, three plates, bright seams, one flame on the back. */
function coalitRock(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const mid = p.body;
  const dark = p.dark;
  const heat = lighten(p.accent, 0.2);
  const edge = mix(dark, INK, 0.55);
  for (const x of [22, 27, 33, 38]) rect(g, x, cy + 4, 3, ground - cy - 4, dark);
  emberPlate(g, 20, cy - 5, 12, 10, mid, edge, heat);
  emberPlate(g, 31, cy - 7, 10, 12, lighten(mid, 0.08), edge, heat);
  emberPlate(g, 24, cy - 10, 9, 6, mid, edge, heat);
  // One flame on the back, inside the outline.
  tongue(g, 28, cy - 10, 4, 6, heat, lighten(heat, 0.3), edge);
  rect(g, 24, cy - 3, 2, 2, heat);
  rect(g, 34, cy - 4, 2, 2, heat);
  rect(g, 23, cy - 5, 3, 1, INK);
  rect(g, 33, cy - 6, 3, 1, INK);
  rect(g, 20, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 10, ry: 7, hx: 34, hy: cy - 4, hr: 5, legTop: cy + 4, ground };
}

/** Slagmaw: bigger, wider cracks, a slag jaw with the flame inside it. */
function slagmawCrack(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 15 + bob;
  const mid = p.body;
  const dark = p.dark;
  const heat = lighten(p.accent, 0.2);
  const edge = mix(dark, INK, 0.55);
  for (const [x, k] of [[16, -1], [22, 1], [34, -1], [40, 1]] as [number, number][]) {
    poly(g, [[x, cy + 6], [x + 4, cy + 6], [x + 4 + k, ground - 1], [x + k, ground - 1]], dark);
  }
  emberPlate(g, 14, cy - 6, 14, 12, mid, edge, heat);
  emberPlate(g, 27, cy - 9, 13, 15, lighten(mid, 0.08), edge, heat);
  emberPlate(g, 19, cy - 12, 11, 7, mid, edge, heat);
  // The crack: a wide bright wedge between the two big plates.
  poly(g, [[26, cy - 8], [29, cy - 8], [30, cy + 6], [25, cy + 6]], heat);
  thickLine(g, 26, cy - 8, 25, cy + 6, 1, edge);
  // The jaw: a slag wedge at the front, flame inside.
  poly(g, [[39, cy - 6], [50, cy - 4], [49, cy + 4], [40, cy + 6]], dark);
  poly(g, [[41, cy - 2], [48, cy - 1], [47, cy + 3], [41, cy + 3]], heat);
  thickLine(g, 39, cy - 6, 50, cy - 4, 1, edge);
  rect(g, 43, cy - 5, 2, 2, lighten(heat, 0.3));
  rect(g, 42, cy - 7, 4, 1, INK);
  rect(g, 14, ground - 1, 36, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 15, ry: 9, hx: 45, hy: cy - 4, hr: 5, legTop: cy + 6, ground };
}

/** Magmafang: more plates and a wider crack, not a bigger rock. */
function magmafangPlates(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 17 + bob;
  const mid = p.body;
  const dark = p.dark;
  const heat = lighten(p.accent, 0.25);
  const edge = mix(dark, INK, 0.55);
  for (const [x, k] of [[13, -2], [20, 2], [34, -2], [41, 2]] as [number, number][]) {
    poly(g, [[x, cy + 7], [x + 5, cy + 7], [x + 5 + k, ground - 1], [x + k, ground - 1]], dark);
  }
  // Seven plates, each with its own seam, so the count is the growth.
  const plates: [number, number, number, number][] = [
    [11, cy - 4, 10, 11], [20, cy - 8, 9, 15], [28, cy - 10, 9, 17], [36, cy - 7, 8, 14],
    [16, cy - 12, 8, 6], [24, cy - 15, 8, 6], [32, cy - 13, 7, 5],
  ];
  for (let i = 0; i < plates.length; i++) {
    const [x, y, w, h] = plates[i];
    emberPlate(g, x, y, w, h, i % 2 === 0 ? mid : lighten(mid, 0.08), edge, heat);
  }
  // The wide crack down the middle: 4 px of heat with a dark edge on both sides.
  poly(g, [[27, cy - 10], [31, cy - 10], [32, cy + 7], [26, cy + 7]], heat);
  thickLine(g, 27, cy - 10, 26, cy + 7, 1, edge);
  thickLine(g, 31, cy - 10, 32, cy + 7, 1, edge);
  // The jaw, wider than Slagmaw's, with two fangs.
  poly(g, [[40, cy - 8], [52, cy - 5], [51, cy + 5], [41, cy + 8]], dark);
  poly(g, [[42, cy - 3], [50, cy - 1], [49, cy + 4], [42, cy + 4]], heat);
  poly(g, [[44, cy - 3], [45, cy + 1], [46, cy - 3]], lighten(heat, 0.35));
  poly(g, [[47, cy - 2], [48, cy + 2], [49, cy - 2]], lighten(heat, 0.35));
  rect(g, 44, cy - 6, 2, 2, lighten(heat, 0.3));
  rect(g, 43, cy - 8, 4, 1, INK);
  rect(g, 11, ground - 1, 40, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 17, ry: 11, hx: 47, hy: cy - 5, hr: 5, legTop: cy + 7, ground };
}

/** Wickling: fire on a stand. A straight body with the flame above it, taller and thinner. */
function wicklingStand(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const mid = p.body;
  const dark = p.dark;
  // A lightened accent goes white on an Ember creature; mix with the body so fire stays fire.
  const heat = mix(p.accent, p.body, 0.45);
  const edge = mix(dark, INK, 0.55);
  // The stand: straight sides, a base, two stub feet.
  poly(g, [[26, cy + 8], [27, cy - 4], [31, cy - 8], [35, cy - 4], [36, cy + 8]], mid);
  rect(g, 24, cy + 6, 14, 3, dark);
  thickLine(g, 27, cy - 4, 27, cy + 6, 1, edge);
  thickLine(g, 35, cy - 4, 35, cy + 6, 1, edge);
  rect(g, 25, ground - 2, 3, 2, dark);
  rect(g, 34, ground - 2, 3, 2, dark);
  // The flame: one tongue, taller than the body is wide, thinner than it is tall.
  tongue(g, 28, cy - 8, 6, 14, heat, lighten(heat, 0.35), edge);
  rect(g, 30, cy - 2, 2, 2, heat);
  rect(g, 33, cy - 2, 2, 2, heat);
  rect(g, 29, cy - 4, 3, 1, INK);
  rect(g, 32, cy - 4, 3, 1, INK);
  rect(g, 23, ground - 1, 16, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 7, ry: 10, hx: 32, hy: cy - 2, hr: 5, legTop: cy + 6, ground };
}

/** Torchling: taller stand, two tongues. */
function torchlingStand(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 18 + bob;
  const mid = p.body;
  const dark = p.dark;
  // A lightened accent goes white on an Ember creature; mix with the body so fire stays fire.
  const heat = mix(p.accent, p.body, 0.45);
  const edge = mix(dark, INK, 0.55);
  poly(g, [[25, cy + 10], [26, cy - 6], [31, cy - 10], [36, cy - 6], [37, cy + 10]], mid);
  rect(g, 23, cy + 8, 16, 3, dark);
  thickLine(g, 26, cy - 6, 26, cy + 8, 1, edge);
  thickLine(g, 36, cy - 6, 36, cy + 8, 1, edge);
  rect(g, 24, ground - 2, 3, 2, dark);
  rect(g, 35, ground - 2, 3, 2, dark);
  // Two tongues: one tall, one shorter beside it.
  tongue(g, 28, cy - 10, 6, 17, heat, lighten(heat, 0.35), edge);
  tongue(g, 33, cy - 8, 4, 10, lighten(heat, 0.1), lighten(heat, 0.4), edge);
  rect(g, 29, cy - 3, 2, 2, heat);
  rect(g, 33, cy - 3, 2, 2, heat);
  rect(g, 28, cy - 5, 3, 1, INK);
  rect(g, 32, cy - 5, 3, 1, INK);
  rect(g, 22, ground - 1, 18, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 8, ry: 12, hx: 31, hy: cy - 3, hr: 5, legTop: cy + 8, ground };
}

/** Pyrelord: four tongues and a wider base, not more height. */
function pyrelordCrown(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 18 + bob;
  const mid = p.body;
  const dark = p.dark;
  // A lightened accent goes white on an Ember creature; mix with the body so fire stays fire.
  const heat = mix(p.accent, p.body, 0.45);
  const edge = mix(dark, INK, 0.55);
  // Wider base: 22 px, with two bough arms of slag.
  poly(g, [[20, cy + 12], [21, cy - 6], [31, cy - 10], [41, cy - 6], [42, cy + 12]], mid);
  rect(g, 18, cy + 10, 26, 3, dark);
  for (const [x, dx] of [[20, -6], [42, 6]] as [number, number][]) {
    poly(g, [[x, cy + 2], [x + dx, cy - 2], [x + dx, cy + 2], [x, cy + 6]], dark);
  }
  thickLine(g, 21, cy - 6, 21, cy + 10, 1, edge);
  thickLine(g, 41, cy - 6, 41, cy + 10, 1, edge);
  rect(g, 22, ground - 2, 4, 2, dark);
  rect(g, 37, ground - 2, 4, 2, dark);
  // Four tongues across the top, the tallest in the middle, none taller than Torchling's.
  const tongues: [number, number, number][] = [[22, 4, 9], [27, 5, 13], [33, 5, 14], [38, 4, 9]];
  for (const [x, w, h] of tongues) tongue(g, x, cy - 9, w, h, heat, lighten(heat, 0.18), edge);
  rect(g, 29, cy - 3, 2, 2, heat);
  rect(g, 34, cy - 3, 2, 2, heat);
  rect(g, 28, cy - 5, 3, 1, INK);
  rect(g, 33, cy - 5, 3, 1, INK);
  rect(g, 17, ground - 1, 28, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 12, ry: 12, hx: 31, hy: cy - 3, hr: 5, legTop: cy + 10, ground };
}

/** Ashling: flat overlapping ash sheets, dull grey, one ember. The dull exception. */
function ashlingSheets(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  // Ash is grey. body+belly on an Ember creature is orange, so grey is built from belly and ink.
  const ash = mix(mix(p.belly, p.dark, 0.45), INK, 0.3);
  const ashPale = lighten(ash, 0.16);
  const edge = mix(p.dark, INK, 0.5);
  // Three flat sheets, each overlapping the one below, dark line under every sheet.
  const sheets: [number, number, number, number][] = [[18, cy + 2, 26, 7], [20, cy - 4, 22, 7], [24, cy - 10, 15, 7]];
  for (let i = 0; i < sheets.length; i++) {
    const [x, y, w, h] = sheets[i];
    poly(g, [[x, y + h], [x + 2, y], [x + w - 2, y], [x + w, y + h]], i % 2 === 0 ? ash : ashPale);
    thickLine(g, x + 2, y, x + w - 2, y, 1, edge);
    thickLine(g, x + 2, y, x + 2, y + h, 1, edge);
    rect(g, x + 2, y + h, w - 4, 1, edge);
  }
  // One ember, low in the bottom sheet: the only bright thing.
  rect(g, 28, cy + 4, 3, 2, lighten(p.accent, 0.2));
  // Two eyes and two legs, so it is a creature and not a pile of paper.
  rect(g, 26, cy - 2, 2, 2, edge);
  rect(g, 31, cy - 2, 2, 2, edge);
  rect(g, 25, cy - 4, 4, 1, INK);
  rect(g, 30, cy - 4, 4, 1, INK);
  rect(g, 24, cy + 8, 2, ground - cy - 8, edge);
  rect(g, 33, cy + 8, 2, ground - cy - 8, edge);
  rect(g, 17, ground - 1, 28, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 14, ry: 10, hx: 31, hy: cy - 2, hr: 5, legTop: cy + 8, ground };
}

/** Ashwarden: more sheets, taller, still dull. */
function ashwardenSheets(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 18 + bob;
  // Ash is grey. body+belly on an Ember creature is orange, so grey is built from belly and ink.
  const ash = mix(mix(p.belly, p.dark, 0.45), INK, 0.3);
  const ashPale = lighten(ash, 0.16);
  const edge = mix(p.dark, INK, 0.5);
  const sheets: [number, number, number, number][] = [
    [14, cy + 8, 34, 8], [17, cy + 1, 28, 8], [20, cy - 6, 22, 8], [24, cy - 13, 15, 8],
  ];
  for (let i = 0; i < sheets.length; i++) {
    const [x, y, w, h] = sheets[i];
    poly(g, [[x, y + h], [x + 2, y], [x + w - 2, y], [x + w, y + h]], i % 2 === 0 ? ash : ashPale);
    thickLine(g, x + 2, y, x + w - 2, y, 1, edge);
    thickLine(g, x + 2, y, x + 2, y + h, 1, edge);
    rect(g, x + 2, y + h, w - 4, 1, edge);
  }
  // Two embers, both low, and two arms of ash sheet.
  rect(g, 26, cy + 10, 3, 2, lighten(p.accent, 0.2));
  rect(g, 34, cy + 3, 2, 2, lighten(p.accent, 0.1));
  for (const [x, dx] of [[14, -6], [48, 6]] as [number, number][]) {
    poly(g, [[x, cy + 2], [x + dx, cy - 2], [x + dx, cy + 3], [x, cy + 6]], ashPale);
    thickLine(g, x, cy + 2, x + dx, cy - 2, 1, edge);
  }
  rect(g, 26, cy - 10, 2, 2, edge);
  rect(g, 31, cy - 10, 2, 2, edge);
  rect(g, 25, cy - 12, 4, 1, INK);
  rect(g, 30, cy - 12, 4, 1, INK);
  rect(g, 22, cy + 16, 2, ground - cy - 16, edge);
  rect(g, 37, cy + 16, 2, ground - cy - 16, edge);
  rect(g, 13, ground - 1, 36, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 18, ry: 14, hx: 31, hy: cy - 10, hr: 5, legTop: cy + 16, ground };
}

/** Sootling: small and black. Pale heat lines in the cracks give it legs, jaw and knuckles. */
function sootlingCracks(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const soot = mix(p.dark, INK, 0.35);
  const heat = lighten(p.accent, 0.3);
  const edge = INK;
  // The mass: one black lump with a stepped back.
  poly(g, [[21, cy + 5], [22, cy - 3], [28, cy - 8], [38, cy - 6], [41, cy + 1], [38, cy + 5], [24, cy + 7]], soot);
  // Cracks: pale lines that make the legs, the jaw and the knuckles.
  for (const x of [25, 30, 35]) thickLine(g, x, cy + 5, x, ground - 1, 1, heat);
  thickLine(g, 22, cy + 1, 38, cy + 1, 1, heat);
  thickLine(g, 38, cy - 2, 43, cy - 1, 1, heat);
  poly(g, [[38, cy - 4], [44, cy - 3], [43, cy + 2], [38, cy + 2]], soot);
  thickLine(g, 38, cy - 4, 44, cy - 3, 1, edge);
  rect(g, 40, cy - 1, 2, 1, heat);
  // Eyes: two pale slits under one dark brow each.
  rect(g, 27, cy - 4, 2, 1, heat);
  rect(g, 32, cy - 4, 2, 1, heat);
  rect(g, 26, cy - 6, 4, 1, edge);
  rect(g, 31, cy - 6, 4, 1, edge);
  rect(g, 20, ground - 1, 24, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 11, ry: 7, hx: 41, hy: cy - 3, hr: 5, legTop: cy + 5, ground };
}

/** Sootclaw: bigger, more cracks, knuckles on the forelegs. */
function sootclawCracks(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 15 + bob;
  const soot = mix(p.dark, INK, 0.35);
  const heat = lighten(p.accent, 0.3);
  const edge = INK;
  poly(g, [[15, cy + 7], [17, cy - 4], [25, cy - 10], [38, cy - 8], [44, cy], [42, cy + 7], [19, cy + 10]], soot);
  // Legs of heat line, four of them, and knuckles as bright dots.
  for (const [x, k] of [[19, -1], [25, 1], [35, -1], [41, 1]] as [number, number][]) {
    thickLine(g, x, cy + 7, x + k, ground - 1, 1, heat);
    put(g, x + k, cy + 12, lighten(heat, 0.25));
  }
  thickLine(g, 17, cy + 2, 42, cy + 2, 1, heat);
  thickLine(g, 20, cy - 4, 38, cy - 3, 1, heat);
  // The jaw: a black wedge with a heat line inside it.
  poly(g, [[42, cy - 6], [50, cy - 3], [48, cy + 4], [42, cy + 5]], soot);
  thickLine(g, 42, cy - 6, 50, cy - 3, 1, edge);
  rect(g, 44, cy - 1, 4, 1, heat);
  rect(g, 29, cy - 5, 2, 1, heat);
  rect(g, 34, cy - 5, 2, 1, heat);
  rect(g, 28, cy - 7, 4, 1, edge);
  rect(g, 33, cy - 7, 4, 1, edge);
  rect(g, 14, ground - 1, 30, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 15, ry: 9, hx: 46, hy: cy - 4, hr: 5, legTop: cy + 7, ground };
}

/** Kindlet: the mouth one. A jaw wedge with the brightest inside, on a small body. */
function kindletJaw(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const mid = p.body;
  // The throat is fire, not the accent: accent on Ember/Verdant is green.
  // A mouth is fire: the accent on Ember/Verdant is green, so the throat is the body lightened.
  const heat = lighten(p.body, 0.2);
  const edge = mix(p.dark, INK, 0.55);
  // Small body behind, 12 wide.
  poly(g, [[18, cy + 6], [19, cy - 3], [24, cy - 7], [31, cy - 5], [32, cy + 5], [24, cy + 8]], mid);
  for (const x of [21, 28]) rect(g, x, cy + 5, 2, ground - cy - 5, mix(p.dark, mid, 0.3));
  // The jaw: one wedge, opening forward, with the bright inside.
  poly(g, [[30, cy - 6], [44, cy - 8], [45, cy - 2], [31, cy + 1]], mid);
  poly(g, [[31, cy - 1], [45, cy - 2], [44, cy + 3], [31, cy + 5]], mix(mid, p.dark, 0.3));
  poly(g, [[32, cy - 1], [43, cy - 2], [42, cy + 2], [32, cy + 3]], heat);
  thickLine(g, 30, cy - 6, 44, cy - 8, 1, edge);
  thickLine(g, 31, cy - 1, 45, cy - 2, 1, edge);
  rect(g, 33, cy - 5, 2, 2, lighten(heat, 0.3));
  rect(g, 32, cy - 7, 4, 1, INK);
  rect(g, 20, ground - 1, 14, 1, edge);
  void frame;
  ctx.geo = { cx: 27, cy, rx: 9, ry: 7, hx: 37, hy: cy - 4, hr: 5, legTop: cy + 5, ground };
}

/** Kindlemaw: the jaw takes most of the silhouette and the body shrinks against it. */
function kindlemawJaw(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 16 + bob;
  const mid = p.body;
  // The throat is fire, not the accent: accent on Ember/Verdant is green.
  // A mouth is fire: the accent on Ember/Verdant is green, so the throat is the body lightened.
  const heat = lighten(p.body, 0.2);
  // Teeth are bone, not accent: accent on Ember/Verdant is green.
  const bone = lighten(mix(p.belly, INK, 0.15), 0.25);
  const edge = mix(p.dark, INK, 0.55);
  // The body is now a small lump behind the jaw.
  poly(g, [[12, cy + 8], [13, cy - 2], [19, cy - 7], [26, cy - 5], [27, cy + 7], [18, cy + 10]], mid);
  for (const x of [15, 23]) rect(g, x, cy + 7, 2, ground - cy - 7, mix(p.dark, mid, 0.3));
  // The jaw: 26 px deep, most of the creature, with a bright throat.
  poly(g, [[24, cy - 10], [50, cy - 12], [52, cy - 3], [26, cy + 1]], mid);
  poly(g, [[25, cy - 1], [52, cy - 3], [51, cy + 6], [26, cy + 9]], mix(mid, p.dark, 0.3));
  poly(g, [[27, cy - 1], [50, cy - 3], [49, cy + 4], [27, cy + 6]], heat);
  // Two rows of teeth: straight wedges, four above and four below.
  for (let i = 0; i < 4; i++) {
    const x = 30 + i * 5;
    poly(g, [[x, cy - 1], [x + 2, cy + 2], [x + 4, cy - 1]], bone);
    poly(g, [[x, cy + 5], [x + 2, cy + 2], [x + 4, cy + 5]], bone);
  }
  thickLine(g, 24, cy - 10, 50, cy - 12, 1, edge);
  thickLine(g, 26, cy + 9, 51, cy + 6, 1, edge);
  rect(g, 28, cy - 8, 2, 2, lighten(heat, 0.3));
  rect(g, 27, cy - 10, 4, 1, INK);
  rect(g, 11, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 10, hx: 40, hy: cy - 6, hr: 5, legTop: cy + 7, ground };
}

/** Charco: plate on plate with no open flame, heat only in the seams. */
function charcoPlates(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const mid = mix(p.body, p.dark, 0.35);
  const heat = lighten(p.accent, 0.2);
  const edge = mix(p.dark, INK, 0.55);
  for (const x of [22, 27, 33, 38]) rect(g, x, cy + 4, 3, ground - cy - 4, mix(p.dark, INK, 0.3));
  // Three plates, each overlapping the last, seams bright and no flame anywhere.
  emberPlate(g, 20, cy - 4, 12, 10, mid, edge, heat);
  emberPlate(g, 30, cy - 6, 11, 12, lighten(mid, 0.06), edge, heat);
  emberPlate(g, 23, cy - 9, 10, 6, mid, edge, heat);
  rect(g, 26, cy - 2, 2, 2, heat);
  rect(g, 34, cy - 3, 2, 2, heat);
  rect(g, 25, cy - 4, 3, 1, INK);
  rect(g, 33, cy - 5, 3, 1, INK);
  rect(g, 20, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 10, ry: 7, hx: 34, hy: cy - 3, hr: 5, legTop: cy + 4, ground };
}

/** Charhide: taller and hunched, six overlapping shell plates, heat only in the seams. The
 *  plate layout is what separates it from Cragjaw, not the colour. */
function charhideShell(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 18 + bob;
  const mid = mix(p.body, p.dark, 0.3);
  const heat = lighten(p.accent, 0.15);
  const edge = mix(p.dark, INK, 0.55);
  // Four thick legs, hunched, so the stance is not Cragjaw's.
  for (const [x, k] of [[16, -2], [23, 2], [35, -2], [42, 2]] as [number, number][]) {
    poly(g, [[x, cy + 8], [x + 5, cy + 8], [x + 5 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, INK, 0.3));
  }
  // Six shell plates in two rows, each overlapping the one below, seams bright.
  const plates: [number, number, number, number][] = [
    [14, cy + 2, 12, 8], [26, cy + 3, 12, 8], [38, cy + 2, 8, 8],
    [17, cy - 6, 11, 8], [28, cy - 5, 11, 8], [23, cy - 13, 10, 7],
  ];
  for (let i = 0; i < plates.length; i++) {
    const [x, y, w, h] = plates[i];
    emberPlate(g, x, y, w, h, i % 2 === 0 ? mid : lighten(mid, 0.07), edge, heat);
  }
  // The head: low, under the front plate, with a short jaw. No open flame.
  poly(g, [[44, cy + 2], [50, cy + 4], [49, cy + 9], [44, cy + 10]], mid);
  rect(g, 46, cy + 5, 2, 2, heat);
  rect(g, 45, cy + 3, 4, 1, INK);
  rect(g, 13, ground - 1, 38, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 17, ry: 11, hx: 47, hy: cy + 5, hr: 5, legTop: cy + 8, ground };
}

/** Scoria: a loose pile of hot stones. The lowest and widest Ember shape. */
function scoriaPile(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 7 + bob;
  const mid = mix(p.body, p.dark, 0.25);
  const heat = lighten(p.accent, 0.25);
  const edge = mix(p.dark, INK, 0.55);
  // Seven stones in a loose pile, widest at the base, each with a bright underside.
  // The stones overlap by 1 px each. A loose pile with gaps splits into two masses on the hurt
  // warp, so the pile is loose in shape but one piece of ink.
  const stones: [number, number, number, number][] = [
    [12, cy + 2, 11, 5], [21, cy + 3, 12, 5], [32, cy + 2, 11, 5], [42, cy + 3, 9, 4],
    [17, cy - 2, 10, 5], [26, cy - 3, 11, 5], [35, cy - 1, 9, 4],
  ];
  for (let i = 0; i < stones.length; i++) {
    const [x, y, w, h] = stones[i];
    poly(g, [[x, y + h], [x + 1, y], [x + w - 1, y], [x + w, y + h]], i % 2 === 0 ? mid : lighten(mid, 0.08));
    thickLine(g, x + 1, y, x + w - 1, y, 1, edge);
    rect(g, x + 1, y + h - 1, w - 2, 1, heat);
  }
  // Two eyes in the middle stone, low, so the pile is a creature.
  rect(g, 29, cy - 1, 2, 2, heat);
  rect(g, 33, cy - 1, 2, 2, heat);
  rect(g, 28, cy - 3, 4, 1, INK);
  rect(g, 32, cy - 3, 4, 1, INK);
  // Two feet of stone reach the ground line, so the pile and the base rim are one piece of ink.
  rect(g, 15, cy + 5, 3, ground - cy - 5, mid);
  rect(g, 38, cy + 5, 3, ground - cy - 5, mid);
  rect(g, 11, ground - 1, 40, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 20, ry: 6, hx: 31, hy: cy - 1, hr: 6, legTop: cy + 4, ground };
}

/** Cindertail: the outline is the trail. One long line of counted, spaced embers behind it. */
function cindertailTrail(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const mid = p.body;
  const heat = lighten(p.accent, 0.3);
  const edge = mix(p.dark, INK, 0.55);
  // The body: small, at the front, on two legs.
  poly(g, [[36, cy + 6], [37, cy - 4], [42, cy - 8], [48, cy - 6], [49, cy + 2], [45, cy + 7]], mid);
  for (const x of [39, 45]) rect(g, x, cy + 5, 2, ground - cy - 5, mix(p.dark, mid, 0.3));
  rect(g, 43, cy - 4, 2, 2, heat);
  rect(g, 47, cy - 4, 2, 2, heat);
  rect(g, 42, cy - 6, 4, 1, INK);
  rect(g, 46, cy - 6, 4, 1, INK);
  // The trail: seven separate embers, spaced 4 px apart, each smaller than the last.
  const trail: [number, number, number][] = [[33, cy + 2, 3], [28, cy + 4, 3], [23, cy + 3, 2], [18, cy + 5, 2], [13, cy + 4, 2], [9, cy + 6, 1], [6, cy + 5, 1]];
  for (let i = 0; i < trail.length; i++) {
    const [x, y, s] = trail[i];
    poly(g, [[x, y], [x + s, y - s], [x + s * 2, y], [x + s, y + s]], i < 3 ? heat : lighten(heat, 0.2));
    put(g, x + s, y - s, edge);
  }
  rect(g, 5, ground - 1, 45, 1, edge);
  void frame;
  ctx.geo = { cx: 42, cy, rx: 8, ry: 8, hx: 45, hy: cy - 4, hr: 5, legTop: cy + 5, ground };
}

/** Gale, 0.76.42. The rest of the element, one idea per family, so Gale is not seven birds
 *  with swept wings: a flat moth, a hollow kite, a narrow scythe, a cloud of caps, a heavy
 *  crow, and two oddities. */

/** Mothlet: two large flat panels held wide, a stair of barbs on each trailing edge, a small
 *  body between them. Broad and flat, not a bird. */
function mothletPanels(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // Two panels, wide and flat, leading edge straight and level.
  for (const dir of [-1, 1] as number[]) {
    const bx = 30 + dir * 4;
    poly(g, [[bx, cy - 2], [bx + dir * 20, cy - 6], [bx + dir * 19, cy + 4], [bx + dir * 3, cy + 3]], dir < 0 ? mid : lighten(mid, 0.1));
    thickLine(g, bx, cy - 2, bx + dir * 20, cy - 6, 1, edge);
    // Trailing edge: a stair of four barbs, 2 px out and 3 px back.
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const px = Math.round(bx + dir * 20 * t);
      const py = Math.round(cy - 6 + 9 * t);
      poly(g, [[px, py], [px + dir * 3, py + 1], [px + dir * 2, py + 4]], pale);
      thickLine(g, px, py, px + dir * 3, py + 1, 1, edge);
    }
    // One eye spot on each panel: two eyes, so the panels read as wings.
    put(g, bx + dir * 10, cy - 2, edge);
  }
  // The small body between the panels: 7 wide, vertical, with a head.
  poly(g, [[27, cy + 8], [27, cy - 6], [30, cy - 10], [34, cy - 10], [36, cy - 5], [36, cy + 8]], mid);
  poly(g, [[29, cy - 4], [30, cy - 9], [34, cy - 9], [35, cy - 4], [32, cy + 1]], pale);
  rect(g, 31, cy - 2, 2, 2, edge);
  rect(g, 33, cy - 2, 2, 2, edge);
  rect(g, 30, cy - 4, 3, 1, INK);
  rect(g, 33, cy - 4, 3, 1, INK);
  // Two feathered antennae, straight, and two thin legs to the ground.
  for (const [x, dx] of [[31, -3], [33, 3]] as [number, number][]) thickLine(g, x, cy - 10, x + dx, cy - 15, 1, mid);
  for (const x of [29, 34]) rect(g, x, cy + 6, 1, ground - cy - 6, edge);
  rect(g, 24, ground - 1, 14, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 22, ry: 8, hx: 32, hy: cy - 3, hr: 5, legTop: cy + 6, ground };
}

/** Veilmoth: more panels and a longer tail streamer, not bigger panels. Four panels, the hind
 *  pair lower, and a streamer twice the body length. */
function veilmothPanels(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 20 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // Two fore panels and two hind panels: four in all, the growth is the count.
  for (const dir of [-1, 1] as number[]) {
    for (const [dy, span, tone] of [[-6, 22, 0], [5, 17, 1]] as [number, number, number][]) {
      const bx = 31 + dir * 4;
      const y0 = cy + dy;
      poly(g, [[bx, y0], [bx + dir * span, y0 - 3], [bx + dir * (span - 2), y0 + 7], [bx + dir * 3, y0 + 6]], tone === 0 ? mid : lighten(mid, 0.12));
      thickLine(g, bx, y0, bx + dir * span, y0 - 3, 1, edge);
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const px = Math.round(bx + dir * span * t);
        const py = Math.round(y0 - 3 + 9 * t);
        poly(g, [[px, py], [px + dir * 3, py + 1], [px + dir * 2, py + 4]], pale);
        thickLine(g, px, py, px + dir * 3, py + 1, 1, edge);
      }
      put(g, bx + dir * Math.round(span / 2), y0 + 1, edge);
    }
  }
  // The body, longer than Mothlet's, with a streamer off the tail.
  poly(g, [[27, cy + 10], [27, cy - 8], [30, cy - 13], [34, cy - 13], [36, cy - 7], [36, cy + 10]], mid);
  poly(g, [[29, cy - 6], [30, cy - 12], [34, cy - 12], [35, cy - 6], [32, cy]], pale);
  rect(g, 31, cy - 4, 2, 2, edge);
  rect(g, 33, cy - 4, 2, 2, edge);
  rect(g, 30, cy - 6, 3, 1, INK);
  rect(g, 33, cy - 6, 3, 1, INK);
  for (const [x, dx] of [[31, -4], [33, 4]] as [number, number][]) thickLine(g, x, cy - 13, x + dx, cy - 19, 1, mid);
  // Two streamers, each a straight segment with three barbs, reaching past the hips.
  for (const [x, dx] of [[28, -6], [35, 6]] as [number, number][]) {
    poly(g, [[x, cy + 9], [x + dx, cy + 16], [x + dx - 2, cy + 18], [x + 1, cy + 11]], pale);
    thickLine(g, x, cy + 10, x + dx, cy + 16, 1, edge);
    for (let i = 1; i <= 3; i++) put(g, x + Math.round((dx * i) / 3), cy + 10 + Math.round((6 * i) / 3), edge);
  }
  for (const x of [29, 34]) rect(g, x, cy + 9, 1, ground - cy - 9, edge);
  rect(g, 23, ground - 1, 16, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 22, ry: 12, hx: 32, hy: cy - 4, hr: 5, legTop: cy + 9, ground };
}

/** Driftling: a kite made of one thin frame. Straight leading edge, one cross spar, a small
 *  body slung under, and the middle open. No beak. */
function driftlingKite(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 18 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // The frame: a straight leading edge across the top and two swept sides, drawn as 2 px rods.
  thickLine(g, 10, cy - 8, 52, cy - 10, 2, mid);
  thickLine(g, 10, cy - 8, 31, cy + 10, 2, mid);
  thickLine(g, 52, cy - 10, 31, cy + 10, 2, mid);
  thickLine(g, 10, cy - 8, 52, cy - 10, 1, edge);
  // One cross spar, and the sail behind it in pale, so the frame is what you see.
  thickLine(g, 20, cy - 3, 42, cy - 4, 2, pale);
  thickLine(g, 20, cy - 3, 42, cy - 4, 1, edge);
  poly(g, [[22, cy - 3], [31, cy + 8], [40, cy - 4]], mix(pale, mid, 0.35));
  // The body slung under the spar: small, 8 wide, with two eyes. No beak.
  poly(g, [[27, cy + 4], [28, cy - 1], [34, cy - 1], [35, cy + 4], [31, cy + 7]], mid);
  rect(g, 29, cy + 1, 2, 2, pale);
  rect(g, 32, cy + 1, 2, 2, pale);
  put(g, 30, cy + 2, '#ffffff');
  put(g, 33, cy + 2, '#ffffff');
  rect(g, 28, cy, 3, 1, INK);
  rect(g, 32, cy, 3, 1, INK);
  // Two tendrils off the bottom of the frame, straight segments, reaching down.
  for (const [x, dx] of [[24, -3], [40, 3]] as [number, number][]) poly(g, [[x, cy + 2], [x + dx, cy + 12], [x + dx + 1, ground - 1], [x + 1, ground - 1]], mix(pale, mid, 0.5));
  rect(g, 18, ground - 1, 24, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 21, ry: 10, hx: 31, hy: cy + 1, hr: 5, legTop: cy + 6, ground };
}

/** Driftwing: a second spar and a fin, wider sail, still open in the middle. */
function driftwingSail(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 22 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // Wider frame: straight leading edge 46 long, sides swept to a keel.
  thickLine(g, 6, cy - 12, 54, cy - 14, 2, mid);
  thickLine(g, 6, cy - 12, 31, cy + 12, 2, mid);
  thickLine(g, 54, cy - 14, 31, cy + 12, 2, mid);
  thickLine(g, 6, cy - 12, 54, cy - 14, 1, edge);
  // Two spars now, and the sail between them.
  thickLine(g, 14, cy - 6, 48, cy - 8, 2, pale);
  thickLine(g, 22, cy, 40, cy + 1, 2, pale);
  poly(g, [[16, cy - 6], [31, cy + 10], [46, cy - 8]], mix(pale, mid, 0.35));
  thickLine(g, 16, cy - 6, 46, cy - 8, 1, edge);
  // A fin on the near side: a stepped blade with three barbs.
  poly(g, [[46, cy - 8], [55, cy - 2], [50, cy + 4], [44, cy + 2]], lighten(mid, 0.12));
  for (let i = 1; i <= 3; i++) put(g, 47 + i, cy - 5 + i * 2, edge);
  thickLine(g, 46, cy - 8, 55, cy - 2, 1, edge);
  // The body under the spars, and two eyes.
  poly(g, [[26, cy + 6], [27, cy], [35, cy], [36, cy + 6], [31, cy + 9]], mid);
  rect(g, 29, cy + 2, 2, 2, pale);
  rect(g, 32, cy + 2, 2, 2, pale);
  put(g, 30, cy + 3, '#ffffff');
  put(g, 33, cy + 3, '#ffffff');
  rect(g, 28, cy + 1, 3, 1, INK);
  rect(g, 31, cy + 1, 3, 1, INK);
  // Four tendrils, the extra count is the growth.
  for (const [x, dx] of [[20, -4], [27, -2], [35, 2], [43, 4]] as [number, number][]) poly(g, [[x, cy + 4], [x + dx, cy + 14], [x + dx + 1, ground - 1], [x + 1, ground - 1]], mix(pale, mid, 0.5));
  rect(g, 15, ground - 1, 26, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 24, ry: 13, hx: 31, hy: cy + 2, hr: 5, legTop: cy + 8, ground };
}

/** Swifttail: the narrowest Gale silhouette. Two scythe blades, one straight tail with a fan
 *  of barbs. */
function swifttailScythe(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // Two scythe blades: long, thin, swept back, each a single wedge.
  for (const dir of [-1, 1] as number[]) {
    poly(g, [[31, cy - 2], [31 + dir * 24, cy - 10], [31 + dir * 23, cy - 6], [31, cy + 2]], dir < 0 ? mid : lighten(mid, 0.1));
    thickLine(g, 31, cy - 2, 31 + dir * 24, cy - 10, 1, edge);
    thickLine(g, 31, cy + 2, 31 + dir * 23, cy - 6, 1, edge);
  }
  // A narrow body: 8 wide, 16 tall.
  poly(g, [[28, cy + 7], [28, cy - 6], [31, cy - 10], [34, cy - 9], [35, cy - 4], [34, cy + 7]], mid);
  rect(g, 30, cy - 5, 2, 2, pale);
  put(g, 31, cy - 4, '#ffffff');
  rect(g, 29, cy - 7, 3, 1, INK);
  poly(g, [[34, cy - 8], [38, cy - 6], [35, cy - 5]], mix(p.accent, INK, 0.2));
  // The tail: one straight line back, with a fan of four barbs.
  thickLine(g, 29, cy + 6, 18, cy + 10, 2, mid);
  for (let i = 0; i < 4; i++) {
    const bx = 18 + i * 2;
    poly(g, [[bx, cy + 10], [bx - 3, cy + 13 + i], [bx, cy + 13 + i]], pale);
    put(g, bx - 1, cy + 13 + i, edge);
  }
  for (const x of [29, 33]) rect(g, x, cy + 6, 1, ground - cy - 6, edge);
  rect(g, 16, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 20, ry: 8, hx: 32, hy: cy - 5, hr: 5, legTop: cy + 6, ground };
}

/** Talonstorm: a second blade per wing and slate on the chest, still the narrowest. */
function talonstormBlades(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 18 + bob;
  const mid = p.body;
  const pale = p.belly;
  // Slate is grey, not the second type's red: accent2 would read as ember on the chest.
  const slate = mix(mix(p.belly, p.dark, 0.5), INK, 0.35);
  const edge = mix(p.dark, INK, 0.55);
  // Two blades per wing: the upper long, the lower shorter and steeper.
  for (const dir of [-1, 1] as number[]) {
    poly(g, [[31, cy - 4], [31 + dir * 26, cy - 13], [31 + dir * 25, cy - 8], [31, cy + 1]], dir < 0 ? mid : lighten(mid, 0.1));
    thickLine(g, 31, cy - 4, 31 + dir * 26, cy - 13, 1, edge);
    poly(g, [[31, cy + 1], [31 + dir * 20, cy - 3], [31 + dir * 19, cy + 2], [31, cy + 5]], pale);
    thickLine(g, 31, cy + 1, 31 + dir * 20, cy - 3, 1, edge);
  }
  // Narrower body than Swifttail is wide, with a slate chest plate.
  poly(g, [[28, cy + 8], [28, cy - 7], [31, cy - 12], [34, cy - 11], [35, cy - 5], [34, cy + 8]], mid);
  poly(g, [[29, cy + 4], [29, cy - 4], [33, cy - 4], [33, cy + 4]], slate);
  thickLine(g, 29, cy - 4, 33, cy - 4, 1, edge);
  rect(g, 30, cy - 7, 2, 2, pale);
  put(g, 31, cy - 6, '#ffffff');
  rect(g, 29, cy - 9, 3, 1, INK);
  poly(g, [[34, cy - 10], [39, cy - 8], [35, cy - 6]], mix(p.accent, INK, 0.2));
  // Straight tail with six barbs: the count is the growth.
  thickLine(g, 29, cy + 7, 15, cy + 12, 2, mid);
  for (let i = 0; i < 6; i++) {
    const bx = 15 + i * 2;
    poly(g, [[bx, cy + 12], [bx - 3, cy + 15 + i], [bx, cy + 15 + i]], pale);
    put(g, bx - 1, cy + 15 + i, edge);
  }
  for (const x of [29, 33]) rect(g, x, cy + 7, 1, ground - cy - 7, edge);
  rect(g, 13, ground - 1, 23, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 22, ry: 10, hx: 33, hy: cy - 6, hr: 5, legTop: cy + 7, ground };
}

/** Cloudpup: a row of round caps with the dark line under each, and the row sweeps back so it
 *  leans. The face on the front cap is what makes it a creature. */
function cloudpupCaps(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 13 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const rim = lighten(pale, 0.2);
  // Five caps in a row that sweeps back and up: the lean of the whole family.
  const caps: [number, number, number][] = [[17, cy + 4, 6], [24, cy, 7], [32, cy - 3, 8], [40, cy - 5, 6], [46, cy - 7, 4]];
  for (const [x, y, r] of caps) {
    ellipse(g, x, y, r, r, mid);
    ellipse(g, x - 1, y - 1, r - 2, r - 2, rim);
    thickLine(g, x - r + 1, y + r - 1, x + r - 1, y + r - 1, 1, edge);
  }
  // Four legs of condensed cloud, reaching the ground so the rim and the body are one mass.
  for (const x of [21, 26, 33, 39]) rect(g, x, cy + 5, 2, ground - cy - 5, mix(mid, pale, 0.4));
  // The face on the front cap: two eyes under their own brows, and a mouth line.
  rect(g, 41, cy - 6, 2, 2, rim);
  rect(g, 44, cy - 6, 2, 2, rim);
  put(g, 42, cy - 5, '#ffffff');
  put(g, 45, cy - 5, '#ffffff');
  rect(g, 40, cy - 8, 4, 1, INK);
  rect(g, 43, cy - 8, 4, 1, INK);
  rect(g, 42, cy - 3, 3, 1, edge);
  rect(g, 14, ground - 1, 34, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 16, ry: 8, hx: 44, hy: cy - 6, hr: 5, legTop: cy + 5, ground };
}

/** Cloudhound: caps to the tail and a hard slate mask on the face. The mask is the giveaway. */
function cloudhoundMask(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 16 + bob;
  const mid = p.body;
  const pale = p.belly;
  const slate = mix(p.accent2, INK, 0.3);
  const edge = mix(p.dark, INK, 0.55);
  const rim = lighten(pale, 0.2);
  // Seven caps, sweeping back, the last two low so the tail drags.
  const caps: [number, number, number][] = [[13, cy + 6, 5], [19, cy + 2, 6], [26, cy - 2, 7], [34, cy - 5, 8], [42, cy - 6, 6], [48, cy - 4, 4], [52, cy + 1, 3]];
  for (const [x, y, r] of caps) {
    ellipse(g, x, y, r, r, mid);
    ellipse(g, x - 1, y - 1, r - 2, r - 2, rim);
    thickLine(g, x - r + 1, y + r - 1, x + r - 1, y + r - 1, 1, edge);
  }
  for (const x of [18, 24, 32, 39, 45]) rect(g, x, cy + 6, 2, ground - cy - 6, mix(mid, pale, 0.4));
  // The mask: a hard slate plate over the front of the head, with straight edges and a rim.
  poly(g, [[41, cy - 8], [48, cy - 9], [50, cy + 1], [43, cy + 2]], slate);
  poly(g, [[43, cy - 7], [47, cy - 8], [48, cy - 1], [44, cy]], mix(slate, pale, 0.2));
  thickLine(g, 41, cy - 8, 48, cy - 9, 1, edge);
  rect(g, 44, cy - 5, 2, 2, mix(p.accent, INK, 0.3));
  rect(g, 47, cy - 5, 2, 2, mix(p.accent, INK, 0.3));
  put(g, 45, cy - 4, '#ffffff');
  put(g, 48, cy - 4, '#ffffff');
  rect(g, 43, cy - 7, 5, 1, INK);
  // Fog off the shoulders: three stepped plates, each rooted in a cap.
  for (const [x, d] of [[30, 4], [36, 5], [42, 3]] as [number, number][]) {
    poly(g, [[x, cy - 8], [x + 3, cy - 8], [x + 5, cy - 8 - d], [x + 2, cy - 8 - d]], pale);
  }
  rect(g, 10, ground - 1, 44, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 20, ry: 9, hx: 47, hy: cy - 5, hr: 5, legTop: cy + 6, ground };
}

/** Kitewing: a kite-shaped chick on the ground, low head, one diamond wing. */
function kitewingChick(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // The wing: a diamond frame with the sail in it, one straight spar each way.
  poly(g, [[25, cy - 10], [47, cy - 14], [50, cy - 4], [32, cy + 2]], lighten(mid, 0.12));
  thickLine(g, 25, cy - 10, 47, cy - 14, 1, edge);
  thickLine(g, 47, cy - 14, 50, cy - 4, 1, edge);
  thickLine(g, 50, cy - 4, 32, cy + 2, 1, edge);
  thickLine(g, 25, cy - 10, 32, cy + 2, 1, edge);
  thickLine(g, 27, cy - 6, 48, cy - 6, 1, pale);
  // The body under the wing: 10 wide, low head forward.
  poly(g, [[20, cy + 5], [21, cy - 2], [27, cy - 6], [33, cy - 4], [33, cy + 5], [25, cy + 8]], mid);
  poly(g, [[23, cy], [26, cy - 5], [32, cy - 3], [31, cy + 1], [24, cy + 3]], pale);
  rect(g, 23, ground - 5, 2, 4, mix(p.dark, mid, 0.3));
  rect(g, 29, ground - 5, 2, 4, mix(p.dark, mid, 0.3));
  // Low head: a flat top, one short beak.
  rect(g, 19, cy - 6, 4, 3, mid);
  poly(g, [[18, cy - 6], [14, cy - 5], [18, cy - 3]], mix(p.accent, INK, 0.2));
  rect(g, 19, cy - 7, 2, 2, pale);
  put(g, 20, cy - 6, '#ffffff');
  rect(g, 18, cy - 9, 4, 1, INK);
  rect(g, 17, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 29, cy, rx: 14, ry: 9, hx: 20, hy: cy - 6, hr: 5, legTop: cy + 5, ground };
}

/** Stormcrow: the heavy one. Cliff-slate shoulders, a low head, a long flat wing, a swept
 *  tail, and a wide low back with no crown at all - crown shards belong to Galecrest. */
function stormcrowHeavy(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 20 + bob;
  const mid = p.body;
  const pale = p.belly;
  const slate = mix(p.accent2, INK, 0.35);
  const edge = mix(p.dark, INK, 0.55);
  // Long flat wings, level and broad, each with a barbed trailing edge.
  for (const dir of [-1, 1] as number[]) {
    poly(g, [[31, cy - 6], [31 + dir * 24, cy - 4], [31 + dir * 23, cy + 4], [31, cy + 4]], dir < 0 ? mid : lighten(mid, 0.08));
    thickLine(g, 31, cy - 6, 31 + dir * 24, cy - 4, 1, edge);
    for (let i = 1; i <= 4; i++) {
      const px = Math.round(31 + dir * 24 * (i / 5));
      poly(g, [[px, cy + 3], [px + dir * 3, cy + 4], [px + dir * 2, cy + 7]], pale);
      thickLine(g, px, cy + 3, px + dir * 3, cy + 4, 1, edge);
    }
  }
  // Wide low back with slate shoulders: two slabs, no crown.
  poly(g, [[22, cy + 6], [24, cy - 4], [30, cy - 8], [38, cy - 7], [43, cy + 1], [41, cy + 8], [25, cy + 10]], mid);
  rect(g, 26, cy - 6, 5, 3, slate);
  rect(g, 34, cy - 6, 6, 3, slate);
  thickLine(g, 26, cy - 6, 31, cy - 6, 1, edge);
  thickLine(g, 34, cy - 6, 40, cy - 6, 1, edge);
  // Low head in front of the shoulders, no crest above the skull.
  poly(g, [[42, cy - 4], [49, cy - 2], [48, cy + 3], [42, cy + 5]], mid);
  poly(g, [[48, cy - 1], [53, cy + 1], [49, cy + 3]], mix(p.accent, INK, 0.25));
  rect(g, 44, cy - 2, 2, 2, pale);
  put(g, 45, cy - 1, '#ffffff');
  rect(g, 43, cy - 4, 4, 1, INK);
  // Swept tail: a flat fan of five barbs behind.
  for (let i = 0; i < 5; i++) {
    const bx = 22 - i;
    poly(g, [[bx, cy + 4 + i], [bx - 7, cy + 7 + i], [bx - 5, cy + 10 + i]], i % 2 === 0 ? pale : lighten(mid, 0.1));
    thickLine(g, bx, cy + 5 + i, bx - 6, cy + 8 + i, 1, edge);
  }
  // Two thick legs and hooked talons.
  for (const x of [28, 37]) {
    rect(g, x, cy + 8, 3, ground - cy - 8, mix(p.dark, mid, 0.3));
    poly(g, [[x - 2, ground - 3], [x + 4, ground - 3], [x + 2, ground - 1], [x - 1, ground - 1]], pale);
  }
  rect(g, 16, ground - 1, 34, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 20, ry: 11, hx: 48, hy: cy - 1, hr: 5, legTop: cy + 8, ground };
}

/** Breezlet: the smallest thing in the dex. One barb, one curl of the leading edge, and a
 *  body you can count the pixels of. Not a mini bird. */
function breezletSpeck(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 6 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // One swept leading edge, 12 px, that curls at the tip: three straight segments.
  thickLine(g, 26, cy - 2, 34, cy - 6, 1, mid);
  thickLine(g, 34, cy - 6, 38, cy - 5, 1, mid);
  thickLine(g, 38, cy - 5, 39, cy - 2, 1, mid);
  // One barb off the trailing edge: 2 px out, 3 px back.
  poly(g, [[33, cy - 5], [35, cy - 2], [32, cy - 1]], pale);
  put(g, 35, cy - 2, edge);
  // The body: 5 px wide, with one eye. That is all of it.
  rect(g, 26, cy - 1, 4, 4, mid);
  put(g, 28, cy, pale);
  put(g, 29, cy + 1, '#ffffff');
  rect(g, 27, cy - 2, 3, 1, INK);
  // Two 1 px legs, reaching the ground so the rim and the body stay one mass.
  rect(g, 27, cy + 3, 1, ground - cy - 3, edge);
  rect(g, 29, cy + 3, 1, ground - cy - 3, edge);
  rect(g, 24, ground - 1, 10, 1, edge);
  void frame;
  ctx.geo = { cx: 28, cy, rx: 7, ry: 4, hx: 28, hy: cy, hr: 3, legTop: cy + 3, ground };
}

/** Aetherplume: a plume of separate swept slates rising from a small body. The slates are
 *  counted and spaced, so it reads as a tail with a creature on the front. */
function aetherplumeSlates(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 10 + bob;
  const mid = p.body;
  const pale = p.belly;
  const slate = mix(p.accent2, INK, 0.2);
  const edge = mix(p.dark, INK, 0.55);
  // Five slates, each a separate swept wedge with a gap of 2 px between them, rising and
  // fanning back. They do not touch each other, only the body.
  const slates: [number, number, number, number][] = [
    [-4, 26, 4, 0], [2, 30, 5, 1], [8, 32, 5, 2], [14, 30, 4, 1], [19, 26, 4, 0],
  ];
  for (const [dx, h, w, tone] of slates) {
    const bx = 30;
    poly(g, [[bx, cy - 2], [bx + dx, cy - 2 - h], [bx + dx + w, cy - 6 - h + 4], [bx + w - 2, cy + 2]], tone === 0 ? lighten(slate, 0.15) : slate);
    thickLine(g, bx, cy - 2, bx + dx, cy - 2 - h, 1, edge);
  }
  // The small body on the front: 10 wide, with two eyes and two feet.
  poly(g, [[22, cy + 8], [23, cy], [27, cy - 4], [34, cy - 4], [36, cy + 2], [34, cy + 8]], mid);
  poly(g, [[25, cy + 2], [26, cy - 3], [33, cy - 3], [33, cy + 2], [26, cy + 5]], pale);
  rect(g, 26, cy + 1, 2, 2, pale);
  rect(g, 30, cy + 1, 2, 2, pale);
  put(g, 27, cy + 2, '#ffffff');
  put(g, 31, cy + 2, '#ffffff');
  rect(g, 25, cy - 1, 4, 1, INK);
  rect(g, 29, cy - 1, 4, 1, INK);
  // Two feet, so the base rim and the body are one piece of ink.
  rect(g, 25, cy + 7, 2, ground - cy - 7, mix(p.dark, mid, 0.3));
  rect(g, 31, cy + 7, 2, ground - cy - 7, mix(p.dark, mid, 0.3));
  rect(g, 20, ground - 1, 18, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 12, ry: 12, hx: 30, hy: cy + 1, hr: 5, legTop: cy + 7, ground };
}

/** Gale, 0.76.41. Cliff-hunter line: Pipwing -> Swoopclaw -> Galecrest.
 *  The rule: a Gale outline is swept edges and stepped barbs. Nothing round, and the
 *  creature leans into one direction of wind. Growth adds feathers and crest slate. */
function barbEdge(
  g: Ctx['g'],
  x: number,
  y: number,
  dx: number,
  dy: number,
  steps: number,
  col: string,
  edge: string,
): void {
  // A trailing edge made of straight steps: each barb is a 2 px step out and 3 px back.
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x + dx * t);
    const py = Math.round(y + dy * t);
    poly(g, [[px, py], [px + 3, py + 1], [px + 2, py + 4]], col);
    thickLine(g, px, py, px + 3, py + 1, 1, edge);
  }
}

/** Pipwing: a downy chick carrying a pebble bigger than its head. */
function pipwingChick(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const mid = p.body;
  const pale = p.belly;
  const slate = mix(p.accent2, INK, 0.2);
  const edge = mix(p.dark, INK, 0.55);
  // Two short legs and the stepped tail behind it.
  for (const x of [26, 31]) rect(g, x, cy + 5, 2, ground - cy - 5, mix(p.dark, mid, 0.3));
  barbEdge(g, 22, cy - 1, -9, 3, 3, pale, edge);
  // The body: a swept teardrop made of straight edges, leaning forward.
  poly(g, [[23, cy + 6], [24, cy - 3], [29, cy - 8], [37, cy - 7], [40, cy], [36, cy + 6]], mid);
  poly(g, [[26, cy], [30, cy - 7], [37, cy - 5], [36, cy + 2], [27, cy + 4]], pale);
  thickLine(g, 27, cy + 3, 36, cy + 2, 1, edge);
  // Down: two stepped rows on the back, so the chick is fluff made of barbs.
  barbEdge(g, 30, cy - 7, 8, 1, 3, lighten(mid, 0.15), edge);
  // Head and beak.
  poly(g, [[36, cy - 8], [42, cy - 9], [43, cy - 4], [37, cy - 2]], mid);
  poly(g, [[42, cy - 7], [46, cy - 5], [42, cy - 4]], mix(p.accent, INK, 0.15));
  rect(g, 38, cy - 7, 2, 2, pale);
  put(g, 39, cy - 6, '#ffffff');
  rect(g, 37, cy - 9, 4, 1, INK);
  // The pebble, bigger than its head, held against the chest.
  poly(g, [[44, cy + 5], [45, cy - 2], [50, cy - 5], [55, cy - 1], [55, cy + 5], [49, cy + 7]], slate);
  poly(g, [[46, cy], [50, cy - 4], [54, cy - 1], [48, cy + 3]], lighten(slate, 0.15));
  thickLine(g, 46, cy, 54, cy - 1, 1, edge);
  // The pebble touches the chest: one dark line where they meet, so it is not a second mass.
  thickLine(g, 40, cy + 1, 45, cy + 2, 1, edge);
  rect(g, 22, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 10, ry: 8, hx: 39, hy: cy - 6, hr: 6, legTop: cy + 5, ground };
}

/** Swoopclaw: hovering with a stone in each foot, hooked talons, flat grey face. */
function swoopclawHover(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 22 + bob;
  const mid = p.body;
  const pale = p.belly;
  const slate = mix(p.accent2, INK, 0.2);
  const edge = mix(p.dark, INK, 0.55);
  // Wings up in a V, each made of a leading edge and four stepped barbs.
  for (const dir of [-1, 1] as number[]) {
    const bx = 32 + dir * 6;
    poly(g, [[bx, cy - 2], [bx + dir * 18, cy - 16], [bx + dir * 19, cy - 9], [bx + dir * 5, cy + 5]], mid);
    thickLine(g, bx, cy - 2, bx + dir * 18, cy - 16, 1, edge);
    barbEdge(g, bx + dir * 10, cy - 7, dir * 9, -9, 3, pale, edge);
  }
  // Body: a wedge, narrow at the tail, wide at the shoulders.
  poly(g, [[24, cy + 4], [27, cy - 6], [34, cy - 9], [40, cy - 5], [41, cy + 5], [30, cy + 9]], mid);
  poly(g, [[28, cy - 3], [31, cy - 8], [39, cy - 4], [38, cy + 2], [30, cy + 4]], pale);
  thickLine(g, 29, cy + 3, 38, cy + 2, 1, edge);
  // Tail: three barbs hanging behind.
  barbEdge(g, 25, cy + 5, -8, 4, 3, pale, edge);
  // Flat grey face plate with a hooked beak.
  poly(g, [[40, cy - 6], [46, cy - 8], [47, cy - 2], [41, cy + 1]], mix(pale, slate, 0.4));
  poly(g, [[46, cy - 6], [50, cy - 3], [48, cy + 1], [46, cy - 1]], mix(p.accent2, INK, 0.3));
  rect(g, 42, cy - 6, 2, 2, edge);
  rect(g, 42, cy - 9, 5, 1, INK);
  // Two talons, each a hook of two straight segments, and a stone in each foot.
  for (const [x, sx] of [[29, 26], [37, 39]] as [number, number][]) {
    thickLine(g, x, cy + 8, x, cy + 12, 2, mix(p.dark, mid, 0.3));
    poly(g, [[x - 1, cy + 12], [x + 3, cy + 12], [x + 2, cy + 15], [x - 2, cy + 15]], mix(p.dark, mid, 0.35));
    poly(g, [[sx, cy + 16], [sx + 1, cy + 12], [sx + 5, cy + 11], [sx + 6, cy + 15], [sx + 3, cy + 17]], slate);
    thickLine(g, sx + 1, cy + 12, sx + 5, cy + 12, 1, edge);
  }
  rect(g, 21, ground - 1, 27, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 15, ry: 12, hx: 44, hy: cy - 5, hr: 6, legTop: cy + 8, ground };
}

/** Galecrest: cliff shoulders, a crest of five upright slate shards, the moor weight. */
function galecrestCliff(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 24 + bob;
  const mid = p.body;
  const pale = p.belly;
  const slate = mix(p.accent2, INK, 0.25);
  const edge = mix(p.dark, INK, 0.55);
  // Two heavy legs with hooked talons.
  for (const [x, k] of [[22, -2], [33, 2]] as [number, number][]) {
    poly(g, [[x, cy + 8], [x + 5, cy + 8], [x + 5 + k, cy + 14], [x + 4 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.3));
    poly(g, [[x + k, ground - 4], [x + 2 + k, ground - 1], [x + 1 + k, ground - 3]], pale);
  }
  // The body: 30 wide, square shoulders, low at the tail.
  poly(g, [[16, cy + 6], [18, cy - 6], [27, cy - 12], [40, cy - 10], [47, cy - 3], [45, cy + 7], [24, cy + 11]], mid);
  poly(g, [[20, cy - 3], [27, cy - 11], [40, cy - 9], [42, cy - 2], [24, cy + 4]], pale);
  thickLine(g, 23, cy + 4, 42, cy - 2, 1, edge);
  // Wings: swept, one each side, with a stepped trailing edge.
  for (const dir of [-1, 1] as number[]) {
    const bx = 32 + dir * 8;
    poly(g, [[bx, cy - 4], [bx + dir * 20, cy - 6], [bx + dir * 18, cy + 6], [bx + dir * 4, cy + 4]], mix(mid, p.dark, 0.2));
    thickLine(g, bx, cy - 4, bx + dir * 20, cy - 6, 1, edge);
    barbEdge(g, bx + dir * 12, cy + 2, dir * 6, 4, 3, pale, edge);
  }
  // The crest: five upright slate shards on the crown, all rooted in the skull.
  for (const [x, h, w] of [[29, 9, 3], [33, 12, 3], [37, 10, 3], [41, 7, 3], [25, 6, 2]] as [number, number, number][]) {
    poly(g, [[x, cy - 10], [x + Math.floor(w / 2), cy - 10 - h], [x + w, cy - 9]], slate);
    thickLine(g, x, cy - 9, x + Math.floor(w / 2), cy - 10 - h, 1, edge);
  }
  // Head: a hooked beak and a flat grey face, both under the crest.
  poly(g, [[44, cy - 10], [50, cy - 8], [49, cy - 1], [43, cy + 1]], mix(pale, slate, 0.35));
  poly(g, [[49, cy - 7], [55, cy - 3], [51, cy + 1], [48, cy]], mix(p.accent2, INK, 0.3));
  rect(g, 45, cy - 6, 2, 2, edge);
  rect(g, 44, cy - 9, 5, 1, INK);
  // Two dropped stones at its feet: the moor weight.
  for (const [x, r] of [[20, 4], [41, 3]] as [number, number][]) {
    poly(g, [[x, cy + 16], [x + r, cy + 13], [x + r * 2, cy + 16], [x + r, cy + 19]], slate);
    thickLine(g, x, cy + 16, x + r, cy + 13, 1, edge);
  }
  rect(g, 15, ground - 1, 34, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 17, ry: 13, hx: 50, hy: cy - 8, hr: 6, legTop: cy + 8, ground };
}

/** Verdant, 0.76.40. Oak line: Acorny -> Oakenby -> Timberlord. Growth is trunk width and
 *  canopy tiers, and the canopy is tiers of blades, never one mass. */
function acornySapling(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 13 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const bark = mix(p.dark, mid, 0.3);
  // Two legs of split root.
  poly(g, [[26, cy + 6], [31, cy + 6], [29, ground - 1], [24, ground - 1]], bark);
  poly(g, [[33, cy + 6], [38, cy + 6], [41, ground - 1], [36, ground - 1]], bark);
  thickLine(g, 28, cy + 7, 26, ground - 2, 1, edge);
  thickLine(g, 36, cy + 7, 39, ground - 2, 1, edge);
  // The sapling trunk: a small straight barrel, 12 wide, with the hollow belly.
  poly(g, [[25, cy + 7], [26, cy - 6], [30, cy - 10], [36, cy - 9], [39, cy - 4], [39, cy + 7]], mid);
  poly(g, [[27, cy + 2], [28, cy - 5], [36, cy - 6], [37, cy + 2]], lighten(mid, 0.14));
  thickLine(g, 27, cy + 2, 37, cy + 2, 1, edge);
  // The hollow belly with the stolen acorn inside it: a dark recess and a pale nut.
  poly(g, [[29, cy - 1], [37, cy - 3], [37, cy + 5], [29, cy + 6]], mix(p.dark, INK, 0.45));
  poly(g, [[31, cy + 1], [35, cy], [36, cy + 4], [31, cy + 5]], mix(pale, p.accent2, 0.4));
  thickLine(g, 31, cy + 1, 36, cy, 1, edge);
  // Two crown leaves: a wedge each, with a midrib.
  for (const [x, dx, dy] of [[30, -6, -8], [36, 7, -7]] as [number, number, number][]) {
    poly(g, [[x, cy - 9], [x + dx, cy - 9 + dy], [x + dx * 0.6, cy - 6 + dy * 0.4], [x, cy - 6]], pale);
    thickLine(g, x, cy - 8, x + dx, cy - 9 + dy, 1, edge);
  }
  // Face on the trunk, two eyes each under its own brow.
  rect(g, 30, cy - 7, 2, 2, edge);
  rect(g, 34, cy - 7, 2, 2, edge);
  rect(g, 29, cy - 9, 4, 1, INK);
  rect(g, 33, cy - 9, 4, 1, INK);
  rect(g, 23, ground - 1, 19, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 8, ry: 9, hx: 32, hy: cy - 7, hr: 6, legTop: cy + 6, ground };
}

/** Oakenby: taller than a person, belly become a burrow, two canopy tiers of blades.
 *  Separated from Stalkthorn (a rounded thorned column) by a square trunk, bark seams,
 *  two flat canopy tiers and no thorns at all. */
function oakenbyTrunk(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 30 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const bark = mix(p.dark, mid, 0.3);
  // Two root legs, thick, with a gap between them.
  for (const [x, d] of [[24, -1], [36, 1]] as [number, number][]) {
    poly(g, [[x, cy + 18], [x + 8, cy + 18], [x + 8 + d, ground - 1], [x + 2 + d, ground - 1]], bark);
    thickLine(g, x + 1, cy + 19, x + 3 + d, ground - 2, 1, edge);
  }
  // The trunk: straight sides, 16 wide, square shoulders. Bark seams are vertical lines.
  poly(g, [[24, cy + 20], [25, cy - 6], [31, cy - 12], [40, cy - 12], [44, cy - 5], [44, cy + 20]], mid);
  poly(g, [[27, cy + 10], [28, cy - 4], [40, cy - 4], [41, cy + 10], [28, cy + 14]], lighten(mid, 0.14));
  for (const x of [30, 36, 40]) rect(g, x, cy - 2, 1, 20, edge);
  thickLine(g, 28, cy + 14, 41, cy + 10, 1, edge);
  // The belly burrow: a dark arch with a pale inner edge, and three stones carried.
  poly(g, [[29, cy + 16], [29, cy + 4], [32, cy + 1], [38, cy + 2], [39, cy + 16]], mix(p.dark, INK, 0.5));
  rect(g, 31, cy + 12, 6, 4, mix(pale, edge, 0.35));
  for (const [x, y] of [[32, cy + 13], [35, cy + 13]] as [number, number][]) {
    rect(g, x, y, 2, 2, mix(p.accent2, INK, 0.2));
  }
  // Two canopy tiers of blades, flat, five short wedges each.
  for (const [tierY, spread, len] of [[cy - 14, 13, 9], [cy - 20, 8, 11]] as [number, number, number][]) {
    for (let i = -2; i <= 2; i++) {
      const rootX = 34 + Math.round(i * 2);
      const tipX = 34 + i * Math.round(spread / 2);
      poly(g, [[rootX - 2, tierY + 2], [tipX, tierY - len], [rootX + 2, tierY + 2]], i % 2 === 0 ? pale : mid);
      thickLine(g, rootX, tierY + 2, tipX, tierY - len, 1, edge);
    }
  }
  // One bough arm with a wedge leaf.
  poly(g, [[43, cy + 2], [49, cy - 2], [50, cy + 1], [44, cy + 5]], bark);
  poly(g, [[49, cy - 2], [55, cy - 6], [54, cy - 1]], pale);
  thickLine(g, 49, cy - 2, 55, cy - 6, 1, edge);
  // Face: two eyes low in the trunk, each under its own brow.
  rect(g, 31, cy + 8, 2, 2, edge);
  rect(g, 35, cy + 8, 2, 2, edge);
  rect(g, 30, cy + 6, 4, 1, INK);
  rect(g, 34, cy + 6, 4, 1, INK);
  rect(g, 23, ground - 1, 23, 1, edge);
  void frame;
  ctx.geo = { cx: 34, cy, rx: 11, ry: 20, hx: 34, hy: cy + 8, hr: 7, legTop: cy + 18, ground };
}

/** Timberlord: the largest Verdant creature. A wide trunk on split roots, three canopy
 *  tiers, bark coat, and a woodpecker. Not a hedge (no thorns, no layered slabs) and not a
 *  block stack (the tiers are blades, the trunk is one width). */
function timberlordOak(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 38 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const bark = mix(p.dark, mid, 0.35);
  // Split roots: four, going down and out.
  for (const [x, d] of [[14, -3], [22, 1], [30, -1], [38, 3]] as [number, number][]) {
    poly(g, [[x, cy + 26], [x + 9, cy + 26], [x + 9 + d, ground - 1], [x + 2 + d, ground - 1]], bark);
    thickLine(g, x + 1, cy + 27, x + 3 + d, ground - 2, 1, edge);
  }
  // The trunk: 24 wide, straight, with a bark coat of vertical seams and a flared base.
  poly(g, [[20, cy + 28], [21, cy - 8], [28, cy - 14], [42, cy - 14], [48, cy - 6], [48, cy + 28]], mid);
  poly(g, [[24, cy + 14], [25, cy - 5], [43, cy - 5], [44, cy + 14]], lighten(mid, 0.13));
  for (const x of [28, 33, 38, 43]) rect(g, x, cy - 3, 1, 30, edge);
  rect(g, 22, cy + 12, 26, 1, edge);
  rect(g, 21, cy + 2, 27, 1, edge);
  // The coat: a bark lapel across the chest, two straight edges.
  poly(g, [[24, cy + 6], [30, cy + 2], [34, cy + 16], [26, cy + 16]], bark);
  thickLine(g, 30, cy + 2, 34, cy + 16, 1, edge);
  // Three canopy tiers, each wider than the trunk and made of blades.
  for (const [tierY, spread, len] of [[cy - 16, 20, 11], [cy - 25, 15, 13], [cy - 34, 9, 12]] as [number, number, number][]) {
    for (let i = -3; i <= 3; i++) {
      const rootX = 34 + Math.round(i * 1.2);
      const tipX = 34 + i * Math.round(spread / 3);
      poly(g, [[rootX - 2, tierY + 3], [tipX, tierY - len], [rootX + 2, tierY + 3]], i % 2 === 0 ? pale : lighten(mid, 0.1));
      thickLine(g, rootX, tierY + 3, tipX, tierY - len, 1, edge);
    }
  }
  // Bough arms, one each side, thick.
  for (const [x, y, dx, dy] of [[47, cy + 4, 8, -6], [21, cy + 6, -7, -5]] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + dx, y + dy], [x + dx - 1, y + dy + 4], [x, y + 5]], bark);
    poly(g, [[x + dx, y + dy], [x + dx + (dx > 0 ? 5 : -5), y + dy - 5], [x + dx - 1, y + dy + 1]], pale);
  }
  // The woodpecker: a 4 px bird on the trunk, touching it.
  rect(g, 40, cy + 8, 2, 4, mix(p.accent, INK, 0.2));
  rect(g, 40, cy + 6, 3, 2, mix(p.accent, p.dark, 0.3));
  put(g, 43, cy + 7, mix(p.accent2, INK, 0.2));
  // Face: two eyes set low, each under its own brow.
  rect(g, 29, cy - 3, 3, 3, edge);
  rect(g, 36, cy - 3, 3, 3, edge);
  rect(g, 28, cy - 6, 5, 1, INK);
  rect(g, 35, cy - 6, 5, 1, INK);
  rect(g, 13, ground - 1, 36, 1, edge);
  void frame;
  ctx.geo = { cx: 34, cy, rx: 17, ry: 26, hx: 34, hy: cy - 2, hr: 8, legTop: cy + 26, ground };
}

/** Vinesque: a rope of vine that hangs out of the hedge. Outline is loops with angled
 *  corners, not blades: two turns, a dark line on the inner side of each. */
function vinesqueRope(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 4 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // The rope: two hard turns. Straight segments, 4 px thick, corners cut at 45 degrees.
  const pts: [number, number][] = [[18, cy - 2], [30, cy - 14], [42, cy - 2], [30, cy + 8], [20, cy - 2]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    thickLine(g, x1, y1, x2, y2, 4, mid);
    thickLine(g, x1, y1, x2, y2, 1, i % 2 === 0 ? edge : pale);
    put(g, x2, y2, edge);
  }
  // Hanging tail, straight down, with two leaf plates folded flat.
  poly(g, [[17, cy - 3], [20, cy - 2], [20, cy + 6], [17, cy + 6]], mix(mid, edge, 0.3));
  for (const [x, y] of [[22, cy - 8], [34, cy - 5]] as [number, number][]) {
    poly(g, [[x, y], [x + 6, y - 3], [x + 5, y + 2], [x, y + 2]], pale);
    thickLine(g, x, y + 1, x + 6, y - 2, 1, edge);
  }
  // Face on the front turn: two eyes under one brow each.
  rect(g, 28, cy - 10, 2, 2, edge);
  rect(g, 32, cy - 10, 2, 2, edge);
  rect(g, 27, cy - 12, 4, 1, INK);
  rect(g, 31, cy - 12, 4, 1, INK);
  rect(g, 16, ground - 1, 28, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 13, ry: 9, hx: 30, hy: cy - 10, hr: 5, legTop: cy + 4, ground };
}

/** Vinewrithe: long enough to reach across the lane. Four loops, the same segment joints,
 *  leaves that flatten into plates. Growth is loop count, not thickness. */
function vinewritheCoil(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 6 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const pts: [number, number][] = [[10, cy - 2], [20, cy - 16], [32, cy - 2], [22, cy + 10], [34, cy + 12], [46, cy - 2], [56, cy - 14]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    thickLine(g, x1, y1, x2, y2, 4, mid);
    thickLine(g, x1, y1, x2, y2, 1, i % 2 === 0 ? edge : pale);
    put(g, x2, y2, edge);
  }
  // Flat leaf plates along the length: a wedge each, folded against the rope.
  for (const [x, y, dx] of [[14, cy - 8, -5], [26, cy - 8, 0], [28, cy + 6, 3], [40, cy + 4, 6], [48, cy - 8, 4]] as [number, number, number][]) {
    poly(g, [[x, y], [x + dx, y - 5], [x + dx + 3, y - 1], [x + 1, y + 3]], pale);
    thickLine(g, x, y + 1, x + dx, y - 4, 1, edge);
  }
  // Face near the front loop, two eyes under their own brows.
  rect(g, 18, cy - 3, 2, 2, edge);
  rect(g, 22, cy - 3, 2, 2, edge);
  rect(g, 17, cy - 5, 4, 1, INK);
  rect(g, 21, cy - 5, 4, 1, INK);
  rect(g, 9, ground - 1, 49, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 22, ry: 10, hx: 20, hy: cy - 3, hr: 5, legTop: cy + 6, ground };
}

/** Petalpuff: a dandelion head with no stalk. The circle is eight identical wedges, each
 *  separated from the next by a dark gap, never one round petal. */
function petalpuffHead(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // Eight wedges around a small core. Each is the same shape; the gaps are the dark line.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const tipX = 30 + Math.round(Math.cos(a) * 11);
    const tipY = cy + Math.round(Math.sin(a) * 9);
    const leftX = 30 + Math.round(Math.cos(a - 0.44) * 6);
    const leftY = cy + Math.round(Math.sin(a - 0.44) * 5);
    const rightX = 30 + Math.round(Math.cos(a + 0.44) * 6);
    const rightY = cy + Math.round(Math.sin(a + 0.44) * 5);
    poly(g, [[leftX, leftY], [tipX, tipY], [rightX, rightY]], i % 2 === 0 ? pale : mid);
    thickLine(g, leftX, leftY, tipX, tipY, 1, edge);
  }
  // The core and the seed fringe under the head.
  rect(g, 27, cy - 2, 6, 5, mix(mid, edge, 0.3));
  for (const [x, d] of [[24, 3], [30, 5], [36, 3]] as [number, number][]) {
    poly(g, [[x, cy + 6], [x + 2, cy + 6], [x + 1, cy + 6 + d]], pale);
  }
  // Two eyes on the core, each under its own brow.
  rect(g, 28, cy, 1, 2, edge);
  rect(g, 31, cy, 1, 2, edge);
  rect(g, 27, cy - 2, 3, 1, INK);
  rect(g, 31, cy - 2, 3, 1, INK);
  rect(g, 23, ground - 1, 15, 1, edge);
  ctx.geo = { cx: 30, cy, rx: 11, ry: 10, hx: 30, hy: cy, hr: 4, legTop: cy + 8, ground };
}

/** Petalash: eleven wedges, grey-edged, on a straight stem, with three petals leaving. */
function petalashCrown(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 26 + bob;
  const mid = p.body;
  const pale = p.belly;
  const grey = mix(p.accent2, INK, 0.2);
  const edge = mix(p.dark, INK, 0.55);
  // The stem: straight, with two leaves and two root feet.
  rect(g, 28, cy + 2, 4, ground - cy - 2, mix(p.dark, mid, 0.3));
  thickLine(g, 28, cy + 3, 28, ground - 3, 1, edge);
  for (const [x, dir] of [[28, -1], [32, 1]] as [number, number][]) {
    poly(g, [[x, cy + 12], [x + dir * 8, cy + 7], [x + dir * 7, cy + 12], [x, cy + 15]], pale);
    thickLine(g, x, cy + 13, x + dir * 8, cy + 7, 1, edge);
  }
  // Eleven wedges, each with a grey outer edge and a dark gap on both sides.
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 - Math.PI / 2;
    const tipX = 30 + Math.round(Math.cos(a) * 13);
    const tipY = cy + Math.round(Math.sin(a) * 11);
    const lx = 30 + Math.round(Math.cos(a - 0.34) * 6);
    const ly = cy + Math.round(Math.sin(a - 0.34) * 5);
    const rx = 30 + Math.round(Math.cos(a + 0.34) * 6);
    const ry = cy + Math.round(Math.sin(a + 0.34) * 5);
    poly(g, [[lx, ly], [tipX, tipY], [rx, ry]], i % 2 === 0 ? pale : mid);
    thickLine(g, lx, ly, tipX, tipY, 1, edge);
    put(g, tipX - 1, tipY, grey);
  }
  rect(g, 26, cy - 2, 8, 6, mix(mid, grey, 0.35));
  // Three petals leaving the crown: detached is the idea, so they sit off the head with a
  // dark line of their own, and the motion check is the guard on them.
  for (const [x, y] of [[12, cy - 12], [46, cy - 8], [44, cy + 8]] as [number, number][]) {
    poly(g, [[x, y], [x + 4, y - 3], [x + 5, y + 1], [x + 1, y + 3]], pale);
    thickLine(g, x, y, x + 4, y - 3, 1, edge);
  }
  // Face on the core.
  rect(g, 27, cy, 2, 2, edge);
  rect(g, 31, cy, 2, 2, edge);
  rect(g, 26, cy - 2, 4, 1, INK);
  rect(g, 30, cy - 2, 4, 1, INK);
  rect(g, 20, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 13, ry: 12, hx: 30, hy: cy, hr: 5, legTop: cy + 12, ground };
}

/** Stalklet: the same stack and the same two stilt roots as Stalkthorn, with a closed pod
 *  instead of a thorn jaw. The stem is shared, so the two read as one family. */
function stalkletPod(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 14 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // Two stilt roots, splayed, with a gap you can see through - the shared stem.
  poly(g, [[24, cy + 8], [28, cy + 8], [26, ground - 1], [21, ground - 1]], p.dark);
  poly(g, [[33, cy + 8], [37, cy + 8], [41, ground - 1], [36, ground - 1]], p.dark);
  thickLine(g, 26, cy + 9, 23, ground - 2, 1, edge);
  thickLine(g, 35, cy + 9, 39, ground - 2, 1, edge);
  // The pod: stacked pads above the stilts, each narrower than the one below.
  poly(g, [[23, cy + 8], [24, cy + 1], [29, cy - 3], [36, cy - 2], [38, cy + 4], [35, cy + 9]], mid);
  poly(g, [[26, cy + 4], [27, cy], [34, cy], [35, cy + 5], [27, cy + 7]], pale);
  thickLine(g, 26, cy + 4, 35, cy + 4, 1, edge);
  rect(g, 27, cy - 2, 8, 1, edge);
  // The pod's seam: one vertical split, dark, and two seeds showing pale in it.
  rect(g, 31, cy - 1, 1, 7, edge);
  put(g, 30, cy + 2, lighten(pale, 0.2));
  put(g, 32, cy + 4, lighten(pale, 0.2));
  // Two thin leaf blades off the shoulder.
  for (const [x, dx, dy] of [[37, 7, -6], [22, -6, -5]] as [number, number, number][]) {
    poly(g, [[x, cy + 1], [x + dx, cy + dy], [x + dx * 0.6, cy + dy + 5], [x, cy + 5]], pale);
    thickLine(g, x, cy + 2, x + dx, cy + dy, 1, edge);
  }
  // Face on the pod, two eyes each under its own brow.
  rect(g, 27, cy + 2, 2, 2, edge);
  rect(g, 35, cy + 2, 2, 2, edge);
  rect(g, 26, cy, 4, 1, INK);
  rect(g, 34, cy, 4, 1, INK);
  rect(g, 20, ground - 1, 22, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 8, ry: 9, hx: 31, hy: cy + 2, hr: 6, legTop: cy + 8, ground };
}

/** Rootling: a lump of root that digs with its face. Widest and lowest Verdant shape at
 *  stage 1, with five roots going down and out, all inside the base. */
function rootlingLump(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 9 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  // The lump: low, 26 wide, flat topped with two steps.
  poly(g, [[17, cy + 4], [19, cy - 4], [28, cy - 6], [40, cy - 4], [44, cy + 2], [41, cy + 6], [19, cy + 6]], mid);
  poly(g, [[21, cy], [28, cy - 5], [39, cy - 3], [38, cy + 2], [22, cy + 3]], pale);
  thickLine(g, 22, cy + 2, 38, cy + 2, 1, edge);
  // Five roots going down and out. Each starts 3 px inside the lump.
  for (const [x, dx, d] of [[20, -4, 6], [25, -2, 8], [31, 1, 8], [36, 3, 6], [41, 5, 4]] as [number, number, number][]) {
    poly(g, [[x, cy + 2], [x + 4, cy + 2], [x + 4 + dx, cy + 2 + d], [x + dx, cy + 2 + d]], mix(p.dark, mid, 0.3));
    thickLine(g, x + 1, cy + 2, x + 2 + dx, cy + 1 + d, 1, edge);
  }
  // Two leaf blades on top, rooted in the lump.
  for (const [x, dx] of [[26, -7], [35, 8]] as [number, number][]) {
    poly(g, [[x, cy - 5], [x + dx, cy - 12], [x + dx * 0.5, cy - 6]], pale);
    thickLine(g, x, cy - 5, x + dx, cy - 12, 1, edge);
  }
  // Face: two eyes low on the front, each under its own brow.
  rect(g, 27, cy - 2, 3, 3, edge);
  rect(g, 33, cy - 2, 3, 3, edge);
  rect(g, 26, cy - 4, 5, 1, INK);
  rect(g, 32, cy - 4, 5, 1, INK);
  rect(g, 16, ground - 1, 29, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 14, ry: 7, hx: 30, hy: cy - 2, hr: 8, legTop: cy + 4, ground };
}

/** Rootgrave: a root mass the size of a well mouth, ringed with the boots it kept. */
function rootgraveMouth(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 15 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const boot = mix(p.accent2, INK, 0.35);
  // The mass: 40 wide, low, with the well mouth as a dark ring sunk into the top.
  poly(g, [[10, cy + 8], [13, cy - 6], [24, cy - 10], [40, cy - 9], [51, cy - 2], [52, cy + 7], [14, cy + 10]], mid);
  poly(g, [[16, cy], [25, cy - 9], [39, cy - 8], [47, cy - 1], [18, cy + 6]], pale);
  thickLine(g, 18, cy + 5, 47, cy - 1, 1, edge);
  // The well mouth: a dark opening with a hard pale rim, not a hole through the sprite.
  poly(g, [[24, cy - 2], [34, cy - 4], [40, cy + 1], [30, cy + 5]], mix(p.dark, INK, 0.55));
  poly(g, [[25, cy - 1], [34, cy - 3], [38, cy], [29, cy + 3]], mix(p.dark, INK, 0.75));
  thickLine(g, 24, cy - 2, 40, cy + 1, 1, edge);
  // Eight roots going down, alternating out and in, all rooted inside the mass.
  for (const [x, dx, d] of [[13, -5, 6], [18, -3, 9], [24, -1, 10], [31, 1, 10], [38, 3, 9], [45, 5, 7], [50, 6, 4], [21, 2, 7]] as [number, number, number][]) {
    poly(g, [[x, cy + 6], [x + 4, cy + 6], [x + 4 + dx, cy + 6 + d], [x + dx, cy + 6 + d]], mix(p.dark, mid, 0.3));
    thickLine(g, x + 1, cy + 6, x + 2 + dx, cy + 5 + d, 1, edge);
  }
  // The boots it kept: four dark blocks standing at the rim.
  for (const [x, h] of [[18, 4], [42, 3], [46, 4]] as [number, number][]) {
    rect(g, x, cy + 1 - h, 4, h, boot);
    rect(g, x - 1, cy, 6, 1, mix(boot, INK, 0.4));
  }
  // Face: two eyes on the rim above the mouth, each under its own brow.
  rect(g, 27, cy - 7, 3, 3, edge);
  rect(g, 34, cy - 7, 3, 3, edge);
  rect(g, 26, cy - 9, 5, 1, INK);
  rect(g, 33, cy - 9, 5, 1, INK);
  rect(g, 9, ground - 1, 45, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 21, ry: 10, hx: 31, hy: cy - 6, hr: 8, legTop: cy + 6, ground };
}

/** Sunbloom: one big radial head on a straight stem. Twelve wedges in a flat disc with a
 *  dark rim ring, and a ring of seed pits in the middle - not a Petalpuff with more petals. */
function sunbloomDisc(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 30 + bob;
  const mid = p.body;
  const pale = p.belly;
  const bright = lighten(p.accent, 0.15);
  const edge = mix(p.dark, INK, 0.55);
  // Straight stem with two root feet and a leaf.
  rect(g, 29, cy + 4, 4, ground - cy - 4, mix(p.dark, mid, 0.25));
  thickLine(g, 29, cy + 5, 29, ground - 3, 1, edge);
  poly(g, [[29, cy + 16], [21, cy + 11], [22, cy + 16], [29, cy + 19]], pale);
  thickLine(g, 29, cy + 17, 22, cy + 12, 1, edge);
  poly(g, [[33, ground - 4], [27, ground - 4], [26, ground - 1], [34, ground - 1]], mix(p.dark, mid, 0.25));
  // The disc: twelve identical wedges, dark gaps between, all flat in one plane.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const tipX = 31 + Math.round(Math.cos(a) * 15);
    const tipY = cy + Math.round(Math.sin(a) * 8);
    const lx = 31 + Math.round(Math.cos(a - 0.3) * 5);
    const ly = cy + Math.round(Math.sin(a - 0.3) * 4);
    const rx = 31 + Math.round(Math.cos(a + 0.3) * 5);
    const ry = cy + Math.round(Math.sin(a + 0.3) * 4);
    poly(g, [[lx, ly], [tipX, tipY], [rx, ry]], i % 2 === 0 ? bright : pale);
    thickLine(g, lx, ly, tipX, tipY, 1, edge);
  }
  // The rim ring and the seed pit ring: what makes it a bloom and not a puff.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    put(g, 31 + Math.round(Math.cos(a) * 9), cy + Math.round(Math.sin(a) * 5), edge);
    put(g, 31 + Math.round(Math.cos(a) * 12), cy + Math.round(Math.sin(a) * 6.5), mix(edge, p.accent, 0.4));
  }
  // Face in the seed head.
  rect(g, 29, cy - 1, 2, 2, edge);
  rect(g, 33, cy - 1, 2, 2, edge);
  rect(g, 28, cy - 3, 4, 1, INK);
  rect(g, 32, cy - 3, 4, 1, INK);
  rect(g, 18, ground - 1, 27, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 15, ry: 12, hx: 31, hy: cy - 1, hr: 6, legTop: cy + 16, ground };
}

/** Boughbeast: an old orchard grown legs. A thick horizontal bough body on four legs with
 *  fruit on it - not Timberlord standing up, so the trunk runs along, not up. */
function boughbeastOrchard(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 18 + bob;
  const mid = p.body;
  const pale = p.belly;
  const edge = mix(p.dark, INK, 0.55);
  const bark = mix(p.dark, mid, 0.35);
  const fruit = lighten(p.accent, 0.1);
  // Four thick bough legs with elbow joints.
  for (const [x, k] of [[17, -2], [24, 2], [36, -2], [43, 2]] as [number, number][]) {
    poly(g, [[x, cy + 8], [x + 6, cy + 8], [x + 6 + k, cy + 14], [x + 6 + k, ground - 1], [x + 1 + k, ground - 1]], bark);
    put(g, x + 4, cy + 14, edge);
  }
  // The body: a horizontal bough, 32 long, 14 thick, with knot seams.
  poly(g, [[12, cy + 8], [14, cy - 3], [24, cy - 8], [40, cy - 7], [47, cy - 1], [45, cy + 9], [18, cy + 11]], mid);
  poly(g, [[17, cy], [25, cy - 7], [39, cy - 6], [41, cy + 1], [19, cy + 4]], lighten(mid, 0.13));
  thickLine(g, 19, cy + 4, 41, cy + 1, 1, edge);
  for (const x of [26, 33]) rect(g, x, cy - 5, 1, 9, edge);
  // Head: a low bough end with a blunt muzzle, so it is not an upright trunk.
  poly(g, [[45, cy - 6], [53, cy - 4], [53, cy + 3], [46, cy + 5]], bark);
  rect(g, 52, cy - 1, 3, 4, pale);
  rect(g, 52, cy + 2, 3, 1, edge);
  // Two crown blades over the shoulders, rooted in the bark.
  for (const [x, dx] of [[22, -7], [30, 4]] as [number, number][]) {
    poly(g, [[x, cy - 7], [x + dx, cy - 15], [x + dx * 0.5, cy - 6]], pale);
    thickLine(g, x, cy - 7, x + dx, cy - 14, 1, edge);
  }
  // Fruit hanging under the bough: three, each touching the bark.
  for (const [x, d] of [[21, 4], [29, 5], [37, 4]] as [number, number][]) {
    rect(g, x, cy + 6, 1, 1, edge);
    poly(g, [[x - 1, cy + 7], [x + 2, cy + 7], [x + 2, cy + 7 + d], [x - 1, cy + 7 + d]], fruit);
    put(g, x, cy + 7 + d, edge);
  }
  // Face: two eyes, each under its own brow.
  rect(g, 47, cy - 4, 2, 2, edge);
  rect(g, 50, cy - 4, 2, 2, edge);
  rect(g, 46, cy - 6, 4, 1, INK);
  rect(g, 49, cy - 6, 4, 1, INK);
  rect(g, 11, ground - 1, 35, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 18, ry: 11, hx: 49, hy: cy - 3, hr: 6, legTop: cy + 8, ground };
}

/** Verdant, 0.76.39. Frond family, second cut: the fronds are the mass and the head is small.
 *  The first cut read as a long-necked dinosaur, so the neck is gone and the frond is big. */
function frondLeaf(g: Ctx['g'], x: number, y: number, len: number, up: boolean, tip: string, body: string, edge: string): void {
  // A stem with four pairs of leaflets: a feather, not a blade.
  const dir = up ? -1 : 1;
  const ex = x + Math.round(len * 0.55);
  const ey = y + dir * len;
  thickLine(g, x, y, ex, ey, 1, edge);
  for (let i = 1; i <= 4; i++) {
    const px = x + Math.round(((ex - x) * i) / 5);
    const py = y + Math.round(((ey - y) * i) / 5);
    const w = Math.max(2, Math.round(len / 4) - (i === 4 ? 1 : 0));
    poly(g, [[px, py], [px + w, py + dir * -1], [px + w, py + 2]], body);
    poly(g, [[px, py], [px - w, py + dir * -1], [px - w, py + 2]], body);
    put(g, px, py + 2, edge);
  }
  poly(g, [[ex - 2, ey - dir * -2], [ex, ey], [ex + 2, ey - dir * -2]], tip);
}

/** Fernick: a low fern kit, no neck, one big folded frond over the back. */
function fernickKit(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  for (const x of [21, 26, 34, 39]) rect(g, x, cy + 3, 3, ground - cy - 3, mix(p.dark, mid, 0.25));
  // The body: low, wide, stepped back. Head is a 6 px block on the front, not a neck.
  poly(g, [[18, cy + 3], [19, cy - 4], [26, cy - 7], [38, cy - 6], [41, cy + 1], [38, cy + 4], [21, cy + 6]], mid);
  poly(g, [[22, cy - 2], [26, cy - 6], [37, cy - 5], [36, cy + 1], [23, cy + 3]], lighten(mid, 0.15));
  thickLine(g, 23, cy + 3, 36, cy, 1, edge);
  poly(g, [[38, cy - 4], [44, cy - 4], [45, cy], [40, cy + 3]], mid);
  rect(g, 40, cy - 3, 2, 2, edge);
  rect(g, 43, cy - 3, 2, 2, edge);
  rect(g, 39, cy - 5, 4, 1, INK);
  rect(g, 42, cy - 5, 4, 1, INK);
  rect(g, 44, cy, 2, 2, pale);
  // The folded frond: a big feather lying along the back, tip past the tail.
  frondLeaf(g, 27, cy - 6, 10, true, pale, lighten(mid, 0.1), edge);
  frondLeaf(g, 21, cy - 5, 7, true, pale, mid, edge);
  rect(g, 20, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 11, ry: 7, hx: 42, hy: cy - 3, hr: 6, legTop: cy + 3, ground };
}

/** Frondrake: longer body, four big fronds down the spine, longer legs, still no neck. */
function frondDrake(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 13 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  for (const [x, k] of [[16, -1], [22, 1], [33, -1], [39, 1]] as [number, number][]) {
    poly(g, [[x, cy + 3], [x + 3, cy + 3], [x + 3 + k, cy + 8], [x + 3 + k, ground - 1], [x + k, ground - 1]], mix(p.dark, mid, 0.25));
    put(g, x + 2, cy + 8, edge);
  }
  poly(g, [[12, cy + 3], [14, cy - 4], [24, cy - 8], [38, cy - 7], [43, cy - 1], [41, cy + 5], [18, cy + 6]], mid);
  poly(g, [[16, cy - 2], [24, cy - 7], [37, cy - 6], [36, cy], [18, cy + 2]], lighten(mid, 0.15));
  thickLine(g, 18, cy + 2, 36, cy, 1, edge);
  poly(g, [[40, cy - 6], [47, cy - 6], [48, cy - 1], [42, cy + 2]], mid);
  rect(g, 43, cy - 5, 2, 2, edge);
  rect(g, 46, cy - 5, 2, 2, edge);
  rect(g, 42, cy - 7, 4, 1, INK);
  rect(g, 45, cy - 7, 4, 1, INK);
  rect(g, 47, cy - 1, 2, 2, pale);
  // Four fronds, taller than the legs are long.
  for (const [x, len] of [[18, 9], [24, 12], [30, 11], [35, 8]] as [number, number][]) {
    frondLeaf(g, x, cy - 5, len, true, pale, lighten(mid, 0.1), edge);
  }
  frondLeaf(g, 13, cy - 1, 5, false, pale, mid, edge);
  rect(g, 13, ground - 1, 29, 1, edge);
  void frame;
  ctx.geo = { cx: 28, cy, rx: 15, ry: 9, hx: 44, hy: cy - 5, hr: 6, legTop: cy + 3, ground };
}

/** Elderfrond: a grove on four legs. The canopy is half the sprite and the head sits under it. */
function elderfrondGrove(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 30 + bob;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const wood = mix(p.dark, mid, 0.3);
  for (const [x, d] of [[17, -2], [24, 2], [36, -2], [43, 2]] as [number, number][]) {
    poly(g, [[x, cy + 16], [x + 5, cy + 16], [x + 5 + d, ground - 1], [x + 1 + d, ground - 1]], wood);
    thickLine(g, x + 1, cy + 17, x + 3 + d, ground - 2, 1, edge);
  }
  // Trunk: short and straight, 12 wide. The head is built into its top front.
  poly(g, [[23, cy + 17], [24, cy + 2], [27, cy - 3], [37, cy - 3], [40, cy + 3], [40, cy + 17]], mid);
  poly(g, [[26, cy + 6], [27, cy - 2], [37, cy - 2], [37, cy + 6], [27, cy + 9]], lighten(mid, 0.16));
  thickLine(g, 27, cy + 9, 37, cy + 6, 1, edge);
  rect(g, 28, cy + 4, 3, 3, edge);
  rect(g, 34, cy + 4, 3, 3, edge);
  rect(g, 27, cy + 1, 5, 1, INK);
  rect(g, 33, cy + 1, 5, 1, INK);
  rect(g, 33, cy + 8, 4, 1, mix(p.dark, INK, 0.4));
  // The canopy: five solid fronds off one crown line, each a blade with notched edges and a
  // midrib. Solid blades, not dots: at 1x a dot chain reads as noise.
  const crownY = cy - 4;
  const blades: [number, number, number, number][] = [
    [-15, -16, 9, 5], [-8, -21, 10, 6], [0, -23, 11, 6], [8, -21, 10, 6], [15, -16, 9, 5],
  ];
  for (const [dx, dy, len, half] of blades) {
    const tx = 32 + dx;
    const ty = crownY + dy;
    const midX = (32 + tx) / 2;
    const midY = crownY + dy / 2;
    poly(g, [[30, crownY], [midX - half, midY], [tx, ty], [midX + half, midY], [34, crownY]], mid);
    thickLine(g, 32, crownY, tx, ty, 1, edge);
    // Notches on both sides of the blade, 2 px wide, so the leaf edge is leaf tips.
    for (const t of [0.45, 0.65, 0.85]) {
      const nx = Math.round(32 + dx * t);
      const ny = Math.round(crownY + dy * t);
      const w = Math.max(2, Math.round(half * (1 - t) + 1));
      poly(g, [[nx, ny], [nx - w, ny - 1], [nx - w + 1, ny + 3]], lighten(mid, 0.12));
      poly(g, [[nx, ny], [nx + w, ny - 1], [nx + w - 1, ny + 3]], lighten(mid, 0.12));
    }
    put(g, Math.round(tx), Math.round(ty), lighten(mid, 0.2));
    void len;
  }
  rect(g, 17, ground - 1, 30, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 17, ry: 22, hx: 32, hy: cy + 4, hr: 7, legTop: cy + 16, ground };
}

/** Verdant, 0.76.39. Leaf-hand family: Spriglet -> Thistlevine -> Briarwold.
 *  The rule: a Verdant outline is made of blades. Every edge of the mass is a leaf tip, a stem
 *  side or a thorn notch, and every leaf that sits on another has the dark meeting line under it.
 *  Growth adds blades and stem length, never leaf size. */

/** Spriglet: a seed on its split root-halves, the coat split down the back, two cotyledons. */
function sprigletSeed(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const stem = mix(p.dark, p.body, 0.3);
  // The two root-halves: a V of wedges, split cleanly at the middle.
  poly(g, [[27, cy + 8], [31, cy + 8], [25, ground - 1], [22, ground - 1]], stem);
  poly(g, [[33, cy + 8], [37, cy + 8], [42, ground - 1], [38, ground - 1]], stem);
  thickLine(g, 29, cy + 9, 24, ground - 2, 1, edge);
  thickLine(g, 35, cy + 9, 40, ground - 2, 1, edge);
  // The seed: straight-edged, and split down the back so the pale inner seed shows.
  poly(g, [[25, cy + 2], [26, cy - 5], [30, cy - 9], [36, cy - 8], [39, cy - 2], [38, cy + 5], [32, cy + 8], [27, cy + 7]], mid);
  rect(g, 31, cy - 8, 3, 12, pale);
  thickLine(g, 31, cy - 8, 31, cy + 3, 1, edge);
  thickLine(g, 33, cy - 8, 33, cy + 3, 1, edge);
  // The split halves get a pale face each, with the dark seam where they meet the inner seed.
  poly(g, [[26, cy - 4], [30, cy - 8], [30, cy + 3], [27, cy + 5]], lighten(mid, 0.18));
  poly(g, [[34, cy - 8], [38, cy - 2], [37, cy + 4], [34, cy + 3]], lighten(mid, 0.18));
  // Two cotyledons off the front shoulder: leaves, so they have a midrib and a pointed tip.
  for (const [x, y, dx, up] of [[37, cy - 3, 8, 6], [36, cy + 1, 9, 2]] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + dx, y - up], [x + dx - 2, y - up + 4], [x + 1, y + 3]], pale);
    thickLine(g, x, y + 1, x + dx, y - up, 1, edge);
  }
  // Head: a blunt bud pair where antlers will be, and two eyes each under its own brow.
  poly(g, [[23, cy - 6], [27, cy - 12], [29, cy - 12], [28, cy - 6]], mid);
  poly(g, [[35, cy - 10], [38, cy - 15], [40, cy - 14], [39, cy - 8]], mid);
  put(g, 27, cy - 12, edge);
  put(g, 39, cy - 15, edge);
  rect(g, 27, cy - 5, 2, 2, edge);
  rect(g, 30, cy - 5, 2, 2, edge);
  rect(g, 26, cy - 7, 4, 1, INK);
  rect(g, 30, cy - 7, 4, 1, INK);
  // Dark base rim, because Verdant is green on green in the world.
  rect(g, 21, ground - 1, 21, 1, edge);
  void frame;
  ctx.geo = { cx: 32, cy, rx: 7, ry: 8, hx: 29, hy: cy - 5, hr: 6, legTop: cy + 8, ground };
}

/** Thistlevine: the seed grown woody, with a collar of hooked thorns through the shoulders. */
function thistlevineStem(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 61;
  const cy = ground - 22 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const wood = mix(p.dark, p.body, 0.25);
  // Four woody legs, each a straight shaft with a joint.
  for (const [x, knee] of [[21, -2], [25, 1], [35, -1], [39, 2]] as [number, number][]) {
    poly(g, [[x, cy + 10], [x + 3, cy + 10], [x + 3 + knee, cy + 16], [x + 3 + knee, ground - 1], [x + knee, ground - 1]], wood);
    put(g, x + 2, cy + 15, edge);
  }
  // The stem body: vertical sides, chest high, head carried low and forward.
  poly(g, [[24, cy + 12], [23, cy - 2], [26, cy - 9], [38, cy - 9], [40, cy - 1], [39, cy + 12]], mid);
  poly(g, [[26, cy - 1], [27, cy - 8], [37, cy - 8], [37, cy - 1], [27, cy + 4]], lighten(mid, 0.16));
  thickLine(g, 27, cy + 4, 37, cy - 1, 1, edge);
  // Head: low, in front of the shoulders, blunt muzzle.
  poly(g, [[21, cy - 4], [25, cy - 10], [31, cy - 9], [31, cy - 2], [23, cy + 1]], mid);
  rect(g, 18, cy - 5, 4, 4, lighten(mid, 0.1));
  rect(g, 18, cy - 2, 4, 1, edge);
  rect(g, 24, cy - 9, 2, 2, edge);
  rect(g, 28, cy - 9, 2, 2, edge);
  rect(g, 23, cy - 11, 4, 1, INK);
  rect(g, 27, cy - 11, 4, 1, INK);
  // The collar: five hooked thorns grown through the shoulders. Each hook is two straight
  // segments with a dark inner cut, and every one roots 3 px inside the body.
  for (const [x, dir, h] of [[23, -1, 5], [29, -1, 7], [34, 1, 7], [39, 1, 5], [31, 1, 9]] as [number, number, number][]) {
    poly(g, [[x, cy - 6], [x + dir * 2, cy - 6 - h], [x + dir * 4, cy - 5 - h + 2], [x + dir * 3, cy - 2]], wood);
    thickLine(g, x, cy - 5, x + dir * 3, cy - 4 - h, 1, edge);
  }
  // Three leaves on the flank: wedge, midrib, pointed tip.
  for (const [x, y, dx, dy] of [[40, cy - 2, 8, -4], [40, cy + 4, 9, 1], [40, cy + 9, 7, 5]] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + dx, y + dy], [x + dx - 3, y + dy + 4], [x, y + 3]], pale);
    thickLine(g, x, y + 1, x + dx, y + dy, 1, edge);
  }
  rect(g, 20, ground - 1, 22, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 9, ry: 12, hx: 24, hy: cy - 5, hr: 6, legTop: cy + 10, ground };
}

/** Briarwold: a walking hedge the size of a cart, with a grey stone heart in one gap. */
function briarwoldHedge(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 26 + bob;

  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const wood = mix(p.dark, p.body, 0.3);
  const stone = mix(p.accent2, INK, 0.25);
  // Four bramble legs, thicker and shorter than the stem stage.
  for (const [x, d] of [[16, -1], [22, 1], [38, -1], [44, 1]] as [number, number][]) {
    poly(g, [[x, cy + 14], [x + 6, cy + 14], [x + 6 + d, ground - 1], [x + 2 + d, ground - 1]], wood);
    thickLine(g, x + 1, cy + 15, x + 3 + d, ground - 2, 1, edge);
  }
  // The hedge: a cart-sized mass in three leaf layers. Each layer is blades, and the layer
  // above carries the dark meeting line under it.
  const layers: [number, number, number, number][] = [
    [10, cy + 16, 46, cy + 4],
    [13, cy + 6, 44, cy - 8],
    [17, cy - 4, 38, cy - 18],
  ];
  for (const [x, y0, w, y1] of layers) {
    poly(g, [[x, y0], [x + 3, y1 + 4], [x + Math.floor(w / 2), y1], [x + w - 3, y1 + 5], [x + w, y0]], mid);
    thickLine(g, x + 1, y1 + 5, x + w - 1, y1 + 5, 1, edge);
  }
  // Leaf faces inside the mass: five pale blades with midribs, so it is not one flat bush.
  for (const [x, y, dx, dy] of [[16, cy + 10, 9, -6], [27, cy + 8, 8, -7], [37, cy + 9, 9, -5], [21, cy - 2, 9, -6], [33, cy - 3, 9, -6]] as [number, number, number, number][]) {
    poly(g, [[x, y + 3], [x + dx, y + dy], [x + dx - 3, y + dy + 5], [x, y + 6]], lighten(mid, 0.16));
    thickLine(g, x, y + 4, x + dx, y + dy, 1, edge);
  }
  // A gap in the bramble with the grey stone heart showing through it.
  poly(g, [[31, cy + 6], [39, cy + 3], [40, cy + 9], [33, cy + 12]], stone);
  thickLine(g, 31, cy + 6, 33, cy + 12, 1, edge);
  thickLine(g, 31, cy + 6, 39, cy + 3, 1, edge);
  put(g, 35, cy + 6, mix(stone, INK, 0.3));
  // Eight hooked thorns on the outer edge, all rooted in the mass.
  for (const [x, y, dx, dy] of [[10, cy + 8, -6, -4], [12, cy + 16, -5, 2], [16, cy - 14, -3, -5], [26, cy - 17, 0, -6], [40, cy - 12, 5, -4], [52, cy + 2, 6, -3], [53, cy + 12, 5, 3], [46, cy + 16, 4, 4]] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + dx, y + dy], [x + dx - 2, y + dy + 3], [x + 1, y + 3]], wood);
    thickLine(g, x, y + 1, x + dx, y + dy, 1, edge);
  }
  // The face, low in the front of the hedge: two eyes, each under its own brow blade.
  rect(g, 22, cy + 2, 3, 3, edge);
  rect(g, 28, cy + 1, 3, 3, edge);
  rect(g, 21, cy - 1, 5, 1, INK);
  rect(g, 27, cy - 2, 5, 1, INK);
  rect(g, 10, ground - 1, 44, 1, edge);
  void frame;
  ctx.geo = { cx: 34, cy, rx: 21, ry: 15, hx: 26, hy: cy + 1, hr: 7, legTop: cy + 14, ground };
}

/** Flurrit line (Frost / Gale, blob), 0.76.38. Silhouette: a faceted snow lump with a face,
 *  no arms, and one small solid shape beside it that it has packed. Straight edges only. */
function flurritLump(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 10 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The lump: six edges, wider at the base, no curve anywhere.
  poly(g, [[24, cy + 6], [24, cy - 2], [29, cy - 7], [36, cy - 5], [38, cy + 2], [35, cy + 6]], mid);
  poly(g, [[25, cy - 1], [29, cy - 6], [33, cy - 4], [32, cy + 2], [26, cy + 3]], pale);
  thickLine(g, 25, cy + 3, 32, cy + 2, 1, edge);
  // Brow ridge: one hard shelf, then two eyes each under its own brow.
  rect(g, 28, cy - 5, 9, 2, mix(mid, pale, 0.5));
  rect(g, 30, cy - 2, 2, 2, edge);
  rect(g, 34, cy - 2, 2, 2, edge);
  rect(g, 29, cy - 3, 4, 1, INK);
  rect(g, 33, cy - 3, 4, 1, INK);
  // The shape it packed: a cup block beside it, touching the lump so it cannot come free.
  poly(g, [[39, cy + 6], [39, cy - 1], [44, cy - 2], [45, cy + 6]], mix(pale, mid, 0.4));
  rect(g, 40, cy, 4, 1, edge);
  // Two short legs, rooted 3 px inside, and the dark base rim.
  rect(g, 27, cy + 4, 3, ground - cy - 4, p.dark);
  rect(g, 33, cy + 4, 3, ground - cy - 4, p.dark);
  rect(g, 26, ground - 1, 20, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 8, ry: 7, hx: 32, hy: cy - 2, hr: 6, legTop: cy + 4, ground };
}

/** Flurrend: the drift, with a hollow chest and sharded limbs. Growth is limb length and shard
 *  count, not mass. */
function flurrendDrift(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 22 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The drift: a tall block with straight sides, 26 wide, 30 tall.
  poly(g, [[20, cy + 12], [19, cy - 4], [24, cy - 11], [36, cy - 12], [41, cy - 3], [40, cy + 12]], mid);
  poly(g, [[22, cy - 3], [25, cy - 10], [35, cy - 10], [36, cy - 2], [23, cy + 2]], pale);
  thickLine(g, 23, cy + 2, 36, cy - 2, 1, edge);
  // The hollow chest: a dark recess, not a hole through the sprite.
  poly(g, [[27, cy - 1], [35, cy - 3], [35, cy + 7], [27, cy + 9]], mix(p.dark, INK, 0.45));
  poly(g, [[28, cy + 1], [33, cy], [33, cy + 5], [28, cy + 6]], p.dark);
  // The scarf: one straight band of loose snow across the shoulders.
  rect(g, 18, cy - 6, 25, 3, mix(pale, mid, 0.3));
  rect(g, 18, cy - 4, 25, 1, edge);
  // Faceted head with a brow shelf and two eyes.
  poly(g, [[27, cy - 16], [35, cy - 17], [37, cy - 11], [26, cy - 10]], mid);
  rect(g, 29, cy - 13, 2, 2, edge);
  rect(g, 33, cy - 13, 2, 2, edge);
  rect(g, 28, cy - 15, 4, 1, INK);
  rect(g, 32, cy - 15, 4, 1, INK);
  // Limbs: two arms and two legs, each made of two shards, longer than Flurrit has anything.
  for (const [x, y, dx, dy] of [[19, cy - 2, -4, 6], [41, cy - 2, 4, 6]] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + dx, y + dy], [x + dx + 2, y + dy + 4], [x + 2, y + 3]], pale);
    thickLine(g, x, y, x + dx, y + dy, 1, edge);
  }
  for (const x of [24, 34]) {
    poly(g, [[x, cy + 8], [x + 3, cy + 8], [x + 2, ground - 2], [x, ground - 2]], pale);
    thickLine(g, x, cy + 8, x + 1, ground - 3, 1, edge);
  }
  // The room it builds: a table block and a cup, both touching the drift.
  rect(g, 42, cy + 6, 9, 2, mix(pale, mid, 0.35));
  rect(g, 43, cy + 8, 2, 4, edge);
  rect(g, 48, cy + 8, 2, 4, edge);
  rect(g, 44, cy + 3, 3, 3, pale);
  // Frost shards on the shoulders, rooted inside the mass.
  for (const [x, h] of [[22, 4], [31, 5], [38, 3]] as [number, number][]) {
    poly(g, [[x, cy - 7], [x + 1, cy - 7 - h], [x + 3, cy - 6]], pale);
    put(g, x + 1, cy - 7 - h, edge);
  }
  rect(g, 22, ground - 1, 26, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 11, ry: 14, hx: 30, hy: cy - 13, hr: 7, legTop: cy + 8, ground };
}

/** Chillbug: a flat beetle, shell like a frozen puddle — one flat plate with a hard rim. */
function chillBug(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 9 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The shell: one flat slab, wider than tall, with a raised hard rim at the front edge.
  poly(g, [[18, cy + 4], [19, cy - 4], [26, cy - 7], [36, cy - 7], [44, cy - 3], [44, cy + 3], [22, cy + 7]], mid);
  poly(g, [[21, cy - 1], [26, cy - 6], [36, cy - 6], [41, cy - 2], [24, cy + 2]], pale);
  thickLine(g, 22, cy + 2, 41, cy - 2, 1, edge);
  rect(g, 24, cy - 2, 12, 1, edge);
  // Head: a small hard wedge, and two mandibles 3 px long.
  poly(g, [[43, cy - 2], [49, cy - 3], [50, cy + 1], [44, cy + 2]], mid);
  poly(g, [[49, cy - 2], [53, cy - 1], [49, cy]], edge);
  poly(g, [[49, cy + 1], [53, cy + 2], [49, cy + 3]], edge);
  rect(g, 45, cy - 3, 2, 2, edge);
  rect(g, 44, cy - 5, 4, 1, INK);
  // Six thin legs, 2 px, rooted 3 px inside the shell.
  for (const [x, dx] of [[22, -3], [26, -2], [31, 0], [36, 2], [40, 3]] as [number, number][]) {
    poly(g, [[x, cy + 3], [x + 2, cy + 3], [x + 2 + dx, ground - 1], [x + dx, ground - 1]], p.dark);
  }
  rect(g, 22, ground - 1, 18, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 13, ry: 5, hx: 46, hy: cy - 2, hr: 5, legTop: cy + 3, ground };
}

/** Chillcarapace: the same beetle, longer, shell split into four plates with a frost ridge. */
function chillPlate(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 13 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The long dome: 34 wide, 12 tall, sides straight, top stepped by plate.
  poly(g, [[14, cy + 5], [16, cy - 5], [30, cy - 9], [44, cy - 5], [46, cy + 4], [20, cy + 8]], mid);
  // Four plates, each a pale face with a dark seam: the seams ARE the growth.
  const plates: [number, number, number, number, number, number][] = [
    [17, cy - 4, 24, cy - 7, 25, cy - 1],
    [26, cy - 8, 33, cy - 8, 33, cy - 1],
    [34, cy - 7, 40, cy - 4, 39, cy + 1],
    [22, cy + 1, 30, cy, 30, cy + 5],
  ];
  for (const [x1, y1, x2, y2, x3, y3] of plates) {
    poly(g, [[x1, y1], [x2, y2], [x3, y3]], mix(pale, mid, 0.25));
    thickLine(g, x1, y1, x2, y2, 1, edge);
  }
  thickLine(g, 18, cy + 1, 44, cy - 3, 1, edge);
  // The frost ridge: five small shards along the spine, every one rooted in the shell.
  for (const [x, h] of [[19, 4], [25, 6], [31, 7], [37, 5], [42, 3]] as [number, number][]) {
    poly(g, [[x, cy - 5], [x + 1, cy - 5 - h], [x + 3, cy - 4]], pale);
    put(g, x + 1, cy - 5 - h, edge);
  }
  // Head: longer wedge, mandibles 4 px.
  poly(g, [[45, cy - 4], [53, cy - 5], [54, cy], [46, cy + 2]], mid);
  poly(g, [[53, cy - 3], [57, cy - 2], [53, cy]], edge);
  poly(g, [[53, cy + 1], [57, cy + 2], [53, cy + 3]], edge);
  rect(g, 47, cy - 4, 2, 2, edge);
  rect(g, 46, cy - 6, 4, 1, INK);
  // Six segmented legs, 3 px, longer than Chillbug's.
  for (const [x, dx] of [[18, -4], [23, -2], [29, 0], [35, 2], [40, 4]] as [number, number][]) {
    poly(g, [[x, cy + 4], [x + 3, cy + 4], [x + 3 + dx, ground - 1], [x + dx, ground - 1]], p.dark);
    put(g, x + 1, cy + 7, edge);
  }
  rect(g, 18, ground - 1, 28, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 7, hx: 50, hy: cy - 4, hr: 6, legTop: cy + 4, ground };
}

/** Frostcub: a round white cub with a hook claw. The muzzle is small: the jaw is not the feature yet. */
function frostCub(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 13 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The body: a faceted ball, straight edges, rounded by count not by curve.
  poly(g, [[20, cy + 4], [21, cy - 3], [26, cy - 8], [34, cy - 7], [38, cy - 1], [36, cy + 5], [24, cy + 6]], mid);
  poly(g, [[23, cy - 2], [26, cy - 7], [33, cy - 6], [33, cy - 1], [25, cy + 2]], pale);
  thickLine(g, 25, cy + 2, 33, cy - 1, 1, edge);
  // Head: a small hard wedge; ears two short triangles.
  poly(g, [[35, cy - 6], [43, cy - 7], [45, cy - 2], [37, cy], [35, cy - 2]], mid);
  poly(g, [[36, cy - 7], [36, cy - 11], [39, cy - 7]], mid);
  poly(g, [[40, cy - 7], [42, cy - 10], [43, cy - 6]], mid);
  rect(g, 37, cy - 6, 2, 2, edge);
  rect(g, 41, cy - 6, 2, 2, edge);
  rect(g, 36, cy - 8, 4, 1, INK);
  rect(g, 40, cy - 8, 4, 1, INK);
  // Muzzle: a short block, and the hook claw on the near foreleg.
  rect(g, 43, cy - 2, 3, 2, pale);
  rect(g, 44, cy - 1, 1, 1, edge);
  poly(g, [[37, cy + 4], [40, cy + 4], [40, cy + 8], [42, cy + 9], [41, cy + 11], [39, cy + 9], [37, cy + 10]], pale);
  thickLine(g, 38, cy + 4, 40, cy + 9, 1, edge);
  // Legs: four short 3 px shafts, rooted inside.
  for (const x of [24, 29, 33]) rect(g, x, cy + 4, 3, ground - cy - 4, p.dark);
  // Ice on the shoulder, rooted inside.
  poly(g, [[27, cy - 7], [28, cy - 12], [31, cy - 6]], pale);
  put(g, 28, cy - 12, edge);
  // Fog breath: a 3 px block that touches the muzzle, so it cannot come free.
  rect(g, 46, cy - 3, 3, 2, mix(pale, p.body, 0.5));
  rect(g, 22, ground - 1, 18, 1, edge);
  void frame;
  ctx.geo = { cx: 29, cy, rx: 10, ry: 7, hx: 40, hy: cy - 6, hr: 6, legTop: cy + 4, ground };
}

/** Frostjaw: the heavy bear, and the jaw is a clear-ice wedge that takes most of the head. */
function frostJaw(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 20 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const jaw = lighten(mix(pale, p.body, 0.2), 0.25);
  // The bulk: a heavy wedge, shoulders high, low at the hips.
  poly(g, [[13, cy + 8], [15, cy - 4], [24, cy - 10], [38, cy - 9], [45, cy - 2], [44, cy + 8], [20, cy + 12]], mid);
  poly(g, [[17, cy - 3], [25, cy - 9], [37, cy - 8], [36, cy - 1], [19, cy + 3]], pale);
  thickLine(g, 19, cy + 3, 36, cy - 1, 1, edge);
  // Head: a block, and the jaw: one clear-ice wedge, 12 px deep, opening forward.
  poly(g, [[38, cy - 10], [50, cy - 12], [54, cy - 6], [44, cy - 4]], mid);
  poly(g, [[42, cy - 5], [55, cy - 8], [56, cy - 1], [43, cy + 2]], jaw);
  poly(g, [[44, cy - 4], [54, cy - 6], [54, cy - 3], [44, cy - 2]], mix(p.dark, INK, 0.5));
  poly(g, [[43, cy + 3], [56, cy], [55, cy + 4], [43, cy + 6]], jaw);
  thickLine(g, 43, cy + 2, 56, cy - 1, 1, edge);
  rect(g, 46, cy - 3, 2, 2, pale);
  // Ice shards on the jaw and the brow, all rooted inside.
  for (const [x, y, h] of [[47, cy - 9, 4], [51, cy - 10, 3], [45, cy + 4, 4], [50, cy + 4, 3]] as [number, number, number][]) {
    poly(g, [[x, y], [x + 1, y - h], [x + 3, y]], pale);
    put(g, x + 1, y - h, edge);
  }
  // Eyes: two, set high, each under its own brow.
  rect(g, 46, cy - 8, 2, 2, edge);
  rect(g, 50, cy - 9, 2, 2, edge);
  rect(g, 45, cy - 10, 4, 1, INK);
  rect(g, 49, cy - 11, 4, 1, INK);
  // The scarred fishing paw: a hook claw on the near foreleg.
  poly(g, [[36, cy + 6], [40, cy + 6], [41, cy + 12], [44, cy + 13], [42, cy + 16], [39, cy + 13], [36, cy + 14]], pale);
  thickLine(g, 38, cy + 6, 41, cy + 13, 1, edge);
  // Legs: four thick 4 px.
  for (const x of [18, 24, 32]) rect(g, x, cy + 8, 4, ground - cy - 8, p.dark);
  rect(g, 18, ground - 1, 26, 1, edge);
  void frame;
  ctx.geo = { cx: 28, cy, rx: 16, ry: 10, hx: 48, hy: cy - 9, hr: 7, legTop: cy + 8, ground };
}

/** Glacierine: the biggest thing in the dex — a wide stack of ice blocks, checked against
 *  Rimecolossus in frame. 56 wide, stacked in five courses, no shoulders, no arms. */
function glacierineStack(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 62;
  const settle = frame === 3 || frame === 6 ? 1 : 0;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  const top = ground - 44 + settle;
  // Five courses of blocks, each narrower than the one below, with a step at every course.
  const courses: [number, number, number][] = [
    [4, ground - 14, 56],
    [8, ground - 26, 48],
    [13, ground - 34, 38],
    [19, top + 2, 26],
    [24, top - 6, 16],
  ];
  for (const [x, y, w] of courses) {
    poly(g, [[x, ground - 2], [x + 2, y], [x + w - 2, y], [x + w, ground - 2]], mid);
    rect(g, x + 2, y, w - 4, 3, pale);
    thickLine(g, x + 2, y, x + w - 2, y, 1, edge);
    thickLine(g, x + 2, y, x + 2, y + 4, 1, edge);
  }
  // Block seams: straight vertical joints, two per course, and one pale face per course.
  for (const [x, y, w] of courses) {
    rect(g, x + Math.floor(w / 3), y + 3, 1, ground - 4 - y, edge);
    rect(g, x + Math.floor((w * 2) / 3), y + 3, 1, ground - 4 - y, edge);
  }
  rect(g, 10, ground - 24, 42, 1, edge);
  rect(g, 10, ground - 6, 44, 1, edge);
  // A few shards on the crown only: the mass is the idea, not the spikes.
  for (const [x, h] of [[26, 5], [30, 7], [35, 4]] as [number, number][]) {
    poly(g, [[x, top - 6], [x + 1, top - 6 - h], [x + 3, top - 6]], pale);
    put(g, x + 1, top - 6 - h, edge);
  }
  // The face: two deep eyes low in the tallest block, each with its own brow.
  rect(g, 26, top + 6, 3, 3, edge);
  rect(g, 33, top + 6, 3, 3, edge);
  rect(g, 25, top + 3, 5, 1, INK);
  rect(g, 32, top + 3, 5, 1, INK);
  rect(g, 6, ground - 1, 52, 1, edge);
  ctx.geo = { cx: 32, cy: ground - 22, rx: 26, ry: 20, hx: 30, hy: top + 6, hr: 8, legTop: ground - 14, ground };
}

/** Rimecliff: a cliff face — vertical straight edges, a flat top, a face worn low. Not a figure. */
function glaciernCliff(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 20 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The face: two vertical plates, the left one 6 px taller. Flat top, vertical sides.
  const left: [number, number][] = [[20, ground - 1], [21, cy - 12], [30, cy - 18], [31, ground - 1]];
  const right: [number, number][] = [[31, ground - 1], [32, cy - 8], [44, cy - 10], [45, ground - 1]];
  poly(g, grow(left, 26, cy), INK);
  poly(g, left, mid);
  poly(g, grow(right, 38, cy), INK);
  poly(g, right, mix(mid, p.dark, 0.35));
  // The lit edge, on the left only.
  thickLine(g, 22, cy - 10, 30, cy - 16, 1, mix(pale, '#ffffff', 0.3));
  // The carved hollow: a hard recess cut into the rock, with the eye inside it.
  const oy = cy - 2;
  const hollow: [number, number][] = [[24, oy - 4], [33, oy - 6], [36, oy + 1], [33, oy + 6], [25, oy + 5]];
  poly(g, grow(hollow, 30, oy), INK);
  poly(g, hollow, mix(INK, p.dark, 0.35));
  poly(g, [[25, oy - 3], [32, oy - 5], [34, oy], [32, oy + 4], [26, oy + 3]], mix(INK, '#0a141c', 0.5));
  // The eye, a single bright slit inside the hollow. No face on the rock.
  rect(g, 27, oy - 1, 6, 2, mix(pale, '#ffffff', 0.35));
  put(g, 30, oy - 1, mix(pale, '#ffffff', 0.7));
  // Two worn bands across the rock, chipped.
  for (const yy of [cy + 8, cy + 16]) {
    for (let x = 22; x <= 44; x++) {
      if ((x + yy + frame) % 9 === 0) continue;
      put(g, x, yy, mix(pale, mid, 0.5));
    }
  }
  // A chipped base, and the contact shadow.
  poly(g, [[18, ground - 1], [22, ground - 7], [44, ground - 7], [47, ground - 1]], edge);
  for (let x = 17; x <= 47; x++) put(g, x, ground, mix(INK, '#0a141c', 0.55));
  ctx.geo = { cx: 32, cy: ground - 22, rx: 26, ry: 20, hx: 30, hy: cy - 2, hr: 8, legTop: ground - 14, ground };
}

/** Permafrost: a flat ground slab, the lowest silhouette in Frost, with the ice going down. */
function permaSlab(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = ground - 8 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The slab: 46 wide, 10 tall, top face flat with two steps.
  poly(g, [[9, cy + 5], [10, cy - 3], [24, cy - 5], [38, cy - 3], [54, cy + 2], [53, cy + 7], [14, cy + 8]], mid);
  poly(g, [[12, cy - 1], [24, cy - 4], [37, cy - 2], [50, cy + 3], [16, cy + 4]], pale);
  thickLine(g, 14, cy + 4, 50, cy + 3, 1, edge);
  // The ice going into the ground: four downward spurs, all rooted 3 px inside the slab.
  for (const [x, d] of [[16, 5], [24, 7], [33, 6], [42, 4]] as [number, number][]) {
    poly(g, [[x, cy + 6], [x + 4, cy + 6], [x + 2, cy + 6 + d]], pale);
    thickLine(g, x, cy + 6, x + 2, cy + 6 + d, 1, edge);
  }
  // The hard rim on the two near corners.
  rect(g, 9, cy + 4, 4, 3, pale);
  rect(g, 50, cy + 1, 4, 3, pale);
  thickLine(g, 9, cy + 4, 13, cy + 4, 1, edge);
  // Eyes: two, low on the top face, each under its own brow.
  rect(g, 24, cy - 1, 3, 3, edge);
  rect(g, 31, cy - 1, 3, 3, edge);
  rect(g, 23, cy - 3, 5, 1, INK);
  rect(g, 30, cy - 3, 5, 1, INK);
  rect(g, 8, ground - 1, 46, 1, edge);
  void frame;
  ctx.geo = { cx: 31, cy, rx: 23, ry: 6, hx: 29, hy: cy - 1, hr: 7, legTop: cy + 5, ground };
}

/** Snowveil: a hanging curtain of frost — vertical folds, a cut hem, straight edges only. */
function snowCurtain(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const sway = frame === 3 || frame === 6 ? 1 : 0;
  const cy = ground - 6 + bob;
  const pale = lighten(p.belly, 0.1);
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The sheet: a hanging rectangle with a straight top bar and a cut hem of triangles.
  poly(g, [[18, ground - 40], [46, ground - 40], [47, ground - 22], [45, cy]], mid);
  // Vertical folds: three straight creases, each a pale face and one dark line.
  for (const x of [24, 31, 38]) {
    rect(g, x, ground - 38, 3, ground - 8 - (ground - 38), pale);
    thickLine(g, x + 3, ground - 38, x + 3, ground - 9, 1, edge);
  }
  rect(g, 18, ground - 40, 29, 3, pale);
  thickLine(g, 18, ground - 37, 46, ground - 37, 1, edge);
  // The cut hem: four triangles hanging off the bottom edge, each rooted in the sheet.
  for (const [x, d] of [[19, 5], [26, 7], [33, 6], [40, 4]] as [number, number][]) {
    poly(g, [[x, ground - 12], [x + 6, ground - 12], [x + 3, ground - 12 + d + sway]], pale);
    thickLine(g, x, ground - 12, x + 3, ground - 12 + d, 1, edge);
  }
  // Eyes: two, high in the sheet, each under its own brow crease.
  rect(g, 28, ground - 34, 3, 3, edge);
  rect(g, 34, ground - 34, 3, 3, edge);
  rect(g, 27, ground - 36, 5, 1, INK);
  rect(g, 33, ground - 36, 5, 1, INK);
  // A hanging point on the left corner, so the sheet reads as hanging and not as a door.
  poly(g, [[18, ground - 24], [18, ground - 12], [14, ground - 9], [15, ground - 22]], mix(mid, pale, 0.3));
  thickLine(g, 18, ground - 24, 14, ground - 9, 1, edge);
  rect(g, 18, ground - 1, 26, 1, edge);
  ctx.geo = { cx: 32, cy, rx: 15, ry: 20, hx: 31, hy: ground - 34, hr: 7, legTop: ground - 14, ground };
}

/**
 * The Snowlet line (Frost / Gale, quad), 0.76.37. First family of the Frost pass.
 *
 * Silhouette statements from the notes, before drawing:
 * 1. **Snowlet** — "a snow-fox kit with a tail too big for its body and a crust of ice along its
 *    spine" -> **a low wedge with a flat block tail**: the body is a straight-edged wedge, the
 *    head a hard trapezoid with two upright ear triangles, the tail a flat angular fan standing
 *    taller than the body, and four small ice facets along the spine.
 * 2. **Frostail** — "a long snow-fox with a broom of a tail and icicles braided into its ruff"
 *    -> **the same wedge stretched long, with a broom of five blades and a ruff of three
 *    icicles** reaching forward.
 *
 * Frost rules applied: every edge is a straight line; the ice is three values (pale face, mid
 * face, dark meeting line); every shard starts 2-3 px inside the mass; growth is the count of
 * facets and shards plus a taller silhouette, never a bigger copy.
 */
function snowKit(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 13 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // Body: a low wedge, six straight edges, wider at the shoulder.
  poly(g, [[18, cy + 4], [20, cy - 3], [30, cy - 5], [38, cy - 2], [38, cy + 4], [22, cy + 6]], mid);
  // Haunch and near shoulder: a mid face and a pale face, split by one dark meeting line.
  poly(g, [[20, cy - 3], [30, cy - 5], [31, cy + 1], [21, cy + 2]], pale);
  thickLine(g, 21, cy + 2, 31, cy + 1, 1, edge);
  // Head: a hard trapezoid, no muzzle curve, plus two upright ear triangles.
  poly(g, [[36, cy - 3], [44, cy - 4], [46, cy + 1], [38, cy + 2]], mid);
  poly(g, [[38, cy - 4], [39, cy - 9], [42, cy - 4]], mid);
  poly(g, [[42, cy - 4], [44, cy - 8], [45, cy - 3]], mid);
  rect(g, 39, cy - 9, 2, 1, pale);
  // The ice crust: four facets along the spine, 3 px each, rooted 2 px into the body.
  for (const [x, h] of [[22, 3], [26, 4], [30, 3], [34, 2]] as [number, number][]) {
    poly(g, [[x, cy - 3], [x + 1, cy - 3 - h], [x + 3, cy - 2]], pale);
    put(g, x + 1, cy - 3 - h, edge);
  }
  // The tail: a flat angular fan, taller than the body, off the hip.
  poly(g, [[16, cy + 2], [10, cy - 9], [15, cy - 11], [19, cy - 1]], mid);
  poly(g, [[12, cy - 8], [15, cy - 10], [17, cy - 4]], pale);
  thickLine(g, 16, cy + 1, 10, cy - 9, 1, edge);
  // Legs: four straight 2 px shafts, rooted 3 px inside the body.
  for (const x of [22, 26, 32, 35]) rect(g, x, cy + 3, 2, ground - cy - 3, p.dark);
  // Eyes: two, one per side of the head, each under its own brow.
  rect(g, 39, cy - 2, 2, 2, edge);
  rect(g, 43, cy - 3, 2, 2, edge);
  rect(g, 38, cy - 4, 4, 1, INK);
  rect(g, 42, cy - 5, 4, 1, INK);
  // Dark base rim: Frost is pale on pale, so it needs a floor line to sit on.
  rect(g, 22, ground - 1, 17, 1, edge);
  void frame;
  ctx.geo = { cx: 28, cy, rx: 11, ry: 7, hx: 41, hy: cy - 3, hr: 6, legTop: cy + 3, ground };
}

function snowBroom(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 15 + bob;
  const pale = p.belly;
  const mid = p.body;
  const edge = mix(p.dark, INK, 0.55);
  // The long low body: 34 wide, five straight edges, held level.
  poly(g, [[12, cy + 4], [16, cy - 4], [38, cy - 6], [48, cy - 2], [47, cy + 5], [18, cy + 7]], mid);
  poly(g, [[16, cy - 4], [38, cy - 6], [38, cy + 1], [17, cy + 2]], pale);
  thickLine(g, 17, cy + 2, 38, cy + 1, 1, edge);
  // Head: a longer hard trapezoid, ears still upright triangles.
  poly(g, [[45, cy - 4], [55, cy - 6], [57, cy], [47, cy + 2]], mid);
  poly(g, [[48, cy - 6], [49, cy - 12], [52, cy - 6]], mid);
  poly(g, [[53, cy - 6], [55, cy - 11], [56, cy - 5]], mid);
  rect(g, 49, cy - 12, 2, 1, pale);
  // The ruff: three icicles braided in, reaching forward over the chest.
  for (const [x, h] of [[41, 5], [44, 7], [38, 4]] as [number, number][]) {
    poly(g, [[x - 1, cy - 4], [x + 1, cy - 4 - h], [x + 3, cy - 3]], pale);
    thickLine(g, x - 1, cy - 4, x + 1, cy - 4 - h, 1, edge);
  }
  // The broom tail: five angular blades off the hip, each rooted 2 px inside the body.
  for (const [dy, dx, len] of [[-12, -8, 8], [-9, -11, 9], [-5, -12, 9], [-1, -11, 8], [3, -9, 7]] as [number, number, number][]) {
    poly(g, [[15, cy + 1], [15 + dx, cy + 1 + dy], [15 + dx + 3, cy + 2 + dy + len / 3]], pale);
    thickLine(g, 15, cy + 1, 15 + dx, cy + 1 + dy, 1, edge);
  }
  // Legs: four 3 px shafts.
  for (const x of [20, 25, 36, 41]) rect(g, x, cy + 3, 3, ground - cy - 3, p.dark);
  // Eyes: two, each with its own brow.
  rect(g, 50, cy - 3, 2, 2, edge);
  rect(g, 54, cy - 4, 2, 2, edge);
  rect(g, 49, cy - 5, 4, 1, INK);
  rect(g, 53, cy - 6, 4, 1, INK);
  // Dark base rim under both body and legs.
  rect(g, 17, ground - 1, 27, 1, edge);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 18, ry: 8, hx: 52, hy: cy - 4, hr: 6, legTop: cy + 3, ground };
}

/**
 * The Puddlet line (Tide / Verdant, quad), 0.76.36.
 *
 * Silhouette statements from the notes:
 * 1. **Puddlet** — "a cup of pondwater on four nervous legs, keeping a swallowed frog company"
 *    -> **a shallow cup on thin legs**: a low bowl 20 wide and 8 tall, a pale water surface
 *    inside the rim, and the frog's eyes just breaking it.
 * 2. **Marshwake** — "its legs have grown into wading stilts and its back has silted into a
 *    reed bed" -> **the same bowl on tall stilts with reeds on its back**, wider and higher, and
 *    the water skin climbing higher up one side.
 *
 * Value rule: the mass is drawn two steps lighter than the moss line's, so it never reads as
 * Mossip in a battle frame. Growth is the mound spreading and the waterline rising, not a new
 * animal.
 */
function puddleCup(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const slop = frame === 3 || frame === 6 ? 1 : 0;
  // The bowl: shallow, wide, and pale — the mass tone is well above the moss line.
  poly(g, [[16, cy - 2], [34, cy - 2], [32, cy + 6], [18, cy + 6]], mix(p.light, p.belly, 0.55));
  // The rim: a 2 px lip, so the cup reads as a vessel and not a rock.
  rect(g, 15, cy - 3, 21, 2, p.belly);
  // The water surface, just inside the lip, tilted by the slop.
  rect(g, 18, cy - 2 + slop, 15, 1, lighten(p.body, 0.5));
  // The frog it keeps: two eyes and a back, only 3 px above the waterline.
  rect(g, 23, cy - 4, 2, 2, p.dark);
  rect(g, 28, cy - 4, 2, 2, p.dark);
  rect(g, 24, cy - 3, 5, 1, mix(p.dark, p.body, 0.4));
  // Four nervous legs: 2 px, each with a bend, rooted 3 px inside the bowl.
  for (const [x, lean] of [[19, -1], [23, -1], [28, 1], [32, 1]] as [number, number][]) {
    poly(g, [[x, cy + 3], [x + 2, cy + 3], [x + 2 + lean, ground], [x + lean, ground]], p.dark);
  }
  // A single spill drop off the low side, touching the rim so it cannot come free.
  if (frame % 2 === 0) put(g, 35, cy + 3, lighten(p.body, 0.6));
  ctx.geo = { cx: 25, cy, rx: 10, ry: 5, hx: 25, hy: cy - 3, hr: 6, legTop: cy + 3, ground };
}

function marshMound(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 22 + bob;
  const slop = frame === 3 || frame === 6 ? 1 : 0;
  // The mound: wider and shallower in proportion than Puddlet's bowl, 30 across.
  poly(g, [[11, cy - 3], [39, cy - 3], [37, cy + 5], [13, cy + 5]], mix(p.light, p.belly, 0.6));
  rect(g, 10, cy - 4, 31, 2, p.belly);
  rect(g, 13, cy - 3 + slop, 24, 1, lighten(p.body, 0.5));
  // The water skin: a paler band climbing the left side, and a higher lip on that side.
  poly(g, [[11, cy + 4], [14, cy + 4], [14, cy - 6], [11, cy - 4]], lighten(p.body, 0.55));
  rect(g, 13, cy - 6 + slop, 3, 2, lighten(p.body, 0.65));
  // The reed bed on the back: five stems, 2 px wide and 7-10 tall, each rooted 3 px inside.
  for (const [x, h] of [[16, 8], [21, 10], [26, 7], [30, 9], [34, 6]] as [number, number][]) {
    rect(g, x, cy - 4 - h, 2, h + 3, mix(p.body, p.belly, 0.35));
    rect(g, x - 1, cy - 4 - h, 4, 2, mix(p.body, p.belly, 0.55));
  }
  // Four stilts: 3 px wide, 16 tall, rooted 4 px inside the mound.
  for (const [x, lean] of [[16, -1], [21, -1], [29, 1], [34, 1]] as [number, number][]) {
    poly(g, [[x, cy + 2], [x + 3, cy + 2], [x + 3 + lean, ground], [x + lean, ground]], p.dark);
  }
  // The frog, kept from the first stage: eyes just above the waterline.
  rect(g, 27, cy - 5, 2, 2, p.dark);
  rect(g, 32, cy - 5, 2, 2, p.dark);
  rect(g, 28, cy - 4, 5, 1, mix(p.dark, p.body, 0.4));
  ctx.geo = { cx: 25, cy, rx: 15, ry: 6, hx: 25, hy: cy - 4, hr: 7, legTop: cy + 2, ground };
}

/**
 * The Coralit line (Tide / Stone, blob), 0.76.36.
 *
 * Built in three steps, in this order, because a coral drawn as separate branches first never
 * holds together: (1) one solid mass with a ragged top edge, (2) notches cut DOWN into that edge
 * to make trunks, (3) small growths upward, each rooted 2-3 px inside its trunk.
 *
 * Silhouette statement from the note: Coralit is a "knuckle of pink coral that walks on its own
 * smallest spurs", Coralcrest a "shoulder-high thicket with a face worn into the oldest growth".
 * Growth is height and the number of notches, never width.
 */
function coralKnuckle(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 8 + bob;
  // Step 1: one mass. 22 wide, 13 tall, top edge ragged with 2 px bumps.
  poly(g, [
    [21, cy + 4], [22, cy - 2], [24, cy - 4], [26, cy - 2], [28, cy - 5],
    [30, cy - 3], [32, cy - 5], [34, cy - 2], [36, cy - 4], [37, cy + 1],
    [38, cy + 5], [34, cy + 8], [26, cy + 8], [22, cy + 6],
  ], p.body);
  // Step 2: three notches cut down into the edge, 4 px deep, so the top is four trunks.
  for (const x of [25, 31, 36]) rect(g, x, cy - 6, 2, 5, mix(p.dark, INK, 0.45));
  // Step 3: small growths on the trunks, each starting 2-3 px inside its trunk.
  for (const [x, h] of [[23, 4], [28, 5], [33, 4], [37, 3]] as [number, number][]) {
    poly(g, [[x - 1, cy - 2], [x, cy - 2 - h], [x + 2, cy - 2]], p.body);
    put(g, x, cy - 2 - h, p.belly);
  }
  // Spurs: five short feet under the mass, rooted 3 px inside it.
  for (let i = 0; i < 5; i++) {
    const x = 24 + i * 3;
    poly(g, [[x, cy + 5], [x + 1, cy + 9], [x + 2, cy + 5]], p.body);
    put(g, x + 1, cy + 8, p.dark);
  }
  // The face: two worn hollows, each with its own brow.
  rect(g, 26, cy + 1, 2, 2, p.belly);
  rect(g, 31, cy + 1, 2, 2, p.belly);
  rect(g, 25, cy - 1, 4, 1, INK);
  rect(g, 30, cy - 1, 4, 1, INK);
  ctx.geo = { cx: 29, cy, rx: 9, ry: 7, hx: 29, hy: cy + 1, hr: 6, legTop: cy + 6, ground };
}

function coralThicket(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const sway = frame === 3 || frame === 6 ? 1 : 0;
  const cy = ground - 10 + bob;
  // Step 1: one mass, 34 wide and 17 tall, ragged edge of 2 px bumps.
  poly(g, [
    [14, cy + 6], [15, cy - 4], [17, cy - 6], [19, cy - 3], [21, cy - 7],
    [23, cy - 4], [25, cy - 8], [27, cy - 4], [29, cy - 9], [31, cy - 5],
    [33, cy - 8], [35, cy - 4], [37, cy - 6], [39, cy - 2], [41, cy + 2],
    [42, cy + 7], [36, cy + 11], [20, cy + 11], [15, cy + 9],
  ], p.body);
  // Step 2: six notches, cut down 6 px into the edge, so the top is seven trunks.
  for (const x of [18, 22, 26, 30, 34, 38]) rect(g, x, cy - 10, 2, 7, mix(p.dark, INK, 0.45));
  // Step 3: growths on the trunks, taller than Coralit's and rooted 2-3 px inside each.
  for (const [x, h] of [[16, 4], [20, 6], [24, 5], [28, 7], [32, 5], [36, 6], [40, 3]] as [number, number][]) {
    poly(g, [[x - 1, cy - 4], [x, cy - 4 - h], [x + 2, cy - 4]], p.body);
    put(g, x, cy - 4 - h, p.belly);
  }
  // Spurs: seven feet, rooted inside the mass.
  for (let i = 0; i < 7; i++) {
    const x = 18 + i * 3;
    poly(g, [[x, cy + 7], [x + 1, cy + 12], [x + 3, cy + 7]], p.body);
    put(g, x + 1, cy + 11, p.dark);
  }
  // The face worn into the oldest growth: two deep hollows with brow shadows over each.
  rect(g, 25, cy + 2, 3, 3, mix(p.dark, INK, 0.5));
  rect(g, 31, cy + 2, 3, 3, mix(p.dark, INK, 0.5));
  rect(g, 24, cy - 1, 5, 1, INK);
  rect(g, 30, cy - 1, 5, 1, INK);
  void sway;
  ctx.geo = { cx: 28, cy, rx: 14, ry: 10, hx: 28, hy: cy + 2, hr: 7, legTop: cy + 8, ground };
}

/**
 * The Gulpip line (Tide / Gloom, blob), 0.76.35.
 *
 * Silhouette statements, from the notes, before any drawing:
 *
 * 1. **Gulpip** — "a floating mouth with a body attached as an afterthought" -> **a jaw with a
 *    small sack behind it**: the open jaw is the widest thing, the dark inside of it is the
 *    darkest, and the body is a short curl of a sack that trails behind at two-thirds the
 *    jaw's width.
 * 2. **Mawtide** — "the mouth has outgrown the body and opens sideways" -> **a sideways slot
 *    wider than the animal**: a long horizontal mouth across the whole front, a body shorter
 *    than the mouth is wide, and a lip that folds over the top.
 *
 * The growth is the jaw getting wider and the body getting shorter relative to it. Neither is
 * a bigger fish: there is no fish here at all, there is a mouth.
 */
function gulpMouth(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 18 + bob;
  const yawn = frame === 3 || frame === 6 ? 1 : 0;
  // The body: a short sack, well behind the jaw and narrower than it.
  ellipse(g, 26, cy + 3, 9, 8, p.dark);
  poly(g, [[18, cy + 4], [12, cy + 8], [15, cy + 11], [22, cy + 9]], p.dark);
  // The jaw: an open wedge, 20 wide at the mouth, hinged at the back.
  poly(g, [[33, cy - 7 - yawn], [57, cy - 12 - yawn], [57, cy - 4], [33, cy + 2]], p.body);
  poly(g, [[34, cy - 5 - yawn], [55, cy - 9 - yawn], [55, cy - 3], [34, cy + 1]], mix(p.dark, INK, 0.5));
  // The lower jaw, sloped, so the gap between the two opens like a mouth.
  poly(g, [[34, cy + 3], [56, cy - 3], [54, cy + 2], [34, cy + 7]], p.body);
  rect(g, 34, cy + 2, 21, 1, INK);
  // Pale inside the mouth: two pixels of throat, so the gap is not a flat hole.
  rect(g, 38, cy - 2 - yawn, 6, 2, mix(p.belly, p.body, 0.35));
  // Teeth: three 2 px blocks on the upper jaw, the only hard edge on the animal.
  for (const x of [44, 48, 52]) rect(g, x, cy - 2 - yawn, 2, 2, p.belly);
  // Eyes: one, small, at the hinge. Nothing else on the body has eyes.
  rect(g, 34, cy - 9 - yawn, 2, 2, p.belly);
  rect(g, 33, cy - 11 - yawn, 4, 1, INK);
  ctx.geo = { cx: 38, cy, rx: 20, ry: 10, hx: 36, hy: cy - 9, hr: 7, legTop: cy + 6, ground };
}

function mawSlot(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 20 + bob;
  const breath = frame === 3 ? 2 : frame === 6 ? 1 : 0;
  // The body: shorter than the mouth is wide, tucked behind and below it.
  ellipse(g, 22, cy + 5, 10, 8, p.dark);
  poly(g, [[14, cy + 6], [7, cy + 11], [12, cy + 14], [20, cy + 11]], p.dark);
  // The mouth: a horizontal slot across the whole front, 34 wide.
  poly(g, [[28, cy - 6], [60, cy - 10 - breath], [60, cy + 1], [28, cy + 4]], p.body);
  poly(g, [[30, cy - 4], [58, cy - 7 - breath], [58, cy - 1], [30, cy + 2]], mix(p.dark, INK, 0.55));
  // The lower lip, sloped down from the hinge, so the slot opens instead of being a bar.
  poly(g, [[29, cy + 3], [59, cy - 1], [56, cy + 5], [29, cy + 7]], p.body);
  // A lip folded over the top of the slot: 3 px thick, and it is what makes it read as sideways.
  poly(g, [[28, cy - 8], [60, cy - 13 - breath], [60, cy - 8 - breath], [28, cy - 4]], p.body);
  // Throat: pale, deep, and wide, so the slot is not a flat bar.
  rect(g, 36, cy - 3 - breath, 16, 4 + breath, mix(p.belly, p.body, 0.3));
  // Teeth: five 2 px blocks along the top of the slot.
  for (const x of [38, 43, 48, 53, 57]) rect(g, x, cy - 1 - breath, 2, 2, p.belly);
  // Eyes: two, set back on the folded lip, each under its own brow.
  rect(g, 33, cy - 10 - breath, 2, 2, p.belly);
  rect(g, 38, cy - 11 - breath, 2, 2, p.belly);
  rect(g, 32, cy - 12 - breath, 4, 1, INK);
  rect(g, 37, cy - 13 - breath, 4, 1, INK);
  ctx.geo = { cx: 38, cy, rx: 24, ry: 11, hx: 32, hy: cy - 13, hr: 7, legTop: cy + 8, ground };
}

/**
 * The Rayfin line (Tide / Gale, avian), 0.76.35.
 *
 * Silhouette statements, from the notes, before any drawing:
 *
 * 1. **Rayfin** — "a palm-sized skate that rows with two wing-fins and steers by tilting" ->
 *    **a flat disc, wider than it is tall**, with two wing edges that meet the body in a soft
 *    scallop, and a thin tail trailing behind as the outline feature.
 * 2. **Skatide** — "its wings have stiffened into sails it holds above the water" -> **the
 *    same disc with two sails standing up**: the wing tips lift clear of the rim as two
 *    upright panels, and the tail trails a wake instead of hanging.
 *
 * This is the one place a wide horizontal outline is right. The crab is also wide, so the two
 * must not be the same silhouette: the crab is all straight edges and right angles, this is
 * all soft rim and one point at the tail.
 */
function rayDisc(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const flap = frame === 3 || frame === 6 ? 1 : 0;
  // The disc: 26 wide, 12 tall, rim a continuous soft curve.
  ellipse(g, 32, cy, 13, 6, p.body);
  // Wing tips: two soft points, one high at the back and one low at the front.
  poly(g, [[20, cy - 3], [14, cy - 9], [24, cy - 5]], p.body);
  poly(g, [[44, cy + 2], [51, cy + 7], [42, cy + 5]], p.body);
  // The tail: thin, 2 px, straight back, ending in a point. It is the outline feature.
  poly(g, [[19, cy], [4, cy + 1], [3, cy + 3], [18, cy + 3]], p.body);
  rect(g, 3, cy + 2, 6, 1, mix(p.body, p.belly, 0.4));
  // Spots: three pale, on the disc, so the flat area is not empty.
  for (const [x, y] of [
    [28, cy - 2],
    [34, cy + 1],
    [38, cy - 2],
  ] as [number, number][]) {
    rect(g, x, y, 2, 2, mix(p.belly, p.body, 0.3));
  }
  // Eyes: two, on top of the disc, each with its own brow.
  rect(g, 36, cy - 5, 2, 2, p.belly);
  rect(g, 41, cy - 4, 2, 2, p.belly);
  rect(g, 35, cy - 7, 4, 1, INK);
  rect(g, 40, cy - 6, 4, 1, INK);
  // The mouth: one short line under the eyes.
  rect(g, 40, cy + 1, 4, 1, INK);
  void flap;
  ctx.geo = { cx: 32, cy, rx: 14, ry: 7, hx: 40, hy: cy - 4, hr: 6, legTop: cy + 6, ground };
}

function raySail(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  const lift = frame === 3 || frame === 6 ? 1 : 0;
  // The disc: 34 wide, still wider than it is tall.
  ellipse(g, 33, cy, 17, 7, p.body);
  // The two sails: upright panels off the wing tips, both rooted two pixels inside the rim.
  poly(g, [[19, cy - 4], [17, cy - 16 - lift], [24, cy - 17 - lift], [26, cy - 4]], mix(p.body, p.belly, 0.3));
  poly(g, [[42, cy - 3], [46, cy - 12 - lift], [52, cy - 11 - lift], [50, cy - 1]], mix(p.body, p.belly, 0.3));
  rect(g, 17, cy - 16 - lift, 7, 1, mix(p.dark, INK, 0.3));
  rect(g, 46, cy - 12 - lift, 6, 1, mix(p.dark, INK, 0.3));
  // The wake: a thin tail 24 px long, 2 px, with a pale middle.
  poly(g, [[17, cy + 1], [1, cy + 2], [1, cy + 4], [16, cy + 5]], p.body);
  rect(g, 2, cy + 3, 12, 1, mix(p.body, p.belly, 0.45));
  // Spots: five pale plates on the back, so the disc reads as flat and wide.
  for (const [x, y] of [
    [26, cy - 2],
    [31, cy + 1],
    [36, cy - 3],
    [41, cy + 1],
  ] as [number, number][]) {
    rect(g, x, y, 2, 2, mix(p.belly, p.body, 0.35));
  }
  // Eyes: two, each with its own brow, moved forward of the sails.
  rect(g, 38, cy - 6, 2, 2, p.belly);
  rect(g, 43, cy - 5, 2, 2, p.belly);
  rect(g, 37, cy - 8, 4, 1, INK);
  rect(g, 42, cy - 7, 4, 1, INK);
  rect(g, 42, cy + 1, 5, 1, INK);
  ctx.geo = { cx: 33, cy, rx: 18, ry: 8, hx: 42, hy: cy - 5, hr: 6, legTop: cy + 7, ground };
}

/**
 * The Eelip line (Tide / Volt, serpent), 0.76.34.
 *
 * Silhouette statements, from the notes, before any drawing:
 *
 * 1. **Eelip** — "a hand-long eel with more charge than it can hold. It hums against the iron
 *    pipes because the pipes hum back." -> **a thick soft ribbon with a jaw at the front**: a
 *    smooth band in a shallow S, thicker than the ice ribbon and with no ribs at all, a pale
 *    hum of charge along the back, and a hinged jaw at the head end.
 * 2. **Slitherfin** — "its fins have grown into plates that hold a day of current" -> **a
 *    ribbon wearing two hard plates**: the same soft body, but the back fin is now a flat
 *    rectangle with hard edges and there are plate fins at the head, with arcs between them.
 *
 * The rule for this family is the opposite of the Finlet line: no ribs, no thin ice, and the
 * jaw is the feature. The ice ribbon is an outline of stacked beads; this is one soft band.
 */
function eelSoft(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  // The band: three overlapping soft masses, thick in the middle and tapering to a tail.
  ellipse(g, 30, cy, 15, 6, p.body);
  ellipse(g, 18, cy + 2, 10, 5, p.body);
  poly(g, [[10, cy + 1], [4, cy - 2], [8, cy + 5]], p.body);
  // The head: a rounded snout, and the jaw is the feature — a hinge line with a notch.
  ellipse(g, 46, cy - 2, 8, 6, p.body);
  poly(g, [[50, cy - 3], [58, cy - 1], [50, cy + 3]], p.body);
  // The jaw: a pale throat inside the hinge, and a dark outline under the lower jaw. Without
  // them the jaw line vanished against a dark body (0.76.34 review).
  rect(g, 47, cy + 1, 11, 1, INK);
  rect(g, 51, cy + 2, 4, 2, mix(p.belly, p.body, 0.25));
  poly(g, [[51, cy + 3], [56, cy + 3], [54, cy + 5]], p.dark);
  rect(g, 48, cy + 6, 9, 1, mix(p.dark, INK, 0.6));
  // The hum of charge: a low pale ridge along the back, 14 px long, 2 px tall.
  poly(g, [[18, cy - 5], [22, cy - 8], [30, cy - 7], [34, cy - 5]], mix(p.body, p.belly, 0.5));
  // One arc off the hum, 2 px thick, rooted in the ridge.
  if (frame % 2 === 0) {
    thickLine(g, 26, cy - 8, 29, cy - 12, 2, p.accent);
    thickLine(g, 29, cy - 12, 33, cy - 11, 2, p.accent);
  }
  // A belly line, pale, but no ribs: one continuous stripe.
  rect(g, 14, cy + 3, 24, 2, mix(p.belly, p.body, 0.35));
  // Eye: one, above the hinge, with its own brow.
  rect(g, 49, cy - 4, 2, 2, p.belly);
  rect(g, 48, cy - 6, 4, 1, INK);
  ctx.geo = { cx: 32, cy, rx: 16, ry: 7, hx: 48, hy: cy - 3, hr: 7, legTop: cy + 5, ground };
}

function eelPlated(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  // The same soft band, longer and thicker.
  ellipse(g, 28, cy, 17, 7, p.body);
  ellipse(g, 15, cy + 3, 10, 5, p.body);
  poly(g, [[8, cy + 2], [1, cy - 1], [4, cy + 7]], p.body);
  ellipse(g, 47, cy - 2, 8, 6, p.body);
  poly(g, [[51, cy - 3], [59, cy - 1], [51, cy + 3]], p.body);
  rect(g, 47, cy + 1, 12, 1, INK);
  rect(g, 52, cy + 2, 5, 2, mix(p.belly, p.body, 0.25));
  rect(g, 48, cy + 6, 10, 1, mix(p.dark, INK, 0.6));
  // The back fin has become a plate: a flat rectangle with hard edges, held off the back.
  poly(g, [[17, cy - 4], [36, cy - 4], [33, cy - 13], [20, cy - 9]], mix(p.body, p.belly, 0.35));
  thickLine(g, 20, cy - 9, 33, cy - 13, 1, mix(p.dark, INK, 0.3));
  rect(g, 17, cy - 4, 1, 4, mix(p.dark, INK, 0.3));
  rect(g, 35, cy - 4, 1, 4, mix(p.dark, INK, 0.3));
  // Two plate fins at the head, one each side, 4 x 6.
  poly(g, [[44, cy - 6], [50, cy - 12], [52, cy - 8], [47, cy - 3]], mix(p.body, p.belly, 0.2));
  poly(g, [[41, cy + 1], [36, cy + 7], [42, cy + 7], [45, cy + 3]], p.dark);
  // Arcs between the plates: two 2 px zigzags, both rooted in a plate.
  // No arc over the plate: an arch centred on a flat top reads as a basket handle, not as
  // current. The plate itself is the charge, so the charge is drawn as a lit edge instead.
  if (frame % 2 === 0) {
    rect(g, 22, cy - 9, 9, 1, lighten(p.accent, 0.1));
  }
  // Belly stripe, still unbroken: no ribs anywhere in this family.
  rect(g, 12, cy + 4, 26, 2, mix(p.belly, p.body, 0.35));
  // Eye: one, with its own brow, set behind the plate.
  rect(g, 50, cy - 4, 2, 2, p.belly);
  rect(g, 49, cy - 6, 4, 1, INK);
  ctx.geo = { cx: 30, cy, rx: 18, ry: 8, hx: 48, hy: cy - 3, hr: 7, legTop: cy + 6, ground };
}

/**
 * The Crabble line (Tide / Stone, insect), 0.76.34.
 *
 * Silhouette statements, from the notes, before any drawing:
 *
 * 1. **Crabble** — "a thumb-sized crab that glues bottle glass to its back" -> **a wide low
 *    shell with two oversized claws**: an octagonal carapace, a few green glass shards
 *    standing on it, and claws wider than the shell is tall. Nothing rounded.
 * 2. **Shellclaw** — "its shell is a mosaic of river pebbles with every gap packed in green
 *    glass from the mill" -> **a faceted dome of flat plates**, each plate its own straight
 *    edge, with the glass showing as pale seams, and one claw grown bigger than the other.
 * 3. **Deepcarapace** — "the size of a cart wheel and armoured in half a drowned door" ->
 *    **a slab with planks for a back**: the widest and lowest of the three, the shell a
 *    boarded door with iron studs, and two massive claws.
 *
 * The envelope for the whole family is wide and low with hard corners. The growth is width
 * and weight, not height: 20, then 34, then 48 across.
 */
function crabGlass(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 60;
  const lift = frame === 3 || frame === 6 ? 1 : 0;
  // An octagonal carapace: eight straight edges, 20 wide and 12 tall.
  poly(g, [[21, ground - 15], [25, ground - 22], [37, ground - 22], [41, ground - 15], [38, ground - 9], [24, ground - 9]], p.body);
  poly(g, [[24, ground - 20], [36, ground - 20], [39, ground - 15], [36, ground - 12], [26, ground - 12]], mix(p.body, p.light, 0.35));
  // Bottle glass: three shards standing on the carapace, 4 px bases and 5-6 px tall.
  for (const [x, h] of [
    [26, 5],
    [32, 6],
    [37, 4],
  ] as [number, number][]) {
    poly(g, [[x, ground - 21], [x + 2, ground - 21 - h - lift], [x + 4, ground - 21]], p.belly);
  }
  // The claws: wider than the shell is tall, in front and to the right.
  poly(g, [[40, ground - 16], [50, ground - 18], [52, ground - 12], [48, ground - 13], [46, ground - 9], [39, ground - 12]], p.body);
  poly(g, [[42, ground - 15], [49, ground - 16], [49, ground - 13]], p.dark);
  // The gap between the fingers: without it the claw is a wedge, not a pincer.
  poly(g, [[46, ground - 16], [51, ground - 17], [49, ground - 12]], mix(p.dark, INK, 0.55));
  poly(g, [[34, ground - 12], [42, ground - 13], [41, ground - 8], [34, ground - 9]], p.dark);
  // Six legs, 2 px each, angular, rooted 3 px inside the shell.
  for (const [x, dx] of [
    [24, -3],
    [27, -2],
    [30, -1],
    [34, 1],
    [37, 2],
  ] as [number, number][]) {
    poly(g, [[x, ground - 10], [x + 2, ground - 10], [x + 2 + dx, ground - 1], [x + dx, ground - 1]], p.dark);
  }
  // Eyes: two, on the front edge, each under its own brow.
  rect(g, 33, ground - 19, 2, 2, p.belly);
  rect(g, 37, ground - 19, 2, 2, p.belly);
  rect(g, 32, ground - 21, 4, 1, INK);
  rect(g, 36, ground - 21, 4, 1, INK);
  ctx.geo = { cx: 31, cy: ground - 15, rx: 11, ry: 7, hx: 35, hy: ground - 18, hr: 6, legTop: ground - 10, ground };
}

function crabMosaic(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 60;
  const lift = frame === 3 || frame === 6 ? 1 : 0;
  // A faceted dome, 34 wide: straight-edged plates rather than one curve.
  poly(g, [[14, ground - 14], [18, ground - 25 - lift], [30, ground - 28 - lift], [42, ground - 23], [46, ground - 13], [41, ground - 8], [19, ground - 8]], p.body);
  // The plates: five flat facets, each with a pale glass seam along its lower edge.
  const seams: [number, number, number, number][] = [
    [18, ground - 22, 27, ground - 25],
    [27, ground - 25, 32, ground - 23],
    [18, ground - 22, 22, ground - 13],
    [30, ground - 27, 31, ground - 14],
    [40, ground - 21, 39, ground - 12],
  ];
  for (const [x1, y1, x2, y2] of seams) thickLine(g, x1, y1, x2, y2, 1, mix(p.dark, INK, 0.35));
  poly(g, [[20, ground - 21], [29, ground - 24], [32, ground - 15], [21, ground - 14]], mix(p.body, p.light, 0.3));
  poly(g, [[33, ground - 26], [41, ground - 21], [38, ground - 14], [32, ground - 15]], mix(p.body, p.light, 0.15));
  // One claw bigger than the other: the right one is 13 across, the left 8.
  poly(g, [[44, ground - 20], [57, ground - 22], [59, ground - 14], [54, ground - 15], [52, ground - 10], [43, ground - 14]], p.body);
  poly(g, [[46, ground - 18], [55, ground - 19], [54, ground - 15]], p.dark);
  poly(g, [[51, ground - 20], [58, ground - 21], [55, ground - 13]], mix(p.dark, INK, 0.55));
  poly(g, [[35, ground - 12], [43, ground - 14], [42, ground - 8], [35, ground - 9]], p.dark);
  // Six legs, 3 px wide, rooted inside.
  for (const [x, dx] of [
    [20, -4],
    [24, -2],
    [28, 0],
    [32, 1],
    [36, 3],
  ] as [number, number][]) {
    poly(g, [[x, ground - 10], [x + 3, ground - 10], [x + 3 + dx, ground - 1], [x + dx, ground - 1]], p.dark);
  }
  // Eyes: two, wide apart on the front of the dome, each with its own brow.
  rect(g, 33, ground - 24, 2, 3, p.belly);
  rect(g, 38, ground - 24, 2, 3, p.belly);
  rect(g, 32, ground - 26, 4, 1, INK);
  rect(g, 37, ground - 26, 4, 1, INK);
  ctx.geo = { cx: 30, cy: ground - 17, rx: 16, ry: 10, hx: 38, hy: ground - 22, hr: 7, legTop: ground - 10, ground };
}

function crabDoor(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const settle = bob === 0 ? 0 : 1;
  // The slab: 48 wide, 26 tall, the widest thing in the Tide line so far.
  poly(g, [[7, ground - 15], [12, ground - 30 - settle], [34, ground - 33 - settle], [53, ground - 27], [57, ground - 13], [46, ground - 6], [15, ground - 6]], p.body);
  // Half a drowned door: four planks, three seams, and four iron studs.
  poly(g, [[12, ground - 28], [33, ground - 30], [48, ground - 25], [45, ground - 12], [16, ground - 12]], mix(p.body, p.light, 0.25));
  for (const y of [ground - 24, ground - 19, ground - 14]) {
    rect(g, 14, y, 32, 1, mix(p.dark, INK, 0.35));
  }
  for (const [x, y] of [
    [17, ground - 23],
    [28, ground - 23],
    [41, ground - 20],
    [19, ground - 15],
    [33, ground - 16],
  ] as [number, number][]) {
    rect(g, x, y, 2, 2, mix(p.dark, INK, 0.5));
    put(g, x, y, p.belly);
  }
  // Two massive claws: the near one 14 across, the off one 11.
  poly(g, [[45, ground - 22], [58, ground - 24], [61, ground - 14], [55, ground - 16], [53, ground - 9], [44, ground - 13]], p.body);
  poly(g, [[47, ground - 20], [57, ground - 21], [56, ground - 16]], p.dark);
  poly(g, [[53, ground - 22], [60, ground - 24], [57, ground - 13]], mix(p.dark, INK, 0.55));
  poly(g, [[36, ground - 12], [45, ground - 15], [44, ground - 7], [36, ground - 9]], p.dark);
  // Six legs, 4 px wide, hanging in a hard line.
  for (const [x, dx] of [
    [13, -4],
    [18, -2],
    [23, 0],
    [28, 1],
    [33, 3],
  ] as [number, number][]) {
    poly(g, [[x, ground - 9], [x + 4, ground - 9], [x + 4 + dx, ground - 1], [x + dx, ground - 1]], p.dark);
  }
  // Eyes: two, small for the size of it, each with its own brow.
  rect(g, 34, ground - 28, 3, 3, p.belly);
  rect(g, 40, ground - 28, 3, 3, p.belly);
  rect(g, 33, ground - 31, 5, 1, INK);
  rect(g, 39, ground - 31, 5, 1, INK);
  // A waterline of weed along the bottom edge, 2 px, so it sits in the channel.
  rect(g, 16, ground - 6, 30, 1, mix(p.dark, p.body, 0.4));
  void frame;
  ctx.geo = { cx: 32, cy: ground - 19, rx: 24, ry: 13, hx: 42, hy: ground - 26, hr: 8, legTop: ground - 9, ground };
}

/**
 * The Bubblit line (Tide / Frost, quad), 0.76.33.
 *
 * Silhouette statements, written from the notes before any drawing:
 *
 * 1. **Bubblit** — "a round pup the size of a melon, its fur wet and standing in spikes, a
 *    mouth built for rings" → **a melon of wet spikes**: one circle, nine short spikes
 *    breaking the rim in every direction, and a ring mouth at the front. Round, and the
 *    spikes point outward.
 * 2. **Frothfin** — "a span across, fur clumped into ice-weighted tufts" → **a long low pup
 *    with weights slung under it**: the body is twice as long as it is tall, the spikes are
 *    gone from the rim and have become six tufts hanging BELOW the belly and jaw.
 * 3. **Brinemaw** — "shoulder-high and broad, its breath coming out as freezing spray" →
 *    **a broad mass whose front plane is a gaping mouth**, with a fan of spray leaving it.
 *
 * The growth is a change of axis every time: round, then horizontal, then a frontal plane.
 * Nothing here is the previous stage enlarged.
 */
function bubblitBall(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  void frame;
  // One circle. 22 across, 22 tall: the whole animal is the head.
  ellipse(g, 31, cy, 11, 11, p.body);
  ellipse(g, 28, cy - 2, 7, 6, mix(p.body, p.belly, 0.3));
  // Nine spikes around the rim, 4 px bases and 5-6 px long, so they survive the down-sample.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 - 0.2;
    const bx = 31 + Math.cos(a) * 9;
    const by = cy + Math.sin(a) * 9;
    const tx = 31 + Math.cos(a) * (i % 2 === 0 ? 15 : 13);
    const ty = cy + Math.sin(a) * (i % 2 === 0 ? 15 : 13);
    const nx = -Math.sin(a) * 2.2;
    const ny = Math.cos(a) * 2.2;
    poly(g, [[bx + nx, by + ny], [tx, ty], [bx - nx, by - ny]], p.body);
  }
  // The mouth: a ring, not a line. A pup that blows rings has a round mouth.
  ellipse(g, 39, cy + 2, 5, 4, p.dark);
  ellipse(g, 39, cy + 2, 2, 2, mix(p.dark, INK, 0.6));
  rect(g, 37, cy + 1, 5, 1, p.body);
  // Eyes: two, above the mouth, each under its own brow.
  rect(g, 34, cy - 6, 2, 2, p.belly);
  rect(g, 39, cy - 7, 2, 2, p.belly);
  rect(g, 33, cy - 8, 4, 1, INK);
  rect(g, 38, cy - 9, 4, 1, INK);
  // Four stub legs, rooted 3 px inside the belly.
  rect(g, 26, cy + 7, 3, ground - cy - 7, p.dark);
  rect(g, 32, cy + 7, 3, ground - cy - 7, p.dark);
  rect(g, 37, cy + 7, 3, ground - cy - 6, p.dark);
  // No floating bubble. It was drawn one pixel clear of the rim, and the hurt warp pulled it
  // free: two masses on f2 and f6. A ring mouth already says this animal blows rings. */

  ctx.geo = { cx: 31, cy, rx: 11, ry: 11, hx: 34, hy: cy - 6, hr: 6, legTop: cy + 7, ground };
}

function frothfinSpan(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  // Body: twice as long as it is tall, the mass low and level.
  ellipse(g, 28, cy + 1, 15, 7, p.body);
  // Head: a broad flat wedge at the front, no neck.
  poly(g, [[40, cy - 4], [49, cy - 5], [52, cy - 1], [48, cy + 3], [39, cy + 3]], p.body);
  ellipse(g, 30, cy - 1, 9, 5, mix(p.body, p.belly, 0.3));
  // Tail: a short flat flipper off the back, held level.
  poly(g, [[15, cy + 1], [7, cy - 3], [6, cy + 1], [14, cy + 5]], p.body);
  // The ice weights: six tufts hanging below the belly and jaw, 4 px bases, 5-6 px long.
  // The tufts hang in pairs between the legs and are pale, 3-4 px long on a 6 px base: the
  // first cut were mid-blue and pointed, and they read as six extra legs.
  for (const [x, len] of [
    [19, 4],
    [25, 4],
    [31, 4],
    [37, 3],
    [43, 3],
  ] as [number, number][]) {
    poly(g, [[x - 3, cy + 4], [x, cy + 4 + len], [x + 3, cy + 4]], mix(p.belly, p.body, 0.25));
  }
  // Mouth: a plain line, small, because the mouth is no longer the point of the animal.
  rect(g, 47, cy, 4, 1, INK);
  // Eyes: two, on the flat head, each with its own brow.
  rect(g, 43, cy - 4, 2, 2, p.belly);
  rect(g, 47, cy - 4, 2, 2, p.belly);
  rect(g, 42, cy - 6, 4, 1, INK);
  rect(g, 46, cy - 6, 4, 1, INK);
  // Four short legs under the body, 3 px wide, rooted inside.
  rect(g, 22, cy + 4, 3, ground - cy - 4, p.dark);
  rect(g, 28, cy + 5, 3, ground - cy - 5, p.dark);
  rect(g, 34, cy + 4, 3, ground - cy - 4, p.dark);
  rect(g, 39, cy + 3, 3, ground - cy - 3, p.dark);
  void frame;
  ctx.geo = { cx: 30, cy, rx: 16, ry: 8, hx: 46, hy: cy - 4, hr: 6, legTop: cy + 4, ground };
}

function brinemawFront(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const breathe = bob === 0 ? 0 : 1;
  // The mass: broad and shoulder-high, with the front face flat.
  poly(g, [[14, ground - 10], [17, ground - 32], [28, ground - 37 - breathe], [45, ground - 34 - breathe], [49, ground - 24], [48, ground - 6], [16, ground - 6]], p.body);
  ellipse(g, 26, ground - 22, 11, 10, p.body);
  // The mouth: the whole front plane, a dark trapezoid with two flat teeth.
  poly(g, [[36, ground - 28], [48, ground - 25], [47, ground - 12], [35, ground - 14]], mix(p.dark, INK, 0.45));
  poly(g, [[38, ground - 26], [46, ground - 24], [46, ground - 20], [37, ground - 21]], p.dark);
  rect(g, 39, ground - 26, 3, 3, p.belly);
  rect(g, 44, ground - 25, 3, 3, p.belly);
  // Freezing spray: three shards that START inside the mouth and leave it, 2 px thick and
  // 5-7 px long. The first version began outside the jaw and read as a column of dashes —
  // and a detached spray is a second mass on every frame, which the motion audit counts.
  for (const [x, y, dx, dy] of [
    [43, ground - 22, 6, -5],
    [45, ground - 18, 7, -2],
    [42, ground - 24, 4, -5],
  ] as [number, number, number, number][]) {
    thickLine(g, x, y, x + dx, y + dy, 2, mix(p.belly, p.body, 0.2));
    put(g, x + dx, y + dy, p.belly);
  }
  // Eyes: two, high on the front face, each with its own brow.
  rect(g, 30, ground - 31, 2, 3, p.belly);
  rect(g, 36, ground - 30, 2, 3, p.belly);
  rect(g, 29, ground - 33, 4, 1, INK);
  rect(g, 35, ground - 32, 4, 1, INK);
  // Legs: two thick 5 px columns, rooted inside the mass.
  rect(g, 20, ground - 10, 5, 10, p.dark);
  rect(g, 37, ground - 10, 5, 10, p.dark);
  // Ice fringe along the back, four short shards.
  for (const [x, h] of [
    [19, 5],
    [26, 6],
    [33, 5],
    [40, 4],
  ] as [number, number][]) {
    poly(g, [[x, ground - 33], [x + 2, ground - 33 - h], [x + 4, ground - 32]], mix(p.body, p.belly, 0.5));
  }
  void frame;
  ctx.geo = { cx: 30, cy: ground - 22, rx: 17, ry: 15, hx: 32, hy: ground - 30, hr: 7, legTop: ground - 10, ground };
}

/**
 * Monolith (Stone, biped) — 0.76.32.
 *
 * Silhouette statement, from the note "a knee-high stone that grew up. It counts the years
 * in the rings the quarry left across its back": **a squared standing slab** — one block,
 * flat vertical faces, the corner visible as a change of tone down the front-right, no
 * taper and no neck. The rings are cuttings across the back.
 *
 * The cousin it must not look like is Rimecolossus: this is narrow and vertical with all
 * its width at the base, that one is wide at the shoulders and tapers down.
 */
function monolithBlock(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 62;
  const top = ground - 42;
  const lift = frame === 3 || frame === 6 ? 1 : 0;
  // The block: 16 wide, 42 tall, dead vertical. The face is lit, the side is not.
  rect(g, 26, top + lift, 12, 42 - lift, p.body);
  rect(g, 38, top + lift, 5, 42 - lift, p.dark);
  // The corner: one lit pixel column where the two faces meet, so the block reads as solid.
  rect(g, 37, top + lift, 1, 42 - lift, lighten(p.body, 0.3));
  // The capstone: a full-width course across the top, wider than the block by a pixel each
  // side, so the top of the figure is a deliberate stone and not a bare cut.
  rect(g, 25, top + lift, 18, 3, mix(p.body, p.light, 0.5));
  rect(g, 27, top + 3 + lift, 15, 1, mix(p.body, p.light, 0.2));
  // The quarry rings: four cuttings across the dark back face, 1 px each, not touching the
  // face edge — they are the years, and they are the only break in a flat plane.
  for (let i = 0; i < 4; i++) {
    rect(g, 38, top + 8 + i * 7, 4, 1, mix(p.dark, INK, 0.45));
    put(g, 37, top + 8 + i * 7, mix(p.dark, INK, 0.45));
  }
  // Eyes: two, low on the face, each under its own brow. Never one bar.
  rect(g, 29, ground - 32 + lift, 2, 3, p.belly);
  rect(g, 34, ground - 32 + lift, 2, 3, p.belly);
  rect(g, 28, ground - 34 + lift, 4, 1, INK);
  rect(g, 33, ground - 34 + lift, 4, 1, INK);
  // A chipped corner, 2 px, cut into the lit corner only.
  rect(g, 27, ground - 3, 2, 2, p.dark);
  ctx.geo = { cx: 33, cy: ground - 22, rx: 9, ry: 20, hx: 33, hy: ground - 30, hr: 6, legTop: ground - 6, ground };
}

/**
 * Rimecolossus (Frost, biped) — 0.76.32.
 *
 * Silhouette statement, from "a wall of blue ice with arms. It builds cairns and then
 * stands in them for a season": **a bulk with shoulders** — 38 wide across the top, tapering
 * to 26 at the base, the shoulders breaking the outline, ice grown on the shoulders and
 * down the back, and short heavy arms.
 *
 * The axis of mass is the opposite of the Monolith's: this is a trapezoid standing on its
 * wide edge, that is a column standing on its narrow one.
 */
function rimeBulk(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 62;
  const sway = frame === 3 || frame === 6 ? 1 : 0;
  const top = ground - 34;
  // The bulk: a trapezoid, widest at the shoulder line, tapering down to the hips.
  poly(g, [[17, top + 6], [21, top], [43, top], [47, top + 6], [43, ground - 8], [21, ground - 8]], p.body);
  // The shoulders: two squared caps that break the outline above the arms.
  rect(g, 15, top + 3, 7, 5, mix(p.body, p.light, 0.35));
  rect(g, 42, top + 3, 7, 5, mix(p.body, p.light, 0.35));
  // Arms: short and heavy, hanging clear of the body at the front edge.
  poly(g, [[15, top + 8], [11, top + 11], [12, ground - 12], [17, ground - 13]], p.dark);
  poly(g, [[47, top + 8], [51, top + 11], [50, ground - 12], [45, ground - 13]], p.dark);
  // The head: a small block rising above the shoulder line, so the top is a stack and not a
  // flat ridge. No neck; it sits straight on the shoulder course.
  rect(g, 28, top - 6, 10, 8, mix(p.body, p.light, 0.55));
  // Ice on the shoulders and back: four shards, 4 px bases, breaking the outline upward.
  for (const [x, y, h, w] of [
    [18, top + 3, 5, 5],
    [24, top + 1, 7, 6],
    [41, top + 1, 6, 5],
    [46, top + 4, 4, 5],
  ] as [number, number, number, number][]) {
    poly(g, [[x, y], [x + w / 2, y - h], [x + w, y]], mix(p.body, p.belly, 0.5));
    put(g, Math.round(x + w / 2), y - h + 1, lighten(p.belly, 0.3));
  }
  // Melt-lines down the front, two, so the bulk is ice and not a slab.
  rect(g, 25, top + 10, 1, 14, mix(p.body, p.light, 0.4));
  rect(g, 36, top + 16, 1, 10, mix(p.body, p.light, 0.4));
  // Eyes: two, set wide on the head block, each with its own brow.
  rect(g, 31, top - 2, 2, 2, p.belly);
  rect(g, 35, top - 2, 2, 2, p.belly);
  rect(g, 30, top - 4, 3, 1, INK);
  rect(g, 35, top - 4, 3, 1, INK);
  // Feet: 5 px blocks, rooted 3 px inside the hips.
  rect(g, 21, ground - 10, 6, 10, p.dark);
  rect(g, 37, ground - 10, 6, 10, p.dark);
  void sway;
  ctx.geo = { cx: 32, cy: top + 14, rx: 19, ry: 16, hx: 34, hy: top - 2, hr: 6, legTop: ground - 8, ground };
}

/**
 * Obsidrake (Stone, quad) — 0.76.32.
 *
 * Silhouette statement, from "its scales cut glass. Its temper cuts faster": **a wedge of
 * black shards** — low, narrow, every edge a straight line, a ridge of triangular plates
 * along the back and a wedge head with no muzzle round-off.
 *
 * Against Capacitoad, its 0.873 partner: no curve survives anywhere in this one, and its
 * mass sits in the middle of four thin legs rather than spread on the ground.
 */
function obsidShard(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 15 + bob;
  // Body: a wedge, deep at the shoulder, thin at the hip.
  poly(g, [[20, cy + 3], [26, cy - 4], [40, cy - 5], [47, cy], [45, cy + 6], [22, cy + 7]], p.body);
  // Head: a narrow wedge, jaw line straight, no snout ball.
  poly(g, [[45, cy - 4], [55, cy - 6], [58, cy - 2], [52, cy + 3], [45, cy + 2]], p.body);
  poly(g, [[46, cy + 2], [54, cy + 1], [52, cy + 3], [46, cy + 4]], p.dark);
  // Dorsal plates: five triangles, 4 px bases, 6-8 px tall, leaning back.
  for (let i = 0; i < 5; i++) {
    const x = 24 + i * 5;
    const y = i < 2 ? cy - 3 : i < 4 ? cy - 5 : cy - 4;
    const h = i === 2 ? 8 : i === 1 || i === 3 ? 7 : 6;
    poly(g, [[x, y], [x + 2, y - h], [x + 4, y]], mix(p.body, p.dark, 0.35));
  }
  // Tail: a long shard, straight, off the hip.
  poly(g, [[22, cy + 1], [10, cy + 6], [9, cy + 9], [21, cy + 6]], p.body);
  // Legs: four, 2-3 px wide, angular, rooted three pixels inside the belly.
  for (const [x, w] of [
    [25, 2],
    [30, 2],
    [39, 2],
    [43, 2],
  ] as [number, number][]) {
    poly(g, [[x, cy + 4], [x + w, cy + 4], [x + w + 1, ground], [x - 1, ground]], p.dark);
  }
  // Claws: three pixels of flint at the front feet.
  put(g, 45, ground - 1, p.accent);
  put(g, 41, ground - 1, p.accent);
  // Eye: one slit, low and forward, with a brow over it.
  rect(g, 50, cy - 3, 3, 1, p.accent2);
  rect(g, 49, cy - 5, 5, 1, INK);
  // Glass cut: one pale scratch, diagonal, so it is a cut and not a patch.
  thickLine(g, 28, cy + 1, 34, cy - 1, 1, mix(p.body, p.belly, 0.3));
  void frame;
  ctx.geo = { cx: 34, cy: cy - 2, rx: 14, ry: 10, hx: 52, hy: cy - 3, hr: 5, legTop: cy + 6, ground };
}

/**
 * Capacitoad (Volt, quad) — 0.76.32.
 *
 * Silhouette statement, from "stores a whole summer storm in its cheeks": **a squat wide
 * toad whose two cheek sacs are the widest part of it** — the head is a pair of domes, the
 * body sags between braced forelegs and folded hind legs, and the silhouette is a lens, not
 * a wedge.
 *
 * This is the curve to the Obsidrake's straight line, and the low sprawl to its tall stance.
 */
function toadSacs(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const swell = bob === 0 ? 0 : bob > 0 ? 1 : 0;
  const cy = ground - 11;
  // Haunches: two folded hind legs, the widest thing at the back.
  ellipse(g, 20, cy + 1, 10, 8, p.body);
  ellipse(g, 23, cy + 4, 7, 5, p.dark);
  // Body: a low lens between the haunches and the head.
  ellipse(g, 32, cy + 1, 13, 8, p.body);
  // Cheeks: the two sacs, both at the front and both above the mouth line, so the head is a
  // pair of humps. The far one is 2 px higher to give the 3/4 view.
  poly(g, [[26, cy - 2], [34, cy - 6], [44, cy - 3], [46, cy + 2], [30, cy + 3]], p.body);
  ellipse(g, 34, cy - 5, 6, 6 + swell, p.body);
  ellipse(g, 45, cy - 3, 7, 7 + swell, p.body);
  // A flat crown across both sacs: two humps under one flat top.
  rect(g, 27, cy - 11 - swell, 23, 2, mix(p.body, p.light, 0.35));
  // One pixel of groove between the sacs, or the pair reads as a single bump at 1x.
  rect(g, 39, cy - 8 - swell, 1, 6 + swell, mix(p.dark, p.body, 0.45));
  ellipse(g, 34, cy - 6, 3, 4, mix(p.body, p.belly, 0.4));
  ellipse(g, 45, cy - 4, 4, 4, mix(p.body, p.belly, 0.4));
  // Belly: pale, close to the ground.
  ellipse(g, 34, cy + 6, 9, 3, mix(p.belly, p.body, 0.25));
  // Mouth: one straight line between the sacs, and two nostril pixels above it.
  rect(g, 38, cy + 2, 6, 1, INK);
  put(g, 40, cy, INK);
  put(g, 44, cy, INK);
  // Eyes: one on top of each sac, each with its own brow.
  rect(g, 32, cy - 9, 2, 2, p.belly);
  rect(g, 44, cy - 7, 2, 2, p.belly);
  rect(g, 31, cy - 11, 4, 1, INK);
  rect(g, 43, cy - 9, 4, 1, INK);
  // Forelegs: braced straight down, two, wide apart.
  rect(g, 36, cy + 4, 3, ground - cy - 4, p.dark);
  rect(g, 44, cy + 3, 3, ground - cy - 3, p.dark);
  // Spark ticks: two, off the cheek, 2 px wide so they survive the down-sample.
  if (frame % 2 === 0) {
    // Two short bolts off the near sac, rooted in it and only 4 px long.
    thickLine(g, 49, cy - 8, 52, cy - 10, 2, p.accent);
    thickLine(g, 52, cy - 10, 55, cy - 9, 2, p.accent);
    thickLine(g, 36, cy - 11, 33, cy - 13, 2, p.accent);
    thickLine(g, 33, cy - 13, 31, cy - 12, 2, p.accent);
  }
  ctx.geo = { cx: 33, cy: cy - 1, rx: 15, ry: 9, hx: 37, hy: cy - 6, hr: 8, legTop: cy + 4, ground };
}

/**
 * Cobbleknight (Stone + Gloom, biped) — 0.76.32.
 *
 * Silhouette statement, from "stands so still that moss mistakes it for a wall — which is
 * the point": **a wall that walks** — three courses of squared blocks, the shoulder course
 * the widest, a head block flush with it and no neck, moss on the cap, and block arms that
 * hang without joints.
 *
 * Against Iciknight, its 0.873 partner: this one is wider than it is tall with every edge
 * horizontal, that one is taller than it is wide with a diagonal in it.
 */
function wallKnight(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 61;
  const shift = 0; // A wall does not sway sideways; the width test caught 3 px of travel.
  // Course 1: the base, 26 wide, one brick proud on the left.
  rect(g, 18, ground - 10, 26, 10, p.body);
  rect(g, 16, ground - 9, 3, 9, p.dark);
  // Course 2: 22 wide, set back one pixel each side, so each course shows its own edge.
  rect(g, 20, ground - 21, 22, 11, p.body);
  rect(g, 20, ground - 12, 22, 1, mix(p.dark, INK, 0.4));
  // Course 3: the shoulders, the widest course, 30 wide.
  rect(g, 17 + shift, ground - 28, 30, 7, p.body);
  rect(g, 17 + shift, ground - 22, 30, 1, mix(p.dark, INK, 0.4));
  // The head block: flush with the shoulders, no neck, 12 wide.
  rect(g, 26 + shift, ground - 36, 12, 8, mix(p.body, p.light, 0.3));
  // Arms: two blocks, squared, with a single seam at the elbow.
  rect(g, 13 + shift, ground - 26, 5, 12, p.dark);
  rect(g, 46 + shift, ground - 26, 5, 12, p.dark);
  rect(g, 13 + shift, ground - 17, 6, 1, mix(p.dark, INK, 0.4));
  rect(g, 45 + shift, ground - 17, 6, 1, mix(p.dark, INK, 0.4));
  // Moss: four tufts on the cap and one on the shoulder, 4 px bases, breaking the outline.
  for (const [x, y] of [
    [22, ground - 28],
    [35, ground - 28],
    [43, ground - 27],
    [28, ground - 36],
    [34, ground - 36],
  ] as [number, number][]) {
    const lift = frame === 3 || frame === 6 ? 1 : 0;
    poly(g, [[x, y], [x + 2, y - 4 - lift], [x + 4, y]], mix(p.body, p.accent2, 0.5));
  }
  // Eyes: two dark slots in the head block, each under its own brow of shadow.
  rect(g, 29 + shift, ground - 33, 2, 2, p.belly);
  rect(g, 34 + shift, ground - 33, 2, 2, p.belly);
  rect(g, 28 + shift, ground - 35, 4, 1, INK);
  rect(g, 33 + shift, ground - 35, 4, 1, INK);
  // Brick seams: three vertical joints on the base course, so it is masonry.
  rect(g, 25, ground - 9, 1, 8, mix(p.dark, INK, 0.3));
  rect(g, 33, ground - 9, 1, 8, mix(p.dark, INK, 0.3));
  rect(g, 40, ground - 9, 1, 8, mix(p.dark, INK, 0.3));
  ctx.geo = { cx: 32, cy: ground - 18, rx: 16, ry: 18, hx: 32, hy: ground - 32, hr: 7, legTop: ground - 16, ground };
}

/**
 * Iciknight (Frost + Stone, biped) — 0.76.32.
 *
 * Silhouette statement, from "a tall knight of blue ice with a meltwater sword and a helm
 * that never quite fits": **a thin tall knight** — a narrow shaft of torso on two long thin
 * legs, a helm cube too wide for the shoulders, and one straight blade held down at a
 * diagonal. The diagonal is the point: it is the only line in the dex's block figures that
 * is neither horizontal nor vertical.
 *
 * Against Cobbleknight: taller than wide, one diagonal, thin limbs against its wide slabs.
 */
function iciknightThin(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 62;
  const shift = frame === 3 || frame === 6 ? 1 : 0;
  // Legs: two thin 3 px shafts from the hips to the ground.
  rect(g, 27, ground - 22, 3, 22, p.dark);
  rect(g, 33, ground - 22, 3, 22, p.dark);
  // Feet: 4 px blocks, rooted into the shaft.
  rect(g, 25, ground - 4, 6, 4, p.dark);
  rect(g, 32, ground - 3, 6, 3, p.dark);
  // Torso: a narrow shaft, 8 wide, with a cuirass plate and a skirt of two panels.
  rect(g, 27, ground - 36, 8, 15, p.body);
  poly(g, [[25, ground - 22], [37, ground - 22], [36, ground - 17], [26, ground - 17]], p.body);
  rect(g, 28, ground - 30, 1, 8, mix(p.body, p.light, 0.45));
  // Shoulders: two small pauldrons, 4 px, just breaking the shaft.
  rect(g, 23, ground - 36, 5, 4, mix(p.body, p.light, 0.3));
  rect(g, 34, ground - 36, 5, 4, mix(p.body, p.light, 0.3));
  // The helm: a cube clearly too wide for the shoulders, 14 wide against the torso's 8, with
  // a full brim across the top. The brim is what makes the oversize read as a helm.
  rect(g, 24, ground - 48, 14, 11, mix(p.body, p.light, 0.45));
  rect(g, 21, ground - 49, 20, 3, mix(p.body, p.light, 0.25));
  rect(g, 24, ground - 46, 14, 1, p.belly);
  // The visor slit: one 6 px bar, and a mouth grille under it.
  rect(g, 27, ground - 44, 8, 2, INK);
  rect(g, 28, ground - 41, 6, 1, mix(p.dark, INK, 0.4));
  // The blade: a straight diagonal from the hand down and forward, 2 px thick.
  rect(g, 38, ground - 32, 3, 4, p.belly);
  thickLine(g, 40, ground - 29, 50, ground - 14, 2, p.belly);
  thickLine(g, 40, ground - 29, 46, ground - 20, 1, lighten(p.belly, 0.35));
  rect(g, 37, ground - 33, 6, 1, p.dark);
  // Free arm: one thin shaft, hanging.
  rect(g, 24, ground - 32, 2, 11, p.dark);
  // Frost flakes: three, off the joints, 3 px so they read.
  if (frame % 2 === 0) {
    put(g, 22, ground - 45, p.belly);
    put(g, 40, ground - 44, p.belly);
    put(g, 31, ground - 20, p.belly);
  }
  void shift;
  ctx.geo = { cx: 30, cy: ground - 30, rx: 7, ry: 15, hx: 30, hy: ground - 43, hr: 7, legTop: ground - 20, ground };
}

/**
 * Depthlamp, drawn on its own (0.76.31).
 *
 * Note: "carries its own lantern, and its own small darkness." The envelope is a low
 * body with the weight *high and to one side* — a lantern held up on a stalk — and a
 * ragged dark hem below. The 0.896 pair it was in came from both creatures being a
 * generic blob; a blob with a lantern held overhead cannot be a dynamo.
 */
function depthLamp(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 14 + bob;
  const swing = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 1);
  // Body: a low bell, wider than tall.
  ellipse(g, 32, cy, 14, 9, p.dark);
  ellipse(g, 30, cy - 3, 10, 6, mix(p.dark, p.body, 0.4));
  // Tentacle hem: four short rags under the bell, so the base is not a smooth curve.
  for (let i = 0; i < 4; i++) {
    const x = 22 + i * 6;
    poly(g, [[x, cy + 6], [x - 1, ground - 2], [x + 3, ground - 4], [x + 4, cy + 6]], p.dark);
  }
  // The lantern stalk: up and to the right, the highest and brightest thing here.
  poly(g, [[40, cy - 4], [48 + swing, cy - 16], [50 + swing, cy - 15], [42, cy - 1]], p.body);
  // The lantern: a pale globe with a dark cap and a hook.
  ellipse(g, 50 + swing, cy - 20, 5, 5, p.belly);
  ellipse(g, 50 + swing, cy - 21, 3, 3, lighten(p.belly, 0.45));
  rect(g, 48 + swing, cy - 26, 5, 2, p.dark);
  rect(g, 49 + swing, cy - 27, 3, 1, p.accent);
  // Its own small darkness: a dark patch of water under the bell, kept off the ink.
  rect(g, 20, ground - 3, 26, 2, mix(p.dark, INK, 0.5));
  // Eye, on the bell under the stalk side.
  rect(g, 36, cy - 4, 2, 2, lighten(p.belly, 0.4));
  rect(g, 35, cy - 5, 4, 1, INK);
  ctx.geo = { cx: 32, cy, rx: 14, ry: 9, hx: 36, hy: cy - 3, hr: 5, legTop: cy + 8, ground };
}

/**
 * Dynamo, drawn on its own (0.76.31).
 *
 * Note: "spins for no reason and lights the entire street." The envelope is a compact
 * core — small, dense, round — with energy breaking the outline in six directions. It is
 * the opposite of the lamp: no carried weight, no top-sided mass, and its bulk is a
 * quarter of the lamp's.
 */
function dynamoCore(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  const spin = frame % 2 === 0 ? 1 : 0;
  // The core: small and dense.
  ellipse(g, 36, cy, 8, 8, p.body);
  ellipse(g, 36, cy - 1, 5, 5, p.light);
  put(g, 35, cy - 2, lighten(p.belly, 0.4));
  // A base ring, so it reads as mounted and spinning rather than floating.
  ellipse(g, 36, ground - 3, 8, 2, p.dark);
  // Bolts: six zigzags out of the core, of two lengths, all breaking the outline.
  // Bolts: two-pixel-thick zigzags with a 3 px base. The first attempt drew them one
  // pixel wide and they vanished at 1x — the same lesson as the spikes: an ornament is
  // as wide as its base. Each bolt is three segments with two kinks.
  for (const [dx, dy, len] of [
    [1, -1, 12],
    [-1, -0.4, 10],
    [1, 0.5, 9],
    [-0.7, 1, 7],
    [0.2, -1, 9],
    [-0.3, 0.2, 6],
  ] as [number, number, number][]) {
    const mag = Math.hypot(dx, dy) || 1;
    const ux = dx / mag;
    const uy = dy / mag;
    const px = -uy;
    const py = ux;
    let x = 36 + ux * 6;
    let y = cy + uy * 6;
    for (let seg = 0; seg < 3; seg++) {
      const step = len / 3;
      const nx = x + ux * step + px * (seg % 2 === 1 ? 2 : -2);
      const ny = y + uy * step + py * (seg % 2 === 1 ? 2 : -2);
      thickLine(g, x, y, nx, ny, 2, seg === 2 ? p.accent : mix(p.accent, p.body, 0.3));
      x = nx;
      y = ny;
    }
    put(g, Math.round(x), Math.round(y), lighten(p.belly, 0.3));
  }
  if (spin !== 0) put(g, 36, cy - 9, p.belly);
  ctx.geo = { cx: 36, cy, rx: 8, ry: 8, hx: 36, hy: cy, hr: 5, legTop: ground - 4, ground };
}

/**
 * The Mossip line, finished (0.76.31).
 *
 * Growth rule: stage 2 is the cushion grown into a *basin* — the mass rises into a rim
 * and the middle drops into a hollow, which is what "its back grown into a shallow basin
 * of soil" means and what a scaled cushion cannot be. Stage 3 is a hill: the mound
 * becomes tall, a head separates at the front, and the tufts grow into plumes.
 */
function loamBasin(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 58;
  const cy = ground - 13 + bob;
  const ripple = frame === 2 || frame === 5 ? 1 : 0;
  // Silhouette: a bowl, not a mat. The rim is the highest thing and the middle is low.
  ellipse(g, 40, cy + 2, 20, 10, p.body);
  ellipse(g, 40, cy - 3, 15, 7, p.body);
  // The hollow, cut out of the top: this is the read that says "basin".
  ellipse(g, 39, cy - 4 - ripple, 11, 4, mix(p.dark, INK, 0.35));
  rect(g, 31, cy - 5 - ripple, 15, 1, p.dark);
  // The rim, thicker at the back.
  rect(g, 24, cy - 6, 12, 3, p.body);
  rect(g, 36, cy - 8, 8, 2, p.body);
  // Two root-feet under the bowl.
  rect(g, 33, ground - 6, 4, 6, p.dark);
  rect(g, 44, ground - 6, 4, 6, p.dark);
  ctx.geo = { cx: 40, cy: cy - 2, rx: 20, ry: 11, hx: 55, hy: cy, hr: 6, legTop: ground - 6, ground };
}

function mossHill(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 60;
  const sway = frame === 3 || frame === 6 ? 1 : 0;
  /*
   * Stage 3 is a hill with a head. The body is a tall mound — 44 wide, 34 tall, three
   * times the Mossip's height — and the head is a separate lobe at the front, above the
   * shoulder line, so this is not the cushion scaled up: it has a neck.
   */
  // The mound: a broad hill, steeper at the back.
  poly(g, [[20, ground - 4], [24, ground - 22], [32, ground - 32], [42, ground - 33], [50, ground - 24], [54, ground - 8], [54, ground - 2]], p.body);
  ellipse(g, 30, ground - 10, 14, 9, p.body);
  // The head: a rounded lobe off the front shoulder, on a short neck.
  ellipse(g, 51, ground - 26, 8, 7, p.body);
  poly(g, [[45, ground - 21], [53, ground - 22], [54, ground - 16], [45, ground - 15]], p.body);
  rect(g, 46, ground - 20, 3, 6, p.dark);
  // Plumes: ferns rooted on the crown, three fronds breaking the outline.
  for (const [x, y, dx] of [
    [28, ground - 30, -4],
    [34, ground - 34, 0],
    [40, ground - 32, 4],
  ] as [number, number, number][]) {
    poly(g, [[x - 1, y + 2], [x + dx, y - 8], [x + 2, y + 2]], p.body);
  }
  // Feet: two, under the front of the hill.
  rect(g, 44, ground - 6, 4, 6, p.dark);
  rect(g, 50, ground - 5, 4, 5, p.dark);
  void sway;
  ctx.geo = { cx: 36, cy: ground - 16, rx: 17, ry: 17, hx: 50, hy: ground - 24, hr: 8, legTop: ground - 6, ground };
}

/**
 * The Fluffin line, finished (0.76.31).
 *
 * Fluffin is a circle. Skyswoop is the same animal with its structure finished: the down
 * crest becomes a folded blade ridge and the small wings become a half-furled span that
 * is clearly wider than the body. Tempestrel spreads the span to the full frame.
 */
function swoopHawk(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 58;
  const cy = ground - 20 + bob;
  const fold = frame % 2 === 0 ? 0 : 1;
  // Silhouette: a bird with a wide, half-furled span — wings are the widest thing.
  // Far wing, folded above the body.
  poly(g, [[30, cy - 2], [22, cy - 16], [30, cy - 20], [38, cy - 6]], p.body);
  // Near wing, furled along the flank with a blade edge.
  poly(g, [[34, cy], [24, cy + 8], [20, cy + 2], [30, cy - 4]], p.body);
  // Body: a teardrop, chest forward, tail behind.
  ellipse(g, 38, cy, 9, 8, p.body);
  poly(g, [[31, cy + 2], [22, cy + 8], [26, cy + 11], [33, cy + 6]], p.accent2);
  // Head above the body, beak forward.
  ellipse(g, 46, cy - 9, 6, 5, p.body);
  poly(g, [[50, cy - 10], [56, cy - 8], [50, cy - 6]], p.accent);
  // Feet.
  rect(g, 36, ground - 7, 3, 7, p.dark);
  rect(g, 41, ground - 7, 3, 7, p.dark);
  void fold;
  ctx.geo = { cx: 38, cy, rx: 10, ry: 9, hx: 46, hy: cy - 9, hr: 6, legTop: ground - 7, ground };
}

function stormRaptor(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 56;
  const cy = ground - 22 + bob;
  const gust = frame === 2 || frame === 5 ? 2 : 0;
  /*
   * Stage 3: the span is the animal. Wings 30 px each side of a 14 px body, held out and
   * slightly down, every feather tip broken by ice. Nothing else in the roster is this
   * wide, which is what keeps it off Skyswoop and off Fluffin.
   */
  // Wings: two long tapered slabs, the trailing edge scalloped by primaries.
  poly(g, [[34, cy - 2], [14, cy - 12 - gust], [2, cy - 8 - gust], [10, cy + 2], [30, cy + 4]], p.body);
  poly(g, [[44, cy - 2], [60, cy - 14 - gust], [62, cy - 6 - gust], [54, cy + 6], [46, cy + 4]], p.body);
  // Primaries: five notches per side, so the trailing edge is feathered.
  for (let i = 0; i < 5; i++) {
    put(g, 12 + i * 4, cy + 2 - Math.round(i * 0.6), p.body);
    put(g, 58 - i * 3, cy + 3 - Math.round(i * 0.5), p.body);
  }
  // Body and tail.
  ellipse(g, 39, cy + 1, 8, 7, p.body);
  poly(g, [[33, cy + 4], [26, cy + 13], [31, cy + 15], [37, cy + 9]], p.accent2);
  poly(g, [[36, cy + 5], [32, cy + 15], [38, cy + 15], [40, cy + 9]], p.accent2);
  // Head, low between the shoulders, and a hooked beak.
  ellipse(g, 43, cy - 8, 7, 6, p.body);
  poly(g, [[49, cy - 9], [57, cy - 7], [49, cy - 5]], p.accent);
  // Rimed tips at the wing ends.
  put(g, 3, cy - 8 - gust, p.belly);
  put(g, 61, cy - 7 - gust, p.belly);
  ctx.geo = { cx: 39, cy, rx: 12, ry: 9, hx: 44, hy: cy - 6, hr: 6, legTop: ground - 4, ground };
}

/**
 * The Chirpet line, finished (0.76.31).
 *
 * Chirpet is a teardrop with the head above it. Warblewing is that bird with its flight
 * feathers grown: one wing permanently half-open, a longer body, a tail with mass.
 * Songstorm is a heron — long neck, long legs, a plume ridge along the back.
 */
function warbleBird(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const bobY = bob + (frame === 2 || frame === 5 ? 1 : 0);
  const cy = ground - 16 + bobY;
  const hy = ground - 30 + bobY;
  // Silhouette: body longer than tall, one wing held out to the side, tail with mass.
  // The half-open wing is the read that separates it from Chirpet at a glance.
  poly(g, [[34, cy - 4], [18, cy - 10], [16, cy - 3], [30, cy + 2], [36, cy + 1]], p.body);
  poly(g, [[32, cy + 2], [16, cy + 6], [20, cy + 10], [34, cy + 7]], p.accent2);
  // Body: longer than Chirpet's teardrop.
  ellipse(g, 38, cy, 11, 8, p.body);
  // Tail: three feathers with mass, stepped.
  poly(g, [[34, cy + 1], [16, cy + 1], [24, cy + 5], [36, cy + 4]], p.accent2);
  // Neck and head.
  rect(g, 43, hy + 2, 5, cy - hy + 3, p.body);
  ellipse(g, 45, hy + 1, 6, 6, p.body);
  poly(g, [[51, hy - 1], [57, hy + 2], [51, hy + 4]], p.accent);
  // Legs.
  rect(g, 35, cy + 5, 3, ground - cy - 5, p.dark);
  rect(g, 40, cy + 5, 3, ground - cy - 5, p.dark);
  poly(g, [[33, ground], [38, ground], [36, ground - 3]], p.dark);
  poly(g, [[40, ground], [45, ground], [43, ground - 3]], p.dark);
  ctx.geo = { cx: 38, cy, rx: 11, ry: 8, hx: 46, hy, hr: 6, legTop: ground - 8, ground };
}

function songStorm(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const bobY = bob + (frame === 3 || frame === 4 ? 1 : 0);
  const cy = ground - 22 + bobY;
  const hy = ground - 42 + bobY;
  /*
   * Stage 3: a heron. 44 px tall, most of it neck and legs, a long wedge beak, and a
   * plume ridge along the back standing up. Tall and thin against Tempestrel's wide —
   * the two stage-3 birds are at right angles to each other.
   */
  // Legs: long, thin, with a knee break.
  rect(g, 32, ground - 16, 2, 16, p.dark);
  rect(g, 37, ground - 16, 2, 16, p.dark);
  poly(g, [[30, ground], [35, ground], [33, ground - 4]], p.dark);
  poly(g, [[35, ground], [40, ground], [38, ground - 4]], p.dark);
  // Body: a slim oval, tail feathers behind.
  ellipse(g, 34, cy, 10, 8, p.body);
  poly(g, [[26, cy], [15, cy - 4], [17, cy + 4]], p.accent2);
  // Neck: long and S-curved, the animal's whole character.
  poly(g, [[36, cy - 4], [40, cy - 10], [44, cy - 16], [42, cy - 20], [38, cy - 14], [34, cy - 6]], p.body);
  // Head and the long wedge beak.
  ellipse(g, 42, hy + 2, 5, 4, p.body);
  poly(g, [[46, hy + 1], [57, hy + 2], [46, hy + 4]], p.accent);
  // The plume ridge: five plumes standing up along the back, taller at the shoulder.
  for (let i = 0; i < 5; i++) {
    const x = 26 + i * 4;
    const h = 4 + (i === 2 || i === 3 ? 4 : 0);
    poly(g, [[x - 1, cy - 6], [x, cy - 6 - h], [x + 2, cy - 6]], p.belly);
  }
  ctx.geo = { cx: 34, cy, rx: 10, ry: 8, hx: 42, hy: hy + 2, hr: 5, legTop: ground - 16, ground };
}

/**
 * Fluffin, drawn on its own (0.76.30).
 *
 * The note: "a ball of down the size of a cabbage, wings too small to argue with, one
 * tuft of a tail." The envelope is a circle — the roundest thing in the game — with a
 * small face and nothing breaking the outline except two tiny feet and one tail tuft.
 * Every other bird in the roster has a wedge body or a wing; this one is a puff.
 */
function puffBird(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 16 + bob;
  const puff = frame === 2 || frame === 5 ? 1 : 0;
  const r = 12 + puff;
  // Two tiny feet, the only thing under the circle.
  rect(g, 35, ground - 4, 3, 4, p.dark);
  rect(g, 42, ground - 4, 3, 4, p.dark);
  // The puff itself.
  ellipse(g, 40, cy, r, r, p.body);
  ellipse(g, 40, cy - 2, r - 2, r - 3, p.body);
  // One tail tuft behind, breaking the circle by three pixels.
  poly(g, [[28, cy + 1], [21, cy - 3], [22, cy + 5]], p.accent2);
  // Down: a scalloped edge on the crown, which is what makes it read as feathers
  // rather than as a ball.
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.15 + i * 0.14);
    ellipse(g, Math.round(40 - Math.cos(a) * (r - 1)), Math.round(cy - Math.sin(a) * (r - 1)), 2, 2, p.body);
  }
  // Colour: lit crown, shaded underside, a pale bib under the face.
  ellipse(g, 38, cy - 4, 8, 6, mix(p.body, p.light, 0.35));
  rect(g, 30, cy + 6, 20, 3, mix(p.body, p.dark, 0.45));
  ellipse(g, 46, cy + 3, 5, 4, lighten(p.belly, 0.25));
  // Face: two eyes and a tiny beak, all inside the circle.
  rect(g, 44, cy - 2, 2, 2, lighten(p.belly, 0.4));
  rect(g, 48, cy - 2, 2, 2, lighten(p.belly, 0.4));
  rect(g, 43, cy - 3, 3, 1, p.dark);
  rect(g, 47, cy - 3, 3, 1, p.dark);
  poly(g, [[50, cy + 1], [55, cy + 3], [50, cy + 5]], p.accent);
  put(g, 54, cy + 3, INK);
  ctx.geo = { cx: 40, cy, rx: r, ry: r, hx: 47, hy: cy - 1, hr: 6, legTop: ground - 5, ground };
}

/**
 * Chirpet, drawn on its own (0.76.30).
 *
 * The note: "a stub-tailed squab no bigger than a fist, all gape and no neck." So: a
 * small body, a head held *above* it on a short neck (the one bird in the trio with a
 * visible separation), a wedge beak pointing forward and a tail that breaks the
 * outline behind. It is the only one of the three with an open gap between head and
 * body, which is what keeps it away from Fluffin's puff.
 */
function chirpBird(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const bobY = bob + (frame === 3 || frame === 4 ? 1 : 0);
  const cy = ground - 13 + bobY;
  const hy = ground - 26 + bobY;
  // Legs and feet.
  rect(g, 36, ground - 6, 2, 6, p.dark);
  rect(g, 41, ground - 6, 2, 6, p.dark);
  poly(g, [[34, ground], [38, ground], [37, ground - 2]], p.dark);
  poly(g, [[40, ground], [44, ground], [43, ground - 2]], p.dark);
  // Tail: three feathers breaking the outline behind the body.
  poly(g, [[31, cy - 1], [20, cy - 6], [23, cy + 1]], p.accent2);
  poly(g, [[31, cy + 1], [19, cy + 2], [24, cy + 5]], p.accent2);
  // Body: a small teardrop, chest forward.
  ellipse(g, 38, cy, 9, 8, p.body);
  ellipse(g, 42, cy - 1, 7, 7, p.body);
  // Neck and head, held above the body — the gap a player can see.
  rect(g, 42, hy + 3, 5, cy - hy - 1, p.body);
  ellipse(g, 44, hy, 7, 6, p.body);
  // Beak: a wedge, the sharpest shape on the sprite.
  poly(g, [[50, hy], [57, hy + 2], [50, hy + 4]], p.accent);
  // Colour.
  ellipse(g, 38, cy + 4, 7, 4, mix(p.body, p.dark, 0.4));
  ellipse(g, 43, cy - 2, 5, 4, mix(p.body, p.light, 0.4));
  rect(g, 40, hy - 4, 8, 2, mix(p.body, p.light, 0.35));
  rect(g, 45, hy - 1, 2, 2, lighten(p.belly, 0.4));
  rect(g, 44, hy - 2, 3, 1, p.dark);
  rect(g, 49, hy - 2, 3, 1, p.dark);
  rect(g, 54, hy + 2, 2, 1, INK);
  ctx.geo = { cx: 38, cy, rx: 9, ry: 8, hx: 44, hy, hr: 7, legTop: ground - 6, ground };
}

/**
 * Thistlewick, drawn on its own (0.76.30).
 *
 * It shared the biped plan with everything else upright, and it has to stay away from
 * Stalkthorn, which is a column: three neat pads stacked, a few big thorns, a knobbed
 * head on top. This is the opposite envelope — a bush: as wide at the base as it is
 * tall, ragged all the way round, a dozen small thorns breaking the outline in every
 * direction, and the face set low in the tangle rather than carried above it.
 */
function thistleBush(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = ground - 15 + bob;
  const shiver = frame === 3 || frame === 4 ? 1 : 0;
  void shiver;
  /*
   * Silhouette first: a dome of tangle, 30 px wide at the base and 22 tall, made of
   * five overlapping lumps so the edge is never a smooth curve, with small thorns all
   * around it. Two root-legs under the middle. No head above the mass.
   */
  ellipse(g, 38, cy + 4, 14, 7, p.body);
  ellipse(g, 31, cy, 9, 8, p.body);
  ellipse(g, 45, cy - 1, 9, 9, p.body);
  ellipse(g, 38, cy - 6, 10, 7, p.body);
  ellipse(g, 34, cy + 1, 8, 7, p.body);
  // Thorns: a ring of them, angled outward, of two lengths so the edge is ragged.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const x = Math.round(38 + Math.cos(a) * 14);
    const y = Math.round(cy + Math.sin(a) * 11);
    const len = i % 2 === 0 ? 8 : 5;
    const tipX = Math.round(x + Math.cos(a) * len);
    const tipY = Math.round(y + Math.sin(a) * len);
    // A thistle spine: a broad base on the outline narrowing to a point, drawn wide
    // enough (4-5 px) that it survives the down-sample to 64.
    poly(
      g,
      [
        [Math.round(x - Math.sin(a) * 3), Math.round(y + Math.cos(a) * 3)],
        [tipX, tipY],
        [Math.round(x + Math.sin(a) * 3), Math.round(y - Math.cos(a) * 3)],
      ],
      p.body,
    );
    put(g, tipX, tipY - (Math.sin(a) > 0 ? 0 : 1), p.body);
  }
  // Root-legs: two, splayed, short — the bush sits on them, not above them.
  poly(g, [[31, ground - 10], [36, ground - 10], [33, ground], [27, ground]], p.dark);
  poly(g, [[40, ground - 10], [45, ground - 10], [49, ground], [42, ground]], p.dark);

  // Colour: grey thistle. Body in the mid tone, the lower half and the thorn bases in
  // the dark, tips pale — a grey-green knot rather than a green bush, so it does not
  // read as Mossip's cousin.
  ellipse(g, 38, cy + 4, 14, 7, p.body);
  ellipse(g, 31, cy, 9, 8, mix(p.body, p.dark, 0.25));
  ellipse(g, 45, cy - 1, 9, 9, p.body);
  ellipse(g, 38, cy - 6, 10, 7, mix(p.body, p.light, 0.22));
  ellipse(g, 34, cy + 1, 8, 7, p.body);
  rect(g, 26, cy + 8, 26, 3, mix(p.body, p.dark, 0.5));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const x = Math.round(38 + Math.cos(a) * 13);
    const y = Math.round(cy + Math.sin(a) * 10);
    put(g, x, y, mix(p.body, p.dark, 0.3));
  }
  // The face, low in the tangle: two lit pixels under a brow, and a dark mouth.
  rect(g, 42, cy + 1, 2, 2, lighten(p.belly, 0.35));
  rect(g, 46, cy + 1, 2, 2, lighten(p.belly, 0.35));
  rect(g, 41, cy, 3, 1, INK);
  rect(g, 45, cy, 3, 1, INK);
  put(g, 45, cy + 5, INK);
  ctx.geo = { cx: 38, cy, rx: 15, ry: 11, hx: 40, hy: cy + 1, hr: 6, legTop: ground - 10, ground };
}

/**
 * Mossip, drawn on its own (0.76.30).
 *
 * In the battle frame it was Spriglet's twin: a green mound with the same two bud
 * stems on top, at the same value. The note says "a palmful of wet moss with two
 * pinprick eyes and no other shape it will commit to", so the envelope is a cushion:
 * LOW and WIDE — wider than it is tall, the dome flattened across the top, no bud
 * stems at all, a texture of clumped tufts breaking the outline in four places, and
 * the face a small dark notch low on the front rather than two stems pointing up.
 */
function mossCushion(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 58;
  const cy = ground - 12 + bob;
  const breathe = frame === 2 || frame === 5 ? 1 : 0;
  /*
   * Silhouette first: a low flattened dome, 38 px wide and 22 tall, with clumps of
   * moss breaking the edge at four points around it. No stems, no ears, nothing
   * vertical — at 1x it is a mat with a face, which is what a moss cushion is.
   */
  ellipse(g, 40, cy + 3, 19, 9 + breathe, p.body);
  ellipse(g, 40, cy - 1, 15, 6 + breathe, p.body);
  // Flat top: the dome is worn down, not built up.
  rect(g, 30, cy - 6 - breathe, 20, 2, p.body);
  // Tufts: clumps that stand *proud of* the dome, so the edge is knotted rather than
  // smooth. Each is a lobe whose centre sits on the outline, plus a small bud root.
  for (const [x, y] of [
    [22, cy + 1],
    [29, cy - 7],
    [40, cy - 9],
    [50, cy - 8],
    [59, cy + 1],
    [55, cy + 6],
  ] as [number, number][]) {
    ellipse(g, x, y, 4, 3, p.body);
    put(g, x, y - 4, p.body);
    put(g, x + 1, y - 4, p.body);
  }
  // Snout: a low blunt wedge off the front, so the face is part of the silhouette.
  poly(g, [[52, cy + 4], [61, cy + 2], [62, cy + 6], [53, cy + 8]], p.body);
  // The mouth is a line inside the snout, not a cut through it: a cut this small is


  // Value: this is the deep moss, not the bright sprout. The mass takes the type's
  // dark tone and only the crown of the dome and the tuft tops take the mid, so at
  // 14 px in the world, Spriglet is a pale green and Mossip is a near-black-green mat.
  //
  // (Everything above was drawn in p.body for the silhouette pass; this repaints it.)
  const deep = mix(p.dark, INK, 0.3);
  const mossLit = mix(p.dark, p.body, 0.62);
  ellipse(g, 40, cy + 3, 19, 9 + breathe, deep);
  rect(g, 22, cy + 6, 36, 4, mix(deep, INK, 0.35));
  ellipse(g, 40, cy - 1, 15, 6 + breathe, mix(deep, mossLit, 0.22));
  rect(g, 30, cy - 6 - breathe, 20, 2, mix(deep, mossLit, 0.5));
  for (const [x, y] of [
    [22, cy + 1],
    [29, cy - 7],
    [40, cy - 9],
    [50, cy - 8],
    [59, cy + 1],
    [55, cy + 6],
  ] as [number, number][]) {
    ellipse(g, x, y, 4, 3, mix(deep, mossLit, 0.3));
    put(g, x, y - 4, mossLit);
    put(g, x + 1, y - 4, mossLit);
  }
  poly(g, [[52, cy + 4], [61, cy + 2], [62, cy + 6], [53, cy + 8]], mix(deep, mossLit, 0.45));

  // Wet moss: a scatter of pale flecks across the dome, densest on the lit side.
  for (const [x, y] of [
    [27, cy - 3],
    [33, cy - 1],
    [38, cy - 4],
    [45, cy - 2],
    [50, cy - 5],
    [30, cy + 3],
    [44, cy + 4],
  ] as [number, number][]) put(g, x, y, lighten(p.body, 0.25));
  // Face: the eyes sit low, in the snout, under a dark brow.
  rect(g, 54, cy + 2, 2, 2, lighten(p.belly, 0.35));
  rect(g, 58, cy + 2, 2, 2, lighten(p.belly, 0.35));
  rect(g, 53, cy + 1, 3, 1, INK);
  rect(g, 58, cy + 1, 3, 1, INK);
  rect(g, 55, cy + 5, 4, 1, INK);
  ctx.geo = { cx: 40, cy, rx: 19, ry: 10, hx: 52, hy: cy + 3, hr: 6, legTop: cy + 10, ground };
}

/**
 * Creepcap, drawn on its own (0.76.29).
 *
 * Its note was already right: "a short stalk under a cap the width of a dinner
 * plate, walking on two root-feet with its gills showing". The generic blob plan
 * drew every mushroom-ish creature as a round lump, which is the one shape a
 * mushroom is not. The envelope here is a wide flat plate on a short stalk: the cap
 * is the widest thing in the sprite by half again, and nothing else competes with it.
 */
function creepCap(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const lift = bob;
  const capY = 30 + lift;
  /*
   * Silhouette first: plate, stalk, feet. The cap overhangs the stalk by 14 px on
   * each side, so at 1x the animal is unambiguously a mushroom, and the two root-feet
   * under it are the only small thing in the drawing.
   */
  // Root-feet: two stubby roots with a gap between them.
  poly(g, [[32, ground - 9], [37, ground - 9], [36, ground], [30, ground]], p.dark);
  poly(g, [[41, ground - 9], [46, ground - 9], [48, ground], [42, ground]], p.dark);
  // Short stalk.
  rect(g, 34, capY + 3, 12, ground - 9 - (capY + 3), p.body);
  // Cap: a wide plate, domed a little at the crown and flared at the rim.
  ellipse(g, 40, capY, 21, 7, p.body);
  ellipse(g, 40, capY - 2, 16, 6, p.body);
  // A notch out of the rim, so the plate is not a perfect coin.
  poly(g, [[59, capY + 1], [56, capY + 4], [60, capY + 4]], null);

  // Cap: lit crown, dark rim, and two pale spots that stay inside the plate.
  rect(g, 28, capY - 5, 9, 2, p.light);
  rect(g, 41, capY - 7, 7, 1, p.light);
  ellipse(g, 52, capY + 1, 7, 2, darken(p.body, 0.2));
  put(g, 32, capY - 2, lighten(p.belly, 0.25));
  put(g, 46, capY - 4, lighten(p.belly, 0.25));
  // Gills: a pale band under the rim with dark blades in it. This is the one strip
  // the note asks for by name, so it runs the full width of the plate.
  rect(g, 26, capY + 5, 29, 2, mix(p.belly, p.light, 0.4));
  for (let x = 27; x < 55; x += 3) {
    put(g, x, capY + 5, p.dark);
    put(g, x + 1, capY + 6, mix(p.dark, p.body, 0.4));
  }
  // Stalk: pale, with a shadow on the right where the cap overhangs.
  rect(g, 34, capY + 7, 8, ground - 16 - capY, p.light);
  rect(g, 41, capY + 7, 3, ground - 16 - capY, mix(p.light, p.body, 0.5));
  // Eyes on the stalk, just under the gills: two lit pixels under a lid each.
  coldEye(ctx, 36, capY + 9);
  coldEye(ctx, 42, capY + 9);
  if (frame % 2 === 1) put(g, 46, capY + 12, p.accent);
  ctx.geo = {
    cx: 40,
    cy: capY,
    rx: 21,
    ry: 8,
    hx: 40,
    hy: capY - 2,
    hr: 12,
    legTop: ground - 9,
    ground,
  };
}

/**
 * Stalkthorn, drawn on its own (0.76.29).
 *
 * It shared the generic biped plan with Oakenby, and no combination of the shape
 * knobs separated them: bulk moves flanks, stance moves feet and neck slides the
 * head sideways, so both stayed the same squat creature at 0.905. Its note asks for
 * something else — "a waist-high bundle of grey thistle on two root-legs, every leaf
 * ending in a spike" — so it gets its own plan: a tall, narrow stack of thorn pads,
 * narrower than Oakenby's wide low stump at every height, with the head on top of
 * the stack rather than in front of it.
 */
function stalkThorn(ctx: Ctx): void {
  const { g, p, frame } = ctx;
  const ground = 62;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 1);
  /*
   * Silhouette first: a column. Two root-feet, a stack that narrows as it rises,
   * thorn tufts breaking the outline on both sides at three heights, and a small
   * knobbed head capping the stack. Nothing horizontal anywhere except the feet.
   */
  // Root-legs: two, splayed, with a gap a player can see through.
  poly(g, [[41, ground - 12], [44, ground - 12], [43, ground], [38, ground]], p.dark);
  poly(g, [[48, ground - 12], [51, ground - 12], [53, ground], [48, ground]], p.dark);
  // The stack: three pads, each narrower than the last, so the mass tapers upward.
  ellipse(g, 46, ground - 16, 9, 7, p.body);
  ellipse(g, 46, ground - 25, 7.5, 7, p.body);
  ellipse(g, 46, ground - 33, 6, 6, p.body);
  // Thorn tufts: diagonal spikes out of the pads, the widest thing above the feet.
  for (const [x, y, dir] of [
    [37, ground - 16, -1],
    [55, ground - 17, 1],
    [39, ground - 25, -1],
    [53, ground - 24, 1],
    [41, ground - 32, -1],
    [51, ground - 31, 1],
  ] as [number, number, number][]) {
    poly(
      g,
      [
        [x, y + 2],
        [x + dir * 4, y - 2],
        [x + dir * 2, y + 3],
      ],
      p.dark,
    );
  }
  // Crown: a small head at the top of the stack, with two anther buds.
  ellipse(g, 46 + sway, ground - 41, 5, 4, p.body);
  poly(g, [[45 + sway, ground - 45], [44 + sway, ground - 49], [47 + sway, ground - 46]], p.accent);
  poly(g, [[48 + sway, ground - 45], [50 + sway, ground - 49], [50 + sway, ground - 45]], p.accent);

  // Colour: grey thistle, with the pads stacked as plates and a dark seam where each
  // one overlaps the next. Thorns take the darkest tone and keep a pale tip, which is
  // what makes a bundle of spikes read as sharp rather than as fur.
  for (const [y, r] of [
    [ground - 16, 9],
    [ground - 25, 7.5],
    [ground - 33, 6],
  ] as [number, number][]) {
    rect(g, 46 - Math.round(r - 3), y - 1, Math.round((r - 3) * 2), 1, p.dark);
    rect(g, 46 - Math.round(r - 4), y - Math.round(r * 0.6), Math.round((r - 4) * 2), 1, p.light);
  }
  put(g, 42, ground - 21, lighten(p.belly, 0.2));
  put(g, 50, ground - 30, lighten(p.belly, 0.2));
  coldEye(ctx, 48 + sway, ground - 42);
  put(g, 44 + sway, ground - 39, p.dark);
  ctx.geo = {
    cx: 46,
    cy: ground - 24,
    rx: 8,
    ry: 16,
    hx: 46 + sway,
    hy: ground - 41,
    hr: 5,
    legTop: ground - 12,
    ground,
  };
}

/* --------------------------------------------------------- the boar line */

/**
 * A heavy-hoofed family. The shared `quadBoar` plan laid a mane over a barrel,
 * parked a head on the torso and mirrored two legs, so five species met on the
 * first routes all read as the same animal. This is a real beast: a deep chest
 * and a heavier shoulder than haunch, a back that slopes up to the withers, a
 * short thick neck carrying a head with a working jaw and a disc snout, four
 * stout legs with cloven hooves, and a thin tail. Tusks, bristle ridge and horn
 * root follow the species' type, so a water boar, a storm pup, a slate titan
 * and a voltmane share anatomy without sharing a silhouette.
 */

/** A stout leg with a knee break and a cloven hoof. */
function beastLeg(ctx: Ctx, x: number, y: number, w: number, h: number, far: boolean): void {
  const { g, p } = ctx;
  const upper = far ? darken(p.body, 0.22) : p.body;
  const lower = far ? darken(p.body, 0.34) : p.dark;
  const knee = Math.max(2, Math.round(h * 0.45));
  rect(g, x, y, w, knee, upper);
  rect(g, x + 1, y + knee, w - 2, h - knee, lower);
  rect(g, x, y, 1, h, far ? darken(p.body, 0.4) : lighten(p.body, 0.12));
  const fy = y + h;
  rect(g, x, fy, w, 3, far ? darken(p.belly, 0.28) : p.belly);
  put(g, x + Math.floor(w / 2), fy + 1, p.accent2);
  rect(g, x, fy + 3, w, 1, p.accent2);
}

/** A ridge of bristles: shoulder to crown, tips catching the light. */
function beastBristles(
  ctx: Ctx,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  count: number,
  sway: number,
): void {
  const { g, p, bob } = ctx;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t) + bob;
    const h = 3 + (i % 2) * 2;
    poly(g, [[x - 2, y], [x + sway, y - h - 2], [x + 3, y + 1]], p.accent2);
    put(g, x + sway, y - h - 1, p.accent);
  }
}

/** A thin tail, tufted or plain, off the haunch. */
function beastTail(ctx: Ctx, x: number, y: number, len: number, sway: number, plume: boolean): void {
  const { g, p, bob } = ctx;
  for (let i = 0; i < len; i++) {
    const tx = x - Math.round(i * 0.55) + (i > len - 3 ? sway : 0);
    const ty = y - i + bob;
    put(g, tx, ty, i % 3 === 0 ? p.dark : p.body);
    put(g, tx + 1, ty, i % 3 === 0 ? p.body : p.light);
  }
  if (plume) {
    ellipse(g, x - Math.round(len * 0.55) + sway, y - len + bob, 3, 4, p.accent2);
    put(g, x - Math.round(len * 0.55) + sway, y - len - 2 + bob, p.accent);
  }
}

/** A dark eye with a catchlight: at 96 px a white block reads as a badge. */
function beastEye(ctx: Ctx, x: number, y: number): void {
  const { g, p } = ctx;
  rect(g, x, y, 3, 3, p.dark);
  put(g, x + 1, y, INK);
  put(g, x + 1, y + 1, INK);
  put(g, x + 2, y + 1, p.dark);
  put(g, x, y, EYE_W);
}

/**
 * Skull, jowl, disc snout, jaw, eye, ears — then the species ornaments: tusks
 * off the lower jaw (Tide, Stone) and a horn out of the brow (Stone).
 */
function beastHead(
  ctx: Ctx,
  hx: number,
  hy: number,
  skull: [number, number],
  muzzle: number,
  jaw: number,
  tusk: number,
  horn: boolean,
): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  // Far ear behind the skull.
  poly(g, [[hx - 5, y - skull[1] + 2], [hx - 10, y - skull[1] - 3], [hx - 1, y - skull[1] - 1]], darken(p.body, 0.24));
  ellipse(g, hx, y, skull[0], skull[1], p.body);
  // Jowl: the heavy cheek that hangs past the skull on a boar.
  poly(
    g,
    [
      [hx - 1, y + 1],
      [hx + 5, y + 2],
      [hx + muzzle - 2, y + 6],
      [hx + 1, y + 8],
    ],
    mix(p.body, p.belly, 0.3),
  );
  // Snout: a wedge that ends in a flat disc, not a tube.
  poly(
    g,
    [
      [hx + 2, y - 3],
      [hx + muzzle + 1, y - 1],
      [hx + muzzle + 1, y + 4],
      [hx + 2, y + 5],
    ],
    p.body,
  );
  rect(g, hx + muzzle - 1, y - 1, 3, 5, mix(p.body, p.belly, 0.35));
  put(g, hx + muzzle + 1, y, INK);
  put(g, hx + muzzle + 1, y + 2, INK);
  // Jaw line: a pale lower lip under the snout, dropped by `jaw`.
  rect(g, hx + 4, y + 5 + jaw, muzzle - 3, 1, INK);
  rect(g, hx + 4, y + 6 + jaw, muzzle - 4, 1, mix(p.belly, p.body, 0.55));
  beastEye(ctx, hx + 1, y - 4);
  rect(g, hx, y - 5, 5, 1, p.dark);
  if (tusk > 0) {
    // A tusk that tapers and curves up out of the jaw, not a pale slab.
    const tx = hx + muzzle - 1;
    const by = y + 4 + jaw;
    const horn = mix(p.belly, p.body, 0.25);
    for (let i = 0; i < tusk; i++) {
      const t = i / Math.max(1, tusk - 1);
      const w = Math.max(1, Math.round(3 - t * 2));
      const px = tx + Math.round(t * 2);
      rect(g, px, by - i, w, 1, i > tusk - 3 ? EYE_W : horn);
      put(g, px, by - i, lighten(horn, 0.25));
      if (i > 1) put(g, px + w - 1, by - i, darken(horn, 0.2));
    }
    put(g, tx + 2, by - tusk + 1, EYE_W);
    rect(g, tx - 1, by, 4, 1, p.dark);
  }
  if (horn) {
    poly(
      g,
      [
        [hx - 3, y - skull[1] - 1],
        [hx - 1, y - skull[1] - 9],
        [hx + 3, y - skull[1] - 1],
      ],
      p.accent2,
    );
    put(g, hx - 1, y - skull[1] - 7, p.belly);
    rect(g, hx - 2, y - skull[1], 4, 1, p.dark);
  }
  // Near ear over the skull edge.
  poly(g, [[hx - 6, y - skull[1] + 3], [hx - 10, y - skull[1] - 2], [hx - 1, y - skull[1] - 1]], p.body);
  poly(g, [[hx - 6, y - skull[1] + 2], [hx - 9, y - skull[1] - 1], [hx - 4, y - skull[1]]], p.accent2);
}

/**
 * Type ornaments that change the silhouette rather than the paint: a dorsal
 * fin for water beasts, ice shards along the spine for frost ones. Without
 * these, two stage-three boars of different species came out 64 px apart —
 * recolours, which the art direction forbids.
 */
function beastFins(ctx: Ctx, x: number, y: number, h: number, shards: number): void {
  const { g, p, bob } = ctx;
  if (h > 0) {
    poly(g, [[x - 3, y + bob], [x + 1, y - h + bob], [x + 5, y + 1 + bob]], p.accent2);
    put(g, x + 1, y - h + bob, lighten(p.accent, 0.5));
    put(g, x, y - Math.round(h / 2) + bob, p.accent);
  }
  for (let i = 0; i < shards; i++) {
    const sx = x - 8 + i * 4;
    poly(g, [[sx, y + bob], [sx + 1, y - 5 - (i % 2) * 2 + bob], [sx + 3, y + bob]], p.belly);
  }
}

/** Chest, barrel and haunch as three masses with one lit back line. */
function beastBody(
  ctx: Ctx,
  cy: number,
  chest: [number, number],
  barrel: [number, number],
  haunch: [number, number],
): void {
  const { g, p, bob } = ctx;
  ellipse(g, 20, cy + 1 + bob, haunch[0], haunch[1], p.body);
  ellipse(g, 33, cy + bob, barrel[0], barrel[1], p.body);
  ellipse(g, 43, cy - 2 + bob, chest[0], chest[1], p.body);
  // Withers: the highest point of the back, lit.
  ellipse(g, 41, cy - 3 + bob, chest[0] - 4, 1, lighten(p.body, 0.14));
  // Underside in shadow, then the pale belly under the barrel.
  ellipse(g, 33, cy + barrel[1] - 3 + bob, barrel[0] - 3, 2, p.dark);
  for (let y = -4; y <= 4; y++) put(g, 26, cy + y + bob, darken(p.body, 0.18));
  poly(
    g,
    [
      [24, cy + 5 + bob],
      [33, cy + 7 + bob],
      [43, cy + 6 + bob],
      [41, cy + 9 + bob],
      [26, cy + 9 + bob],
    ],
    mix(p.belly, p.body, 0.25),
  );
}

function beastPiglet(ctx: Ctx): void {
  const { g, p, bob, frame, type } = ctx;
  const cy = 44;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 1);
  const shift = frame === 2 || frame === 3 ? 1 : 0;
  beastLeg(ctx, 18, cy + 5 + bob, 5, 5, true);
  beastLeg(ctx, 36, cy + 5 + bob, 5, 5, true);
  beastTail(ctx, 12, cy - 2, 5, sway, true);
  beastBody(ctx, cy, [9, 8], [13, 9], [9, 8]);
  beastLeg(ctx, 22 + shift, cy + 5 + bob, 6, 6, false);
  beastLeg(ctx, 39 + shift, cy + 5 + bob, 6, 6, false);
  poly(g, [[36, cy - 2 + bob], [38, cy - 10 + bob], [44, cy - 9 + bob], [43, cy + bob]], p.body);
  beastHead(ctx, 41, cy - 6, [8.5, 7], 8, 0, type === 'Tide' || type === 'Stone' ? 3 : 0, false);
  if (type === 'Volt' || type === 'Gale') beastBristles(ctx, 36, cy - 11, 41, cy - 15, 3, sway);
  beastFins(ctx, 26, cy - 8, type === 'Tide' ? 4 : 0, ctx.type2 === 'Frost' && type !== 'Tide' ? 2 : 0);
  for (let i = 0; i < 3; i++) put(g, 24 + i * 6, cy - 3 + bob, p.accent);
}

function beastBoar(ctx: Ctx): void {
  const { g, p, bob, frame, type } = ctx;
  const cy = 42;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  const shift = frame === 1 || frame === 2 ? 1 : 0;
  beastLeg(ctx, 16, cy + 4 + bob, 6, 8, true);
  beastLeg(ctx, 36, cy + 4 + bob, 6, 8, true);
  beastTail(ctx, 11, cy - 2, 7, sway, false);
  beastBody(ctx, cy, [10, 9], [15, 10], [10, 9]);
  beastLeg(ctx, 20 + shift, cy + 5 + bob, 7, 9, false);
  beastLeg(ctx, 40 + shift, cy + 5 + bob, 7, 9, false);
  poly(g, [[35, cy - 3 + bob], [38, cy - 12 + bob], [45, cy - 11 + bob], [44, cy - 1 + bob]], p.body);
  poly(g, [[37, cy - 4 + bob], [39, cy - 10 + bob], [43, cy - 9 + bob], [42, cy - 3 + bob]], p.light);
  beastHead(ctx, 42, cy - 7, [9, 7.5], 9, 1, type === 'Tide' || type === 'Stone' ? 5 : 0, type === 'Stone');
  if (type === 'Volt' || type === 'Gale') beastBristles(ctx, 34, cy - 11, 42, cy - 18, 4, sway);
  beastFins(ctx, 26, cy - 9, type === 'Tide' ? 6 : 0, 0);
  for (let i = 0; i < 4; i++) put(g, 22 + i * 5, cy - 4 + bob + (i % 2), p.accent);
}

function beastGreat(ctx: Ctx): void {
  const { g, p, bob, frame, type } = ctx;
  const cy = 40;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  const shift = frame === 1 || frame === 2 ? 1 : 0;
  // The build knob (BUILD_BY_NAME): 1 is long and low, 2 is short and tall, so
  // two stage-three cousins are two animals rather than one in two palettes.
  const build = ctx.build;
  const tall = build === 2 ? 2 : 0;
  const crouch = build === 1 ? 3 : build === 2 ? -3 : 0;
  const legH = 10 + tall - (build === 1 ? 1 : 0);
  const legH2 = 11 + tall - (build === 1 ? 1 : 0);
  beastLeg(ctx, 14, cy + 4 + bob, 7, legH, true);
  beastLeg(ctx, 36, cy + 4 + bob, 7, legH, true);
  beastTail(ctx, 9, cy - 3, 9 + (build === 1 ? 4 : build === 2 ? -2 : 0), sway, type === 'Volt');
  beastBody(ctx, cy, [12 + (build === 1 ? 1 : 0), 11], [17, 11 + (build === 2 ? 1 : 0)], [11, 10]);
  beastLeg(ctx, 19 + shift, cy + 5 + bob, 8, legH2, false);
  beastLeg(ctx, 41 + shift, cy + 5 + bob, 8, legH2, false);
  // A stone boar wears a domed shell over the shoulders; water beasts grow a
  // tall dorsal fin. Both change the outline, not just the colour.
  if (type === 'Stone') {
    const shell = build === 2 ? 3 : 0;
    // A ridge of angular slabs down the spine. The old filled dome with dots on it
    // read as a hamper strapped to the back at battle size, which is not what a
    // quarry beast carries.
    for (let i = 0; i < 3; i++) {
      const sx = 25 + i * 6;
      const sy = cy - 14 - shell + i + bob;
      poly(g, [[sx, sy + 8], [sx + 3, sy - 3 - Math.round(shell * 0.5)], [sx + 8, sy + 3], [sx + 5, sy + 9]], p.accent2);
      thickLine(g, sx + 4, sy - 2, sx + 3, sy + 7, 1, lighten(p.accent2, 0.28));
      put(g, sx + 3, sy - 1, lighten(p.accent2, 0.45));
    }
    ctx.geo.markTop = cy - 12 - shell + bob;
  }
  beastFins(ctx, 27, cy - 10, type === 'Tide' ? 9 + (build === 1 ? 2 : 0) : 0, ctx.type2 === 'Frost' && type !== 'Tide' ? 3 : 0);
  poly(g, [[34, cy - 5 + bob + crouch], [37, cy - 15 + bob], [46, cy - 13 + crouch + bob], [45, cy - 1 + bob + crouch]], p.body);
  poly(g, [[36, cy - 6 + bob + crouch], [38, cy - 12 + bob], [44, cy - 11 + crouch + bob], [43, cy - 4 + bob + crouch]], p.light);
  beastHead(
    ctx,
    43,
    cy - 8 + crouch,
    [10 + (build === 2 ? 1 : 0), 8 + (build === 2 ? 1 : 0)],
    10 + (build === 1 ? 3 : 0),
    2,
    type === 'Tide' || type === 'Stone' ? 7 + (build === 2 ? 2 : 0) : 0,
    type === 'Stone',
  );
  if (type === 'Volt' || type === 'Gale') beastBristles(ctx, 33, cy - 13, 43, cy - 22, 6, sway);
  for (let i = 0; i < 5; i++) put(g, 20 + i * 5, cy - 5 + bob + (i % 2), p.accent);
}

function beastFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) beastPiglet(ctx);
  else if (ctx.evoStage === 1) beastBoar(ctx);
  else beastGreat(ctx);
}

/** Species the shared boar plan used to draw. */
const BOAR_LINE = new Set(['Puddlet', 'Brinemaw', 'Cloudpup', 'Titanslate', 'Voltmane']);

/**
 * Proportion knobs for species that share a plan. 1 = long and low, 2 = short
 * and tall. Titanslate and Brinemaw are both stage-three boars and were 163 px
 * apart in silhouette before this; the knob is what makes them two animals.
 */
const BUILD_BY_NAME: Record<string, number> = {
  Brinemaw: 1,
  // A short, tall glacier bear instead of the long low frame the others share.
  // A low, long-snouted stone cobra against Coilit's upright hooded dune cobra.
  Gneissel: 1,
  Coilit: 2,
  // Same-form birds and slimes were exact silhouette twins; the build knob separates them.
  Rayfin: 1,
  Battic: 2,
  Kitewing: 1,
  Thundershrike: 2,
  Skyswoop: 1,
  Warblewing: 2,
  Mawtide: 1,
  Depthlamp: 2,
  Dynamo: 1,
  Snowveil: 1,
};

/* --------------------------------------------------------- the bird line */

/**
 * A perched bird family. `avianBat` hung a pair of flat wings beside a ball, so
 * the three species on it had no shoulders, no coverts and no legs. Here the
 * wing grows from a shoulder: leading edge, covert row, then primaries fanning
 * back off the wrist, with the body it hangs from showing between them. Beak,
 * feet and crest follow the species' type.
 */
type Beak = 'short' | 'long' | 'hook';

/** One tapered feather from (x,y) along (dx,dy). */
function feather(ctx: Ctx, x: number, y: number, dx: number, dy: number, col: string, tip: string): void {
  const { g } = ctx;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x + dx * t);
    const py = Math.round(y + dy * t);
    rect(g, px, py, t > 0.7 ? 1 : 2, 2, col);
  }
  put(g, Math.round(x + dx), Math.round(y + dy), tip);
}

/**
 * A wing grown from the shoulder. `wrist` is where the primaries fan from, so a
 * folded wing has its wrist back along the flank and an open one has it above
 * the back; the primaries always sweep back and down off that joint.
 */
function birdWing(
  ctx: Ctx,
  shoulder: [number, number],
  wrist: [number, number],
  primaries: number,
  far: boolean,
  settle: number,
): void {
  const { g, p } = ctx;
  const hide = far ? darken(p.body, 0.3) : mix(p.body, p.accent2, 0.45);
  const covert = far ? darken(p.accent2, 0.32) : p.accent2;
  const tip = far ? darken(p.accent, 0.28) : lighten(p.accent, 0.42);
  const sx = shoulder[0];
  const sy = shoulder[1] + settle;
  const wx = wrist[0];
  const wy = wrist[1] + settle;
  const dir = Math.sign(wx - sx) || -1;
  // One membrane from shoulder to wrist to the primary tips and back to the
  // body: a bundle of separate feathers reads as scratches at 96 px.
  const pts: [number, number][] = [
    [sx, sy],
    [wx, wy],
  ];
  const tips: [number, number][] = [];
  for (let i = 0; i < primaries; i++) {
    const t = primaries === 1 ? 0 : i / (primaries - 1);
    const tx = wx + dir * (2 + Math.round(t * 3));
    const ty = wy + 4 + Math.round(t * 8);
    pts.push([tx, ty]);
    tips.push([tx, ty]);
  }
  pts.push([sx + dir * 4, sy + 7]);
  poly(g, pts, hide);
  // Leading edge catches the light.
  const steps = Math.max(Math.abs(wx - sx), Math.abs(wy - sy), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    put(g, Math.round(sx + (wx - sx) * t), Math.round(sy + (wy - sy) * t), lighten(hide, 0.22));
  }
  // Covert band under the leading edge.
  for (let i = 0; i < 3; i++) {
    const t = 0.18 + i * 0.26;
    const cx2 = Math.round(sx + (wx - sx) * t);
    const cy2 = Math.round(sy + (wy - sy) * t) + 2;
    rect(g, cx2 - 1, cy2, 3, 2, covert);
    put(g, cx2 - 1, cy2, lighten(covert, 0.3));
  }
  // Feather separations, then the tips.
  for (const [tx, ty] of tips) {
    const fs = Math.max(Math.abs(tx - wx), Math.abs(ty - wy), 1);
    for (let k = 0; k <= fs; k++) {
      const t = k / fs;
      put(g, Math.round(wx + (tx - wx) * t), Math.round(wy + (ty - wy) * t), darken(hide, 0.22));
    }
    put(g, tx, ty, tip);
  }
}

/** Skull on a short neck, beak, eye, cheek and crest. */
function birdHead(
  ctx: Ctx,
  hx: number,
  hy: number,
  skull: [number, number],
  beak: Beak,
  crest: boolean,
  sway: number,
): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  ellipse(g, hx, y, skull[0], skull[1], p.body);
  const bx = hx + skull[0] - 1;
  if (beak === 'hook') {
    poly(g, [[bx, y - 3], [bx + 8, y - 1], [bx + 7, y + 3], [bx + 4, y + 5], [bx + 2, y + 1]], p.accent2);
    put(g, bx + 4, y + 4, p.dark);
    put(g, bx + 3, y + 1, p.belly);
  } else if (beak === 'long') {
    poly(g, [[bx, y - 2], [bx + 11, y + 1], [bx, y + 3]], p.accent2);
    rect(g, bx + 1, y + 1, 4, 1, p.dark);
  } else {
    poly(g, [[bx, y - 2], [bx + 6, y], [bx, y + 3]], p.accent2);
    put(g, bx + 3, y + 1, p.dark);
  }
  beastEye(ctx, hx - 1, y - 3);
  rect(g, hx - 2, y - 4, 5, 1, p.dark);
  // Cheek and throat in the pale tone: head reads apart from the wing.
  put(g, hx + 1, y + 4, mix(p.belly, p.body, 0.3));
  put(g, hx - 1, y + 5, mix(p.belly, p.body, 0.45));
  if (crest) {
    for (let i = 0; i < 3; i++) {
      feather(ctx, hx - 4 + i * 2, y - skull[1] + 1, -2 - i + (i === 2 ? sway : 0), -5 - i, p.accent2, p.accent);
    }
  }
}

/** A thin leg with three toes; webbed for water birds. */
function birdLeg(ctx: Ctx, x: number, y: number, h: number, webbed: boolean): void {
  const { g, p } = ctx;
  rect(g, x, y, 2, h, p.accent2);
  put(g, x, y + 1, p.accent);
  rect(g, x - 2, y + h, 6, 1, p.belly);
  put(g, x - 1, y + h + 1, p.accent2);
  put(g, x + 3, y + h + 1, p.accent2);
  if (webbed) rect(g, x - 2, y + h + 1, 6, 1, mix(p.belly, p.accent, 0.35));
}

/** Three tail feathers, fanned and swaying. */
function birdTail(ctx: Ctx, x: number, y: number, len: number, sway: number): void {
  const { p, g } = ctx;
  for (let i = 0; i < 3; i++) {
    feather(ctx, x, y + i, -len - i, 2 + i * 2, p.accent2, p.accent);
  }
  put(g, x - len + sway, y + 5, p.light);
}

function birdChick(ctx: Ctx): void {
  const { g, p, bob, frame, type2 } = ctx;
  const cy = 44;
  const settle = frame === 2 || frame === 3 ? 1 : 0;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 1);
  birdLeg(ctx, 32, cy + 5 + bob, 5, false);
  birdLeg(ctx, 38, cy + 5 + bob, 5, false);
  birdTail(ctx, 20, cy + 1 + bob, 5, sway);
  // Far wing behind the body, near wing folded along the flank.
  birdWing(ctx, [35, cy - 4], [26, cy - 7], 3, true, settle);
  ellipse(g, 30, cy + bob, 12, 9.5, p.body);
  ellipse(g, 36, cy - 2 + bob, 8, 8, p.body);
  ellipse(g, 34, cy + 4 + bob, 8, 4, mix(p.belly, p.body, 0.45));
  ellipse(g, 29, cy + 7 + bob, 9, 2, p.dark);
  // Head on a short neck, forward of the breast.
  poly(g, [[36, cy - 6 + bob], [39, cy - 12 + bob], [44, cy - 10 + bob], [42, cy - 3 + bob]], p.body);
  birdHead(ctx, 41, cy - 13, [7.5, 7], 'short', type2 === 'Stone', sway);
  birdWing(ctx, [33, cy - 5], [25, cy - 9], 4, false, settle);
  put(g, 30, cy - 3 + bob, p.accent);
}

function birdFledgling(ctx: Ctx): void {
  const { g, p, bob, frame, type } = ctx;
  const cy = 42;
  const settle = frame === 2 || frame === 3 ? 1 : 0;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  birdLeg(ctx, 31, cy + 5 + bob, 7, type === 'Tide');
  birdLeg(ctx, 38, cy + 5 + bob, 7, type === 'Tide');
  birdTail(ctx, 17, cy + bob, 8, sway);
  birdWing(ctx, [34, cy - 6], [22, cy - 14], 4, true, settle);
  ellipse(g, 29, cy + bob, 14, 9, p.body);
  ellipse(g, 36, cy - 2 + bob, 9, 8.5, p.body);
  ellipse(g, 33, cy + 4 + bob, 9, 4, mix(p.belly, p.body, 0.45));
  ellipse(g, 27, cy + 7 + bob, 10, 2, p.dark);
  poly(g, [[37, cy - 7 + bob], [40, cy - 13 + bob], [45, cy - 11 + bob], [43, cy - 3 + bob]], p.body);
  birdHead(ctx, 43, cy - 14, [7.5, 7], 'long', false, sway);
  // Near wing half-open: the silhouette step between this stage and the last.
  birdWing(ctx, [34, cy - 6], [20, cy - 15], 5, false, settle);
  put(g, 28, cy - 2 + bob, p.accent);
  put(g, 33, cy - 1 + bob, p.accent);
}

function birdRaptor(ctx: Ctx): void {
  const { g, p, bob, frame, type, type2 } = ctx;
  const cy = 40;
  const settle = frame === 2 || frame === 4 ? 1 : 0;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  birdLeg(ctx, 29, cy + 5 + bob, 8, type === 'Tide');
  birdLeg(ctx, 39, cy + 5 + bob, 8, type === 'Tide');
  birdTail(ctx, 15, cy + bob, 11, sway);
  birdWing(ctx, [35, cy - 8], [18, cy - 19], 5, true, settle);
  ellipse(g, 29, cy + bob, 16, 9.5, p.body);
  ellipse(g, 37, cy - 3 + bob, 11, 9.5, p.body);
  ellipse(g, 33, cy + 5 + bob, 10, 4.5, mix(p.belly, p.body, 0.4));
  ellipse(g, 27, cy + 8 + bob, 11, 2, p.dark);
  poly(g, [[38, cy - 9 + bob], [42, cy - 16 + bob], [47, cy - 13 + bob], [45, cy - 3 + bob]], p.body);
  birdHead(ctx, 45, cy - 17, [9, 8], 'hook', type === 'Stone' || type2 === 'Stone', sway);
  // Near wing open and layered over the shoulder.
  birdWing(ctx, [36, cy - 8], [17, cy - 21], 6, false, settle);
  for (let i = 0; i < 4; i++) put(g, 23 + i * 6, cy - 3 + bob + (i % 2), p.accent);
}

function birdFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) birdChick(ctx);
  else if (ctx.evoStage === 1) birdFledgling(ctx);
  else birdRaptor(ctx);
}

/** Species the shared bat plan used to draw. */
const BIRD_LINE = new Set(['Chirpet', 'Skatide', 'Galecrest']);

/* ------------------------------------------------------- the frost spider line */

/**
 * A chitinous family. The shared `insectSpider` plan hung eight straight sticks
 * off one ball, so the two frost species read as a squashed star with a bump.
 * This is a spider: abdomen, thorax and head are three masses with a waist
 * between them, the thorax wears a plated carapace, four pairs of legs have a
 * coxa at the body, a femur raised above the back and a tibia coming down to a
 * planted foot, and the head carries a cluster of eyes, chelicerae and fangs.
 * The crest of ice grows with the stage.
 */

/** One jointed leg: coxa at the body, femur out to the knee, tibia to the foot. */
function spiderLeg(
  ctx: Ctx,
  hip: [number, number],
  knee: [number, number],
  foot: [number, number],
  far: boolean,
): void {
  const { g, p, bob } = ctx;
  const femur = far ? darken(p.body, 0.3) : p.accent2;
  const tibia = far ? darken(p.body, 0.42) : p.body;
  const hx = hip[0];
  const hy = hip[1] + bob;
  const kx = knee[0];
  const ky = knee[1] + bob;
  const fx = foot[0];
  const fy = foot[1] + bob;
  thickLine(g, hx, hy, kx, ky, far ? 2 : 3, femur);
  thickLine(g, kx, ky, fx, fy, far ? 2 : 2, tibia);
  // The knee: a block over the bend, so the joint is a joint.
  rect(g, kx - 1, ky - 1, 2, 2, far ? darken(p.body, 0.2) : lighten(p.accent2, 0.25));
  put(g, kx - 1, ky - 1, far ? darken(p.body, 0.05) : lighten(p.accent2, 0.5));
  // Coxa: a stub where the leg meets the body.
  rect(g, hx - 1, hy - 1, 2, 2, far ? darken(p.body, 0.15) : lighten(p.body, 0.1));
  // Foot: flat on the ground, two toes.
  rect(g, fx - 2, fy, 4, 1, far ? darken(p.dark, 0.2) : p.dark);
  put(g, fx + 1, fy - 1, far ? darken(p.belly, 0.45) : p.belly);
}

/** Ice grown out of the pronotum, swept back: the family's crest. */
function insectCrest(ctx: Ctx, x: number, y: number, count: number, h: number, sway: number): void {
  const { g, p, bob } = ctx;
  // Pale body colour, not the accent: an accent crest reads as a brown blotch
  // in Stone palettes, where accent2 is tan.
  const ice = lighten(p.body, 0.5);
  for (let i = 0; i < count; i++) {
    const sx = x + i * 5;
    const tip = h - i * 2;
    const lean = -2 - i + sway;
    poly(
      g,
      [
        [sx - 2, y + 2 + bob],
        [sx + lean, y - tip + bob],
        [sx + 2, y + 2 + bob],
      ],
      ice,
    );
    for (let k = 2; k < tip; k += 2) put(g, sx - 1 + Math.round((lean + 1) * (k / tip)), y - k + bob, lighten(ice, 0.3));
    put(g, sx + lean, y - tip + bob, EYE_W);
    put(g, sx - 2, y + 2 + bob, p.dark);
  }
}

/** Elytra: a domed shell with a centre seam, ribs and a lit top. */
function beetleShell(ctx: Ctx, cx: number, cy: number, r: [number, number], ribs: number): void {
  const { g, p, bob } = ctx;
  const y = cy + bob;
  ellipse(g, cx, y, r[0], r[1], p.body);
  // The seam down the middle of the wing cases.
  for (let k = -r[1] + 2; k <= r[1] - 3; k++) {
    const t = k / r[1];
    put(g, cx + Math.round(t * 3), y + k, darken(p.body, 0.3));
  }
  // Ribs: shallow arcs that follow the dome.
  for (let i = 1; i <= ribs; i++) {
    const ox = cx - Math.round(r[0] * 0.55) + i * 3;
    for (let k = -r[1] + 3; k <= r[1] - 4; k++) {
      const t = k / r[1];
      if (Math.abs(t) > 0.85) continue;
      put(g, ox + Math.round(t * t * 3), y + k, darken(p.body, 0.16));
    }
  }
  // Lit top, shadowed skirt, pale rim at the bottom edge.
  ellipse(g, cx - 1, y - Math.round(r[1] * 0.55), Math.round(r[0] * 0.62), 2, lighten(p.body, 0.22));
  for (let x = cx - r[0] + 2; x <= cx + r[0] - 2; x++) {
    const d = Math.abs(x - cx) / r[0];
    put(g, x, y + Math.round(r[1] * (0.7 + d * 0.22)), mix(p.belly, p.body, 0.5));
    put(g, x, y + Math.round(r[1] * (0.86 + d * 0.1)), darken(p.body, 0.34));
  }
  // Rear tip, so the shell is not a plain oval.
  poly(g, [[cx - r[0] + 2, y + 2], [cx - r[0] - 3, y + 1], [cx - r[0] + 1, y + 5]], darken(p.body, 0.1));
}

/** The pronotum: a hard plate between the shell and the head. */
function beetleThorax(ctx: Ctx, cx: number, cy: number, w: number, h: number): void {
  const { g, p, bob } = ctx;
  const y = cy + bob;
  poly(
    g,
    [
      [cx - w, y + h],
      [cx - w + 1, y - h],
      [cx + w - 2, y - h + 1],
      [cx + w - 1, y + h],
    ],
    p.body,
  );
  poly(
    g,
    [
      [cx - w + 2, y - h + 1],
      [cx + w - 2, y - h + 2],
      [cx + w - 2, y - 1],
      [cx - w + 2, y - 1],
    ],
    darken(p.body, 0.22),
  );
  rect(g, cx - w, y + h - 1, w * 2, 2, darken(p.body, 0.25));
  for (let i = 0; i < 2; i++) put(g, cx - 1 + i * 3, y - h + 2, lighten(p.accent2, 0.35));
  rect(g, cx + w - 1, y - h + 2, 1, h * 2 - 3, darken(p.body, 0.2));
}

/** Head with mandibles, a compound eye and antennae. */
function beetleHead(ctx: Ctx, hx: number, hy: number, grow: number, mouth: boolean): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  ellipse(g, hx, y, 5 + grow, 4.5 + grow, p.body);
  ellipse(g, hx - 1, y - 2, 3, 1, lighten(p.body, 0.2));
  // A dark mouth line under the eye, so the head is not a blank ball.
  rect(g, hx - 2, y + 2, 4, 1, darken(p.body, 0.3));
  // Compound eye: a dark lozenge with a catchlight, the anatomy of an insect.
  poly(g, [[hx + 1, y - 2], [hx + 4, y - 1], [hx + 4, y + 1], [hx + 1, y + 2]], INK);
  put(g, hx + 3, y - 1, EYE_W);
  put(g, hx + 1, y + 1, darken(p.dark, 0.2));
  // Mandibles: two tusks that open forward.
  if (mouth) {
    poly(g, [[hx + 3, y + 2], [hx + 7, y + 3], [hx + 4, y + 4]], mix(p.belly, p.dark, 0.4));
    poly(g, [[hx + 3, y + 3], [hx + 6, y + 5], [hx + 2, y + 4]], mix(p.belly, p.body, 0.35));
    put(g, hx + 6, y + 3, EYE_W);
    put(g, hx + 3, y + 3, p.dark);
  }
  // Antennae: two feelers with club tips.
  for (const [dx, dy, len] of [
    [1, -1, 5],
    [2, 0, 4],
  ] as [number, number, number][]) {
    for (let i = 1; i <= len; i++) {
      put(g, hx + 2 + dx * i - Math.round(i * 0.4), y - 3 - dy * i, i === len ? p.accent : p.dark);
    }
    rect(g, hx + 2 + dx * len - Math.round(len * 0.4), y - 3 - dy * len, 2, 1, p.accent);
  }
}

function beetleHatchling(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const sway = frame === 2 || frame === 3 ? 1 : 0;
  // Far legs first: shorter, darker, planted a little inside.
  for (const [hipX, hipY, kneeX, kneeY, footX] of [
    [40, 46, 46, 47, 51],
    [36, 47, 40, 50, 45],
    [30, 47, 26, 42, 21],
  ]) {
    spiderLeg(ctx, [hipX, hipY], [kneeX, kneeY], [footX, 54], true);
  }
  beetleShell(ctx, 26, 45, [11, 10], 2);
  beetleThorax(ctx, 37, 43, 4, 4);
  // Ice crest on the pronotum, sweeping back over the shell.
  insectCrest(ctx, 32, 36, 2, 5, sway);
  for (const [hipX, hipY, kneeX, kneeY, footX] of [
    [42, 46, 50, 47, 56],
    [37, 48, 44, 52, 50],
    [30, 48, 24, 44, 16],
  ]) {
    spiderLeg(ctx, [hipX, hipY], [kneeX, kneeY], [footX, 57], false);
  }
  beetleHead(ctx, 46, 41, 0, true);
  put(g, 41, 39 + bob, p.accent);
}

function beetleCarapace(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  for (const [hipX, hipY, kneeX, kneeY, footX] of [
    [41, 45, 48, 44, 52],
    [37, 46, 42, 49, 46],
    [30, 46, 25, 40, 19],
  ]) {
    spiderLeg(ctx, [hipX, hipY], [kneeX, kneeY], [footX, 51], true);
  }
  beetleShell(ctx, 24, 44, [13, 11], 3);
  beetleThorax(ctx, 38, 41, 4.5, 4.5);
  insectCrest(ctx, 32, 33, 3, 7, sway);
  for (const [hipX, hipY, kneeX, kneeY, footX] of [
    [43, 45, 53, 45, 59],
    [38, 47, 47, 52, 52],
    [30, 47, 23, 42, 13],
  ]) {
    spiderLeg(ctx, [hipX, hipY], [kneeX, kneeY], [footX, 55], false);
  }
  beetleHead(ctx, 48, 39, 0.5, true);
  put(g, 42, 37 + bob, p.accent);
  put(g, 32, 47 + bob, p.accent2);
}

function beetleGreat(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  for (const [hipX, hipY, kneeX, kneeY, footX] of [
    [43, 43, 51, 42, 54],
    [38, 44, 44, 48, 48],
    [30, 44, 24, 38, 17],
  ]) {
    spiderLeg(ctx, [hipX, hipY], [kneeX, kneeY], [footX, 49], true);
  }
  beetleShell(ctx, 22, 42, [15, 13], 4);
  beetleThorax(ctx, 39, 39, 5, 5);
  insectCrest(ctx, 33, 31, 4, 9, sway);
  for (const [hipX, hipY, kneeX, kneeY, footX] of [
    [45, 43, 56, 43, 61],
    [40, 45, 50, 51, 54],
    [30, 45, 22, 40, 10],
  ]) {
    spiderLeg(ctx, [hipX, hipY], [kneeX, kneeY], [footX, 54], false);
  }
  beetleHead(ctx, 50, 37, 1, true);
  put(g, 43, 35 + bob, p.accent);
  put(g, 30, 46 + bob, p.accent2);
}

function spiderFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) beetleHatchling(ctx);
  else if (ctx.evoStage === 1) beetleCarapace(ctx);
  else beetleGreat(ctx);
}

/** Species the shared spider plan used to draw. */
const SPIDER_LINE = new Set(['Chillbug', 'Chillcarapace']);

/* --------------------------------------------------------- the drake line */

/**
 * A draconic family. The shared `quadDrake` plan was a smooth barrel with a fin
 * of loose triangles on top and a head stuck on the end, so ten species shared
 * one silhouette. This is a quadruped: four legs with a thigh, a shin and claws,
 * a chest that carries the weight forward over a hip with its own mass, a neck
 * that curves up to a jawed snout, a tapering counterweight tail, a crest and
 * brow horn that grow with the stage, and leathery wings hung from the shoulder
 * with a leading edge, spars and a scalloped membrane.
 */

/** One leg: thigh, shin, and three claws on the ground. */
function drakeLeg(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  hind: boolean,
  far: boolean,
): void {
  const { g, p } = ctx;
  const thigh = far ? darken(p.body, 0.24) : p.body;
  const shin = far ? darken(p.body, 0.36) : p.dark;
  const kneeY = y + Math.round(h * 0.42);
  // Thigh: wide at the hip, narrowing to the knee.
  for (let i = 0; i < kneeY - y; i++) {
    const k = 1 - i / Math.max(1, kneeY - y);
    const ww = Math.max(2, Math.round(w * (0.7 + 0.3 * k)));
    const xx = x + (hind ? Math.round((1 - k) * -2) : Math.round((1 - k) * 1));
    rect(g, xx, y + i, ww, 1, thigh);
    put(g, xx, y + i, far ? darken(p.body, 0.14) : lighten(p.body, 0.12));
  }
  // Shin: thinner, vertical, with a hock that kicks back on the hind leg.
  const shx = x + (hind ? -2 : 1);
  // Seal the knee: without this the thigh's taper leaves a gap beside the shin.
  rect(g, shx - 1, kneeY - 1, Math.max(3, w - 1), 2, thigh);
  rect(g, shx, kneeY, Math.max(2, w - 2), h - (kneeY - y), shin);
  put(g, shx, kneeY, lighten(shin, 0.2));
  put(g, shx, kneeY + 1, darken(shin, 0.2));
  // Claws: three short toes, not a pale boot.
  const fy = y + h;
  const toe = far ? darken(p.accent2, 0.3) : p.accent2;
  rect(g, shx - 1, fy, Math.max(3, w), 1, p.dark);
  for (let i = 0; i < 3; i++) {
    rect(g, shx - 1 + i * 2, fy + 1, 1, 1, toe);
    put(g, shx - 1 + i * 2, fy + 2, darken(toe, 0.25));
  }
}

/** Body: hip, barrel and chest as three overlapping masses with a lit back. */
function drakeBody(ctx: Ctx, cy: number, len: number, tall: number): void {
  const { g, p, bob } = ctx;
  const y = cy + bob;
  const hipX = 22;
  const chestX = 40;
  ellipse(g, hipX, y + 1, 8 + tall, 7 + tall, p.body);
  ellipse(g, 32, y, 9 + len, 7.5 + tall, p.body);
  ellipse(g, chestX, y - 2, 8 + tall, 8 + tall, p.body);
  // Lit back from the withers to the hip: the line that says quadruped.
  for (let x = 18; x <= chestX + 2; x++) {
    const t = (x - 18) / (chestX + 2 - 18);
    const top = Math.round(y - (7 + tall) + Math.abs(t - 0.8) * 4);
    put(g, x, top, lighten(p.body, 0.2));
    put(g, x, top + 1, lighten(p.body, 0.08));
  }
  // Shoulder blade over the front leg, hip over the back one.
  ellipse(g, chestX - 1, y - 3, 5, 4, lighten(p.body, 0.06));
  ellipse(g, hipX, y - 1, 4, 3, lighten(p.body, 0.05));
  // Underside in shadow, belly lighter, a dark line where they meet.
  const under = y + 4 + tall;
  for (let x = 19; x <= chestX + 4; x++) {
    const t = x < 32 ? (x - 19) / 13 : (chestX + 4 - x) / 12;
    if (t < 0.25) continue;
    const yy = under + (x > 32 ? 0 : 1);
    rect(g, x, yy, 1, 2, mix(p.belly, p.body, 0.35));
    put(g, x, yy + 2, darken(p.body, 0.3));
  }
  put(g, 30, y + 2, darken(p.body, 0.16));
  put(g, 31, y + 3, darken(p.body, 0.16));
}

/** A neck that curves, tapering from the chest to the skull. */
function drakeNeck(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, w: number): void {
  const { g, p, bob } = ctx;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 4);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 1) + bob;
    const ww = Math.max(2, Math.round(w * (1 - t * 0.35)));
    rect(g, x, y, ww + 1, 4, p.body);
    put(g, x, y, lighten(p.body, 0.16));
    put(g, x, y + 3, darken(p.body, 0.24));
    if (i % 3 === 0) put(g, x + ww, y + 2, p.dark);
  }
}

/** Skull, snout, jaw, teeth, eye and the brow horn that grows per stage. */
function drakeSkull(
  ctx: Ctx,
  hx: number,
  hy: number,
  skullR: [number, number],
  snout: number,
  horn: number,
): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  // Jaw underneath first, so the skull overlaps it.
  poly(
    g,
    [
      [hx - 1, y + 2],
      [hx + snout - 1, y + 2],
      [hx + snout - 3, y + 5],
      [hx - 2, y + 5],
    ],
    mix(p.belly, p.body, 0.45),
  );
  rect(g, hx + 1, y + 3, snout - 3, 1, INK);
  for (let i = 0; i < 3; i++) put(g, hx + 3 + i * 2, y + 3, EYE_W);
  ellipse(g, hx, y, skullR[0], skullR[1], p.body);
  // Snout: a wedge with a nostril and a lip.
  poly(
    g,
    [
      [hx + 1, y - skullR[1] + 1],
      [hx + snout, y - 1],
      [hx + snout, y + 2],
      [hx + 1, y + 2],
    ],
    p.body,
  );
  rect(g, hx + 1, y - skullR[1] + 1, snout - 1, 1, lighten(p.body, 0.18));
  put(g, hx + snout, y - 1, INK);
  put(g, hx + snout - 1, y - 2, p.dark);
  put(g, hx + snout - 1, y + 1, darken(p.body, 0.2));
  // Brow, eye, cheek scale.
  rect(g, hx - 3, y - 4, 6, 1, p.dark);
  beastEye(ctx, hx, y - 3);
  put(g, hx - 4, y + 2, p.accent);
  put(g, hx - 3, y + 3, p.accent2);
  // Horn from the brow, swept back.
  if (horn > 0) {
    const baseY = y - skullR[1] + 1;
    const tipY = baseY - horn;
    poly(
      g,
      [
        [hx - 4, baseY],
        [hx - 1 - Math.round(horn * 0.5), tipY],
        [hx + 1, baseY],
      ],
      p.belly,
    );
    for (let i = 1; i < horn; i++) {
      const t = i / horn;
      put(g, hx - 1 - Math.round(horn * 0.5 * t), baseY - i, lighten(p.belly, 0.25));
    }
    put(g, hx - 1 - Math.round(horn * 0.5), tipY, EYE_W);
    rect(g, hx - 4, baseY, 5, 1, darken(p.belly, 0.35));
  }
  // Ear fin.
  poly(g, [[hx - 4, y - 3], [hx - 7, y - 6], [hx - 5, y - 1]], p.accent2);
}

/** Counterweight tail: thick at the root, tapering, ridged on top. */
function drakeTail(ctx: Ctx, x: number, y: number, len: number, sway: number, fin: boolean): void {
  const { g, p, bob } = ctx;
  for (let i = 0; i < len; i++) {
    const tx = x - i - Math.round(i * 0.25);
    const ty = y + Math.round(i * 0.45) - Math.round(Math.sin(i / 6) * 2) + bob;
    const w = i < len * 0.35 ? 5 : i < len * 0.7 ? 4 : i < len * 0.9 ? 3 : 2;
    rect(g, tx, ty, w, Math.max(2, w - 1), i % 5 === 4 ? darken(p.body, 0.12) : p.body);
    put(g, tx, ty, lighten(p.body, 0.16));
    put(g, tx, ty + Math.max(1, w - 2), darken(p.body, 0.28));
    if (i % 3 === 0 && i > 2) put(g, tx + 1, ty - 1, p.accent2);
    if (i === len - 1) {
      const tipX = tx;
      const tipY = ty;
      if (fin) {
        poly(g, [[tipX + 2, tipY], [tipX - 1 + sway, tipY - 5], [tipX - 3, tipY + 1], [tipX + 1, tipY + 4]], p.accent2);
        put(g, tipX - 1 + sway, tipY - 5, p.accent);
        put(g, tipX + 1, tipY + 1, darken(p.accent2, 0.3));
      } else {
        poly(g, [[tipX + 2, tipY], [tipX - 2 + sway, tipY - 1], [tipX, tipY + 3]], p.accent2);
      }
    }
  }
}

/** Type crest along the spine: leaves, fin, spines or fur. */
function drakeCrest(ctx: Ctx, y: number, count: number, h: number, sway: number): void {
  const { g, p, type, bob } = ctx;
  const root = y + 2 + bob;
  for (let i = 0; i < count; i++) {
    const sx = 22 + i * 5;
    const tipY = root - h - (i % 2) * 2;
    if (type === 'Verdant') {
      // Frond: a rounded lobe, so the plant drakes read as leaves, not spikes.
      ellipse(g, sx, tipY + 3, 3, 4, p.accent2);
      put(g, sx - 1, tipY, p.accent);
      rect(g, sx, root - 1, 1, 2, darken(p.accent2, 0.3));
    } else if (type === 'Tide') {
      poly(g, [[sx - 3, root + 1], [sx + sway, tipY], [sx + 4, root + 1]], p.accent2);
      put(g, sx + sway, tipY, p.accent);
    } else if (type === 'Volt' || type === 'Stone') {
      poly(g, [[sx - 2, root + 1], [sx, tipY], [sx + 3, root + 1]], p.accent2);
      put(g, sx, tipY, p.accent);
      put(g, sx - 1, root, p.dark);
    } else {
      // Frost and Gale: a short tuft, softened at the base.
      poly(g, [[sx - 2, root + 1], [sx + sway, tipY + 1], [sx + 3, root + 1]], lighten(p.belly, 0.15));
      put(g, sx, tipY + 1, p.belly);
    }
  }
}

/** Leathery wing: shoulder, elbow, wrist, three spars, scalloped membrane. */
function drakeWing(
  ctx: Ctx,
  shoulder: [number, number],
  elbow: [number, number],
  wrist: [number, number],
  far: boolean,
  settle: number,
): void {
  const { g, p } = ctx;
  const sx = shoulder[0];
  const sy = shoulder[1] + settle;
  const ex = elbow[0];
  const ey = elbow[1] + settle;
  const wx = wrist[0];
  const wy = wrist[1] + settle;
  const membrane = far ? mix(darken(p.body, 0.32), p.dark, 0.35) : mix(p.dark, p.accent2, 0.4);
  const bone = far ? darken(p.body, 0.35) : lighten(p.accent2, 0.25);
  // Spar tips fan off the wrist, back towards the flank.
  const tips: [number, number][] = [
    [wx - 4, wy + 7],
    [wx - 1, wy + 10],
    [wx + 3, wy + 12],
  ];
  poly(
    g,
    [[sx, sy], [ex, ey], [wx, wy], ...tips, [ex + 4, ey + 5], [sx + 3, sy + 4]],
    membrane,
  );
  // Leading edge, lit, then the elbow joint.
  const edge = Math.max(Math.abs(ex - sx), Math.abs(ey - sy), Math.abs(wx - ex), Math.abs(wy - ey), 1);
  for (let i = 0; i <= edge; i++) {
    const t = i / edge;
    const x = t < 0.5 ? sx + (ex - sx) * t * 2 : ex + (wx - ex) * (t - 0.5) * 2;
    const y = t < 0.5 ? sy + (ey - sy) * t * 2 : ey + (wy - ey) * (t - 0.5) * 2;
    put(g, Math.round(x), Math.round(y), lighten(bone, 0.3));
  }
  rect(g, ex - 1, ey - 1, 3, 2, bone);
  // The three spars, each ending in a claw, with the web scalloped between them.
  const spar = darken(membrane, 0.3);
  for (const [tx, ty] of tips) {
    thickLine(g, wx, wy, tx, ty, 1, spar);
    const steps = Math.max(Math.abs(tx - wx), Math.abs(ty - wy), 1);
    for (let k = 1; k < steps; k++) {
      const t = k / steps;
      const x = Math.round(wx + (tx - wx) * t);
      const y = Math.round(wy + (ty - wy) * t + Math.round(Math.sin(t * Math.PI) * 2));
      put(g, x, y - 1, mix(membrane, p.body, 0.35));
    }
    put(g, tx, ty, far ? darken(p.accent, 0.3) : lighten(p.accent, 0.35));
  }
  // Covert band at the shoulder.
  rect(g, sx - 2, sy + 1, 4, 3, far ? darken(p.accent2, 0.35) : p.accent2);
  put(g, sx - 2, sy + 1, lighten(p.accent2, 0.3));
}

function drakeHatchling(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 44;
  const sway = frame === 2 || frame === 3 ? 1 : 0;
  const shift = frame === 1 || frame === 2 ? 1 : 0;
  const fin = ctx.type === 'Tide';
  drakeTail(ctx, 18, cy + 1 + bob, 8, sway, fin);
  drakeWing(ctx, [39, cy - 4], [33, cy - 7], [27, cy - 2], true, 0);
  drakeLeg(ctx, 24, cy + 3, 5, 8, true, true);
  drakeLeg(ctx, 43, cy + 3, 5, 8, false, true);
  drakeBody(ctx, cy, -2, -1);
  drakeLeg(ctx, 20 + shift, cy + 2, 6, 10, true, false);
  drakeLeg(ctx, 42 + shift, cy + 2, 6, 10, false, false);
  drakeCrest(ctx, cy - 6 + bob, 2, 3, sway);
  drakeNeck(ctx, 44, cy - 6 + bob, 48, cy - 11 + bob, 4);
  drakeSkull(ctx, 49, cy - 13, [5.5, 5], 7, 3);
  drakeWing(ctx, [38, cy - 4], [32, cy - 5], [28, cy + 2], false, 0);
  put(g, 36, cy + 1 + bob, p.accent);
}

function drakeJuvenile(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 42;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  const shift = frame === 1 || frame === 2 ? 1 : 0;
  const fin = ctx.type === 'Tide';
  drakeTail(ctx, 18, cy + 1 + bob, 13, sway, fin);
  drakeWing(ctx, [40, cy - 5], [30, cy - 9], [23, cy - 1], true, 0);
  drakeLeg(ctx, 25, cy + 3, 5, 9, true, true);
  drakeLeg(ctx, 45, cy + 3, 5, 9, false, true);
  drakeBody(ctx, cy, 1, 0);
  drakeLeg(ctx, 21 + shift, cy + 2, 7, 12, true, false);
  drakeLeg(ctx, 44 + shift, cy + 2, 7, 12, false, false);
  drakeCrest(ctx, cy - 7 + bob, 3, 4, sway);
  drakeNeck(ctx, 45, cy - 7 + bob, 50, cy - 13 + bob, 5);
  drakeSkull(ctx, 51, cy - 15, [6, 5.5], 8, 5);
  drakeWing(ctx, [38, cy - 5], [29, cy - 7], [21, cy + 1], false, 0);
  put(g, 36, cy + 1 + bob, p.accent);
}

function drakeGreat(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 40;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  const shift = frame === 1 || frame === 2 ? 1 : 0;
  const fin = ctx.type === 'Tide';
  drakeTail(ctx, 17, cy + 1 + bob, 17, sway, fin);
  drakeWing(ctx, [41, cy - 7], [30, cy - 17], [21, cy - 8], true, 0);
  drakeLeg(ctx, 26, cy + 3, 6, 10, true, true);
  drakeLeg(ctx, 47, cy + 3, 6, 10, false, true);
  drakeBody(ctx, cy, 2, 1);
  drakeLeg(ctx, 22 + shift, cy + 2, 8, 13, true, false);
  drakeLeg(ctx, 46 + shift, cy + 2, 8, 13, false, false);
  drakeCrest(ctx, cy - 9 + bob, 4, 6, sway);
  drakeNeck(ctx, 46, cy - 8 + bob, 52, cy - 16 + bob, 6);
  drakeSkull(ctx, 53, cy - 18, [6.5, 6], 9, 8);
  drakeWing(ctx, [39, cy - 6], [29, cy - 15], [19, cy - 5], false, 0);
  put(g, 37, cy + 1 + bob, p.accent);
  put(g, 30, cy + 3 + bob, p.accent2);
}

function drakeFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) drakeHatchling(ctx);
  else if (ctx.evoStage === 1) drakeJuvenile(ctx);
  else drakeGreat(ctx);
}

/** Species the shared drake plan used to draw (Thistlevine is the deer line). */
const DRAKE_LINE = new Set([
  'Fernick',
  'Frondrake',
  'Elderfrond',
  'Marshwake',
  'Cloudhound',
  'Obsidrake',
  'Zaplet',
  'Staticub',
  'Capacitoad',
  'Frostcub',
]);

/* ------------------------------------------------------- the mantis line */

/**
 * A mantis family. The shared `insectMantis` plan was a stick with a head and
 * two bent arms, so Marlbug and Marlcarapace read as a grasshopper in boxing
 * gloves. This is a mantis: the abdomen lies out behind, the thorax stands
 * upright under a narrow pronotum, the head is a wide triangle on the end of it,
 * and the raptorial forelegs are a folded trap in front of the chest — coxa,
 * femur up-forward, tibia back down, spines on the inner edge facing the femur.
 * Marlbug crouches with the arms tight; Marlcarapace stands taller, opens the
 * trap and grows wing cases; the third build is a full mantis with wings.
 */

/** A raptorial foreleg: coxa, femur up, tibia folded back, spines inside. */
function mantisArm(
  ctx: Ctx,
  shoulder: [number, number],
  elbow: [number, number],
  tip: [number, number],
  spines: number,
  far: boolean,
): void {
  const { g, p, bob } = ctx;
  const sx = shoulder[0];
  const sy = shoulder[1] + bob;
  const ex = elbow[0];
  const ey = elbow[1] + bob;
  const tx = tip[0];
  const ty = tip[1] + bob;
  const bone = far ? darken(p.body, 0.28) : p.accent2;
  const blade = far ? darken(p.body, 0.4) : p.body;
  rect(g, sx - 1, sy - 1, 3, 3, far ? darken(p.body, 0.22) : lighten(p.body, 0.14));
  beam(ctx, sx, sy, ex, ey, bone, far ? 3 : 4);
  beam(ctx, ex, ey, tx, ty, blade, far ? 2 : 3);
  // Spines on the inner edge of the tibia: the trap reads as teeth.
  const segs = Math.max(3, spines);
  for (let i = 1; i <= segs; i++) {
    const t = (i - 0.5) / segs;
    const x = Math.round(ex + (tx - ex) * t);
    const y = Math.round(ey + (ty - ey) * t);
    rect(g, x, y - 1, 1, 1, far ? darken(p.belly, 0.35) : lighten(p.belly, 0.2));
    put(g, x, y - 2, far ? darken(p.belly, 0.25) : p.belly);
  }
  rect(g, ex - 1, ey - 1, 2, 2, far ? darken(p.accent2, 0.3) : lighten(p.accent2, 0.3));
  // Claw at the end of the fold, hooked back towards the femur.
  poly(g, [[tx, ty], [tx - 3, ty - 2], [tx - 2, ty + 1]], far ? darken(p.belly, 0.3) : lighten(p.belly, 0.25));
  put(g, tx - 3, ty - 2, far ? darken(p.belly, 0.2) : EYE_W);
}

/** Wide triangular head: apex forward, eyes on the corners, antennae back. */
function mantisHead(ctx: Ctx, hx: number, hy: number, size: number, sway: number): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  const w = 4 + size;
  const h = 3 + size;
  poly(
    g,
    [
      [hx - w, y - h],
      [hx + w + 1, y],
      [hx - w, y + h],
    ],
    p.body,
  );
  poly(
    g,
    [
      [hx - w + 1, y - h + 1],
      [hx + w - 2, y - 1],
      [hx - 1, y - 1],
    ],
    lighten(p.body, 0.2),
  );
  rect(g, hx - 2, y + h - 1, w + 1, 1, darken(p.body, 0.3));
  // Compound eyes on the wide corners, catchlit.
  for (const [ex, ey, ew] of [
    [hx - 1, y - 2, 3],
    [hx - 4, y - 2, 2],
  ] as [number, number, number][]) {
    rect(g, ex, ey, ew, 2, INK);
    put(g, ex, ey, EYE_W);
    put(g, ex, ey + 1, darken(p.dark, 0.1));
  }
  // Mandibles at the apex.
  poly(g, [[hx + 1, y + 1], [hx + 4, y + 2], [hx + 1, y + 3]], lighten(p.belly, 0.15));
  poly(g, [[hx, y + 3], [hx + 3, y + 4], [hx - 2, y + 4]], mix(p.belly, p.body, 0.4));
  // Antennae swept back over the pronotum.
  for (const [drop, len] of [
    [-1, 5],
    [2, 4],
  ] as [number, number][]) {
    let prevY = -99;
    for (let i = 1; i <= len; i++) {
      const px = hx - w + 1 - i;
      const py = y - h + 1 + drop + Math.round(i * 0.4) + (sway && i > len - 3 ? 1 : 0);
      // Fill the corner where the antenna steps down: a staircase of corner-touching pixels reads as
      // a dotted line at 8x, which is how a mantis ended up looking like it had beads on its head.
      if (prevY !== -99 && py !== prevY) put(g, px, prevY, darken(p.body, 0.22));
      put(g, px, py, darken(p.body, 0.22));
      if (i === len) put(g, px - 1, py, p.accent);
      prevY = py;
    }
  }
}

/** Abdomen laid out behind, tapering, with segment ridges and wing cases. */
function mantisAbdomen(ctx: Ctx, x: number, y: number, len: number, rise: number, wings: number): void {
  const { g, p, bob } = ctx;
  for (let i = 0; i < len; i++) {
    const t = i / Math.max(1, len - 1);
    const ax = x - i;
    const ay = y - Math.round(t * rise) + bob;
    const h = Math.max(2, Math.round(6 - t * 3.5));
    rect(g, ax, ay, 2, h, i % 2 === 0 ? p.body : darken(p.body, 0.14));
    put(g, ax, ay, lighten(p.body, 0.2));
    put(g, ax, ay + h - 1, darken(p.body, 0.32));
  }
  // A pale underside strip, so the abdomen has a lit side and a dark one.
  for (let i = 1; i < len - 1; i += 2) {
    const t = i / Math.max(1, len - 1);
    put(g, x - i, y - Math.round(t * rise) + 4 + Math.round(t * -2) + bob, mix(p.belly, p.body, 0.5));
  }
  // Wing cases: short over the base at stage two, long at stage three.
  if (wings > 0) {
    const wl = Math.round(len * (wings === 1 ? 0.6 : 0.9));
    for (let i = 0; i < wl; i++) {
      const t = i / wl;
      const ax = x - 1 - i;
      const ay = y - Math.round(t * rise) - 3 + bob;
      rect(g, ax, ay, 2, 3, i % 3 === 0 ? darken(p.accent2, 0.2) : mix(p.accent2, p.body, 0.4));
      put(g, ax, ay, lighten(p.accent2, 0.25));
      put(g, ax, ay + 2, darken(p.body, 0.28));
    }
  }
}

function mantisAmbusher(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const sway = frame === 2 || frame === 3 ? 1 : 0;
  const twitch = frame === 5 ? 1 : 0;
  // Far legs and the far arm first.
  spiderLeg(ctx, [32, 46], [30, 51], [30, 56], true);
  spiderLeg(ctx, [28, 46], [24, 50], [23, 56], true);
  mantisArm(ctx, [36, 33], [42, 26], [37, 31], 2, true);
  // Abdomen: hangs down and back off the thorax, a fat teardrop.
  mantisAbdomen(ctx, 29, 44, 13, -6, 0);
  // Thorax: tall, upright, the axis of the whole animal.
  ellipse(g, 33, 41 + bob, 6, 6.5, p.body);
  poly(g, [[27, 41 + bob], [33, 33 + bob], [39, 38 + bob], [34, 46 + bob]], mix(p.accent2, p.body, 0.45));
  for (let i = 0; i < 3; i++) put(g, 31 + i * 2, 37 + bob, p.belly);
  put(g, 29, 45 + bob, darken(p.body, 0.28));
  // Walking legs, close under the thorax.
  spiderLeg(ctx, [34, 46], [31, 52], [30, 58], false);
  spiderLeg(ctx, [29, 46], [24, 51], [21, 58], false);
  // Pronotum: short and thick, so it reads as a neck joint, not a neck.
  poly(g, [[31, 37 + bob], [32, 26 + bob], [37, 26 + bob], [34, 38 + bob]], p.body);
  put(g, 33, 31 + bob, lighten(p.body, 0.22));
  put(g, 35, 34 + bob, darken(p.body, 0.2));
  mantisHead(ctx, 39, 21, 2, sway + twitch);
  // The trap: two folded arms held in front of the face.
  mantisArm(ctx, [36, 34], [43, 26], [37, 31 + twitch], 3, false);
  put(g, 27, 39 + bob, p.accent);
}

function mantisStriker(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  const flex = frame === 1 || frame === 6 ? 1 : 0;
  spiderLeg(ctx, [32, 42], [30, 48], [30, 53], true);
  spiderLeg(ctx, [28, 42], [23, 47], [21, 53], true);
  mantisArm(ctx, [36, 29], [43, 21], [37, 26], 2, true);
  mantisAbdomen(ctx, 28, 40, 16, -7, 1);
  ellipse(g, 33, 37 + bob, 6.5, 7, p.body);
  poly(g, [[26, 37 + bob], [33, 28 + bob], [40, 34 + bob], [34, 43 + bob]], mix(p.accent2, p.body, 0.45));
  for (let i = 0; i < 4; i++) put(g, 30 + i * 2, 33 + bob, p.belly);
  put(g, 29, 42 + bob, darken(p.body, 0.28));
  spiderLeg(ctx, [34, 42], [31, 49], [30, 56], false);
  spiderLeg(ctx, [28, 42], [22, 48], [18, 56], false);
  poly(g, [[31, 34 + bob], [32, 19 + bob], [38, 19 + bob], [34, 35 + bob]], p.body);
  put(g, 33, 26 + bob, lighten(p.body, 0.22));
  put(g, 35, 30 + bob, darken(p.body, 0.2));
  mantisHead(ctx, 39, 13, 2.5, sway);
  // The trap, open and raised: this stage's silhouette.
  mantisArm(ctx, [36, 30], [44, 20 - flex], [37, 25], 4, false);
  put(g, 26, 35 + bob, p.accent);
  put(g, 24, 41 + bob, p.accent2);
}

function mantisGreat(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  const flex = frame === 1 || frame === 6 ? 1 : 0;
  spiderLeg(ctx, [32, 39], [30, 45], [30, 50], true);
  spiderLeg(ctx, [27, 39], [22, 44], [20, 50], true);
  mantisArm(ctx, [38, 28], [45, 20], [39, 26], 2, true);
  mantisAbdomen(ctx, 27, 37, 19, -8, 2);
  ellipse(g, 33, 34 + bob, 7, 7.5, p.body);
  poly(g, [[25, 34 + bob], [33, 25 + bob], [41, 31 + bob], [34, 40 + bob]], mix(p.accent2, p.body, 0.4));
  for (let i = 0; i < 5; i++) put(g, 29 + i * 2, 30 + bob, p.belly);
  put(g, 29, 39 + bob, darken(p.body, 0.28));
  spiderLeg(ctx, [34, 39], [31, 46], [30, 53], false);
  spiderLeg(ctx, [27, 39], [21, 45], [17, 53], false);
  poly(g, [[31, 31 + bob], [32, 15 + bob], [38, 15 + bob], [34, 32 + bob]], p.body);
  put(g, 33, 22 + bob, lighten(p.body, 0.22));
  put(g, 35, 27 + bob, darken(p.body, 0.2));
  mantisHead(ctx, 39, 9, 3, sway);
  mantisArm(ctx, [37, 29], [45, 18 - flex], [38, 24], 5, false);
  // Chitin crest along the pronotum: the third build earns its own shape.
  for (let i = 0; i < 3; i++) {
    const sx = 33 + i * 2;
    const sy = 24 - i * 4 + bob;
    poly(g, [[sx, sy], [sx + 2, sy - 3], [sx + 3, sy + 1]], p.accent2);
    put(g, sx + 2, sy - 3, p.accent);
  }
  put(g, 26, 32 + bob, p.accent);
}

function mantisFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) mantisAmbusher(ctx);
  else if (ctx.evoStage === 1) mantisStriker(ctx);
  else mantisGreat(ctx);
}

/** Species the shared mantis plan used to draw. */
const MANTIS_LINE = new Set(['Marlbug', 'Marlcarapace']);

/* --------------------------------------------------------- the bee line */

/**
 * A bee family. Hearthbug is the only species the dex puts on the shared
 * `insectBee` plan, and it was a striped blob with two pale ovals pasted on.
 * This one has its mass in the right places: a banded abdomen with seam shading
 * and a stinger that swings, a thorax with a fur collar and collar plates, a head
 * with compound eyes, mandibles and bent antennae, two pairs of veined membrane
 * wings hung off the thorax, and six jointed legs on the ground. Wings furl,
 * half-open and spread across the three builds, and the band count climbs.
 */

/**
 * One membrane wing: a lens filled by distance to the root-tip axis, so a
 * narrow wing is still a solid panel with a lit plane and a dark outline,
 * instead of the one-pixel sliver a thin quad scanline fill produces.
 */
function beeWing(
  ctx: Ctx,
  root: [number, number],
  tip: [number, number],
  width: number,
  far: boolean,
  sweep: number,
): void {
  const { g, p, bob } = ctx;
  const rx = root[0];
  const ry = root[1] + bob;
  const tx = tip[0];
  const ty = tip[1] + bob;
  const dx = tx - rx;
  const dy = ty - ry;
  const len2 = dx * dx + dy * dy;
  if (len2 < 4) return;
  const len = Math.sqrt(len2);
  // `belly` is a dark tone in some palettes, so the membrane is built from
  // `light` and the accent instead: a pale panel in every family.
  // The far wing is only a shade darker than the near one: a wing is
  // translucent, and a dark far wing reads as a black arc over the back.
  const membrane = far ? mix(lighten(p.light, 0.2), p.accent2, 0.35) : mix(lighten(p.light, 0.45), p.accent2, 0.3);
  const edge = far ? darken(p.body, 0.4) : darken(p.dark, 0.15);
  const vein = far ? darken(p.body, 0.24) : darken(membrane, 0.3);
  const minX = Math.min(rx, tx) - width - 2;
  const maxX = Math.max(rx, tx) + width + 2;
  const minY = Math.min(ry, ty) - width - 2;
  const maxY = Math.max(ry, ty) + width + 2 + Math.abs(sweep);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const px = x - rx;
      const py = y - ry - sweep * 0.05;
      const t = (px * dx + py * dy) / len2;
      if (t < 0 || t > 1) continue;
      // Perpendicular distance from the axis, and the wing's half-width at t.
      const d = Math.abs(px * dy - py * dx) / len;
      const half = Math.max(1, width * Math.sin(Math.PI * Math.min(1, t * 1.06)));
      if (d > half) continue;
      put(g, x, y, d > half - 1 ? darken(membrane, 0.16) : membrane);
    }
  }
  // A dark leading edge along the axis, which is what reads as the wing's
  // outline at sprite scale; a dark rim around a narrow lens is mostly rim.
  const steps = Math.max(Math.abs(tx - rx), Math.abs(ty - ry), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    put(g, Math.round(rx + (tx - rx) * t), Math.round(ry + (ty - ry) * t), edge);
  }
  // Veins fanning from the root, and a lit streak near the leading edge.
  for (const vt of [0.4, 0.68]) {
    const vx = rx + dx * vt;
    const vy = ry + dy * vt;
    for (let k = 1; k <= width; k++) {
      const nx = (dy / len) * k * 0.7;
      const ny = (-dx / len) * k * 0.7;
      if (k <= width * Math.sin(Math.PI * vt)) put(g, Math.round(vx + nx), Math.round(vy + ny), vein);
    }
  }
  rect(g, rx, ry - 1, 2, 2, darken(p.dark, 0.12));
  put(g, tx, ty, far ? darken(p.belly, 0.25) : lighten(p.belly, 0.4));
}

/** Banded abdomen with seam shadows, a lit top and a swinging stinger. */
function beeAbdomen(ctx: Ctx, cx: number, cy: number, r: [number, number], bands: number, sway: number): void {
  const { g, p, bob } = ctx;
  const y = cy + bob;
  ellipse(g, cx, y, r[0], r[1], p.body);
  for (let i = 1; i <= bands; i++) {
    const bx = cx - r[0] + Math.round((i * (r[0] * 2 - 2)) / (bands + 1));
    const half = Math.round(r[1] * 0.78);
    for (let k = -half; k <= half; k++) {
      const t = k / r[1];
      if (Math.abs(t) > 0.86) continue;
      put(g, bx + Math.round(t * t * 2), y + k, i % 2 === 0 ? p.accent2 : darken(p.body, 0.36));
      put(g, bx + Math.round(t * t * 2) + 1, y + k, darken(p.body, 0.12));
    }
  }
  ellipse(g, cx - 1, y - Math.round(r[1] * 0.58), Math.round(r[0] * 0.5), 1, lighten(p.body, 0.28));
  for (let x = cx - Math.round(r[0] * 0.7); x <= cx + Math.round(r[0] * 0.7); x++) {
    const d = Math.abs(x - cx) / r[0];
    put(g, x, y + Math.round(r[1] * (0.74 + d * 0.18)), mix(p.belly, p.body, 0.5));
    put(g, x, y + Math.round(r[1] * (0.88 + d * 0.1)), darken(p.body, 0.38));
  }
  // Stinger: a tapered spike off the rear tip, swinging with the pose.
  const sx = cx - r[0];
  const sy = y + 1;
  for (let i = 0; i < 4; i++) {
    rect(g, sx - i, sy + Math.round(i * 0.4) + (i > 1 ? sway : 0), 1, Math.max(1, 3 - i), darken(p.dark, 0.1));
  }
  put(g, sx - 4, sy + 2 + sway, EYE_W);
}

/** Head with compound eyes, mandibles and bent antennae. */
function beeHead(ctx: Ctx, hx: number, hy: number, size: number, sway: number): void {
  const { g, p, bob } = ctx;
  const y = hy + bob;
  const r = 3.5 + size;
  ellipse(g, hx, y, r, r - 0.5, p.body);
  ellipse(g, hx - 1, y - Math.round(r * 0.5), 2, 1, lighten(p.body, 0.26));
  for (const [ex, ey, ew] of [
    [hx + 1, y - 2, 3],
    [hx - 3, y - 2, 2],
  ] as [number, number, number][]) {
    rect(g, ex, ey, ew, 3, INK);
    put(g, ex, ey, EYE_W);
    put(g, ex + ew - 1, ey + 2, darken(p.dark, 0.1));
  }
  poly(g, [[hx + 1, y + 3], [hx + r + 1, y + 4], [hx + 1, y + 5]], mix(p.belly, p.body, 0.35));
  put(g, hx + r, y + 4, lighten(p.belly, 0.2));
  rect(g, hx - 2, y + 3, 3, 1, darken(p.body, 0.32));
  for (const [dx, len] of [
    [1, 4],
    [2, 3],
  ] as [number, number][]) {
    for (let i = 1; i <= len; i++) {
      const px = hx + Math.round(i * 0.6) + dx;
      const py = y - r - i + (sway && i > 2 ? 1 : 0);
      put(g, px, py, darken(p.body, 0.26));
    }
    put(g, hx + Math.round(len * 0.6) + dx + 1, y - r - len, p.accent);
    put(g, hx + Math.round(len * 0.6) + dx + 2, y - r - len - 1, p.accent);
  }
}

/** Thorax with a fur collar, collar plates and a lit back. */
function beeThorax(ctx: Ctx, cx: number, cy: number, r: number): void {
  const { g, p, bob } = ctx;
  const y = cy + bob;
  ellipse(g, cx, y, r, r - 0.5, p.body);
  poly(g, [[cx - r + 2, y - 2], [cx + r - 2, y - 3], [cx + r - 3, y + 2], [cx - r + 2, y + 2]], mix(p.accent2, p.body, 0.4));
  ellipse(g, cx - 1, y - Math.round(r * 0.72), Math.round(r * 0.55), 1, lighten(p.body, 0.24));
  rect(g, cx - r + 1, y + Math.round(r * 0.55), r * 2 - 2, 1, darken(p.body, 0.32));
  for (let i = 0; i < 3; i++) {
    const fx = cx + r - 1 + (i % 2);
    const fy = y - 3 + i * 2;
    rect(g, fx, fy, 2, 1, i === 1 ? p.accent : lighten(p.belly, 0.2));
    put(g, fx + 2, fy, mix(p.belly, p.body, 0.4));
  }
}

function beeHatchling(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 42;
  const sway = frame === 2 || frame === 3 ? 1 : 0;
  const shimmer = frame === 1 || frame === 6 ? 1 : 0;
  spiderLeg(ctx, [43, 43], [45, 48], [45, 54], true);
  spiderLeg(ctx, [38, 44], [39, 50], [39, 55], true);
  spiderLeg(ctx, [32, 44], [27, 48], [24, 55], true);
  beeWing(ctx, [38, 40], [17, 28], 4, true, 0);
  beeAbdomen(ctx, 23, cy + 2, [9, 8], 3, sway);
  beeThorax(ctx, 36, cy - 1, 6);
  spiderLeg(ctx, [44, 43], [48, 48], [50, 57], false);
  spiderLeg(ctx, [38, 44], [37, 50], [36, 58], false);
  spiderLeg(ctx, [32, 44], [26, 49], [22, 58], false);
  beeWing(ctx, [37, 40], [15, 28], 5, false, shimmer);
  beeHead(ctx, 46, cy - 4, 1, sway);
  put(g, 30, cy - 3 + bob, p.accent);
  put(g, 26, cy + 5 + bob, p.accent2);
}

function beeForager(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 40;
  const sway = frame === 2 || frame === 3 ? 1 : 0;
  const shimmer = frame === 1 || frame === 6 ? 1 : 0;
  spiderLeg(ctx, [44, 41], [46, 46], [46, 51], true);
  spiderLeg(ctx, [39, 42], [40, 48], [40, 53], true);
  spiderLeg(ctx, [32, 42], [26, 46], [22, 53], true);
  beeWing(ctx, [39, 38], [20, 15], 5, true, 0);
  beeAbdomen(ctx, 22, cy + 2, [10, 9], 4, sway);
  beeThorax(ctx, 37, cy - 1, 6.5);
  spiderLeg(ctx, [45, 41], [49, 46], [51, 55], false);
  spiderLeg(ctx, [39, 42], [38, 48], [37, 56], false);
  spiderLeg(ctx, [32, 42], [25, 47], [21, 56], false);
  beeWing(ctx, [38, 38], [18, 13], 6, false, shimmer);
  beeHead(ctx, 47, cy - 4, 1, sway);
  put(g, 30, cy - 2 + bob, p.accent);
  put(g, 26, cy + 6 + bob, p.accent2);
}

function beeQueen(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const cy = 38;
  const sway = frame === 2 || frame === 3 ? 2 : 0;
  const shimmer = frame === 1 || frame === 6 ? 1 : 0;
  spiderLeg(ctx, [45, 39], [47, 44], [48, 49], true);
  spiderLeg(ctx, [40, 40], [41, 46], [41, 51], true);
  spiderLeg(ctx, [32, 40], [25, 44], [21, 51], true);
  beeWing(ctx, [40, 36], [22, 6], 6, true, 0);
  beeAbdomen(ctx, 20, cy + 3, [11, 10], 5, sway);
  beeThorax(ctx, 38, cy - 1, 7);
  spiderLeg(ctx, [46, 39], [50, 45], [52, 53], false);
  spiderLeg(ctx, [40, 40], [39, 47], [38, 54], false);
  spiderLeg(ctx, [32, 40], [24, 46], [20, 54], false);
  beeWing(ctx, [39, 36], [19, 5], 7, false, shimmer);
  beeHead(ctx, 48, cy - 4, 1.5, sway);
  for (let i = 0; i < 3; i++) {
    const sx = 34 + i * 3;
    poly(g, [[sx, cy - 9 + bob], [sx + 1, cy - 13 - i + bob], [sx + 2, cy - 9 + bob]], lighten(p.belly, 0.2));
    put(g, sx + 1, cy - 13 - i + bob, EYE_W);
  }
  put(g, 30, cy - 2 + bob, p.accent);
  put(g, 26, cy + 7 + bob, p.accent2);
}

function beeFamily(ctx: Ctx): void {
  if (ctx.evoStage === 0) beeHatchling(ctx);
  else if (ctx.evoStage === 1) beeForager(ctx);
  else beeQueen(ctx);
}

/** Species the shared bee plan used to draw (Hearthbug is the only one). */
const BEE_LINE = new Set(['Hearthbug']);

function scaleAbout(g: Grid, s: number): Grid {
  if (Math.abs(s - 1) < 0.01) return g;
  const h = g.length;
  const w = g[0].length;
  const out = grid(w, h);
  const ax = Math.floor(w / 2);
  const ay = h - 3;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.round(ax + (x - ax) / s);
      const sy = Math.round(ay + (y - ay) / s);
      if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;
      out[y][x] = g[sy][sx];
    }
  }
  return out;
}

/* ------------------------------------------------------- the Emberling line */





function coalEye(ctx: Ctx, x: number, y: number): void {
  const { g, p } = ctx;
  rect(g, x, y, 2, 2, lighten(p.accent, 0.35));
  put(g, x + 1, y + 1, '#ffffff');
  rect(g, x - 1, y - 1, 4, 1, INK);
}

/** A connected crack: two-pixel zigzag segments, not a dotted line. */
function coalSeam(ctx: Ctx, x: number, y: number, legs: [number, number][], col: string): void {
  const { g } = ctx;
  let cx = x;
  let cy = y;
  for (const [dx, dy] of legs) {
    thickLine(g, cx, cy, cx + dx, cy + dy, 2, col);
    cx += dx;
    cy += dy;
  }
}

function wolfPup(ctx: Ctx): void {
  const { g, p, bob, frame, detail } = ctx;
  const ground = 60;
  const cy = 46 + bob;
  const sway = Math.round(Math.sin((frame / 8) * Math.PI * 2) * 2);
  const licking = frame === 2 || frame === 3 || frame === 6;
  /*
   * Silhouette first (0.76.27). The note: "A hearth-coal the size of a boot on
   * four stub legs, split into glowing seams, with a snout of black cinder."
   *
   * The shipped plan is a wolf — horizontal barrel, brush tail, ears on a lifted
   * head, candle flame on the tail. That is a cat holding a fire. This is the
   * coal: a cone of grit on four stub legs, broken along the top, one shoulder, a
   * blunt snout at coal height, a flame at the crown as the highest point.
   *
   * Tones are inverted from the type ramp on purpose: the mass is `p.dark` (coal)
   * and the amber `p.accent` is only the seam and the flame. Drawn the other way
   * round the heap came out bright orange, which is a fire creature, not a coal.
   */
  const coal = mix(p.dark, INK, 0.55);
  const coalLit = mix(p.dark, p.body, 0.25);
  // Stub legs, spaced with background between them.
  rect(g, 16, ground - 6, 3, 6, darken(coal, 0.15));
  rect(g, 21, ground - 6, 3, 6, darken(coal, 0.15));
  rect(g, 27, ground - 7, 3, 7, coal);
  rect(g, 33, ground - 7, 3, 7, coal);
  // The heap: a cone with a broken shoulder, stepped so it reads as heaped grit.
  poly(
    g,
    [
      [17, ground - 6],
      [20, cy - 2],
      [24, cy - 9],
      [29, cy - 13],
      [33, cy - 10],
      [38, cy - 4],
      [40, ground - 6],
    ],
    coal,
  );
  ellipse(g, 24, cy - 2, 8, 6, coal);
  ellipse(g, 34, cy + 1, 7, 5, darken(coal, 0.15));
  poly(g, [[29, cy - 13], [33, cy - 11], [35, cy - 6], [31, cy - 5]], coal);
  // Lit crown on the upper left, dark where the heap meets the floor.
  rect(g, 22, cy - 8, 4, 1, coalLit);
  rect(g, 26, cy - 11, 3, 1, coalLit);
  rect(g, 19, ground - 7, 6, 1, darken(coal, 0.35));
  // The seam: one connected crack from the shoulder down the flank.
  coalSeam(ctx, 30, cy - 9, [
    [-1, 2],
    [2, 2],
    [-1, 2],
    [2, 1],
  ], p.accent);
  put(g, 30, cy - 8, lighten(p.accent, 0.5));
  // Snout: a blunt wedge off the front at coal height.
  poly(g, [[37, cy + 1], [44, cy - 1], [45, cy + 2], [38, cy + 4]], coal);
  put(g, 44, cy + 2, INK);
  rect(g, 40, cy + 3, 3, 1, darken(coal, 0.3));
  // The flame at the crown: three jagged tongues, the tallest point of the animal.
  poly(g, [[29, cy - 14], [30, cy - 20], [32, cy - 16], [33, cy - 22], [34, cy - 15], [31, cy - 13]], p.accent);
  put(g, 31, cy - 18, lighten(p.accent, 0.35));
  put(g, 33, cy - 19, p.belly);
  if (licking) put(g, 33, cy - 23, lighten(p.accent, 0.5));
  coalEye(ctx, 39, cy);
  ctx.geo = { cx: 29, cy: cy - 4, rx: 12, ry: 8, hx: 40, hy: cy - 2, hr: 6, legTop: ground - 7, ground };
  if (sway !== 0) put(g, 16, cy + 2, darken(coal, 0.3));
  if (detail > 0) put(g, 26, cy + 3, coalLit);
}

function wolfCinder(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 60;
  const cy = 42 + bob;
  const coal = mix(p.dark, INK, 0.55);
  const coalLit = mix(p.dark, p.body, 0.3);
  /*
   * Stage two grows the heap rather than decorating it: taller shoulder, a ridge
   * of shed cinders along the top, a longer seam, and the flame spread into three
   * tongues at the crown. Same four stub legs, so the line still reads as one
   * animal getting bigger.
   */
  rect(g, 15, ground - 8, 3, 8, darken(coal, 0.15));
  rect(g, 21, ground - 8, 3, 8, darken(coal, 0.15));
  rect(g, 30, ground - 9, 4, 9, coal);
  rect(g, 37, ground - 9, 4, 9, coal);
  poly(
    g,
    [
      [14, ground - 8],
      [18, cy - 4],
      [24, cy - 13],
      [31, cy - 17],
      [37, cy - 12],
      [42, cy - 4],
      [43, ground - 8],
    ],
    coal,
  );
  ellipse(g, 22, cy - 3, 9, 7, coal);
  ellipse(g, 36, cy + 1, 8, 6, darken(coal, 0.15));
  // The cinder ridge: shed flakes stacked along the top edge, each a step.
  for (const [x, y, w] of [
    [24, cy - 13, 4],
    [28, cy - 16, 4],
    [33, cy - 14, 3],
    [36, cy - 10, 3],
  ]) {
    rect(g, x, y, w, 2, coalLit);
    rect(g, x + 1, y - 1, w - 1, 1, mix(coalLit, p.belly, 0.4));
  }
  rect(g, 19, cy - 10, 5, 1, coalLit);
  rect(g, 17, ground - 9, 7, 1, darken(coal, 0.35));
  // A seam that now crosses the whole chest.
  coalSeam(ctx, 31, cy - 12, [
    [-2, 3],
    [3, 2],
    [-2, 3],
    [3, 2],
    [-1, 2],
  ], p.accent);
  put(g, 30, cy - 9, lighten(p.accent, 0.5));
  put(g, 33, cy - 4, lighten(p.accent, 0.3));
  // Snout, longer than stage one's, still at coal height.
  poly(g, [[41, cy + 1], [49, cy - 2], [50, cy + 2], [42, cy + 4]], coal);
  put(g, 49, cy + 2, INK);
  rect(g, 44, cy + 3, 4, 1, darken(coal, 0.3));
  // Three tongues of flame at the crown.
  poly(g, [[31, cy - 17], [32, cy - 25], [34, cy - 19], [35, cy - 26], [37, cy - 17], [34, cy - 15]], p.accent);
  poly(g, [[28, cy - 15], [29, cy - 21], [31, cy - 16]], p.accent);
  put(g, 33, cy - 22, lighten(p.accent, 0.35));
  put(g, 35, cy - 22, p.belly);
  coalEye(ctx, 44, cy);
  ctx.geo = { cx: 29, cy: cy - 6, rx: 14, ry: 9, hx: 45, hy: cy - 2, hr: 6, legTop: ground - 9, ground };
  if (frame === 3 || frame === 4) put(g, 36, cy - 27, lighten(p.accent, 0.6));
}

function wolfPyre(ctx: Ctx): void {
  const { g, p, bob, frame } = ctx;
  const ground = 62;
  const cy = 40 + bob;
  const coal = mix(p.dark, INK, 0.55);
  const coalLit = mix(p.dark, p.body, 0.3);
  /*
   * The note: "Tall as a pony and warm as an oven, a furnace under a hide of
   * cooled lava cracked open at the chest seams." So: a standing furnace mass,
   * taller than it is wide, on four strong legs, with the chest cracked open and
   * the crown burning. The horse-sized read is in the *proportion*, not in a
   * wolf's barrel — a furnace does not have a tail.
   */
  // Legs: two pairs, thicker and longer than the pup's, planted wide.
  rect(g, 16, ground - 16, 4, 16, darken(coal, 0.15));
  rect(g, 23, ground - 16, 4, 16, darken(coal, 0.15));
  rect(g, 33, ground - 17, 5, 17, coal);
  rect(g, 41, ground - 17, 5, 17, coal);
  // The furnace body: a tall mass, shoulders above the hips, belly full.
  poly(
    g,
    [
      [14, ground - 16],
      [16, cy - 6],
      [21, cy - 18],
      [31, cy - 22],
      [42, cy - 16],
      [46, cy - 4],
      [45, ground - 17],
    ],
    coal,
  );
  ellipse(g, 30, cy - 2, 15, 12, coal);
  // Lava hide: lit plates over the shoulders and haunches.
  rect(g, 22, cy - 15, 6, 2, coalLit);
  rect(g, 38, cy - 12, 6, 2, coalLit);
  rect(g, 17, cy - 4, 4, 2, coalLit);
  // The chest, cracked open: a broad seam with two branches, the brightest thing
  // on the animal after the crown.
  coalSeam(ctx, 32, cy - 14, [
    [-2, 4],
    [4, 2],
    [-3, 4],
    [4, 2],
  ], p.accent);
  coalSeam(ctx, 34, cy - 6, [
    [3, 2],
    [-2, 3],
  ], lighten(p.accent, 0.2));
  rect(g, 31, cy - 9, 2, 3, lighten(p.accent, 0.55));
  rect(g, 36, cy - 4, 2, 2, lighten(p.accent, 0.4));
  // Head: a blunt cinder muzzle off the shoulder, no wolf skull.
  poly(g, [[44, cy - 10], [52, cy - 13], [54, cy - 7], [46, cy - 4]], coal);
  put(g, 53, cy - 7, INK);
  // Crown: a mane of flame along the top of the mass.
  poly(g, [[22, cy - 19], [24, cy - 27], [27, cy - 21], [29, cy - 29], [32, cy - 22], [34, cy - 28], [37, cy - 18], [33, cy - 16]], p.accent);
  put(g, 27, cy - 24, lighten(p.accent, 0.35));
  put(g, 31, cy - 25, lighten(p.accent, 0.5));
  put(g, 34, cy - 23, p.belly);
  if (frame === 2 || frame === 5) put(g, 29, cy - 31, lighten(p.accent, 0.6));
  coalEye(ctx, 47, cy - 8);
  ctx.geo = { cx: 30, cy: cy - 4, rx: 15, ry: 12, hx: 48, hy: cy - 8, hr: 7, legTop: ground - 17, ground };
}

function emberWolf(ctx: Ctx): void {
  // evoStage is the stage index (0, 1, 2); detail clamps at 2 and cannot tell
  // stage 2 from stage 3.
  if (ctx.evoStage === 0) wolfPup(ctx);
  else if (ctx.evoStage === 1) wolfCinder(ctx);
  else wolfPyre(ctx);
}

/** The three names that get the bespoke wolf skeleton instead of a body plan. */
const WOLF_LINE = new Set(['Emberling', 'Cinderpup', 'Pyrewolf']);

/** A 96x96 creature with an eight-frame idle. Frame 7 is a blink. */
/**
 * Authored silhouette data: the shape an animal has, separate from which body plan it
 * is drawn on and from its palette.
 *
 * The duplicate audit found 89 same-stage pairs at 0.90 IoU or above because a plan, a
 * form and a stage together are one shape. This is the missing axis: `bulk`, `stance`,
 * `neck` and `back` are applied over the finished plan by `shapeBody`, so two species on
 * the same plan and stage can be a wide low toad and a narrow standing fox.
 *
 * Only species with an entry change; everything else keeps the shape it always had, which
 * is what makes this safe to add to a roster this size.
 */
export type BackKind = 'none' | 'ridge' | 'spikes' | 'hump' | 'shell' | 'fin';

export type Silhouette = {
  /** Torso width in 96-grid pixels; negative narrows, positive broadens. -5..5 */
  bulk?: number;
  /** How far the legs splay out below the body. -4..4 */
  stance?: number;
  /** Head band shift; negative draws the head back over the body, positive thrusts it. -3..3 */
  neck?: number;
  /**
   * Whole-body lean: the torso and head shear forward (+) or back (-) from the feet, which
   * changes the mass distribution rather than just the width. -3..3
   */
  lean?: number;
  /** Structure along the top contour: what the animal carries on its back. */
  back?: BackKind;
};

const SHAPE_DEFAULT: Silhouette = { bulk: 0, stance: 0, neck: 0, back: 'none' };

/**
 * Authored per line, so an evolution keeps its body shape (a narrow fox does not become a
 * wide toad), and per species where a lone creature needs its own stance.
 */
const SHAPE_BY_NAME: Record<string, Silhouette> = {
  // ---- quad: the Frost / Obsidian / Volt cluster (stage 1 cats and drakes) ----
  // ---- quad: the Tide / Ember pups and hounds ----
  // ---- quad: the slag and ash lines ----
  // ---- biped: imps, golems, knights, hooded ----
  Stalkthorn: { bulk: 2, stance: -1, neck: 2, back: 'spikes' },
  // ---- blob ----
  Depthlamp: { bulk: -2, stance: 1, neck: 0 },
  Dynamo: { bulk: 2, stance: -1, neck: 1 },
  Mossip: { bulk: -1, stance: 1 },
  // ---- insect: moths ----
  // ---- serpent: wyrms ----
  // ---- avian: the repinned birds ----
};

function shapeFor(name: string, lineName?: string): Silhouette {
  return SHAPE_BY_NAME[name] ?? (lineName ? SHAPE_BY_NAME[lineName] : undefined) ?? SHAPE_DEFAULT;
}

/** What a creature is doing this frame. Art reads it; nothing else depends on it. */
export type CreatureMood = 'idle' | 'hurt' | 'walk' | 'attack' | 'faint';

/**
 * How a body plan moves.
 *
 * Every creature used to breathe the same one-pixel bob, which is why a sway-backed serpent, a
 * front-loaded boar and a chitin thorax all animated identically. The profile below is per body
 * plan: the amplitude and the frame offset say where the mass is and how long it takes to settle,
 * `lag` is how far behind the torso the carried appendages run, and `stride` is how far the legs
 * swing when the plan walks.
 */
type MotionProfile = {
  /** Breathing amplitude in pixels. */
  amp: number;
  /** Frame offset in radians, so families do not breathe in lockstep. */
  phase: number;
  /** How far behind the torso the carried appendages run, in radians. */
  lag: number;
  lagGain: number;
  /** How far the legs swing in a walk, in pixels. */
  stride: number;
  /** How far the body leans forward in an attack, in pixels across the whole body. */
  lean: number;
  /**
   * How much of the breath becomes a shear instead of a translation. A one-pixel stalk tears if its
   * base and its tip move by different whole pixels, so heavy frames heave the chest with the shear
   * (which moves the whole silhouette) rather than lifting the body further off the ground.
   */
  heave: number;
};

function motionFor(arch: Arch, form: number): MotionProfile {
  switch (arch) {
    case 'blob':
      // A soft mass has the biggest excursion and the slowest settle: the whole body is the wobble.
      // A 1 px lean rounds away on a wide flat mass: Glacern's attack frame was identical to its
      // idle frame. A soft body lunges two pixels, like a standing one.
      return { amp: 1.4, phase: 0, lag: 1.1, lagGain: 1.0, stride: 0, lean: 2, heave: 0.9 };
    case 'serpent':
      // The spine does the work, so the head lags the coil by nearly a quarter of the loop.
      return { amp: 1.2, phase: 0.4, lag: 1.4, lagGain: 0.9, stride: 0, lean: 1, heave: 0.5 };
    case 'avian':
      // Bird breathing sits high and quick, and the tail fan trails the chest.
      return { amp: 1.0, phase: 0.8, lag: 1.2, lagGain: 0.9, stride: 0, lean: 1, heave: 0.4 };
    case 'insect':
      // A chitin shell does not expand: it ticks, one frame on and one frame off.
      return { amp: 0.5, phase: 0, lag: 0.5, lagGain: 0.4, stride: 0, lean: 1, heave: 0.2 };
    case 'biped':
      // Shoulders lead and the hips follow: a standing biped breathes from the chest up.
      return { amp: 1.1, phase: 0.2, lag: 1.1, lagGain: 0.7, stride: 1, lean: 2, heave: 0.5 };
    default:
      // Quadrupeds, by frame: a heavy front-loaded chest heaves slowly, a sway-backed long body
      // ripples with a phase offset, and the low frame barely moves at all.
      if (form === 2) return { amp: 1.3, phase: 0, lag: 1.1, lagGain: 0.8, stride: 1, lean: 2, heave: 0.8 };
      if (form === 3) return { amp: 0.8, phase: 2.1, lag: 0.8, lagGain: 0.6, stride: 1, lean: 1, heave: 0.3 };
      if (form === 4 || form === 6) return { amp: 1.4, phase: 0.6, lag: 1.3, lagGain: 1.0, stride: 1, lean: 2, heave: 0.7 };
      return { amp: 1.3, phase: 0.3, lag: 0.9, lagGain: 0.7, stride: 1, lean: 2, heave: 0.6 };
  }
}

/** 4-connected labels of the ink, one id per mass, -1 for empty. */
function labelInk(g: Grid): Int32Array {
  const h = g.length;
  const w = g[0]?.length ?? 0;
  const labels = new Int32Array(w * h).fill(-1);
  let next = 0;
  const stack: number[] = [];
  for (let i = 0; i < labels.length; i++) {
    if (labels[i] !== -1 || !g[(i / w) | 0]?.[i % w]) continue;
    const id = next++;
    labels[i] = id;
    stack.push(i);
    while (stack.length) {
      const at = stack.pop()!;
      const x = at % w;
      const y = (at / w) | 0;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const ni = ny * w + nx;
        if (labels[ni] !== -1 || !g[ny][nx]) continue;
        labels[ni] = id;
        stack.push(ni);
      }
    }
  }
  return labels;
}

/**
 * Reconnect exactly what the pose separated, and nothing else.
 *
 * A shear rasterises into diagonal steps and a squash can drop a row, so a one-pixel join can come
 * apart into two masses that were one mass in the drawing. The label grid carries each drawn mass
 * through the transform, so the repair can be exact: any authored mass that arrives in more than one
 * piece is bridged back together with a one-pixel seam in its own colour. Decorations that were
 * authored to float (a song note, a spore) were already separate masses, so they are left alone.
 */
function reconnectLabels(g: Grid, labels: Int32Array): void {
  const h = g.length;
  const w = g[0]?.length ?? 0;
  const byLabel = new Map<number, number[]>();
  for (let i = 0; i < labels.length; i++) {
    const l = labels[i];
    if (l < 0) continue;
    const list = byLabel.get(l) ?? [];
    list.push(i);
    byLabel.set(l, list);
  }
  for (const pixels of byLabel.values()) {
    if (pixels.length < 2) continue;
    // Split this authored mass into its post-pose pieces.
    const seen = new Set<number>();
    const pieces: number[][] = [];
    for (const startAt of pixels) {
      if (seen.has(startAt)) continue;
      const piece: number[] = [];
      const stack = [startAt];
      seen.add(startAt);
      while (stack.length) {
        const at = stack.pop()!;
        piece.push(at);
        const x = at % w;
        const y = (at / w) | 0;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const ni = ny * w + nx;
          if (seen.has(ni) || labels[ni] < 0 || !pixels.includes(ni)) continue;
          seen.add(ni);
          stack.push(ni);
        }
      }
      pieces.push(piece);
    }
    if (pieces.length < 2) continue;
    pieces.sort((a, b) => b.length - a.length);
    const main = pieces[0];
    for (const piece of pieces.slice(1)) {
      let best: { ax: number; ay: number; bx: number; by: number; d: number } | null = null;
      for (const at of piece) {
        const ax = at % w;
        const ay = (at / w) | 0;
        for (const other of main) {
          const bx = other % w;
          const by = (other / w) | 0;
          const d = Math.abs(ax - bx) + Math.abs(ay - by);
          if (d <= 6 && (!best || d < best.d)) best = { ax, ay, bx, by, d };
        }
      }
      if (!best) continue;
      const steps = Math.max(Math.abs(best.bx - best.ax), Math.abs(best.by - best.ay));
      const seam = g[best.by][best.bx];
      for (let t = 0; t <= steps; t++) {
        const x = Math.round(best.ax + ((best.bx - best.ax) * t) / Math.max(1, steps));
        const y = Math.round(best.ay + ((best.by - best.ay) * t) / Math.max(1, steps));
        if (!g[y]?.[x]) g[y][x] = seam;
      }
    }
  }
}

/** The motion a single frame of a single creature is showing. */
export type Motion = {
  /** Vertical body offset in pixels: the breath. */
  bob: number;
  /** The same breath, delayed: carried appendages use this instead of `bob`. */
  lag: number;
  /** Leg swing in pixels (walk). */
  stride: number;
  /** Lateral body offset in pixels (walk). */
  sway: number;
};

/**
 * Warp the drawn sprite into a pose.
 *
 * Applied after the art is drawn and before the ink outline, so the outline follows the pose
 * instead of being cut by it. A shear across x gives the lean (a lunging animal puts its head
 * down and its tail up), the squash compresses toward the ground for a faint, and everything is
 * integer steps so the pixel grid stays intact.
 */
function poseWarp(
  g: Grid,
  ground: number,
  opts: { drop: number; shear: number; squash: number; sway: number },
): void {
  if (opts.drop === 0 && opts.shear === 0 && opts.squash === 1 && opts.sway === 0) return;
  const h = g.length;
  const w = g[0]?.length ?? 0;
  const before = labelInk(g);
  const labels = new Int32Array(w * h).fill(-1);
  const copy: Grid = Array.from({ length: h }, () => new Array<string | null>(w).fill(null));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = g[y][x];
      if (c) copy[y][x] = c;
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g[y][x] = null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = copy[y][x];
      if (!c) continue;
      const nx = Math.max(0, Math.min(w - 1, x + opts.sway));
      const dyShear = Math.round((opts.shear * (x - w / 2)) / (w / 2));
      const ny = ground - Math.round((ground - y) * opts.squash) + opts.drop + dyShear;
      if (ny < 0 || ny >= h) continue;
      g[ny][nx] = c;
      labels[ny * w + nx] = before[y * w + x];
    }
  }
  reconnectLabels(g, labels);
}


/* ------------------------------------------------- silhouette over the plan */

/** Move every ink pixel in rows `y0..y1` by `dx`, right to left so nothing is overwritten. */
function shiftRows(g: Grid, y0: number, y1: number, dx: number): void {
  if (dx === 0) return;
  const w = g[0].length;
  const rows = g;
  for (let y = Math.max(0, y0); y <= Math.min(rows.length - 1, y1); y++) {
    const row = rows[y];
    if (dx > 0) {
      for (let x = w - 1; x >= 0; x--) row[x] = x - dx >= 0 ? row[x - dx] : null;
    } else {
      for (let x = 0; x < w; x++) row[x] = x - dx < w ? row[x - dx] : null;
    }
  }
}

/**
 * Apply the authored silhouette over whatever the plan drew.
 *
 * Four levers, all geometric, none of them colour:
 *
 *  - `bulk` broadens or narrows the torso by replicating (or trimming) its edge columns,
 *  - `stance` splays the legs outward below the body's shoulder line,
 *  - `neck` shifts the head band forward or back, which changes the posture read,
 *  - `back` adds the structure an animal carries: a ridge, spikes, a hump, a shell or a
 *    fin, drawn along the top contour that the plan actually produced.
 *
 * Because it runs on the finished plan, it works for every archetype without each plan
 * knowing about it, and because it runs before `finish()` the new mass is outlined and
 * shaded like everything else. A species with no authored shape is not touched at all.
 */
/**
 * Seam repair: rejoin any ink mass the silhouette pass left adrift.
 *
 * Narrowing a torso can cut its edge back off a tail stem, a mantle or a held weapon, and
 * the result is a part floating beside the animal. The alternative — weakening the
 * silhouettes until nothing can detach — put the duplicate audit straight back to eighteen
 * pairs, so the shaping pass instead ends by bridging any separated mass that is within
 * four pixels of the body. Measured across all 155 species this takes detached masses from
 * four to none without giving back the shapes.
 */
function repairSeams(g: Grid): void {
  const H = g.length;
  const W = g[0]?.length ?? 0;
  const label: number[][] = Array.from({ length: H }, () => new Array(W).fill(-1));
  const sizes: number[] = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!g[y]?.[x] || label[y][x] >= 0) continue;
      const id = sizes.length;
      sizes.push(0);
      const stack: [number, number][] = [[x, y]];
      while (stack.length) {
        const [px, py] = stack.pop()!;
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        if (label[py][px] >= 0 || !g[py]?.[px]) continue;
        label[py][px] = id;
        sizes[id]++;
        stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
      }
    }
  }
  if (sizes.length < 2) return;
  let main = 0;
  for (let i = 1; i < sizes.length; i++) if (sizes[i] > sizes[main]) main = i;
  for (let id = 0; id < sizes.length; id++) {
    if (id === main || sizes[id] < 20) continue;
    let bx = -1;
    let by = -1;
    let mx = -1;
    let my = -1;
    let bestD = Infinity;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (label[y][x] !== id) continue;
        for (let y2 = 0; y2 < H; y2++) {
          for (let x2 = 0; x2 < W; x2++) {
            if (label[y2][x2] !== main) continue;
            const d = Math.abs(x - x2) + Math.abs(y - y2);
            if (d < bestD) {
              bestD = d;
              bx = x;
              by = y;
              mx = x2;
              my = y2;
            }
          }
        }
      }
    }
    if (bestD > 4) continue;
    thickLinePx(g, bx, by, mx, my, 2, g[by]?.[bx] ?? null);
  }
}

function shapeBody(ctx: Ctx): void {
  const shape = ctx.shape;
  const g = ctx.g;
  if (!shape) return;
  const geo = ctx.geo;
  const H = g.length;
  const W = g[0].length;
  // Not every plan publishes its masses. Measuring the drawing is slower but it means a
  // shape entry works on any plan, including the bespoke family plans.
  let minX = W;
  let maxX = -1;
  let minY = H;
  let maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!g[y][x]) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return;
  const measuredLegTop = Math.round(maxY - (maxY - minY) * 0.28);
  const torsoTop = typeof geo.cy === 'number' && typeof geo.ry === 'number'
    ? Math.max(0, Math.round(geo.cy - geo.ry * drawScale))
    : Math.round(minY + (maxY - minY) * 0.2);
  const legTop = Math.min(H - 1, Math.max(1, Math.round(geo.legTop ?? measuredLegTop)));
  const cx = Math.round(geo.cx ?? (minX + maxX) / 2);
  geo.legTop = legTop;
  geo.cx = cx;
  const bulk = shape.bulk ?? 0;
  const stance = shape.stance ?? 0;
  const lean = shape.lean ?? 0;
  const neck = Math.round((shape.neck ?? 0) * drawScale);

  // Lean: shear everything above the shoulders and hips forward or back, ramped from the
  // ground so the feet stay planted. A small head offset does not change a silhouette
  // much; leaning the whole body does.
  if (lean !== 0) {
    const top = Math.max(0, Math.min(torsoTop, Math.round(geo.hy ?? torsoTop) - 10));
    const span = Math.max(1, legTop - top);
    for (let y = top; y <= legTop; y++) {
      const t = (legTop - y) / span;
      const dx = Math.round(lean * t);
      if (dx === 0) continue;
      const row = g[y];
      if (!row) continue;
      const copy = row.slice();
      for (let x = 0; x < W; x++) row[x] = x - dx >= 0 && x - dx < W ? copy[x - dx] : null;
    }
    geo.hx = (geo.hx ?? geo.cx) + lean;
  }

  // Bulk: widen or narrow the torso, working in runs of ink rather than whole rows.
  //
  // A row can hold the body and a separate tail with a gap between them; treating the row
  // as one span trimmed the tail's outer edge and left orphan fragments beside the animal.
  // A run shorter than 12 px is a limb, a tail or an ear and is left alone.
  if (bulk !== 0) {
    for (let y = torsoTop; y <= legTop; y++) {
      const row = g[y];
      if (!row) continue;
      const runs: [number, number][] = [];
      let runStart = -1;
      for (let x = 0; x <= W; x++) {
        const filled = x < W && !!row[x];
        if (filled && runStart < 0) runStart = x;
        if (!filled && runStart >= 0) {
          runs.push([runStart, x - 1]);
          runStart = -1;
        }
      }
      for (const [l, r] of runs) {
        if (r - l < 12) continue;
        if (bulk > 0) {
          for (let k = 1; k <= bulk; k++) {
            if (l - k >= 0 && !row[l - k]) row[l - k] = row[l];
            if (r + k < W && !row[r + k]) row[r + k] = row[r];
          }
        } else {
          for (let k = 1; k <= -bulk; k++) {
            const far = l + k - 1;
            const near = r - k + 1;
            if (far < near) {
              if (far >= 0) row[far] = null;
              if (near < W) row[near] = null;
            }
          }
        }
      }
    }
  }

  // Stance: shear the legs outward, more at the foot than at the hip.
  //
  // Only the legs move. Shearing the whole row used to drag a hanging tail away from the
  // body and leave it floating beside the animal, which reads as a detached part.
  if (stance !== 0) {
    const foot = Math.min(H - 1, Math.round(geo.ground ?? maxY));
    const span = Math.max(1, foot - legTop);
    const band = Math.max(10, Math.round((geo.rx ?? 12) * drawScale * 1.5));
    const lo = Math.max(0, cx - band);
    const hi = Math.min(W - 1, cx + band);
    for (let y = legTop + 1; y <= foot; y++) {
      const t = (y - legTop) / span;
      const dx = Math.round(stance * drawScale * t * 0.5);
      if (dx === 0) continue;
      const row = g[y];
      if (!row) continue;
      const copy = row.slice();
      for (let x = lo; x <= hi; x++) row[x] = null;
      for (let x = lo; x <= hi; x++) {
        const c = copy[x];
        if (!c) continue;
        const nx = x < cx ? x - dx : x + dx;
        if (nx >= 0 && nx < W) row[nx] = c;
      }
    }
  }

  // Publish the shaped body so the ornament layers that run after this one — markings,
  // evolution ornaments — place themselves on the body they can actually see. Without
  // this a narrowed body left its markings in the air beside it.
  if (bulk !== 0) geo.rx = (geo.rx ?? 12) + bulk / drawScale;
  if (lean !== 0) geo.cx = (geo.cx ?? cx) + lean * 0.4;

  // Neck: shift the head band, which is everything above the shoulders.
  if (neck !== 0) {
    const headBottom = Math.round((geo.hy ?? torsoTop) + (geo.hr ?? 6));
    shiftRows(g, 0, Math.min(legTop - 1, headBottom), neck);
    geo.hx = (geo.hx ?? geo.cx) + shape.neck!;
  }

  // Back: a structure along the contour the plan actually produced.
  const back = shape.back ?? 'none';
  if (back !== 'none') {
    const contour: number[] = [];
    const from = Math.max(0, cx - Math.round((geo.rx ?? 12) * drawScale));
    const to = Math.min(W - 1, cx + Math.round((geo.rx ?? 12) * drawScale));
    for (let x = from; x <= to; x++) {
      let top = -1;
      for (let y = 0; y < H; y++) {
        if (g[y][x]) {
          top = y;
          break;
        }
      }
      contour.push(top >= 0 ? top : H);
    }
    if (contour.length > 0) {
      const mid = Math.floor(contour.length / 2);
      // Anchor on the top of the *back*, not the highest ink in the span: on a creature
      // with ears or a raised head the highest point is not where a hump belongs.
      const top = contour[mid] < H ? contour[mid] : Math.min(...contour);
      // Where the contour dips (i.e. the highest point) a hump sits; a ridge runs the
      // whole span; a fin and a shell build on the highest third.
      if (back === 'ridge' || back === 'spikes') {
        // Sized in *drawn* pixels, not cells (0.76.29). One cell per spike was
        // half a sprite pixel at drawScale 2, so every row using `spikes` lost its
        // ornament on the narrow plans: a biped torso is 24 drawn px across, which
        // gave three one-cell spikes that downsampled to nothing. Snowveil read as
        // fixed because `shell` is an ellipse twenty cells wide, not a pixel.
        const step = Math.max(3, Math.round((back === 'spikes' ? 5 : 4) * drawScale));
        const h = Math.max(2, Math.round((back === 'spikes' ? 4 : 2) * drawScale));
        const w = Math.max(1, Math.round(1.2 * drawScale));
        for (let i = step; i < contour.length - step; i += step) {
          if (contour[i] >= H - 2) continue;
          const y = contour[i];
          if (y - h <= 0) continue;
          const x = from + i;
          polyPx(
            g,
            [
              [x - w, y + 1],
              [x, y - h],
              [x + w, y + 1],
            ],
            ctx.p.body,
          );
          if (back === 'spikes') putPx(g, x, y - h, ctx.p.accent);
        }
      } else if (back === 'hump' || back === 'shell') {
        const hw = back === 'hump' ? 9 : 12;
        const hh = back === 'hump' ? 5 : 4;
        // A stem joins the mass to the body, so it reads as carried weight rather than a
        // balloon floating over the animal.
        rectPx(g, from + mid - 3, top - 2, 7, 4, ctx.p.body);
        ellipsePx(g, from + mid, top - hh + 2, hw, hh, ctx.p.body);
        ellipsePx(g, from + mid, top - hh + 3, hw - 3, hh - 2, ctx.p.light);
        if (back === 'shell') {
          for (let i = -1; i <= 1; i++) {
            rectPx(g, from + mid + i * 6 - 2, top - hh, 5, 2, ctx.p.dark);
          }
        }
      } else if (back === 'fin') {
        const midX = from + mid;
        polyPx(
          g,
          [
            [midX - 8, contour[Math.max(0, mid - 4)] + 1],
            [midX - 1, top - 9],
            [midX + 7, top - 3],
            [midX + 8, contour[Math.min(contour.length - 1, mid + 5)] + 1],
          ],
          ctx.p.accent2,
        );
        polyPx(g, [[midX - 1, top - 8], [midX + 4, top - 3], [midX + 6, top + 1]], ctx.p.light);
      }
    }
  }

  repairSeams(g);
}

/** A face eye at study scale, with a brow that reads the mood: down for attack, half shut for hurt. */
function heroEye(
  g: Grid,
  x: number,
  y: number,
  r: number,
  white: string,
  brow: string,
  mood: CreatureMood,
): void {
  ellipse(g, x, y, r, r, white);
  if (mood === 'hurt') {
    // Half shut: the pupil sits low and a lid line covers the top half of the eye.
    rect(g, x - 1, y + 1, 2, 2, INK);
    thickLine(g, x - r, y, x + r, y, 1, INK);
    put(g, x - 1, y + 1, lighten(white, 0.7));
    thickLine(g, x - r, y - r, x + r, y - r + 2, 1, brow);
    return;
  }
  if (mood === 'attack') {
    // The pupil swells and the brow comes down level, so the face is angry, not worried.
    rect(g, x - 1, y - 1, 2, 3, INK);
    put(g, x - 1, y - 1, lighten(white, 0.7));
    thickLine(g, x - r - 1, y - r + 1, x + r + 1, y - r + 3, 1, brow);
    return;
  }
  rect(g, x - 1, y - 1, 2, 3, INK);
  put(g, x - 1, y - 1, lighten(white, 0.7));
  thickLine(g, x - r - 1, y - r, x + r + 1, y - r + 1, 1, brow);
}


/**
 * Thistlevine, stage 2 of the Spriglet line, on the same Firefox base as Spriglet.
 *
 * What it adds: it stands up on longer legs, the head is carried low and forward, and the two blunt
 * buds have opened into a collar of hooked thorns through the shoulders. The tail is the same tail,
 * one size up. The eyes are smaller than Spriglet's, because the head is longer.
 */
function thistlevineHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 2 + bob;
  const coat = mix(p.body, p.belly, 0.3);
  const shade = mix(p.dark, p.body, 0.35);
  const white = lighten(p.belly, 0.62);
  const accent = lighten(p.accent, 0.2);
  const thorn = mix(p.dark, INK, 0.2);
  const edge = INK;
  // Tail: the same three clumps as Spriglet, one size up.
  ellipse(g, 24, ground - 8, 6, 5, shade);
  ellipse(g, 20, ground - 20, 6, 5, shade);
  ellipse(g, 25, ground - 32, 7, 6, shade);
  put(g, 21, ground - 14, INK);
  put(g, 22, ground - 26, INK);
  // Body: taller, chest forward, waist in, standing on long hind legs.
  poly(g, [[22, ground - 1], [21, top + 34], [25, top + 22], [32, top + 16], [39, top + 20], [43, top + 28], [42, top + 36], [38, ground - 1]], coat);
  thickLine(g, 38, top + 21, 35, top + 30, 1, shade);
  // Head carried low and forward on a longer neck.
  poly(g, [[36, top + 20], [42, top + 14], [50, top + 16], [52, top + 22], [44, top + 26]], coat);
  ellipse(g, 46, top + 18, 9, 8, coat);
  poly(g, [[50, top + 20], [58, top + 24], [56, top + 29], [49, top + 27]], coat);
  poly(g, [[40, top + 10], [41, top + 3], [46, top + 11]], coat);
  poly(g, [[49, top + 11], [53, top + 4], [55, top + 13]], coat);
  heroEye(g, 43, top + 18, 2, white, shade, mood);
  heroEye(g, 51, top + 19, 2, white, shade, mood);
  rect(g, 51, top + 26, 5, 1, INK);
  put(g, 57, top + 24, INK);
  // The feature this stage adds: a collar of hooked thorns grown through the shoulders.
  for (const [x, y, dx, dy] of [[27, top + 18, -3, -5], [32, top + 14, -1, -6], [38, top + 14, 2, -6], [44, top + 17, 4, -4]] as [number, number, number, number][]) {
    // A hooked thorn: a triangle three pixels wide at the base, tipped with the accent.
    poly(g, [[x - 2, y], [x + dx, y + dy], [x + 2, y]], thorn);
    put(g, x + dx, y + dy, accent);
  }
  // Front legs long and straight, hind leg crouched.
  poly(g, [[33, ground - 18], [37, ground - 18], [38, ground - 1], [32, ground - 1]], coat);
  poly(g, [[39, ground - 18], [43, ground - 18], [44, ground - 1], [38, ground - 1]], coat);
  rect(g, 38, ground - 17, 1, 16, INK);
  poly(g, [[21, ground - 16], [29, ground - 18], [32, ground - 8], [27, ground - 1], [21, ground - 1]], shade);
  for (const x of [33, 36, 40, 43]) put(g, x, ground - 2, shade);
  rect(g, 20, ground - 1, 25, 1, edge);
}

/**
 * Briarwold, stage 3 of the Spriglet line, on the same Firefox base.
 *
 * What it adds: the thorn collar has become the body. A bramble mantle covers the back and shoulders,
 * the stone heart shows through one gap, the legs are long, the head is small and carried low, and
 * the whole animal leans forward. The tail is the same three clumps, at its biggest.
 */
function briarwoldHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 1 + bob;
  const coat = mix(p.body, p.belly, 0.3);
  const shade = mix(p.dark, p.body, 0.35);
  const bramble = mix(p.dark, INK, 0.15);
  const white = lighten(p.belly, 0.62);
  const accent = lighten(p.accent, 0.2);
  const stone = lighten(p.belly, 0.1);
  const edge = INK;
  // Tail: three clumps, the biggest in the line.
  ellipse(g, 24, ground - 10, 7, 6, shade);
  ellipse(g, 18, ground - 24, 7, 6, shade);
  ellipse(g, 24, ground - 38, 8, 7, shade);
  put(g, 19, ground - 17, INK);
  put(g, 20, ground - 31, INK);
  // Long legs under a leaning body.
  poly(g, [[26, ground - 1], [24, top + 34], [28, top + 22], [36, top + 16], [44, top + 20], [47, top + 30], [45, ground - 1]], coat);
  // The bramble mantle: the collar of stage 2 grown over the whole back and shoulders.
  poly(g, [[22, top + 30], [24, top + 16], [32, top + 8], [42, top + 10], [48, top + 20], [47, top + 30], [38, top + 34], [28, top + 34]], bramble);
  for (const [x, y, dx, dy] of [[26, top + 12, -4, -4], [33, top + 7, -1, -6], [41, top + 8, 3, -5], [47, top + 15, 5, -3], [48, top + 24, 5, 2]] as [number, number, number, number][]) {
    poly(g, [[x - 2, y], [x + dx, y + dy], [x + 2, y]], bramble);
    put(g, x + dx, y + dy, accent);
  }
  // The stone heart: small, ringed in ink, in a gap of the bramble.
  ellipse(g, 34, top + 23, 3, 3, INK);
  ellipse(g, 34, top + 23, 2, 2, stone);
  put(g, 33, top + 22, lighten(stone, 0.4));
  // Head small and low, carried forward of the mantle.
  ellipse(g, 50, top + 26, 8, 7, coat);
  poly(g, [[54, top + 27], [61, top + 31], [59, top + 36], [53, top + 34]], coat);
  poly(g, [[45, top + 19], [46, top + 13], [50, top + 20]], coat);
  poly(g, [[52, top + 20], [56, top + 14], [57, top + 22]], coat);
  heroEye(g, 47, top + 26, 2, white, shade, mood);
  heroEye(g, 54, top + 27, 2, white, shade, mood);
  rect(g, 54, top + 33, 5, 1, INK);
  put(g, 60, top + 31, INK);
  // Four long legs, two front and two hind, each with a gap of ink.
  poly(g, [[36, ground - 20], [40, ground - 20], [41, ground - 1], [35, ground - 1]], coat);
  poly(g, [[42, ground - 20], [46, ground - 20], [47, ground - 1], [41, ground - 1]], coat);
  rect(g, 41, ground - 19, 1, 18, INK);
  poly(g, [[25, ground - 18], [33, ground - 20], [36, ground - 9], [31, ground - 1], [25, ground - 1]], shade);
  for (const x of [36, 39, 43, 46]) put(g, x, ground - 2, shade);
  rect(g, 24, ground - 1, 24, 1, edge);
}

/* ---------------------------------------------------------- real animals.
 * Method pass 0.76.50. These ten are built from an animal, not from parts: one closed body
 * outline, a head that is a head, legs that reach the ground, and two ink tones only. The parts
 * helpers are used for surfaces, never for the silhouette.
 */

/** A leg that reaches the ground line from a body edge. */
function paw(g: Grid, x: number, yTop: number, w: number, shade: string, edge: string): void {
  rect(g, x, yTop, w, 60 - yTop, shade);
  rect(g, x, yTop, w, 1, edge);
}

/** An eye set into a head: dark socket, one bright pixel high in it. */
function realEye(g: Grid, x: number, y: number, w: number, glow: string): void {
  rect(g, x, y, w, w, INK);
  put(g, x + w - 1, y, glow);
}

/**
 * Spriglet on the Firefox base: a bushy tail as tall as the body, a slim chest, the head high on a
 * short neck, two tall ears. Our species on it: the seed husk V and the pale inner tail.
 */
function sprigletHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 4 + bob;
  const t = heroTones(p, 'Spriglet');
  const coat = t.base;
  const shade = t.dark;
  const low = t.light;
  const white = EYE_W;
  const accent = t.hi;
  const edge = INK;
  // Tail: the base's biggest shape, a bushy mass up the left side, wider than the chest.
  poly(g, [[6, ground - 6], [3, top + 34], [7, top + 18], [16, top + 10], [22, top + 18], [21, top + 34], [19, ground - 8]], shade);
  poly(g, [[11, ground - 14], [9, top + 31], [12, top + 22], [15, top + 18], [16, top + 25], [14, ground - 16]], low);
  // Chest and hip: the chest bulges forward under the neck, the waist pulls in behind it.
  poly(g, [[19, ground - 1], [19, top + 34], [23, top + 24], [30, top + 18], [37, top + 21], [41, top + 28], [40, top + 36], [36, ground - 1]], coat);
  // Shoulder line: one darker curve from the neck down to the top of the front leg.
  thickLine(g, 36, top + 22, 33, top + 30, 1, shade);
  thickLine(g, 33, top + 30, 32, top + 38, 1, shade);
  poly(g, [[18, ground - 16], [28, ground - 18], [32, ground - 1], [20, ground - 1]], shade);
  // Head high, muzzle forward, two tall ears - the base's fox head.
  ellipse(g, 40, top + 14, 11, 10, coat);
  poly(g, [[46, top + 16], [55, top + 20], [53, top + 25], [45, top + 24]], coat);
  poly(g, [[33, top + 5], [34, top - 4], [40, top + 4]], coat);
  poly(g, [[43, top + 4], [48, top - 4], [50, top + 6]], coat);
  poly(g, [[35, top + 1], [34, top - 4], [38, top + 1]], accent);
  poly(g, [[46, top + 1], [48, top - 4], [49, top + 2]], accent);
  // Face: two eyes with sclera and a mood brow, a small mouth, a nose.
  heroEye(g, 36, top + 14, 3, white, shade, mood);
  heroEye(g, 45, top + 14, 3, white, shade, mood);
  rect(g, 46, top + 22, 5, 1, INK);
  rect(g, 47, top + 23, 3, 1, low);
  put(g, 54, top + 20, INK);
  // Our species: the split seed husk on the back, and one tick at the shoulder.
  poly(g, [[24, top + 30], [30, top + 21], [34, top + 29], [30, top + 33]], accent);
  poly(g, [[20, top + 38], [23, top + 33], [27, top + 37]], accent);
  // Front legs straight, two of them, with a gap.
  poly(g, [[31, ground - 14], [35, ground - 14], [36, ground - 1], [30, ground - 1]], coat);
  poly(g, [[37, ground - 14], [41, ground - 14], [42, ground - 1], [36, ground - 1]], coat);
  rect(g, 36, ground - 13, 1, 12, INK);
  for (const x of [31, 34, 38, 41]) put(g, x, ground - 2, shade);
  rect(g, 18, ground - 1, 25, 1, edge);
}




/**
 * A round body from a centre and a radius, as a polygon, so it can be grown one pixel for the ink pass.
 * Shared by the hand-drawn starters so the three have exactly the same construction.
 */
function roundBody(cx: number, cy: number, rx: number, ry: number, squash = 0): [number, number][] {
  const pts: [number, number][] = [];
  for (let a = 0; a < 40; a++) {
    const th = (a / 40) * Math.PI * 2;
    // A body, not a circle: a little wider and flatter at the base.
    const x = cx + Math.cos(th) * (rx + Math.cos(th) * squash);
    const y = cy + Math.sin(th) * (ry - Math.sin(th) * squash);
    pts.push([Math.round(x), Math.round(y)]);
  }
  return pts;
}

/** The same outline grown outward by one pixel, painted in ink under the fill. */
function grow(pts: [number, number][], cx: number, cy: number): [number, number][] {
  return pts.map(([x, y]) => [x + Math.sign(x - cx), y + Math.sign(y - cy)] as [number, number]);
}


// ---------------------------------------------------------------------------------------------------
// Route 1, hand drawn - 0.76.66.
//
// Millrace Path is the first route. Its grass rolls these species (`zones.ts`, `millrace_path`), so
// these are the creatures a player actually meets first. Each one is a hand-built spec below: the body
// from `roundBody()` and the ink from `grow()`, so the ink weight, the four tones, the shadow to the
// lower right and the eye weight are the same as the three starters. Only the body plan changes.
// ---------------------------------------------------------------------------------------------------

type RouteKind = 'mound' | 'puff' | 'cap' | 'bird' | 'rock' | 'kit' | 'coil' | 'flower' |
  'acorn' | 'crab' | 'sprout' | 'eel' | 'ray' | 'frond' | 'glob' | 'jelly' | 'gulper' |
  'puddle' | 'tinybird' | 'thorn' | 'vine' | 'fluff' | 'coral' |
  'stalk' | 'bloom' | 'lamp' | 'squid' | 'crest' | 'swirl' | 'bough' |
  'grit' | 'cobble' | 'shard' | 'beetle' | 'helmet' | 'bat' |
  'coal' | 'banded' | 'soot' | 'column' | 'porous' | 'coil' | 'thorn' |
  'moth' | 'glider' | 'ash' |
  'runner' | 'kite' | 'claw' | 'owl' | 'icicle' | 'flurry' | 'shade' | 'shell' |
  'curl' | 'frostcub' | 'veil' | 'swift' | 'bigmoth' | 'cloudpup' |
  'slagmaw' | 'charhide' | 'cindertail' | 'warden' | 'loampot' | 'candle' | 'emberpup' | 'sticks' |
  'charco' | 'hearthbug' | 'monolith' | 'obsidrake' | 'capacitoad' | 'dynamo' | 'shrike' |
  'voltmane' | 'arcwyrm' | 'glacierine' | 'rimecolossus' | 'umbrawraith' | 'nightwarden'
  | 'warblewing'
  | 'swoopclaw'
  | 'staticub'
  | 'pylonlet'
  | 'joulet'
  | 'snowveil'
  | 'permafrost'
  | 'sablet'
  | 'grimlet'
  | 'nocturne'
  | 'aetherplume';

interface RouteHandSpec {
  kind: RouteKind;
  /** Half-width and half-height of the body, in grid pixels. */
  rx: number;
  ry: number;
  /** Where the crown of the body sits. */
  top: number;
  /** The second material: its colour, its size and where it sits. */
  belly?: { x: number; y: number; rx: number; ry: number; col: string; edge: string };
  /** Marks that make the species read at 1x, in the accent colour. */
  mark: 'dots' | 'ruff' | 'cap' | 'beak' | 'crack' | 'bolt' | 'rings' | 'petals' | 'claws';
}

const ROUTE_HAND: Record<string, RouteHandSpec> = {
  // Millrace Path grass, in the order the table rolls them.
  Mossip: { kind: 'mound', rx: 17, ry: 12, top: 34, mark: 'dots' },
  Fluffin: { kind: 'puff', rx: 17, ry: 12, top: 34, mark: 'ruff' },
  Chirpet: { kind: 'bird', rx: 11, ry: 16, top: 28, mark: 'beak' },
  Pebblit: { kind: 'rock', rx: 19, ry: 12, top: 34, mark: 'crack' },
  Zaplet: { kind: 'kit', rx: 14, ry: 13, top: 32, mark: 'bolt' },
  Coilit: { kind: 'coil', rx: 17, ry: 12, top: 26, mark: 'rings' },
  Petalpuff: { kind: 'flower', rx: 14, ry: 14, top: 32, mark: 'petals' },
  // 0.76.67: the next eight by encounter weight.
  Bubblit: { kind: 'jelly', rx: 14, ry: 12, top: 26, mark: 'dots' },
  Fernick: { kind: 'frond', rx: 13, ry: 12, top: 34, mark: 'crack' },
  Acorny: { kind: 'acorn', rx: 13, ry: 15, top: 28, mark: 'cap' },
  Crabble: { kind: 'crab', rx: 15, ry: 9, top: 34, mark: 'claws' },
  Rootling: { kind: 'sprout', rx: 14, ry: 13, top: 32, mark: 'dots' },
  Eelip: { kind: 'eel', rx: 15, ry: 11, top: 30, mark: 'rings' },
  Gulpip: { kind: 'gulper', rx: 17, ry: 13, top: 32, mark: 'cap' },
  Rayfin: { kind: 'ray', rx: 17, ry: 12, top: 34, mark: 'ruff' },
  // 0.76.69: the next six by encounter weight.
  Puddlet: { kind: 'puddle', rx: 19, ry: 8, top: 42, mark: 'rings' },
  Pipwing: { kind: 'tinybird', rx: 9, ry: 9, top: 38, mark: 'beak' },
  Vinesque: { kind: 'vine', rx: 14, ry: 10, top: 30, mark: 'rings' },
  Driftling: { kind: 'fluff', rx: 12, ry: 11, top: 34, mark: 'ruff' },
  Coralit: { kind: 'coral', rx: 13, ry: 12, top: 34, mark: 'claws' },
  // 0.76.70: the last seven.
  Stalklet: { kind: 'stalk', rx: 8, ry: 12, top: 24, mark: 'dots' },
  Sunbloom: { kind: 'bloom', rx: 13, ry: 13, top: 26, mark: 'petals' },
  Depthlamp: { kind: 'lamp', rx: 16, ry: 13, top: 32, mark: 'cap' },
  Krakenet: { kind: 'squid', rx: 13, ry: 12, top: 24, mark: 'rings' },
  Foamwright: { kind: 'crest', rx: 18, ry: 15, top: 26, mark: 'ruff' },
  Breezlet: { kind: 'swirl', rx: 15, ry: 13, top: 30, mark: 'rings' },
  // 0.76.71: Slagmoor Road, highest weight first.
  Gritling: { kind: 'grit', rx: 16, ry: 12, top: 34, mark: 'dots' },
  Cobblet: { kind: 'cobble', rx: 12, ry: 8, top: 38, mark: 'crack' },
  Flintlet: { kind: 'shard', rx: 10, ry: 17, top: 24, mark: 'crack' },
  Marlbug: { kind: 'beetle', rx: 15, ry: 11, top: 34, mark: 'claws' },
  Quarrycub: { kind: 'helmet', rx: 14, ry: 12, top: 32, mark: 'crack' },
  Battic: { kind: 'bat', rx: 12, ry: 10, top: 30, mark: 'ruff' },
  // 0.76.72: the last five of Slagmoor Road.
  Coalit: { kind: 'coal', rx: 16, ry: 13, top: 32, mark: 'crack' },
  Gneissel: { kind: 'banded', rx: 13, ry: 17, top: 24, mark: 'rings' },
  Sootling: { kind: 'soot', rx: 14, ry: 12, top: 32, mark: 'ruff' },
  // 0.76.73: Cairn Hollow, by encounter weight.
  Mothlet: { kind: 'moth', rx: 14, ry: 11, top: 30, mark: 'ruff' },
  Ashling: { kind: 'ash', rx: 13, ry: 13, top: 28, mark: 'crack' },
  Kitewing: { kind: 'kite', rx: 13, ry: 12, top: 22, mark: 'rings' },
  Sootclaw: { kind: 'claw', rx: 15, ry: 10, top: 34, mark: 'claws' },
  Flurrit: { kind: 'flurry', rx: 13, ry: 12, top: 30, mark: 'dots' },
  Hollowling: { kind: 'shell', rx: 15, ry: 13, top: 30, mark: 'crack' },
  // 0.76.75: the last six of Cairn Hollow.
  Chillbug: { kind: 'curl', rx: 14, ry: 11, top: 34, mark: 'rings' },
  Frostcub: { kind: 'frostcub', rx: 15, ry: 12, top: 32, mark: 'claws' },
  Swifttail: { kind: 'swift', rx: 13, ry: 10, top: 30, mark: 'rings' },
  Dimmoth: { kind: 'bigmoth', rx: 16, ry: 12, top: 28, mark: 'ruff' },
  Cloudpup: { kind: 'cloudpup', rx: 15, ry: 12, top: 26, mark: 'dots' },
  // 0.76.76: The Foundry Yard, by encounter weight.
  Slagmaw: { kind: 'slagmaw', rx: 18, ry: 13, top: 30, mark: 'crack' },
  Charhide: { kind: 'charhide', rx: 17, ry: 11, top: 34, mark: 'crack' },
  Ashwarden: { kind: 'warden', rx: 12, ry: 14, top: 18, mark: 'rings' },
  Wickling: { kind: 'candle', rx: 10, ry: 14, top: 22, mark: 'bolt' },
  Cinderpup: { kind: 'emberpup', rx: 14, ry: 10, top: 34, mark: 'claws' },
  Kindlet: { kind: 'sticks', rx: 12, ry: 13, top: 26, mark: 'bolt' },
  Charco: { kind: 'charco', rx: 9, ry: 20, top: 20, mark: 'crack' },
  // 0.76.77: the rest of The Foundry Yard.
  Capacitoad: { kind: 'capacitoad', rx: 17, ry: 11, top: 32, mark: 'rings' },
  Dynamo: { kind: 'dynamo', rx: 13, ry: 13, top: 26, mark: 'bolt' },
  Thundershrike: { kind: 'shrike', rx: 16, ry: 12, top: 26, mark: 'bolt' },
  Voltmane: { kind: 'voltmane', rx: 16, ry: 11, top: 32, mark: 'bolt' },
  Arcwyrm: { kind: 'arcwyrm', rx: 16, ry: 10, top: 30, mark: 'crack' },
  Glacierine: { kind: 'glacierine', rx: 13, ry: 13, top: 28, mark: 'crack' },
  Rimecolossus: { kind: 'rimecolossus', rx: 15, ry: 22, top: 10, mark: 'rings' },
  Umbrawraith: { kind: 'umbrawraith', rx: 17, ry: 10, top: 32, mark: 'rings' },
  Nightwarden: { kind: 'nightwarden', rx: 13, ry: 15, top: 20, mark: 'rings' },
  // 0.76.78: The Ashgate, first six by encounter weight.
  Staticub: { kind: 'staticub', rx: 14, ry: 11, top: 32, mark: 'bolt' },
  Pylonlet: { kind: 'pylonlet', rx: 11, ry: 15, top: 22, mark: 'rings' },
  Joulet: { kind: 'joulet', rx: 15, ry: 11, top: 30, mark: 'bolt' },
  // 0.76.79: the rest of The Ashgate.
  Snowveil: { kind: 'snowveil', rx: 15, ry: 12, top: 28, mark: 'dots' },
  Sablet: { kind: 'sablet', rx: 15, ry: 11, top: 32, mark: 'dots' },
  Nocturne: { kind: 'nocturne', rx: 15, ry: 12, top: 26, mark: 'rings' },
  Aetherplume: { kind: 'aetherplume', rx: 16, ry: 12, top: 24, mark: 'dots' },
};

/**
 * One route creature, drawn to the starters' rules. The spec picks the body plan, the tones come from
 * the species' own ramp, and the face, feet and contact shadow are the family's.
 */
function routeOne(ctx: Ctx, spec: RouteHandSpec): void {
  const { g, p, bob, mood, name } = ctx;
  const t = heroTones(p, name);
  const ground = 60;
  const cy = spec.top + spec.ry + bob;
  const cx = 43;
  const pale = lighten(p.belly, 0.08);
  const accent = t.hi;

  const eyes = (ex: number, ey: number, big: number, small: number): void => {
    battlerEye(g, ex, ey, big, 'round', EYE_W, INK, mood);
    battlerEye(g, ex + big + small + 1, ey + 1, small, 'round', EYE_W, INK, mood);
    thickLine(g, ex - big + 1, ey - big - 1, ex + big - 2, ey - big - 2, 1, INK);
    thickLine(g, ex + big + small + 2, ey - small - 2, ex + big + small * 2, ey - small - 2, 1, INK);
    put(g, ex + 2, ey + big + 3, INK);
    put(g, ex + 3, ey + big + 4, INK);
    put(g, ex + 4, ey + big + 3, INK);
  };
  const feet = (y: number, lx: number, rx2: number, w: number): void => {
    rect(g, cx + lx, y - 3, w, 3, t.dark);
    rect(g, cx + lx, y - 1, w, 1, INK);
    rect(g, cx + rx2, y - 2, w - 1, 2, t.dark);
    rect(g, cx + rx2, y - 1, w - 1, 1, INK);
    for (let x = cx - spec.rx - 6; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
  };

  if (spec.kind === 'rock') {
    // Angular, because stone does not sit in a circle: eight hard corners, same ink and shading.
    // Straight facets, and two chips bitten out of the top edge: a stone, not a hill.
    // Six facets and a wide, low body: Cobblet is a small square block, so the chip must not be one.
    const pts: [number, number][] = [
      [cx - spec.rx, cy + 3], [cx - spec.rx + 2, cy - 4], [cx - 6, cy - spec.ry],
      [cx - 3, cy - spec.ry + 3], [cx + 2, cy - spec.ry + 1], [cx + 4, cy - spec.ry + 5],
      [cx + spec.rx - 2, cy - 5], [cx + spec.rx, cy + 4], [cx + spec.rx - 6, cy + spec.ry],
      [cx - spec.rx + 5, cy + spec.ry - 1],
    ];
    poly(g, grow(pts, cx, cy), INK);
    poly(g, pts, t.base);
    poly(g, [[cx - 10, cy - 4], [cx - 2, cy - spec.ry + 3], [cx + 6, cy - 6], [cx - 4, cy + 2]], t.dark);
    poly(g, [[cx - 11, cy - 8], [cx - 4, cy - spec.ry + 1], [cx - 1, cy - 6], [cx - 8, cy - 4]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, cy + 4], [cx + spec.rx - 2, cy], [cx + spec.rx - 5, cy + spec.ry - 3], [cx + 2, cy + spec.ry - 2]], t.deep);
    eyes(cx - 7, cy - 3, 6, 4);
    feet(ground, -11, 4, 8);
    return;
  }

  if (spec.kind === 'coil') {
    // Coilit: a live-wire snake lying in two flat turns on the ground, its neck lifted clear and the head
    // above the coil. It must not read as a stone on a base, so the turns are wide and each has a pale gap.
    const turn = (yy: number, rx2: number, col: string): void => {
      ellipse(g, cx, yy, rx2, 5, INK);
      ellipse(g, cx, yy, rx2 - 1, 3, col);
      ellipse(g, cx, yy + 1, rx2 - 3, 1, mix(t.deep, INK, 0.35));
    };
    turn(ground - 5, spec.rx, t.dark);
    // The tail, coming off the near turn.
    thickLine(g, cx - spec.rx + 1, ground - 6, cx - spec.rx - 5, ground - 9, 1, INK);
    turn(ground - 13, spec.rx - 5, t.base);
    // The neck rises from the upper turn: two ink edges and a pale ring where it leaves the coil.
    const nx = cx + 3;
    const neckTop = cy - 2;
    thickLine(g, nx, ground - 16, nx + 1, neckTop, 6, INK);
    thickLine(g, nx, ground - 15, nx + 1, neckTop + 1, 4, t.base);
    rect(g, nx - 2, ground - 17, 7, 2, accent);
    // The head: a wide wedge, raised, with the forked tongue out to the side.
    const head: [number, number][] = [[nx - 5, neckTop + 1], [nx + 6, neckTop - 5], [nx + 12, neckTop], [nx + 5, neckTop + 4]];
    poly(g, grow(head, nx, neckTop), INK);
    poly(g, head, lighten(t.base, 0.24));
    poly(g, [[nx + 5, neckTop - 3], [nx + 11, neckTop], [nx + 5, neckTop + 2]], t.dark);
    thickLine(g, nx + 12, neckTop + 1, nx + 16, neckTop, 1, INK);
    thickLine(g, nx + 16, neckTop, nx + 19, neckTop - 2, 1, accent);
    thickLine(g, nx + 16, neckTop, nx + 19, neckTop + 2, 1, accent);
    eyes(nx + 1, neckTop - 1, 4, 3);
    for (let x = cx - spec.rx - 1; x <= cx + spec.rx + 1; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'acorn') {
    // A nut on a dark cap: the cap is the second material, the belly band is the nut's own cel edge.
    const nut: [number, number][] = [];
    for (let a = 0; a < 26; a++) {
      const th = (a / 26) * Math.PI * 2;
      const w = Math.sin(th) < -0.4 ? 0.82 : 1; // narrower at the shoulders, like a nut
      nut.push([Math.round(cx + Math.cos(th) * spec.rx * w), Math.round(cy + Math.sin(th) * spec.ry)]);
    }
    poly(g, grow(nut, cx, cy), INK);
    poly(g, nut, t.base);
    poly(g, [[cx - spec.rx + 4, cy + 2], [cx - 2, cy - spec.ry + 6], [cx + 4, cy + 1], [cx - 5, cy + 9]], lighten(t.base, 0.16));
    poly(g, [[cx + 4, cy + 4], [cx + spec.rx - 2, cy], [cx + spec.rx - 3, cy + spec.ry - 5], [cx + 5, cy + spec.ry - 2]], t.dark);
    poly(g, [[cx - 9, cy + spec.ry - 5], [cx + 9, cy + spec.ry - 6], [cx + 7, cy + spec.ry], [cx - 7, cy + spec.ry]], t.deep);
    // The cap, sitting on the nut's shoulders, with its own cel edge and one pale spot.
    // A dark cap with a point on top: Mossip's crown is pale and flat, so the two part here.
    const capW = spec.rx + 3;
    ellipse(g, cx, cy - spec.ry + 3, capW, 6, mix(t.deep, INK, 0.35));
    ellipse(g, cx, cy - spec.ry + 2, capW - 2, 4, mix(t.deep, INK, 0.15));
    thickLine(g, cx - 2, cy - spec.ry - 1, cx + 2, cy - spec.ry - 6, 1, INK);
    put(g, cx + 2, cy - spec.ry - 6, mix(t.deep, INK, 0.3));
    thickLine(g, cx - capW, cy - spec.ry + 3, cx + capW, cy - spec.ry + 3, 1, INK);
    rect(g, cx - 1, cy - spec.ry - 3, 3, 3, INK);
    for (let x = -6; x <= 6; x += 6) put(g, cx + x, cy - spec.ry + 1, mix(t.light, '#ffffff', 0.25));
    eyes(cx - 5, cy + 1, 6, 4);
    feet(ground, -8, 3, 7);
    return;
  }

  if (spec.kind === 'crab') {
    // A crab reads by its legs and claws, so both sit outside the shell and are drawn first.
    // Four legs, two each side, each with a knee, so the stance is wide and low.
    for (const [lx, dir] of [[-11, -1], [-6, -1], [6, 1], [11, 1]] as [number, number][]) {
      const kx = cx + lx + dir * 4;
      thickLine(g, cx + lx, cy + spec.ry - 1, kx, cy + spec.ry + 3, 1, INK);
      thickLine(g, kx, cy + spec.ry + 3, kx + dir * 2, ground, 1, INK);
      put(g, kx + dir * 2, ground, t.dark);
    }
    // Two claws, raised and open, well outside the shell.
    for (const dir of [-1, 1] as const) {
      const bx = cx + dir * (spec.rx - 1);
      // A longer arm, so the claw hangs well outside the shell.
      thickLine(g, bx, cy + 2, bx + dir * 8, cy - 6, 1, INK);
      const cx2 = bx + dir * 12;
      const cy2 = cy - 11;
      const claw: [number, number][] = [
        [cx2 - 4, cy2 + 2], [cx2 - 2, cy2 - 4], [cx2 + 3, cy2 - 3], [cx2 + 4, cy2 + 2], [cx2, cy2 + 4],
      ];
      // The near claw is the pale tone, the far one the accent: one of them always reads.
      poly(g, claw, dir === 1 ? lighten(accent, 0.35) : accent);
      for (let k = 0; k < claw.length - 1; k++) thickLine(g, claw[k][0], claw[k][1], claw[k + 1][0], claw[k + 1][1], 1, INK);
      thickLine(g, claw[claw.length - 1][0], claw[claw.length - 1][1], claw[0][0], claw[0][1], 1, INK);
      // The pincer gap, so it is a claw and not a mitten.
      thickLine(g, cx2 + dir * 1, cy2 + 1, cx2 + dir * 4, cy2 - 1, 1, INK);
    }
    // The shell, low and wide, with the family's tones and a pale underside.
    const shell = roundBody(cx, cy + 2, spec.rx, spec.ry, 3);
    poly(g, grow(shell, cx, cy + 2), INK);
    poly(g, shell, t.base);
    poly(g, [[cx - spec.rx + 3, cy], [cx - 4, cy - spec.ry + 5], [cx + 2, cy - 1], [cx - 6, cy + 6]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, cy + 4], [cx + spec.rx - 1, cy + 1], [cx + spec.rx - 3, cy + spec.ry + 3], [cx + 4, cy + spec.ry + 3]], t.dark);
    ellipse(g, cx - 1, cy + spec.ry + 2, 9, 3, pale);
    // Eyes on short stalks, above the shell.
    thickLine(g, cx - 5, cy - spec.ry + 1, cx - 6, cy - spec.ry - 4, 1, INK);
    thickLine(g, cx + 4, cy - spec.ry + 1, cx + 5, cy - spec.ry - 4, 1, INK);
    battlerEye(g, cx - 6, cy - spec.ry - 6, 5, 'round', EYE_W, INK, mood);
    battlerEye(g, cx + 5, cy - spec.ry - 6, 4, 'round', EYE_W, INK, mood);
    thickLine(g, cx - 9, cy - spec.ry - 12, cx - 3, cy - spec.ry - 13, 1, INK);
    thickLine(g, cx + 2, cy - spec.ry - 11, cx + 8, cy - spec.ry - 11, 1, INK);
    put(g, cx - 1, cy + 6, INK);
    put(g, cx, cy + 7, INK);
    put(g, cx + 1, cy + 6, INK);
    for (let x = cx - spec.rx - 10; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'ray') {
    // A flat diamond with wide wings and a whip tail: a flier, not a ball.
    const wing = (dir: number): void => {
      const w: [number, number][] = [
        [cx, cy - 4], [cx + dir * (spec.rx + 4), cy + 1], [cx + dir * (spec.rx - 1), cy + 7], [cx, cy + 6],
      ];
      poly(g, w, t.base);
      for (let i = 0; i < 3; i++) thickLine(g, w[i][0], w[i][1], w[i + 1][0], w[i + 1][1], 1, INK);
      thickLine(g, w[3][0], w[3][1], w[0][0], w[0][1], 1, INK);
      poly(g, [[cx + dir * (spec.rx - 4), cy + 1], [cx + dir * (spec.rx + 3), cy + 2], [cx + dir * (spec.rx - 2), cy + 6]], t.dark);
    };
    wing(-1);
    wing(1);
    thickLine(g, cx - 1, cy + 6, cx - 4, cy + 12, 1, INK);
    thickLine(g, cx - 4, cy + 12, cx - 2, cy + 14, 1, INK);
    const body = roundBody(cx, cy, 9, 10, 1);
    poly(g, grow(body, cx, cy), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 6, cy - 3], [cx - 1, cy - 8], [cx + 3, cy - 3], [cx - 3, cy + 1]], lighten(t.base, 0.2));
    poly(g, [[cx + 2, cy + 2], [cx + 8, cy - 2], [cx + 7, cy + 7], [cx + 2, cy + 8]], t.dark);
    ellipse(g, cx - 1, cy + 6, 6, 3, pale);
    battlerEye(g, cx - 5, cy - 3, 5, 'round', EYE_W, INK, mood);
    battlerEye(g, cx + 2, cy - 2, 3, 'round', EYE_W, INK, mood);
    put(g, cx - 1, cy + 8, INK);
    put(g, cx, cy + 9, INK);
    put(g, cx + 1, cy + 8, INK);
    for (let x = cx - 14; x <= cx + 12; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
    return;
  }

  if (spec.kind === 'eel') {
    // An S in the air: three stacked segments, thinning to the tail, head on top.
    const seg = (sx: number, sy: number, r: number, col: string): void => {
      const b = roundBody(sx, sy, r, Math.round(r * 0.8), 1);
      poly(g, grow(b, sx, sy), INK);
      poly(g, b, col);
    };
    seg(cx + 4, ground - 5, spec.rx - 4, t.base);
    seg(cx - 3, ground - 12, spec.rx - 6, t.base);
    seg(cx + 3, ground - 20, spec.rx - 8, t.base);
    // Pale belly down the near side of the lowest two segments, with its cel edge.
    ellipse(g, cx + 6, ground - 5, 6, 3, pale);
    ellipse(g, cx - 1, ground - 11, 5, 2, pale);
    // Dorsal fin, the accent, one ridge.
    poly(g, [[cx - 6, ground - 15], [cx - 10, ground - 19], [cx - 2, ground - 19]], accent);
    poly(g, [[cx + 1, ground - 23], [cx - 2, ground - 27], [cx + 5, ground - 26]], accent);
    const head = roundBody(cx + 3, cy + 3, spec.rx - 6, spec.ry - 2, 1);
    poly(g, grow(head, cx + 3, cy + 3), INK);
    poly(g, head, t.base);
    poly(g, [[cx + 3, cy - 3], [cx + 10, cy + 2], [cx + 8, cy + 8], [cx + 3, cy + 7]], t.dark);
    poly(g, [[cx - 5, cy - 2], [cx, cy - 6], [cx + 3, cy - 2], [cx - 2, cy + 1]], lighten(t.base, 0.2));
    eyes(cx - 4, cy + 2, 5, 3);
    for (let x = cx - 12; x <= cx + 12; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
    return;
  }

  if (spec.kind === 'puddle') {
    // A puddle: wide and flat, with a ripple ring and one drip. The face sits low in it.
    const body = roundBody(cx, cy + 4, spec.rx, spec.ry, 4);
    poly(g, grow(body, cx, cy + 4), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, cy + 2], [cx - 6, cy - 2], [cx + 2, cy + 3], [cx - 8, cy + 6]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, cy + 5], [cx + spec.rx - 2, cy + 3], [cx + spec.rx - 4, cy + spec.ry + 3], [cx + 4, cy + spec.ry + 3]], t.dark);
    // The ripple, one pale ring, the species read.
    ellipse(g, cx - 1, cy + 5, 11, 3, pale);
    ellipse(g, cx - 1, cy + 5, 8, 2, t.base);
    // One drip off the near edge, in the accent.
    put(g, cx + spec.rx - 3, cy + 2, accent);
    put(g, cx + spec.rx - 2, cy + 1, accent);
    eyes(cx - 7, cy + 1, 5, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
    return;
  }

  if (spec.kind === 'tinybird') {
    // A small bird: a round body, one big wing, a short tail and a beak. Smaller than Chirpet on purpose.
    // A big head with a small body under it: the third bird is the one with the heavy head.
    const head = roundBody(cx - 1, cy - 2, spec.rx + 2, spec.ry + 2, 1);
    poly(g, grow(head, cx - 1, cy - 2), INK);
    poly(g, head, t.base);
    const body = roundBody(cx, cy + 8, spec.rx - 2, spec.ry - 2, 1);
    poly(g, grow(body, cx, cy + 8), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 3, cy - 1], [cx - 3, cy - spec.ry + 3], [cx + 2, cy - 1], [cx - 5, cy + 5]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, cy + 3], [cx + spec.rx - 1, cy], [cx + spec.rx - 2, cy + spec.ry + 2], [cx + 3, cy + spec.ry + 2]], t.dark);
    // The wing, inked, folded over the near side.
    const wing: [number, number][] = [[cx - 2, cy + 1], [cx + 7, cy + 3], [cx + 5, cy + 9], [cx - 3, cy + 7]];
    poly(g, wing, t.deep);
    for (let k = 0; k < 3; k++) thickLine(g, wing[k][0], wing[k][1], wing[k + 1][0], wing[k + 1][1], 1, INK);
    thickLine(g, wing[3][0], wing[3][1], wing[0][0], wing[0][1], 1, INK);
    // Tail and beak in the accent.
    poly(g, [[cx - spec.rx + 1, cy + 4], [cx - spec.rx - 6, cy + 1], [cx - spec.rx - 5, cy + 8]], accent);
    thickLine(g, cx - spec.rx + 1, cy + 4, cx - spec.rx - 6, cy + 1, 1, INK);
    const bx = cx + spec.rx - 3;
    poly(g, [[bx, cy - 1], [bx + 6, cy + 1], [bx, cy + 3]], accent);
    thickLine(g, bx, cy - 1, bx + 6, cy + 1, 1, INK);
    thickLine(g, bx + 6, cy + 1, bx, cy + 3, 1, INK);
    ellipse(g, cx - 1, cy + spec.ry, 6, 3, pale);
    eyes(cx - 5, cy - 2, 5, 3);
    feet(ground, -7, 1, 6);
    return;
  }

  if (spec.kind === 'thorn') {
    // Thistlewick: a seed head on a stem. A spiked ball carried above the ground on a green stem with two
    // roots, so it reads as a plant, not a round animal. Spikes are longest at the sides.
    thickLine(g, cx, cy + spec.ry - 2, cx, ground - 3, 3, mix(t.deep, INK, 0.3));
    thickLine(g, cx, cy + spec.ry - 2, cx, ground - 4, 1, t.deep);
    // Roots: four short lines spreading at the foot.
    for (const [dx, dy] of [[-7, 1], [-3, 0], [4, 0], [8, 1]] as [number, number][]) {
      thickLine(g, cx, ground - 3, cx + dx, ground - 3 + dy, 1, mix(t.deep, INK, 0.35));
    }
    // Spikes first, so the ink sits under them. None on the ground line.
    for (let a2 = 0; a2 < 12; a2++) {
      const th = (a2 / 12) * Math.PI * 2;
      if (Math.sin(th) > 0.5) continue;
      const sx = Math.round(cx + Math.cos(th) * (spec.rx - 1));
      const sy = Math.round(cy + Math.sin(th) * (spec.ry - 1));
      const len = 5 + Math.round(Math.abs(Math.cos(th)) * 5);
      const ex = Math.round(cx + Math.cos(th) * (spec.rx + len));
      const ey = Math.round(cy + Math.sin(th) * (spec.ry + len));
      thickLine(g, sx, sy, ex, ey, 1, INK);
      put(g, ex, ey, accent);
    }
    const body = roundBody(cx, cy, spec.rx, spec.ry, 2);
    poly(g, grow(body, cx, cy), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, cy - spec.ry + 5], [cx - 3, cy - spec.ry + 1], [cx + 2, cy - spec.ry + 6], [cx - 6, cy - 2]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, cy + 3], [cx + spec.rx - 1, cy - 3], [cx + spec.rx - 2, cy + spec.ry - 5], [cx + 3, cy + spec.ry - 1]], t.dark);
    // Seed dots in the accent, the head read.
    for (const [dx, dy] of [[-7, -2], [-1, -5], [5, -1], [-3, 2], [4, 3]] as [number, number][]) put(g, cx + dx, cy + dy, accent);
    ellipse(g, cx - 1, cy + spec.ry - 6, 8, 4, pale);
    eyes(cx - 5, cy - 2, 6, 4);
    for (let x = cx - spec.rx - 6; x <= cx + spec.rx + 6; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'vine') {
    // Vinesque hangs out of the hedge: the rope starts at the top of the frame, hooks over, and the head
    // hangs at the bottom. Stalklet stands up from the ground, so the two cannot be confused.
    const pts: [number, number][] = [];
    for (let i = 0; i <= 10; i++) {
      const t2 = i / 10;
      pts.push([Math.round(cx - 6 + Math.sin(t2 * Math.PI * 1.6) * 6), Math.round(4 + t2 * (cy + spec.ry - 6))]);
    }
    for (let i = 0; i < pts.length - 1; i++) thickLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3, t.base);
    for (let i = 0; i < pts.length - 1; i++) thickLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1, INK);
    // The hook over the hedge at the top, inked.
    thickLine(g, pts[0][0], pts[0][1], pts[0][0] + 9, pts[0][1] - 2, 2, t.base);
    thickLine(g, pts[0][0], pts[0][1], pts[0][0] + 9, pts[0][1] - 2, 1, INK);
    // Leaves along the rope, in the accent, inked.
    for (const i of [3, 6, 8]) {
      const [lx, ly] = pts[i];
      const dir = i % 4 === 3 ? 1 : -1;
      poly(g, [[lx, ly], [lx + dir * 8, ly - 3], [lx + dir * 7, ly + 3]], accent);
      thickLine(g, lx, ly, lx + dir * 8, ly - 3, 1, INK);
      thickLine(g, lx + dir * 8, ly - 3, lx + dir * 7, ly + 3, 1, INK);
    }
    // The head hangs at the bottom of the rope.
    const head = roundBody(cx + 1, cy + spec.ry - 4, spec.rx - 4, spec.ry - 2, 1);
    poly(g, grow(head, cx + 1, cy + spec.ry - 4), INK);
    poly(g, head, t.base);
    poly(g, [[cx + 2, cy + spec.ry - 9], [cx + 10, cy + spec.ry - 5], [cx + 8, cy + spec.ry + 2], [cx + 2, cy + spec.ry + 1]], t.dark);
    poly(g, [[cx - 7, cy + spec.ry - 8], [cx - 1, cy + spec.ry - 13], [cx + 3, cy + spec.ry - 8], [cx - 3, cy + spec.ry - 5]], lighten(t.base, 0.2));
    eyes(cx - 4, cy + spec.ry - 4, 5, 3);
    for (let x = cx - 14; x <= cx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'fluff') {
    // A seed in a glide: a rimmed cup on top, a stalk, and the seed hanging under it, tipped down.
    const body = roundBody(cx + 2, cy + 12, spec.rx - 4, spec.ry - 5, 1);
    poly(g, grow(body, cx, cy + 6), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 5, cy + 4], [cx - 1, cy + 1], [cx + 2, cy + 5], [cx - 3, cy + 8]], lighten(t.base, 0.22));
    poly(g, [[cx + 2, cy + 7], [cx + 8, cy + 4], [cx + 7, cy + 10], [cx + 2, cy + 11]], t.dark);
    // The stalk, then the rimmed cup that holds it: two shapes Bubblit does not have. Both are inked
    // hard and the cup gets a dark underside, so the read survives at 1x without colour.
    thickLine(g, cx + 2, cy + 6, cx + 1, cy + 11, 2, INK);
    const cup: [number, number][] = [[cx - 11, cy + 1], [cx - 9, cy - 4], [cx + 8, cy - 6], [cx + 12, cy], [cx + 9, cy + 4], [cx - 8, cy + 5]];
    poly(g, grow(cup, cx, cy), INK);
    poly(g, cup, accent);
    poly(g, [[cx - 9, cy - 2], [cx - 5, cy - 5], [cx + 5, cy - 6], [cx + 7, cy - 3]], lighten(accent, 0.3));
    // The cup's underside: a dark band and a hard rim line, so the cup reads as a cup at 1x.
    poly(g, [[cx - 10, cy + 2], [cx + 11, cy + 1], [cx + 9, cy + 5], [cx - 8, cy + 6]], mix(t.deep, INK, 0.45));
    thickLine(g, cx - 11, cy + 1, cx + 12, cy, 1, INK);
    thickLine(g, cx - 10, cy + 2, cx + 11, cy + 1, 1, INK);
    // Three hairs off the rim, tipped down, so the whole thing reads as falling.
    for (const [hx, hy] of [[-7, -6], [1, -9], [9, -7]] as [number, number][]) {
      thickLine(g, cx + hx, cy + hy, cx + hx + 2, cy + hy - 4, 1, INK);
      put(g, cx + hx + 2, cy + hy - 4, t.deep);
    }
    eyes(cx + 1, cy + 11, 5, 3);
    // No feet: it glides. One soft shadow under it instead.
    for (let x = cx - 6; x <= cx + 8; x++) put(g, x, ground, mix(INK, '#101a22', 0.4));
    return;
  }

  if (spec.kind === 'coral') {
    // Coral reads by thickness and joins: every branch is three short knuckles off one trunk, and every
    // tip is blunt. Nothing thin enough to look like an antenna.
    const base = roundBody(cx, cy + spec.ry, spec.rx, spec.ry - 4, 2);
    poly(g, grow(base, cx, cy + spec.ry), INK);
    poly(g, base, t.base);
    poly(g, [[cx - spec.rx + 3, cy + spec.ry - 2], [cx - 5, cy + spec.ry - 6], [cx + 1, cy + spec.ry - 1], [cx - 5, cy + spec.ry + 1]], lighten(t.base, 0.2));
    const trunk: [number, number][] = [[cx - 5, cy + spec.ry - 2], [cx - 5, cy + 2], [cx + 5, cy + 2], [cx + 5, cy + spec.ry - 2]];
    poly(g, grow(trunk, cx, cy), INK);
    poly(g, trunk, t.base);
    poly(g, [[cx - 4, cy + 3], [cx + 4, cy + 3], [cx + 4, cy + spec.ry - 3], [cx - 4, cy + spec.ry - 3]], t.dark);
    // Three stubby arms: a 5-pixel-wide body each, with a blunt cap and one knuckle line. Nothing thin.
    const arm = (bx: number, tx: number, ty: number): void => {
      poly(g, [[bx - 3, cy + 6], [tx - 3, ty], [tx + 3, ty], [bx + 3, cy + 6]], accent);
      poly(g, [[bx - 3, cy + 6], [bx + 3, cy + 6], [bx + 3, cy + 4], [bx - 3, cy + 4]], t.dark);
      thickLine(g, bx - 3, cy + 6, tx - 3, ty, 1, INK);
      thickLine(g, tx - 3, ty, tx + 3, ty, 1, INK);
      thickLine(g, tx + 3, ty, bx + 3, cy + 6, 1, INK);
      thickLine(g, tx - 3, ty + 3, tx + 3, ty + 3, 1, INK);
      put(g, tx - 1, ty - 1, lighten(accent, 0.4));
      put(g, tx, ty - 1, lighten(accent, 0.4));
    };
    arm(cx - 4, cx - 11, cy - 4);
    arm(cx, cx + 1, cy - 12);
    arm(cx + 4, cx + 10, cy - 3);
    ellipse(g, cx, cy + spec.ry + 2, 7, 3, pale);
    eyes(cx - 6, cy + spec.ry - 3, 5, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
    return;
  }

  if (spec.kind === 'stalk') {
    // A tall thin stalk on two legs, with one bud on top: the only upright plan on the route.
    const stem: [number, number][] = [[cx - 4, cy + spec.ry + 4], [cx - 3, cy - 2], [cx + 4, cy - 2], [cx + 5, cy + spec.ry + 4]];
    poly(g, grow(stem, cx, cy), INK);
    poly(g, stem, t.base);
    poly(g, [[cx + 1, cy - 1], [cx + 4, cy - 1], [cx + 5, cy + spec.ry + 3], [cx + 2, cy + spec.ry + 3]], t.dark);
    poly(g, [[cx - 3, cy + 2], [cx - 1, cy - 1], [cx - 1, cy + spec.ry], [cx - 3, cy + spec.ry]], lighten(t.base, 0.2));
    // Two thin legs, set off-centre.
    thickLine(g, cx - 3, cy + spec.ry + 3, cx - 6, ground, 1, INK);
    thickLine(g, cx + 3, cy + spec.ry + 3, cx + 6, ground - 1, 1, INK);
    put(g, cx - 6, ground, t.deep);
    put(g, cx + 6, ground - 1, t.deep);
    // The bud: a small inked head with the family's face.
    const bud = roundBody(cx, cy - 4, spec.rx - 1, 8, 1);
    poly(g, grow(bud, cx, cy - 4), INK);
    poly(g, bud, lighten(t.base, 0.12));
    poly(g, [[cx + 1, cy - 9], [cx + 7, cy - 5], [cx + 6, cy], [cx + 1, cy - 1]], t.dark);
    // One leaf on the stem, the accent.
    poly(g, [[cx - 3, cy + 8], [cx - 11, cy + 5], [cx - 10, cy + 11]], accent);
    thickLine(g, cx - 3, cy + 8, cx - 11, cy + 5, 1, INK);
    eyes(cx - 3, cy - 5, 5, 3);
    for (let x = cx - 10; x <= cx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'bloom') {
    // A flower: a ring of eight petals around a dark seed disc, on a short stem.
    thickLine(g, cx, cy + spec.ry, cx, ground - 1, 2, t.dark);
    for (let a = 0; a < 8; a++) {
      const th = (a / 8) * Math.PI * 2;
      const px = Math.round(cx + Math.cos(th) * (spec.rx - 5));
      const py = Math.round(cy + Math.sin(th) * (spec.ry - 5));
      const petal = roundBody(px, py, 6, 5, 0);
      poly(g, grow(petal, px, py), INK);
      poly(g, petal, a % 2 ? t.base : lighten(t.base, 0.15));
    }
    const disc = roundBody(cx, cy, 10, 10, 0);
    poly(g, grow(disc, cx, cy), INK);
    // Near-black disc, so the bright petals and the face separate from it at 1x.
    poly(g, disc, mix(INK, t.deep, 0.25));
    poly(g, [[cx - 5, cy - 4], [cx + 2, cy - 6], [cx + 5, cy - 1], [cx - 3, cy + 2]], mix(INK, t.deep, 0.45));
    for (const [sx, sy] of [[-3, -2], [2, -3], [3, 2], [-2, 3]] as [number, number][]) put(g, cx + sx, cy + sy, mix(accent, '#ffffff', 0.3));
    // A pale ring at the disc's edge: the value break that makes the disc read as a disc.
    for (let a = 0; a < 24; a++) {
      const th = (a / 24) * Math.PI * 2;
      put(g, Math.round(cx + Math.cos(th) * 9), Math.round(cy + Math.sin(th) * 9), pale);
    }
    battlerEye(g, cx - 4, cy, 6, 'round', EYE_W, INK, mood);
    battlerEye(g, cx + 4, cy, 4, 'round', EYE_W, INK, mood);
    thickLine(g, cx - 9, cy - 7, cx - 1, cy - 8, 1, INK);
    thickLine(g, cx + 2, cy - 7, cx + 9, cy - 6, 1, INK);
    rect(g, cx - 3, cy + 7, 6, 1, INK);
    for (let x = cx - 12; x <= cx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'lamp') {
    // An anglerfish: a deep body, a wide mouth of teeth, and a lure on a rod above the head.
    const body = roundBody(cx, cy + 3, spec.rx, spec.ry, 3);
    poly(g, grow(body, cx, cy + 3), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 3, cy], [cx - 4, cy - spec.ry + 4], [cx + 2, cy + 1], [cx - 6, cy + 7]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, cy + 5], [cx + spec.rx - 1, cy + 1], [cx + spec.rx - 2, cy + spec.ry + 2], [cx + 3, cy + spec.ry + 3]], t.dark);
    // The mouth: a dark wedge with four pale teeth.
    const mouth: [number, number][] = [[cx - spec.rx + 2, cy + 6], [cx + 6, cy + 8], [cx + 5, cy + 13], [cx - spec.rx + 5, cy + 12]];
    poly(g, mouth, mix(t.deep, INK, 0.6));
    for (const [tx, ty] of [[-11, 7], [-7, 8], [-3, 8], [1, 9]] as [number, number][]) {
      put(g, cx + tx, cy + ty, pale);
      put(g, cx + tx, cy + ty + 1, pale);
    }
    // The lure: a rod off the crown with one bright knob.
    thickLine(g, cx - 2, cy - spec.ry + 2, cx - 8, cy - spec.ry - 8, 1, INK);
    ellipse(g, cx - 9, cy - spec.ry - 9, 3, 3, accent);
    thickLine(g, cx - 12, cy - spec.ry - 9, cx - 6, cy - spec.ry - 9, 1, INK);
    put(g, cx - 10, cy - spec.ry - 11, lighten(accent, 0.4));
    battlerEye(g, cx - 3, cy - 2, 6, 'round', EYE_W, INK, mood);
    battlerEye(g, cx + 8, cy - 1, 4, 'round', EYE_W, INK, mood);
    thickLine(g, cx - 8, cy - 9, cx - 1, cy - 10, 1, INK);
    feet(ground, -12, 5, 8);
    return;
  }

  if (spec.kind === 'squid') {
    // A squid: a cone mantle over a flat head, four short tentacles and two fins.
    const mantle: [number, number][] = [[cx - 9, cy + 6], [cx - 6, cy - spec.ry], [cx, cy - spec.ry - 4], [cx + 7, cy - spec.ry + 1], [cx + 9, cy + 7]];
    poly(g, grow(mantle, cx, cy), INK);
    poly(g, mantle, t.base);
    poly(g, [[cx - 6, cy + 4], [cx - 4, cy - spec.ry + 2], [cx + 1, cy - spec.ry + 1], [cx + 1, cy + 4]], lighten(t.base, 0.2));
    poly(g, [[cx + 2, cy + 5], [cx + 8, cy - spec.ry + 3], [cx + 8, cy + 6]], t.dark);
    // Fins, in the accent, either side of the mantle.
    poly(g, [[cx - 9, cy - 3], [cx - 15, cy - 8], [cx - 10, cy + 2]], accent);
    poly(g, [[cx + 9, cy - 2], [cx + 15, cy - 7], [cx + 10, cy + 3]], accent);
    // The head and the family's eyes.
    const head = roundBody(cx, cy + 8, 8, 5, 1);
    poly(g, grow(head, cx, cy + 8), INK);
    poly(g, head, lighten(t.base, 0.1));
    // Four tentacles, short and inked, offset so the pose is not symmetric.
    for (const [tx, len] of [[-8, 7], [-3, 9], [2, 8], [7, 6]] as [number, number][]) {
      thickLine(g, cx + tx, cy + 11, cx + tx + 1, cy + 11 + len, 2, t.base);
      thickLine(g, cx + tx, cy + 11, cx + tx + 1, cy + 11 + len, 1, INK);
      put(g, cx + tx + 1, cy + 12 + len, t.dark);
    }
    ellipse(g, cx, cy + 9, 5, 2, pale);
    eyes(cx - 4, cy + 6, 5, 3);
    return;
  }

  if (spec.kind === 'crest') {
    // A wave: one curling crest with foam at the lip, the only side-on plan on the route.
    const wave: [number, number][] = [
      [cx - spec.rx, ground - 3], [cx - spec.rx + 2, cy + 6], [cx - 12, cy - 2],
      [cx - 6, cy - 9], [cx + 2, cy - spec.ry], [cx + 10, cy - 9],
      [cx + 14, cy - 2], [cx + 10, cy + 3], [cx + spec.rx - 2, cy + 8],
      [cx + spec.rx - 4, ground - 3],
    ];
    poly(g, grow(wave, cx, cy + 4), INK);
    poly(g, wave, t.base);
    poly(g, [[cx - spec.rx + 2, ground - 5], [cx - spec.rx + 4, cy + 6], [cx - 6, cy], [cx - 2, cy + 6]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, cy - 4], [cx + 11, cy - 4], [cx + spec.rx - 2, cy + 4], [cx + 4, cy + 4]], t.dark);
    poly(g, [[cx - spec.rx + 3, ground - 6], [cx + spec.rx - 6, ground - 8], [cx + spec.rx - 8, ground - 2], [cx - spec.rx + 5, ground - 1]], t.deep);
    // Foam along the lip, in the pale tone, five blobs.
    for (let i = 0; i < 5; i++) {
      const fx = cx - 8 + i * 5;
      const fy = cy - 6 + Math.round(Math.sin(i) * 3);
      ellipse(g, fx, fy, 3, 2, pale);
      put(g, fx, fy - 2, lighten(pale, 0.3));
    }
    eyes(cx - 6, cy + 6, 6, 4);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
    return;
  }

  if (spec.kind === 'swirl') {
    // A gust: two swept curls of wind around a small solid core, so it reads as moving air.
    for (const [r, lift] of [[spec.rx, 2], [spec.rx - 6, 8]] as [number, number][]) {
      for (let a = 0; a < 14; a++) {
        const th = Math.PI * (0.15 + (a / 14) * 1.5);
        const px = Math.round(cx + Math.cos(th) * r);
        const py = Math.round(cy + Math.sin(th) * (r * 0.6) - lift);
        if (a % 2 === 0) put(g, px, py, accent);
        put(g, px, py + 1, mix(accent, INK, 0.35));
      }
    }
    const core = roundBody(cx, cy + 6, spec.rx - 6, spec.ry - 5, 1);
    poly(g, grow(core, cx, cy + 6), INK);
    poly(g, core, t.base);
    poly(g, [[cx - 6, cy + 3], [cx - 2, cy], [cx + 1, cy + 4], [cx - 4, cy + 7]], lighten(t.base, 0.25));
    poly(g, [[cx + 2, cy + 8], [cx + 7, cy + 5], [cx + 6, cy + 10], [cx + 2, cy + 11]], t.dark);
    eyes(cx - 4, cy + 5, 5, 3);
    for (let x = cx - 12; x <= cx + 12; x++) put(g, x, ground, mix(INK, '#101a22', 0.4));
    return;
  }

  if (spec.kind === 'bough') {
    // The big one: a heavy low mass, four thick legs, a broad chest and branch antlers. It is drawn on a
    // taller canvas than the grass species on purpose, so it reads as the roamer and not a larger copy.
    const mass = roundBody(cx, cy + 4, spec.rx, spec.ry, 5);
    poly(g, grow(mass, cx, cy + 4), INK);
    poly(g, mass, t.base);
    // Four thick legs, each a block, so the weight is on the ground.
    for (const lx of [-16, -7, 5, 14]) {
      rect(g, cx + lx, cy + spec.ry, 7, ground - cy - spec.ry + 1, t.dark);
      rect(g, cx + lx, cy + spec.ry, 7, ground - cy - spec.ry + 1, t.dark);
      rect(g, cx + lx, ground - 1, 7, 1, INK);
      rect(g, cx + lx, cy + spec.ry, 1, ground - cy - spec.ry + 1, INK);
      rect(g, cx + lx + 6, cy + spec.ry, 1, ground - cy - spec.ry + 1, INK);
    }
    poly(g, [[cx - spec.rx + 5, cy - 6], [cx - 10, cy - spec.ry], [cx + 2, cy - 4], [cx - 6, cy + 8]], lighten(t.base, 0.2));
    poly(g, [[cx + 5, cy + 2], [cx + spec.rx, cy - 5], [cx + spec.rx - 1, cy + spec.ry + 2], [cx + 5, cy + spec.ry + 2]], t.dark);
    poly(g, [[cx - spec.rx + 4, cy + spec.ry], [cx + spec.rx - 3, cy + spec.ry - 1], [cx + spec.rx - 6, cy + spec.ry + 6], [cx - spec.rx + 6, cy + spec.ry + 6]], t.deep);
    ellipse(g, cx - 2, cy + spec.ry + 6, 15, 6, pale);
    // Branch antlers, two each side, in the second tone.
    for (const dir of [-1, 1] as const) {
      const bx = cx + dir * 9;
      const by = cy - spec.ry + 2;
      thickLine(g, bx, by, bx + dir * 4, by - 8, 2, accent);
      thickLine(g, bx, by, bx + dir * 4, by - 8, 1, INK);
      thickLine(g, bx + dir * 4, by - 8, bx + dir * 10, by - 12, 2, accent);
      thickLine(g, bx + dir * 4, by - 8, bx + dir * 10, by - 12, 1, INK);
      thickLine(g, bx + dir * 4, by - 5, bx + dir * 9, by - 3, 2, accent);
      thickLine(g, bx + dir * 4, by - 5, bx + dir * 9, by - 3, 1, INK);
    }
    // A heavy brow and a wide face.
    thickLine(g, cx - 11, cy - 12, cx - 1, cy - 14, 2, INK);
    thickLine(g, cx + 3, cy - 13, cx + 12, cy - 10, 2, INK);
    battlerEye(g, cx - 7, cy - 5, 7, 'round', EYE_W, INK, mood);
    battlerEye(g, cx + 7, cy - 4, 5, 'round', EYE_W, INK, mood);
    rect(g, cx - 5, cy + 6, 10, 1, INK);
    put(g, cx - 6, cy + 5, INK);
    put(g, cx + 5, cy + 5, INK);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#120f0c', 0.55));
    return;
  }

  if (spec.kind === 'grit') {
    // Grit: a body made of loose pebbles, not one stone. Seven pieces, each inked, sitting in a heap.
    const heap: [number, number, number][] = [
      [-11, 6, 5], [-4, 8, 6], [5, 7, 5], [11, 9, 4], [-6, 0, 5], [2, 0, 6], [8, 1, 4],
    ];
    for (const [dx, dy, r] of heap) {
      const peb = roundBody(cx + dx, cy + dy, r, r - 1, 0);
      poly(g, grow(peb, cx + dx, cy + dy), INK);
      poly(g, peb, dy > 3 ? t.dark : t.base);
      put(g, cx + dx - 1, cy + dy - 2, lighten(t.base, 0.2));
    }
    ellipse(g, cx + 1, cy + 8, 7, 3, pale);
    eyes(cx - 5, cy - 4, 6, 4);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'cobble') {
    // A dressed stone: square, set on a pale bed with joints up both sides, one chiselled corner. The
    // joints are the read, and they are nothing like Pebblit's chipped facets.
    const w = spec.rx - 1;
    const h = spec.ry - 1;
    const block: [number, number][] = [
      [cx - w, cy + h - 2], [cx - w + 2, cy - h], [cx + w - 2, cy - h + 1], [cx + w, cy + h - 3],
    ];
    // The bed first: a pale slab under the stone, and a joint up each side.
    rect(g, cx - w - 3, cy + h, (w + 3) * 2, 4, pale);
    rect(g, cx - w - 3, cy + h + 3, (w + 3) * 2, 1, mix(pale, '#6a5a44', 0.45));
    rect(g, cx - w - 3, cy - h + 1, 3, h + 3, pale);
    rect(g, cx + w, cy - h + 2, 3, h + 2, pale);
    poly(g, grow(block, cx, cy), INK);
    poly(g, block, t.base);
    poly(g, [[cx - w + 3, cy - h + 2], [cx + w - 4, cy - h + 3], [cx + w - 5, cy - 1], [cx - w + 4, cy - 2]], lighten(t.base, 0.24));
    poly(g, [[cx - w + 4, cy + 1], [cx + w - 5, cy], [cx + w - 4, cy + h - 4], [cx - w + 3, cy + h - 3]], t.dark);
    // One course line only: a dressed block is one stone, and Gneissel is five courses.
    thickLine(g, cx - w + 2, cy + 2, cx + w - 3, cy + 1, 1, mix(INK, t.deep, 0.5));
    // The chiselled corner: two hard cuts, not a bite.
    thickLine(g, cx + w - 6, cy - h + 1, cx + w - 2, cy - h + 5, 1, INK);
    thickLine(g, cx - w + 2, cy + h - 6, cx - w + 6, cy + h - 2, 1, INK);
    eyes(cx - 5, cy - 1, 6, 4);
    for (let x = cx - w - 4; x <= cx + w + 4; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'shard') {
    // Flint: a struck blade with a body in it. A broad base tapers hard to a sharp point; the near face
    // is one unbroken flat facet, pale, and the far face is stepped with flake scars. The hard straight
    // edge and the flat plane are what keep it off a leaf.
    const tipY = cy - spec.ry + 1;
    const blade: [number, number][] = [
      [cx - 9, ground - 2], [cx - 7, cy + 4], [cx - 3, tipY + 6], [cx + 2, tipY],
      [cx + 11, cy + 3], [cx + 12, ground - 2],
    ];
    poly(g, grow(blade, cx, cy + 6), INK);
    poly(g, blade, t.base);
    // The flat facet: one straight-edged plane down the near half, pale and unbroken.
    poly(g, [[cx - 8, ground - 3], [cx - 6, cy + 4], [cx - 3, tipY + 7], [cx, tipY + 3], [cx - 1, cy + 6], [cx - 1, ground - 3]], lighten(t.base, 0.34));
    thickLine(g, cx - 1, tipY + 3, cx - 1, ground - 3, 1, INK);
    // The struck face: hard steps behind the facet.
    poly(g, [[cx, tipY + 3], [cx + 11, cy + 3], [cx + 12, ground - 3], [cx - 1, ground - 3]], t.dark);
    thickLine(g, cx + 1, cy + 8, cx + 11, cy + 6, 1, INK);
    thickLine(g, cx + 1, cy + 15, cx + 12, cy + 14, 1, INK);
    // Two conchoidal scars on the flat face, short and straight.
    thickLine(g, cx - 6, cy + 12, cx - 3, cy + 15, 1, t.deep);
    thickLine(g, cx - 5, cy + 19, cx - 2, cy + 21, 1, t.deep);
    // The point: a pale run right up to the tip.
    thickLine(g, cx + 1, tipY + 1, cx - 1, tipY + 5, 1, lighten(t.base, 0.55));
    ellipse(g, cx + 2, ground - 3, 7, 2, pale);
    eyes(cx - 1, cy + 2, 6, 4);
    for (let x = cx - 12; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'beetle') {
    // Marlbug: a beetle. Six legs under a plated back, a head at the front, two short feelers.
    for (let k = 0; k < 3; k++) {
      const lx = -8 + k * 8;
      thickLine(g, cx + lx, cy + spec.ry - 2, cx + lx - 4, ground - 2, 1, INK);
      thickLine(g, cx + lx - 4, ground - 2, cx + lx - 1, ground, 1, INK);
    }
    // The back: a low dome of plates.
    const back = roundBody(cx + 2, cy + 2, spec.rx, spec.ry, 3);
    poly(g, grow(back, cx + 2, cy + 2), INK);
    poly(g, back, t.base);
    poly(g, [[cx - spec.rx + 3, cy - 2], [cx - 3, cy - spec.ry + 2], [cx + 3, cy - 1], [cx - 4, cy + 5]], lighten(t.base, 0.22));
    poly(g, [[cx + 5, cy + 3], [cx + spec.rx, cy + 2], [cx + spec.rx - 2, cy + spec.ry + 2], [cx + 5, cy + spec.ry + 2]], t.dark);
    // Two plate seams, and the head, which is the front of the shell.
    thickLine(g, cx - 6, cy - 5, cx - 6, cy + spec.ry - 1, 1, INK);
    thickLine(g, cx - 1, cy - 6, cx - 1, cy + spec.ry, 1, INK);
    const head = roundBody(cx - spec.rx + 1, cy + 6, 6, 5, 1);
    poly(g, grow(head, cx - spec.rx + 1, cy + 6), INK);
    poly(g, head, lighten(t.base, 0.1));
    // Feelers.
    thickLine(g, cx - spec.rx - 3, cy + 4, cx - spec.rx - 8, cy - 2, 1, INK);
    thickLine(g, cx - spec.rx - 3, cy + 7, cx - spec.rx - 9, cy + 5, 1, INK);
    eyes(cx - spec.rx + 1, cy + 5, 5, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'helmet') {
    // Quarrycub: a small quadruped wearing a cut stone block as a helmet. Block corners, soft body.
    const body = roundBody(cx, cy + 6, spec.rx - 2, spec.ry - 2, 2);
    poly(g, grow(body, cx, cy + 6), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 9, cy + 4], [cx - 4, cy + 1], [cx + 1, cy + 5], [cx - 5, cy + 9]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, cy + 7], [cx + spec.rx - 3, cy + 4], [cx + spec.rx - 4, cy + spec.ry + 3], [cx + 3, cy + spec.ry + 3]], t.dark);
    ellipse(g, cx, cy + spec.ry + 3, 6, 3, pale);
    // The helmet: a hard block with a flat top, a chipped corner and a pale cut face.
    const helm: [number, number][] = [[cx - 11, cy - 1], [cx - 9, cy - 9], [cx + 7, cy - 9], [cx + 10, cy - 2], [cx + 6, cy + 1], [cx - 8, cy + 1]];
    poly(g, grow(helm, cx, cy - 4), INK);
    poly(g, helm, accent);
    poly(g, [[cx - 9, cy - 7], [cx + 6, cy - 8], [cx + 9, cy - 4], [cx - 8, cy - 3]], lighten(accent, 0.3));
    poly(g, [[cx + 2, cy - 3], [cx + 9, cy - 3], [cx + 6, cy + 1], [cx + 2, cy],], t.dark);
    rect(g, cx + 8, cy - 8, 3, 3, INK);
    // Two short ears under the helmet rim.
    poly(g, [[cx - 12, cy - 1], [cx - 15, cy - 6], [cx - 9, cy - 3]], t.base);
    eyes(cx - 4, cy + 6, 6, 4);
    feet(ground, -8, 2, 7);
    return;
  }

  if (spec.kind === 'bat') {
    // Battic: a flier with spread wings, a small body and two inked ears. Nothing else on either route
    // has wings held out to the sides.
    const wing = (dir: number): void => {
      const w: [number, number][] = [
        [cx, cy + 2], [cx + dir * 10, cy - 8], [cx + dir * 18, cy - 4], [cx + dir * 15, cy + 3],
        [cx + dir * 10, cy + 1], [cx + dir * 6, cy + 5],
      ];
      poly(g, w, t.base);
      for (let i = 0; i < w.length - 1; i++) thickLine(g, w[i][0], w[i][1], w[i + 1][0], w[i + 1][1], 1, INK);
      thickLine(g, w[5][0], w[5][1], w[0][0], w[0][1], 1, INK);
      // Two finger ribs in the membrane.
      thickLine(g, cx + dir * 4, cy + 1, cx + dir * 14, cy - 4, 1, t.dark);
      thickLine(g, cx + dir * 4, cy + 2, cx + dir * 12, cy + 2, 1, t.dark);
    };
    wing(-1);
    wing(1);
    const body = roundBody(cx, cy + 2, 7, 8, 1);
    poly(g, grow(body, cx, cy + 2), INK);
    poly(g, body, lighten(t.base, 0.12));
    poly(g, [[cx + 2, cy + 4], [cx + 6, cy], [cx + 5, cy + 7], [cx + 2, cy + 8]], t.dark);
    // Ears: two tall inked triangles, the read at 1x.
    for (const dir of [-1, 1] as const) {
      poly(g, [[cx + dir * 2, cy - 5], [cx + dir * 6, cy - 14], [cx + dir * 7, cy - 4]], t.base);
      thickLine(g, cx + dir * 2, cy - 5, cx + dir * 6, cy - 14, 1, INK);
      thickLine(g, cx + dir * 6, cy - 14, cx + dir * 7, cy - 4, 1, INK);
    }
    ellipse(g, cx, cy + 10, 4, 2, pale);
    eyes(cx - 3, cy + 1, 5, 3);
    for (let x = cx - 14; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#101a22', 0.4));
    return;
  }

  if (spec.kind === 'coal') {
    // Coal: a near-black lump split by a bright crack network, with embers glowing at the base. The
    // colour carries it, and no other route stone is dark.
    const lump: [number, number][] = [
      [cx - spec.rx, cy + 5], [cx - spec.rx + 4, cy - 5], [cx - 6, cy - spec.ry], [cx + 5, cy - spec.ry + 2],
      [cx + spec.rx - 2, cy - 2], [cx + spec.rx, cy + 7], [cx + 6, cy + spec.ry], [cx - 8, cy + spec.ry - 2],
    ];
    poly(g, grow(lump, cx, cy), INK);
    poly(g, lump, mix(INK, t.deep, 0.55));
    poly(g, [[cx - spec.rx + 4, cy - 2], [cx - 5, cy - spec.ry + 1], [cx + 4, cy - spec.ry + 4], [cx - 2, cy - 3]], mix(INK, t.base, 0.35));
    poly(g, [[cx + 3, cy + 4], [cx + spec.rx - 2, cy], [cx + spec.rx - 3, cy + 8], [cx + 4, cy + spec.ry - 2]], INK);
    // The crack network: three bright branches off one seam.
    const seam: [number, number][] = [[cx - 10, cy + 8], [cx - 3, cy + 2], [cx + 2, cy + 5], [cx + 10, cy - 1]];
    for (let i = 0; i < seam.length - 1; i++) {
      thickLine(g, seam[i][0], seam[i][1], seam[i + 1][0], seam[i + 1][1], 1, accent);
    }
    thickLine(g, cx - 3, cy + 2, cx - 6, cy - 4, 1, accent);
    thickLine(g, cx + 2, cy + 5, cx + 6, cy + 9, 1, accent);
    // Embers at the base, hot against the black.
    for (const ex of [-8, -2, 5]) {
      put(g, cx + ex, cy + spec.ry - 2, lighten(accent, 0.35));
      put(g, cx + ex, cy + spec.ry - 1, accent);
    }
    eyes(cx - 5, cy - 2, 6, 4);
    for (const lx of [-9, 4]) {
      rect(g, cx + lx, cy + spec.ry - 1, 5, ground - cy - spec.ry + 1, INK);
      rect(g, cx + lx + 1, cy + spec.ry - 1, 3, ground - cy - spec.ry, t.deep);
    }
    return;
  }

  if (spec.kind === 'banded') {
    // Gneissel: a flat-topped slab of banded rock, stepped down at the sides. The flat top is the read:
    // it cannot be taken for a mushroom cap or a round boulder.
    const topY = cy - 13;
    const slab: [number, number][] = [
      [cx - 16, ground - 3], [cx - 15, topY + 3], [cx - 11, topY], [cx + 10, topY], [cx + 14, topY + 4],
      [cx + 16, cy + 6], [cx + 12, ground - 3],
    ];
    poly(g, grow(slab, cx, cy), INK);
    poly(g, slab, t.base);
    // Bands: pale and dark layers cut straight across the slab, following its width.
    for (const [y0, col] of [[-7, lighten(t.base, 0.4)], [-4, mix(INK, t.dark, 0.4)], [0, t.deep], [4, lighten(t.base, 0.22)]] as [number, string][]) {
      for (let x = -14; x <= 14; x++) {
        const yy = cy + y0 + Math.round(Math.sin((x + 6) / 5) * 1.2);
        if (yy <= ground - 2 && Math.abs(x) <= 15 - (yy > cy + 2 ? Math.abs(x) > 12 ? 3 : 0 : 0)) put(g, cx + x, yy, col);
      }
    }
    // The flat top: one pale plane, hard edged. Five courses below it, so the slab is built of many
    // stones and the block of one.
    rect(g, cx - 10, topY + 1, 20, 2, lighten(t.base, 0.3));
    thickLine(g, cx - 11, topY + 3, cx + 10, topY + 3, 1, INK);
    for (const yy of [topY + 8, topY + 14, topY + 20, topY + 26]) {
      thickLine(g, cx - 14, yy, cx + 13, yy - 1, 1, mix(INK, t.deep, 0.5));
    }
    // A stepped edge on the near side, so the slab reads as cut rock.
    rect(g, cx + 11, cy + 6, 5, ground - cy - 9, t.dark);
    rect(g, cx + 10, cy + 6, 1, ground - cy - 9, INK);
    poly(g, [[cx - 14, cy - 1], [cx - 8, cy - 4], [cx - 1, cy - 1], [cx - 9, cy + 3]], lighten(t.base, 0.16));
    ellipse(g, cx - 2, ground - 2, 9, 3, pale);
    eyes(cx - 6, cy + 2, 5, 3);
    for (let x = cx - 17; x <= cx + 18; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'soot') {
    // Sootling: one soft drift of soot with no limbs. The outline is the round body plus three bumps on
    // the crown and a wavy hem, so it is lumpy but still one mass, not a heap of stones.
    const body = roundBody(cx, cy + 2, spec.rx, spec.ry, 2);
    poly(g, grow(body, cx, cy + 2), INK);
    poly(g, body, mix(t.base, '#3a3a3e', 0.35));
    // Three bumps on the crown, each inked, so the top edge is not a circle.
    for (const [dx, dy, r] of [[-8, -spec.ry + 3, 5], [1, -spec.ry, 6], [9, -spec.ry + 4, 4]] as [number, number, number][]) {
      const bump = roundBody(cx + dx, cy + dy, r, r - 1, 0);
      poly(g, grow(bump, cx + dx, cy + dy), INK);
      poly(g, bump, mix(t.base, '#8a8a90', 0.3));
    }
    poly(g, [[cx - spec.rx + 4, cy - 1], [cx - 4, cy - spec.ry + 2], [cx + 2, cy], [cx - 7, cy + 6]], mix(t.base, '#8a8a90', 0.4));
    poly(g, [[cx + 4, cy + 4], [cx + spec.rx - 1, cy], [cx + spec.rx - 2, cy + spec.ry + 1], [cx + 4, cy + spec.ry + 1]], mix(INK, t.deep, 0.5));
    // A wavy hem: three notches cut out of the bottom edge.
    for (const dx of [-8, 0, 8]) {
      rect(g, cx + dx - 1, cy + spec.ry, 3, 3, null);
      put(g, cx + dx - 2, cy + spec.ry, INK);
      put(g, cx + dx + 2, cy + spec.ry, INK);
    }
    // Flakes on the drift and two trails off the crown.
    for (const [fx, fy] of [[-7, 3], [0, 6], [6, 2], [2, -3]] as [number, number][]) put(g, cx + fx, cy + fy, mix(INK, t.deep, 0.4));
    for (const [wx, wy] of [[-3, -spec.ry - 4], [4, -spec.ry - 5]] as [number, number][]) {
      for (let i = 0; i < 3; i++) put(g, cx + wx + i * 2, cy + wy - i * 2, i < 2 ? mix(t.base, '#9a9aa0', 0.5) : INK);
    }
    for (let x = cx - spec.rx - 3; x <= cx + spec.rx + 3; x++) put(g, x, ground, mix(INK, '#101014', 0.4));
    return;
  }

  if (spec.kind === 'column') {
    // Basaltine: a cluster of hexagonal columns, tall in the middle and stepped down at the sides. It is
    // the only upright stone on either route, which keeps it clear of Monolith in the duplicate audit.
    const col = (bx: number, top: number, w: number, col2: string): void => {
      const pts: [number, number][] = [
        [bx - w, top + 4], [bx - w + 2, top], [bx + w - 2, top], [bx + w, top + 4], [bx + w, ground - 1], [bx - w, ground - 1],
      ];
      poly(g, grow(pts, bx, (top + ground) / 2), INK);
      poly(g, pts, col2);
      // Flat top with one lighter face, the hexagonal read.
      poly(g, [[bx - w + 2, top + 1], [bx + w - 3, top + 1], [bx + w - 5, top + 5], [bx - w + 3, top + 5]], lighten(col2, 0.32));
      thickLine(g, bx - w + 2, top + 5, bx + w - 3, top + 5, 1, INK);
      // Two joint lines across the column.
      thickLine(g, bx - w + 1, top + 12, bx + w - 1, top + 12, 1, INK);
      thickLine(g, bx - w + 1, top + 19, bx + w - 1, top + 19, 1, INK);
      // One shade edge down the far side.
      rect(g, bx + w - 3, top + 6, 3, ground - top - 8, t.dark);
    };
    col(cx - 11, cy - 6, 6, t.base);
    col(cx + 10, cy - 2, 6, t.base);
    col(cx, cy - spec.ry, 7, lighten(t.base, 0.12));
    // Moss at the foot, pale, so the cluster sits on the ground.
    for (let x = cx - 18; x <= cx + 16; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    eyes(cx - 4, cy + 2, 5, 3);
    return;
  }

  if (spec.kind === 'porous') {
    // Scoria: a bulbous rock full of holes. The pores are the read, and they are punched, not drawn as
    // cracks, so it stays apart from Coalit and Pebblit.
    const body = roundBody(cx, cy + 4, spec.rx, spec.ry, 5);
    poly(g, grow(body, cx, cy + 4), INK);
    poly(g, body, mix(t.base, t.deep, 0.25));
    // A broken top edge: three hard chips, so a tall scoria lump is not a boulder with a lid.
    for (const [bx2, by2] of [[-6, -spec.ry + 3], [1, -spec.ry + 4], [7, -spec.ry + 6]] as [number, number][]) {
      put(g, cx + bx2, cy + 4 + by2, INK);
      put(g, cx + bx2 + 1, cy + 5 + by2, t.dark);
    }
    poly(g, [[cx - spec.rx + 4, cy - 1], [cx - 5, cy - spec.ry + 3], [cx + 1, cy - 1], [cx - 7, cy + 6]], lighten(t.base, 0.2));
    poly(g, [[cx + 4, cy + 5], [cx + spec.rx - 1, cy + 1], [cx + spec.rx - 3, cy + spec.ry + 2], [cx + 4, cy + spec.ry + 2]], mix(t.deep, INK, 0.35));
    // Pores: inked holes of mixed size, each with one pale rim pixel so they read as holes.
    const pores: [number, number, number][] = [[-9, -4, 3], [-2, -6, 2], [4, -5, 2], [9, 0, 3], [-7, 3, 3], [1, 2, 2], [8, 6, 3], [-12, 6, 2], [-2, 9, 3], [5, -1, 1]];
    for (const [px2, py2, r] of pores) {
      ellipse(g, cx + px2, cy + py2, r, r, INK);
      put(g, cx + px2 - r + 1, cy + py2 - r, lighten(t.base, 0.3));
    }
    ellipse(g, cx - 1, cy + spec.ry + 2, 7, 3, pale);
    eyes(cx - 5, cy - 1, 6, 4);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'moth') {
    // Mothlet: a resting moth. Two wings lifted into a tent over a small fuzzy body, feathery antennae
    // swept forward, and a banded abdomen. The tent is the plan: nothing else on the two routes has it.
    const wingY = cy + spec.ry - 2;
    // A closed tent: the wings meet over the back and slope down to the ground, so the moth is low and
    // wide. Dimmoth opens its wings up and out, so the two differ in height and in spread.
    const left: [number, number][] = [[cx - 1, wingY], [cx - 2, cy - spec.ry + 1], [cx - spec.rx - 5, cy + 2], [cx - spec.rx - 3, wingY]];
    const right: [number, number][] = [[cx + 1, wingY], [cx + 2, cy - spec.ry + 1], [cx + spec.rx + 4, cy + 3], [cx + spec.rx + 2, wingY]];
    for (const w of [left, right]) {
      poly(g, grow(w, cx, wingY), INK);
      poly(g, w, t.base);
    }
    // One eye-spot and one pale edge line per wing, the moth read.
    put(g, cx - spec.rx + 1, cy - 1, accent);
    put(g, cx - spec.rx + 2, cy - 1, accent);
    put(g, cx + spec.rx - 1, cy - 2, accent);
    put(g, cx + spec.rx - 2, cy - 2, accent);
    thickLine(g, cx - 4, cy - spec.ry + 3, cx - spec.rx - 1, wingY - 2, 1, lighten(t.base, 0.35));
    thickLine(g, cx + 5, cy - spec.ry + 3, cx + spec.rx, wingY - 3, 1, lighten(t.base, 0.35));
    // The body: small, fuzzy, between the wings, with a banded abdomen.
    const body = roundBody(cx, cy + 4, 5, spec.ry - 2, 1);
    poly(g, grow(body, cx, cy + 4), INK);
    poly(g, body, mix(t.base, t.dark, 0.3));
    for (const yy of [cy + 4, cy + 8]) rect(g, cx - 4, yy, 9, 1, accent);
    // Feathery antennae, swept forward, one per side.
    for (const dir of [-1, 1] as const) {
      thickLine(g, cx + dir * 2, cy - spec.ry + 2, cx + dir * 8, cy - spec.ry - 6, 1, INK);
      for (let i = 1; i < 4; i++) put(g, cx + dir * (2 + i * 2), cy - spec.ry - i * 2, accent);
    }
    eyes(cx - 5, cy + 1, 4, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 3; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'glider') {
    // Driftwing: a glider that floats. A flat keel body holds a kite wing out each side, and it hangs
    // clear of the ground with two long ribbons trailing. The air gap under it is the plan.
    const lift = 8;
    const bodyY = cy + spec.ry - 2 - lift;
    for (const dir of [-1, 1] as const) {
      const wing: [number, number][] = [
        [cx + dir * 3, bodyY + 2], [cx + dir * (spec.rx + 2), bodyY - 4],
        [cx + dir * (spec.rx + 6), bodyY + 3], [cx + dir * 4, bodyY + 6],
      ];
      poly(g, grow(wing, cx, bodyY), INK);
      poly(g, wing, t.base);
      thickLine(g, cx + dir * 5, bodyY + 2, cx + dir * (spec.rx + 3), bodyY - 1, 1, t.dark);
    }
    const body = roundBody(cx, bodyY + 2, 6, 4, 1);
    poly(g, grow(body, cx, bodyY + 2), INK);
    poly(g, body, lighten(t.base, 0.18));
    // A keel fin on the back: the glider's own read, and no antennae anywhere on it.
    poly(g, [[cx - 1, bodyY - 2], [cx + 3, bodyY - 9], [cx + 6, bodyY - 1]], t.dark);
    thickLine(g, cx - 1, bodyY - 2, cx + 3, bodyY - 9, 1, INK);
    thickLine(g, cx + 3, bodyY - 9, cx + 6, bodyY - 1, 1, INK);
    // Two ribbons trailing down from the tail, in the accent.
    for (const dx of [-2, 2]) {
      thickLine(g, cx + dx, bodyY + 5, cx + dx + (dx > 0 ? 3 : -3), ground - 8, 1, INK);
      thickLine(g, cx + dx, bodyY + 5, cx + dx + (dx > 0 ? 2 : -2), ground - 10, 1, accent);
    }
    // The eye, high on the head.
    eyes(cx - 5, bodyY, 4, 3);
    // A short shadow under it: the glider floats, so the ground line is a soft dash.
    for (let x = cx - spec.rx + 2; x <= cx + spec.rx - 2; x += 2) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'ash') {
    // Ashling: a floating light. A warm bright centre inside a dark ash shell, and six big flakes with
    // hard ink edges, each clear of the core by two pixels. No limbs: it floats.
    const core = roundBody(cx, cy + 3, 9, 8, 1);
    poly(g, grow(core, cx, cy + 3), INK);
    poly(g, core, mix(INK, t.deep, 0.35));
    // The hot centre: three values, brightest in the middle, so it reads as a light.
    ellipse(g, cx, cy + 3, 6, 5, mix(accent, t.base, 0.4));
    ellipse(g, cx, cy + 3, 4, 3, accent);
    ellipse(g, cx, cy + 3, 2, 2, mix(accent, '#ffffff', 0.55));
    // Six flakes, big, with a hard edge and a gap.
    for (let i = 0; i < 6; i++) {
      const th = (i / 6) * Math.PI * 2 + 0.5;
      const fx = Math.round(cx + Math.cos(th) * (spec.rx + 5));
      const fy = Math.round(cy + 3 + Math.sin(th) * (spec.ry + 4));
      for (const [ox, oy] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]] as [number, number][]) {
        put(g, fx + ox, fy + oy, INK);
      }
      put(g, fx + 1, fy + 1, mix(t.base, '#8a8a90', 0.4));
      put(g, fx + 1, fy, mix(accent, '#ffffff', 0.2));
    }
    eyes(cx - 4, cy + 1, 4, 3);
    for (let x = cx - spec.rx; x <= cx + spec.rx; x += 2) put(g, x, ground, mix(INK, '#120f0c', 0.4));
    return;
  }

  if (spec.kind === 'runner') {
    // Thistlevine: a thorn plant standing up. A wide thorny body on a thick stem, with the head as the
    // biggest shape on it. Sootclaw stays the low crawler, so this one is upright.
    const stemTop = cy + spec.ry - 2;
    // The stem and two roots.
    rect(g, cx - 3, stemTop, 7, ground - stemTop, mix(t.deep, INK, 0.3));
    rect(g, cx - 3, stemTop, 1, ground - stemTop, INK);
    rect(g, cx + 3, stemTop, 1, ground - stemTop, INK);
    for (const dx of [-8, 8]) thickLine(g, cx, ground - 3, cx + dx, ground - 1, 1, mix(t.deep, INK, 0.35));
    // The body: wide and low, with thick thorns along the top.
    const body = roundBody(cx, cy + 4, spec.rx, spec.ry - 2, 2);
    poly(g, grow(body, cx, cy + 4), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, cy + 2], [cx - 4, cy - 1], [cx + 2, cy + 3], [cx - 6, cy + 8]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, cy + 6], [cx + spec.rx - 2, cy + 1], [cx + spec.rx - 3, cy + spec.ry + 1], [cx + 4, cy + spec.ry + 1]], t.dark);
    for (const [dx, len] of [[-12, 6], [-6, 8], [1, 9], [8, 7], [13, 5]] as [number, number][]) {
      const sx = cx + dx;
      const sy = cy + 4 - Math.round(Math.sqrt(Math.max(0, (spec.ry - 2) ** 2 - (dx * 0.8) ** 2)));
      thickLine(g, sx, sy, sx + 1, sy - len, 2, INK);
      put(g, sx + 1, sy - len, accent);
    }
    // The head: the biggest shape, on top of the body.
    const hy = cy - spec.ry - 2;
    const head = roundBody(cx, hy, 11, 10, 1);
    poly(g, grow(head, cx, hy), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[cx - 7, hy - 3], [cx - 1, hy - 8], [cx + 5, hy - 2], [cx - 3, hy + 2]], lighten(t.base, 0.34));
    poly(g, [[cx + 4, hy + 1], [cx + 10, hy - 2], [cx + 9, hy + 7], [cx + 4, hy + 7]], t.dark);
    for (const [dx, dy] of [[-5, -2], [1, -5], [6, -1]] as [number, number][]) put(g, cx + dx, hy + dy, accent);
    eyes(cx - 5, hy - 1, 5, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 4; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'claw') {
    // Sootclaw: a crawler on four short legs with two long hooked claws out in front and a raised tail.
    // The legs and the tail are the build; Hollowling is a shell with no limbs at all.
    // Legs first, so the body sits on them.
    for (const [lx, dir] of [[-10, -1], [-4, -1], [4, 1], [10, 1]] as [number, number][]) {
      const kx = cx + lx + dir * 3;
      thickLine(g, cx + lx, cy + spec.ry - 2, kx, cy + spec.ry + 4, 2, INK);
      thickLine(g, kx, cy + spec.ry + 4, kx + dir * 2, ground, 2, INK);
      put(g, kx + dir * 2, ground, t.deep);
    }
    // The tail, raised behind.
    thickLine(g, cx - spec.rx + 2, cy + 4, cx - spec.rx - 6, cy - 4, 2, INK);
    thickLine(g, cx - spec.rx + 2, cy + 4, cx - spec.rx - 5, cy - 4, 1, t.base);
    put(g, cx - spec.rx - 6, cy - 5, accent);
    // The two front claws: long, hooked, forward of the head.
    for (const [i, dy] of [0, 5].entries()) {
      const bx2 = cx + spec.rx - 4;
      const by2 = cy + 2 + dy;
      thickLine(g, bx2, by2, bx2 + 7, by2 + 3, 3, INK);
      thickLine(g, bx2 + 7, by2 + 3, bx2 + 12, by2 - 1, 2, INK);
      thickLine(g, bx2 + 12, by2 - 1, bx2 + 13, by2 - 5, 1, INK);
      put(g, bx2 + 13, by2 - 5, accent);
      if (i === 0) put(g, bx2 + 8, by2 + 2, mix(INK, t.deep, 0.4));
    }
    const body = roundBody(cx - 1, cy + 5, spec.rx - 3, spec.ry - 1, 2);
    poly(g, grow(body, cx - 1, cy + 5), INK);
    poly(g, body, mix(t.base, t.dark, 0.2));
    poly(g, [[cx - spec.rx + 4, cy + 3], [cx - 4, cy - 1], [cx + 2, cy + 4], [cx - 6, cy + 8]], lighten(t.base, 0.18));
    poly(g, [[cx + 3, cy + 7], [cx + spec.rx - 4, cy + 2], [cx + spec.rx - 5, cy + spec.ry + 1], [cx + 3, cy + spec.ry + 1]], t.dark);
    for (const [dx, dy] of [[-8, 3], [-2, 1], [5, 4]] as [number, number][]) ellipse(g, cx + dx, cy + dy, 2, 1, mix(INK, t.deep, 0.35));
    eyes(cx - 6, cy + 4, 5, 3);
    for (let x = cx - spec.rx - 8; x <= cx + spec.rx + 12; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'owl') {
    // Snowlet: a small owl. A pale facial disc with two hard rings, two ear tufts, a hooked beak and a
    // body that sits on the ground. The disc is the read, and no other species has one.
    const body = roundBody(cx, cy + 7, spec.rx + 2, spec.ry - 4, 2);
    poly(g, grow(body, cx, cy + 7), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 2, cy + 5], [cx - 4, cy - spec.ry + 6], [cx + 2, cy + 6], [cx - 6, cy + 11]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, cy + 6], [cx + spec.rx - 2, cy + 1], [cx + spec.rx - 3, cy + spec.ry + 2], [cx + 4, cy + spec.ry + 2]], t.dark);
    // Long ears, inked, angled out: Snowlet is a low crouch, so the ears carry the height.
    for (const dir of [-1, 1] as const) {
      poly(g, [[cx + dir * 4, cy - spec.ry + 5], [cx + dir * 8, cy - spec.ry - 12], [cx + dir * 12, cy - spec.ry + 2]], t.base);
      thickLine(g, cx + dir * 4, cy - spec.ry + 5, cx + dir * 8, cy - spec.ry - 12, 1, INK);
      thickLine(g, cx + dir * 8, cy - spec.ry - 12, cx + dir * 12, cy - spec.ry + 2, 1, INK);
      poly(g, [[cx + dir * 6, cy - spec.ry + 1], [cx + dir * 8, cy - spec.ry - 9], [cx + dir * 10, cy - spec.ry + 1]], pale);
    }
    // The facial disc: a pale ring around both eyes, hard edged.
    ellipse(g, cx, cy - 2, 10, 8, pale);
    for (let a2 = 0; a2 < 26; a2++) {
      const th = (a2 / 26) * Math.PI * 2;
      put(g, Math.round(cx + Math.cos(th) * 10), Math.round(cy - 2 + Math.sin(th) * 8), INK);
    }
    ellipse(g, cx, cy - 2, 8, 6, lighten(pale, 0.06));
    // The hooked beak between the eyes.
    poly(g, [[cx - 1, cy], [cx + 2, cy], [cx + 1, cy + 4]], accent);
    thickLine(g, cx - 1, cy, cx + 2, cy, 1, INK);
    eyes(cx - 5, cy - 3, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'icicle') {
    // Icikle: an icicle. It hangs from the top of the frame: a cluster of three spikes, longest in the
    // middle, with a pale drip on each tip. Nothing else hangs from above.
    const topY2 = 2;
    for (const [dx, len, w2] of [[-8, 22, 4], [0, 34, 5], [8, 18, 4]] as [number, number, number][]) {
      const tip = topY2 + len;
      const spike: [number, number][] = [[cx + dx - w2, topY2], [cx + dx + w2, topY2], [cx + dx + 1, tip]];
      poly(g, grow(spike, cx + dx, topY2 + len / 2), INK);
      poly(g, spike, t.base);
      poly(g, [[cx + dx - w2 + 1, topY2 + 1], [cx + dx, topY2 + 1], [cx + dx, tip - 3]], lighten(t.base, 0.35));
      put(g, cx + dx + 1, tip, pale);
      put(g, cx + dx + 1, tip + 1, pale);
    }
    // A frozen bar across the top, so the cluster hangs from something.
    rect(g, cx - 14, 0, 28, 3, mix(t.deep, INK, 0.4));
    rect(g, cx - 14, 3, 28, 1, INK);
    // The face sits on the middle spike, high up.
    eyes(cx - 4, topY2 + 12, 4, 3);
    for (let x = cx - 10; x <= cx + 10; x += 2) put(g, x, ground, mix(INK, '#101a22', 0.4));
    return;
  }

  if (spec.kind === 'flurry') {
    // Flurrit: a ground coil with a head and legs. The coil is a form now: a dark outer band, a mid fill
    // and a bright inner edge, so it reads at 1x. The head sits clear above the body.
    for (let i = 0; i < 40; i++) {
      const th = (i / 40) * Math.PI * 3.8;
      const r = 5 + i * 0.4;
      const px = Math.round(cx + Math.cos(th) * r);
      const py = Math.round(cy + 6 + Math.sin(th) * r * 0.7);
      const w = i < 14 ? 4 : i < 28 ? 3 : 2;
      const col = i < 14 ? mix(INK, t.deep, 0.35) : i < 28 ? t.base : lighten(t.base, 0.32);
      for (let k = 0; k < w; k++) put(g, px, py + k, col);
      put(g, px, py - 1, INK);
      put(g, px, py + w, INK);
    }
    // The bright inner edge: a second pass one pixel inside the coil.
    for (let i = 6; i < 34; i++) {
      const th = (i / 40) * Math.PI * 3.8;
      const r = 5 + i * 0.4 - 1;
      put(g, Math.round(cx + Math.cos(th) * r), Math.round(cy + 6 + Math.sin(th) * r * 0.7), lighten(t.base, 0.4));
    }
    // The body, inside the coil.
    const body = roundBody(cx, cy + 6, 6, 5, 1);
    poly(g, grow(body, cx, cy + 6), INK);
    poly(g, body, lighten(t.base, 0.14));
    // The head, clear above the body on a short neck.
    const hy = cy - 6;
    rect(g, cx - 2, hy + 4, 6, 8, t.base);
    rect(g, cx + 3, hy + 4, 1, 8, t.dark);
    const head = roundBody(cx + 1, hy, 8, 7, 1);
    poly(g, grow(head, cx + 1, hy), INK);
    poly(g, head, lighten(t.base, 0.24));
    poly(g, [[cx - 4, hy - 3], [cx + 1, hy - 6], [cx + 5, hy - 2], [cx - 1, hy + 1]], lighten(t.base, 0.4));
    for (const dir of [-1, 1] as const) {
      poly(g, [[cx + 1 + dir * 3, hy - 5], [cx + 1 + dir * 6, hy - 12], [cx + 1 + dir * 9, hy - 4]], t.base);
      thickLine(g, cx + 1 + dir * 3, hy - 5, cx + 1 + dir * 6, hy - 12, 1, INK);
      thickLine(g, cx + 1 + dir * 6, hy - 12, cx + 1 + dir * 9, hy - 4, 1, INK);
    }
    for (const lx of [-4, 3]) {
      rect(g, cx + lx, cy + 10, 3, ground - cy - 11, INK);
      rect(g, cx + lx + 1, cy + 10, 1, ground - cy - 12, t.dark);
      rect(g, cx + lx - 1, ground - 1, 5, 1, INK);
    }
    eyes(cx - 2, hy, 4, 3);
    for (let x = cx - spec.rx - 8; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#101a22', 0.4));
    return;
  }

  if (spec.kind === 'shade') {
    // Shadeling: a standing shade. A tall narrow silhouette with a ragged hem, no legs, and two eyes
    // floating in it. It is vertical, so it cannot be Puddlet's flat puddle.
    const top = cy - spec.ry;
    const shade: [number, number][] = [
      [cx - spec.rx + 2, ground - 1], [cx - spec.rx + 4, cy], [cx - 3, top], [cx + 4, top + 1],
      [cx + spec.rx - 3, cy + 2], [cx + spec.rx - 1, ground - 1],
    ];
    poly(g, grow(shade, cx, cy), INK);
    poly(g, shade, mix(INK, t.deep, 0.5));
    poly(g, [[cx - spec.rx + 5, cy - 2], [cx - 2, top + 3], [cx + 2, cy], [cx - 4, cy + 6]], mix(INK, t.base, 0.3));
    // The ragged hem: three notches cut out of the bottom edge.
    for (const dx of [-7, 0, 7]) {
      rect(g, cx + dx - 1, ground - 4, 3, 4, null);
      put(g, cx + dx - 2, ground - 4, INK);
      put(g, cx + dx + 2, ground - 4, INK);
    }
    // Two pale eyes floating in the dark, no face around them.
    ellipse(g, cx - 4, cy - 2, 3, 3, pale);
    ellipse(g, cx + 4, cy - 3, 2, 2, pale);
    put(g, cx - 4, cy - 2, INK);
    put(g, cx + 4, cy - 3, INK);
    for (let x = cx - spec.rx; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#0a0a10', 0.5));
    return;
  }

  if (spec.kind === 'shell') {
    // Hollowling: a hollow shell. A broken pot with a dark mouth and the face inside it, one shard
    // standing away from the rim. The mouth is the read, and no other species is hollow.
    const body = roundBody(cx, cy + 3, spec.rx, spec.ry, 3);
    poly(g, grow(body, cx, cy + 3), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, cy], [cx - 4, cy - spec.ry + 3], [cx + 2, cy + 1], [cx - 6, cy + 6]], lighten(t.base, 0.2));
    poly(g, [[cx + 4, cy + 5], [cx + spec.rx - 2, cy], [cx + spec.rx - 3, cy + spec.ry + 2], [cx + 4, cy + spec.ry + 2]], t.dark);
    // The mouth: a dark hollow in the middle, with a pale rim on its upper edge.
    ellipse(g, cx - 1, cy + 2, 7, 6, INK);
    ellipse(g, cx - 1, cy + 3, 5, 4, mix(INK, t.deep, 0.25));
    for (let a2 = 0; a2 < 12; a2++) {
      const th = Math.PI + (a2 / 12) * Math.PI;
      put(g, Math.round(cx - 1 + Math.cos(th) * 7), Math.round(cy + 2 + Math.sin(th) * 6), pale);
    }
    // A plain shell: no shard, no protrusion. The dark hollow is the whole read, so Chillbug's rim and
    // feelers cannot be confused with it.
    thickLine(g, cx - 8, cy + 8, cx - 4, cy + 12, 1, INK);
    // The face sits inside the mouth.
    eyes(cx - 4, cy + 1, 3, 2);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'curl') {
    // Chillbug: a segmented bug curled into a ball. Each plate overlaps the one below it and carries a
    // dark line under its edge, in three values, and the frost rim sits two pixels inside the outline.
    const ball = roundBody(cx, cy + 4, spec.rx, spec.ry, 3);
    poly(g, grow(ball, cx, cy + 4), INK);
    poly(g, ball, mix(t.base, t.dark, 0.25));
    // Four plates, top to bottom, each a band with a dark line under it and a light top.
    const plates: [number, number, number][] = [[-8, 12, 0.35], [-2, 14, 0.2], [4, 13, 0.05], [10, 10, -0.1]];
    for (const [dy, w2, lift] of plates) {
      for (let x = -w2; x <= w2; x++) {
        const yy = cy + 4 + dy + Math.round(Math.abs(x) * 0.14);
        put(g, cx + x, yy, lighten(t.base, lift + 0.15));
        put(g, cx + x, yy + 1, mix(t.base, t.dark, 0.3));
        put(g, cx + x, yy + 2, mix(INK, t.deep, 0.5));
      }
    }
    poly(g, [[cx - spec.rx + 4, cy], [cx - 4, cy - spec.ry + 3], [cx + 2, cy + 1], [cx - 6, cy + 6]], lighten(t.base, 0.3));
    poly(g, [[cx + 4, cy + 6], [cx + spec.rx - 2, cy + 1], [cx + spec.rx - 3, cy + spec.ry + 2], [cx + 4, cy + spec.ry + 2]], t.dark);
    // The frost rim, two pixels inside the outline, so it does not merge with the ink.
    for (let a2 = 0; a2 < 12; a2++) {
      const th = (a2 / 12) * Math.PI;
      put(g, Math.round(cx + Math.cos(th) * (spec.rx - 2)), Math.round(cy + 4 + Math.sin(th) * (spec.ry - 2)), pale);
    }
    for (const dy of [-2, 3]) {
      thickLine(g, cx + spec.rx - 2, cy + 2 + dy, cx + spec.rx + 5, cy - 2 + dy, 1, INK);
      put(g, cx + spec.rx + 5, cy - 2 + dy, accent);
    }
    eyes(cx - 5, cy + 1, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 6; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'frostcub') {
    // Frostcub: a cub standing on four legs, with a pale frost ruff and three icicle spikes along the
    // back. Snowlet stays a low crouch with long ears, so the build differs, not only the marks.
    const bodyY = cy + 2;
    // Four legs, inked, with paws.
    for (const lx of [-11, -5, 5, 11]) {
      rect(g, cx + lx, bodyY + 4, 4, ground - bodyY - 5, t.dark);
      rect(g, cx + lx, bodyY + 4, 1, ground - bodyY - 5, INK);
      rect(g, cx + lx + 3, bodyY + 4, 1, ground - bodyY - 5, INK);
      rect(g, cx + lx - 1, ground - 1, 6, 1, INK);
    }
    // The spikes, behind the body.
    for (const [dx, len] of [[-7, 7], [1, 10], [9, 7]] as [number, number][]) {
      const sx = cx + dx;
      const sy = bodyY - spec.ry + 3;
      poly(g, [[sx - 3, sy], [sx, sy - len], [sx + 3, sy]], pale);
      thickLine(g, sx - 3, sy, sx, sy - len, 1, INK);
      thickLine(g, sx, sy - len, sx + 3, sy, 1, INK);
    }
    const body = roundBody(cx, bodyY, spec.rx, spec.ry - 3, 2);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, bodyY - 2], [cx - 4, bodyY - spec.ry + 2], [cx + 2, bodyY - 1], [cx - 6, bodyY + 4]], lighten(t.base, 0.2));
    poly(g, [[cx + 4, bodyY + 3], [cx + spec.rx - 2, bodyY - 1], [cx + spec.rx - 3, bodyY + spec.ry - 2], [cx + 4, bodyY + spec.ry - 2]], t.dark);
    // The head at the front, with the frost ruff round its neck.
    const hx = cx + spec.rx - 3;
    const head = roundBody(hx, bodyY - 5, 7, 6, 1);
    poly(g, grow(head, hx, bodyY - 5), INK);
    poly(g, head, lighten(t.base, 0.16));
    for (let x = -7; x <= 7; x++) {
      const yy = bodyY - 1 + Math.round(Math.abs(x) * 0.2);
      put(g, hx + x, yy, pale);
      if (x % 3 === 0) put(g, hx + x, yy + 1, mix(pale, INK, 0.35));
    }
    eyes(hx - 5, bodyY - 6, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 4; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'veil') {
    // Veilpup: a small pup with a pale veil over its head. The veil is cloth with a hard hem that hangs
    // past the face on both sides, so the silhouette is a bell, not a ball.
    const body = roundBody(cx, cy + 6, spec.rx - 2, spec.ry - 2, 2);
    poly(g, grow(body, cx, cy + 6), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 6, cy + 4], [cx - 4, cy + 1], [cx + 2, cy + 5], [cx - 6, cy + 10]], lighten(t.base, 0.2));
    poly(g, [[cx + 4, cy + 8], [cx + spec.rx - 4, cy + 3], [cx + spec.rx - 5, cy + spec.ry + 2], [cx + 4, cy + spec.ry + 2]], t.dark);
    const veil: [number, number][] = [
      [cx - 13, cy + 4], [cx - 10, cy - 6], [cx - 2, cy - spec.ry - 2], [cx + 7, cy - 6], [cx + 12, cy + 4],
    ];
    poly(g, grow(veil, cx, cy - 2), INK);
    poly(g, veil, mix(pale, t.base, 0.25));
    poly(g, [[cx - 8, cy - 4], [cx - 2, cy - spec.ry], [cx + 4, cy - 5], [cx - 3, cy]], lighten(pale, 0.2));
    for (let x = -13; x <= 12; x++) put(g, cx + x, cy + 4 + Math.round(Math.abs(x) * 0.05), INK);
    for (const dx of [-9, 0, 8]) put(g, cx + dx, cy + 6, mix(pale, INK, 0.3));
    eyes(cx - 4, cy + 1, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'swift') {
    // Swifttail: a runner. A slim body leaning forward on two long legs, a long thin tail out behind and
    // a small head. The leg length is the plan; nothing else on the three routes stands this tall.
    const hipY = cy + 2;
    thickLine(g, cx - 6, hipY, cx - spec.rx - 12, hipY - 6, 2, INK);
    thickLine(g, cx - 6, hipY + 1, cx - spec.rx - 11, hipY - 5, 1, t.base);
    put(g, cx - spec.rx - 12, hipY - 7, accent);
    for (const [lx, dir] of [[-3, -1], [3, 1]] as [number, number][]) {
      const kx = cx + lx + dir * 3;
      thickLine(g, cx + lx, hipY + 4, kx, ground - 8, 2, INK);
      thickLine(g, kx, ground - 8, kx + dir * 2, ground - 1, 2, INK);
      rect(g, kx + dir * 2 - 2, ground - 1, 5, 1, INK);
    }
    const body = roundBody(cx, hipY, spec.rx - 4, spec.ry - 4, 2);
    poly(g, grow(body, cx, hipY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 6, hipY - 2], [cx - 3, hipY - 6], [cx + 2, hipY - 1], [cx - 5, hipY + 3]], lighten(t.base, 0.22));
    const head = roundBody(cx + spec.rx - 3, hipY - 6, 6, 5, 1);
    poly(g, grow(head, cx + spec.rx - 3, hipY - 6), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[cx + spec.rx + 2, hipY - 7], [cx + spec.rx + 7, hipY - 5], [cx + spec.rx + 2, hipY - 3]], accent);
    eyes(cx + spec.rx - 6, hipY - 7, 4, 3);
    for (let x = cx - spec.rx - 12; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'bigmoth') {
    // Dimmoth: a big moth with its wings spread flat, a fat banded body and two broad feathery antennae.
    // Mothlet holds its wings up in a tent, so the spread is the difference.
    for (const dir of [-1, 1] as const) {
      // Wings up and out: the leading edge rises well above the body, so the spread is a V, not a flat
      // plate, and the moth stands taller than Mothlet's low tent.
      const wing: [number, number][] = [
        [cx + dir * 3, cy + 1], [cx + dir * (spec.rx + 3), cy - spec.ry - 6],
        [cx + dir * (spec.rx + 7), cy - 2], [cx + dir * 4, cy + 8],
      ];
      poly(g, grow(wing, cx, cy), INK);
      poly(g, wing, t.base);
      thickLine(g, cx + dir * 6, cy + 1, cx + dir * (spec.rx + 3), cy - 3, 1, lighten(t.base, 0.35));
      ellipse(g, cx + dir * (spec.rx - 2), cy - 1, 2, 2, accent);
    }
    const body = roundBody(cx, cy + 5, 8, spec.ry, 1);
    poly(g, grow(body, cx, cy + 5), INK);
    poly(g, body, mix(t.base, t.dark, 0.3));
    for (const yy of [cy + 2, cy + 6, cy + 10]) rect(g, cx - 5, yy, 11, 1, accent);
    for (let x = -6; x <= 6; x++) put(g, cx + x, cy - spec.ry + 4, pale);
    for (const dir of [-1, 1] as const) {
      thickLine(g, cx + dir * 3, cy - spec.ry + 3, cx + dir * 10, cy - spec.ry - 8, 1, INK);
      for (let i = 1; i < 5; i++) {
        put(g, cx + dir * (3 + i * 2), cy - spec.ry + 1 - i * 2, accent);
        put(g, cx + dir * (4 + i * 2), cy - spec.ry + 1 - i * 2, accent);
      }
    }
    eyes(cx - 4, cy + 1, 4, 3);
    for (let x = cx - spec.rx - 6; x <= cx + spec.rx + 6; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'cloudpup') {
    // Cloudpup: a pup made of cloud. It floats: a soft body with a puff tail, two ear puffs and a gap of
    // clear air under it. The gap is the plan, and no other species floats.
    const lift = 6;
    const by = cy + spec.ry - 4 - lift;
    const body = roundBody(cx, by, spec.rx - 2, spec.ry - 3, 2);
    poly(g, grow(body, cx, by), INK);
    poly(g, body, mix(t.base, '#ffffff', 0.25));
    poly(g, [[cx - spec.rx + 5, by - 2], [cx - 4, by - spec.ry + 2], [cx + 2, by - 1], [cx - 6, by + 4]], mix(t.base, '#ffffff', 0.5));
    poly(g, [[cx + 4, by + 3], [cx + spec.rx - 3, by - 1], [cx + spec.rx - 4, by + spec.ry - 3], [cx + 4, by + spec.ry - 3]], mix(t.base, t.dark, 0.25));
    for (const [dx, dy, r] of [[-8, -spec.ry + 1, 4], [7, -spec.ry + 2, 4], [-spec.rx - 2, 1, 4]] as [number, number, number][]) {
      const puff = roundBody(cx + dx, by + dy, r, r, 0);
      poly(g, grow(puff, cx + dx, by + dy), INK);
      poly(g, puff, mix(t.base, '#ffffff', 0.35));
    }
    for (const lx of [-5, 3]) rect(g, cx + lx, by + spec.ry - 4, 3, 4, mix(t.base, t.dark, 0.3));
    eyes(cx - 4, by - 1, 4, 3);
    for (let x = cx - spec.rx + 2; x <= cx + spec.rx - 2; x += 2) put(g, x, ground, mix(INK, '#101a22', 0.4));
    return;
  }

  if (spec.kind === 'warblewing') {
    // Warblewing: a songbird the length of a forearm, one wing held half-open and counting time, beak
    // open on a note. The half-open wing is the read.
    const bodyY = cy + 6;
    for (const lx of [-5, 3]) {
      rect(g, cx + lx, bodyY + 8, 3, ground - bodyY - 9, mix(t.dark, INK, 0.3));
      rect(g, cx + lx - 1, ground - 1, 6, 1, INK);
    }
    const body = roundBody(cx - 2, bodyY, 11, 10, 3);
    poly(g, grow(body, cx - 2, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 10, bodyY + 2], [cx - 6, bodyY - 6], [cx + 2, bodyY - 2], [cx - 4, bodyY + 6]], lighten(t.base, 0.24));
    // The half-open wing: a fan of three primaries, held up and back.
    const wing: [number, number][] = [[cx - 6, bodyY - 4], [cx - 18, bodyY - 14], [cx - 12, bodyY + 2]];
    poly(g, grow(wing, cx - 10, bodyY - 6), INK);
    poly(g, wing, mix(t.base, t.dark, 0.3));
    for (const [dx, dy] of [[-16, -12], [-14, -8], [-12, -4]] as [number, number][]) {
      thickLine(g, cx - 7, bodyY - 4, cx + dx, bodyY + dy, 1, INK);
    }
    // The head, up, with the beak open on a note.
    const hx = cx + 8;
    const hy = bodyY - 10;
    const head = roundBody(hx, hy, 7, 6, 1);
    poly(g, grow(head, hx, hy), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[hx + 4, hy - 2], [hx + 11, hy - 4], [hx + 10, hy]], accent);
    poly(g, [[hx + 4, hy + 1], [hx + 10, hy + 3], [hx + 9, hy - 1]], accent);
    thickLine(g, hx + 4, hy - 1, hx + 11, hy - 3, 1, INK);
    thickLine(g, hx + 4, hy + 1, hx + 10, hy + 3, 1, INK);
    eyes(hx - 2, hy - 1, 4, 3);
    put(g, hx + 14, hy - 8, accent);
    put(g, hx + 15, hy - 9, accent);
    for (let x = cx - 20; x <= cx + 20; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

      if (spec.kind === 'swoopclaw') {
    // Swoopclaw: a big dark hunter on spread talons, with a hooked beak and no perch. It is twice
    // Warblewing's bulk and much darker, so the two never read as the same bird.
    const bodyY = cy + 4;
    const dark = mix(t.base, INK, 0.45);
    // The wings: two big hard fans, held out and down.
    for (const dir of [-1, 1] as const) {
      const wing: [number, number][] = [[cx + dir * 6, bodyY - 6], [cx + dir * 24, bodyY - 2], [cx + dir * 22, bodyY + 10], [cx + dir * 7, bodyY + 8]];
      poly(g, grow(wing, cx + dir * 12, bodyY), INK);
      poly(g, wing, dark);
      for (const k of [0.3, 0.55, 0.8]) {
        thickLine(g, cx + dir * 7, bodyY - 4 + Math.round(10 * k), cx + Math.round(dir * (7 + 16 * k)), bodyY - 2 + Math.round(11 * k), 1, INK);
      }
      put(g, cx + dir * 23, bodyY + 9, mix(dark, INK, 0.3));
    }
    const body = roundBody(cx, bodyY, 12, 11, 3);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, dark);
    poly(g, [[cx - 9, bodyY + 2], [cx - 4, bodyY - 7], [cx + 3, bodyY - 3], [cx - 3, bodyY + 6]], mix(dark, t.base, 0.4));
    // The head: flat grey face, and a big hooked beak.
    const head = roundBody(cx, bodyY - 12, 9, 8, 1);
    poly(g, grow(head, cx, bodyY - 12), INK);
    poly(g, head, mix(pale, dark, 0.5));
    poly(g, [[cx - 4, bodyY - 10], [cx + 5, bodyY - 11], [cx + 4, bodyY - 5], [cx - 4, bodyY - 5]], mix(pale, dark, 0.25));
    // The hook: a long beak that curls down.
    poly(g, [[cx + 4, bodyY - 11], [cx + 12, bodyY - 9], [cx + 11, bodyY - 4], [cx + 6, bodyY - 5]], accent);
    thickLine(g, cx + 4, bodyY - 11, cx + 12, bodyY - 9, 1, INK);
    thickLine(g, cx + 12, bodyY - 9, cx + 11, bodyY - 4, 1, INK);
    put(g, cx + 11, bodyY - 4, INK);
    eyes(cx - 3, bodyY - 11, 4, 3);
    // The talons: spread wide, four toes each, no stone.
    for (const dir of [-1, 1] as const) {
      const fx = cx + dir * 6;
      thickLine(g, fx, bodyY + 9, fx, ground - 6, 3, INK);
      thickLine(g, fx, bodyY + 9, fx, ground - 6, 1, dark);
      for (const k of [-4, -1, 2, 5]) {
        thickLine(g, fx, ground - 6, fx + k, ground - 1, 2, INK);
        put(g, fx + k, ground - 1, mix(accent, t.base, 0.35));
      }
    }
    for (let x = cx - 26; x <= cx + 26; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

    if (spec.kind === 'staticub') {
    // Staticub: a round spiked ball of fur and needles, with no tail. The round body is the read, and
    // Joulet's long tail is what separates the two.
    const bodyY = cy + 7;
    for (const lx of [-7, -1, 5]) {
      rect(g, cx + lx, bodyY + 7, 4, ground - bodyY - 8, t.dark);
      rect(g, cx + lx, bodyY + 7, 1, ground - bodyY - 8, INK);
      rect(g, cx + lx - 1, ground - 1, 6, 1, INK);
    }
    const body = roundBody(cx, bodyY, spec.rx - 1, spec.ry - 2, 6);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 9, bodyY + 2], [cx - 5, bodyY - 6], [cx + 2, bodyY - 3], [cx - 4, bodyY + 5]], lighten(t.base, 0.24));
    // Short needles all round the ball, evenly spaced.
    for (let a = 0; a < 14; a++) {
      const ang = (a / 14) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.round(Math.cos(ang) * (spec.rx - 2));
      const sy = bodyY + Math.round(Math.sin(ang) * (spec.ry - 3));
      const ex = cx + Math.round(Math.cos(ang) * (spec.rx + 3));
      const ey = bodyY + Math.round(Math.sin(ang) * (spec.ry + 2));
      thickLine(g, sx, sy, ex, ey, 1, INK);
      put(g, ex, ey, mix(t.base, t.dark, 0.2));
    }
    // The spark: two bright forks off the shoulder.
    thickLine(g, cx + 11, bodyY - 6, cx + 15, bodyY - 12, 1, accent);
    thickLine(g, cx + 15, bodyY - 12, cx + 13, bodyY - 16, 1, accent);
    put(g, cx + 15, bodyY - 13, mix(accent, '#ffffff', 0.5));
    // The head, low at the front, with one copper tooth.
    const hx = cx + spec.rx - 4;
    const head = roundBody(hx, bodyY - 1, 6, 6, 1);
    poly(g, grow(head, hx, bodyY - 1), INK);
    poly(g, head, lighten(t.base, 0.14));
    rect(g, hx + 3, bodyY + 2, 2, 3, mix(accent, t.base, 0.3));
    put(g, hx + 3, bodyY + 5, INK);
    eyes(hx - 4, bodyY - 2, 4, 3);
    for (let x = cx - spec.rx - 5; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'pylonlet') {
    // Pylonlet: a knee-high post of stacked slate with a live wire for a spine. No arms, two planted feet.
    const topY2 = cy - spec.ry + 2;
    const blocks: [number, number, number][] = [[0, 0, 11], [0, -9, 9], [0, -17, 7], [0, -24, 5]];
    for (const [dx, dy, w] of blocks) {
      const bx = cx + dx;
      const by = topY2 + 26 + dy;
      const slab: [number, number][] = [[bx - w, by], [bx - w + 1, by - 7], [bx + w, by - 7], [bx + w - 1, by]];
      poly(g, grow(slab, bx, by), INK);
      poly(g, slab, mix(t.base, t.dark, 0.2));
      poly(g, [[bx - w + 2, by - 1], [bx - w + 2, by - 6], [bx - 1, by - 6], [bx - 1, by - 1]], lighten(t.base, 0.22));
      for (let x = -w + 1; x <= w - 1; x++) put(g, bx + x, by - 7, INK);
    }
    // The live wire spine, up through the stack and out of the top.
    thickLine(g, cx, topY2 + 26, cx, topY2 - 4, 2, INK);
    thickLine(g, cx, topY2 + 25, cx, topY2 - 3, 1, accent);
    put(g, cx, topY2 - 5, mix(accent, '#ffffff', 0.5));
    put(g, cx + 1, topY2 - 8, accent);
    // Two planted feet.
    for (const dir of [-1, 1] as const) {
      const fx = cx + dir * 6;
      rect(g, fx - 2, ground - 4, 5, 4, mix(t.deep, INK, 0.3));
      rect(g, fx - 2, ground - 4, 5, 1, INK);
      rect(g, fx - 3, ground - 1, 7, 1, INK);
    }
    eyes(cx - 5, topY2 + 12, 4, 3);
    for (let x = cx - 14; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

    if (spec.kind === 'joulet') {
    // Joulet: a small spark with a long thin tail that is the biggest shape on it. The tail runs out
    // behind and up, and ends in a spark. Staticub has no tail at all.
    const bodyY = cy + 6;
    for (const lx of [-6, 1, 6]) {
      rect(g, cx + lx, bodyY + 5, 3, ground - bodyY - 6, t.dark);
      rect(g, cx + lx, bodyY + 5, 1, ground - bodyY - 6, INK);
      rect(g, cx + lx - 1, ground - 1, 5, 1, INK);
    }
    // The tail: one long thin line, out and up, longer than the body.
    const tail: [number, number][] = [[cx - 7, bodyY + 2], [cx - 16, bodyY - 2], [cx - 24, bodyY - 10], [cx - 27, bodyY - 20]];
    for (let i = 0; i < tail.length - 1; i++) thickLine(g, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 2, INK);
    for (let i = 0; i < tail.length - 1; i++) thickLine(g, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 1, mix(accent, t.base, 0.4));
    put(g, cx - 27, bodyY - 21, mix(accent, '#ffffff', 0.5));
    put(g, cx - 26, bodyY - 23, accent);
    const body = roundBody(cx, bodyY, 8, 8, 3);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 6, bodyY + 2], [cx - 3, bodyY - 5], [cx + 3, bodyY - 1], [cx - 2, bodyY + 5]], lighten(t.base, 0.22));
    // The head, with a copper tooth and a guilty eye.
    const hx = cx + 6;
    const hy = bodyY - 6;
    const head = roundBody(hx, hy, 7, 6, 1);
    poly(g, grow(head, hx, hy), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[hx - 4, hy - 5], [hx - 1, hy - 10], [hx + 3, hy - 5]], t.base);
    thickLine(g, hx - 4, hy - 5, hx - 1, hy - 10, 1, INK);
    rect(g, hx + 2, hy + 2, 2, 3, mix(accent, t.base, 0.25));
    put(g, hx + 2, hy + 5, INK);
    eyes(hx - 4, hy - 1, 4, 3);
    put(g, hx + 5, hy + 4, accent);
    put(g, hx + 6, hy + 5, mix(accent, '#ffffff', 0.4));
    for (let x = cx - 28; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

    if (spec.kind === 'snowveil') {
    // Snowveil: "Falls apart when looked at directly." A veil of snow that is always leaving: flakes in
    // three sizes, the biggest clear of the body, and an outline broken where they go.
    const bodyY = cy + 4;
    const body = roundBody(cx, bodyY, spec.rx - 3, spec.ry - 4, 5);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, mix(pale, t.base, 0.55));
    poly(g, [[cx - 9, bodyY + 2], [cx - 5, bodyY - 6], [cx + 1, bodyY - 3], [cx - 5, bodyY + 5]], mix(pale, '#ffffff', 0.4));
    // The outline breaks: gaps cut out of the ink edge where flakes leave.
    for (const [dx, dy] of [[-11, -2], [-8, -8], [2, -11], [9, -7], [12, 1], [8, 8], [-4, 10]] as [number, number][]) {
      put(g, cx + dx, bodyY + dy, mix(pale, t.base, 0.5));
      put(g, cx + dx + 1, bodyY + dy, mix(pale, '#ffffff', 0.3));
    }
    // Small flakes, close in.
    for (const [dx, dy] of [[-13, -5], [-10, 6], [4, -13], [11, -4], [13, 4], [-2, 12]] as [number, number][]) {
      put(g, cx + dx, bodyY + dy, mix(pale, '#ffffff', 0.45));
    }
    // Middle flakes, a step out.
    for (const [dx, dy] of [[-17, -9], [-15, 4], [7, -17], [16, -8], [17, 6], [3, 15]] as [number, number][]) {
      rect(g, cx + dx, bodyY + dy, 2, 2, mix(pale, '#ffffff', 0.4));
      put(g, cx + dx, bodyY + dy, INK);
    }
    // The biggest flakes, clear of the body, drifting up and away.
    for (const [dx, dy] of [[-21, -16], [12, -20], [19, -12]] as [number, number][]) {
      const fx = cx + dx;
      const fy = bodyY + dy;
      rect(g, fx - 1, fy - 1, 4, 4, INK);
      rect(g, fx, fy, 2, 2, mix(pale, '#ffffff', 0.55));
      put(g, fx, fy, mix(pale, '#ffffff', 0.8));
    }
    // One big eye, and a smaller far eye, in a soft dark socket.
    ellipse(g, cx - 1, bodyY - 2, 6, 5, mix(INK, t.deep, 0.4));
    eyes(cx - 4, bodyY - 3, 5, 4);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 4; x++) put(g, x, ground, mix(INK, '#0a141c', 0.5));
    return;
  }

  if (spec.kind === 'permafrost') {
    // Permafrost: "Has not been warm since the world was young." A heavy low quad with ice plates grown
    // over the back, a beard of ice, and deep-set eyes. Old, thick and slow.
    const bodyY = ground - 11 - spec.ry;
    for (const lx of [-12, -5, 4, 11]) {
      rect(g, cx + lx, ground - 10, 6, 9, mix(t.base, t.dark, 0.4));
      rect(g, cx + lx, ground - 10, 1, 9, INK);
      rect(g, cx + lx + 5, ground - 10, 1, 9, INK);
      rect(g, cx + lx - 1, ground - 1, 8, 1, INK);
    }
    const body = roundBody(cx, bodyY, spec.rx, spec.ry - 1, 3);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 3, bodyY + 3], [cx - spec.rx + 1, bodyY - 5], [cx - 4, bodyY - 9], [cx - 2, bodyY + 4]], lighten(t.base, 0.22));
    poly(g, [[cx + 3, bodyY + 5], [cx + 4, bodyY - 8], [cx + spec.rx - 1, bodyY - 4], [cx + spec.rx - 2, bodyY + 4]], t.dark);
    // The ice plates: three hard slabs grown over the back.
    for (const [dx, w, h] of [[-9, 7, 6], [0, 8, 8], [9, 6, 5]] as [number, number, number][]) {
      const x0 = cx + dx;
      const top = bodyY - spec.ry + 3;
      const slab: [number, number][] = [[x0 - w, top + 3], [x0 - w + 2, top - h], [x0 + w, top - h], [x0 + w, top + 3]];
      poly(g, grow(slab, x0, top), INK);
      poly(g, slab, mix(pale, t.base, 0.35));
      poly(g, [[x0 - w + 2, top + 2], [x0 - w + 3, top - h + 1], [x0 - 1, top - h + 1], [x0 - 1, top + 2]], mix(pale, '#ffffff', 0.35));
    }
    // The head: low at the front, deep-set eyes, and a beard of ice.
    const hx = cx + spec.rx - 2;
    const head: [number, number][] = [[hx - 7, bodyY - 3], [hx + 4, bodyY - 6], [hx + 8, bodyY + 1], [hx - 4, bodyY + 6]];
    poly(g, grow(head, hx, bodyY), INK);
    poly(g, head, mix(t.base, t.dark, 0.25));
    for (const dx of [-2, 2, 6]) {
      poly(g, [[hx + dx - 1, bodyY + 4], [hx + dx, bodyY + 10], [hx + dx + 1, bodyY + 4]], mix(pale, t.base, 0.4));
      thickLine(g, hx + dx - 1, bodyY + 4, hx + dx, bodyY + 10, 1, INK);
    }
    ellipse(g, hx - 1, bodyY - 2, 4, 3, mix(INK, t.deep, 0.4));
    eyes(hx - 4, bodyY - 3, 4, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#0a141c', 0.5));
    return;
  }

    if (spec.kind === 'sablet') {
    // Sablet: "Wears the dark like a coat two sizes too big." It stands upright in the coat, with two
    // sleeves hanging past its hands. Umbrawraith is the low drifting skirt with no arms.
    const bodyY = cy + 2;
    const coat: [number, number][] = [[cx - 8, bodyY - 8], [cx + 8, bodyY - 8], [cx + 13, ground - 1], [cx - 13, ground - 1]];
    poly(g, grow(coat, cx, cy), INK);
    poly(g, coat, mix(INK, t.deep, 0.5));
    poly(g, [[cx - 6, bodyY - 6], [cx - 1, bodyY - 6], [cx - 3, ground - 3], [cx - 10, ground - 3]], mix(INK, t.base, 0.2));
    // Two sleeves, hanging past the hands, so the coat is too big.
    for (const dir of [-1, 1] as const) {
      const sx = cx + dir * 9;
      const sleeve: [number, number][] = [[sx - 3, bodyY - 4], [sx + 3, bodyY - 4], [sx + 4, bodyY + 12], [sx - 2, bodyY + 12]];
      poly(g, grow(sleeve, sx, bodyY), INK);
      poly(g, sleeve, mix(INK, t.deep, 0.35));
      poly(g, [[sx - 2, bodyY - 3], [sx, bodyY - 3], [sx, bodyY + 11], [sx - 1, bodyY + 11]], mix(INK, t.base, 0.25));
      // A small hand just inside the cuff.
      put(g, sx, bodyY + 10, mix(t.base, pale, 0.3));
    }
    // The head, out of the collar, with two ears.
    const head = roundBody(cx, bodyY - 12, 6, 5, 1);
    poly(g, grow(head, cx, bodyY - 12), INK);
    poly(g, head, mix(t.base, t.dark, 0.2));
    for (const dir of [-1, 1] as const) {
      poly(g, [[cx + dir * 2, bodyY - 16], [cx + dir * 4, bodyY - 21], [cx + dir * 6, bodyY - 15]], t.base);
      thickLine(g, cx + dir * 2, bodyY - 16, cx + dir * 4, bodyY - 21, 1, INK);
    }
    eyes(cx - 4, bodyY - 13, 4, 3);
    for (let x = cx - 15; x <= cx + 15; x++) put(g, x, ground, mix(INK, '#08080e', 0.5));
    return;
  }

  if (spec.kind === 'grimlet') {
    // Grimlet: "Reads the last page of every book first." A small hooded figure holding an open book at
    // chest height, head down over it. The book is the read.
    const topY2 = cy - spec.ry + 2;
    const robe: [number, number][] = [[cx - 7, topY2 + 9], [cx + 7, topY2 + 9], [cx + 11, ground - 1], [cx - 11, ground - 1]];
    poly(g, grow(robe, cx, cy), INK);
    poly(g, robe, mix(t.base, t.deep, 0.35));
    poly(g, [[cx - 5, topY2 + 11], [cx - 1, topY2 + 11], [cx - 3, ground - 3], [cx - 9, ground - 3]], lighten(t.base, 0.18));
    // The hood, tipped down over the book.
    const hood: [number, number][] = [[cx - 8, topY2 + 10], [cx - 5, topY2 - 1], [cx + 4, topY2 - 2], [cx + 8, topY2 + 10]];
    poly(g, grow(hood, cx, topY2), INK);
    poly(g, hood, mix(t.base, t.deep, 0.2));
    ellipse(g, cx, topY2 + 6, 5, 4, mix(INK, t.deep, 0.45));
    put(g, cx - 3, topY2 + 6, accent);
    put(g, cx + 2, topY2 + 6, accent);
    // The book: held up in front of the hood, so it covers the lower face. Two page blocks and a spine.
    const by = topY2 + 8;
    const book: [number, number][] = [[cx - 7, by + 1], [cx - 1, by - 1], [cx + 7, by + 2], [cx + 6, by + 7], [cx - 1, by + 5], [cx - 6, by + 8]];
    poly(g, grow(book, cx, by), INK);
    poly(g, book, mix(pale, t.base, 0.2));
    thickLine(g, cx - 1, by - 1, cx - 1, by + 5, 1, INK);
    for (const yy of [by + 1, by + 3]) {
      thickLine(g, cx - 5, yy + 1, cx - 2, yy, 1, mix(INK, t.deep, 0.45));
      thickLine(g, cx + 1, yy, cx + 5, yy + 1, 1, mix(INK, t.deep, 0.45));
    }
    // Two small hands on the cover, and the sleeves that hold them.
    put(g, cx - 6, by + 7, mix(t.base, t.dark, 0.3));
    put(g, cx + 6, by + 7, mix(t.base, t.dark, 0.3));
    thickLine(g, cx - 7, by + 8, cx - 9, by + 12, 1, INK);
    thickLine(g, cx + 7, by + 8, cx + 9, by + 12, 1, INK);
    for (let x = cx - 12; x <= cx + 12; x++) put(g, x, ground, mix(INK, '#08080e', 0.5));
    return;
  }

    if (spec.kind === 'nocturne') {
    // Nocturne: "Hums a note that makes whole rooms yawn." A coiled serpent with the head raised and the
    // mouth open, and three arcs of sound that grow away from the mouth in three values.
    const bodyY = cy + 8;
    for (const [dy, r] of [[0, 15], [-6, 12], [-11, 9]] as [number, number][]) {
      const yy = bodyY + dy;
      ellipse(g, cx - 4, yy, r, 4, mix(t.base, t.dark, 0.3));
      for (let a = 0; a < 48; a++) {
        const ang = (a / 48) * Math.PI * 2;
        put(g, cx - 4 + Math.round(Math.cos(ang) * r), yy + Math.round(Math.sin(ang) * 4), INK);
      }
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        put(g, cx - 4 + Math.round(Math.cos(ang) * (r - 2)), yy - 1 + Math.round(Math.sin(ang) * 2), lighten(t.base, 0.2));
      }
    }
    // The neck, up, and the head with the mouth open.
    thickLine(g, cx + 4, bodyY - 10, cx + 8, bodyY - 22, 4, INK);
    thickLine(g, cx + 4, bodyY - 10, cx + 8, bodyY - 22, 2, t.base);
    const hx = cx + 9;
    const hy = bodyY - 26;
    const head: [number, number][] = [[hx - 5, hy + 2], [hx + 3, hy - 3], [hx + 9, hy + 1], [hx + 4, hy + 6], [hx - 4, hy + 6]];
    poly(g, grow(head, hx, hy), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[hx + 2, hy + 2], [hx + 9, hy + 1], [hx + 5, hy + 6]], INK);
    put(g, hx + 5, hy + 3, accent);
    eyes(hx - 1, hy, 4, 3);
    // Three arcs of sound, each bigger than the last, in three values.
    const arcs: [number, number, string][] = [
      [5, 4, mix(accent, '#ffffff', 0.35)],
      [9, 7, mix(accent, t.base, 0.35)],
      [13, 10, mix(accent, INK, 0.35)],
    ];
    for (const [r, half, col] of arcs) {
      for (let a = -half; a <= half; a++) {
        const ang = (a / half) * 0.9;
        put(g, hx + 10 + Math.round(Math.cos(ang) * r), hy + 3 + Math.round(Math.sin(ang) * r), col);
      }
    }
    for (let x = cx - 20; x <= cx + 26; x++) put(g, x, ground, mix(INK, '#08080e', 0.5));
    return;
  }

    if (spec.kind === 'aetherplume') {
    // Aetherplume: "Feathers so light they fall upwards." Three big tapered plumes stand up off the back,
    // each with a bright core and a dark edge. Three big ones, not many small.
    const bodyY = cy + 6;
    for (const lx of [-4, 3]) {
      rect(g, cx + lx, bodyY + 7, 3, ground - bodyY - 8, mix(t.dark, INK, 0.3));
      rect(g, cx + lx - 1, ground - 1, 6, 1, INK);
    }
    const body = roundBody(cx, bodyY, 11, 9, 3);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 9, bodyY + 2], [cx - 5, bodyY - 5], [cx + 2, bodyY - 1], [cx - 4, bodyY + 5]], lighten(t.base, 0.24));
    // The wings, held low and back.
    for (const dir of [-1, 1] as const) {
      const wing: [number, number][] = [[cx + dir * 6, bodyY - 2], [cx + dir * 17, bodyY + 4], [cx + dir * 15, bodyY + 9], [cx + dir * 6, bodyY + 5]];
      poly(g, grow(wing, cx + dir * 10, bodyY), INK);
      poly(g, wing, mix(t.base, t.dark, 0.3));
    }
    // Three big tapered plumes, each with a dark edge and a bright core.
    const plumes: [number, number, number, number][] = [[-8, -7, 14, -3], [-1, -9, 20, 0], [6, -8, 16, 3]];
    for (const [dx, dy, len, lean] of plumes) {
      const sx = cx + dx;
      const sy = bodyY + dy;
      const tipX = sx + lean;
      const tipY = sy - len;
      const feather: [number, number][] = [[sx - 3, sy], [tipX - 1, tipY], [tipX + 1, tipY + 2], [sx + 3, sy]];
      poly(g, grow(feather, sx, sy), INK);
      poly(g, feather, mix(pale, t.base, 0.45));
      // The dark edge on one side, the bright core down the middle.
      poly(g, [[sx + 1, sy], [tipX + 1, tipY + 2], [sx + 3, sy]], mix(t.dark, INK, 0.3));
      thickLine(g, sx, sy - 1, tipX, tipY + 2, 1, mix(pale, '#ffffff', 0.55));
      put(g, tipX, tipY, mix(pale, '#ffffff', 0.7));
    }
    // The head, up, with a small crest.
    const hx = cx + 9;
    const hy = bodyY - 8;
    const head = roundBody(hx, hy, 7, 6, 1);
    poly(g, grow(head, hx, hy), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[hx - 3, hy - 5], [hx, hy - 11], [hx + 3, hy - 5]], mix(pale, t.base, 0.4));
    thickLine(g, hx - 3, hy - 5, hx, hy - 11, 1, INK);
    poly(g, [[hx + 4, hy - 1], [hx + 10, hy], [hx + 9, hy + 3]], accent);
    thickLine(g, hx + 4, hy, hx + 10, hy + 1, 1, INK);
    eyes(hx - 3, hy - 1, 4, 3);
    for (let x = cx - 18; x <= cx + 20; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'slagmaw') {
    // Slagmaw: mostly a mouth. A squat body split by a wide furnace mouth with slag teeth, a glowing
    // throat and two small eyes above it. Nothing else on the four routes is mouth-first.
    const body = roundBody(cx, cy + 3, spec.rx, spec.ry, 3);
    poly(g, grow(body, cx, cy + 3), INK);
    poly(g, body, mix(t.base, t.dark, 0.2));
    poly(g, [[cx - spec.rx + 4, cy - 2], [cx - 5, cy - spec.ry + 2], [cx + 3, cy - 1], [cx - 6, cy + 5]], lighten(t.base, 0.2));
    poly(g, [[cx + 5, cy + 5], [cx + spec.rx - 2, cy], [cx + spec.rx - 3, cy + spec.ry + 2], [cx + 5, cy + spec.ry + 2]], t.dark);
    // The mouth: a wide dark wedge across the lower half, with a hot throat.
    const mouth: [number, number][] = [[cx - spec.rx + 2, cy + 2], [cx + spec.rx - 3, cy + 1], [cx + spec.rx - 5, cy + spec.ry + 2], [cx - spec.rx + 4, cy + spec.ry + 2]];
    poly(g, mouth, INK);
    poly(g, [[cx - spec.rx + 5, cy + 5], [cx + spec.rx - 6, cy + 4], [cx + spec.rx - 7, cy + spec.ry], [cx - spec.rx + 7, cy + spec.ry]], mix(accent, t.base, 0.45));
    poly(g, [[cx - 6, cy + 7], [cx + 4, cy + 6], [cx + 2, cy + spec.ry], [cx - 4, cy + spec.ry]], accent);
    // Slag teeth: four hard wedges off the top lip and three off the bottom.
    for (const dx of [-11, -4, 3, 10]) {
      poly(g, [[cx + dx - 2, cy + 2], [cx + dx, cy + 7], [cx + dx + 2, cy + 2]], pale);
      thickLine(g, cx + dx - 2, cy + 2, cx + dx, cy + 7, 1, INK);
    }
    for (const dx of [-8, 0, 8]) {
      poly(g, [[cx + dx - 2, cy + spec.ry + 1], [cx + dx, cy + spec.ry - 4], [cx + dx + 2, cy + spec.ry + 1]], pale);
      thickLine(g, cx + dx - 2, cy + spec.ry + 1, cx + dx, cy + spec.ry - 4, 1, INK);
    }
    // Two small eyes above the mouth, close together.
    eyes(cx - 7, cy - 4, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

      if (spec.kind === 'charhide') {
    // Charhide: a stepped ridge back. Three slabs sit at three different heights, each separated by a
    // dark seam, so the back is a stair and never one bar. No legs show from the side.
    const bodyY = cy + 5;
    const body = roundBody(cx, bodyY, spec.rx, spec.ry - 2, 2);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, mix(INK, t.deep, 0.5));
    rect(g, cx - spec.rx + 2, bodyY + 5, spec.rx * 2 - 4, ground - bodyY - 6, mix(INK, t.deep, 0.45));
    rect(g, cx - spec.rx + 2, bodyY + 5, 1, ground - bodyY - 6, INK);
    rect(g, cx + spec.rx - 3, bodyY + 5, 1, ground - bodyY - 6, INK);
    poly(g, [[cx - spec.rx + 4, bodyY + 2], [cx - 4, bodyY - 3], [cx + 2, bodyY + 1], [cx - 6, bodyY + 6]], mix(INK, t.base, 0.25));
    // Three slabs at three heights: low at the tail, highest in the middle, low again at the head.
    const ridge = bodyY - spec.ry + 2;
    const slabs: [number, number, number, number][] = [[-13, 7, 4, 2], [-3, 8, 8, 0], [7, 6, 5, 3]];
    for (const [dx, w, h, drop] of slabs) {
      const x0 = cx + dx;
      const top = ridge + drop;
      const slab: [number, number][] = [[x0 - w, top + 3], [x0 - w + 2, top - h], [x0 + w, top - h], [x0 + w, top + 3]];
      poly(g, grow(slab, x0, top), INK);
      poly(g, slab, mix(t.base, INK, 0.3));
      poly(g, [[x0 - w + 2, top + 2], [x0 - w + 3, top - h + 1], [x0 + w - 2, top - h + 1], [x0 + w - 2, top + 2]], mix(t.base, INK, 0.12));
      // The dark seam under the slab, and a hot line inside it.
      for (let x = -w + 1; x <= w - 1; x++) put(g, x0 + x, top + 3, INK);
      for (let x = -w + 3; x <= w - 3; x++) put(g, x0 + x, top + 4, mix(accent, t.base, 0.4));
      put(g, x0 - w, top + 3, INK);
      put(g, x0 + w, top + 3, INK);
      put(g, x0 - w + 2, top - h, INK);
      put(g, x0 + w, top - h, INK);
    }
    // The head: bare and dark, low at the front, with two hot eyes.
    const hx = cx + spec.rx - 1;
    const head: [number, number][] = [[hx - 6, bodyY - 1], [hx + 3, bodyY - 4], [hx + 7, bodyY + 2], [hx - 3, bodyY + 5]];
    poly(g, grow(head, hx, bodyY), INK);
    poly(g, head, mix(INK, t.deep, 0.55));
    // Small dim eyes under the ridge, not bright ones. Slagmaw keeps the bright eyes.
    put(g, hx - 2, bodyY - 1, mix(accent, INK, 0.55));
    put(g, hx + 3, bodyY - 2, mix(accent, INK, 0.55));
    put(g, hx - 2, bodyY - 2, INK);
    put(g, hx + 3, bodyY - 3, INK);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'cindertail') {
    // Cindertail: upright on two legs, with a thick tapered ember tail curling behind it. The tail is in
    // segments with a bright tip, and a dark seam separates it from the body.
    const bodyY = cy + 2;
    // The tail first: four segments, each wider than the last toward the body.
    const seg: [number, number, number][] = [[17, -4, 2], [13, 0, 3], [9, 3, 4], [5, 5, 5]];
    for (const [dx, dy, w] of seg) {
      const x0 = cx + dx;
      const y0 = bodyY + dy;
      rect(g, x0 - w, y0 - w, w * 2 + 1, w * 2 + 1, INK);
      rect(g, x0 - w + 1, y0 - w + 1, w * 2 - 1, w * 2 - 1, w > 3 ? t.base : mix(accent, t.base, 0.45));
      put(g, x0, y0, mix(accent, '#ffffff', 0.35));
    }
    put(g, cx + 18, bodyY - 6, mix(accent, '#ffffff', 0.6));
    // The dark seam where the tail meets the body.
    thickLine(g, cx + 6, bodyY + 4, cx + 8, bodyY - 2, 1, INK);
    // The body: upright, narrow, taller than wide.
    const body = roundBody(cx, bodyY, 9, 12, 2);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 6, bodyY - 4], [cx - 1, bodyY - 10], [cx + 4, bodyY - 3], [cx - 2, bodyY + 2]], lighten(t.base, 0.24));
    poly(g, [[cx + 2, bodyY + 4], [cx + 8, bodyY - 2], [cx + 7, bodyY + 10], [cx + 2, bodyY + 11]], t.dark);
    // Two legs, inked, with feet.
    for (const lx of [-5, 2]) {
      rect(g, cx + lx, bodyY + 11, 4, ground - bodyY - 11, t.dark);
      rect(g, cx + lx, bodyY + 11, 1, ground - bodyY - 11, INK);
      rect(g, cx + lx - 2, ground - 1, 7, 1, INK);
    }
    eyes(cx - 4, bodyY - 3, 4, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'warden') {
    // Ashwarden: a tall standing figure of ash. A hooded head, a long robe that flares at the foot, and a
    // staff in one hand. The upright human shape is new on all four routes.
    const topY2 = cy - spec.ry - 2;
    // The robe: a long wedge from the shoulders to the ground.
    const robe: [number, number][] = [
      [cx - 6, topY2 + 8], [cx + 6, topY2 + 8], [cx + spec.rx + 2, ground - 1], [cx - spec.rx - 2, ground - 1],
    ];
    poly(g, grow(robe, cx, cy), INK);
    poly(g, robe, mix(t.base, t.deep, 0.3));
    poly(g, [[cx - 5, topY2 + 10], [cx - 1, topY2 + 10], [cx - 3, ground - 3], [cx - 9, ground - 3]], lighten(t.base, 0.18));
    poly(g, [[cx + 2, topY2 + 10], [cx + 5, topY2 + 10], [cx + spec.rx, ground - 3], [cx + 4, ground - 3]], t.dark);
    // The hood: a pointed cowl over the head, with the face in shadow.
    const hood: [number, number][] = [[cx - 8, topY2 + 9], [cx - 4, topY2 - 2], [cx + 4, topY2 - 3], [cx + 8, topY2 + 9]];
    poly(g, grow(hood, cx, topY2), INK);
    poly(g, hood, mix(t.base, t.deep, 0.15));
    ellipse(g, cx, topY2 + 5, 5, 4, mix(INK, t.deep, 0.4));
    // Two bright eyes in the shadow, the only light on it.
    put(g, cx - 3, topY2 + 5, accent);
    put(g, cx + 2, topY2 + 5, accent);
    // The staff of ash: planted in the ground beside it, not held. Nothing in its hands.
    const stx = cx + spec.rx + 4;
    thickLine(g, stx, topY2 + 4, stx, ground - 1, 2, INK);
    thickLine(g, stx, topY2 + 5, stx, ground - 2, 1, mix(t.base, t.deep, 0.4));
    put(g, stx, topY2 + 3, accent);
    put(g, stx, topY2 + 2, mix(accent, '#ffffff', 0.4));
    // Two bare hands at the sides, holding nothing.
    put(g, cx - spec.rx - 1, ground - 12, mix(t.base, t.dark, 0.3));
    put(g, cx + spec.rx - 1, ground - 12, mix(t.base, t.dark, 0.3));
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 6; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'loampot') {
    // Loamling: a pot of loam. A round pot with a hard rim, dark soil inside and one sprout out of it.
    // Rootling is a sprout with roots; this one is the pot.
    const pot: [number, number][] = [
      [cx - spec.rx + 2, cy - 2], [cx + spec.rx - 2, cy - 2], [cx + spec.rx - 5, ground - 2], [cx - spec.rx + 5, ground - 2],
    ];
    poly(g, grow(pot, cx, cy), INK);
    poly(g, pot, t.base);
    poly(g, [[cx - spec.rx + 5, cy], [cx - 4, cy - 1], [cx - 6, ground - 3], [cx - spec.rx + 7, ground - 3]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, cy + 1], [cx + spec.rx - 4, cy], [cx + spec.rx - 7, ground - 3], [cx + 4, ground - 3]], t.dark);
    // The rim: a hard band across the top, and dark soil inside it.
    rect(g, cx - spec.rx, cy - 4, spec.rx * 2, 4, lighten(t.base, 0.1));
    rect(g, cx - spec.rx, cy - 4, spec.rx * 2, 1, INK);
    rect(g, cx - spec.rx, cy - 1, spec.rx * 2, 1, INK);
    ellipse(g, cx, cy - 3, spec.rx - 3, 2, mix(INK, t.deep, 0.5));
    // The sprout: the tallest shape on the creature, on a thick stem with three leaves.
    thickLine(g, cx, cy - 4, cx - 1, cy - spec.ry - 12, 3, INK);
    thickLine(g, cx, cy - 5, cx - 1, cy - spec.ry - 11, 1, t.base);
    const leaves: [number, number, number][] = [[-1, -8, -1], [0, -16, 1], [-1, -23, -1]];
    for (const [dx, dy, dir] of leaves) {
      const lx = cx + dx;
      const ly = cy + dy;
      const leaf: [number, number][] = [[lx, ly], [lx + dir * 9, ly - 5], [lx + dir * 6, ly + 2]];
      poly(g, grow(leaf, lx, ly), INK);
      poly(g, leaf, accent);
      thickLine(g, lx, ly, lx + dir * 9, ly - 5, 1, INK);
    }
    put(g, cx - 1, cy - spec.ry - 13, mix(accent, '#ffffff', 0.4));
    eyes(cx - 5, cy + 2, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'candle') {
    // Wickling: a candle stub. A wax column with a dripped top, a black wick and a flame. The flame is the
    // read, and nothing else on the four routes is a candle.
    const topY2 = cy - spec.ry + 2;
    rect(g, cx - 7, topY2, 15, ground - topY2 - 1, pale);
    rect(g, cx - 7, topY2, 1, ground - topY2 - 1, INK);
    rect(g, cx + 7, topY2, 1, ground - topY2 - 1, INK);
    rect(g, cx + 4, topY2, 3, ground - topY2 - 1, mix(pale, t.base, 0.3));
    // The dripped top: two wax runs down the side.
    for (const [dx, len] of [[-5, 7], [3, 5]] as [number, number][]) {
      rect(g, cx + dx, topY2, 3, len, lighten(pale, 0.15));
      rect(g, cx + dx, topY2 + len, 3, 1, INK);
    }
    rect(g, cx - 7, topY2, 15, 1, INK);
    // The wick and the flame.
    rect(g, cx - 1, topY2 - 4, 2, 4, INK);
    const flame: [number, number][] = [[cx - 4, topY2 - 5], [cx, topY2 - 16], [cx + 4, topY2 - 5], [cx, topY2 - 2]];
    poly(g, grow(flame, cx, topY2 - 8), INK);
    poly(g, flame, accent);
    poly(g, [[cx - 2, topY2 - 6], [cx, topY2 - 12], [cx + 2, topY2 - 6], [cx, topY2 - 4]], mix(accent, '#ffffff', 0.45));
    eyes(cx - 5, cy + 4, 4, 3);
    for (let x = cx - 10; x <= cx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'emberpup') {
    // Cinderpup: a small pup on four legs with ember paws and a curled tail. Low and long, so it is not
    // Frostcub's standing cub.
    const bodyY = cy + 4;
    for (const lx of [-10, -4, 4, 10]) {
      rect(g, cx + lx, bodyY + 3, 4, ground - bodyY - 4, t.dark);
      rect(g, cx + lx, bodyY + 3, 1, ground - bodyY - 4, INK);
      rect(g, cx + lx - 1, ground - 2, 6, 2, mix(accent, t.base, 0.35));
      rect(g, cx + lx - 1, ground - 1, 6, 1, INK);
    }
    const body = roundBody(cx, bodyY, spec.rx, spec.ry - 3, 2);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, bodyY - 2], [cx - 4, bodyY - spec.ry + 2], [cx + 2, bodyY - 1], [cx - 6, bodyY + 4]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, bodyY + 3], [cx + spec.rx - 2, bodyY - 1], [cx + spec.rx - 3, bodyY + spec.ry - 2], [cx + 4, bodyY + spec.ry - 2]], t.dark);
    // The curled tail, up over the back.
    const tail: [number, number][] = [[cx - spec.rx + 2, bodyY - 2], [cx - spec.rx - 3, bodyY - 9], [cx - spec.rx + 1, bodyY - 15], [cx - spec.rx + 6, bodyY - 11]];
    for (let i = 0; i < tail.length - 1; i++) thickLine(g, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 3, INK);
    for (let i = 0; i < tail.length - 1; i++) thickLine(g, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 1, t.base);
    put(g, tail[3][0], tail[3][1], accent);
    // The head at the front, with one ember ear.
    const hx = cx + spec.rx - 3;
    const head = roundBody(hx, bodyY - 4, 7, 6, 1);
    poly(g, grow(head, hx, bodyY - 4), INK);
    poly(g, head, lighten(t.base, 0.14));
    poly(g, [[hx - 4, bodyY - 8], [hx - 1, bodyY - 13], [hx + 3, bodyY - 8]], t.base);
    thickLine(g, hx - 4, bodyY - 8, hx - 1, bodyY - 13, 1, INK);
    thickLine(g, hx - 1, bodyY - 13, hx + 3, bodyY - 8, 1, INK);
    // The pale muzzle: Cinderpup keeps it, Charhide has a bare dark head.
    poly(g, [[hx + 2, bodyY - 4], [hx + 8, bodyY - 3], [hx + 7, bodyY + 1], [hx + 2, bodyY + 1]], pale);
    thickLine(g, hx + 2, bodyY - 4, hx + 8, bodyY - 3, 1, INK);
    put(g, hx + 7, bodyY - 2, INK);
    eyes(hx - 5, bodyY - 4, 4, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 4; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

    if (spec.kind === 'sticks') {
    // Kindlet: a thick twisted wick on a wide base, with a big flame head. No legs: it sits on the base,
    // and the base is what separates it from Cindertail's two legs.
    const topY2 = cy - spec.ry - 2;
    const base: [number, number][] = [[cx - 13, ground - 1], [cx - 10, ground - 6], [cx + 10, ground - 6], [cx + 13, ground - 1]];
    poly(g, grow(base, cx, ground - 4), INK);
    poly(g, base, mix(t.deep, INK, 0.35));
    for (const dx of [-3, 3]) {
      const pts2: [number, number][] = [];
      for (let i = 0; i <= 10; i++) {
        const t2 = i / 10;
        pts2.push([cx + dx + Math.round(Math.sin(t2 * Math.PI * 2.2) * 4), Math.round(ground - 5 - t2 * (ground - 5 - topY2))]);
      }
      for (let i = 0; i < pts2.length - 1; i++) thickLine(g, pts2[i][0], pts2[i][1], pts2[i + 1][0], pts2[i + 1][1], 5, INK);
      for (let i = 0; i < pts2.length - 1; i++) thickLine(g, pts2[i][0], pts2[i][1], pts2[i + 1][0], pts2[i + 1][1], 3, dx < 0 ? t.base : t.dark);
    }
    const head = roundBody(cx, topY2 + 8, 10, 8, 1);
    poly(g, grow(head, cx, topY2 + 8), INK);
    poly(g, head, mix(t.base, t.dark, 0.2));
    poly(g, [[cx - 6, topY2 + 4], [cx - 1, topY2 + 1], [cx + 5, topY2 + 5], [cx - 1, topY2 + 9]], lighten(t.base, 0.24));
    const flame: [number, number][] = [[cx - 7, topY2 + 1], [cx - 2, topY2 - 16], [cx + 3, topY2 - 9], [cx + 7, topY2 + 1], [cx, topY2 + 4]];
    poly(g, grow(flame, cx, topY2 - 6), INK);
    poly(g, flame, accent);
    poly(g, [[cx - 3, topY2 - 1], [cx - 1, topY2 - 12], [cx + 2, topY2 - 7], [cx + 3, topY2 - 1], [cx, topY2 + 1]], mix(accent, '#ffffff', 0.45));
    eyes(cx - 6, topY2 + 7, 4, 3);
    for (let x = cx - 14; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'charco') {
    // Charco: a block of charcoal. A hard black cube with chipped corners, a pale ash crust on the top
    // face and one hot crack. It is the only cube on the four routes.
    const cube: [number, number][] = [
      [cx - spec.rx, cy - 2], [cx - spec.rx + 4, cy - spec.ry], [cx + spec.rx - 3, cy - spec.ry + 1],
      [cx + spec.rx, cy - 1], [cx + spec.rx - 2, cy + spec.ry], [cx - spec.rx + 3, cy + spec.ry - 1],
    ];
    poly(g, grow(cube, cx, cy), INK);
    poly(g, cube, mix(INK, t.deep, 0.5));
    // The top face: a pale ash crust, hard edged.
    poly(g, [[cx - spec.rx + 4, cy - spec.ry + 1], [cx + spec.rx - 3, cy - spec.ry + 2], [cx + 3, cy - 4], [cx - 6, cy - 5]], mix(pale, t.base, 0.35));
    poly(g, [[cx - spec.rx + 5, cy - spec.ry + 2], [cx + spec.rx - 4, cy - spec.ry + 3], [cx + 2, cy - 5], [cx - 5, cy - 6]], pale);
    // The near face: two chipped corners and one hot crack.
    poly(g, [[cx - spec.rx + 1, cy + 1], [cx + spec.rx - 1, cy + 2], [cx + spec.rx - 3, cy + spec.ry - 1], [cx - spec.rx + 4, cy + spec.ry - 2]], mix(INK, t.base, 0.3));
    thickLine(g, cx - 4, cy + 2, cx + 1, cy + 7, 1, accent);
    thickLine(g, cx + 1, cy + 7, cx - 2, cy + 11, 1, accent);
    for (const [dx, dy] of [[-9, -1], [8, 3]] as [number, number][]) {
      put(g, cx + dx, cy + dy, INK);
      put(g, cx + dx + 1, cy + dy + 1, INK);
    }
    // The mouth: one bright slot across the near face. Monolith has no mouth.
    rect(g, cx - 5, cy + 7, 10, 3, INK);
    rect(g, cx - 4, cy + 8, 8, 1, mix(accent, '#ffffff', 0.3));
    eyes(cx - 5, cy + 1, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'hearthbug') {
    // Hearthbug: a small bug carrying a hot coal on its back. Six short legs, a low body, and the coal as
    // a separate inked lump above it with a bright seam. Marlbug has no load; that is the difference.
    for (const [lx, dir] of [[-9, -1], [-3, -1], [3, 1], [9, 1]] as [number, number][]) {
      const kx = cx + lx + dir * 3;
      thickLine(g, cx + lx, cy + spec.ry - 2, kx, cy + spec.ry + 3, 1, INK);
      thickLine(g, kx, cy + spec.ry + 3, kx + dir * 2, ground, 1, INK);
    }
    const body = roundBody(cx, cy + 5, spec.rx - 2, spec.ry - 3, 2);
    poly(g, grow(body, cx, cy + 5), INK);
    poly(g, body, mix(t.base, t.dark, 0.25));
    poly(g, [[cx - spec.rx + 4, cy + 3], [cx - 4, cy + 1], [cx + 2, cy + 4], [cx - 6, cy + 8]], lighten(t.base, 0.2));
    // The coal: a separate lump on the back, with a bright seam.
    const coal = roundBody(cx - 1, cy - 2, 8, 6, 2);
    poly(g, grow(coal, cx - 1, cy - 2), INK);
    poly(g, coal, mix(INK, t.deep, 0.45));
    thickLine(g, cx - 6, cy - 1, cx + 4, cy - 3, 1, accent);
    thickLine(g, cx - 3, cy - 4, cx + 1, cy + 1, 1, accent);
    put(g, cx + 2, cy - 5, mix(accent, '#ffffff', 0.4));
    // Two short feelers.
    for (const dy of [-1, 2]) {
      thickLine(g, cx + spec.rx - 3, cy + 3 + dy, cx + spec.rx + 3, cy + dy, 1, INK);
      put(g, cx + spec.rx + 3, cy + dy, accent);
    }
    eyes(cx - 6, cy + 4, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 4; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'monolith') {
    // Monolith: one tall standing stone, taller than wide, with a single cut opening that holds the eye
    // and two worn bands across it. Basaltine is three columns; this is one mass, and it is cut, not
    // stacked. The opening is the read.
    const topY2 = cy - spec.ry + 2;
    const stone: [number, number][] = [
      [cx - spec.rx + 2, ground - 6], [cx - spec.rx, topY2 + 10], [cx - 5, topY2], [cx + 5, topY2 - 1],
      [cx + spec.rx, topY2 + 12], [cx + spec.rx - 2, ground - 6],
    ];
    poly(g, grow(stone, cx, cy), INK);
    poly(g, stone, t.base);
    // The near face: one flat plane, pale on the left, dark on the right.
    poly(g, [[cx - spec.rx + 3, ground - 8], [cx - spec.rx + 1, topY2 + 11], [cx - 3, topY2 + 2], [cx - 1, ground - 8]], lighten(t.base, 0.24));
    poly(g, [[cx + 2, ground - 8], [cx + 3, topY2 + 3], [cx + spec.rx - 1, topY2 + 13], [cx + spec.rx - 3, ground - 8]], t.dark);
    // Two worn bands: pale, chipped, with a notch at each end.
    for (const yy of [topY2 + 14, topY2 + 28]) {
      for (let x = -spec.rx + 1; x <= spec.rx - 2; x++) {
        const broken = (x + yy) % 7 === 0;
        put(g, cx + x, yy, broken ? mix(INK, t.deep, 0.4) : mix(pale, t.base, 0.4));
      }
      put(g, cx - spec.rx, yy, INK);
      put(g, cx + spec.rx - 1, yy, INK);
    }
    // The cut opening: a hard-edged slot in the middle of the face, with the eye inside it.
    const oy = topY2 + 20;
    const opening: [number, number][] = [[cx - 6, oy], [cx - 4, oy - 6], [cx + 5, oy - 6], [cx + 6, oy + 1], [cx - 3, oy + 2]];
    poly(g, opening, INK);
    poly(g, [[cx - 4, oy - 4], [cx + 3, oy - 4], [cx + 4, oy - 1], [cx - 3, oy - 1]], mix(INK, t.deep, 0.3));
    // The eye, a single bright slit in the opening.
    rect(g, cx - 2, oy - 3, 6, 2, accent);
    put(g, cx + 1, oy - 3, mix(accent, '#ffffff', 0.5));
    // The worn base: a chipped skirt that spreads at the foot.
    poly(g, [[cx - spec.rx - 3, ground - 1], [cx - spec.rx + 1, ground - 7], [cx + spec.rx - 2, ground - 7], [cx + spec.rx + 2, ground - 1]], mix(INK, t.deep, 0.4));
    for (let x = cx - spec.rx - 3; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.55));
    return;
  }

  if (spec.kind === 'obsidrake') {
    // Obsidrake: a drake of obsidian. A low wide body, a long neck with a flat snout, and glassy shards
    // along the back. The shards catch one hard highlight, so the black reads as glass.
    const bodyY = cy + 4;
    const body = roundBody(cx - 2, bodyY, spec.rx - 4, spec.ry - 2, 2);
    poly(g, grow(body, cx - 2, bodyY), INK);
    poly(g, body, mix(INK, t.deep, 0.45));
    // The shards: four flat blades, each with one bright facet.
    for (const [dx, len, tilt] of [[-10, 9, -1], [-4, 13, 0], [3, 11, 1], [10, 8, 1]] as [number, number, number][]) {
      const sx = cx + dx;
      const sy = bodyY - spec.ry + 3;
      poly(g, [[sx - 3, sy], [sx + tilt * 3, sy - len], [sx + 3, sy]], t.base);
      poly(g, [[sx - 1, sy], [sx + tilt * 3, sy - len + 2], [sx + 1, sy]], lighten(t.base, 0.4));
      thickLine(g, sx - 3, sy, sx + tilt * 3, sy - len, 1, INK);
      thickLine(g, sx + tilt * 3, sy - len, sx + 3, sy, 1, INK);
    }
    // The neck and the flat snout.
    const neck: [number, number][] = [[cx + spec.rx - 8, bodyY - 4], [cx + spec.rx - 2, cy - spec.ry + 2], [cx + spec.rx + 6, cy - spec.ry + 4], [cx + spec.rx - 4, bodyY + 3]];
    poly(g, grow(neck, cx + spec.rx - 4, bodyY - 4), INK);
    poly(g, neck, mix(INK, t.deep, 0.4));
    poly(g, [[cx + spec.rx - 2, cy - spec.ry + 3], [cx + spec.rx + 6, cy - spec.ry + 5], [cx + spec.rx + 4, cy - spec.ry + 8], [cx + spec.rx - 1, cy - spec.ry + 7]], t.base);
    thickLine(g, cx + spec.rx - 1, cy - spec.ry + 7, cx + spec.rx + 6, cy - spec.ry + 8, 1, INK);
    // Two legs and a tail stump.
    for (const lx of [-9, 4]) {
      rect(g, cx + lx, bodyY + spec.ry - 2, 5, ground - bodyY - spec.ry + 1, mix(INK, t.deep, 0.4));
      rect(g, cx + lx, bodyY + spec.ry - 2, 1, ground - bodyY - spec.ry + 1, INK);
      rect(g, cx + lx - 1, ground - 1, 7, 1, INK);
    }
    thickLine(g, cx - spec.rx + 2, bodyY + 2, cx - spec.rx - 7, bodyY + 6, 3, INK);
    eyes(cx + spec.rx - 2, cy - spec.ry + 5, 3, 2);
    for (let x = cx - spec.rx - 8; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'capacitoad') {
    // Capacitoad: a wide toad with two capacitor cans on its back. A flat wide body, four splayed feet,
    // and the cans with a hot wire between them. The cans are the plan.
    const bodyY = cy + 5;
    const body = roundBody(cx, bodyY, spec.rx, spec.ry - 2, 3);
    // The cans first, standing on the back.
    for (const dx of [-8, 7]) {
      const cy2 = bodyY - spec.ry + 1;
      rect(g, cx + dx - 5, cy2 - 10, 11, 11, INK);
      rect(g, cx + dx - 4, cy2 - 9, 9, 9, t.base);
      rect(g, cx + dx - 4, cy2 - 9, 2, 9, lighten(t.base, 0.3));
      rect(g, cx + dx - 4, cy2 - 6, 9, 2, mix(INK, t.deep, 0.4));
      rect(g, cx + dx - 4, cy2 - 2, 9, 2, mix(INK, t.deep, 0.4));
    }
    // The wire between the cans, with a spark.
    thickLine(g, cx - 3, bodyY - spec.ry - 6, cx + 2, bodyY - spec.ry - 9, 1, accent);
    put(g, cx, bodyY - spec.ry - 9, mix(accent, '#ffffff', 0.4));
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, bodyY - 3], [cx - 4, bodyY - spec.ry + 3], [cx + 2, bodyY - 2], [cx - 6, bodyY + 4]], lighten(t.base, 0.22));
    poly(g, [[cx + 5, bodyY + 3], [cx + spec.rx - 2, bodyY - 2], [cx + spec.rx - 3, bodyY + spec.ry], [cx + 5, bodyY + spec.ry]], t.dark);
    // A wide mouth across the front, and four splayed feet.
    thickLine(g, cx - spec.rx + 3, bodyY + 5, cx + spec.rx - 4, bodyY + 4, 1, INK);
    for (const [lx, dir] of [[-14, -1], [-7, -1], [7, 1], [14, 1]] as [number, number][]) {
      thickLine(g, cx + lx, bodyY + 6, cx + lx + dir * 6, ground, 2, INK);
      rect(g, cx + lx + dir * 6 - 2, ground - 1, 6, 1, INK);
    }
    eyes(cx - 6, bodyY - 2, 4, 3);
    for (let x = cx - spec.rx - 8; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

        if (spec.kind === 'dynamo') {
    // Dynamo: a short cylinder with four separate coil rings, a copper terminal on the crown and a real
    // crank handle on the near side. The handle is the machine read.
    const bodyY = cy + 6;
    const drum = roundBody(cx, bodyY, spec.rx - 2, spec.ry - 3, 4);
    poly(g, grow(drum, cx, bodyY), INK);
    poly(g, drum, mix(INK, t.deep, 0.45));
    poly(g, [[cx - spec.rx + 3, bodyY + 4], [cx - spec.rx + 2, bodyY - 4], [cx - 4, bodyY - 7], [cx - 3, bodyY + 5]], mix(INK, t.deep, 0.25));
    // The round ends: a hard ring at the top and at the bottom.
    for (const yy of [bodyY - spec.ry + 4, bodyY + spec.ry - 4]) {
      ellipse(g, cx, yy, spec.rx - 3, 3, mix(t.base, t.dark, 0.35));
      for (let a = 0; a < 44; a++) {
        const ang = (a / 44) * Math.PI * 2;
        put(g, cx + Math.round(Math.cos(ang) * (spec.rx - 3)), yy + Math.round(Math.sin(ang) * 3), INK);
      }
    }
    // Four coil rings, each a separate band with a dark gap around it.
    for (const yy of [bodyY - 7, bodyY - 3, bodyY + 1, bodyY + 5]) {
      for (let x = -spec.rx + 2; x <= spec.rx - 2; x++) {
        put(g, cx + x, yy, mix(accent, t.base, 0.35));
        put(g, cx + x, yy + 1, mix(accent, t.base, 0.6));
      }
      for (let x = -spec.rx + 2; x <= spec.rx - 2; x++) {
        put(g, cx + x, yy - 1, INK);
        put(g, cx + x, yy + 2, INK);
      }
      put(g, cx - spec.rx + 2, yy, INK);
      put(g, cx + spec.rx - 2, yy, INK);
    }
    // The copper terminal on the crown: a post and a bright cap.
    const ty = bodyY - spec.ry + 1;
    rect(g, cx - 2, ty - 5, 5, 6, INK);
    rect(g, cx - 1, ty - 4, 3, 5, mix(accent, t.base, 0.3));
    rect(g, cx - 3, ty - 7, 7, 3, INK);
    rect(g, cx - 2, ty - 6, 5, 1, mix(accent, '#ffffff', 0.35));
    put(g, cx, ty - 8, mix(accent, '#ffffff', 0.5));
    // The crank: a dark arm out of the drum, a three-pixel grip, and a bright pin.
    const ax = cx + spec.rx - 2;
    const ay = bodyY - 1;
    thickLine(g, ax, ay, ax + 7, ay - 2, 3, INK);
    thickLine(g, ax, ay, ax + 7, ay - 2, 1, mix(t.base, t.dark, 0.3));
    rect(g, ax + 6, ay - 6, 4, 9, INK);
    rect(g, ax + 7, ay - 5, 2, 7, mix(accent, t.base, 0.35));
    put(g, ax + 8, ay - 6, mix(accent, '#ffffff', 0.4));
    // Two stubby legs.
    for (const lx of [-6, 2]) {
      rect(g, cx + lx, bodyY + spec.ry - 4, 5, ground - bodyY - spec.ry + 3, mix(INK, t.deep, 0.35));
      rect(g, cx + lx, bodyY + spec.ry - 4, 1, ground - bodyY - spec.ry + 3, INK);
      rect(g, cx + lx + 4, bodyY + spec.ry - 4, 1, ground - bodyY - spec.ry + 3, INK);
      rect(g, cx + lx - 1, ground - 1, 7, 1, INK);
    }
    eyes(cx - 5, bodyY - 4, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'shrike') {
    // Thundershrike: a bird of prey with its wings held up and out, a hooked beak and a bolt crest. The
    // wings and the crest make the silhouette a spiked cross.
    const bodyY = cy + 4;
    for (const dir of [-1, 1] as const) {
      const wing: [number, number][] = [
        [cx + dir * 3, bodyY - 2], [cx + dir * (spec.rx + 6), bodyY - 12],
        [cx + dir * (spec.rx + 2), bodyY + 2], [cx + dir * 4, bodyY + 6],
      ];
      poly(g, grow(wing, cx, bodyY), INK);
      poly(g, wing, t.base);
      poly(g, [[cx + dir * 6, bodyY - 2], [cx + dir * (spec.rx + 4), bodyY - 10], [cx + dir * (spec.rx + 1), bodyY - 1]], lighten(t.base, 0.24));
      for (let i = 1; i < 4; i++) thickLine(g, cx + dir * (6 + i * 3), bodyY - 3, cx + dir * (8 + i * 3), bodyY + 2, 1, INK);
    }
    const body = roundBody(cx, bodyY, 8, spec.ry - 1, 2);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - 4, bodyY - 3], [cx, bodyY - 8], [cx + 4, bodyY - 2], [cx - 1, bodyY + 2]], lighten(t.base, 0.26));
    poly(g, [[cx + 2, bodyY + 4], [cx + 7, bodyY - 1], [cx + 6, bodyY + 9], [cx + 2, bodyY + 9]], t.dark);
    // The head and the hooked beak.
    const head = roundBody(cx + 1, bodyY - spec.ry - 1, 7, 6, 1);
    poly(g, grow(head, cx + 1, bodyY - spec.ry - 1), INK);
    poly(g, head, lighten(t.base, 0.16));
    poly(g, [[cx + 6, bodyY - spec.ry], [cx + 13, bodyY - spec.ry + 3], [cx + 7, bodyY - spec.ry + 6]], accent);
    thickLine(g, cx + 6, bodyY - spec.ry, cx + 13, bodyY - spec.ry + 3, 1, INK);
    thickLine(g, cx + 13, bodyY - spec.ry + 3, cx + 7, bodyY - spec.ry + 6, 1, INK);
    // The bolt crest: three hard zigzags on the crown.
    thickLine(g, cx - 2, bodyY - spec.ry - 6, cx + 2, bodyY - spec.ry - 13, 1, accent);
    thickLine(g, cx + 2, bodyY - spec.ry - 13, cx - 1, bodyY - spec.ry - 15, 1, accent);
    // Talons, inked.
    for (const lx of [-4, 3]) {
      thickLine(g, cx + lx, bodyY + 6, cx + lx, ground - 3, 2, INK);
      thickLine(g, cx + lx - 2, ground - 2, cx + lx + 3, ground - 2, 2, INK);
    }
    eyes(cx - 2, bodyY - spec.ry - 1, 4, 3);
    for (let x = cx - spec.rx - 6; x <= cx + spec.rx + 10; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'voltmane') {
    // Voltmane: a maned quadruped whose mane is a row of hard lightning teeth. The mane is the plan, and
    // it stands up along the whole neck.
    const bodyY = cy + 3;
    for (const lx of [-11, -4, 5, 11]) {
      rect(g, cx + lx, bodyY + 4, 5, ground - bodyY - 5, t.dark);
      rect(g, cx + lx, bodyY + 4, 1, ground - bodyY - 5, INK);
      rect(g, cx + lx + 4, bodyY + 4, 1, ground - bodyY - 5, INK);
      rect(g, cx + lx - 1, ground - 1, 7, 1, INK);
    }
    // The mane: five hard teeth in the accent, along the neck line.
    for (let i = 0; i < 5; i++) {
      const mx = cx + spec.rx - 4 - i * 5;
      const my = bodyY - spec.ry + 4;
      poly(g, [[mx, my], [mx - 3, my - 7], [mx + 3, my - 4]], accent);
      thickLine(g, mx, my, mx - 3, my - 7, 1, INK);
      thickLine(g, mx - 3, my - 7, mx + 3, my - 4, 1, INK);
    }
    const body = roundBody(cx, bodyY, spec.rx - 1, spec.ry - 3, 2);
    poly(g, grow(body, cx, bodyY), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, bodyY - 2], [cx - 4, bodyY - spec.ry + 2], [cx + 2, bodyY - 1], [cx - 6, bodyY + 4]], lighten(t.base, 0.22));
    poly(g, [[cx + 4, bodyY + 3], [cx + spec.rx - 2, bodyY - 1], [cx + spec.rx - 3, bodyY + spec.ry - 2], [cx + 4, bodyY + spec.ry - 2]], t.dark);
    // The head at the front, with a hot eye and a long tail.
    const hx = cx + spec.rx - 2;
    const head = roundBody(hx, bodyY - 4, 7, 6, 1);
    poly(g, grow(head, hx, bodyY - 4), INK);
    poly(g, head, lighten(t.base, 0.14));
    thickLine(g, cx - spec.rx + 2, bodyY - 2, cx - spec.rx - 8, bodyY - 8, 2, INK);
    put(g, cx - spec.rx - 8, bodyY - 8, accent);
    eyes(hx - 5, bodyY - 4, 4, 3);
    for (let x = cx - spec.rx - 10; x <= cx + spec.rx + 4; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

      if (spec.kind === 'arcwyrm') {
    // Arcwyrm: a serpent of overlapping plates with a two-pixel spine through them. The head is the
    // biggest plate, at the front, so the front is never in doubt.
    const pts: [number, number][] = [[-16, 14], [-11, 8], [-6, 2], [-1, -3], [4, -7], [9, -10]];
    for (let i = 0; i < pts.length - 1; i++) {
      thickLine(g, cx + pts[i][0], cy + spec.ry + pts[i][1], cx + pts[i + 1][0], cy + spec.ry + pts[i + 1][1], 2, INK);
    }
    for (let i = 0; i < pts.length - 1; i++) {
      thickLine(g, cx + pts[i][0], cy + spec.ry + pts[i][1], cx + pts[i + 1][0], cy + spec.ry + pts[i + 1][1], 1, t.deep);
    }
    for (let i = 0; i < pts.length; i++) {
      const x0 = cx + pts[i][0];
      const y0 = cy + spec.ry + pts[i][1];
      const w = 6 - Math.floor(i / 3);
      const plate: [number, number][] = [[x0 - w, y0 + 2], [x0 - w + 3, y0 - 5], [x0 + w, y0 - 4], [x0 + w - 2, y0 + 4]];
      poly(g, grow(plate, x0, y0), INK);
      poly(g, plate, i % 2 === 0 ? t.base : mix(t.base, t.dark, 0.25));
      poly(g, [[x0 - w + 2, y0 + 1], [x0 - w + 4, y0 - 4], [x0 + 1, y0 - 3], [x0 - 1, y0 + 2]], lighten(t.base, 0.22));
    }
    // The head: the biggest plate, at the front, with a jaw and one horn.
    const hx = cx + 17;
    const hy = cy + spec.ry - 16;
    const head: [number, number][] = [[hx - 9, hy + 4], [hx - 3, hy - 5], [hx + 7, hy - 4], [hx + 11, hy + 2], [hx + 6, hy + 9], [hx - 6, hy + 9]];
    poly(g, grow(head, hx, hy), INK);
    poly(g, head, lighten(t.base, 0.16));
    poly(g, [[hx - 7, hy + 5], [hx + 5, hy + 3], [hx + 5, hy + 8], [hx - 5, hy + 8]], mix(INK, t.deep, 0.4));
    poly(g, [[hx - 1, hy - 4], [hx + 2, hy - 12], [hx + 6, hy - 3]], pale);
    thickLine(g, hx - 1, hy - 4, hx + 2, hy - 12, 1, INK);
    eyes(hx - 2, hy - 1, 5, 4);
    for (let x = cx - spec.rx - 6; x <= cx + spec.rx + 12; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

        if (spec.kind === 'glacierine') {
    // Glacierine: a tall angular beast, stepped, with three visible facets and one shard out of the
    // shoulder that breaks the outline. The face stays on the body.
    const bodyY = cy + 2;
    const lit = lighten(t.base, 0.45);
    const mid = t.base;
    const shade = mix(t.base, INK, 0.5);
    for (const lx of [-8, -2, 5, 10]) {
      rect(g, cx + lx, bodyY + 8, 5, ground - bodyY - 9, shade);
      rect(g, cx + lx, bodyY + 8, 1, ground - bodyY - 9, INK);
      rect(g, cx + lx - 1, ground - 1, 7, 1, INK);
    }
    // The body: a stepped stack, narrow at the foot and wide at the shoulders.
    const mass: [number, number][] = [
      [cx - 11, bodyY + 9], [cx - 13, bodyY + 1], [cx - 9, bodyY - 5], [cx - 4, bodyY - 12],
      [cx + 6, bodyY - 13], [cx + 12, bodyY - 6], [cx + 14, bodyY + 2], [cx + 11, bodyY + 9],
    ];
    poly(g, grow(mass, cx, bodyY), INK);
    poly(g, mass, mid);
    // Three visible facets: light on the left, mid in the middle, dark on the right.
    poly(g, [[cx - 10, bodyY + 8], [cx - 12, bodyY + 1], [cx - 8, bodyY - 4], [cx - 3, bodyY - 11], [cx - 2, bodyY + 8]], lit);
    poly(g, [[cx - 2, bodyY + 8], [cx - 3, bodyY - 11], [cx + 5, bodyY - 12], [cx + 6, bodyY + 8]], mid);
    poly(g, [[cx + 6, bodyY + 8], [cx + 5, bodyY - 12], [cx + 11, bodyY - 5], [cx + 13, bodyY + 2], [cx + 10, bodyY + 8]], shade);
    // Hard ink lines on every facet edge.
    thickLine(g, cx - 2, bodyY - 11, cx - 2, bodyY + 8, 1, INK);
    thickLine(g, cx + 6, bodyY - 12, cx + 6, bodyY + 8, 1, INK);
    thickLine(g, cx - 10, bodyY + 8, cx + 10, bodyY + 8, 1, INK);
    thickLine(g, cx - 12, bodyY + 1, cx - 8, bodyY - 4, 1, INK);
    thickLine(g, cx - 8, bodyY - 4, cx - 3, bodyY - 11, 1, INK);
    thickLine(g, cx - 3, bodyY - 11, cx + 5, bodyY - 12, 1, INK);
    thickLine(g, cx + 5, bodyY - 12, cx + 11, bodyY - 5, 1, INK);
    thickLine(g, cx + 11, bodyY - 5, cx + 13, bodyY + 2, 1, INK);
    // One bright edge, on the lit side only.
    thickLine(g, cx - 11, bodyY, cx - 4, bodyY - 10, 1, mix(lit, '#ffffff', 0.5));
    // The shard out of the shoulder: it breaks the outline above the body.
    const sx = cx + 8;
    const sy = bodyY - 11;
    poly(g, grow([[sx - 3, sy + 2], [sx + 1, sy - 11], [sx + 4, sy - 2], [sx + 2, sy + 3]], sx, sy), INK);
    poly(g, [[sx - 3, sy + 2], [sx + 1, sy - 11], [sx + 4, sy - 2], [sx + 2, sy + 3]], mix(lit, '#ffffff', 0.2));
    poly(g, [[sx + 1, sy - 11], [sx + 4, sy - 2], [sx + 2, sy + 3]], shade);
    thickLine(g, sx + 1, sy - 11, sx + 2, sy + 3, 1, INK);
    eyes(cx - 6, bodyY - 4, 4, 3);
    for (let x = cx - spec.rx - 4; x <= cx + spec.rx + 6; x++) put(g, x, ground, mix(INK, '#0a141c', 0.5));
    return;
  }

    if (spec.kind === 'rimecolossus') {
    // Rimecolossus: the heaviest thing on the route. A wide rounded mass, much bigger than Glacierine,
    // with a thick crust of pale ice lumps over the shoulders and four short legs.
    const bodyY = cy + 6;
    for (const lx of [-13, -5, 4, 12]) {
      rect(g, cx + lx, ground - 10, 7, 9, mix(t.base, t.dark, 0.4));
      rect(g, cx + lx, ground - 10, 1, 9, INK);
      rect(g, cx + lx + 6, ground - 10, 1, 9, INK);
      rect(g, cx + lx - 1, ground - 1, 9, 1, INK);
    }
    const mass = roundBody(cx, bodyY, spec.rx + 6, spec.ry - 4, 6);
    poly(g, grow(mass, cx, bodyY), INK);
    poly(g, mass, t.base);
    poly(g, [[cx - spec.rx - 2, bodyY + 4], [cx - spec.rx - 4, bodyY - 6], [cx - 4, bodyY - 12], [cx - 2, bodyY + 6]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, bodyY + 6], [cx + 4, bodyY - 10], [cx + spec.rx + 4, bodyY - 4], [cx + spec.rx + 2, bodyY + 6]], t.dark);
    // The crust: rounded pale lumps, not specks.
    const lumps: [number, number, number][] = [[-12, -8, 5], [-5, -12, 6], [3, -11, 5], [10, -7, 5], [-14, -1, 4], [13, 0, 4]];
    for (const [dx, dy, r] of lumps) {
      const lx2 = cx + dx;
      const ly2 = bodyY + dy;
      ellipse(g, lx2, ly2, r, r - 1, mix(pale, '#eaf4ff', 0.25));
      ellipse(g, lx2, ly2 - 1, r - 2, r - 3, mix(pale, '#ffffff', 0.5));
      for (let a = 0; a < 12; a++) put(g, lx2 + Math.round(Math.cos(a) * r), ly2 + Math.round(Math.sin(a) * (r - 1)), INK);
    }
    ellipse(g, cx - 4, bodyY + 2, 4, 3, mix(INK, t.deep, 0.3));
    ellipse(g, cx + 5, bodyY + 3, 3, 2, mix(INK, t.deep, 0.3));
    put(g, cx - 4, bodyY + 2, accent);
    put(g, cx + 5, bodyY + 3, accent);
    for (let x = cx - spec.rx - 8; x <= cx + spec.rx + 8; x++) put(g, x, ground, mix(INK, '#0a141c', 0.5));
    return;
  }

      if (spec.kind === 'umbrawraith') {
    // Umbrawraith: a hooded shadow in a long cloth skirt. The hem is cut into torn notches, and the
    // inside of the skirt is a faint grey, so it reads as cloth and not a black cone.
    const topY2 = cy - spec.ry + 2;
    const cloth = mix(pale, INK, 0.55);
    const skirt: [number, number][] = [[cx - 9, topY2 + 8], [cx + 9, topY2 + 8], [cx + 15, ground - 1], [cx - 15, ground - 1]];
    poly(g, grow(skirt, cx, cy), INK);
    poly(g, skirt, mix(INK, t.deep, 0.55));
    // The faint grey inside the cloth, down the middle.
    poly(g, [[cx - 6, topY2 + 10], [cx + 2, topY2 + 10], [cx + 4, ground - 3], [cx - 9, ground - 3]], cloth);
    poly(g, [[cx - 4, topY2 + 12], [cx - 1, topY2 + 12], [cx - 2, ground - 5], [cx - 7, ground - 5]], mix(cloth, '#ffffff', 0.3));
    // The hem: torn notches, cut up into the cloth.
    for (const dx of [-14, -9, -4, 1, 6, 11]) {
      const hx = cx + dx;
      poly(g, [[hx, ground - 1], [hx + 2, ground - 7], [hx + 4, ground - 1]], mix(INK, '#08080e', 0.6));
      put(g, hx + 2, ground - 7, INK);
    }
    // The hood: a pointed cowl, and two pale eyes. No mouth.
    const hood: [number, number][] = [[cx - 9, topY2 + 9], [cx - 4, topY2 - 2], [cx + 4, topY2 - 3], [cx + 9, topY2 + 9]];
    poly(g, grow(hood, cx, topY2), INK);
    poly(g, hood, mix(INK, t.deep, 0.35));
    ellipse(g, cx, topY2 + 5, 6, 4, mix(INK, '#08080e', 0.6));
    for (const dx of [-4, 2]) {
      rect(g, cx + dx, topY2 + 4, 3, 3, pale);
      put(g, cx + dx + 1, topY2 + 5, INK);
    }
    // Two long arms, thin, hanging at the sides.
    for (const dir of [-1, 1] as const) {
      thickLine(g, cx + dir * 8, topY2 + 12, cx + dir * 13, ground - 12, 2, INK);
      put(g, cx + dir * 13, ground - 11, mix(INK, t.base, 0.3));
    }
    for (let x = cx - 16; x <= cx + 16; x++) put(g, x, ground, mix(INK, '#08080e', 0.5));
    return;
  }

  if (spec.kind === 'nightwarden') {
    // Nightwarden: a heavy armoured sentinel. Square shoulders, a visor slit, a tower shield on the near
    // side and one broad foot showing. The armour is the plan; Ashwarden is a soft hooded figure.
    const topY2 = cy - spec.ry - 2;
    // The shield first, so it sits behind the arm.
    const shield: [number, number][] = [[cx + 10, topY2 + 10], [cx + 20, topY2 + 12], [cx + 19, topY2 + 32], [cx + 10, topY2 + 30]];
    poly(g, grow(shield, cx + 15, topY2 + 20), INK);
    poly(g, shield, mix(t.base, t.dark, 0.3));
    for (let y = topY2 + 13; y <= topY2 + 29; y += 5) thickLine(g, cx + 11, y, cx + 19, y + 1, 1, INK);
    // The torso: a hard trapezoid, wider at the shoulders.
    const torso: [number, number][] = [[cx - 8, topY2 + 8], [cx + 8, topY2 + 8], [cx + 6, topY2 + 28], [cx - 6, topY2 + 28]];
    poly(g, grow(torso, cx, topY2 + 18), INK);
    poly(g, torso, t.base);
    poly(g, [[cx - 6, topY2 + 10], [cx - 1, topY2 + 10], [cx - 2, topY2 + 27], [cx - 5, topY2 + 27]], lighten(t.base, 0.2));
    poly(g, [[cx + 2, topY2 + 10], [cx + 7, topY2 + 10], [cx + 5, topY2 + 27], [cx + 2, topY2 + 27]], t.dark);
    // The helmet: a block with a visor slit and one horn.
    const helm: [number, number][] = [[cx - 7, topY2 + 8], [cx - 6, topY2 - 2], [cx + 6, topY2 - 2], [cx + 7, topY2 + 8]];
    poly(g, grow(helm, cx, topY2 + 3), INK);
    poly(g, helm, mix(t.base, t.deep, 0.2));
    rect(g, cx - 5, topY2 + 2, 10, 2, INK);
    put(g, cx - 3, topY2 + 2, accent);
    put(g, cx + 2, topY2 + 2, accent);
    poly(g, [[cx - 2, topY2 - 2], [cx, topY2 - 9], [cx + 2, topY2 - 2]], mix(t.base, t.deep, 0.2));
    thickLine(g, cx - 2, topY2 - 2, cx, topY2 - 9, 1, INK);
    thickLine(g, cx, topY2 - 9, cx + 2, topY2 - 2, 1, INK);
    // One broad foot, and a second behind it.
    rect(g, cx - 9, topY2 + 28, 8, ground - topY2 - 28, mix(INK, t.deep, 0.35));
    rect(g, cx + 2, topY2 + 28, 8, ground - topY2 - 28, mix(INK, t.deep, 0.35));
    rect(g, cx - 10, ground - 1, 20, 1, INK);
    for (let x = cx - 12; x <= cx + 22; x++) put(g, x, ground, mix(INK, '#08080e', 0.5));
    return;
  }

  if (spec.kind === 'jelly') {
    // A bubble that floats: a dome on top, a wavy skirt under it, and one ring of shine.
    const dome: [number, number][] = [];
    for (let a = 0; a <= 22; a++) {
      const th = Math.PI + (a / 22) * Math.PI;
      dome.push([Math.round(cx + Math.cos(th) * spec.rx), Math.round(cy + Math.sin(th) * spec.ry)]);
    }
    // The skirt: five scallops, so the bottom edge is not a line.
    const skirtY = cy + 2;
    for (let i = 4; i >= 0; i--) {
      const sx = cx - spec.rx + Math.round((i / 5) * spec.rx * 2);
      dome.push([sx + 3, skirtY + 5], [sx, skirtY + 1]);
    }
    poly(g, grow(dome, cx, cy - 2), INK);
    poly(g, dome, t.base);
    poly(g, [[cx - spec.rx + 4, cy - spec.ry + 5], [cx - 4, cy - spec.ry + 1], [cx + 1, cy - spec.ry + 6], [cx - 6, cy - 2]], lighten(t.base, 0.25));
    poly(g, [[cx + 3, cy + 1], [cx + spec.rx - 1, cy - 3], [cx + spec.rx - 2, cy + 2], [cx + 3, cy + 3]], t.dark);
    // The ring of shine, the accent, one closed loop.
    ellipse(g, cx - 4, cy - 6, 4, 3, accent);
    ellipse(g, cx - 4, cy - 6, 2, 1, t.base);
    // Two short tentacles, offset, and the pale belly band.
    for (const [tx, len] of [[-6, 12], [-1, 9], [4, 11]] as [number, number][]) {
      thickLine(g, cx + tx, skirtY + 3, cx + tx - 1, skirtY + len, 2, INK);
      put(g, cx + tx - 1, skirtY + len + 1, t.dark);
    }
    ellipse(g, cx - 1, cy + 1, 7, 3, pale);
    eyes(cx - 6, cy - 3, 6, 4);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
    return;
  }

  if (spec.kind === 'gulper') {
    // A gulper: a wide head with a mouth that takes half the face, a small body behind it.
    const head = roundBody(cx - 2, cy, spec.rx, spec.ry, 3);
    poly(g, grow(head, cx - 2, cy), INK);
    poly(g, head, t.base);
    poly(g, [[cx - spec.rx + 2, cy - spec.ry + 6], [cx - 4, cy - spec.ry + 1], [cx + 2, cy - spec.ry + 7], [cx - 7, cy - 2]], lighten(t.base, 0.2));
    poly(g, [[cx + 4, cy + 3], [cx + spec.rx - 3, cy - 3], [cx + spec.rx - 4, cy + spec.ry - 5], [cx + 4, cy + spec.ry - 1]], t.dark);
    // The mouth: a wide dark wedge with a pale lip, the whole read of the species.
    const mouth: [number, number][] = [
      [cx - spec.rx + 3, cy + 2], [cx + 2, cy + 4], [cx + 2, cy + 11], [cx - spec.rx + 5, cy + 9],
    ];
    poly(g, mouth, mix(t.deep, INK, 0.55));
    thickLine(g, mouth[0][0], mouth[0][1], mouth[1][0], mouth[1][1], 1, INK);
    thickLine(g, mouth[1][0], mouth[1][1], mouth[2][0], mouth[2][1], 1, INK);
    thickLine(g, mouth[2][0], mouth[2][1], mouth[3][0], mouth[3][1], 1, INK);
    thickLine(g, mouth[3][0], mouth[3][1], mouth[0][0], mouth[0][1], 1, INK);
    // Two teeth on the top lip, so the mouth reads at 1x.
    put(g, cx - 6, cy + 4, pale);
    put(g, cx - 2, cy + 5, pale);
    // A tail fin behind, in the accent.
    poly(g, [[cx + spec.rx - 2, cy + 2], [cx + spec.rx + 7, cy - 4], [cx + spec.rx + 6, cy + 8]], accent);
    thickLine(g, cx + spec.rx - 2, cy + 2, cx + spec.rx + 7, cy - 4, 1, INK);
    thickLine(g, cx + spec.rx + 7, cy - 4, cx + spec.rx + 6, cy + 8, 1, INK);
    thickLine(g, cx + spec.rx + 6, cy + 8, cx + spec.rx - 2, cy + 2, 1, INK);
    // One eye, high on the head, and the family's far eye.
    battlerEye(g, cx - 1, cy - 6, 6, 'round', EYE_W, INK, mood);
    battlerEye(g, cx + 8, cy - 5, 4, 'round', EYE_W, INK, mood);
    thickLine(g, cx - 6, cy - 13, cx + 2, cy - 14, 1, INK);
    thickLine(g, cx + 5, cy - 11, cx + 12, cy - 10, 1, INK);
    feet(ground, -12, 3, 8);
    return;
  }

  if (spec.kind === 'glob') {
    // A bubble with a shine and a mouth wide enough to read: Gulpip swallows things.
    const body = roundBody(cx, cy, spec.rx, spec.ry, 3);
    poly(g, grow(body, cx, cy), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 5, cy - spec.ry + 6], [cx - 3, cy - spec.ry + 1], [cx + 3, cy - spec.ry + 7], [cx - 7, cy - 2]], lighten(t.base, 0.25));
    poly(g, [[cx + 4, cy + 3], [cx + spec.rx - 1, cy - 3], [cx + spec.rx - 2, cy + spec.ry - 5], [cx + 4, cy + spec.ry - 1]], t.dark);
    ellipse(g, cx - 2, cy + spec.ry - 6, 9, 5, pale);
    rect(g, cx - 11, cy + spec.ry - 6, 18, 1, mix(pale, '#3a5a6a', 0.35));
    // The mouth: a wide arc with a lip, the species read.
    rect(g, cx - 7, cy + 5, 12, 1, INK);
    put(g, cx - 8, cy + 4, INK);
    put(g, cx + 6, cy + 4, INK);
    rect(g, cx - 6, cy + 6, 10, 1, mix(t.deep, INK, 0.5));
    eyes(cx - 6, cy - 3, 6, 4);
    feet(ground, -11, 4, 8);
    return;
  }

  if (spec.kind === 'sprout') {
    // A root: two thin roots under a round body, and one leaf on the crown.
    const body = roundBody(cx, cy, spec.rx, spec.ry, 3);
    poly(g, grow(body, cx, cy), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 4, cy - spec.ry + 6], [cx - 3, cy - spec.ry + 1], [cx + 3, cy - spec.ry + 7], [cx - 6, cy - 2]], lighten(t.base, 0.2));
    poly(g, [[cx + 4, cy + 3], [cx + spec.rx - 1, cy - 3], [cx + spec.rx - 2, cy + spec.ry - 6], [cx + 4, cy + spec.ry - 1]], t.dark);
    ellipse(g, cx - 2, cy + spec.ry - 7, 8, 5, pale);
    // No crown: Rootling is the bare one, and its roots are the read. Four thin roots, splayed.
    for (const [dx, len] of [[-8, 9], [-3, 12], [3, 8], [8, 10]] as [number, number][]) {
      const tipY = Math.min(ground, cy + spec.ry - 2 + len);
      thickLine(g, cx + dx, cy + spec.ry - 2, cx + dx + (dx > 0 ? 2 : -2), tipY, 1, t.dark);
      put(g, cx + dx + (dx > 0 ? 2 : -2), tipY, t.deep);
    }
    eyes(cx - 5, cy - 2, 6, 4);
    for (let x = cx - spec.rx; x <= cx + spec.rx; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'frond') {
    // A quadruped kit with one fern frond for a tail, so the plant line reads.
    const body = roundBody(cx - 1, cy, spec.rx, spec.ry, 2);
    poly(g, grow(body, cx - 1, cy), INK);
    poly(g, body, t.base);
    poly(g, [[cx - spec.rx + 3, cy - spec.ry + 6], [cx - 3, cy - spec.ry + 1], [cx + 2, cy - spec.ry + 7], [cx - 6, cy - 1]], lighten(t.base, 0.2));
    poly(g, [[cx + 3, cy + 3], [cx + spec.rx - 2, cy - 3], [cx + spec.rx - 3, cy + spec.ry - 5], [cx + 3, cy + spec.ry - 1]], t.dark);
    ellipse(g, cx - 2, cy + spec.ry - 6, 8, 4, pale);
    // Ears, two short inked triangles.
    for (const [ex2, dir] of [[cx - 9, -1], [cx - 2, 1]] as [number, number][]) {
      poly(g, [[ex2, cy - spec.ry + 2], [ex2 + 2 * dir, cy - spec.ry - 5], [ex2 + 6 * dir, cy - spec.ry + 3]], t.base);
      thickLine(g, ex2, cy - spec.ry + 2, ex2 + 2 * dir, cy - spec.ry - 5, 1, INK);
      thickLine(g, ex2 + 2 * dir, cy - spec.ry - 5, ex2 + 6 * dir, cy - spec.ry + 3, 1, INK);
    }
    // The frond tail: a stalk with three leaflets.
    thickLine(g, cx + spec.rx - 2, cy + 2, cx + spec.rx + 6, cy - 6, 1, INK);
    for (const [fx, w] of [[0.4, 3], [0.7, 3], [1, 2]] as [number, number][]) {
      const lx = cx + spec.rx - 2 + Math.round(fx * 8);
      const ly = cy + 2 - Math.round(fx * 8);
      ellipse(g, lx + w, ly - 1, w, 2, accent);
    }
    eyes(cx - 6, cy - 2, 6, 4);
    feet(ground, -10, 3, 7);
    return;
  }

  const body = spec.kind === 'mound' ? roundBody(cx, cy, spec.rx, spec.ry, 4) : roundBody(cx, cy, spec.rx, spec.ry, 2);
  poly(g, grow(body, cx, cy), INK);
  poly(g, body, t.base);

  // The same four tones every route creature gets: pale upper left, dark lower right, deep at the base.
  poly(g, [[cx - spec.rx + 4, cy - spec.ry + 5], [cx - 2, cy - spec.ry], [cx + 4, cy - spec.ry + 6], [cx - 6, cy - 2]], lighten(t.base, 0.22));
  poly(g, [[cx + 3, cy + 2], [cx + spec.rx - 1, cy - 4], [cx + spec.rx - 1, cy + spec.ry - 5], [cx + 4, cy + spec.ry - 1]], t.dark);
  poly(g, [[cx - spec.rx + 4, cy + spec.ry - 4], [cx + spec.rx - 3, cy + spec.ry - 5], [cx + spec.rx - 6, cy + spec.ry], [cx - spec.rx + 6, cy + spec.ry]], t.deep);

  if (spec.kind === 'cap') {
    // Creepcap is a mushroom and nothing else: a tall stalk you can see the whole height of, a cap that
    // overhangs the stalk on both sides, and gills fanning under the rim. Mossip keeps the mound.
    const sw = 5;
    const stemTop = cy + 2;
    const stemBottom = ground - 4;
    rect(g, cx - sw, stemTop, sw * 2, stemBottom - stemTop, pale);
    rect(g, cx - sw, stemTop, 1, stemBottom - stemTop, INK);
    rect(g, cx + sw - 1, stemTop, 1, stemBottom - stemTop, mix(pale, '#6a5a44', 0.4));
    // A pale ring on the stalk, so the height reads.
    rect(g, cx - sw - 1, stemTop + 4, sw * 2 + 2, 2, mix(pale, t.base, 0.3));
    // The cap: wider than the stalk by nine each side, with a hard flat underside.
    const cw = spec.rx + 9;
    const ch = spec.ry + 3;
    const capPts: [number, number][] = [];
    for (let i = 0; i <= 18; i++) {
      const th = Math.PI + (i / 18) * Math.PI;
      capPts.push([Math.round(cx + Math.cos(th) * cw), Math.round(stemTop - 3 + Math.sin(th) * ch)]);
    }
    capPts.push([cx + cw, stemTop + 1], [cx - cw, stemTop + 1]);
    // Gills first, so they sit under the rim and the cap closes over them.
    for (let i = -7; i <= 7; i++) {
      const gx = cx + i * 2;
      if (Math.abs(i) > 1) thickLine(g, gx, stemTop - 1, Math.round(cx + i * 1.2), stemTop + 4, 1, mix(pale, t.deep, 0.35));
    }
    rect(g, cx - cw + 2, stemTop + 1, cw * 2 - 4, 1, mix(INK, t.deep, 0.3));
    poly(g, grow(capPts, cx, stemTop - 2), INK);
    poly(g, capPts, t.base);
    // The overhang: the cap edge comes out past the stalk with its own hard edge on both sides.
    poly(g, [[cx - cw + 2, stemTop - 4], [cx - 4, stemTop - ch - 2], [cx + 2, stemTop - 4]], lighten(t.base, 0.26));
    poly(g, [[cx + 3, stemTop - 3], [cx + cw - 2, stemTop - 2], [cx + cw - 3, stemTop + 1], [cx + 3, stemTop]], t.dark);
    for (const [sx, sy, r] of [[-9, -9, 2], [0, -12, 2], [9, -8, 1]] as [number, number, number][]) {
      ellipse(g, cx + sx, stemTop + sy, r, r - 1, accent);
    }
    // Small feet at the foot of the stalk, so it stands.
    rect(g, cx - 7, ground - 4, 5, 3, t.deep);
    rect(g, cx + 2, ground - 4, 5, 3, t.deep);
    rect(g, cx - 7, ground - 2, 5, 1, INK);
    rect(g, cx + 2, ground - 2, 5, 1, INK);
    eyes(cx - 4, stemTop + 8, 4, 3);
    for (let x = cx - cw - 2; x <= cx + cw + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'bird' || spec.kind === 'puff' || spec.kind === 'flower') {
    // A wing on the near side, the family's pale ruff, and the feather or petal accent on the crown.
    poly(g, [[cx + 1, cy + 2], [cx + spec.rx - 1, cy - 3], [cx + spec.rx - 2, cy + spec.ry - 6], [cx + 2, cy + spec.ry - 5]], t.dark);
    thickLine(g, cx + 4, cy + 4, cx + spec.rx - 4, cy + 6, 1, INK);
  }

  if (spec.kind === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (1.08 + (i / 5) * 0.84);
      const px = Math.round(cx + Math.cos(a) * (spec.rx - 1));
      const py = Math.round(cy + Math.sin(a) * (spec.ry - 1));
      ellipse(g, px, py, 4, 3, accent);
      thickLine(g, px - 2, py - 3, px + 2, py - 3, 1, INK);
    }
    ellipse(g, cx - 1, cy - spec.ry + 1, 4, 3, mix(accent, '#d8b24a', 0.5));
  }

  if (spec.kind === 'puff') {
    // Fluffin is a bird, built as one: a round head held above the body on a short neck, a hard beak in
    // the accent, two legs with feet, and a folded wing. Sootling has no head and no limbs.
    const headY = cy - spec.ry - 1;
    const hx = cx + 4;
    // The neck, then the head over it.
    rect(g, cx - 2, headY + 5, 9, 10, t.base);
    rect(g, cx + 5, headY + 5, 2, 10, t.dark);
    rect(g, cx - 2, headY + 5, 1, 10, INK);
    const head = roundBody(hx, headY, 9, 8, 1);
    poly(g, grow(head, hx, headY), INK);
    poly(g, head, lighten(t.base, 0.12));
    poly(g, [[hx - 6, headY - 3], [hx, headY - 7], [hx + 5, headY - 2], [hx - 2, headY + 1]], lighten(t.base, 0.3));
    poly(g, [[hx + 4, headY + 1], [hx + 9, headY + 3], [hx + 4, headY + 7]], t.dark);
    // The beak: a hard wedge that sticks out past the head, so the silhouette says bird.
    const bx = hx + 8;
    poly(g, [[bx, headY + 1], [bx + 8, headY + 3], [bx, headY + 6]], accent);
    thickLine(g, bx, headY + 1, bx + 8, headY + 3, 1, INK);
    thickLine(g, bx + 8, headY + 3, bx, headY + 6, 1, INK);
    thickLine(g, bx, headY + 1, bx, headY + 6, 1, INK);
    // A folded wing on the near side.
    poly(g, [[cx - 6, cy + 1], [cx + 5, cy - 2], [cx + 4, cy + 9], [cx - 7, cy + 8]], t.dark);
    thickLine(g, cx - 6, cy + 1, cx + 5, cy - 2, 1, INK);
    thickLine(g, cx + 5, cy - 2, cx + 4, cy + 9, 1, INK);
    thickLine(g, cx - 7, cy + 8, cx + 4, cy + 9, 1, INK);
    // Two legs, inked, with flat feet on the ground line.
    for (const lx of [-7, 3]) {
      rect(g, cx + lx, cy + spec.ry - 3, 3, ground - cy - spec.ry + 2, INK);
      rect(g, cx + lx + 1, cy + spec.ry - 3, 1, ground - cy - spec.ry + 1, t.dark);
      rect(g, cx + lx - 2, ground - 1, 7, 1, INK);
    }
    eyes(hx - 2, headY + 1, 4, 3);
    for (let x = cx - spec.rx - 2; x <= cx + spec.rx + 2; x++) put(g, x, ground, mix(INK, '#120f0c', 0.5));
    return;
  }

  if (spec.kind === 'bird') {
    // Beak, crest and a tail feather in the accent, the three reads that say "bird" at 1x.
    const bx = cx + spec.rx - 3;
    poly(g, [[bx, cy - 1], [bx + 9, cy + 2], [bx, cy + 5]], accent);
    thickLine(g, bx, cy - 1, bx + 9, cy + 2, 1, INK);
    thickLine(g, bx + 9, cy + 2, bx, cy + 5, 1, INK);
    poly(g, [[cx - 9, cy - spec.ry + 2], [cx - 6, cy - spec.ry - 5], [cx - 1, cy - spec.ry + 1]], accent);
    thickLine(g, cx - 9, cy - spec.ry + 2, cx - 6, cy - spec.ry - 5, 1, INK);
    thickLine(g, cx - 6, cy - spec.ry - 5, cx - 1, cy - spec.ry + 1, 1, INK);
    // A long tail: two feathers reaching back past the body, the slim bird's read.
    for (const [dy, len] of [[0, 14], [4, 11]] as [number, number][]) {
      const tx = cx - spec.rx + 2;
      const ty = cy + 4 + dy;
      thickLine(g, tx, ty, tx - len, ty - 4 + dy, 2, accent);
      thickLine(g, tx, ty, tx - len, ty - 4 + dy, 1, INK);
      put(g, tx - len, ty - 4 + dy, lighten(accent, 0.3));
    }
  }

  if (spec.kind === 'kit') {
    // Ears and a tail, so a round body reads as a small quadruped.
    // Long ears, angled out, so the round body loses its circle: the pair with Thistlewick's ball.
    for (const [bx, dir] of [[cx - 8, -1], [cx + 5, 1]] as [number, number][]) {
      poly(g, [[bx, cy - spec.ry + 4], [bx + 7 * dir, cy - spec.ry - 11], [bx + 10 * dir, cy - spec.ry + 2]], t.base);
      thickLine(g, bx, cy - spec.ry + 4, bx + 7 * dir, cy - spec.ry - 11, 1, INK);
      thickLine(g, bx + 7 * dir, cy - spec.ry - 11, bx + 10 * dir, cy - spec.ry + 2, 1, INK);
      poly(g, [[bx + 3 * dir, cy - spec.ry - 1], [bx + 7 * dir, cy - spec.ry - 9], [bx + 8 * dir, cy - spec.ry + 1]], accent);
    }
    // The spark: one bright bolt off the crown, the species read.
    thickLine(g, cx - 1, cy - spec.ry - 13, cx + 4, cy - spec.ry - 17, 1, accent);
    thickLine(g, cx + 4, cy - spec.ry - 17, cx + 2, cy - spec.ry - 21, 1, accent);
    // The bolt tail: two hard zigzags in the accent, the species mark.
    const tx = cx + spec.rx - 1;
    const ty = cy + 4;
    const zig: [number, number][] = [[tx, ty], [tx + 7, ty - 6], [tx + 4, ty - 6], [tx + 9, ty - 13], [tx + 3, ty - 9], [tx + 5, ty - 5], [tx, ty + 1]];
    poly(g, zig, accent);
    for (let i = 1; i < zig.length - 1; i++) thickLine(g, zig[i][0], zig[i][1], zig[i + 1][0], zig[i + 1][1], 1, INK);
  }

  if (spec.kind === 'mound') {
    // Moss: three dots of the accent on the crown and a damp band at the base.
    // A crown of moss that sits up on the body, so Mossip is soft and clearly domed.
    const crown = roundBody(cx - 1, cy - spec.ry + 2, spec.rx - 5, 6, 1);
    poly(g, grow(crown, cx - 1, cy - spec.ry + 2), INK);
    poly(g, crown, accent);
    poly(g, [[cx - spec.rx + 7, cy - spec.ry + 1], [cx - 5, cy - spec.ry - 3], [cx - 1, cy - spec.ry + 1]], lighten(accent, 0.3));
    for (const [dx, dy] of [[-6, -2], [1, -4], [6, -1]] as [number, number][]) {
      put(g, cx + dx, cy - spec.ry + dy, t.deep);
    }
    rect(g, cx - spec.rx + 5, cy + spec.ry - 3, spec.rx * 2 - 11, 2, mix(t.deep, '#2a3a2a', 0.4));
  }

  // The belly, with the cel edge, wherever the species has one.
  if (spec.kind !== 'mound' || spec.belly) {
    const b = spec.belly ?? { x: cx - 2, y: cy + spec.ry - 7, rx: 9, ry: 5, col: pale, edge: mix(pale, '#6a5a44', 0.35) };
    ellipse(g, b.x, b.y, b.rx, b.ry, b.col);
    rect(g, b.x - b.rx + 1, b.y - 1, b.rx * 2 - 3, 1, b.edge);
  }

  if (spec.mark === 'dots') {
    put(g, cx + 1, cy + spec.ry - 8, accent);
    put(g, cx + 2, cy + spec.ry - 8, accent);
  }

  eyes(cx - 6, cy - 3, 6, 4);
  feet(ground, -spec.rx + 5, spec.rx - 9, 8);
}

/**
 * Emberling, hand drawn - 0.76.65.
 *
 * The same construction as Spriglet, so the starters read as one family: one round body grown a pixel
 * for the ink outline, fill two pixels inside, four tones of one red with the shadow to the lower right,
 * a warm cream belly with a cel edge, and one bright flame on the crown as the accent.
 */
function emberlingHand(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 12 + bob;
  const t = heroTones(p, 'Emberling');
  const red = t.base;
  const shade = t.dark;
  const deep = t.deep;
  const pale = lighten(p.belly, 0.08);
  const flame = t.hi;
  const cx = 42;
  const cy = top + 24;

  const body = roundBody(cx, cy, 16, 17, 2);
  poly(g, grow(body, cx, cy), INK);
  poly(g, body, red);

  // Four tones: shade crescent lower right, pale band upper left, deep base.
  poly(g, [[cx + 3, cy + 5], [cx + 15, cy - 1], [cx + 15, cy + 10], [cx + 5, cy + 15]], shade);
  poly(g, [[cx - 12, cy - 7], [cx - 4, cy - 14], [cx + 2, cy - 9], [cx - 8, cy - 3]], lighten(red, 0.2));
  poly(g, [[cx - 12, cy + 13], [cx + 13, cy + 12], [cx + 10, cy + 16], [cx - 10, cy + 16]], deep);

  // Belly: warm cream, one cel edge, and a single ember inside it.
  ellipse(g, cx - 2, cy + 10, 10, 6, pale);
  rect(g, cx - 11, cy + 10, 20, 1, mix(pale, '#7a5a3a', 0.4));
  put(g, cx - 3, cy + 12, flame);
  put(g, cx - 2, cy + 12, lighten(flame, 0.4));

  // The flame crown: three tongues, the middle one tallest, the accent colour.
  const tongue = (bx: number, by: number, w: number, h: number): void => {
    poly(g, [[bx - w, by], [bx - w + 1, by - h * 0.55], [bx, by - h], [bx + w - 1, by - h * 0.5], [bx + w, by + 1]], flame);
    thickLine(g, bx - w, by, bx, by - h, 1, INK);
    thickLine(g, bx, by - h, bx + w, by + 1, 1, INK);
    thickLine(g, bx, by - h, bx, by - 1, 1, lighten(flame, 0.45));
  };
  tongue(cx - 6, cy - 14, 4, 8);
  tongue(cx + 1, cy - 15, 5, 13);
  tongue(cx + 8, cy - 13, 3, 7);

  // The face: big eye, smaller far eye, brows, smile.
  const ex = cx - 5;
  const ey = cy - 2;
  battlerEye(g, ex, ey, 7, 'round', EYE_W, INK, mood);
  battlerEye(g, ex + 12, ey + 1, 4, 'round', EYE_W, INK, mood);
  thickLine(g, ex - 8, ey - 9, ex - 1, ey - 10, 1, INK);
  thickLine(g, ex + 7, ey - 8, ex + 14, ey - 7, 1, INK);
  put(g, ex + 2, ey + 10, INK);
  put(g, ex + 3, ey + 11, INK);
  put(g, ex + 4, ey + 10, INK);

  // Feet: two stubs, offset, each with ink under it.
  rect(g, cx - 12, ground - 4, 9, 4, shade);
  rect(g, cx - 12, ground - 1, 9, 1, INK);
  rect(g, cx + 3, ground - 3, 9, 3, shade);
  rect(g, cx + 3, ground - 1, 9, 1, INK);
  for (let x = cx - 22; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#1a1410', 0.5));
}

/**
 * Finlet, hand drawn - 0.76.65.
 *
 * Same construction again: one round blue body, grown a pixel for ink, four tones with the shadow lower
 * right, a pale cream belly with a cel edge, and the accent on the one feature that carries the species
 * - the fan tail and the dorsal fin.
 */
function finletHand(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 12 + bob;
  const t = heroTones(p, 'Finlet');
  const blue = t.base;
  const shade = t.dark;
  const deep = t.deep;
  const pale = lighten(p.belly, 0.08);
  const fin = t.hi;
  const cx = 44;
  const cy = top + 24;

  // Tail first, so the body's ink overlaps it and they read as one shape.
  poly(g, [[cx + 12, cy + 2], [cx + 26, cy - 8], [cx + 24, cy + 1], [cx + 27, cy + 8], [cx + 12, cy + 8]], fin);
  thickLine(g, cx + 12, cy + 2, cx + 26, cy - 8, 1, INK);
  thickLine(g, cx + 26, cy - 8, cx + 24, cy + 1, 1, INK);
  thickLine(g, cx + 24, cy + 1, cx + 27, cy + 8, 1, INK);
  thickLine(g, cx + 27, cy + 8, cx + 12, cy + 8, 1, INK);
  // Dorsal fin, one accent wedge on the crown.
  poly(g, [[cx - 6, cy - 15], [cx + 2, cy - 24], [cx + 8, cy - 14]], fin);
  thickLine(g, cx - 6, cy - 15, cx + 2, cy - 24, 1, INK);
  thickLine(g, cx + 2, cy - 24, cx + 8, cy - 14, 1, INK);

  const body = roundBody(cx, cy, 15, 17, 3);
  poly(g, grow(body, cx, cy), INK);
  poly(g, body, blue);

  poly(g, [[cx + 3, cy + 5], [cx + 14, cy - 1], [cx + 14, cy + 10], [cx + 4, cy + 15]], shade);
  poly(g, [[cx - 11, cy - 8], [cx - 4, cy - 15], [cx + 2, cy - 10], [cx - 7, cy - 3]], lighten(blue, 0.2));
  poly(g, [[cx - 11, cy + 13], [cx + 12, cy + 12], [cx + 9, cy + 16], [cx - 9, cy + 16]], deep);

  ellipse(g, cx - 2, cy + 10, 10, 6, pale);
  rect(g, cx - 11, cy + 10, 20, 1, mix(pale, '#4a6a7a', 0.35));
  // Gill line, two short strokes, the species mark.
  thickLine(g, cx - 11, cy - 2, cx - 8, cy + 4, 1, shade);
  thickLine(g, cx - 9, cy + 1, cx - 6, cy + 7, 1, shade);

  const ex = cx - 5;
  const ey = cy - 2;
  battlerEye(g, ex, ey, 6, 'round', EYE_W, INK, mood);
  battlerEye(g, ex + 11, ey + 1, 4, 'round', EYE_W, INK, mood);
  thickLine(g, ex - 7, ey - 9, ex - 1, ey - 10, 1, INK);
  thickLine(g, ex + 6, ey - 8, ex + 13, ey - 7, 1, INK);
  put(g, ex + 2, ey + 9, INK);
  put(g, ex + 3, ey + 10, INK);
  put(g, ex + 4, ey + 9, INK);

  // Pectoral fins as the two lower shapes, offset so the pose is not symmetric.
  poly(g, [[cx - 10, cy + 8], [cx - 3, cy + 16], [cx - 12, cy + 15]], fin);
  thickLine(g, cx - 10, cy + 8, cx - 12, cy + 15, 1, INK);
  poly(g, [[cx + 6, cy + 10], [cx + 12, cy + 15], [cx + 4, cy + 15]], fin);
  thickLine(g, cx + 6, cy + 10, cx + 12, cy + 15, 1, INK);
  for (let x = cx - 20; x <= cx + 12; x++) put(g, x, ground, mix(INK, '#101a22', 0.5));
}

/**
 * Spriglet, hand drawn - 0.76.64.
 *
 * Not a Retromon or Willibab body: no fox, no hound, no traced outline. It is a seed with a leaf
 * sprout, built from three shapes that read at 1x - a fat round body, two leaf ears, and one big eye.
 *
 * Chunk and weight follow the house and tree tiles: the silhouette is drawn as a single ink pass and
 * then filled two pixels inside it, so the outline is the same weight as a building's, and the shadow
 * falls to the lower right the way every tile's does. Four tones of one green, a cream belly, an amber
 * seed on the leaf.
 */
function sprigletHand(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 10 + bob;
  const t = heroTones(p, 'Spriglet');
  const green = t.base;
  const shade = t.dark;
  const deep = t.deep;
  const pale = lighten(p.belly, 0.1);
  const amber = t.hi;
  const cx = 40;
  const cy = top + 26;

  // One ink pass under everything, so the outline is as bold as a house's.
  const ink = (draw: () => void) => {
    const before = new Set<string>();
    void before;
    draw();
  };
  void ink;

  // --- silhouette: a fat seed, wider at the base, with two leaf ears on the crown -------------
  const body: [number, number][] = [];
  for (let a = 0; a <= 36; a++) {
    const th = (a / 36) * Math.PI * 2;
    // A seed, not a circle: round on top, a little wider and flatter at the bottom.
    const rx = 16 + Math.cos(th) * 2;
    const ry = 18 - Math.sin(th) * 2;
    body.push([Math.round(cx + Math.cos(th) * rx), Math.round(cy + Math.sin(th) * ry)]);
  }
  // The ink shell: the same outline, one pixel larger all round.
  poly(
    g,
    body.map(([x, y]) => [x + Math.sign(x - cx) * 1, y + Math.sign(y - cy) * 1] as [number, number]),
    INK,
  );
  poly(g, body, green);

  // --- four tones: a shade crescent on the lower right, a light band on the upper left ---------
  poly(
    g,
    [
      [cx + 4, cy + 4],
      [cx + 17, cy - 2],
      [cx + 19, cy + 9],
      [cx + 8, cy + 16],
      [cx + 1, cy + 14],
    ],
    shade,
  );
  poly(
    g,
    [
      [cx - 12, cy - 8],
      [cx - 3, cy - 14],
      [cx + 2, cy - 9],
      [cx - 8, cy - 3],
    ],
    lighten(green, 0.18),
  );
  // Base shadow, the contact with the ground.
  poly(
    g,
    [
      [cx - 14, cy + 12],
      [cx + 15, cy + 12],
      [cx + 12, cy + 17],
      [cx - 11, cy + 17],
    ],
    deep,
  );

  // --- belly: one pale cream patch across the lower front -------------------------------------
  ellipse(g, cx - 2, cy + 10, 10, 6, pale);
  rect(g, cx - 11, cy + 10, 20, 1, creamEdge(pale));

  // --- the leaf ears: two pointed leaves, the amber seed between them --------------------------
  const leaf = (bx: number, by: number, dx: number, dy: number, w: number): void => {
    // A leaf: a wide base at the crown, a curve out, a point at the tip. Filled, then inked on both
    // long edges, with a midrib in the shade tone.
    const mx = bx + dx / 2;
    const my = by + dy / 2;
    poly(
      g,
      [
        [bx - w, by],
        [mx - w + 2, my - 1],
        [bx + dx, by + dy],
        [mx + w - 1, my + 3],
        [bx + w, by + 1],
        [mx, my - 3],
      ],
      green,
    );
    thickLine(g, bx - w, by, mx - w + 2, my - 1, 1, INK);
    thickLine(g, mx - w + 2, my - 1, bx + dx, by + dy, 1, INK);
    thickLine(g, bx + dx, by + dy, mx + w - 1, my + 3, 1, INK);
    thickLine(g, mx + w - 1, my + 3, bx + w, by + 1, 1, INK);
    thickLine(g, bx, by, mx, my - 1, 1, shade);
    // One pale vein in the light tone, so the leaf is not a flat chip.
    thickLine(g, bx + 1, by - 1, mx, my - 2, 1, lighten(green, 0.22));
  };
  leaf(cx - 8, cy - 15, -9, -12, 6);
  leaf(cx + 7, cy - 15, 8, -14, 6);
  put(g, cx - 1, cy - 20, amber);
  put(g, cx, cy - 20, amber);
  put(g, cx - 1, cy - 19, lighten(amber, 0.3));

  // --- the face: one big round eye, a smaller far eye, one brow, a small mouth ---------------
  const ex = cx - 5;
  const ey = cy - 2;
  battlerEye(g, ex, ey, 7, 'round', EYE_W, INK, mood);
  battlerEye(g, ex + 13, ey + 1, 4, 'round', EYE_W, INK, mood);
  // One brow, angled the same way for both eyes, so the face reads at 1x.
  thickLine(g, ex - 8, ey - 9, ex - 1, ey - 10, 1, INK);
  thickLine(g, ex + 8, ey - 8, ex + 15, ey - 7, 1, INK);
  // Mouth: a two-pixel smile under the big eye.
  put(g, ex + 1, ey + 10, INK);
  put(g, ex + 2, ey + 11, INK);
  put(g, ex + 3, ey + 10, INK);

  // --- feet: two stubs, ink under each, one forward and one back so it is not symmetric --------
  rect(g, cx - 12, ground - 4, 9, 4, shade);
  rect(g, cx - 12, ground - 1, 9, 1, INK);
  rect(g, cx + 3, ground - 3, 9, 3, shade);
  rect(g, cx + 3, ground - 1, 9, 1, INK);
  // Tail: one small leaf at the back, on the ground.
  poly(
    g,
    [
      [cx - 20, ground - 8],
      [cx - 30, ground - 4],
      [cx - 20, ground - 1],
    ],
    green,
  );
  thickLine(g, cx - 20, ground - 8, cx - 30, ground - 4, 1, INK);
  thickLine(g, cx - 30, ground - 4, cx - 20, ground - 1, 1, INK);
  // Contact shadow: the tiles all cast one, so this one does too.
  for (let x = cx - 24; x <= cx + 14; x++) put(g, x, ground, mix(INK, '#1a2416', 0.5));
}

/** A slightly darker edge under the belly patch, so the pale area has a cel step, not a fade. */
function creamEdge(c: string): string {
  return mix(c, '#7a6a4a', 0.35);
}

/**
 * The battler eye, 0.76.60.
 *
 * The target sheet's biggest flaw is one eye shape on nearly every creature. Four shapes are defined
 * here and each Verdant family takes a different one: `round` for the blobs, `slit` for the quads,
 * `dot` for the bipeds, `hollow` for the serpents. The eye is bigger than the old one on stage 1.
 */
function battlerEye(
  g: Grid,
  x: number,
  y: number,
  r: number,
  shape: 'round' | 'slit' | 'dot' | 'hollow',
  white: string,
  ink: string,
  mood: CreatureMood,
): void {
  if (mood === 'hurt' && shape !== 'dot') {
    // A shut eye is a lid line with one lash, whatever the shape.
    thickLine(g, x - r, y, x + r, y, 1, ink);
    put(g, x + r - 1, y - 1, ink);
    return;
  }
  if (shape === 'dot') {
    ellipse(g, x, y, r - 1, r - 1, ink);
    put(g, x - 1, y - 1, white);
    if (r >= 3) put(g, x - 2, y - 2, white);
    return;
  }
  if (shape === 'hollow') {
    // A ring: the body colour shows through the middle, so the eye reads as a socket.
    ellipse(g, x, y, r, r, ink);
    ellipse(g, x, y, r - 1, r - 1, white);
    ellipse(g, x, y, r - 2, r - 2, mix(white, ink, 0.35));
    put(g, x - r + 1, y - r + 1, lighten(white, 0.6));
    return;
  }
  if (shape === 'slit') {
    ellipse(g, x, y, r, r - 1, white);
    rect(g, x, y - r + 2, 1, 2 * (r - 1) - 3, ink);
    put(g, x - r + 1, y - r + 2, lighten(white, 0.7));
    return;
  }
  ellipse(g, x, y, r, r, white);
  ellipse(g, x + 1, y, Math.max(1, r - 2), Math.max(1, r - 2), ink);
  put(g, x - r + 1, y - r + 1, lighten(white, 0.7));
}

/**
 * Spriglet as a battler, 0.76.60: a fox caught in the first frame of a pounce.
 *
 * The silhouette is one crouched fox: tail up and back, shoulders low, both front paws reaching
 * forward, hind legs gathered under the hips. Nothing is standing square. One green carries it, the
 * cream belly is the second colour and the amber seed husk is the accent. The eye is a slit, because
 * the quad family is a hunter.
 */
function sprigletBattler(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 8 + bob;
  const t = heroTones(p, 'Spriglet');
  const green = t.base;
  const shade = t.dark;
  const deep = t.deep;
  const cream = lighten(p.belly, 0.18);
  const amber = t.hi;
  // Tail: up and back, a plume taller than the body is long, tipped with cream.
  poly(g, [[16, ground - 12], [6, top + 6], [12, top - 2], [22, top + 4], [26, top + 14]], shade);
  poly(g, [[14, top + 10], [10, top + 2], [16, top + 1], [20, top + 8]], cream);
  // Body: low and long, chest under the jaw, hips high, belly line a hard cel step.
  poly(g, [[14, ground - 14], [20, top + 20], [34, top + 16], [50, top + 22], [56, ground - 20], [46, ground - 12], [28, ground - 12]], green);
  poly(g, [[22, ground - 13], [38, ground - 15], [52, ground - 19], [48, ground - 11], [28, ground - 11]], cream);
  poly(g, [[20, top + 20], [34, top + 16], [50, top + 22], [44, top + 26], [26, top + 27]], shade);
  // Head: forward and low, ears pinned back, muzzle reaching. Kept inside x=80 so the cell edge never
  // cuts the face - the first build lost the nose to the border.
  ellipse(g, 50, top + 20, 11, 10, green);
  poly(g, [[52, top + 26], [64, top + 30], [62, top + 36], [50, top + 34]], green);
  poly(g, [[42, top + 12], [34, top + 3], [46, top + 6]], shade);
  poly(g, [[52, top + 10], [48, top + 2], [58, top + 8]], shade);
  poly(g, [[51, top + 34], [64, top + 33], [60, top + 37]], cream);
  put(g, 64, top + 30, INK);
  rect(g, 52, top + 36, 6, 1, INK);
  battlerEye(g, 47, top + 18, 4, 'slit', EYE_W, INK, mood);
  battlerEye(g, 56, top + 20, 3, 'slit', EYE_W, INK, mood);
  // The species feature: the split seed husk on the shoulder, and the amber collar tick.
  poly(g, [[30, top + 18], [34, top + 10], [40, top + 17], [35, top + 22]], amber);
  thickLine(g, 30, top + 18, 40, top + 17, 1, deep);
  // Front paws reaching forward, hind legs gathered, tail of ink between them.
  poly(g, [[54, ground - 16], [62, ground - 18], [66, ground - 8], [58, ground - 8]], green);
  poly(g, [[60, ground - 8], [68, ground - 8], [68, ground - 4], [59, ground - 4]], shade);
  poly(g, [[16, ground - 16], [26, ground - 18], [30, ground - 6], [18, ground - 6]], green);
  rect(g, 16, ground - 6, 14, 2, INK);
  rect(g, 56, ground - 6, 13, 2, INK);
}

/**
 * Mossip as a battler, 0.76.60: a mossy blob leaning forward with one arm out, mid-reach.
 *
 * Round family, so the eye is round and the largest in the Verdant set. The cap is the saturated
 * green, the body under it is the pale belly colour, the spore stalk is the accent.
 */
function mossipBattler(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 14 + bob;
  const t = heroTones(p, 'Spriglet');
  const cap = t.base;
  const shade = t.dark;
  const body = lighten(p.belly, 0.1);
  const accent = t.hi;
  const deep = (c: string) => mix(c, INK, 0.3);
  // Body: one pear, leaning right, with a flat seat on the ground.
  ellipse(g, 44, top + 26, 20, 17, body);
  poly(g, [[26, ground - 8], [62, ground - 10], [60, ground - 1], [28, ground - 1]], deep(shade));
  // Cap: a wide mossy dome over the left of the head, its edge a hard step.
  ellipse(g, 40, top + 8, 22, 10, cap);
  poly(g, [[18, top + 8], [62, top + 6], [58, top + 16], [22, top + 18]], shade);
  poly(g, [[20, top + 4], [34, top - 2], [44, top + 4]], lighten(cap, 0.2));
  // Reaching arm on the right, the pose that says what it does.
  poly(g, [[60, top + 22], [74, top + 16], [78, top + 22], [62, top + 30]], body);
  ellipse(g, 78, top + 20, 4, 4, body);
  // Face: one big round eye, a small mouth, the spore stalk as the accent.
  battlerEye(g, 50, top + 18, 6, 'round', EYE_W, INK, mood);
  rect(g, 46, top + 30, 6, 1, INK);
  poly(g, [[30, top + 2], [33, top - 6], [37, top + 1]], accent);
  ellipse(g, 35, top - 7, 3, 2, accent);
  // Feet: two short stubs with ink between them.
  rect(g, 30, ground - 5, 8, 5, shade);
  rect(g, 44, ground - 5, 8, 5, shade);
  rect(g, 38, ground - 5, 6, 5, INK);
}

/**
 * Acorny as a battler, 0.76.60: an acorn standing tall on stub legs, one fist up, mid-shout.
 *
 * Biped family, so the eye is a dot. The cap is the green, the nut is the cream belly, the leaf is the
 * accent.
 */
function acornyBattler(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 6 + bob;
  const t = heroTones(p, 'Spriglet');
  const cap = t.base;
  const shade = t.dark;
  const nut = lighten(p.belly, 0.2);
  const accent = t.hi;
  // Nut body: wide at the shoulders, tapering to a point at the base.
  poly(g, [[34, top + 12], [50, top + 12], [56, top + 30], [50, ground - 8], [44, ground - 2], [36, ground - 8], [30, top + 30]], nut);
  poly(g, [[30, top + 26], [34, top + 34], [40, ground - 8], [34, top + 30]], shade);
  // Cap: a broad beret that overhangs the nut on both sides, its edge a hard step.
  ellipse(g, 43, top + 10, 18, 8, cap);
  poly(g, [[26, top + 10], [60, top + 8], [58, top + 15], [28, top + 16]], shade);
  poly(g, [[32, top + 5], [42, top - 1], [52, top + 5]], lighten(cap, 0.22));
  // The stalk: one accent sprout, the species mark.
  poly(g, [[44, top + 2], [46, top - 7], [50, top + 1]], accent);
  ellipse(g, 47, top - 8, 3, 2, accent);
  // Faces: two dot eyes, wide, and a shouting mouth.
  battlerEye(g, 37, top + 22, 3, 'dot', EYE_W, INK, mood);
  battlerEye(g, 49, top + 22, 3, 'dot', EYE_W, INK, mood);
  poly(g, [[40, top + 30], [46, top + 30], [44, top + 34]], INK);
  // One fist up on the left, the other arm down, so nothing is symmetrical.
  poly(g, [[30, top + 24], [22, top + 14], [18, top + 18], [26, top + 30]], nut);
  ellipse(g, 19, top + 14, 5, 4, nut);
  poly(g, [[54, top + 26], [62, top + 32], [60, top + 38], [52, top + 34]], nut);
  // Legs: short, with ink between them.
  rect(g, 34, ground - 8, 7, 8, shade);
  rect(g, 45, ground - 8, 7, 8, shade);
  rect(g, 41, ground - 8, 4, 8, INK);
  rect(g, 32, ground - 2, 10, 2, INK);
  rect(g, 44, ground - 2, 10, 2, INK);
}

/**
 * Vinesque as a battler, 0.76.60: a vine serpent rearing, head high and back, the body an S.
 *
 * Serpent family, so the eye is hollow. The coils are the green, the belly is the pale under-scale,
 * the tendril tips are the accent.
 */
function vinesqueBattler(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 6 + bob;
  const t = heroTones(p, 'Spriglet');
  const vine = t.base;
  const shade = t.dark;
  const belly = lighten(p.belly, 0.16);
  const accent = t.hi;
  // Coils: two stacked loops, the base one sitting flat on the ground.
  ellipse(g, 34, ground - 9, 24, 8, shade);
  ellipse(g, 32, ground - 18, 19, 7, vine);
  ellipse(g, 30, ground - 26, 14, 6, shade);
  // Neck: an S rising to the right, then the head thrown back.
  poly(g, [[30, ground - 26], [40, ground - 30], [48, top + 20], [40, top + 16], [34, ground - 32]], vine);
  // Head: one wedge with a hood, jaw open.
  poly(g, [[36, top + 20], [44, top + 2], [58, top + 4], [62, top + 14], [56, top + 24], [40, top + 28]], vine);
  poly(g, [[44, top + 2], [58, top + 4], [52, top + 10], [42, top + 12]], shade);
  poly(g, [[54, top + 16], [64, top + 20], [56, top + 24]], shade);
  poly(g, [[55, top + 20], [62, top + 24], [55, top + 25]], INK);
  // Belly scales under the jaw and down the neck.
  poly(g, [[46, top + 22], [56, top + 20], [52, top + 26], [44, top + 26]], belly);
  // Hollow eye, ringed with the pale scale colour.
  battlerEye(g, 48, top + 12, 4, 'hollow', lighten(belly, 0.4), INK, mood);
  // Tendrils: two accent tips, the species mark, flicked back off the hood.
  for (const [x, y, dx, dy] of [[42, top + 4, -7, -5], [50, top + 2, -4, -8]] as [number, number, number, number][]) {
    thickLine(g, x, y, x + dx, y + dy, 1, shade);
    put(g, x + dx, y + dy, accent);
    put(g, x + dx, y + dy - 1, accent);
  }
}

/**
 * Emberling on the Firehound base: a standing hound, head high with two big ears, a deep chest,
 * straight front legs, bent hind legs, the tail up behind. Our species: the badger mask and a coal
 * seam in the chest.
 */
function emberlingHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 6 + bob;
  const t = heroTones(p, 'Emberling');
  const fur = t.base;
  const shade = t.dark;
  const pale = t.light;
  const white = EYE_W;
  const accent = t.hi;
  const edge = INK;
  // Hound body: the chest drops below the front legs, the belly rises to the hind leg.
  poly(g, [[10, ground - 1], [10, top + 28], [16, top + 20], [26, top + 18], [34, top + 22], [41, top + 30], [42, ground - 3], [36, ground - 3], [32, ground - 8], [22, ground - 9], [16, ground - 5], [13, ground - 1]], fur);
  // Tail up behind, a thick wedge, not a stick.
  poly(g, [[12, top + 28], [2, top + 18], [5, top + 9], [13, top + 13], [18, top + 24]], fur);
  // Neck: the head sits on the chest, joined by a wedge, not floating above it.
  poly(g, [[34, top + 24], [40, top + 16], [48, top + 18], [50, top + 28], [38, top + 32]], fur);
  // Head high on the neck, muzzle forward, two big ears.
  ellipse(g, 44, top + 16, 11, 10, fur);
  poly(g, [[50, top + 16], [59, top + 21], [57, top + 26], [48, top + 25]], fur);
  poly(g, [[35, top + 8], [35, top - 1], [42, top + 7]], fur);
  poly(g, [[46, top + 7], [51, top - 1], [53, top + 9]], fur);
  poly(g, [[37, top + 4], [35, top - 1], [40, top + 4]], accent);
  poly(g, [[49, top + 4], [51, top - 1], [52, top + 5]], accent);
  // The badger face: pale stripe between two dark masks, an eye in each mask.
  poly(g, [[38, top + 10], [44, top + 6], [51, top + 11], [58, top + 20], [55, top + 23], [47, top + 17], [40, top + 17]], pale);
  poly(g, [[34, top + 9], [39, top + 6], [41, top + 14], [35, top + 15]], shade);
  poly(g, [[46, top + 7], [51, top + 10], [51, top + 16], [45, top + 13]], shade);
  heroEye(g, 38, top + 11, 3, white, shade, mood);
  heroEye(g, 48, top + 12, 3, white, shade, mood);
  rect(g, 57, top + 20, 4, 2, INK);
  rect(g, 51, top + 23, 6, 3, INK);
  put(g, 53, top + 23, pale);
  // Coal seam in the chest: one dark crack with a single ember inside it.
  thickLine(g, 22, top + 24, 26, top + 34, 1, INK);
  put(g, 24, top + 29, accent);
  put(g, 24, top + 28, lighten(accent, 0.45));
  // Front legs straight with a gap, hind leg bent with a knee.
  poly(g, [[33, ground - 16], [37, ground - 16], [38, ground - 1], [32, ground - 1]], fur);
  poly(g, [[39, ground - 16], [43, ground - 16], [44, ground - 1], [38, ground - 1]], fur);
  rect(g, 38, ground - 15, 1, 14, INK);
  poly(g, [[11, ground - 14], [19, ground - 16], [22, ground - 8], [17, ground - 1], [11, ground - 1]], fur);
  put(g, 21, ground - 9, pale);
  for (const x of [33, 36, 40, 43]) put(g, x, ground - 2, shade);
  rect(g, 10, ground - 1, 35, 1, edge);
}

/**
 * Finlet on the Fish base: a big head with a huge eye, a body that tapers to a fan tail, a dorsal
 * fin and a pectoral fin. Our species: the river-runner's pale belly band and the gill line.
 */
function finletHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 20 + bob;
  const back = mix(p.body, p.dark, 0.2);
  const flank = lighten(p.body, 0.25);
  const belly = lighten(p.belly, 0.25);
  const white = lighten(p.belly, 0.62);
  const edge = INK;
  // Body: deep at the head, tapering to the tail root.
  poly(g, [[8, top + 16], [14, top + 6], [28, top + 2], [40, top + 6], [46, top + 14], [40, top + 24], [26, top + 26], [14, top + 24]], back);
  poly(g, [[14, top + 14], [26, top + 8], [38, top + 10], [42, top + 14], [30, top + 18], [16, top + 18]], flank);
  poly(g, [[16, top + 22], [30, top + 18], [40, top + 18], [36, top + 24], [24, top + 26]], belly);
  // Fan tail, dorsal fin, pectoral fin.
  poly(g, [[46, top + 12], [56, top + 2], [57, top + 12], [54, top + 22], [46, top + 18]], back);
  poly(g, [[22, top + 2], [30, top - 4], [38, top + 4]], back);
  poly(g, [[24, top + 20], [30, top + 30], [22, top + 28]], flank);
  // The head: a big eye on the front third, a mouth line, a gill line.
  ellipse(g, 16, top + 14, 8, 8, back);
  heroEye(g, 15, top + 12, 4, white, mix(back, INK, 0.4), mood);
  rect(g, 8, top + 17, 4, 1, INK);
  put(g, 8, top + 16, INK);
  thickLine(g, 23, top + 6, 26, top + 12, 1, mix(back, INK, 0.35));
  thickLine(g, 26, top + 12, 26, top + 18, 1, mix(back, INK, 0.35));
  thickLine(g, 26, top + 18, 23, top + 23, 1, mix(back, INK, 0.35));
  // It floats: a contact shadow on the floor, not feet.
  rect(g, 12, ground - 2, 34, 1, edge);
}

/** Coilit: a grass snake lying in a flat S, head lifted, body on the floor. */
function coilitSnake(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 3 + bob;
  const edge = INK;
  const skin = mix(p.body, p.belly, 0.2);
  const light = lighten(skin, 0.25);
  const dark = mix(p.dark, INK, 0.35);
  // One continuous body: a thick line through five points, drawn twice so it has two tones.
  const pts: [number, number][] = [[10, base - 6], [18, base - 9], [28, base - 5], [38, base - 8], [46, base - 6]];
  for (let i = 1; i < pts.length; i++) {
    thickLine(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 4, skin);
  }
  for (let i = 1; i < pts.length; i++) {
    thickLine(g, pts[i - 1][0], pts[i - 1][1] - 1, pts[i][0], pts[i][1] - 1, 1, light);
  }
  // Head lifted off the last loop, blunt, with the eye on the side of the skull.
  poly(g, [[45, base - 6], [50, base - 10], [54, base - 7], [49, base - 4]], skin);
  rect(g, 48, base - 9, 4, 1, light);
  put(g, 54, base - 7, edge);
  put(g, 50, base - 10, edge);
  realEye(g, 50, base - 9, 2, lighten(p.belly, 0.3));
  put(g, 54, base - 6, INK);
  // Belly scales on the floor, and the tail tip tapering.
  for (const [x, y] of pts) rect(g, x, y + 1, 3, 1, dark);
  thickLine(g, 10, base - 6, 7, base - 4, 2, skin);
  put(g, 7, base - 4, edge);
  // Three counted sparks on the spine, inside the body.
  for (const x of [20, 29, 40]) put(g, x, base - 9, lighten(p.belly, 0.3));
  rect(g, 7, ground - 1, 48, 1, edge);
}

/**
 * Mossip on the Ghost base: a soft mass with two small arms and a wispy tail, the head merged into
 * the body and one wide mouth. Our species: the moss warts and the two eye domes on top.
 */
function mossipHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 10 + bob;
  const skin = mix(p.body, p.belly, 0.35);
  const shade = mix(p.dark, p.body, 0.4);
  const pale = lighten(p.belly, 0.3);
  const white = lighten(p.belly, 0.62);
  const accent = lighten(p.accent, 0.2);
  const edge = INK;
  // One soft mass, wide at the base, the head merged into the top of it.
  poly(g, [[8, ground - 6], [6, top + 26], [12, top + 12], [24, top + 4], [38, top + 5], [50, top + 14], [55, top + 30], [52, ground - 6]], skin);
  // Two arms in two segments, each ending in a rounded hand.
  poly(g, [[8, top + 24], [4, top + 28], [6, top + 33], [10, top + 31]], skin);
  poly(g, [[5, top + 32], [1, top + 35], [3, top + 40], [8, top + 38]], skin);
  ellipse(g, 3, top + 39, 2, 2, skin);
  poly(g, [[53, top + 26], [58, top + 30], [56, top + 35], [52, top + 33]], skin);
  poly(g, [[57, top + 34], [61, top + 37], [59, top + 42], [54, top + 40]], skin);
  ellipse(g, 60, top + 41, 2, 2, skin);
  // Wispy tail: three short spikes under the body.
  thickLine(g, 21, ground - 8, 20, ground - 4, 2, shade);
  thickLine(g, 20, ground - 4, 19, ground - 1, 1, shade);
  thickLine(g, 31, ground - 8, 31, ground - 4, 2, shade);
  thickLine(g, 31, ground - 4, 31, ground - 1, 1, shade);
  thickLine(g, 41, ground - 8, 42, ground - 4, 2, shade);
  thickLine(g, 42, ground - 4, 43, ground - 1, 1, shade);
  // Eyes on domes at the top, and a wide mouth across the front.
  ellipse(g, 22, top + 8, 7, 6, skin);
  ellipse(g, 40, top + 8, 7, 6, skin);
  heroEye(g, 22, top + 7, 3, white, shade, mood);
  heroEye(g, 40, top + 7, 3, white, shade, mood);
  rect(g, 18, top + 20, 27, 2, INK);
  rect(g, 20, top + 22, 23, 1, pale);
  put(g, 16, top + 19, INK);
  put(g, 46, top + 19, INK);
  // Moss warts, three, on the shoulders.
  ellipse(g, 12, top + 18, 2, 2, accent);
  ellipse(g, 50, top + 18, 2, 2, accent);
  ellipse(g, 31, top + 4, 2, 2, accent);
  rect(g, 8, ground - 6, 44, 1, edge);
}

/**
 * Pebblit on the Turtle base: a shell dome over most of the mass, the head out at the front and low,
 * four stubby legs with toes, spikes on the shell rim. Our species: the plate lines and the tail nub.
 */
function pebblitHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 12 + bob;
  const t = heroTones(p, 'Pebblit');
  const shell = t.base;
  const plate = t.light;
  const skin = t.dark;
  const white = EYE_W;
  const edge = INK;
  // Shell dome: the base's biggest shape, with a rim of spikes.
  poly(g, [[16, top + 30], [18, top + 12], [28, top + 2], [42, top + 4], [52, top + 14], [54, top + 30], [40, top + 34], [22, top + 34]], shell);
  poly(g, [[24, top + 2], [26, top - 4], [30, top + 3]], shell);
  poly(g, [[36, top + 2], [40, top - 4], [42, top + 4]], shell);
  poly(g, [[48, top + 10], [54, top + 8], [52, top + 16]], shell);
  // Four plates: the seams curve with the dome instead of running straight across it.
  thickLine(g, 30, top + 4, 30, top + 12, 1, plate);
  thickLine(g, 30, top + 12, 28, top + 20, 1, plate);
  thickLine(g, 28, top + 20, 24, top + 28, 1, plate);
  thickLine(g, 30, top + 12, 40, top + 10, 1, plate);
  thickLine(g, 40, top + 10, 48, top + 16, 1, plate);
  thickLine(g, 28, top + 20, 40, top + 18, 1, plate);
  thickLine(g, 40, top + 18, 50, top + 24, 1, plate);
  // The rim band along the bottom of the shell, one tone darker.
  thickLine(g, 20, top + 30, 34, top + 33, 1, mix(shell, INK, 0.25));
  thickLine(g, 34, top + 33, 50, top + 28, 1, mix(shell, INK, 0.25));
  // Head out at the front and low, with a big eye and a mouth.
  poly(g, [[16, top + 18], [8, top + 22], [6, top + 30], [14, top + 34], [20, top + 30]], skin);
  heroEye(g, 12, top + 25, 3, white, mix(skin, INK, 0.4), mood);
  rect(g, 6, top + 30, 4, 1, INK);
  // Tail nub at the back.
  poly(g, [[54, top + 26], [59, top + 30], [54, top + 32]], skin);
  // Four stubby legs, each with toes, all on the ground line.
  for (const x of [18, 26, 40, 48]) {
    poly(g, [[x, top + 30], [x + 6, top + 30], [x + 6, ground - 1], [x, ground - 1]], skin);
    put(g, x + 1, ground - 2, plate);
    put(g, x + 4, ground - 2, plate);
  }
  rect(g, 16, ground - 1, 40, 1, edge);
}

/** Fluffin: a sparrow perched, chest forward, tail down behind. */
function fluffinSparrow(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 18 + bob;
  const edge = INK;
  const back = mix(p.body, p.belly, 0.25);
  const wing = mix(p.dark, p.body, 0.4);
  const bib = lighten(p.belly, 0.2);
  // Body tipped forward, head up, tail down and back.
  poly(g, [[26, cy + 2], [34, cy - 2], [42, cy + 2], [44, cy + 10], [34, cy + 14], [25, cy + 10]], back);
  // Head with a beak, eye behind the beak line.
  ellipse(g, 44, cy - 2, 5, 5, back);
  poly(g, [[48, cy - 3], [53, cy - 2], [48, cy + 1]], mix(p.dark, INK, 0.3));
  realEye(g, 43, cy - 4, 2, bib);
  // Folded wing with a straight edge along the flank.
  poly(g, [[27, cy + 3], [36, cy + 2], [40, cy + 8], [31, cy + 11], [25, cy + 8]], wing);
  rect(g, 28, cy + 5, 9, 1, lighten(wing, 0.2));
  // Tail: three straight feathers behind, over the ground line but attached to the body.
  for (const d of [0, 2, 4]) thickLine(g, 26, cy + 9, 16, cy + 13 + d, 2, wing);
  // Two legs on the ground with three toes each.
  for (const x of [35, 39]) {
    rect(g, x, cy + 14, 2, ground - cy - 14, bib);
    rect(g, x - 2, ground - 1, 6, 1, bib);
  }
  rect(g, 30, ground - 1, 12, 1, edge);
}

/** Bubblit: a seal pup on its belly. One head, a snout that runs past the chest, no cap. */
function bubblitSeal(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 9 + bob;
  const edge = INK;
  const wet = mix(p.body, p.belly, 0.3);
  const deep = mix(wet, p.dark, 0.22);
  const pale = lighten(p.belly, 0.25);
  // Body on the belly: chest at the front, tapering to the tail flipper behind.
  poly(g, [[8, ground - 2], [12, cy + 2], [22, cy - 1], [34, cy - 1], [40, cy + 2], [41, ground - 2]], wet);
  // Head and neck are one shape with no step: the neck swells out of the chest and the snout
  // runs forward past it, with the skull behind the snout.
  poly(g, [[34, cy - 1], [38, cy - 7], [44, cy - 9], [50, cy - 7], [54, cy - 3], [60, cy + 1], [58, cy + 4], [50, cy + 4], [44, cy + 3], [38, cy + 3]], wet);
  put(g, 44, cy - 9, edge);
  put(g, 60, cy + 1, edge);
  put(g, 58, cy + 4, edge);
  // The snout is a paler shade so the muzzle reads against the skull.
  poly(g, [[48, cy - 5], [54, cy - 3], [60, cy + 1], [58, cy + 4], [50, cy + 2]], pale);
  // Mouth line and two whisker dots at the nose.
  rect(g, 52, cy + 2, 5, 1, INK);
  put(g, 58, cy + 2, INK);
  put(g, 55, cy + 1, deep);
  put(g, 56, cy + 3, deep);
  // Eye behind the muzzle, inside the skull.
  realEye(g, 46, cy - 6, 2, lighten(p.belly, 0.3));
  // Flipper forward on the floor, tail flipper at the back.
  poly(g, [[30, cy + 4], [38, cy + 7], [36, ground - 2], [28, ground - 2]], deep);
  poly(g, [[10, cy + 4], [4, cy + 8], [7, ground - 2], [13, ground - 2]], deep);
  // Two bubbles, counted, touching the chest.
  ellipse(g, 30, cy - 2, 2, 2, pale);
  ellipse(g, 25, cy - 2, 1, 1, pale);
  rect(g, 6, ground - 1, 40, 1, edge);
}

/** Snowlet: an arctic hare crouched, ears laid back, rump high. */
function snowletHare(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 15 + bob;
  const edge = mix(p.dark, INK, 0.25);
  const coat = mix(p.belly, p.light, 0.5);
  const shade = mix(p.body, p.belly, 0.5);
  // Rump higher than the shoulders, back sloping forward, head low to the ground.
  poly(g, [[14, cy + 8], [16, cy + 1], [26, cy - 2], [34, cy + 1], [38, cy + 6], [36, ground - 2], [16, ground - 2]], coat);
  // Head at the front, cheeks wide, eye on the side.
  ellipse(g, 40, cy + 3, 5, 4, coat);
  realEye(g, 40, cy + 1, 2, mix(p.dark, INK, 0.5));
  rect(g, 44, cy + 4, 2, 1, INK);
  // Two long ears laid back along the neck.
  for (const d of [0, 2]) thickLine(g, 38, cy + 1, 28, cy - 4 - d, 2, coat);
  for (const d of [0, 2]) thickLine(g, 38, cy + 1, 28, cy - 4 - d, 1, shade);
  // Shade under the belly, and four feet flat on the ground.
  rect(g, 18, cy + 6, 16, 2, shade);
  for (const [x, w] of [[17, 4], [23, 3], [31, 3], [36, 4]] as [number, number][]) paw(g, x, cy + 8, w, coat, edge);
  // Tail nub at the back.
  ellipse(g, 13, cy + 5, 2, 2, lighten(coat, 0.25));
  rect(g, 12, ground - 1, 34, 1, edge);
}

/**
 * Shadeling on the Eel base: a long body in one coil, the head raised at the end of it, the tail
 * curled on the floor. Our species: the cat ears, the two lit eyes and the rim along the back.
 */
function shadelingHero(ctx: Ctx): void {
  const { g, p, bob, mood } = ctx;
  const ground = 60;
  const top = 8 + bob;
  const shade = mix(p.dark, INK, 0.45);
  const rim = lighten(p.belly, 0.22);
  const glow = lighten(p.belly, 0.35);
  const white = lighten(p.belly, 0.5);
  const edge = INK;
  // The tail: three clumps of fur, each thicker than the last, curling up the left side.
  ellipse(g, 12, ground - 6, 6, 5, shade);
  ellipse(g, 9, ground - 16, 6, 5, shade);
  ellipse(g, 14, ground - 26, 7, 6, shade);
  ellipse(g, 22, ground - 31, 6, 5, shade);
  // Fur breaks: one ink notch between the clumps, so the tail is clumps and not a tube.
  put(g, 10, ground - 11, INK);
  put(g, 11, ground - 21, INK);
  put(g, 18, ground - 28, INK);
  // The rim runs along the top of the clumps.
  thickLine(g, 8, ground - 20, 12, ground - 30, 1, rim);
  thickLine(g, 12, ground - 30, 20, ground - 34, 1, rim);
  // The sitting body: a haunch on the floor and a chest that carries the head.
  poly(g, [[20, ground - 1], [19, ground - 16], [26, ground - 24], [36, ground - 22], [40, ground - 12], [40, ground - 1]], shade);
  poly(g, [[30, ground - 8], [36, ground - 8], [37, ground - 1], [30, ground - 1]], shade);
  poly(g, [[38, ground - 8], [43, ground - 8], [44, ground - 1], [38, ground - 1]], shade);
  rect(g, 37, ground - 7, 1, 6, INK);
  // The head on the chest, with two cat ears.
  ellipse(g, 40, top + 22, 7, 6, shade);
  poly(g, [[37, top + 18], [36, top + 11], [41, top + 17]], shade);
  poly(g, [[44, top + 17], [48, top + 11], [49, top + 19]], shade);
  put(g, 36, top + 11, edge);
  put(g, 48, top + 11, edge);
  heroEye(g, 37, top + 21, 2, white, shade, mood);
  heroEye(g, 43, top + 21, 2, white, shade, mood);
  rect(g, 38, top + 26, 4, 1, INK);
  put(g, 37, top + 21, glow);
  put(g, 43, top + 21, glow);
  rect(g, 18, ground - 1, 26, 1, edge);
}

export function creatureGrid(species: Species, frame = 0, mood: CreatureMood = 'idle'): Grid {
  // A generated sprite wins when one exists: the owner's art is the drawing, this file is the fallback.
  // Four Slagmoor landmarks have a generated sprite that reads as a pot, a cube, a dragon and a golem:
  // none of them is this route's industrial world. Their bespoke plans win instead. Delete a name from
  // this set to bring the generated sprite back.
  const SKIP_GENERATED = new Set([
    'Shadeling', 'Veilpup', 'Grimlet',
    'Snowlet', 'Icikle', 'Permafrost',
    'Basaltine', 'Monolith', 'Obsidrake', 'Scoria',
    'Creepcap', 'Thistlewick', 'Boughbeast', 'Hearthbug', 'Cindertail',
  ]);
  const generated = SKIP_GENERATED.has(species.name) ? null : generatedGrid(species.name, frame, mood);
  if (generated) {
    // A few sprites came in flat; they take one code light pass on the way out (0.76.152).
    return LIGHT_PASS.has(species.name)
    ? lightPass(
        generated,
        GENTLE.has(species.name),
        NEUTRAL.has(species.name),
        FORM_TUNE[species.name] ?? (FORM.has(species.name) ? {} : undefined),
      )
    : generated;
  }
  drawScale = CREATURE_SCALE;
  // The three study species snap to the rich table; every other species keeps the old one.
  setActiveMode(paletteModeFor(species.name));
  const f = ((frame % CREATURE_FRAMES) + CREATURE_FRAMES) % CREATURE_FRAMES;
  // A fainted creature's eyes are shut: the blink flag is read while the face is drawn.
  // Eyes shut on a faint, and squeezed shut on a hit: at 1x the face is the largest cue a flinch
  // has, and a lean alone was too quiet to tell a hit from a breath in a match.
  blinking = f === CREATURE_FRAMES - 1 || mood === 'faint' || mood === 'hurt';
  const rnd = seeded(species.id * 2654435761);
  const type = species.types[0] as TypeName;
  const type2 = species.types[1] as TypeName | undefined;
  const form = formFor(species);
  // Keep a line's secondary silhouette trait stable through evolution.
  const firstId = species.line >= 0 ? (LINE_FIRST_ID.get(species.line) ?? species.id) : species.id;
  const lineName = species.line >= 0 ? LINE_FIRST.get(species.line) : undefined;
  const pinned = SIGNATURE_BY_NAME[species.name] ?? (lineName ? SIGNATURE_BY_NAME[lineName] : undefined);
  const signature = pinned ?? Math.floor(firstId / 3) % 3;
  contrastBoost = LOW_CONTRAST.has(species.name) ? 1 : 0;
  const p = palette(type, type2, rnd, form, signature, contrastBoost);
  const detail = Math.min(2, Math.max(0, species.stage));
  const scale = [0.86, 0.96, 1.05][detail] ?? 1;
  // Per-plan motion instead of one roster-wide bob. The profile decides amplitude, phase and how
  // far the carried appendages trail; the mood decides the pose the frame is posed into.
  const prof = motionFor(species.arch, form);
  // Every creature breathes on its own clock. The shared idle tick keeps the roster in sync as a
  // picture, but two creatures that breathe in lockstep also hold the same pose in the same frame,
  // which is how two similar species can end up sharing a silhouette on screen.
  // Phase from a mixed hash, not from `id % 8`: ids one line apart often differ by a multiple of
  // eight, which put two similar species on the same breath and posed them identically.
  const phaseSeed = ((species.id * 2654435761) >>> 9) % 8;
  const phase = (f / CREATURE_FRAMES) * Math.PI * 2 + prof.phase + phaseSeed * (Math.PI / 4);
  const breath = Math.sin(phase) * prof.amp;
  const moodBob = mood === 'hurt' ? -1 : mood === 'attack' ? 0 : mood === 'faint' ? 0 : 0;
  const bob = Math.round(breath) + moodBob;
  // Two creatures on the same plan do not put the same foot down on the same frame, and the gait
  // offset keeps their walk frames from collapsing into one silhouette.
  const gait = (species.id % 8) * (Math.PI / 4);
  const lagRaw = Math.round(Math.sin(phase - prof.lag) * prof.amp * prof.lagGain);
  const motion: Motion = {
    bob,
    // A carried structure may trail the body by one pixel, no further: two pixels is a tear, not a
    // lag, on a one-pixel stem.
    lag: bob + Math.max(-1, Math.min(1, lagRaw - bob)) + (mood === 'faint' ? 2 : 0),
    stride: mood === 'walk' ? Math.round(Math.sin(phase + gait) * prof.stride * 2) : 0,
    sway: mood === 'walk' ? Math.round(Math.cos(phase + gait)) : 0,
  };
  // How the body heaves: the mass-driven breath, expressed as a lean of the silhouette rather than
  // a hop. Idle breathing for a heavy chest is visible here or nowhere.
  // A pile of body resting on the ground cannot rock as far as a standing one, and the coil's whole
  // silhouette is on the floor: half the heave keeps its bottom edge inside one pixel across the
  // breath (the smoke check's ground-line rule), while the neck and head still rise and fall.
  const coilPlan = species.arch === 'serpent' && form === 0;
  const heave = Math.round(breath * prof.heave * (coilPlan ? 0.5 : 1));

  const g = grid(CREATURE_W, CREATURE_H);
  const ctx: Ctx = {
    g,
    arch: species.arch,
    p,
    rnd,
    detail,
    type,
    type2,
    bob,
    feature: species.id % 3,
    form,
    evoStage: Math.max(0, species.stage - 1),
    signature,
    id: species.id,
    name: species.name,
    motion,
    frame: f,
    mood,
    build: BUILD_BY_NAME[species.name] ?? 0,
    shape: shapeFor(species.name, lineName),
    geo: {},
  };
  let generic = false;
  // The Verdant evolutions follow the owner's drawn set, so their plans are bespoke and they have no
  // knob row in ROUTE_HAND: the row for a sprite with a plan of its own would only shadow it.
  const handSpec =
    activeMode() === 'old' || VERDANT_EVO.has(species.name) || BIRD_EVO.has(species.name) || TIDE_EVO.has(species.name) || VS_EVO.has(species.name) || SLAG_EVO.has(species.name) || SLAG_LANDMARK.has(species.name) || FROST_HAND.has(species.name) || GLOOM_HAND.has(species.name)
      ? undefined
      : ROUTE_HAND[species.name];
  if (activeMode() !== 'old' && VERDANT_EVO.has(species.name)) {
    verdantEvo(ctx);
  } else if (activeMode() !== 'old' && BIRD_EVO.has(species.name)) {
    birdEvo(ctx);
  } else if (activeMode() !== 'old' && TIDE_EVO.has(species.name)) {
    tideEvo(ctx);
  } else if (activeMode() !== 'old' && VS_EVO.has(species.name)) {
    voltStone(ctx);
  } else if (activeMode() !== 'old' && GLOOM_HAND.has(species.name)) {
    gloomHand(ctx);
  } else if (activeMode() !== 'old' && FROST_HAND.has(species.name)) {
    frostHand(ctx);
  } else if (activeMode() !== 'old' && (SLAG_EVO.has(species.name) || SLAG_LANDMARK.has(species.name))) {
    slagEvo(ctx);
  } else if (handSpec) {
    routeOne(ctx, handSpec);
  } else if (species.name === 'Spriglet') {
    // The old build stays reachable: `setPaletteMode('old')` renders the pre-battler Spriglet.
    if (activeMode() === 'old') sprigletHero(ctx);
    // The 0.76.60 battler survives for the proof sheet, so the two can be judged side by side.
    else if (activeMode() === 'rich3') sprigletBattler(ctx);
    else sprigletHand(ctx);
  } else if (species.name === 'Emberling') {
    if (activeMode() === 'old') emberlingHero(ctx);
    else emberlingHand(ctx);
  } else if (species.name === 'Thistlevine') {
    thistlevineHero(ctx);
  } else if (species.name === 'Briarwold') {
    briarwoldHero(ctx);
  } else if (species.name === 'Finlet') {
    if (activeMode() === 'old') finletHero(ctx);
    else finletHand(ctx);
  } else if (species.name === 'Coilit') {
    coilitSnake(ctx);
  } else if (species.name === 'Mossip') {
    if (activeMode() === 'old') mossipHero(ctx);
    else mossipBattler(ctx);
  } else if (species.name === 'Acorny') {
    acornyBattler(ctx);
  } else if (species.name === 'Vinesque') {
    vinesqueBattler(ctx);
  } else if (species.name === 'Pebblit') {
    pebblitHero(ctx);
  } else if (species.name === 'Fluffin') {
    fluffinSparrow(ctx);
  } else if (species.name === 'Bubblit') {
    bubblitSeal(ctx);
  } else if (species.name === 'Snowlet') {
    snowletHare(ctx);
  } else if (species.name === 'Shadeling') {
    shadelingHero(ctx);
  } else if (species.name === 'Cobblet') {
    cobbletStack(ctx);
  } else if (species.name === 'Icikle') {
    icikleShard(ctx);
  } else if (species.name === 'Shadeling') {
    shadelingMist(ctx);
  } else if (species.name === 'Duskwisp') {
    duskwispCowl(ctx);
  } else if (species.name === 'Hollowling') {
    hollowlingHood(ctx);
  } else if (species.name === 'Hollowmaw') {
    hollowmawJaw(ctx);
  } else if (species.name === 'Veilpup') {
    veilpupCloth(ctx);
  } else if (species.name === 'Veilhound') {
    veilhoundVeil(ctx);
  } else if (species.name === 'Dimmoth') {
    dimmothFold(ctx);
  } else if (species.name === 'Gloomwing') {
    gloomwingSpread(ctx);
  } else if (species.name === 'Sablet') {
    sabletMask(ctx);
  } else if (species.name === 'Grimlet') {
    grimletTeeth(ctx);
  } else if (species.name === 'Nocturne') {
    nocturneSpine(ctx);
  } else if (species.name === 'Umbrawraith') {
    umbrawraithSmoke(ctx);
  } else if (species.name === 'Nightwarden') {
    nightwardenHood(ctx);
  } else if (species.name === 'Pebblit') {
    pebblitCobble(ctx);
  } else if (species.name === 'Cragjaw') {
    cragjawPlough(ctx);
  } else if (species.name === 'Titanslate') {
    titanslateQuarry(ctx);
  } else if (species.name === 'Gritling') {
    gritlingLump(ctx);
  } else if (species.name === 'Shalefist') {
    shalefistSlabs(ctx);
  } else if (species.name === 'Bedrockon') {
    bedrockonOutcrop(ctx);
  } else if (species.name === 'Flintlet') {
    flintletChip(ctx);
  } else if (species.name === 'Flintlance') {
    flintlanceBlades(ctx);
  } else if (species.name === 'Marlbug') {
    marlbugGrub(ctx);
  } else if (species.name === 'Marlcarapace') {
    marlcarapaceBank(ctx);
  } else if (species.name === 'Quarrycub') {
    quarrycubShovel(ctx);
  } else if (species.name === 'Quarryclaw') {
    quarryclawBreaker(ctx);
  } else if (species.name === 'Gneissel') {
    gneisselBands(ctx);
  } else if (species.name === 'Sandwrithe') {
    sandwritheBraid(ctx);
  } else if (species.name === 'Basaltine') {
    basaltineColumn(ctx);
  } else if (species.name === 'Zaplet') {
    zapletPuff(ctx);
  } else if (species.name === 'Sparkspur') {
    sparkspurRuff(ctx);
  } else if (species.name === 'Coilit') {
    coilitCable(ctx);
  } else if (species.name === 'Coilfang') {
    coilfangSpring(ctx);
  } else if (species.name === 'Staticub') {
    staticubPuff(ctx);
  } else if (species.name === 'Staticlaw') {
    staticlawMane(ctx);
  } else if (species.name === 'Battic') {
    batticChick(ctx);
  } else if (species.name === 'Batticlaw') {
    batticlawSail(ctx);
  } else if (species.name === 'Pylonlet') {
    pylonletPost(ctx);
  } else if (species.name === 'Pyloncrest') {
    pyloncrestTower(ctx);
  } else if (species.name === 'Joulet') {
    jouletSpark(ctx);
  } else if (species.name === 'Joulefang') {
    joulefangFang(ctx);
  } else if (species.name === 'Thundershrike') {
    thundershrikeTall(ctx);
  } else if (species.name === 'Voltmane') {
    voltmaneFan(ctx);
  } else if (species.name === 'Arcwyrm') {
    arcwyrmSegments(ctx);
  } else if (species.name === 'Coalit') {
    coalitRock(ctx);
  } else if (species.name === 'Slagmaw') {
    slagmawCrack(ctx);
  } else if (species.name === 'Magmafang') {
    magmafangPlates(ctx);
  } else if (species.name === 'Wickling') {
    wicklingStand(ctx);
  } else if (species.name === 'Torchling') {
    torchlingStand(ctx);
  } else if (species.name === 'Pyrelord') {
    pyrelordCrown(ctx);
  } else if (species.name === 'Ashling') {
    ashlingSheets(ctx);
  } else if (species.name === 'Ashwarden') {
    ashwardenSheets(ctx);
  } else if (species.name === 'Sootling') {
    sootlingCracks(ctx);
  } else if (species.name === 'Sootclaw') {
    sootclawCracks(ctx);
  } else if (species.name === 'Kindlet') {
    kindletJaw(ctx);
  } else if (species.name === 'Kindlemaw') {
    kindlemawJaw(ctx);
  } else if (species.name === 'Charco') {
    charcoPlates(ctx);
  } else if (species.name === 'Charhide') {
    charhideShell(ctx);
  } else if (species.name === 'Scoria') {
    scoriaPile(ctx);
  } else if (species.name === 'Cindertail') {
    cindertailTrail(ctx);
  } else if (species.name === 'Mothlet') {
    mothletPanels(ctx);
  } else if (species.name === 'Veilmoth') {
    veilmothPanels(ctx);
  } else if (species.name === 'Driftling') {
    driftlingKite(ctx);
  } else if (species.name === 'Driftwing') {
    driftwingSail(ctx);
  } else if (species.name === 'Swifttail') {
    swifttailScythe(ctx);
  } else if (species.name === 'Talonstorm') {
    talonstormBlades(ctx);
  } else if (species.name === 'Cloudpup') {
    cloudpupCaps(ctx);
  } else if (species.name === 'Cloudhound') {
    cloudhoundMask(ctx);
  } else if (species.name === 'Kitewing') {
    kitewingChick(ctx);
  } else if (species.name === 'Stormcrow') {
    stormcrowHeavy(ctx);
  } else if (species.name === 'Breezlet') {
    breezletSpeck(ctx);
  } else if (species.name === 'Aetherplume') {
    aetherplumeSlates(ctx);
  } else if (species.name === 'Pipwing') {
    pipwingChick(ctx);
  } else if (species.name === 'Swoopclaw') {
    swoopclawHover(ctx);
  } else if (species.name === 'Galecrest') {
    galecrestCliff(ctx);
  } else if (species.name === 'Krakenet') {
    krakenetArms(ctx);
  } else if (species.name === 'Foamwright') {
    foamwrightCaps(ctx);
  } else if (species.name === 'Acorny') {
    acornySapling(ctx);
  } else if (species.name === 'Oakenby') {
    oakenbyTrunk(ctx);
  } else if (species.name === 'Timberlord') {
    timberlordOak(ctx);
  } else if (species.name === 'Vinesque') {
    vinesqueRope(ctx);
  } else if (species.name === 'Vinewrithe') {
    vinewritheCoil(ctx);
  } else if (species.name === 'Petalpuff') {
    petalpuffHead(ctx);
  } else if (species.name === 'Petalash') {
    petalashCrown(ctx);
  } else if (species.name === 'Stalklet') {
    stalkletPod(ctx);
  } else if (species.name === 'Rootling') {
    rootlingLump(ctx);
  } else if (species.name === 'Rootgrave') {
    rootgraveMouth(ctx);
  } else if (species.name === 'Sunbloom') {
    sunbloomDisc(ctx);
  } else if (species.name === 'Boughbeast') {
    boughbeastOrchard(ctx);
  } else if (species.name === 'Fernick') {
    fernickKit(ctx);
  } else if (species.name === 'Frondrake') {
    frondDrake(ctx);
  } else if (species.name === 'Elderfrond') {
    elderfrondGrove(ctx);
  } else if (species.name === 'Spriglet') {
    sprigletSeed(ctx);
  } else if (species.name === 'Thistlevine') {
    thistlevineStem(ctx);
  } else if (species.name === 'Briarwold') {
    briarwoldHedge(ctx);
  } else if (species.name === 'Flurrit') {
    flurritLump(ctx);
  } else if (species.name === 'Flurrend') {
    flurrendDrift(ctx);
  } else if (species.name === 'Chillbug') {
    chillBug(ctx);
  } else if (species.name === 'Chillcarapace') {
    chillPlate(ctx);
  } else if (species.name === 'Frostcub') {
    frostCub(ctx);
  } else if (species.name === 'Frostjaw') {
    frostJaw(ctx);
  } else if (species.name === 'Glacierine') {
    glacierineStack(ctx);
  } else if (species.name === 'Rimecliff') {
    glaciernCliff(ctx);
  } else if (species.name === 'Permafrost') {
    permaSlab(ctx);
  } else if (species.name === 'Snowveil') {
    snowCurtain(ctx);
  } else if (species.name === 'Snowlet') {
    snowKit(ctx);
  } else if (species.name === 'Frostail') {
    snowBroom(ctx);
  } else if (species.name === 'Puddlet') {
    puddleCup(ctx);
  } else if (species.name === 'Marshwake') {
    marshMound(ctx);
  } else if (species.name === 'Coralit') {
    coralKnuckle(ctx);
  } else if (species.name === 'Coralcrest') {
    coralThicket(ctx);
  } else if (species.name === 'Gulpip') {
    gulpMouth(ctx);
  } else if (species.name === 'Mawtide') {
    mawSlot(ctx);
  } else if (species.name === 'Rayfin') {
    rayDisc(ctx);
  } else if (species.name === 'Skatide') {
    raySail(ctx);
  } else if (species.name === 'Eelip') {
    eelSoft(ctx);
  } else if (species.name === 'Slitherfin') {
    eelPlated(ctx);
  } else if (species.name === 'Crabble') {
    crabGlass(ctx);
  } else if (species.name === 'Shellclaw') {
    crabMosaic(ctx);
  } else if (species.name === 'Deepcarapace') {
    crabDoor(ctx);
  } else if (species.name === 'Bubblit') {
    bubblitBall(ctx);
  } else if (species.name === 'Frothfin') {
    frothfinSpan(ctx);
  } else if (species.name === 'Brinemaw') {
    brinemawFront(ctx);
  } else if (species.name === 'Monolith') {
    monolithBlock(ctx);
  } else if (species.name === 'Rimecolossus') {
    rimeBulk(ctx);
  } else if (species.name === 'Obsidrake') {
    obsidShard(ctx);
  } else if (species.name === 'Capacitoad') {
    toadSacs(ctx);
  } else if (species.name === 'Cobbleknight') {
    wallKnight(ctx);
  } else if (species.name === 'Iciknight') {
    iciknightThin(ctx);
  } else if (species.name === 'Depthlamp') {
    depthLamp(ctx);
  } else if (species.name === 'Dynamo') {
    dynamoCore(ctx);
  } else if (species.name === 'Loamling') {
    loamBasin(ctx);
  } else if (species.name === 'Mossheart') {
    mossHill(ctx);
  } else if (species.name === 'Skyswoop') {
    swoopHawk(ctx);
  } else if (species.name === 'Tempestrel') {
    stormRaptor(ctx);
  } else if (species.name === 'Warblewing') {
    warbleBird(ctx);
  } else if (species.name === 'Songstorm') {
    songStorm(ctx);
  } else if (species.name === 'Fluffin') {
    puffBird(ctx);
  } else if (species.name === 'Chirpet') {
    chirpBird(ctx);
  } else if (species.name === 'Thistlewick') {
    thistleBush(ctx);
  } else if (species.name === 'Mossip') {
    mossCushion(ctx);
  } else if (species.name === 'Creepcap') {
    creepCap(ctx);
  } else if (species.name === 'Stalkthorn') {
    stalkThorn(ctx);
  } else if (WOLF_LINE.has(species.name)) {
    emberWolf(ctx);
  } else if (STAG_LINE.has(species.name)) {
    stagFamily(ctx);
  } else if (FISH_LINE.has(species.name)) {
    fishFamily(ctx);
  } else if (BOAR_LINE.has(species.name)) {
    beastFamily(ctx);
  } else if (BIRD_LINE.has(species.name)) {
    birdFamily(ctx);
  } else if (SPIDER_LINE.has(species.name)) {
    spiderFamily(ctx);
  } else if (DRAKE_LINE.has(species.name)) {
    drakeFamily(ctx);
  } else if (MANTIS_LINE.has(species.name)) {
    mantisFamily(ctx);
  } else if (BEE_LINE.has(species.name)) {
    beeFamily(ctx);
  } else {
    generic = true;
    evolveBack(ctx);
    DRAW[species.arch](ctx);
    shapeBody(ctx);
    evolveFront(ctx);
    markings(g, p, species.arch, species.id, ctx.geo);
  }
  if (!generic) shapeBody(ctx);

  if (species.legendary) {
    for (const [x, y] of [
      [30, 4],
      [36, 2],
      [33, 6],
    ]) {
      put(g, x, y, '#f2e7c0');
      put(g, x, y + 1, '#c9a84c');
    }
  }

  finish(g);
  // The three study creatures get the drawn rim light; everyone else keeps the flat finish.
  if (RIM_LEFT.has(species.name)) rimLight(g);
  blinking = false;
  const out = scaleAbout(g, scale);
  // Pose after the scale, not before it: the scale resamples the drawing and can drop a one-pixel
  // join, so posing afterwards means the seam repair sees (and fixes) everything the shipping pixels
  // actually lost, in the pixels that ship.
  //
  // Two creatures that look alike should not go down the same way, so the pose is hashed per
  // species: a hit throws some forward and some back, and a faint collapses by a different amount.
  // Bit fields of one hash, so direction and magnitude are independent: taking both from the same
  // modulus put two similar species in the same pose, which is exactly what the audit caught.
  const raw = (species.id * 2654435761) >>> 0;
  const h = raw % 97;
  const fall = ((raw >>> 3) & 1 ? 1 : -1) * (1 + (h % 2));
  // A drop pushes ink out of the bottom of the box if there is no room, and a deleted row between a
  // foot and a leg reads as a detached foot: clamp it to the room that is actually there.
  let inkBottom = 0;
  for (let y = CREATURE_H - 1; y >= 0; y--) {
    if (out[y].some((c) => c)) {
      inkBottom = y;
      break;
    }
  }
  const dropRoom = CREATURE_H - 1 - inkBottom;
  const drop = Math.min(mood === 'faint' ? 3 + (h % 3) : mood === 'hurt' ? 2 + ((raw >>> 7) & 1) + ((raw >>> 13) & 1) : 0, dropRoom);
  // A hit moves the whole animal, not just its lean: it is knocked back two pixels and thrown off
  // balance by three to five. Measured at 1x, a lean of one or two pixels was inside the breathing motion,
  // so the hit was unreadable next to idle; the knock-back and the shut eyes are what make it land.
  const hurtDir = (raw >>> 5) & 1 ? 1 : -1;
  poseWarp(out, CREATURE_H - 3, {
    drop,
    shear:
      mood === 'attack'
        ? prof.lean
        : mood === 'faint'
          ? fall
          : mood === 'hurt'
            ? // A hit throws the body back, and which way and how hard it turns is its own.
              hurtDir * (3 + ((raw >>> 11) & 1) + ((raw >>> 19) & 1))
            : heave,
    // A flinch leans; only a faint collapses. Squashing the hurt pose read as the creature shrinking
    // to a smaller size, which is a scale change, not a hit.
    squash: mood === 'faint' ? 0.88 : 1,
    sway: mood === 'hurt' ? hurtDir * 2 : motion.sway,
  });

  // Water creatures have no legs and are drawn a few pixels above the ground
  // line, which reads as floating wherever they stand next to a land creature.
  // A contact shadow puts them back on the floor. Added after `finish()` so the
  // ink contour does not turn it into a hard line, and only into empty pixels so
  // it never paints over a fin.
  if (FISH_LINE.has(species.name)) {
    const width = [30, 38, 44][Math.min(2, species.stage)] ?? 36;
    const cx = 48;
    for (let row = 0; row < 3; row++) {
      const inset = row === 1 ? 0 : 5 + row * 2;
      const alpha = row === 1 ? 0.4 : 0.2;
      const y = 89 + row;
      for (let x = cx - width / 2 + inset; x <= cx + width / 2 - inset; x++) {
        if (out[y]?.[x]) continue;
        put(out, x, y, `rgba(7,9,14,${alpha})`);
      }
    }
  }
  // Final gate: nothing a creature paints may sit outside the shared palette.
  // Everything above shades through `palette.ts` already; this catches the odd
  // literal that slipped in (a hat colour, a cap), so the roster cannot drift
  // back into a thousand unique colours one hex at a time. Alpha shadows are
  // left alone: they are a composite, not a palette colour.
  for (let y = 0; y < out.length; y++) {
    const row = out[y];
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (c && c.startsWith('#')) row[x] = snap(c);
    }
  }
  return out;
}

/* ------------------------------------------------------------------ people */

export const PERSON_W = 16;
export const PERSON_H = 32;

export type PersonDir = 'down' | 'up' | 'side';

/** Three directions by three walk frames on a 48x96 sheet. */
export function personSheet(look: Look): Grid {
  const sheet = grid(PERSON_W * 3, PERSON_H * 3);
  const dirs: PersonDir[] = ['down', 'up', 'side'];
  dirs.forEach((dir, row) => {
    for (let frame = 0; frame < 3; frame++) {
      const cell = personCell(look, dir, frame);
      for (let y = 0; y < PERSON_H; y++) {
        for (let x = 0; x < PERSON_W; x++) {
          const c = cell[y][x];
          if (c) sheet[row * PERSON_H + y][frame * PERSON_W + x] = c;
        }
      }
    }
  });
  return sheet;
}


/* ---- people: one navy outline, one light, three steps ------------------------------- */

/**
 * The outline for world people. Creature sprites ink their contour with `INK`, a near-black with a violet cast;
 * people take a dark navy instead, so no person edge is ever black or grey, and it still sits in the same family.
 */
const PERSON_INK = '#1a1a2e';

/** The two ends every person material is lit between: warm light, cool shadow. */
const PERSON_LIGHT = '#ffe3bd';
const PERSON_SHADOW = '#2e3a5c';

/** The second cloth colour a person carries, so a shirt is never one hue. The same rule the creatures got. */
const ACCENT_TONES = ['#d9b23a', '#c96a3f', '#5aa2b8', '#8f5aa8', '#a8c96a'];

/** The three steps of one material: lit plane, mid, shadow plane. */
interface PersonTone {
  lit: string;
  mid: string;
  shadow: string;
}

/**
 * One material's three steps. `strength` shrinks the ladder for skin, which has to stay natural: a face lit
 * like a cloth plane reads as a mask.
 */
function personTone(base: string, strength = 1): PersonTone {
  return {
    lit: mix(lighten(base, 0.14 * strength), PERSON_LIGHT, 0.14 * strength),
    mid: snap(base),
    shadow: mix(darken(base, 0.2 * strength), PERSON_SHADOW, 0.16 * strength),
  };
}

/**
 * One light for every person. The drawer files each pixel under the material it is made of, so a surface is lit
 * by what it is, not by the colour it happened to land on. Within a material, the warm plane takes the top-left,
 * the mid band runs across the middle and the cool plane takes the bottom-right, with the 2x2 dither on the
 * mid-to-shadow step of any surface over 8 px.
 */
function lightPeople(g: Grid, matOf: Map<string, string>, tones: Map<string, PersonTone>): void {
  const h = g.length;
  const w = g[0].length;
  const boxes = new Map<string, { x0: number; y0: number; x1: number; y1: number; n: number }>();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = g[y][x];
      const m = c ? matOf.get(c.toLowerCase()) : undefined;
      if (!m || !tones.has(m)) continue;
      const b = boxes.get(m);
      if (!b) boxes.set(m, { x0: x, y0: y, x1: x, y1: y, n: 1 });
      else {
        if (x < b.x0) b.x0 = x;
        if (y < b.y0) b.y0 = y;
        if (x > b.x1) b.x1 = x;
        if (y > b.y1) b.y1 = y;
        b.n++;
      }
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = g[y][x];
      const m = c ? matOf.get(c.toLowerCase()) : undefined;
      if (!m) continue;
      const tone = tones.get(m);
      const b = boxes.get(m);
      if (!tone || !b) continue;
      const u = b.x1 > b.x0 ? (x - b.x0) / (b.x1 - b.x0) : 0;
      const v = b.y1 > b.y0 ? (y - b.y0) / (b.y1 - b.y0) : 0;
      const t = 0.45 * u + 0.55 * v;
      let out: string = t < 0.3 ? tone.lit : t < 0.62 ? tone.mid : tone.shadow;
      // The 2x2 dither sits only on the step itself, one pixel wide, on any surface over 8 px.
      if (b.n > 8 && t >= 0.54 && t < 0.62) out = (x + y) & 1 ? tone.shadow : tone.mid;
      g[y][x] = out;
    }
  }
}

/** One pixel of navy outside the whole silhouette, and no line inside it. */
function outlinePeople(g: Grid): void {
  const h = g.length;
  const w = g[0].length;
  const solid = g.map((r) => r.map((c) => (c ? 1 : 0)));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid[y][x]) continue;
      const near = solid[y - 1]?.[x] || solid[y + 1]?.[x] || solid[y][x - 1] || solid[y][x + 1];
      if (near) g[y][x] = PERSON_INK;
    }
  }
}

const PANTS_TONES = ['#39445c', '#4a3d32', '#2f3d3b', '#4b3e54'];

function personHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function personCell(look: Look, dir: PersonDir, frame: number): Grid {
  drawScale = 1;
  blinking = false;
  const g = grid(PERSON_W, PERSON_H);
  const hash = personHash(`${look.label}:${look.shirt}:${look.hair}:${look.hat ?? ''}`);
  const style = hash % 4;
  const hairStyle = (hash >>> 3) % 3;
  const shirt = look.shirt;
  const shirtDark = darken(shirt, 0.3);
  const shirtLight = lighten(shirt, 0.14);
  const skin = look.skin ?? SKIN_TONES[hash % SKIN_TONES.length];
  const skinDark = darken(skin, 0.18);
  const skinLight = lighten(skin, 0.2);
  const hair = look.hair;
  const hairDark = darken(hair, 0.32);
  const hairLight = lighten(hair, 0.18);
  const hat = look.hat;
  const pants = PANTS_TONES[(hash >>> 5) % PANTS_TONES.length];
  const pantsDark = darken(pants, 0.3);
  const boot = darken(pants, 0.55);
  const accent = ACCENT_TONES[(hash >>> 9) % ACCENT_TONES.length];
  const cloth = style === 1 ? '#e8dfcb' : accent;

  // Every pixel the drawer puts down is filed under its material, so the light pass knows what each surface is
  // made of. A tone that is not filed keeps its own colour and takes no shading.
  const matOf = new Map<string, string>();
  const mat = (name: string, ...cs: (string | undefined | null)[]): void => {
    for (const c of cs) if (c) matOf.set(c.toLowerCase(), name);
  };
  mat('shirt', shirt, shirtDark, shirtLight, lighten(shirt, 0.32), lighten(shirt, 0.45));
  mat('skin', skin, skinDark, skinLight);
  mat('hair', hair, hairDark, hairLight);
  mat('pants', pants, pantsDark);
  mat('boot', boot);
  mat('cloth', cloth, darken(cloth, 0.16));
  mat('accent', accent);
  mat('leather', '#6b4a2a', '#b28a5a');
  mat('frame', '#2a2d33');
  mat('eye', INK);
  if (hat) {
    mat(
      'hat',
      hat,
      lighten(hat, 0.22),
      lighten(hat, 0.24),
      lighten(hat, 0.32),
      darken(hat, 0.12),
      darken(hat, 0.16),
      darken(hat, 0.18),
      darken(hat, 0.25),
      darken(hat, 0.3),
      darken(hat, 0.35),
    );
  }
  const tones = new Map<string, PersonTone>([
    ['shirt', personTone(shirt)],
    // Skin takes a shorter ladder than cloth: a face shaded like a shirt reads as a mask.
    ['skin', personTone(skin, 0.6)],
    ['hair', personTone(hair)],
    ['pants', personTone(pants)],
    ['boot', personTone(boot)],
    ['cloth', personTone(cloth)],
    ['accent', personTone(accent)],
    ['leather', personTone('#6b4a2a')],
    // Glasses and eye rims: navy through to ink, never the grey they were drawn in.
    ['frame', { lit: '#34344e', mid: '#262640', shadow: PERSON_INK }],
    ['eye', { lit: PERSON_INK, mid: PERSON_INK, shadow: PERSON_INK }],
  ]);
  if (hat) tones.set('hat', personTone(hat));

  const swing = frame === 1 ? 1 : frame === 2 ? -1 : 0;

  // legs
  if (frame === 0) {
    rect(g, 5, 25, 3, 5, pants);
    rect(g, 9, 25, 3, 5, pants);
    rect(g, 4, 29, 4, 2, boot);
    rect(g, 9, 29, 4, 2, boot);
  } else if (frame === 1) {
    rect(g, 4, 24, 3, 6, pants);
    rect(g, 4, 29, 4, 2, boot);
    rect(g, 10, 26, 3, 4, pantsDark);
    rect(g, 10, 29, 3, 2, boot);
  } else {
    rect(g, 6, 24, 3, 6, pantsDark);
    rect(g, 6, 29, 4, 2, boot);
    rect(g, 10, 25, 3, 5, pants);
    rect(g, 10, 29, 3, 2, boot);
  }

  // torso: a shirt with a collar, seam, belt and a readable front edge.
  rect(g, 4, 15, 9, 10, shirt);
  rect(g, 4, 15, 2, 10, shirtDark);
  rect(g, 11, 15, 2, 10, shirtDark);
  rect(g, 6, 16, 5, 7, shirtLight);
  rect(g, 5, 15, 6, 1, shirtLight);
  rect(g, 4, 23, 9, 1, pantsDark);
  rect(g, 4, 23, 9, 1, accent);
  put(g, 8, 23, '#d9b23a');
  for (const y of [17, 19, 21]) put(g, 8, y, lighten(shirt, 0.32));

  // A few silhouettes carry a trade: apron, scarf, long coat or satchel.
  if (style === 1) {
    rect(g, 6, 17, 4, 7, cloth);
    put(g, 6, 16, cloth);
    put(g, 9, 16, cloth);
    rect(g, 7, 21, 2, 2, darken(cloth, 0.16));
    put(g, 4, 19, cloth);
    put(g, 12, 19, cloth);
  } else if (style === 2) {
    rect(g, 4, 14, 9, 2, lighten(hat ?? shirt, 0.32));
    rect(g, 10, 16, 2, 4, darken(hat ?? shirt, 0.16));
    put(g, 9, 17, lighten(shirt, 0.45));
  } else if (style === 3) {
    rect(g, 4, 18, 2, 5, shirtDark);
    rect(g, 11, 18, 2, 5, shirtDark);
    for (let i = 0; i < 4; i++) put(g, 5 + i, 16 + i, '#6b4a2a');
    rect(g, 11, 21, 4, 4, '#6b4a2a');
    rect(g, 11, 21, 4, 1, '#b28a5a');
    put(g, 13, 22, '#d9b23a');
  } else {
    put(g, 4, 17, shirtLight);
    put(g, 12, 17, shirtLight);
  }

  // arms
  if (dir === 'side') {
    rect(g, 6, 16, 3, 8, shirtDark);
    rect(g, 6, 23, 3, 2, skin);
    put(g, 7, 23, skinLight);
  } else {
    const la = 15 + swing;
    const ra = 15 - swing;
    rect(g, 2, la, 2, 8, shirt);
    rect(g, 12, ra, 2, 8, shirt);
    rect(g, 2, la + 8, 2, 2, skin);
    rect(g, 12, ra + 8, 2, 2, skin);
    put(g, 2, la + 8, skinLight);
    put(g, 13, ra + 8, skinLight);
    rect(g, 2, la + 6, 2, 1, accent);
    rect(g, 12, ra + 6, 2, 1, accent);
  }

  // head: skin, a shaped hairline and a little face, not just a colour block.
  rect(g, 4, 6, 9, 10, skin);
  rect(g, 4, 6, 9, 2, hair);
  rect(g, 4, 8, 1, 6, hairDark);
  if (dir === 'down') {
    rect(g, 3, 6, 3, 7 + (hairStyle === 1 ? 3 : 0), hair);
    rect(g, 11, 6, 2, 7 + (hairStyle === 1 ? 3 : 0), hair);
    rect(g, 5, 6, 4, 2, hair);
    if (hairStyle === 0) {
      rect(g, 5, 8, 2, 1, hairLight);
      rect(g, 10, 8, 2, 1, hairDark);
    } else if (hairStyle === 1) {
      rect(g, 5, 8, 5, 1, hair);
      put(g, 12, 5, hairLight);
    } else {
      rect(g, 9, 5, 3, 2, hairDark);
      rect(g, 5, 8, 3, 1, hair);
      put(g, 12, 9, hairLight);
    }
    rect(g, 5, 10, 2, 1, hairDark);
    rect(g, 10, 10, 2, 1, hairDark);
    rect(g, 5, 11, 2, 2, INK);
    rect(g, 10, 11, 2, 2, INK);
    put(g, 6, 12, '#ffffff');
    put(g, 11, 12, '#ffffff');
    put(g, 5, 13, skinLight);
    rect(g, 7, 13, 2, 1, skinDark);
    put(g, 9, 13, skinDark);
    put(g, 8, 12, skinDark);
    if (style === 2) {
      rect(g, 4, 10, 4, 1, '#2a2d33');
      rect(g, 9, 10, 4, 1, '#2a2d33');
      put(g, 8, 10, '#2a2d33');
    }
    if (style === 3 && hairStyle === 2) rect(g, 5, 14, 6, 1, hairDark);
  } else if (dir === 'up') {
    rect(g, 4, 6, 9, 8, hair);
    rect(g, 5, 13, 7, 2, hairDark);
    rect(g, 5, 6, 2, 4, hairLight);
    rect(g, 10, 8, 2, 3, hairDark);
    if (hairStyle === 1) rect(g, 4, 12, 8, 3, hair);
    if (hairStyle === 2) rect(g, 11, 10, 3, 4, hairDark);
    put(g, 4, 15, skinDark);
    put(g, 12, 15, skinDark);
  } else {
    rect(g, 3, 6, 6, 8, hair);
    rect(g, 9, 6, 3, 6, hair);
    rect(g, 3, 9, 1, 6, hairDark);
    rect(g, 9, 11, 2, 2, INK);
    put(g, 9, 12, '#ffffff');
    rect(g, 6, 13, 4, 1, skinDark);
    put(g, 4, 11, skin);
    put(g, 4, 12, skinDark);
    if (style === 2) rect(g, 8, 10, 4, 1, '#2a2d33');
    if (hairStyle === 2) rect(g, 2, 10, 2, 4, hairDark);
  }

  if (hat) {
    const hatStyle = (hash >>> 7) % 3;
    if (hatStyle === 0) {
      rect(g, 3, 3, 10, 4, hat);
      rect(g, 3, 3, 10, 1, lighten(hat, 0.22));
      rect(g, 3, 6, 10, 1, darken(hat, 0.35));
      if (dir !== 'up') rect(g, 2, 7, 12, 1, darken(hat, 0.25));
    } else if (hatStyle === 1) {
      rect(g, 4, 2, 8, 4, hat);
      rect(g, 4, 2, 8, 1, lighten(hat, 0.24));
      rect(g, 2, 6, 12, 2, hat);
      rect(g, 2, 7, 12, 1, darken(hat, 0.3));
      rect(g, 4, 5, 8, 1, darken(hat, 0.18));
    } else {
      rect(g, 4, 2, 8, 5, darken(hat, 0.12));
      rect(g, 5, 2, 6, 1, lighten(hat, 0.22));
      rect(g, 3, 6, 10, 2, hat);
      put(g, 4, 8, darken(hat, 0.3));
      put(g, 11, 8, darken(hat, 0.3));
    }
  }

  lightPeople(g, matOf, tones);
  outlinePeople(g);
  return g;
}/** The rim that holds a shadow: one 1 px line, lighter than the fill, on the upper edge only. */
function shadowRim(g: Grid, pts: [number, number][], rim: string): void {
  for (let i = 1; i < pts.length; i++) thickLine(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, rim);
}

/** Two glowing eyes set inside the head, never on the outline. */
function shadowEyes(g: Grid, x: number, y: number, gap: number, glow: string): void {
  rect(g, x, y, 2, 2, glow);
  rect(g, x + gap, y, 2, 2, glow);
  put(g, x, y - 1, INK);
  put(g, x + gap, y - 1, INK);
}

/** Shadeling: a small shade of three mist puffs under two glowing eyes. */
function shadelingMist(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 11 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.35);
  // Three puffs, counted, each with the rim on top only and no even teeth.
  const puffs: [number, number, number][] = [[25, cy + 2, 5], [32, cy - 1, 6], [39, cy + 2, 5]];
  for (const [x, y, r] of puffs) {
    ellipse(g, x, y, r, r - 1, fill);
    shadowRim(g, [[x - r, y], [x - 2, y - r], [x + 2, y - r], [x + r, y]], rim);
  }
  shadowEyes(g, 29, cy - 2, 5, glow);
  // A hem of two torn wisps below, not a fan of tongues.
  poly(g, [[26, cy + 7], [30, cy + 12], [34, cy + 6]], mix(fill, p.dark, 0.3));
  poly(g, [[36, cy + 7], [38, cy + 11], [41, cy + 6]], mix(fill, p.dark, 0.3));
  rect(g, 23, ground - 1, 24, 1, mix(p.dark, INK, 0.5));
}

/** Duskwisp: five mist puffs and a torn skirt, twice the count of the shade. */
function duskwispCowl(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 22 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.35);
  // Five puffs in a cowl, counted, tallest in the middle.
  const puffs: [number, number, number][] = [[18, cy + 6, 5], [25, cy + 1, 7], [33, cy - 2, 8], [41, cy + 1, 7], [47, cy + 6, 5]];
  for (const [x, y, r] of puffs) {
    ellipse(g, x, y, r, r, fill);
    shadowRim(g, [[x - r, y], [x - 3, y - r], [x + 3, y - r], [x + r, y]], rim);
  }
  rect(g, 20, cy + 6, 26, 12, fill);
  shadowEyes(g, 28, cy + 4, 8, glow);
  // Skirt with five tears, counted, cut straight up into the fill.
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 5;
    poly(g, [[x, cy + 18], [x + 2, cy + 11], [x + 4, cy + 18]], mix(fill, p.dark, 0.25));
  }
  for (let i = 0; i < 5; i++) put(g, 21 + i * 5, cy + 17, rim);
  rect(g, 18, ground - 1, 32, 1, mix(p.dark, INK, 0.5));
}

/** Hollowling: a hooded figure with five bone ribs glowing inside a hollow chest. */
function hollowlingHood(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 24 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const bone = lighten(p.belly, 0.15);
  const glow = lighten(p.belly, 0.35);
  // Cloak: a straight-sided hood, flat hem, two thin arms.
  poly(g, [[27, cy + 10], [31, cy], [37, cy], [41, cy + 10], [40, cy + 22], [28, cy + 22]], fill);
  shadowRim(g, [[27, cy + 10], [31, cy], [37, cy], [41, cy + 10]], rim);
  rect(g, 23, cy + 12, 4, 9, fill);
  rect(g, 41, cy + 12, 4, 9, fill);
  // Five bone ribs, counted, 2 px apart, brighter than the fill and dark under each.
  for (let i = 0; i < 5; i++) {
    const y = cy + 13 + i * 2;
    rect(g, 31, y, 7, 1, bone);
    rect(g, 31, y + 1, 7, 1, p.dark);
  }
  shadowEyes(g, 31, cy + 5, 5, glow);
  rect(g, 29, ground - 1, 12, 1, mix(p.dark, INK, 0.5));
}

/** Hollowmaw: the hood opens into a long jaw of five bone teeth and a torn hem of seven. */
function hollowmawJaw(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 32 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const bone = lighten(p.belly, 0.15);
  const glow = lighten(p.belly, 0.35);
  // Taller hood, wider shoulders, long straight hem.
  poly(g, [[24, cy + 10], [30, cy - 1], [38, cy - 1], [44, cy + 10], [43, cy + 26], [25, cy + 26]], fill);
  shadowRim(g, [[24, cy + 10], [30, cy - 1], [38, cy - 2], [44, cy + 10]], rim);
  rect(g, 19, cy + 13, 5, 12, fill);
  rect(g, 44, cy + 13, 5, 12, fill);
  // Open jaw: a wedge cut of fill with five bone teeth along the upper lip.
  rect(g, 28, cy + 12, 12, 6, p.dark);
  for (let i = 0; i < 5; i++) {
    poly(g, [[28 + i * 2.4, cy + 12], [29 + i * 2.4, cy + 17], [30 + i * 2.4, cy + 12]], bone);
  }
  shadowEyes(g, 30, cy + 5, 6, glow);
  // Seven tatters, counted, along the hem.
  for (let i = 0; i < 7; i++) put(g, 26 + i * 2.5, cy + 25, rim);
  rect(g, 24, ground - 1, 20, 1, mix(p.dark, INK, 0.5));
}

/** Veilpup: a small quad under a veil of cloth with three torn slits. */
function veilpupCloth(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 13 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.35);
  // Low body and head, four thin legs; no fur reading, it is a cloth over a shape.
  ellipse(g, 30, cy + 5, 13, 6, fill);
  ellipse(g, 45, cy + 1, 7, 6, fill);
  shadowRim(g, [[18, cy + 3], [24, cy - 2], [34, cy - 2], [40, cy]], rim);
  shadowEyes(g, 43, cy - 2, 4, glow);
  // The veil hangs from the back with three torn slits, cut vertically.
  poly(g, [[24, cy - 4], [38, cy - 6], [40, cy + 8], [30, cy + 11], [24, cy + 8]], fill);
  shadowRim(g, [[24, cy - 4], [38, cy - 6]], rim);
  for (let i = 0; i < 3; i++) {
    const x = 28 + i * 4;
    rect(g, x, cy + 1, 1, 6, p.dark);
    put(g, x, cy + 7, rim);
  }
  for (const x of [22, 28, 36, 43]) rect(g, x, cy + 9, 2, ground - cy - 9, mix(p.dark, fill, 0.4));
  rect(g, 19, ground - 1, 28, 1, mix(p.dark, INK, 0.5));
}

/** Veilhound: a long hound wearing the veil, with five slits and a bone snout. */
function veilhoundVeil(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 18 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const bone = lighten(p.belly, 0.15);
  const glow = lighten(p.belly, 0.35);
  ellipse(g, 30, cy + 8, 17, 7, fill);
  ellipse(g, 50, cy + 1, 8, 6, fill);
  shadowRim(g, [[13, cy + 5], [22, cy - 1], [38, cy - 2], [45, cy - 1]], rim);
  poly(g, [[56, cy + 1], [62, cy + 3], [56, cy + 5]], bone);
  shadowEyes(g, 48, cy - 2, 5, glow);
  // The veil runs the whole back, five slits, and hangs to the ground.
  poly(g, [[16, cy - 8], [46, cy - 12], [54, cy + 6], [40, cy + 12], [20, cy + 10]], fill);
  shadowRim(g, [[16, cy - 8], [46, cy - 12]], rim);
  for (let i = 0; i < 5; i++) {
    const x = 22 + i * 5;
    rect(g, x, cy - 4, 1, 10, p.dark);
    put(g, x, cy + 6, rim);
  }
  for (const x of [20, 27, 34, 43]) rect(g, x, cy + 12, 3, ground - cy - 12, mix(p.dark, fill, 0.4));
  rect(g, 12, cy + 3, 5, 2, fill);
  rect(g, 12, ground - 1, 34, 1, mix(p.dark, INK, 0.5));
}

/** Dimmoth: a small moth with folded wings and three eye-spots, none on the outline. */
function dimmothFold(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 15 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.3);
  // Folded wings: a narrow triangle, upright, so the silhouette is tall and thin.
  poly(g, [[32, cy - 10], [24, cy + 4], [32, cy + 11], [40, cy + 4]], fill);
  shadowRim(g, [[32, cy - 10], [24, cy + 4]], rim);
  rect(g, 31, cy + 6, 3, 8, mix(fill, p.dark, 0.3));
  // Three eye-spots, counted, 1 px, set well inside the wings.
  put(g, 29, cy - 1, glow);
  put(g, 35, cy - 1, glow);
  put(g, 32, cy + 3, glow);
  // Two antennae: straight, hard angles, not a wisp.
  thickLine(g, 32, cy - 10, 28, cy - 15, 1, rim);
  thickLine(g, 32, cy - 10, 36, cy - 15, 1, rim);
  shadowEyes(g, 30, cy - 7, 3, glow);
  rect(g, 28, ground - 1, 9, 1, mix(p.dark, INK, 0.5));
}

/** Gloomwing: wings spread, a long rag tail, seven eye-spots: a different animal, not a bigger one. */
function gloomwingSpread(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 20 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.3);
  // Wide wings, 46 px across, horizontal: the opposite silhouette to Dimmoth's folded triangle.
  for (const d of [-1, 1]) {
    poly(g, [
      [32 + d * 4, cy - 2], [32 + d * 20, cy - 10], [32 + d * 23, cy + 2],
      [32 + d * 14, cy + 6], [32 + d * 5, cy + 4],
    ], fill);
    shadowRim(g, [[32 + d * 4, cy - 2], [32 + d * 20, cy - 10], [32 + d * 23, cy + 2]], rim);
    // A torn trailing edge: two notches per wing, not even teeth.
    poly(g, [[32 + d * 18, cy + 2], [32 + d * 19, cy + 8], [32 + d * 15, cy + 4]], mix(fill, p.dark, 0.3));
  }
  // A body between the wings, 8 px wide, so the wings hang off one mass and not off a pixel.
  ellipse(g, 32, cy + 1, 5, 6, fill);
  shadowRim(g, [[27, cy - 3], [32, cy - 5], [37, cy - 3]], rim);
  // Rag tail hanging behind, three strips counted.
  for (let i = 0; i < 3; i++) {
    rect(g, 30 + i * 2, cy + 6, 1, 10 + (i === 1 ? 4 : 0), fill);
    put(g, 30 + i * 2, cy + 10 + (i === 1 ? 4 : 0), rim);
  }
  // Seven eye-spots, counted, one pixel each, all inside the wings.
  for (const [x, y] of [[20, cy - 4], [24, cy - 6], [44, cy - 4], [40, cy - 6]]) put(g, x, y, glow);
  for (const [x, y] of [[18, cy + 1], [26, cy], [46, cy + 1]]) put(g, x, y, glow);
  shadowEyes(g, 30, cy - 4, 4, glow);
  thickLine(g, 32, cy - 4, 28, cy - 12, 1, rim);
  thickLine(g, 32, cy - 4, 36, cy - 12, 1, rim);
  rect(g, 26, ground - 1, 13, 1, mix(p.dark, INK, 0.5));
}

/** Sablet: a low dark cat with a bone mask and three bone claws. */
function sabletMask(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 12 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const bone = lighten(p.belly, 0.15);
  const glow = lighten(p.belly, 0.35);
  ellipse(g, 30, cy + 3, 14, 6, fill);
  ellipse(g, 45, cy - 1, 7, 6, fill);
  shadowRim(g, [[17, cy + 1], [24, cy - 3], [36, cy - 3], [41, cy - 1]], rim);
  // Bone mask over the face, with the eyes cut inside it.
  poly(g, [[42, cy - 6], [50, cy - 5], [51, cy + 1], [44, cy + 2]], bone);
  rect(g, 45, cy - 3, 2, 2, p.dark);
  rect(g, 48, cy - 3, 2, 2, p.dark);
  put(g, 45, cy - 2, glow);
  put(g, 48, cy - 2, glow);
  for (const [x, d] of [[43, -1], [49, 1]]) thickLine(g, x, cy - 8, x + d * 2, cy - 12, 1, fill);
  // Three bone claws, counted, on the front paw.
  for (let i = 0; i < 3; i++) put(g, 43 + i * 2, cy + 4, bone);
  for (const x of [21, 27, 36, 42]) rect(g, x, cy + 7, 2, ground - cy - 7, mix(p.dark, fill, 0.4));
  rect(g, 16, cy + 2, 5, 2, fill);
  rect(g, 18, ground - 1, 26, 1, mix(p.dark, INK, 0.5));
}

/** Grimlet: a hooded imp with three bone teeth and a hooked hand. */
function grimletTeeth(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 17 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const bone = lighten(p.belly, 0.15);
  const glow = lighten(p.belly, 0.35);
  // Small body, big hood, one hooked arm.
  poly(g, [[26, cy + 6], [30, cy - 3], [36, cy - 3], [40, cy + 6], [39, cy + 14], [27, cy + 14]], fill);
  shadowRim(g, [[26, cy + 6], [30, cy - 3], [36, cy - 3], [40, cy + 6]], rim);
  rect(g, 22, cy + 7, 4, 6, fill);
  thickLine(g, 40, cy + 8, 46, cy + 4, 2, fill);
  thickLine(g, 46, cy + 4, 45, cy + 9, 1, fill);
  put(g, 45, cy + 3, rim);
  // Three bone teeth, counted, in a dark mouth.
  rect(g, 29, cy + 8, 7, 3, p.dark);
  for (let i = 0; i < 3; i++) poly(g, [[29 + i * 2, cy + 8], [30 + i * 2, cy + 11], [31 + i * 2, cy + 8]], bone);
  shadowEyes(g, 30, cy + 4, 4, glow);
  for (const x of [29, 35]) rect(g, x, cy + 14, 2, ground - cy - 14, mix(p.dark, fill, 0.4));
  rect(g, 26, ground - 1, 14, 1, mix(p.dark, INK, 0.5));
}

/** Nocturne: a long serpent with a bone spine of five curved spikes. */
function nocturneSpine(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 4 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const bone = lighten(p.belly, 0.15);
  const glow = lighten(p.belly, 0.35);
  // One cable body in a shallow S, then the plates sit on it: the ink never splits.
  const ys = [0, -3, -5, -6, -5, -3, 0];
  for (let i = 0; i < 6; i++) {
    thickLine(g, 10 + i * 7, base - 8 + ys[i], 17 + i * 7, base - 8 + ys[i + 1], 3, fill);
  }
  shadowRim(g, [[10, base - 11], [24, base - 16], [38, base - 17], [52, base - 12]], rim);
  ellipse(g, 60, base - 11, 5, 4, fill);
  shadowEyes(g, 58, base - 12, 3, glow);
  // Five bone spikes, counted, along the spine, each curved with a bright tip.
  for (let i = 0; i < 5; i++) {
    const x = 18 + i * 8;
    const y = base - 16 + ys[i + 1];
    thickLine(g, x, y, x + 1, y - 5, 1, bone);
    thickLine(g, x + 1, y - 5, x + 3, y - 7, 1, bone);
    put(g, x + 3, y - 7, lighten(bone, 0.3));
  }
  rect(g, 20, base - 12, 3, ground - base + 12, fill);
  rect(g, 44, base - 13, 3, ground - base + 13, fill);
  rect(g, 8, ground - 1, 58, 1, mix(p.dark, INK, 0.5));
}

/** Umbrawraith: a tall column of smoke with seven tatters and two eyes deep inside. */
function umbrawraithSmoke(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 30 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.35);
  // A column that widens at the base and breaks into one torn edge at the top.
  poly(g, [[22, cy + 30], [26, cy + 8], [32, cy - 2], [38, cy + 6], [42, cy + 30]], fill);
  rect(g, 26, cy + 28, 12, 4, fill);
  shadowRim(g, [[22, cy + 30], [26, cy + 8], [31, cy - 2], [34, cy - 4]], rim);
  // Two long arms of smoke, straight, with a torn end each.
  for (const d of [-1, 1]) {
    thickLine(g, 32 + d * 6, cy + 8, 32 + d * 16, cy + 2, 3, fill);
    poly(g, [[32 + d * 16, cy + 2], [32 + d * 20, cy - 2], [32 + d * 18, cy + 4]], fill);
    put(g, 32 + d * 20, cy - 2, rim);
  }
  shadowEyes(g, 29, cy + 10, 5, glow);
  // Seven tatters, counted, along the hem, cut upward.
  for (let i = 0; i < 7; i++) {
    const x = 23 + i * 3;
    poly(g, [[x, cy + 30], [x + 1, cy + 25], [x + 2, cy + 30]], mix(fill, p.dark, 0.25));
    put(g, x + 1, cy + 25, rim);
  }
  rect(g, 21, ground - 1, 23, 1, mix(p.dark, INK, 0.5));
}

/** Nightwarden: a tall hooded warden with a lantern seam that glows between two plates. */
function nightwardenHood(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const cy = ground - 34 + bob;
  const fill = mix(p.dark, INK, 0.42);
  const rim = lighten(p.belly, 0.25);
  const glow = lighten(p.belly, 0.35);
  // Tall straight cloak, wide shoulders, flat hem: the heaviest Gloom read by height and width.
  poly(g, [[22, cy + 12], [28, cy], [37, cy], [43, cy + 12], [44, ground - 1], [21, ground - 1]], fill);
  shadowRim(g, [[22, cy + 12], [28, cy], [37, cy - 1], [43, cy + 12]], rim);
  // Two long sleeves hanging straight, not arms.
  // Arms are folds inside the cloak, not separate sleeves: a 1 px join shears apart on the hurt
  // warp, which is the same fault Scoria and Sandwrithe taught.
  rect(g, 24, cy + 14, 3, 15, mix(fill, p.dark, 0.5));
  rect(g, 39, cy + 14, 3, 15, mix(fill, p.dark, 0.5));
  put(g, 24, cy + 14, rim);
  put(g, 41, cy + 14, rim);
  // A solid spine down the middle: a tall thin figure cannot be split by the hurt shear.
  rect(g, 30, cy + 2, 5, ground - cy - 2, mix(fill, p.dark, 0.35));
  // The lantern seam: a 1 px glowing line between two plate edges, inside the cloak.
  rect(g, 31, cy + 16, 1, 12, p.dark);
  rect(g, 32, cy + 16, 1, 12, glow);
  rect(g, 33, cy + 16, 1, 12, p.dark);
  shadowEyes(g, 30, cy + 6, 5, glow);
  // Five counted studs on the hem, brighter than the fill.
  for (let i = 0; i < 5; i++) put(g, 26 + i * 4, ground - 4, rim);
  rect(g, 21, ground - 1, 24, 1, mix(p.dark, INK, 0.5));
}

/** Cobblet: three river stones stacked and walking, off-axis because it is about to fall. */
function cobbletStack(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 2 + bob;
  const edge = mix(p.dark, INK, 0.5);
  const stone = mix(p.body, p.belly, 0.4);
  const lit = lighten(stone, 0.22);
  const seam = lighten(p.belly, 0.15);
  // Three river stones, each rounded on the outside and cut flat where the next one rests.
  const stones: [number, number, number, number][] = [[19, base - 9, 15, 11], [22, base - 15, 11, 7], [25, base - 20, 8, 6]];
  for (let i = 0; i < stones.length; i++) {
    const [x, y, w, h] = stones[i];
    const lean = i * 2;
    ellipse(g, x + w / 2 + lean, y + h / 2, w / 2, h / 2, i % 2 === 0 ? stone : mix(stone, p.dark, 0.2));
    rect(g, x + 1 + lean, y + 1, w - 2, 1, lit);
    rect(g, x + lean, y + h - 1, w, 1, p.dark);
    put(g, x + lean, y + 1, edge);
    put(g, x + w - 1 + lean, y + h - 1, edge);
  }
  // One seam of pale grit where the top stone sits, and two chip legs on the ground.
  rect(g, 27, base - 15, 5, 1, seam);
  for (const x of [22, 30]) {
    rect(g, x, base - 2, 3, 2, mix(stone, p.dark, 0.35));
    put(g, x, base - 1, edge);
  }
  eye(g, 27, base - 17, 2, 3);
  eye(g, 32, base - 17, 2, 3);
  rect(g, 19, ground - 1, 18, 1, edge);
}

/** Icikle: a knee-high icicle on stub legs, chipped at the face, dripping into a boot puddle. */
function icikleShard(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const ground = 60;
  const base = ground - 3 + bob;
  const edge = mix(p.dark, INK, 0.35);
  const ice = mix(p.light, p.belly, 0.35);
  const glass = lighten(ice, 0.3);
  const deep = mix(p.dark, p.body, 0.4);
  // A tapered shard with two straight facet lines and a flat face.
  poly(g, [[26, base - 20], [34, base - 22], [38, base - 4], [22, base - 4]], ice);
  poly(g, [[26, base - 20], [30, base - 19], [31, base - 4], [22, base - 4]], glass);
  thickLine(g, 30, base - 19, 31, base - 4, 1, deep);
  thickLine(g, 34, base - 22, 38, base - 4, 1, deep);
  put(g, 26, base - 20, edge);
  put(g, 34, base - 22, edge);
  // The chip: one notch out of the upper face, 3 px deep, not a smooth edge.
  poly(g, [[31, base - 18], [34, base - 18], [33, base - 15]], deep);
  // Stub legs, 2 px, both on the ground, and meltwater under them.
  rect(g, 25, base - 4, 3, 4, ice);
  rect(g, 32, base - 4, 3, 4, ice);
  // The puddle is shaped like a boot and it overlaps both legs, so it is one mass of ink.
  poly(g, [[21, ground - 1], [21, ground - 4], [30, ground - 4], [33, ground - 3], [36, ground - 1]], mix(ice, p.dark, 0.15));
  rect(g, 21, ground - 4, 12, 1, glass);
  eye(g, 28, base - 12, 2, 3);
  eye(g, 33, base - 13, 2, 3);
  // One dripping bead, counted, still on the shard: a bead in the air would be a second mass.
  put(g, 37, base - 4, glass);
  put(g, 37, base - 3, glass);
  rect(g, 20, ground - 1, 18, 1, edge);
}



/* ------------------------------------------------------------------ verdant evolutions
 *
 * The owner's drawn set: thirty Route 1 evolutions at 96 px in about fourteen colours. These plans
 * follow that sheet for the twelve Verdant ones: the same silhouette, the same carrying feature, the
 * same colour family, with the face built as a face and not as two dots on a blob.
 *
 * Shared rules, so the twelve read as one roster: one main material in three bands, one small
 * repeated accent, ink only from `finish()`, and the head the largest mass on the sprite.
 */

/** The twelve Verdant Route 1 evolutions that follow the drawn sheet. */
const VERDANT_EVO = new Set([
  'Loamling',
  'Mossheart',
  'Oakenby',
  'Timberlord',
  'Frondrake',
  'Elderfrond',
  'Vinewrithe',
  'Petalash',
  'Stalkthorn',
  'Rootgrave',
  'Thistlevine',
  'Briarwold',
]);

/** The Verdant ramp itself, for foliage: the accent hue of a Tide or Gale sprite is cold and reads as ice. */
const VE_GREEN = { base: '#5aa03c', lit: '#b6e07a', dark: '#25502a' };
/** The warm second material the sheet uses for a face, a frond or a petal. */
const VE_CREAM = { base: '#e6dcb4', lit: '#f7f2dc', dark: '#a89a6c' };
/** The gold the sheet puts on Elderfrond's mane and Petalash's spikes. */
const VE_GOLD = { base: '#e0b526', lit: '#ffe98a', dark: '#7a5c07' };
/** The stone heart in Briarwold and the maroon petals of Petalash. */
const VE_STONE = { base: '#97815f', lit: '#d3c3a2', dark: '#4d3f2b' };
const VE_MAROON = { base: '#8a3a2a', lit: '#c96a3f', dark: '#4d1f14' };

/** One material in three bands, plus a pale second material and a small accent. */
interface Vtone {
  base: string;
  lit: string;
  dark: string;
  deep: string;
  pale: string;
  paleDark: string;
  accent: string;
}

function veTone(p: Pal): Vtone {
  return {
    base: p.body,
    lit: p.light,
    dark: p.dark,
    deep: mix(p.dark, INK, 0.4),
    pale: p.belly,
    paleDark: mix(p.belly, p.dark, 0.45),
    accent: p.accent,
  };
}

/**
 * Bark, for the tree line. Oakenby and Timberlord are a brown tree with green leaves, so the body is
 * the Stone family's own ramp and the leaves take the Verdant green: the two materials swap roles.
 */
function veBark(): Vtone {
  const base = mix('#97815f', '#4d3f2b', 0.35);
  return {
    base,
    lit: mix('#97815f', '#d3c3a2', 0.4),
    dark: mix('#4d3f2b', INK, 0.05),
    deep: mix('#4d3f2b', INK, 0.35),
    pale: '#d3c3a2',
    paleDark: mix('#97815f', INK, 0.15),
    accent: VE_GREEN.base,
  };
}

/** A round eye with the value split, a brow, and a lit pixel: the family's face, not two dots. */
function veEye(g: Grid, x: number, y: number, w: number, h: number, iris?: string): void {
  rect(g, x, y, w, h, EYE_W);
  rect(g, x + Math.max(1, w - 2), y + 1, Math.min(2, w - 1), h - 2, INK);
  put(g, x + 1, y + 1, '#ffffff');
  if (iris) {
    put(g, x + 1, y + 2, iris);
    put(g, x + 1, y + 3, darken(iris, 0.22));
  }
  rect(g, x, y + h, w, 1, INK);
}

/**
 * Two eyes on one line, each under its own brow. `mood` tilts the brows: a friendly creature's rise
 * away from the face, an angry one's fall toward the nose.
 */
function veEyes(
  g: Grid,
  cx: number,
  y: number,
  gap: number,
  w: number,
  h: number,
  brow: 0 | 1 | 2 = 1,
  iris?: string,
): void {
  const lx = cx - gap - w + 1;
  const rx2 = cx + gap - 1;
  veEye(g, lx, y, w, h, iris);
  veEye(g, rx2, y, w, h, iris);
  if (!brow) return;
  // 1 = friendly (outer end up), 2 = angry (inner end up), so the same face reads two ways.
  const lift = brow === 1 ? 1 : -1;
  thickLine(g, lx - 1, y - 2 - lift, lx + w - 2, y - 2 + lift, 1, INK);
  thickLine(g, rx2 + w, y - 2 - lift, rx2 + 1, y - 2 + lift, 1, INK);
}

/** A mouth: the shapes this roster needs, one pixel tall where it can be. */
function veMouth(g: Grid, cx: number, y: number, half: number, kind: 'smile' | 'grin' | 'frown' | 'open' | 'flat'): void {
  if (kind === 'smile') {
    for (let i = -half; i <= half; i++) put(g, cx + i, y + (Math.abs(i) === half ? 0 : 1), INK);
    return;
  }
  if (kind === 'frown') {
    for (let i = -half; i <= half; i++) put(g, cx + i, y + (Math.abs(i) === half ? 1 : 0), INK);
    return;
  }
  if (kind === 'flat') {
    rect(g, cx - half, y, half * 2 + 1, 1, INK);
    return;
  }
  if (kind === 'open') {
    rect(g, cx - half, y, half * 2 + 1, 3, INK);
    rect(g, cx - half + 1, y + 1, Math.max(1, half * 2 - 1), 2, mix(VE_MAROON.dark, INK, 0.3));
    return;
  }
  // grin: a wide line with a tooth row along the top
  rect(g, cx - half, y, half * 2 + 1, 3, INK);
  for (let i = -half + 1; i < half; i += 2) rect(g, cx + i, y, 1, 1, EYE_W);
}

/** One leaf: a wedge with a midrib, pointing `dir` from (x, y). */
function veLeaf(g: Grid, x: number, y: number, len: number, dir: number, rise: number, col: string, edge: string, fat = 0.42): void {
  const tipX = x + dir * len;
  const tipY = y + rise;
  poly(g, [[x, y], [tipX, tipY], [x + dir * Math.round(len * 0.55), y + Math.round(len * fat)], [x + dir, y + 3]], col);
  thickLine(g, x, y, tipX, tipY, 1, edge);
}

/** A tuft of grass or moss: three blades of different heights. */
function veTuft(g: Grid, x: number, y: number, h: number, col: string, edge: string): void {
  poly(g, [[x - 2, y], [x - 1, y - h], [x, y]], col);
  poly(g, [[x, y], [x + 2, y - h - 2], [x + 3, y]], col);
  poly(g, [[x + 2, y], [x + 4, y - h + 1], [x + 5, y]], col);
  thickLine(g, x - 1, y, x - 1, y - h, 1, edge);
  thickLine(g, x + 2, y, x + 2, y - h - 2, 1, edge);
}

/** A hooked thorn, the collar the Spriglet line wears from stage two on. */
function veThorn(g: Grid, x: number, y: number, dir: number, len: number): void {
  poly(g, [[x, y], [x + dir * len, y - len], [x + dir * (len - 1), y - 1]], mix('#8a6a3a', INK, 0.15));
  thickLine(g, x, y, x + dir * len, y - len, 1, INK);
}

/** A fat leaf: a four-point blade with real width at the middle, so it reads as a leaf at 1x. */
function veBlade(g: Grid, x: number, y: number, len: number, dir: number, rise: number, width: number, col: string, edge: string): void {
  const tx = x + dir * len;
  const ty = y + rise;
  const mx = x + dir * Math.round(len * 0.45);
  const my = y + Math.round(rise * 0.45);
  poly(g, [
    [x, y],
    [mx - Math.round(dir * width * 0.4), my - Math.round(width * 0.8)],
    [tx, ty],
    [mx + Math.round(dir * width * 0.4), my + Math.round(width * 0.8)],
  ], col);
  thickLine(g, x, y, tx, ty, 1, edge);
}

/** The contact shadow every plan in this set puts down, so the sprite sits on the tile. */
function veGround(g: Grid, x0: number, x1: number, ground: number, tint = '#12200f'): void {
  for (let x = x0; x <= x1; x++) put(g, x, ground, mix(INK, tint, 0.5));
  for (let x = x0 + 2; x <= x1 - 2; x += 2) put(g, x, ground, mix(INK, tint, 0.25));
}

/**
 * Loamling: a mossy basin of soil, the size of a washbasin, its back grown into a shallow bowl.
 * The bowl is the shape; the still water and the moss rim are the features; the face is on the wall.
 */
function veLoamling(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 32;
  const rimY = 34 + bob;
  // Two stubby feet, so the basin stands rather than sits.
  rect(g, cx - 11, ground - 5, 7, 5, t.dark);
  rect(g, cx + 4, ground - 5, 7, 5, t.deep);
  rect(g, cx - 11, ground - 1, 7, 1, INK);
  rect(g, cx + 4, ground - 1, 7, 1, INK);
  // The basin wall: wide at the rim, narrower at the foot, one rounded bowl.
  const bowl: [number, number][] = [
    [cx - 17, rimY + 2], [cx - 16, rimY + 9], [cx - 11, ground - 5], [cx - 4, ground - 4],
    [cx + 4, ground - 4], [cx + 11, ground - 5], [cx + 16, rimY + 9], [cx + 17, rimY + 2],
  ];
  poly(g, bowl, t.base);
  poly(g, [[cx - 15, rimY + 4], [cx - 8, rimY + 7], [cx - 8, ground - 6], [cx - 13, ground - 6]], t.lit);
  poly(g, [[cx + 9, rimY + 6], [cx + 15, rimY + 4], [cx + 14, ground - 6], [cx + 9, ground - 6]], t.dark);
  // The rim: a pale moss lip, then the dark water inside it with one pale glint.
  ellipse(g, cx, rimY + 1, 16, 4, t.paleDark);
  ellipse(g, cx, rimY, 16, 3, t.pale);
  ellipse(g, cx, rimY + 1, 9, 2, mix('#33402a', INK, 0.35));
  put(g, cx - 4, rimY, EYE_W);
  put(g, cx - 3, rimY, mix(EYE_W, t.pale, 0.5));
  // Moss tufts on the rim, and the seed-head frond off the back right.
  veTuft(g, cx - 13, rimY - 1, 4, VE_GREEN.lit, VE_GREEN.dark);
  veTuft(g, cx + 10, rimY - 2, 5, VE_GREEN.lit, VE_GREEN.dark);
  thickLine(g, cx + 12, rimY, cx + 15, rimY - 7, 2, VE_GREEN.dark);
  veLeaf(g, cx + 15, rimY - 7, 8, 1, -3, VE_GREEN.base, VE_GREEN.dark);
  veLeaf(g, cx + 15, rimY - 7, 6, -1, -6, VE_GREEN.lit, VE_GREEN.dark);
  veLeaf(g, cx + 15, rimY - 6, 6, 1, 3, VE_GREEN.base, VE_GREEN.dark);
  // The face on the front wall: two eyes with soft brows, a wide smiling mouth.
  veEyes(g, cx, rimY + 9, 5, 4, 5, 1, eyeIris(p));
  veMouth(g, cx, rimY + 17, 4, 'smile');
  veGround(g, cx - 15, cx + 15, ground);
  ctx.geo = { cx, cy: rimY + 8, rx: 17, ry: 13, hx: cx, hy: rimY + 11, hr: 9, legTop: ground - 5, ground };
}

/**
 * Mossheart: the basin has grown into a hollow stump with a heartbeat under the soil. The trunk is a
 * mound and not a box, the moss hangs off the rim, and the face is Loamling's, one head lower.
 */
function veMossheart(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 32;
  const rimY = 24 + bob;
  // Feet: two stubs, because the hill is heavier than the basin was.
  rect(g, cx - 12, ground - 5, 8, 5, t.dark);
  rect(g, cx + 4, ground - 5, 8, 5, t.dark);
  rect(g, cx - 12, ground - 1, 8, 1, INK);
  rect(g, cx + 4, ground - 1, 8, 1, INK);
  // The body: a slow hill, wider than it is tall, with the moss running over the shoulder.
  const hill: [number, number][] = [
    [cx - 15, ground - 2], [cx - 16, rimY + 12], [cx - 11, rimY + 3], [cx - 4, rimY - 1], [cx + 4, rimY - 1],
    [cx + 11, rimY + 4], [cx + 16, rimY + 13], [cx + 15, ground - 2],
  ];
  poly(g, hill, t.base);
  poly(g, [[cx - 13, ground - 4], [cx - 14, rimY + 13], [cx - 9, rimY + 5], [cx - 3, rimY + 2], [cx - 3, ground - 4]], t.lit);
  poly(g, [[cx + 6, rimY + 3], [cx + 12, rimY + 6], [cx + 14, rimY + 14], [cx + 13, ground - 4], [cx + 6, ground - 4]], t.dark);
  for (const x of [cx - 3, cx + 3]) rect(g, x, rimY + 16, 1, ground - rimY - 22, t.deep);
  // The opening: a real arch in the front of the hill, with a cut moss lip around it.
  ellipse(g, cx, ground - 11, 9, 10, t.paleDark);
  ellipse(g, cx, ground - 11, 8, 9, mix('#20301d', INK, 0.5));
  ellipse(g, cx, ground - 12, 6, 7, mix('#20301d', INK, 0.75));
  // The inner wall, lit on the left and dark on the right, so the opening has depth.
  poly(g, [[cx - 8, ground - 16], [cx - 5, ground - 18], [cx - 5, ground - 6], [cx - 8, ground - 4]], mix('#20301d', VE_GREEN.base, 0.45));
  poly(g, [[cx + 5, ground - 18], [cx + 8, ground - 16], [cx + 8, ground - 4], [cx + 5, ground - 6]], mix('#20301d', INK, 0.85));
  // The floor of the opening, catching light.
  thickLine(g, cx - 6, ground - 3, cx + 6, ground - 3, 1, mix(VE_GREEN.dark, INK, 0.3));
  // The lit lip over the top of the arch.
  for (let i = -7; i <= 7; i++) {
    const y = ground - 21 + Math.round(Math.abs(i) * 0.35);
    put(g, cx + i, y, i % 2 ? VE_GREEN.lit : VE_GREEN.base);
  }
  // The moss fringe over the opening.
  for (let i = -8; i <= 8; i += 4) {
    const d = 3 + ((i + 8) % 4);
    poly(g, [[cx + i - 2, ground - 21], [cx + i + 2, ground - 21], [cx + i + 1, ground - 21 + d]], i % 2 ? VE_GREEN.base : VE_GREEN.lit);
  }
  // Two leaf sprigs at the shoulder, one each side.
  veBlade(g, cx - 13, rimY + 6, 8, -1, -5, 5, VE_GREEN.base, VE_GREEN.dark);
  veBlade(g, cx + 13, rimY + 5, 8, 1, -6, 5, VE_GREEN.lit, VE_GREEN.dark);
  // Loamling's eyes and smile above the opening, so the line reads as one creature growing.
  veEyes(g, cx, rimY + 7, 4, 3, 4, 1, eyeIris(p));
  veMouth(g, cx, rimY + 14, 3, 'smile');
  veGround(g, cx - 14, cx + 14, ground);
  ctx.geo = { cx, cy: rimY + 12, rx: 16, ry: 30, hx: cx, hy: rimY + 10, hr: 9, legTop: ground - 5, ground };
}

/**
 * Oakenby: a sapling on two legs with a hollow belly and a stolen acorn. The design puts the face on
 * a rosette of leaves for a head, so the leaves are the head and the trunk is the body.
 */
function veOakenby(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const bark = veBark();
  const ground = 60;
  const cx = 32;
  const cy = 43 + bob;
  // Two short legs, splayed, with a gap between them.
  for (const [x, d] of [[cx - 7, -2], [cx + 2, 2]] as [number, number][]) {
    poly(g, [[x, cy + 6], [x + 6, cy + 6], [x + 6 + d, ground - 1], [x + 1 + d, ground - 1]], bark.dark);
    rect(g, x + 1 + d, ground - 1, 5, 1, INK);
  }
  // Two short arms at the shoulders.
  for (const dir of [-1, 1] as const) {
    thickLine(g, cx + dir * 7, cy - 1, cx + dir * 12, cy + 3, 2, bark.dark);
    put(g, cx + dir * 13, cy + 4, bark.base);
    put(g, cx + dir * 13, cy + 5, bark.deep);
  }
  // The trunk body: a rounded acorn of bark, widest at the belly, with two seam lines.
  const body: [number, number][] = [
    [cx - 8, cy - 6], [cx - 10, cy + 1], [cx - 8, cy + 7], [cx + 8, cy + 7], [cx + 10, cy + 1], [cx + 8, cy - 6],
  ];
  poly(g, body, bark.base);
  ellipse(g, cx, cy + 1, 9, 7, bark.base);
  poly(g, [[cx - 7, cy - 4], [cx - 3, cy - 3], [cx - 3, cy + 5], [cx - 6, cy + 5]], bark.lit);
  poly(g, [[cx + 4, cy - 3], [cx + 7, cy - 4], [cx + 6, cy + 6], [cx + 4, cy + 6]], bark.dark);
  // The hollow belly, with the stolen acorn rattling in it.
  ellipse(g, cx, cy + 3, 6, 5, bark.paleDark);
  ellipse(g, cx, cy + 3, 5, 4, mix('#241a12', INK, 0.2));
  rect(g, cx - 1, cy + 3, 3, 3, mix(VE_GOLD.base, VE_CREAM.dark, 0.55));
  put(g, cx, cy + 2, VE_CREAM.lit);
  // The head: a short trunk neck, with six broad leaves set around it as a collar.
  const hy = cy - 15;
  rect(g, cx - 3, hy + 2, 7, 9, bark.base);
  rect(g, cx - 2, hy + 2, 3, 8, bark.lit);
  rect(g, cx + 2, hy + 3, 2, 7, bark.dark);
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + ((i - 2.5) / 6) * Math.PI * 2;
    const len = 11;
    const tipX = Math.round(cx + Math.cos(a) * len);
    const tipY = Math.round(hy + Math.sin(a) * (len - 2));
    const col = i % 2 ? VE_GREEN.base : VE_GREEN.lit;
    // A broad leaf, wide at the middle, with a midrib, so it reads as a leaf and not a spike.
    poly(g, [
      [Math.round(cx + Math.cos(a - 0.6) * 3), Math.round(hy + Math.sin(a - 0.6) * 3)],
      [Math.round(cx + Math.cos(a - 0.42) * (len - 2)), Math.round(hy + Math.sin(a - 0.42) * (len - 2))],
      [tipX, tipY],
      [Math.round(cx + Math.cos(a + 0.42) * (len - 2)), Math.round(hy + Math.sin(a + 0.42) * (len - 2))],
      [Math.round(cx + Math.cos(a + 0.6) * 3), Math.round(hy + Math.sin(a + 0.6) * 3)],
    ], col);
    thickLine(g, Math.round(cx + Math.cos(a) * 4), Math.round(hy + Math.sin(a) * 4), tipX, tipY, 1, VE_GREEN.dark);
    put(g, Math.round(cx + Math.cos(a) * 7) + 1, Math.round(hy + Math.sin(a) * 7), VE_GREEN.dark);
  }
  // The face on the neck, under the leaves.
  veEyes(g, cx, hy + 5, 2, 2, 3, 1, eyeIris(p));
  veMouth(g, cx, hy + 9, 1, 'smile');
  veGround(g, cx - 10, cx + 10, ground, '#241a10');
  ctx.geo = { cx, cy: hy + 4, rx: 13, ry: 30, hx: cx, hy: hy + 6, hr: 9, legTop: cy + 6, ground };
}

/**
 * Timberlord: the same tree, grown. The trunk is a person, the belly a burrow, the branches a coat,
 * and the rosette has opened into a canopy of leaves. Same face, same place, bigger.
 */
function veTimberlord(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const bark = veBark();
  const ground = 60;
  const cx = 32;
  const cy = 46 + bob;
  // Root legs: four, splayed, each with its own foot line.
  for (const [x, d] of [[cx - 14, -3], [cx - 8, 1], [cx + 1, -1], [cx + 7, 3]] as [number, number][]) {
    poly(g, [[x, cy + 6], [x + 7, cy + 6], [x + 7 + d, ground - 1], [x + 2 + d, ground - 1]], bark.dark);
    rect(g, x + 2 + d, ground - 1, 5, 1, INK);
  }
  // The trunk: 22 wide at the shoulders, flaring at the foot.
  const trunk: [number, number][] = [
    [cx - 11, cy - 16], [cx - 12, cy + 2], [cx - 10, cy + 7], [cx + 10, cy + 7], [cx + 12, cy + 2], [cx + 11, cy - 16],
  ];
  poly(g, trunk, bark.base);
  poly(g, [[cx - 10, cy - 14], [cx - 4, cy - 12], [cx - 4, cy + 5], [cx - 9, cy + 5]], bark.lit);
  poly(g, [[cx + 5, cy - 12], [cx + 10, cy - 14], [cx + 9, cy + 5], [cx + 5, cy + 5]], bark.dark);
  for (const x of [cx - 6, cx - 1, cx + 4]) rect(g, x, cy - 11, 1, 15, bark.deep);
  // The belly burrow: a small dark hole low in the trunk, with a stone at the lip of it.
  poly(g, [[cx - 4, cy + 6], [cx - 4, cy + 2], [cx - 2, cy], [cx + 2, cy], [cx + 4, cy + 2], [cx + 4, cy + 6]], mix('#241a12', INK, 0.25));
  rect(g, cx - 1, cy + 4, 3, 2, bark.paleDark);
  // Two branch arms, each ending in a clump of fat leaves.
  for (const dir of [-1, 1] as const) {
    thickLine(g, cx + dir * 11, cy - 10, cx + dir * 15, cy - 14, 3, bark.base);
    thickLine(g, cx + dir * 11, cy - 9, cx + dir * 14, cy - 13, 1, bark.lit);
    veBlade(g, cx + dir * 15, cy - 14, 8, dir, -4, 6, VE_GREEN.base, VE_GREEN.dark);
    veBlade(g, cx + dir * 15, cy - 14, 7, dir, 3, 5, VE_GREEN.lit, VE_GREEN.dark);
  }
  // The face, high in the trunk: eyes under heavy brows, a bark nose, a shut mouth under a moustache.
  veEyes(g, cx, cy - 14, 5, 4, 5, 0, eyeIris(p));
  rect(g, cx - 10, cy - 17, 6, 1, INK);
  rect(g, cx + 4, cy - 17, 6, 1, INK);
  rect(g, cx - 1, cy - 10, 2, 4, bark.deep);
  rect(g, cx - 6, cy - 6, 12, 2, bark.dark);
  rect(g, cx - 6, cy - 6, 12, 1, bark.lit);
  rect(g, cx - 4, cy - 2, 8, 1, INK);
  // The canopy: nine fat blades off the crown, tallest at the back.
  for (let i = -4; i <= 4; i++) {
    const len = 10 - Math.abs(i);
    veBlade(g, cx, cy - 16, len + 4, i < 0 ? -1 : 1, -len, 6, i % 2 ? VE_GREEN.base : VE_GREEN.lit, VE_GREEN.dark);
  }
  // Moss patches on the lit side, the small repeated accent.
  for (const [x, y] of [[cx - 9, cy - 4], [cx - 7, cy + 1], [cx + 8, cy - 7]] as [number, number][]) {
    rect(g, x, y, 2, 2, VE_GREEN.base);
  }
  veGround(g, cx - 14, cx + 14, ground, '#241a10');
  ctx.geo = { cx, cy: cy - 8, rx: 16, ry: 34, hx: cx, hy: cy - 12, hr: 10, legTop: cy + 6, ground };
}

/**
 * Frondrake: a fern-furred kit grown into a drake, fronds down its spine that lift when it runs. The
 * sheet's pose: head to the left and high, front weight on the near leg, tail curled over the back.
 */
function veFrondrake(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 34;
  const by = 42 + bob;
  // Four legs: short, with a foot each. The near pair is one band darker.
  for (const [x, w] of [[cx - 12, 5], [cx - 6, 5], [cx + 8, 5], [cx + 14, 5]] as [number, number][]) {
    rect(g, x, by + 8, w, ground - by - 8, t.dark);
    rect(g, x, ground - 2, w + 1, 2, t.deep);
    rect(g, x, ground - 1, w + 1, 1, INK);
  }
  // The tail: up off the haunch and curling over the back, with a pale frond at the tip.
  const tail: [number, number][] = [[cx + 18, by + 4], [cx + 24, by - 2], [cx + 22, by - 10], [cx + 15, by - 12]];
  for (let i = 0; i < tail.length - 1; i++) {
    thickLine(g, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 4, t.base);
    thickLine(g, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], 1, t.dark);
  }
  veLeaf(g, cx + 15, by - 12, 7, -1, -4, VE_CREAM.base, VE_CREAM.dark);
  // The body: one long mass from the chest to the haunch, a dark back plane above it.
  const body: [number, number][] = [
    [cx - 14, by - 4], [cx - 16, by + 5], [cx - 10, by + 10], [cx + 12, by + 10], [cx + 19, by + 3], [cx + 17, by - 6], [cx + 2, by - 9],
  ];
  poly(g, body, t.base);
  poly(g, [[cx - 13, by - 3], [cx - 2, by - 8], [cx + 10, by - 7], [cx + 4, by - 1]], t.dark);
  poly(g, [[cx - 14, by + 2], [cx - 9, by + 1], [cx - 8, by + 8], [cx - 12, by + 8]], t.lit);
  // The chest, a pale front the sheet keeps for the whole family.
  poly(g, [[cx - 15, by + 2], [cx - 9, by + 1], [cx - 8, by + 9], [cx - 13, by + 9]], t.pale);
  // The neck and head: a big head on a short neck, muzzle to the left.
  thickLine(g, cx - 12, by - 2, cx - 15, by - 12, 5, t.base);
  const hx = cx - 18;
  const hy = by - 18;
  ellipse(g, hx, hy, 9, 8, t.base);
  poly(g, [[hx - 9, hy - 1], [hx - 8, hy + 5], [hx - 1, hy + 6], [hx, hy - 2]], t.lit);
  ellipse(g, hx - 6, hy + 3, 5, 4, t.pale);
  // The frond crest: three pale feathers off the crown, one each side and one over the brow.
  for (const [dx, dy, len] of [[1, -7, 10], [-6, -6, 8], [6, -4, 8]] as [number, number, number][]) {
    veLeaf(g, hx + dx, hy + dy, len, dx >= 0 ? 1 : -1, -5, VE_CREAM.base, VE_CREAM.dark);
  }
  // Shoulder and spine fronds, pale, folding back.
  for (const [x, y, len, dir] of [[cx - 9, by - 6, 8, -1], [cx - 1, by - 8, 9, -1], [cx + 8, by - 8, 8, -1]] as [number, number, number, number][]) {
    veLeaf(g, x, y, len, dir, -6, VE_CREAM.base, VE_CREAM.dark);
  }
  // The face: two eyes with soft brows, a nose, a small mouth. Eyes on the head, not on the shoulder.
  veEyes(g, hx + 1, hy - 2, 3, 3, 4, 1, eyeIris(p));
  rect(g, hx - 8, hy + 2, 2, 2, INK);
  veMouth(g, hx - 5, hy + 7, 2, 'smile');
  veGround(g, cx - 16, cx + 22, ground);
  ctx.geo = { cx, cy: hy + 6, rx: 19, ry: 26, hx, hy, hr: 10, legTop: by + 8, ground };
}

/**
 * Elderfrond: the same drake grown into a grove on four legs. Growth is the fronds becoming a mane
 * and the body a longer mass; the face and the pale chest stay where they were.
 */
function veElderfrond(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 34;
  const by = 46 + bob;
  // Four heavy legs, each with a shoulder and a foot.
  for (const [x, w] of [[cx - 14, 6], [cx - 7, 6], [cx + 9, 6], [cx + 16, 6]] as [number, number][]) {
    rect(g, x, by + 4, w, ground - by - 4, t.dark);
    rect(g, x, ground - 3, w + 1, 3, t.deep);
    rect(g, x, ground - 1, w + 1, 1, INK);
  }
  // The tail: a thick brush low at the back.
  thickLine(g, cx + 18, by + 1, cx + 26, by - 5, 4, t.base);
  thickLine(g, cx + 18, by + 2, cx + 26, by - 4, 1, t.dark);
  for (const dy of [-3, 0, 3]) {
    veLeaf(g, cx + 26, by - 5 + dy, 6, 1, dy, VE_GREEN.base, VE_GREEN.dark);
  }
  // The body: long, low at the shoulders, high at the haunch.
  const body: [number, number][] = [
    [cx - 16, by - 6], [cx - 18, by + 4], [cx - 12, by + 8], [cx + 14, by + 8], [cx + 21, by + 1], [cx + 19, by - 7], [cx + 2, by - 10],
  ];
  poly(g, body, t.base);
  poly(g, [[cx - 15, by - 5], [cx - 1, by - 10], [cx + 12, by - 8], [cx + 4, by - 2]], t.dark);
  poly(g, [[cx - 16, by + 2], [cx - 10, by + 1], [cx - 9, by + 7], [cx - 13, by + 7]], t.pale);
  // The neck, dropped, and the head carried low: that is the sheet's pose.
  thickLine(g, cx - 13, by - 4, cx - 16, by - 9, 6, t.base);
  const hx = cx - 20;
  const hy = by - 12;
  ellipse(g, hx, hy, 10, 8, t.base);
  poly(g, [[hx - 10, hy], [hx - 9, hy + 6], [hx, hy + 6], [hx + 1, hy - 3]], t.lit);
  ellipse(g, hx - 6, hy + 4, 6, 4, t.pale);
  // The mane: one mass from the brow over the shoulders to the tail, with cut edges and gold tips.
  const mane: [number, number][] = [
    [hx - 6, hy - 6], [hx + 4, hy - 9], [cx - 2, by - 12], [cx + 10, by - 12], [cx + 20, by - 8],
    [cx + 22, by - 2], [cx + 16, by - 1], [cx + 12, by - 5], [cx + 6, by - 4], [cx + 2, by - 7], [hx + 2, hy - 2],
  ];
  poly(g, mane, VE_GREEN.base);
  poly(g, [[hx - 5, hy - 6], [hx + 3, hy - 8], [cx - 3, by - 11], [cx + 8, by - 11], [cx + 6, by - 8], [hx + 1, hy - 3]], VE_GREEN.lit);
  // The top plane of the mane, lit, and its dark under edge, so the mass has two faces.
  poly(g, [[hx - 4, hy - 7], [cx - 2, by - 13], [cx + 10, by - 13], [cx + 19, by - 9], [cx + 12, by - 10], [cx + 2, by - 10], [hx + 2, hy - 6]], VE_GREEN.lit);
  thickLine(g, hx + 1, hy - 2, cx + 2, by - 7, 1, VE_GREEN.dark);
  thickLine(g, cx + 2, by - 7, cx + 12, by - 5, 1, VE_GREEN.dark);
  thickLine(g, cx + 12, by - 5, cx + 20, by - 2, 1, VE_GREEN.dark);
  // The cut edge: three notches along the bottom of the mass.
  for (const [nx, ny] of [[cx - 2, by - 8], [cx + 5, by - 7], [cx + 13, by - 6]] as [number, number][]) {
    poly(g, [[nx, ny], [nx + 3, ny + 4], [nx + 6, ny]], VE_GREEN.dark);
  }
  // Gold tips along the top edge, so the mass still reads as fronds.
  for (const [gx2, gy2] of [[cx + 1, by - 12], [cx + 9, by - 12], [cx + 17, by - 9]] as [number, number][]) {
    put(g, gx2, gy2, VE_GOLD.lit);
    put(g, gx2 + 1, gy2 + 1, VE_GOLD.base);
  }
  // A crown of three fronds over the brow.
  for (const [dx, len] of [[-4, 9], [2, 11], [7, 8]] as [number, number][]) {
    veLeaf(g, hx + dx, hy - 7, len, dx >= 0 ? 1 : -1, -6, VE_GOLD.base, VE_GREEN.dark);
  }
  // The face: heavy brows, an open mouth with two teeth, so it reads as the elder of the pair.
  veEyes(g, hx + 1, hy - 3, 3, 4, 4, 2, eyeIris(p));
  rect(g, hx - 9, hy + 2, 2, 2, INK);
  rect(g, hx - 8, hy + 7, 8, 3, INK);
  put(g, hx - 6, hy + 7, EYE_W);
  put(g, hx - 3, hy + 7, EYE_W);
  veGround(g, cx - 18, cx + 26, ground);
  ctx.geo = { cx, cy: hy + 8, rx: 22, ry: 28, hx, hy, hr: 11, legTop: by + 4, ground };
}

/**
 * Vinewrithe: long enough to reach across the lane. The sheet's shape is a ring of vine with the head
 * lifted clear of it and a leaf crest; growth is loop count, so the ring stays the family's shape.
 */
function veVinewrithe(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 32;
  const cy = 46 + bob;
  // The ring: a thick loop of vine with a hole through it, cut flat at the bottom.
  ellipse(g, cx, cy, 20, 13, t.dark);
  ellipse(g, cx, cy - 1, 19, 12, t.base);
  ellipse(g, cx, cy + 2, 6, 3, null);
  // Two band lines round the loop, so the ring reads as one rope and not a tyre.
  for (const [dy, col] of [[-7, t.lit], [5, t.dark]] as [number, string][]) {
    ellipse(g, cx, cy + dy, 14, 1, col);
  }
  // The head: lifted at the left, above the ring, with a leaf crest and a jaw.
  const hx = 18;
  const hy = cy - 18;
  thickLine(g, cx - 12, cy - 6, hx + 2, hy + 6, 5, t.base);
  thickLine(g, cx - 12, cy - 5, hx + 2, hy + 7, 1, t.dark);
  ellipse(g, hx, hy, 7, 6, t.base);
  poly(g, [[hx - 8, hy - 1], [hx - 7, hy + 4], [hx, hy + 5], [hx, hy - 3]], t.lit);
  // The jaw: a wedge under the eye, with one fang.
  poly(g, [[hx - 7, hy + 4], [hx - 3, hy + 8], [hx + 3, hy + 5]], t.dark);
  put(g, hx - 5, hy + 5, EYE_W);
  // The crest: three leaves off the top of the head, the family's crown.
  for (const [dx, len, dir] of [[-4, 6, -1], [1, 8, 1], [5, 5, 1]] as [number, number, number][]) {
    veLeaf(g, hx + dx, hy - 4, len, dir, -6, VE_GREEN.base, VE_GREEN.dark);
  }
  // Spines along the top of the loop, the Gloom family's guard.
  for (let i = -2; i <= 2; i++) {
    const x = cx + i * 6;
    poly(g, [[x - 2, cy - 10], [x, cy - 15], [x + 2, cy - 10]], VE_GREEN.dark);
  }
  // Leaves on the loop, pale, laid flat against the rope.
  for (const [x, y, dir] of [[cx + 12, cy - 6, 1], [cx + 16, cy + 2, 1], [cx - 14, cy + 4, -1]] as [number, number, number][]) {
    veLeaf(g, x, y, 6, dir, -3, VE_GREEN.lit, VE_GREEN.dark);
  }
  // The face: two eyes with slit brows, a wide mouth, so it reads as a creature and not a wreath.
  veEyes(g, hx + 1, hy - 2, 3, 3, 4, 2, eyeIris(p));
  veMouth(g, hx - 1, hy + 9, 3, 'flat');
  veGround(g, cx - 16, cx + 16, ground);
  ctx.geo = { cx, cy: hy + 10, rx: 20, ry: 26, hx, hy, hr: 9, legTop: cy + 10, ground };
}

/**
 * Petalash: a crown of petals that leave in a spinning cut. The sheet's shape is a stiff ball with a
 * gold fringe, a furious face and two maroon petals. It has no legs, so it hovers on its shadow.
 */
function vePetalash(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  
  const ground = 60;
  const cx = 32;
  const cy = 40 + bob;
  // The gold fringe: twelve spikes, longest at the sides, each its own wedge.
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const len = 20 + (i % 2 ? 3 : 0);
    const x0 = cx + Math.round(Math.cos(a - 0.16) * 13);
    const y0 = cy + Math.round(Math.sin(a - 0.16) * 12);
    const x1 = cx + Math.round(Math.cos(a + 0.16) * 13);
    const y1 = cy + Math.round(Math.sin(a + 0.16) * 12);
    const tx = cx + Math.round(Math.cos(a) * len);
    const ty = cy + Math.round(Math.sin(a) * (len - 2));
    poly(g, [[x0, y0], [tx, ty], [x1, y1]], i % 2 ? VE_GOLD.base : VE_GOLD.lit);
    thickLine(g, tx, ty, x1, y1, 1, VE_GOLD.dark);
  }
  // The ball: a stiff, pale head, the second material of the family.
  ellipse(g, cx, cy, 14, 13, VE_CREAM.dark);
  ellipse(g, cx, cy - 1, 13, 12, VE_CREAM.base);
  poly(g, [[cx - 12, cy - 3], [cx - 4, cy - 11], [cx + 6, cy - 9], [cx - 2, cy - 2]], VE_CREAM.lit);
  // Two maroon petals, one off each side.
  veLeaf(g, cx - 15, cy + 4, 9, -1, 2, VE_MAROON.base, VE_MAROON.dark);
  veLeaf(g, cx + 15, cy + 5, 8, 1, 3, VE_MAROON.lit, VE_MAROON.dark);
  // The face: angry brows, two eyes, an open mouth with two fangs.
  veEyes(g, cx, cy - 3, 4, 4, 5, 2, eyeIris(p));
  rect(g, cx - 5, cy + 4, 11, 3, INK);
  put(g, cx - 4, cy + 4, EYE_W);
  put(g, cx + 4, cy + 4, EYE_W);
  put(g, cx - 3, cy + 6, VE_MAROON.lit);
  put(g, cx + 3, cy + 6, VE_MAROON.lit);
  veGround(g, cx - 12, cx + 12, ground);
  ctx.geo = { cx, cy, rx: 20, ry: 18, hx: cx, hy: cy - 2, hr: 10, legTop: cy + 12, ground };
}

/**
 * Stalkthorn: the stilts have thickened and the pod has split into a jaw of thorns it keeps shut. The
 * sheet's shape is a tall stick of a creature: thin body, long thin arms, leaf crest, small face.
 */
function veStalkthorn(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 32;
  const by = 34 + bob;
  // Two thin legs, splayed, with a knee each.
  for (const dir of [-1, 1] as const) {
    thickLine(g, cx + dir * 3, by + 14, cx + dir * 6, ground - 6, 3, t.base);
    thickLine(g, cx + dir * 6, ground - 6, cx + dir * 4, ground - 1, 2, t.dark);
    rect(g, cx + dir * 4 - 1, ground - 1, 3, 1, INK);
  }
  // The body: a narrow stalk, two bands, a pale front edge.
  const body: [number, number][] = [[cx - 4, by - 6], [cx - 5, by + 6], [cx - 3, by + 15], [cx + 3, by + 15], [cx + 5, by + 6], [cx + 4, by - 6]];
  poly(g, body, t.base);
  poly(g, [[cx - 3, by - 5], [cx - 1, by - 4], [cx - 1, by + 13], [cx - 3, by + 13]], t.lit);
  poly(g, [[cx + 2, by - 4], [cx + 4, by - 5], [cx + 3, by + 13], [cx + 2, by + 13]], t.dark);
  for (const y of [by, by + 8]) rect(g, cx - 4, y, 9, 1, t.deep);
  // The long thin arms: from the shoulder out and down, each ending in a leaf hand.
  for (const dir of [-1, 1] as const) {
    thickLine(g, cx + dir * 4, by - 2, cx + dir * 12, by + 2, 2, t.base);
    thickLine(g, cx + dir * 12, by + 2, cx + dir * 14, by + 9, 2, t.dark);
    veLeaf(g, cx + dir * 14, by + 9, 6, dir, 2, VE_GREEN.lit, VE_GREEN.dark);
  }
  // The head: the pod, split into a jaw of thorns it keeps shut.
  const hy = by - 12;
  ellipse(g, cx, hy, 7, 7, t.base);
  poly(g, [[cx - 6, hy - 2], [cx - 2, hy - 6], [cx + 4, hy - 5], [cx + 6, hy], [cx, hy - 1]], t.lit);
  // The thorn jaw: a row of small triangles along the mouth line, closed.
  for (let i = -3; i <= 3; i += 3) {
    poly(g, [[cx + i - 1, hy + 4], [cx + i, hy + 6], [cx + i + 1, hy + 4]], VE_GREEN.dark);
  }
  rect(g, cx - 4, hy + 4, 9, 1, INK);
  // The leaf crest on the crown: two upright leaves and one bud.
  veLeaf(g, cx - 2, hy - 6, 7, -1, -3, VE_GREEN.base, VE_GREEN.dark);
  veLeaf(g, cx + 1, hy - 6, 9, 1, -2, VE_GREEN.lit, VE_GREEN.dark);
  put(g, cx + 4, hy - 9, VE_GREEN.dark);
  // The face: two narrow eyes with flat brows, a shut mouth. It watches.
  veEyes(g, cx, hy - 1, 2, 3, 3, 2, eyeIris(p));
  veGround(g, cx - 14, cx + 14, ground);
  ctx.geo = { cx, cy: hy + 8, rx: 14, ry: 30, hx: cx, hy, hr: 8, legTop: by + 14, ground };
}

/**
 * Rootgrave: an old root mass the size of a well mouth, and the grin it waits with. The sheet's shape
 * is a low brown lump with a wide toothy mouth, two sprout leaves and root feet.
 */
function veRootgrave(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const bark = veBark();
  const ground = 60;
  const cx = 32;
  const cy = 46 + bob;
  // Root feet: four stubs, each a root end.
  for (const [x, d] of [[cx - 14, -2], [cx - 7, 1], [cx + 3, -1], [cx + 10, 2]] as [number, number][]) {
    poly(g, [[x, cy + 4], [x + 5, cy + 4], [x + 5 + d, ground - 1], [x + 1 + d, ground - 1]], bark.dark);
    rect(g, x + 1 + d, ground - 1, 4, 1, INK);
  }
  // The mass: a low lump, wider than it is tall, with root ridges along it.
  const lump: [number, number][] = [
    [cx - 18, cy + 2], [cx - 16, cy - 6], [cx - 8, cy - 10], [cx + 6, cy - 10], [cx + 15, cy - 5], [cx + 18, cy + 2], [cx + 12, cy + 6], [cx - 12, cy + 6],
  ];
  poly(g, lump, bark.base);
  poly(g, [[cx - 15, cy - 2], [cx - 6, cy - 9], [cx + 2, cy - 8], [cx - 4, cy - 1]], bark.lit);
  poly(g, [[cx + 6, cy - 6], [cx + 15, cy - 4], [cx + 14, cy + 3], [cx + 5, cy + 1]], bark.dark);
  for (const [x, y] of [[cx - 10, cy - 4], [cx + 9, cy - 3], [cx + 2, cy - 6]] as [number, number][]) {
    thickLine(g, x, y, x + 3, y + 4, 1, bark.deep);
  }
  // The grin: a wide mouth with a row of blunt teeth, the species' one read.
  rect(g, cx - 10, cy + 1, 21, 4, INK);
  rect(g, cx - 9, cy + 2, 19, 2, mix(VE_MAROON.dark, INK, 0.35));
  for (let i = -8; i <= 8; i += 3) rect(g, cx + i, cy + 1, 2, 2, bark.pale);
  // The eyes: two small, deep-set, with angry brows.
  veEyes(g, cx, cy - 5, 4, 3, 3, 2, eyeIris(p));
  // Three sprout leaves on the crown: the moss it has collected.
  veLeaf(g, cx - 4, cy - 10, 8, -1, -4, VE_GREEN.base, VE_GREEN.dark);
  veLeaf(g, cx + 1, cy - 10, 10, 1, -5, VE_GREEN.lit, VE_GREEN.dark);
  veLeaf(g, cx + 6, cy - 9, 7, 1, -2, VE_GREEN.base, VE_GREEN.dark);
  // A pale root ridge across the near side, so the lump has a front.
  thickLine(g, cx - 12, cy + 5, cx + 12, cy + 5, 1, bark.paleDark);
  veGround(g, cx - 15, cx + 15, ground, '#241a10');
  ctx.geo = { cx, cy: cy - 3, rx: 18, ry: 18, hx: cx, hy: cy - 5, hr: 10, legTop: cy + 4, ground };
}

/**
 * Thistlevine: a small animal gone woody, chest high, head carried low, its buds opened into a collar
 * of hooked thorns grown through the shoulders. No crop on the sheet, so it follows the field note and
 * sits in the Briarwold family as the small stage.
 */
function veThistlevine(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const bark = veBark();
  const ground = 60;
  const cx = 33;
  const by = 42 + bob;
  // Four short legs, the front pair a step forward so the pose is a walk and not a box.
  for (const [x, w] of [[cx - 12, 5], [cx - 6, 5], [cx + 7, 5], [cx + 12, 5]] as [number, number][]) {
    rect(g, x, by + 8, w, ground - by - 8, bark.dark);
    rect(g, x, ground - 1, w + 1, 1, INK);
  }
  // The body: a low woody barrel with the pale inner seed showing down the near side.
  const body: [number, number][] = [
    [cx - 15, by - 1], [cx - 16, by + 6], [cx - 10, by + 9], [cx + 11, by + 9], [cx + 17, by + 4], [cx + 15, by - 3], [cx + 2, by - 7],
  ];
  poly(g, body, bark.base);
  poly(g, [[cx - 14, by], [cx - 4, by - 6], [cx + 8, by - 5], [cx + 2, by + 1]], bark.lit);
  poly(g, [[cx + 3, by + 2], [cx + 14, by + 2], [cx + 10, by + 8], [cx + 2, by + 7]], bark.dark);
  poly(g, [[cx - 6, by + 3], [cx + 1, by + 2], [cx + 1, by + 8], [cx - 6, by + 8]], VE_CREAM.base);
  // The collar of hooked thorns, grown through the shoulders: big enough to read at 1x.
  for (let i = 0; i < 5; i++) {
    const x = cx - 12 + i * 6;
    const y = by - 5 - (i === 2 ? 2 : 0);
    const dir = i < 2 ? -1 : 1;
    const len = 7 + (i % 2);
    // A thick root, then a hook that turns away from the shoulder, with a lighter tip.
    poly(g, [[x - 2, y + 2], [x + dir * 3, y - 4], [x + 2, y + 2]], mix('#8a6a3a', INK, 0.1));
    thickLine(g, x, y, x + dir * 3, y - 4, 2, mix('#8a6a3a', INK, 0.1));
    thickLine(g, x + dir * 3, y - 4, x + dir * (len - 1), y - len + 2, 1, mix('#8a6a3a', INK, 0.25));
    thickLine(g, x + dir * (len - 1), y - len + 2, x + dir * (len + 1), y - len + 5, 1, VE_CREAM.dark);
    put(g, x + dir * (len + 1), y - len + 5, VE_CREAM.lit);
  }
  // The head, carried low: a woody snout, two bud antlers, the family's face.
  const hx = cx - 19;
  const hy = by + 1;
  ellipse(g, hx, hy, 8, 7, bark.base);
  poly(g, [[hx - 8, hy - 1], [hx - 7, hy + 4], [hx, hy + 5], [hx, hy - 3]], bark.lit);
  poly(g, [[hx - 8, hy + 3], [hx - 4, hy + 7], [hx + 2, hy + 4]], bark.dark);
  veLeaf(g, hx + 2, hy - 5, 6, 1, -4, VE_GREEN.lit, VE_GREEN.dark);
  // Two buds where antlers will be, one each side of the crown.
  poly(g, [[hx - 5, hy - 6], [hx - 3, hy - 11], [hx, hy - 6]], VE_GREEN.base);
  poly(g, [[hx + 3, hy - 5], [hx + 6, hy - 9], [hx + 6, hy - 4]], VE_GREEN.lit);
  veEyes(g, hx - 1, hy - 2, 3, 3, 4, 1, eyeIris(p));
  veMouth(g, hx - 3, hy + 8, 2, 'smile');
  // A short tail root, the last of the shape.
  thickLine(g, cx + 17, by + 2, cx + 21, by - 2, 2, bark.dark);
  veGround(g, cx - 16, cx + 20, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 18, ry: 16, hx, hy, hr: 9, legTop: by + 8, ground };
}

/**
 * Briarwold: a walking hedge the size of a cart, dense enough to hide a dog in, with a grey stone
 * heart showing through one gap. The same collar of thorns as Thistlevine, at the same height.
 */
function veBriarwold(ctx: Ctx): void {
  const { g, p, bob } = ctx;
  const t = veTone(p);
  const ground = 60;
  const cx = 32;
  const cy = 40 + bob;
  // Feet: four short root feet under the hedge.
  for (const [x, d] of [[cx - 16, -2], [cx - 6, 1], [cx + 6, -1], [cx + 14, 2]] as [number, number][]) {
    poly(g, [[x, cy + 12], [x + 6, cy + 12], [x + 6 + d, ground - 1], [x + 1 + d, ground - 1]], t.deep);
    rect(g, x + 1 + d, ground - 1, 5, 1, INK);
  }
  // The hedge: three tiers of leaves, each with its own dark under-edge, so it reads as bramble.
  const tiers: [number, number, number, number][] = [
    [cx + 1, cy + 10, 19, 7],
    [cx - 1, cy + 2, 21, 8],
    [cx + 2, cy - 6, 17, 8],
  ];
  for (const [ex, ey, rx2, ry2] of tiers) {
    ellipse(g, ex, ey, rx2, ry2, t.base);
    ellipse(g, ex - 1, ey - 2, rx2 - 4, ry2 - 3, t.lit);
    ellipse(g, ex, ey + ry2 - 1, rx2 - 1, 2, t.dark);
  }
  // Leaves on the silhouette, so the edge is leaves and not a curve.
  for (const [x, y, dir, rise] of [
    [cx - 20, cy, -1, -2], [cx - 16, cy - 8, -1, -3], [cx - 6, cy - 13, -1, -2], [cx + 6, cy - 14, 1, -2],
    [cx + 18, cy - 8, 1, -2], [cx + 21, cy, 1, -1], [cx + 16, cy + 8, 1, 1], [cx - 18, cy + 8, -1, 1],
  ] as [number, number, number, number][]) {
    veBlade(g, x, y, 6, dir, rise, 5, VE_GREEN.base, VE_GREEN.dark);
  }
  // Thorns off the top, the same collar as the small stage.
  for (let i = 0; i < 4; i++) veThorn(g, cx - 8 + i * 6, cy - 12, i < 2 ? -1 : 1, 4);
  // The gap in the bramble, and the grey stone heart showing through it.
  ellipse(g, cx + 6, cy + 4, 6, 5, mix('#1c2a18', INK, 0.35));
  poly(g, [[cx + 3, cy + 2], [cx + 8, cy], [cx + 10, cy + 5], [cx + 5, cy + 7]], VE_STONE.base);
  poly(g, [[cx + 4, cy + 2], [cx + 7, cy + 1], [cx + 8, cy + 3], [cx + 5, cy + 4]], VE_STONE.lit);
  // The head, carried low on the left and its own mass: a woody snout, an ear bud, the family face.
  const hx = cx - 20;
  const hy = cy + 7;
  ellipse(g, hx, hy, 9, 8, t.base);
  ellipse(g, hx - 1, hy - 2, 7, 5, t.lit);
  poly(g, [[hx - 9, hy + 2], [hx - 4, hy + 8], [hx + 3, hy + 5], [hx + 2, hy + 1]], t.dark);
  poly(g, [[hx - 3, hy - 7], [hx + 1, hy - 12], [hx + 4, hy - 6]], t.base);
  veThorn(g, hx, hy - 11, 1, 4);
  veEyes(g, hx - 2, hy - 3, 3, 3, 4, 1, eyeIris(p));
  veMouth(g, hx - 4, hy + 8, 3, 'flat');
  // The collar of thorns between the head and the mass.
  for (let i = 0; i < 4; i++) veThorn(g, hx + 8, hy - 6 + i * 4, -1, 4);
  veGround(g, cx - 22, cx + 20, ground);
  ctx.geo = { cx, cy: cy - 2, rx: 21, ry: 26, hx, hy, hr: 10, legTop: cy + 12, ground };
}

/** One entry point for the Verdant evolutions, so the dispatch keeps one line per family. */
function verdantEvo(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Loamling':
      veLoamling(ctx);
      return;
    case 'Mossheart':
      veMossheart(ctx);
      return;
    case 'Oakenby':
      veOakenby(ctx);
      return;
    case 'Timberlord':
      veTimberlord(ctx);
      return;
    case 'Frondrake':
      veFrondrake(ctx);
      return;
    case 'Elderfrond':
      veElderfrond(ctx);
      return;
    case 'Vinewrithe':
      veVinewrithe(ctx);
      return;
    case 'Petalash':
      vePetalash(ctx);
      return;
    case 'Stalkthorn':
      veStalkthorn(ctx);
      return;
    case 'Rootgrave':
      veRootgrave(ctx);
      return;
    case 'Thistlevine':
      veThistlevine(ctx);
      return;
    case 'Briarwold':
      veBriarwold(ctx);
      return;
    default:
      blob(ctx);
  }
}
/* ------------------------------------------------------------------ gale route 1 birds
 *
 * The six Gale Route 1 evolutions follow the owner's drawn set: a compact owl-shaped flier, a wide
 * glider, a small perched songbird, a tall singer, a hovering raptor and a cliff eagle. They are
 * separated by posture and silhouette first, then by colour:
 *
 *   Skyswoop   compact and upright, wings carried down at the sides
 *   Tempestrel wide and low, wings spread flat to the full frame
 *   Warblewing tiny and perched on a branch, one wing half open
 *   Songstorm  tall and narrow, wings raised, beak open to the sky
 *   Swoopclaw  airborne, wings up in a V, talons hanging with a stone in each
 *   Galecrest  broad and planted on a rock, span wide, slate crest
 */

/** The six Gale Route 1 birds that follow the drawn sheet. */
const BIRD_EVO = new Set(['Skyswoop', 'Tempestrel', 'Warblewing', 'Songstorm', 'Swoopclaw', 'Galecrest']);

/** Slate blue, for Warblewing. */
const VE_SLATE = { base: '#57647f', lit: '#8ea3c4', dark: '#2e3648' };
/** Dark green, for Tempestrel: the sheet's glider is nearly black with white rims. */
const VE_DARKGREEN = { base: '#22402c', lit: '#4f7a4e', dark: '#0f1c14' };
/** Navy, for Songstorm, with the gold of its crest. */
const VE_NAVY = { base: '#2b3350', lit: '#55648f', dark: '#141828' };
/** Brown, for Swoopclaw, with an orange edge. */
const VE_RUSSET = { base: '#7a4a2c', lit: '#b97a45', dark: '#3f2416' };
/** Dark bark brown, for Galecrest. */
const VE_EAGLE = { base: '#4a2f1e', lit: '#8a5a33', dark: '#26170e' };

/** A wing: one blade per primary, fanned from a shoulder point, each rooted inside the body. */
function veWing(
  g: Grid,
  sx: number,
  sy: number,
  tips: [number, number][],
  width: number,
  col: string,
  edge: string,
  rim?: string,
): void {
  for (const [tx, ty] of tips) {
    veBlade(g, sx, sy, Math.round(Math.hypot(tx - sx, ty - sy)), Math.sign(tx - sx) || 1, ty - sy, width, col, edge);
    if (rim) put(g, tx, ty, rim);
  }
}

/** The family face: two eyes with a brow each, and a beak between and below them. */
function veBeak(g: Grid, x: number, y: number, w: number, h: number, dir: number, hook: number, col: string, edge: string): void {
  // Upper mandible, a wedge; lower a shorter wedge under it. The hook is the last pixel, turned down.
  poly(g, [[x, y], [x + dir * w, y - 1], [x + dir * w, y + Math.max(1, h - 1)], [x, y + h]], col);
  thickLine(g, x, y, x + dir * w, y - 1, 1, edge);
  poly(g, [[x, y + h], [x + dir * (w - 2), y + h - 1], [x + dir * (w - 2), y + h]], edge);
  if (hook) {
    put(g, x + dir * w, y + Math.max(1, h - 1), edge);
    put(g, x + dir * (w + 1), y + Math.max(1, h - 1) + 1, edge);
  }
}

/**
 * Skyswoop: a span across the shoulders, the primaries hardened into blades and carried half folded.
 * Compact and upright with a big owl head, so the sillhouette cannot be the wide glider's.
 */
function veSkyswoop(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const by = 44 + bob;
  const t = VE_GREEN;
  // Legs: two short feathered shanks with three toes each, all rooted under the body.
  for (const [x, d] of [[cx - 6, -1], [cx + 3, 1]] as [number, number][]) {
    rect(g, x, by + 8, 4, 7, VE_GOLD.dark);
    for (const k of [-2, 0, 2]) put(g, x + 1 + k + d, ground - 1, VE_GOLD.dark);
    put(g, x + 1 + d, ground - 2, VE_GOLD.base);
  }
  // The body: one round mass, pale down the front.
  ellipse(g, cx, by + 2, 12, 11, t.base);
  ellipse(g, cx - 1, by + 4, 9, 8, t.lit);
  ellipse(g, cx, by + 5, 7, 7, VE_CREAM.base);
  // Wings carried down and half folded: four blades each, hanging at the sides.
  for (const dir of [-1, 1] as const) {
    const tips: [number, number][] = [
      [cx + dir * 23, by + 4], [cx + dir * 22, by + 9], [cx + dir * 18, by + 12], [cx + dir * 13, by + 13],
    ];
    veWing(g, cx + dir * 8, by - 3, tips, 4, dir < 0 ? t.base : t.dark, t.dark);
    for (const [tx, ty] of tips) put(g, tx, ty, VE_CREAM.dark);
  }
  // The head: big, round, with two ear tufts, so it reads as an owl and not a pigeon.
  const hy = by - 14;
  ellipse(g, cx, hy, 11, 10, t.base);
  ellipse(g, cx - 1, hy - 1, 9, 8, t.lit);
  // The pale face disc, with a dark rim, and a dark mask across the eyes.
  ellipse(g, cx - 3, hy + 1, 7, 6, VE_CREAM.base);
  ellipse(g, cx + 4, hy + 1, 6, 6, VE_CREAM.dark);
  poly(g, [[cx - 8, hy - 8], [cx + 8, hy - 9], [cx + 8, hy - 4], [cx - 8, hy - 3]], t.dark);
  // Ear tufts, two blades off the crown.
  veBlade(g, cx - 7, hy - 7, 6, -1, -5, 4, t.dark, t.dark);
  veBlade(g, cx + 5, hy - 7, 6, 1, -5, 4, t.dark, t.dark);
  // The face: two eyes with a brow each, and a small hooked beak below them.
  veEyes(g, cx - 1, hy - 1, 3, 4, 5, 2, VE_GOLD.lit);
  veBeak(g, cx, hy + 5, 4, 3, 1, 1, VE_GOLD.base, VE_GOLD.dark);
  veGround(g, cx - 12, cx + 12, ground);
  ctx.geo = { cx, cy: by, rx: 14, ry: 26, hx: cx, hy, hr: 11, legTop: by + 8, ground };
}

/**
 * Tempestrel: a wingspan wider than a barn door, every feather rimed white, flying low and flat.
 * The silhouette is the span: as wide as the frame and half as tall as Skyswoop, so the two cannot be
 * mistaken for the same bird at a bigger size.
 */
function veTempestrel(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const by = 38 + bob;
  const t = VE_DARKGREEN;
  // The span: six primaries each side, flat, with a white rim on every tip.
  for (const dir of [-1, 1] as const) {
    const tips: [number, number][] = [
      [cx + dir * 30, by - 6], [cx + dir * 29, by - 1], [cx + dir * 26, by + 3], [cx + dir * 22, by + 6], [cx + dir * 17, by + 8],
    ];
    veWing(g, cx + dir * 7, by - 3, tips, 5, dir < 0 ? t.lit : t.base, t.dark, EYE_W);
    // The shoulder coverts, a darker band over the roots of the primaries.
    thickLine(g, cx + dir * 9, by - 6, cx + dir * 18, by + 2, 2, t.dark);
  }
  // The body: long and low, pale under the chin, dark along the back.
  const body: [number, number][] = [
    [cx - 9, by - 4], [cx - 8, by + 4], [cx - 2, by + 8], [cx + 8, by + 5], [cx + 10, by - 2], [cx + 3, by - 7],
  ];
  poly(g, body, t.base);
  poly(g, [[cx - 7, by - 1], [cx - 1, by - 6], [cx + 7, by - 3], [cx + 2, by + 2]], t.lit);
  ellipse(g, cx - 2, by + 4, 5, 3, VE_CREAM.base);
  // The tail: a fan of four, long and square, white rimmed.
  for (const [tx, ty] of [[cx + 16, by + 10], [cx + 18, by + 7], [cx + 18, by + 3], [cx + 16, by]] as [number, number][]) {
    veBlade(g, cx + 8, by + 2, Math.abs(tx - cx - 8), 1, ty - by - 2, 4, t.base, t.dark);
    put(g, tx, ty, EYE_W);
  }
  // The head: low and forward, with the sheet's pale face mask and a hooked beak.
  const hx = cx - 12;
  const hy = by - 8;
  // The skull first: a wedge with a brow ridge, so the head reads before the mask does.
  poly(g, [[hx - 7, hy - 3], [hx + 6, hy - 6], [hx + 7, hy + 1], [hx + 1, hy + 5], [hx - 6, hy + 3]], t.base);
  poly(g, [[hx - 6, hy - 2], [hx + 4, hy - 4], [hx + 4, hy], [hx - 5, hy + 2]], t.lit);
  // The dark crown cap, kept above the eye line, so it is a crown and not a bar across the face.
  poly(g, [[hx - 7, hy - 3], [hx + 6, hy - 6], [hx + 6, hy - 4], [hx - 6, hy - 1]], t.dark);
  // The mask: a pale patch around the eye only, not the whole head.
  ellipse(g, hx - 2, hy, 4, 3, VE_CREAM.base);
  ellipse(g, hx - 2, hy, 3, 2, VE_CREAM.lit);
  veEyes(g, hx - 1, hy - 2, 2, 3, 3, 2, VE_GOLD.lit);
  veBeak(g, hx - 5, hy + 3, 4, 3, -1, 1, VE_GOLD.base, VE_GOLD.dark);
  // Legs tucked: two short claws under the body, still touching it.
  for (const x of [cx - 3, cx + 2]) {
    thickLine(g, x, by + 7, x + 1, by + 11, 2, VE_GOLD.dark);
    put(g, x, by + 12, VE_GOLD.dark);
  }
  veGround(g, cx - 26, cx + 26, ground);
  ctx.geo = { cx, cy: by, rx: 30, ry: 14, hx, hy, hr: 8, legTop: by + 8, ground };
}

/**
 * Warblewing: longer than a forearm, slate-blue flight feathers, one wing permanently half open and
 * counting time. Small, perched on a branch, with the sheet's orange beak and feet.
 */
function veWarblewing(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 30;
  const by = 42 + bob;
  const t = VE_SLATE;
  // The branch it stands on: one tilted bar and a twig, so it is perched and not standing on grass.
  thickLine(g, cx - 16, ground - 6, cx + 18, ground - 10, 3, VE_RUSSET.dark);
  thickLine(g, cx - 16, ground - 7, cx + 18, ground - 11, 1, VE_RUSSET.base);
  thickLine(g, cx + 10, ground - 10, cx + 16, ground - 15, 2, VE_RUSSET.dark);
  // Two thin orange legs with three toes each, gripping the branch.
  for (const x of [cx - 3, cx + 3]) {
    thickLine(g, x, by + 8, x + 1, ground - 8, 2, VE_GOLD.base);
    for (const k of [-2, 0, 2]) put(g, x + 1 + k, ground - 7, VE_GOLD.dark);
  }
  // The body: small and round, cream down the front, slate on the back.
  ellipse(g, cx, by + 3, 8, 9, t.base);
  ellipse(g, cx - 1, by + 4, 6, 7, t.lit);
  ellipse(g, cx - 1, by + 5, 4, 5, VE_CREAM.base);
  // The tail: two long blades down and back, slate with a dark tip.
  veBlade(g, cx - 4, by + 8, 7, -1, 5, 4, t.dark, t.dark);
  veBlade(g, cx - 2, by + 9, 6, -1, 6, 3, t.base, t.dark);
  // The wing that is always half open: three primaries up and back.
  for (const [tx, ty] of [[cx - 11, by - 16], [cx - 6, by - 18], [cx - 1, by - 16]] as [number, number][]) {
    veBlade(g, cx - 4, by - 2, Math.abs(cx - 4 - tx) + 4, -1, ty - by + 2, 4, t.base, t.dark);
    put(g, tx, ty, t.lit);
  }
  // The folded wing on the near side, a slate plate over the flank.
  poly(g, [[cx + 2, by - 4], [cx + 8, by + 1], [cx + 6, by + 8], [cx, by + 4]], t.dark);
  // The head: round, with the sheet's open orange beak.
  const hy = by - 12;
  ellipse(g, cx, hy, 8, 7, t.base);
  ellipse(g, cx - 1, hy - 1, 6, 5, t.lit);
  ellipse(g, cx - 2, hy + 1, 4, 4, VE_CREAM.base);
  // The beak, open: two wedges with a dark gap.
  poly(g, [[cx + 5, hy - 1], [cx + 10, hy - 3], [cx + 9, hy + 1], [cx + 5, hy + 2]], VE_GOLD.base);
  poly(g, [[cx + 5, hy + 3], [cx + 9, hy + 4], [cx + 9, hy + 2], [cx + 5, hy + 2]], VE_GOLD.dark);
  thickLine(g, cx + 5, hy + 2, cx + 11, hy + 1, 1, INK);
  veEyes(g, cx, hy - 2, 2, 3, 4, 1, VE_GOLD.lit);
  veGround(g, cx - 18, cx + 18, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 12, ry: 22, hx: cx, hy, hr: 8, legTop: by + 8, ground };
}

/**
 * Songstorm: the size of a heron and built like a storm front, the plumes along its back standing up
 * before thunder does. Tall and narrow, wings raised, beak open to the sky: the opposite silhouette to
 * Warblewing's small perched shape.
 */
function veSongstorm(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const by = 42 + bob;
  const t = VE_NAVY;
  // Two long legs with three toes, planted wide.
  for (const [x, d] of [[cx - 6, -2], [cx + 4, 2]] as [number, number][]) {
    thickLine(g, x, by + 8, x + d, ground - 4, 2, VE_GOLD.base);
    for (const k of [-2, 0, 2]) put(g, x + d + k, ground - 2, VE_GOLD.dark);
    put(g, x + d, ground - 3, VE_GOLD.lit);
  }
  // The body: tall and narrow, pale down the breast.
  ellipse(g, cx, by + 2, 11, 12, t.base);
  ellipse(g, cx - 1, by + 2, 8, 10, t.lit);
  ellipse(g, cx - 2, by + 4, 5, 7, VE_CREAM.base);
  // The tail: three long blades down and back, dark.
  for (const [tx, ty] of [[cx - 4, by + 18], [cx - 1, by + 19], [cx + 3, by + 17]] as [number, number][]) {
    veBlade(g, cx, by + 10, Math.abs(cx - tx) + 6, Math.sign(tx - cx) || 1, ty - by - 10, 4, t.dark, INK);
  }
  // The left wing, raised and open, with a gap at the shoulder so it is not one fan.
  veWing(g, cx - 9, by - 6, [[cx - 20, by - 21], [cx - 23, by - 15], [cx - 21, by - 9], [cx - 17, by - 5]], 5, t.base, INK);
  for (const [tx, ty] of [[cx - 20, by - 21], [cx - 23, by - 15], [cx - 21, by - 9], [cx - 17, by - 5]] as [number, number][]) put(g, tx, ty, VE_GOLD.dark);
  // The right wing, folded higher and shorter, so the two sides are not the same fan.
  veWing(g, cx + 9, by - 8, [[cx + 16, by - 24], [cx + 20, by - 19], [cx + 19, by - 13], [cx + 15, by - 8]], 4, t.dark, INK);
  for (const [tx, ty] of [[cx + 16, by - 24], [cx + 20, by - 19], [cx + 19, by - 13], [cx + 15, by - 8]] as [number, number][]) put(g, tx, ty, VE_GOLD.dark);
  // The back plumes: five, standing up along the spine before the thunder.
  for (let i = 0; i < 5; i++) {
    const x = cx - 8 + i * 4;
    const len = 8 - Math.abs(i - 2);
    poly(g, [[x - 1, by - 4], [x, by - 4 - len - 4], [x + 2, by - 4]], i % 2 ? t.lit : t.base);
    thickLine(g, x, by - 4, x, by - 5 - len - 3, 1, INK);
  }
  // The neck and head: a long neck up to a small head, beak open and lifted.
  thickLine(g, cx + 2, by - 8, cx + 4, by - 22, 5, t.base);
  thickLine(g, cx + 2, by - 8, cx + 3, by - 21, 2, t.lit);
  const hy = by - 26;
  ellipse(g, cx + 3, hy, 7, 6, t.base);
  ellipse(g, cx + 2, hy - 1, 5, 4, t.lit);
  // The crest: four gold plumes off the crown, tallest at the back.
  for (let i = 0; i < 4; i++) {
    veBlade(g, cx + i * 2, hy - 4, 7 + i, 1, -6 - i, 3, i % 2 ? VE_GOLD.base : VE_GOLD.lit, VE_GOLD.dark);
  }
  // The open beak, lifted: two wedges, upper and lower, with a dark gap between them.
  poly(g, [[cx + 8, hy - 3], [cx + 17, hy - 7], [cx + 16, hy - 3], [cx + 8, hy]], VE_GOLD.base);
  poly(g, [[cx + 8, hy + 3], [cx + 15, hy + 1], [cx + 15, hy - 1], [cx + 8, hy - 1]], VE_GOLD.dark);
  veEyes(g, cx + 3, hy - 2, 2, 2, 3, 2, VE_GOLD.lit);
  veGround(g, cx - 12, cx + 12, ground);
  ctx.geo = { cx, cy: by, rx: 22, ry: 30, hx: cx + 3, hy, hr: 8, legTop: by + 8, ground };
}

/**
 * Swoopclaw: hooked talons, a flat grey face, hovering with a stone in each foot. Airborne, wings up in
 * a V and talons hanging: the only one of the six that is not standing on anything.
 */
function veSwoopclaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const by = 32 + bob;
  const t = VE_RUSSET;
  // Wings up in a V: five primaries each side, from the shoulder to well above the head.
  for (const dir of [-1, 1] as const) {
    const tips: [number, number][] = [
      [cx + dir * 24, by - 24], [cx + dir * 24, by - 18], [cx + dir * 21, by - 12], [cx + dir * 17, by - 8], [cx + dir * 13, by - 5],
    ];
    veWing(g, cx + dir * 6, by - 4, tips, 5, dir < 0 ? t.lit : t.base, t.dark);
    for (const [tx, ty] of tips) put(g, tx, ty, VE_GOLD.dark);
  }
  // The body: a hanging wedge, pale on the breast.
  const body: [number, number][] = [
    [cx - 8, by - 5], [cx - 9, by + 3], [cx - 4, by + 8], [cx + 4, by + 8], [cx + 9, by + 2], [cx + 7, by - 6],
  ];
  poly(g, body, t.base);
  poly(g, [[cx - 7, by - 4], [cx - 1, by - 7], [cx + 6, by - 5], [cx + 1, by]], t.lit);
  ellipse(g, cx - 1, by + 3, 5, 5, VE_CREAM.base);
  // The tail: three barbs back and down.
  for (const [tx, ty] of [[cx + 10, by + 10], [cx + 12, by + 7], [cx + 12, by + 3]] as [number, number][]) {
    veBlade(g, cx + 6, by + 2, Math.abs(tx - cx - 6) + 3, 1, ty - by - 2, 3, t.dark, INK);
  }
  // The head: a flat grey face plate with a hooked yellow beak, the species' one read.
  const hy = by - 9;
  ellipse(g, cx - 1, hy, 7, 6, t.base);
  poly(g, [[cx - 7, hy - 3], [cx + 3, hy - 4], [cx + 4, hy + 3], [cx - 6, hy + 4]], VE_STONE.base);
  poly(g, [[cx - 6, hy - 2], [cx + 1, hy - 3], [cx + 2, hy + 2], [cx - 5, hy + 3]], VE_STONE.lit);
  veBeak(g, cx + 4, hy - 1, 4, 4, 1, 1, VE_GOLD.base, VE_GOLD.dark);
  veEyes(g, cx - 1, hy - 3, 2, 3, 4, 2, VE_GOLD.lit);
  // The legs and talons, hanging, each with a stone in it: hooked, so they read as talons and not feet.
  for (const [x, sx] of [[cx - 4, cx - 7], [cx + 4, cx + 1]] as [number, number][]) {
    thickLine(g, x, by + 7, x, by + 12, 2, t.dark);
    // The toes, plain, so the foot reads as a foot.
    for (const k of [-1, 1]) {
      thickLine(g, x, by + 12, x + k * 3, by + 16, 1, VE_GOLD.dark);
      thickLine(g, x + k * 3, by + 16, x + k * 3, by + 19, 1, VE_GOLD.base);
      put(g, x + k * 3, by + 19, VE_GOLD.lit);
    }
    // One stone only, set into the heel of this foot, so it is part of the leg.
    if (sx === cx - 7) {
      poly(g, [[x - 3, by + 13], [x + 1, by + 11], [x + 3, by + 14], [x + 1, by + 17], [x - 3, by + 16]], VE_STONE.dark);
      poly(g, [[x - 2, by + 13], [x + 1, by + 12], [x + 2, by + 14], [x, by + 16]], VE_STONE.base);
    }
  }
  veGround(g, cx - 14, cx + 14, ground);
  ctx.geo = { cx, cy: by, rx: 24, ry: 26, hx: cx, hy, hr: 8, legTop: by + 8, ground };
}

/**
 * Galecrest: a cliff-shouldered hunter with a crest of upright slate, hunting by dropping the whole
 * weight of the moor. Planted on a rock, span wide and level: the heavy one of the six.
 */
function veGalecrest(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const by = 34 + bob;
  const t = VE_EAGLE;
  // The rock it stands on: two flat facets, wider than the bird's stance.
  // The crag runs out to the left of the bird, so its shoulder shows beside the body.
  poly(g, [[cx - 25, ground - 1], [cx - 23, ground - 7], [cx - 14, ground - 10], [cx - 2, ground - 11], [cx + 12, ground - 9], [cx + 18, ground - 4], [cx + 16, ground - 1]], VE_STONE.dark);
  poly(g, [[cx - 22, ground - 3], [cx - 20, ground - 8], [cx - 13, ground - 10], [cx - 2, ground - 10], [cx + 11, ground - 8], [cx + 14, ground - 3]], VE_STONE.base);
  poly(g, [[cx - 20, ground - 8], [cx - 13, ground - 10], [cx - 5, ground - 8], [cx - 13, ground - 5]], VE_STONE.lit);
  thickLine(g, cx - 7, ground - 3, cx - 2, ground - 8, 1, VE_STONE.dark);
  // Legs: heavy, feathered to the ankle, with talons curled over the rock.
  for (const [x, d] of [[cx - 6, -2], [cx + 3, 2]] as [number, number][]) {
    poly(g, [[x, by + 10], [x + 5, by + 10], [x + 5 + d, ground - 10], [x + d, ground - 10]], t.base);
    for (const k of [-2, 0, 2]) put(g, x + d + k, ground - 9, VE_GOLD.base);
    put(g, x + d, ground - 11, VE_GOLD.dark);
  }
  // The body: broad shoulders, one mass, pale on the chest.
  ellipse(g, cx, by + 2, 15, 11, t.base);
  ellipse(g, cx - 1, by + 2, 11, 8, t.lit);
  ellipse(g, cx - 2, by + 4, 6, 6, VE_CREAM.base);
  // The span: five primaries each side, level and wide, slate tipped.
  for (const dir of [-1, 1] as const) {
    const tips: [number, number][] = [
      [cx + dir * 30, by - 12], [cx + dir * 29, by - 7], [cx + dir * 26, by - 2], [cx + dir * 22, by + 2], [cx + dir * 17, by + 4],
    ];
    veWing(g, cx + dir * 8, by - 4, tips, 5, dir < 0 ? t.base : t.dark, INK);
    for (const [tx, ty] of tips) put(g, tx, ty, VE_STONE.dark);
  }
  // The head: pale, with the slate crest of four upright shards above it.
  const hy = by - 12;
  ellipse(g, cx, hy, 8, 7, t.base);
  ellipse(g, cx - 1, hy - 1, 6, 5, VE_CREAM.base);
  // A crest of three upright shards, each standing clear of the next with sky between them.
  for (const [dx, top, w] of [[-6, 9, 6], [-1, 13, 6], [4, 8, 5]] as [number, number, number][]) {
    poly(g, [[cx + dx, hy - 7], [cx + dx + 1, hy - top], [cx + dx + w - 1, hy - top + 1], [cx + dx + w, hy - 7]], VE_STONE.dark);
    poly(g, [[cx + dx + 1, hy - 7], [cx + dx + 2, hy - top + 2], [cx + dx + w - 2, hy - top + 3], [cx + dx + w - 1, hy - 7]], VE_STONE.base);
    thickLine(g, cx + dx + 1, hy - 7, cx + dx + 2, hy - top + 2, 1, VE_STONE.lit);
  }
  // The beak: a heavy yellow hook, and the fierce brow above it.
  veBeak(g, cx + 7, hy - 1, 7, 4, 1, 1, VE_GOLD.base, VE_GOLD.dark);
  veEyes(g, cx - 1, hy - 3, 2, 3, 4, 2, VE_GOLD.lit);
  rect(g, cx - 4, hy - 6, 7, 1, INK);
  // The tail: three blunt barbs behind the rock.
  for (const [tx, ty] of [[cx + 14, by + 12], [cx + 16, by + 9]] as [number, number][]) {
    veBlade(g, cx + 8, by + 4, Math.abs(tx - cx - 8) + 4, 1, ty - by - 4, 4, t.dark, INK);
  }
  veGround(g, cx - 18, cx + 18, ground, '#2a2218');
  ctx.geo = { cx, cy: by, rx: 30, ry: 26, hx: cx, hy, hr: 9, legTop: by + 10, ground };
}

/** One entry point for the Gale Route 1 birds, so the dispatch keeps one line per family. */
function birdEvo(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Skyswoop':
      veSkyswoop(ctx);
      return;
    case 'Tempestrel':
      veTempestrel(ctx);
      return;
    case 'Warblewing':
      veWarblewing(ctx);
      return;
    case 'Songstorm':
      veSongstorm(ctx);
      return;
    case 'Swoopclaw':
      veSwoopclaw(ctx);
      return;
    case 'Galecrest':
      veGalecrest(ctx);
      return;
    default:
      blob(ctx);
  }
}/* ------------------------------------------------------------------ tide route 1 evolutions
 *
 * Seven Tide creatures that share a type and must still be seven different animals on the nearest
 * battle tile. They are separated by the animal first, then by posture, then by colour:
 *
 *   Frothfin   an otter, upright on its hind legs and tail, paws in, ice tufts on the crown
 *   Brinemaw   a seal, sitting broad and low, its mouth open to the left with freezing spray
 *   Slitherfin a sea serpent, coiled upright in an S, head raised and jaw open
 *   Mawtide    a gulper, long and low, one huge mouth at the front and a spill of water
 *   Skatide    a skate, flat as a diamond, with two tall sails above it
 *   Coralcrest a coral thicket, wider than tall, the face worn into the trunk
 *   Marshwake  a bowl of pondwater on wading stilts, its back silted into a reed bed
 */

/** The seven Tide Route 1 evolutions that follow the drawn sheet. */
const TIDE_EVO = new Set(['Frothfin', 'Brinemaw', 'Slitherfin', 'Mawtide', 'Skatide', 'Coralcrest', 'Marshwake']);

/** Cyan, for the otter. */
const TE_CYAN = { base: '#3a8fc4', lit: '#7fc4e8', dark: '#1d4d6e' };
/** Steel blue-grey, for the seal: the sheet's Brinemaw is a cold, dark animal. */
const TE_STEEL = { base: '#38546b', lit: '#6f8ba3', dark: '#1b2b38' };
/** Teal green, for the serpent. */
const TE_TEAL = { base: '#2f7f78', lit: '#6fc0b4', dark: '#173f3c' };
/** Slate, for the gulper's back. */
const TE_SLATE = { base: '#3f5060', lit: '#66798a', dark: '#1a2229' };
/** Sand, for the skate: the sheet's Skatide is bone coloured. */
const TE_SAND = { base: '#d8c79a', lit: '#f2e6c2', dark: '#9a875f' };
/** The sail orange of the skate. */
const TE_ORANGE = { base: '#d98a3a', lit: '#f7c27a', dark: '#8a4a18' };
/** Blue-teal coral, not red: the owner's flag. */
const TE_CORAL = { base: '#4a9db0', lit: '#8fd4dd', dark: '#245a66' };
/** The glass of the planter bowl. */
const TE_GLASS = { base: '#5fb8c4', lit: '#a8e6ea', dark: '#2b6b74' };
/** The reed bed on its back. */
const TE_REED = { base: '#5a8a3a', lit: '#a8c964', dark: '#2c4a1c' };
/** Ice, for the otter's tufts and the seal's spray. */
const TE_ICE = { base: '#bfe6f2', lit: '#f2fbff', dark: '#7fb6cc' };

/**
 * Frothfin: a span across, its fur clumped into ice-weighted tufts. An otter, upright on its hind
 * legs and its tail, paws held in: the tallest and narrowest of the seven.
 */
function veFrothfin(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = TE_CYAN;
  // The tail, flat on the ground behind it and rooted under the hips.
  poly(g, [[cx + 3, ground - 5], [cx + 15, ground - 3], [cx + 16, ground - 1], [cx + 4, ground - 1]], t.dark);
  thickLine(g, cx + 4, ground - 5, cx + 15, ground - 3, 1, t.base);
  // Two hind feet under the body, three toes each.
  for (const [x, d] of [[cx - 9, -2], [cx + 1, 2]] as [number, number][]) {
    rect(g, x, ground - 11, 7, 11, t.dark);
    rect(g, x + 1, ground - 11, 5, 9, t.base);
    for (const k of [-1, 1, 3]) put(g, x + 2 + k + d, ground - 2, t.dark);
  }
  // The body: one upright mass, cream from the chin to the belly.
  ellipse(g, cx - 1, 44 + bob, 9, 12, t.base);
  ellipse(g, cx - 2, 43 + bob, 7, 10, t.lit);
  ellipse(g, cx - 2, 46 + bob, 5, 8, VE_CREAM.base);
  // The front paws, held in at the chest, each a small mitt.
  for (const dir of [-1, 1] as const) {
    const px2 = cx + dir * 4;
    thickLine(g, cx + dir * 7, 40 + bob, px2, 36 + bob, 3, t.base);
    ellipse(g, px2, 34 + bob, 3, 4, t.base);
    ellipse(g, px2, 34 + bob, 2, 3, VE_CREAM.base);
    put(g, px2 + dir, 32 + bob, t.dark);
  }
  // The head: round, with two small ears and the otter's flat muzzle.
  const hy = 26 + bob;
  ellipse(g, cx, hy, 7, 7, t.base);
  ellipse(g, cx - 1, hy - 1, 5, 5, t.lit);
  for (const dir of [-1, 1] as const) {
    ellipse(g, cx + dir * 6, hy - 5, 2, 2, t.base);
    put(g, cx + dir * 6, hy - 5, t.dark);
  }
  ellipse(g, cx, hy + 3, 5, 3, VE_CREAM.base);
  rect(g, cx - 1, hy + 2, 2, 1, t.dark);
  put(g, cx, hy + 1, mix(t.dark, EYE_W, 0.4));
  // Ice tufts: thin blades across the crown, so they read as frozen fur and not as horns.
  for (const [dx, len, dir] of [[0, 3, 1], [3, 4, 1], [5, 3, 1]] as [number, number, number][]) {
    veBlade(g, cx + dx, hy - 5, len, dir, -4, 2, TE_ICE.base, TE_ICE.dark);
  }
  for (const [dx, len, dir] of [[-2, 3, -1]] as [number, number, number][]) {
    veBlade(g, cx + dx, hy - 6, len, dir, -3, 2, TE_ICE.base, TE_ICE.dark);
  }
  for (const [x, y, dir] of [[cx - 8, 36 + bob, -1], [cx + 7, 35 + bob, 1]] as [number, number, number][]) {
    veBlade(g, x, y, 4, dir, -3, 2, TE_ICE.base, TE_ICE.dark);
  }
  // The face: two eyes under soft brows, whisker dots, and a small mouth.
  veEyes(g, cx, hy - 2, 3, 2, 3, 1, VE_CREAM.lit);
  for (const dir of [-1, 1] as const) {
    put(g, cx + dir * 7, hy + 2, t.dark);
    put(g, cx + dir * 8, hy + 4, t.dark);
  }
  veMouth(g, cx, hy + 5, 1, 'smile');
  veGround(g, cx - 10, cx + 17, ground);
  ctx.geo = { cx, cy: 40 + bob, rx: 14, ry: 28, hx: cx, hy, hr: 8, legTop: ground - 11, ground };
}

/**
 * Brinemaw: shoulder high and broad, its breath coming out as freezing spray. A seal, sitting low
 * with its mouth open to the left: wide and heavy where the otter is narrow and upright.
 */
function veBrinemaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 36;
  const by = 44 + bob;
  const t = TE_STEEL;
  // The tail flippers, spread behind on the ground.
  poly(g, [[cx + 8, ground - 8], [cx + 19, ground - 2], [cx + 17, ground - 1], [cx + 6, ground - 1]], t.dark);
  thickLine(g, cx + 9, ground - 7, cx + 17, ground - 2, 1, t.base);
  // Two front flippers, folded down the near side.
  for (const [x, d] of [[cx - 7, -2], [cx + 1, 2]] as [number, number][]) {
    poly(g, [[x, by + 7], [x + 6, by + 7], [x + 7 + d, ground - 2], [x + 3 + d, ground - 2]], t.dark);
    put(g, x + 4 + d, ground - 1, t.base);
  }
  // The body: a broad sitting mass, cream down the front.
  ellipse(g, cx, by + 1, 15, 14, t.base);
  ellipse(g, cx + 1, by, 11, 11, t.lit);
  ellipse(g, cx - 3, by + 3, 6, 9, VE_CREAM.base);
  // The head, leaning left over the open mouth.
  const hx = cx - 8;
  const hy = by - 14;
  ellipse(g, hx, hy, 8, 7, t.base);
  ellipse(g, hx - 1, hy - 1, 6, 5, t.lit);
  // The gape: a pale lip ring, then the dark throat inside it, so the open mouth reads at 1x.
  const gx = hx - 8;
  const gy = hy + 3;
  ellipse(g, gx, gy, 8, 8, VE_CREAM.dark);
  ellipse(g, gx, gy, 7, 7, mix(VE_MAROON.dark, INK, 0.55));
  ellipse(g, gx, gy + 1, 5, 5, mix(VE_MAROON.dark, INK, 0.75));
  // Upper jaw: a lit wedge off the head, its lip masking the top of the ring.
  poly(g, [[hx - 5, hy - 5], [hx + 3, hy - 4], [hx + 2, hy + 1], [gx - 5, gy - 4]], t.base);
  poly(g, [[gx - 7, gy - 4], [gx + 1, gy - 5], [gx + 2, gy - 2], [gx - 6, gy - 1]], t.lit);
  // Lower jaw: one wedge under the gape, its lip masking the bottom of the ring.
  poly(g, [[gx - 5, gy + 5], [hx + 1, hy + 7], [hx - 3, hy + 10], [gx - 4, gy + 9]], t.dark);
  thickLine(g, gx - 5, gy + 5, hx + 1, hy + 7, 1, t.base);
  // Teeth, hanging from the upper lip inside the gape.
  for (const [tx, ty] of [[gx - 4, gy - 3], [gx - 1, gy - 4], [gx + 2, gy - 3]] as [number, number][]) rect(g, tx, ty, 1, 2, EYE_W);
  // The freezing spray: a pale cloud off the mouth, joined to it by a plume.
  const sx = gx - 7;
  const sy = gy - 1;
  ellipse(g, sx, sy, 5, 4, TE_ICE.base);
  ellipse(g, sx - 1, sy - 2, 3, 2, TE_ICE.lit);
  thickLine(g, gx - 5, gy - 3, sx + 2, sy - 2, 2, TE_ICE.base);
  for (const [x, y] of [[sx - 5, sy - 4], [sx + 3, sy - 5], [sx - 6, sy + 3], [sx + 4, sy + 2]] as [number, number][]) put(g, x, y, TE_ICE.lit);
  // The face: two small eyes high on the head, with heavy brows, and whiskers.
  veEyes(g, hx + 1, hy - 6, 2, 2, 3, 2, VE_CREAM.lit);
  for (const dir of [-1, 1] as const) {
    thickLine(g, hx - 2 + dir, hy + 4, hx - 6 + dir * 2, hy + 5, 1, VE_CREAM.dark);
    thickLine(g, hx - 2 + dir, hy + 6, hx - 6 + dir * 2, hy + 7, 1, VE_CREAM.dark);
  }
  veGround(g, gx - 6, cx + 18, ground);
  ctx.geo = { cx, cy: by, rx: 19, ry: 20, hx, hy, hr: 8, legTop: by + 7, ground };
}

/**
 * Slitherfin: the mill eel, its fins grown into plates that hold a day of current. A serpent, coiled
 * upright in an S with its head raised: tall and thin where every other Tide is low and heavy.
 */
function veSlitherfin(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const t = TE_TEAL;
  const hx = 36;
  const hy = 20 + bob;
  const cy = ground - 10;
  // The coil: a loop that turns out of the picture plane. The back arc is thin, the front arc thick.
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    const back = Math.sin((a0 + a1) / 2) < 0;
    const x0 = 30 + Math.round(Math.cos(a0) * 13);
    const y0 = cy + Math.round(Math.sin(a0) * 6);
    const x1 = 30 + Math.round(Math.cos(a1) * 13);
    const y1 = cy + Math.round(Math.sin(a1) * 6);
    thickLine(g, x0, y0, x1, y1, back ? 3 : 6, t.base);
    if (back) thickLine(g, x0, y0 + 1, x1, y1 + 1, 1, t.dark);
    else thickLine(g, x0, y0 - 1, x1, y1 - 1, 2, t.lit);
  }
  // The tail end, lying out of the loop to the left.
  thickLine(g, 17, cy, 10, ground - 6, 4, t.base);
  poly(g, [[9, ground - 8], [4, ground - 12], [5, ground - 3], [10, ground - 3]], t.dark);
  // The neck climbs out of the loop on the right and crosses over its front arc.
  thickLine(g, 40, cy - 2, 38, ground - 24, 6, t.base);
  thickLine(g, 39, cy - 2, 37, ground - 24, 3, t.lit);
  thickLine(g, 38, ground - 24, hx - 1, hy + 5, 5, t.base);
  thickLine(g, 37, ground - 24, hx - 2, hy + 5, 2, t.lit);
  // Fin plates along the outer side: the current the species carries.
  for (const [x, y, dir] of [[16, cy - 2, -1], [20, ground - 18, -1], [44, cy - 4, 1], [41, ground - 22, 1]] as [number, number, number][]) {
    veBlade(g, x, y, 5, dir, -1, 2, t.dark, INK);
    put(g, x + dir * 6, y - 1, VE_GOLD.base);
  }
  // The head: a fish's head in side view, one eye, a brow, and a jaw of two parts.
  ellipse(g, hx + 1, hy, 6, 6, t.base);
  ellipse(g, hx, hy - 1, 4, 4, t.lit);
  // The upper jaw, then the lower jaw hinged under it, with the gape between them.
  poly(g, [[hx - 6, hy - 3], [hx + 3, hy - 4], [hx + 3, hy + 1], [hx - 6, hy + 1]], t.base);
  thickLine(g, hx - 6, hy + 1, hx + 3, hy + 1, 1, VE_GOLD.base);
  poly(g, [[hx - 6, hy + 2], [hx + 2, hy + 2], [hx, hy + 5], [hx - 5, hy + 5]], mix(VE_MAROON.dark, INK, 0.55));
  poly(g, [[hx - 6, hy + 5], [hx + 1, hy + 6], [hx, hy + 9], [hx - 5, hy + 9]], t.dark);
  for (const tx of [hx - 5, hx - 3]) rect(g, tx, hy + 2, 1, 2, EYE_W);
  // One eye, with a white, a pupil and a lit pixel, under its brow.
  veEye(g, hx + 1, hy - 3, 3, 4, VE_GOLD.lit);
  thickLine(g, hx, hy - 5, hx + 5, hy - 5, 1, INK);
  // The crest: three short plates laid back off the crown.
  for (const [dx, len] of [[2, 6], [5, 5], [7, 4]] as [number, number][]) {
    veBlade(g, hx + dx, hy - 6, len, 1, -5, 2, VE_GOLD.base, VE_GOLD.dark);
  }
  veGround(g, 4, 46, ground);
  ctx.geo = { cx: 30, cy, rx: 18, ry: 26, hx, hy, hr: 7, legTop: ground - 4, ground };
}

/**
 * Mawtide: the mouth has outgrown the body and opens sideways. A gulper, long and low, one huge mouth
 * at the front built as two jaws, and the river running out of it.
 */
function veMawtide(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 36;
  const by = 44 + bob;
  const t = TE_SLATE;
  // The tail fin at the back, and one pectoral fin under the body.
  poly(g, [[cx + 13, by + 1], [cx + 24, by - 7], [cx + 25, by + 3], [cx + 15, by + 8]], t.dark);
  poly(g, [[cx + 3, by + 8], [cx + 10, by + 15], [cx + 1, by + 13]], t.dark);
  // The body: one long mass, lit along the top.
  ellipse(g, cx + 2, by, 16, 11, t.base);
  ellipse(g, cx + 2, by - 3, 12, 7, t.lit);
  // The mouth: a huge gape taking the front third, ringed by a pale lip and a ring of teeth.
  const gx = cx - 14;
  const gy = by + 1;
  ellipse(g, gx + 1, gy, 8, 9, VE_CREAM.dark);
  ellipse(g, gx, gy, 7, 8, mix(VE_MAROON.dark, INK, 0.5));
  ellipse(g, gx, gy + 1, 5, 6, mix(VE_MAROON.dark, INK, 0.7));
  for (let i = 0; i < 5; i++) {
    const tx = gx - 5 + i * 2;
    const ty = gy + 5 - (1 + (i % 2));
    poly(g, [[tx - 1, ty + 2], [tx, ty], [tx + 1, ty + 2]], EYE_W);
  }
  // The jaws, drawn as two parts: an upper lip over the gape and a lower jaw under it.
  poly(g, [[gx - 7, gy - 9], [gx + 5, gy - 8], [gx + 5, gy - 5], [gx - 7, gy - 4]], t.base);
  poly(g, [[gx - 8, gy + 8], [gx + 3, gy + 7], [gx + 3, gy + 12], [gx - 6, gy + 13]], t.dark);
  // The spill: water running out of the mouth and onto the ground.
  poly(g, [[gx - 7, gy + 4], [gx - 11, ground - 6], [gx - 6, ground - 1], [gx - 2, ground - 5]], TE_GLASS.base);
  poly(g, [[gx - 5, gy + 7], [gx - 8, ground - 7], [gx - 5, ground - 4], [gx - 3, ground - 8]], TE_GLASS.lit);
  thickLine(g, gx - 6, ground - 3, gx + 4, ground - 2, 1, TE_GLASS.lit);
  // The face: one eye above the mouth on a bump, with a heavy brow.
  ellipse(g, cx - 6, by - 8, 4, 3, t.base);
  veEye(g, cx - 7, by - 11, 2, 3, VE_GOLD.lit);
  thickLine(g, cx - 9, by - 12, cx - 4, by - 12, 1, INK);
  veGround(g, gx - 8, cx + 24, ground);
  ctx.geo = { cx: cx + 1, cy: by, rx: 22, ry: 16, hx: cx - 6, hy: by - 8, hr: 6, legTop: by + 8, ground };
}

/**
 * Skatide: its wings stiffened into sails it holds above the water while the tail trails a wake. A
 * skate, flat as a diamond with two sails: the widest, flattest of the seven.
 */
function veSkatide(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const by = ground - 6 + bob;
  const t = TE_SAND;
  // The wings: a flat diamond, wide and thin, with the tail a thin whip behind.
  ellipse(g, cx - 16, by - 4, 7, 5, t.base);
  poly(g, [[cx - 21, by - 1], [cx - 16, by - 8], [cx - 6, by - 7], [cx + 9, by - 5], [cx + 21, by - 1], [cx + 10, by + 4], [cx - 8, by + 5]], t.base);
  ellipse(g, cx - 17, by - 6, 4, 2, t.lit);
  poly(g, [[cx - 17, by - 1], [cx - 8, by - 4], [cx + 3, by - 4], [cx - 4, by - 1]], t.lit);
  poly(g, [[cx + 6, by - 3], [cx + 18, by], [cx + 6, by + 3], [cx + 1, by + 1]], t.dark);
  thickLine(g, cx + 20, by - 1, cx + 30, by - 5, 1, t.dark);
  put(g, cx + 30, by - 5, t.lit);
  // The two sails: tall, orange, ribbed, both rooted in the back of the disc.
  for (const [bx, tipX, tipY, dir] of [[cx - 5, cx - 9, 30 + bob, -1], [cx + 3, cx + 10, 27 + bob, 1]] as [number, number, number, number][]) {
    poly(g, [[bx - 4, by - 3], [tipX, tipY], [tipX + dir * 4, tipY + 5], [bx + 3, by - 2]], TE_ORANGE.base);
    poly(g, [[bx - 3, by - 4], [tipX, tipY + 2], [bx + 2, by - 3]], TE_ORANGE.lit);
    for (let i = 1; i <= 2; i++) {
      const u = i / 3;
      thickLine(g, bx - 2 + Math.round((tipX - bx + 2) * u), by - 3 + Math.round((tipY - by + 3) * u),
        bx + 1 + Math.round((tipX + dir * 3 - bx + 1) * u), by - 2 + Math.round((tipY + 4 - by + 2) * u), 1, TE_ORANGE.dark);
    }
    // The sail sits in a socket on the disc, so it cannot separate.
    poly(g, [[bx - 5, by - 4], [bx + 4, by - 4], [bx + 3, by - 1], [bx - 4, by - 1]], t.dark);
  }
  // The face: two eyes on top of the disc, each on a small bump, with brows.
  for (const [ex, iris] of [[cx - 18, VE_GOLD.lit], [cx - 12, VE_CREAM.lit]] as [number, string][]) {
    rect(g, ex - 2, by - 7, 4, 1, t.dark);
    veEye(g, ex - 1, by - 8, 2, 3, iris);
    thickLine(g, ex - 2, by - 9, ex + 1, by - 9, 1, INK);
  }
  // The mouth, a small line at the front edge of the disc.
  veMouth(g, cx - 17, by + 2, 2, 'flat');
  for (const [gx2, gy2] of [[cx - 9, by - 3], [cx + 10, by - 1]] as [number, number][]) put(g, gx2, gy2, t.lit);
  veGround(g, cx - 20, cx + 30, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 21, ry: 14, hx: cx - 1, hy: by - 9, hr: 8, legTop: by + 4, ground };
}

/**
 * Coralcrest: a shoulder-high thicket with a face worn into the oldest growth. Coral, so the face is
 * in the trunk and every branch is rooted in it: no floating tips, and no red from the second type.
 */
function veCoralcrest(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = TE_CORAL;
  const ty = ground - 14 + bob;
  // Four short spurs at the foot, touching the ground, so the thicket walks.
  for (const [x, d] of [[cx - 12, -3], [cx - 5, -1], [cx + 3, 1], [cx + 10, 3]] as [number, number][]) {
    poly(g, [[x, ty + 6], [x + 5, ty + 6], [x + 5 + d, ground - 1], [x + 2 + d, ground - 1]], t.dark);
    put(g, x + 4 + d, ground - 2, t.base);
  }
  // The trunk: wide and low, the oldest growth, with the face in it.
  ellipse(g, cx, ty, 16, 9, t.dark);
  ellipse(g, cx - 1, ty - 1, 14, 8, t.base);
  ellipse(g, cx - 4, ty - 4, 8, 4, t.lit);
  // The thicket: short stubs all over the trunk, each a knuckle with a pale tip. No long arms.
  const stubs: [number, number, number, number][] = [
    [-13, -4, -17, -10], [-9, -7, -11, -14], [-4, -8, -5, -16], [1, -8, 2, -17],
    [6, -7, 8, -14], [11, -5, 15, -11], [-15, 0, -20, -3], [15, 0, 20, -4],
    [-6, -8, -8, -18], [4, -8, 6, -19],
  ];
  stubs.forEach(([dx, dy, tx, ty2], i) => {
    const len = 0.86 + (i % 3) * 0.16;
    const mx = cx + dx + Math.round((tx - dx) * 0.55);
    const my = ty + dy + Math.round((ty2 - dy) * 0.55);
    thickLine(g, cx + dx, ty + dy, mx, my, 3, t.dark);
    thickLine(g, cx + dx, ty + dy, mx, my, 2, t.base);
    // The stub forks once: one tip carries on, one turns aside.
    const ex = cx + Math.round(dx + (tx - dx) * len) + (tx > dx ? 2 : -2);
    const ey = ty + Math.round(dy + (ty2 - dy) * len) - 3;
    thickLine(g, mx, my, ex, ey, 2, t.base);
    thickLine(g, mx, my, cx + tx, ty + ty2, 2, t.base);
    for (const [px2, py2] of [[ex, ey], [cx + tx, ty + ty2]] as [number, number][]) {
      ellipse(g, px2, py2, 2, 2, t.base);
      put(g, px2 - 1, py2 - 1, t.lit);
      put(g, px2 + 1, py2 + 1, t.dark);
    }
  });
  // The hollows the fish live in: two small dark pockets in the trunk.
  ellipse(g, cx - 8, ty + 2, 2, 2, mix(t.dark, INK, 0.35));
  ellipse(g, cx + 8, ty + 2, 2, 1, mix(t.dark, INK, 0.35));
  // The face, worn into the oldest growth: two eyes with brows and a mouth crack.
  veEyes(g, cx - 1, ty - 5, 2, 2, 3, 1, VE_CREAM.lit);
  veMouth(g, cx - 1, ty + 3, 1, 'flat');
  veGround(g, cx - 18, cx + 18, ground, '#10262a');
  ctx.geo = { cx, cy: ty, rx: 20, ry: 24, hx: cx - 1, hy: ty - 6, hr: 8, legTop: ty + 6, ground };
}

/**
 * Marshwake: its legs have grown into wading stilts and its back has silted into a reed bed. The bowl
 * of pondwater is the body; the reeds are the back; the face is on the near wall.
 */
function veMarshwake(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const rimY = 32 + bob;
  const t = TE_GLASS;
  // Three wading stilts, long and thin, each with a splayed foot on the ground.
  for (const [x, d] of [[cx - 9, -2], [cx, 0], [cx + 9, 2]] as [number, number][]) {
    thickLine(g, x, rimY + 16, x + d, ground - 4, 2, TE_REED.dark);
    thickLine(g, x, rimY + 16, x + d, ground - 4, 1, TE_REED.base);
    for (const k of [-2, 0, 2]) put(g, x + d + k, ground - 2, TE_REED.dark);
    put(g, x + d, ground - 3, TE_REED.base);
  }
  // The bowl: a glass wall, lit on the left, with the water showing through it.
  const bowl: [number, number][] = [
    [cx - 11, rimY + 2], [cx - 10, rimY + 13], [cx - 5, rimY + 17], [cx + 5, rimY + 17],
    [cx + 10, rimY + 13], [cx + 11, rimY + 2],
  ];
  poly(g, bowl, t.base);
  poly(g, [[cx - 11, rimY + 4], [cx - 6, rimY + 6], [cx - 5, rimY + 11], [cx - 9, rimY + 10]], t.lit);
  poly(g, [[cx + 6, rimY + 6], [cx + 11, rimY + 4], [cx + 10, rimY + 10], [cx + 6, rimY + 11]], t.dark);
  // The water inside: a pale surface inside the rim, and a dark band at the bottom of the bowl.
  ellipse(g, cx, rimY + 2, 11, 3, t.lit);
  ellipse(g, cx, rimY + 2, 9, 2, mix(t.lit, EYE_W, 0.35));
  ellipse(g, cx, rimY + 14, 7, 2, mix(t.dark, INK, 0.2));
  put(g, cx - 5, rimY + 1, EYE_W);
  put(g, cx - 4, rimY + 1, EYE_W);
  // The reed bed on the back: five stalks out of the water, with seed heads.
  for (const [dx, h, lean] of [[-8, 12, -1], [-4, 16, -1], [0, 13, 1], [4, 17, 1], [8, 11, 2]] as [number, number, number][]) {
    thickLine(g, cx + dx, rimY + 1, cx + dx + lean, rimY - h, 2, VE_GREEN.base);
    put(g, cx + dx, rimY, TE_REED.dark);
    rect(g, cx + dx + lean - 1, rimY - h - 2, 2, 3, TE_REED.lit);
  }
  // The face on the near wall, under the rim: Loamling's face on a taller body.
  veEyes(g, cx, rimY + 7, 2, 2, 3, 1, VE_CREAM.lit);
  veMouth(g, cx, rimY + 14, 1, 'smile');
  veGround(g, cx - 13, cx + 13, ground);
  ctx.geo = { cx, cy: rimY + 8, rx: 11, ry: 26, hx: cx, hy: rimY + 7, hr: 8, legTop: rimY + 17, ground };
}

/** One entry point for the Tide Route 1 evolutions, so the dispatch keeps one line per family. */
function tideEvo(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Frothfin':
      veFrothfin(ctx);
      return;
    case 'Brinemaw':
      veBrinemaw(ctx);
      return;
    case 'Slitherfin':
      veSlitherfin(ctx);
      return;
    case 'Mawtide':
      veMawtide(ctx);
      return;
    case 'Skatide':
      veSkatide(ctx);
      return;
    case 'Coralcrest':
      veCoralcrest(ctx);
      return;
    case 'Marshwake':
      veMarshwake(ctx);
      return;
    default:
      blob(ctx);
  }
}
/* ------------------------------------------------------------------ volt and stone route 1 evolutions
 *
 * Five more Route 1 evolutions that the knob table could only draw as a shared family. Each is now the
 * animal on the owner's sheet, and the animal, not the colour, is what tells them apart:
 *
 *   Sparkspur  a fox, upright on two legs, ears high, a flame crest and a bolt-ended tail
 *   Driftwing  a jellyfish, a wide bell on trailing tendrils, floating with no legs at all
 *   Cragjaw    a rock boar, hunched, its jaw a long plough plate out the front
 *   Titanslate a quarry golem, tall and wide on four columns, shedding flat stones at its feet
 *   Coilfang   a copper serpent, coiled in visible loops with its head raised and its jaw unhinged
 */

/** The five Volt and Stone Route 1 evolutions that follow the drawn sheet. */
const VS_EVO = new Set(['Sparkspur', 'Driftwing', 'Coilfang', 'Cragjaw', 'Titanslate']);

/** Ember orange, for the fox. */
const VS_SPARK = { base: '#e0902c', lit: '#f6c65c', dark: '#9c4c10' };
/** The flame on its tail and crest. */
const VS_FLAME = { base: '#f2a93c', lit: '#ffe08a', dark: '#b4551a' };
/** Lilac, for the jellyfish bell. */
const VS_DRIFT = { base: '#8d74c6', lit: '#c2ade6', dark: '#584379' };
/** The tendrils under it. */
const VS_TEND = { base: '#c47cae', lit: '#eab3d4', dark: '#7e4571' };
/** Warm stone, for the rock boar: the sheet's Cragjaw is brown, not grey. */
const VS_CRAG = { base: '#8a5a38', lit: '#bb8b5c', dark: '#4b2d1a' };
/** Weathered grey, for the quarry golem. */
const VS_SLATE = { base: '#8b8b82', lit: '#bcb9ab', dark: '#4e4e48' };
/** Copper, for the serpent and its rings. */
const VS_COPPER = { base: '#b06a2c', lit: '#e5a458', dark: '#653510' };
/** The green head of the copper serpent. */
const VS_COIL = { base: '#5f9a52', lit: '#94c77f', dark: '#2f5a28' };

/** One loop of a coil, drawn as a thick path so it stays solid at 1x. */
function vsRing(g: Grid, cx: number, cy: number, rx: number, ry: number, thick: number, col: string, lit: string, dark: string): void {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    pts.push([cx + Math.round(Math.cos(a) * rx), cy + Math.round(Math.sin(a) * ry)]);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    thickLine(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], thick, col);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    if (y1 < cy - ry * 0.3) thickLine(g, x1, y1 - 1, x2, y2 - 1, 1, lit);
    else if (y1 > cy + ry * 0.3) thickLine(g, x1, y1 + 1, x2, y2 + 1, 1, dark);
  }
}

/**
 * Sparkspur: a span long, its ruff set into copper-hard points that carry a charge. A fox, upright on
 * two legs with its ears high and its tail thrown back: the only biped among the Volt stages.
 */
function vsSparkspur(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 30;
  const t = VS_SPARK;
  // The tail: a bushy flame thrown back and up, in two parts so the tip cannot detach.
  ellipse(g, cx + 15, 42 + bob, 6, 8, t.dark);
  ellipse(g, cx + 15, 42 + bob, 5, 7, t.base);
  poly(g, [[cx + 14, 36 + bob], [cx + 20, 26 + bob], [cx + 22, 34 + bob], [cx + 18, 40 + bob]], VS_FLAME.base);
  poly(g, [[cx + 16, 36 + bob], [cx + 19, 30 + bob], [cx + 19, 35 + bob]], VS_FLAME.lit);
  put(g, cx + 20, 27 + bob, VS_FLAME.lit);
  // Two legs with three-toed feet.
  for (const [x, d] of [[cx - 7, -1], [cx + 2, 1]] as [number, number][]) {
    rect(g, x, ground - 9, 6, 9, t.dark);
    rect(g, x + 1, ground - 8, 4, 6, t.base);
    for (const k of [-1, 1, 3]) put(g, x + 1 + k + d, ground - 2, t.dark);
  }
  // The body, cream down the front, and two short arms with a spark at each paw.
  ellipse(g, cx, 44 + bob, 9, 10, t.base);
  ellipse(g, cx - 1, 43 + bob, 7, 8, t.lit);
  ellipse(g, cx - 2, 46 + bob, 4, 6, VE_CREAM.base);
  for (const dir of [-1, 1] as const) {
    const px2 = cx + dir * 11;
    thickLine(g, cx + dir * 7, 41 + bob, px2, 39 + bob, 3, t.base);
    ellipse(g, px2, 38 + bob, 3, 3, t.base);
    put(g, px2 + dir, 37 + bob, t.dark);
  }
  // The head: a fox's wedge, two tall ears with dark tips, and a flame crest between them.
  const hy = 30 + bob;
  ellipse(g, cx + 1, hy, 9, 8, t.base);
  ellipse(g, cx, hy - 1, 7, 6, t.lit);
  poly(g, [[cx - 8, hy - 4], [cx - 10, hy - 18], [cx - 3, hy - 7]], t.base);
  poly(g, [[cx - 8, hy - 6], [cx - 9, hy - 16], [cx - 5, hy - 8]], t.dark);
  poly(g, [[cx + 8, hy - 4], [cx + 8, hy - 17], [cx + 3, hy - 7]], t.base);
  poly(g, [[cx + 6, hy - 6], [cx + 7, hy - 15], [cx + 4, hy - 8]], t.dark);
  for (const [dx, len] of [[-2, 8], [1, 10], [4, 7]] as [number, number][]) {
    veBlade(g, cx + dx, hy - 7, len, dx > 1 ? 1 : 0, -5, 3, VS_FLAME.base, VS_FLAME.dark);
  }
  // The muzzle: cream, with a nose and a mouth.
  ellipse(g, cx + 1, hy + 5, 3, 2, VE_CREAM.base);
  rect(g, cx, hy + 4, 2, 1, t.dark);
  veMouth(g, cx + 1, hy + 6, 1, 'smile');
  // The face: two eyes under soft brows, and a spark at each cheek.
  veEye(g, cx - 3, hy - 2, 2, 3, VS_FLAME.lit);
  veEye(g, cx + 2, hy - 2, 2, 3, VS_FLAME.lit);
  thickLine(g, cx - 4, hy - 4, cx - 1, hy - 4, 1, INK);
  thickLine(g, cx + 1, hy - 4, cx + 4, hy - 4, 1, INK);
  for (const dir of [-1, 1] as const) {
    put(g, cx + 1 + dir * 9, hy + 1, VS_FLAME.lit);
    put(g, cx + 1 + dir * 10, hy + 2, EYE_W);
  }
  veGround(g, cx - 9, cx + 22, ground);
  ctx.geo = { cx, cy: 44 + bob, rx: 14, ry: 26, hx: cx + 1, hy, hr: 9, legTop: ground - 9, ground };
}

/**
 * Driftwing: a wide pale sail with trailing tendrils that taste the weather. A jellyfish: a bell that
 * floats with no legs, so nothing on the ground can be mistaken for it.
 */
function vsDriftwing(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = VS_DRIFT;
  const by = 32 + bob;
  // Six tendrils off the rim, each joined to the bell by two pixels of overlap.
  for (const [dx, len, sway] of [[-9, 18, -3], [-5, 22, -1], [-1, 19, 1], [3, 24, 2], [7, 17, 3], [10, 14, 3]] as [number, number, number][]) {
    thickLine(g, cx + dx, by + 9, cx + dx + sway, by + 9 + len, 2, VS_TEND.base);
    put(g, cx + dx + sway, by + 9 + len, VS_TEND.lit);
    put(g, cx + dx + sway, by + 8 + len, VS_TEND.dark);
  }
  // The bell: a dome, cut flat across the rim so the scallops can hang below it and be seen.
  ellipse(g, cx, by - 3, 14, 8, t.dark);
  ellipse(g, cx, by - 4, 13, 7, t.base);
  ellipse(g, cx - 3, by - 6, 8, 5, t.lit);
  // The rim: a flat edge, then five scallops hanging off it, each a lobe of its own.
  rect(g, cx - 13, by + 2, 26, 2, t.dark);
  for (const [dx, r] of [[-10, 3], [-5, 4], [0, 3], [5, 4], [10, 3]] as [number, number][]) {
    ellipse(g, cx + dx, by + 6, r, 3, t.base);
    ellipse(g, cx + dx, by + 7, r, 2, t.dark);
    put(g, cx + dx - 1, by + 5, t.lit);
  }
  // The face: two eyes with brows and a small mouth, set into the bell.
  veEyes(g, cx, by - 2, 3, 2, 2, 1, VE_CREAM.lit);
  veMouth(g, cx, by + 2, 1, 'frown');
  // Three pale bubbles above it, the one thing it leaves behind.
  for (const [x, y, r] of [[cx - 8, by - 16, 2], [cx + 2, by - 19, 2], [cx + 9, by - 14, 1]] as [number, number, number][]) {
    ellipse(g, x, y, r, r, mix(t.lit, EYE_W, 0.25));
  }
  veGround(g, cx - 12, cx + 12, ground);
  ctx.geo = { cx, cy: by, rx: 14, ry: 13, hx: cx, hy: by - 2, hr: 8, legTop: by + 8, ground };
}

/**
 * Cragjaw: the size of a hearth, its jaw fused into a wedge of layered rock. A rock boar, hunched with
 * its plough plate out the front: low and long, where the golem above it is tall and square.
 */
function vsCragjaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = VS_CRAG;
  const by = 44 + bob;
  // Four short legs, so it stands like a boar and not on a plinth.
  for (const x of [cx - 15, cx - 7, cx + 4, cx + 11]) {
    rect(g, x, by + 6, 5, ground - by - 6, t.dark);
    rect(g, x + 1, by + 6, 3, ground - by - 8, t.base);
    put(g, x + 2, ground - 1, mix(t.dark, INK, 0.4));
  }
  // The hindquarters and the shoulders, one hunched mass, both rooted in the body.
  ellipse(g, cx + 3, by, 15, 10, t.base);
  ellipse(g, cx, by - 3, 12, 8, t.lit);
  ellipse(g, cx + 9, by - 1, 7, 6, t.base);
  ellipse(g, cx + 9, by - 2, 5, 4, t.lit);
  // Three layered slabs along the back, each sunk into the body.
  for (const [dx, w, h] of [[-6, 9, 3], [2, 11, 4], [10, 9, 3]] as [number, number, number][]) {
    rect(g, cx + dx, by - 9 - h, w, h, t.dark);
    rect(g, cx + dx + 1, by - 9 - h + 1, w - 2, h - 1, t.base);
    rect(g, cx + dx + 1, by - 9 - h, w - 2, 1, t.lit);
    put(g, cx + dx + w - 2, by - 9 - 1, mix(t.dark, INK, 0.35));
  }
  // The head, low and forward, and the plough jaw out the front in two parts.
  const hx = cx - 12;
  const hy = by - 4;
  ellipse(g, hx, hy, 8, 7, t.base);
  ellipse(g, hx - 1, hy - 1, 6, 5, t.lit);
  // Upper plate: the long wedge it ploughs with.
  poly(g, [[hx - 4, hy - 4], [hx - 14, hy + 1], [hx - 12, hy + 6], [hx - 2, hy + 1]], t.base);
  poly(g, [[hx - 4, hy - 4], [hx - 12, hy], [hx - 10, hy + 2], [hx - 3, hy - 1]], t.lit);
  // The jaw's lit top edge and dark under edge, so it is the same rock as the body.
  thickLine(g, hx - 13, hy + 1, hx - 3, hy - 3, 1, t.lit);
  thickLine(g, hx - 12, hy + 6, hx - 2, hy + 1, 1, t.dark);
  thickLine(g, hx - 10, hy + 3, hx - 5, hy + 1, 1, t.dark);
  // Lower plate: shorter, with a dark gap between the two so the jaw reads as a jaw.
  poly(g, [[hx - 10, hy + 6], [hx - 1, hy + 5], [hx, hy + 9], [hx - 9, hy + 10]], t.dark);
  rect(g, hx - 9, hy + 5, 8, 1, mix(VE_MAROON.dark, INK, 0.5));
  for (const tx of [hx - 8, hx - 5, hx - 2]) put(g, tx, hy + 6, EYE_W);
  // The face: two eyes under a stone brow.
  veEyes(g, hx, hy - 2, 3, 2, 3, 2, VS_SLATE.lit);
  // A short tail at the back.
  poly(g, [[cx + 16, by - 2], [cx + 21, by - 7], [cx + 21, by - 2]], t.dark);
  veGround(g, hx - 13, cx + 18, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 20, ry: 16, hx, hy, hr: 8, legTop: by + 6, ground };
}

/**
 * Titanslate: a walking quarry face, taller than a house and shedding flat stones. A golem on four
 * columns with a real head and a gap under the belly, so it is not a stepped pyramid.
 */
function vsTitanslate(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = VS_SLATE;
  const by = 40 + bob;
  // Four column legs, straight, with a gap under the belly.
  for (const [x, w] of [[cx - 17, 7], [cx - 9, 6], [cx + 3, 6], [cx + 11, 7]] as [number, number][]) {
    rect(g, x, by + 8, w, ground - by - 8, t.dark);
    rect(g, x + 1, by + 8, w - 2, ground - by - 10, t.base);
    rect(g, x, ground - 4, w, 4, t.dark);
    put(g, x + 1, ground - 4, t.lit);
  }
  // The trunk: one slab, flat along the top, so the back is an edge the steps sit on.
  poly(g, [[cx - 19, by + 8], [cx - 19, by - 9], [cx + 15, by - 9], [cx + 15, by + 8]], t.dark);
  poly(g, [[cx - 18, by + 7], [cx - 18, by - 8], [cx + 14, by - 8], [cx + 14, by + 7]], t.base);
  poly(g, [[cx - 17, by + 6], [cx - 17, by - 7], [cx - 4, by - 7], [cx - 4, by + 5]], t.lit);
  rect(g, cx - 18, by - 8, 32, 1, t.lit);
  // Three steps up the back, each overhanging the one behind it, so the back is a stair and not a wall.
  for (const [dx, w, h] of [[-14, 9, 4], [-6, 10, 6], [3, 9, 8]] as [number, number, number][]) {
    rect(g, cx + dx, by - 9 - h, w, h, t.base);
    rect(g, cx + dx, by - 9 - h, w, 1, t.lit);
    rect(g, cx + dx, by - 9 - 1, w, 1, t.dark);
    put(g, cx + dx + w - 1, by - 9 - h + 1, t.dark);
  }
  // The head: a block under a brow slab, with a jaw that overhangs the chest.
  const hy = by - 20;
  // A narrow neck, with a shoulder slab that ties the head into the top step.
  rect(g, cx - 3, hy + 6, 7, 5, t.dark);
  rect(g, cx - 2, hy + 6, 3, 4, t.base);
  rect(g, cx - 8, hy + 9, 17, 3, t.base);
  rect(g, cx - 8, hy + 9, 17, 1, t.lit);
  rect(g, cx - 8, hy - 5, 17, 12, t.base);
  rect(g, cx - 7, hy - 4, 15, 3, t.lit);
  rect(g, cx - 9, hy - 8, 19, 4, t.base);
  rect(g, cx - 9, hy - 8, 19, 1, t.lit);
  // The jaw: one slab pushed out past the face, with a dark undercut, so it overhangs.
  poly(g, [[cx - 12, hy + 5], [cx + 8, hy + 5], [cx + 7, hy + 9], [cx - 11, hy + 9]], t.base);
  rect(g, cx - 12, hy + 9, 19, 2, mix(t.dark, INK, 0.5));
  rect(g, cx - 11, hy + 6, 17, 1, t.lit);
  // The face: two deep-set eyes under the brow, and the mouth as two slabs with a crack.
  for (const [ex, d] of [[cx - 3, -1], [cx + 2, 1]] as [number, number][]) {
    rect(g, ex, hy - 1, 3, 3, mix(t.dark, INK, 0.5));
    veEye(g, ex, hy - 1, 2, 3, d < 0 ? VE_GOLD.lit : mix(VE_GOLD.lit, EYE_W, 0.5));
    thickLine(g, ex - 1, hy - 3, ex + 3, hy - 3, 1, t.dark);
  }
  rect(g, cx - 4, hy + 2, 9, 1, mix(t.dark, INK, 0.6));
  // Loose flat stones shed at the feet.
  for (const [x, y, w] of [[cx - 22, ground - 3, 6], [cx + 13, ground - 2, 5], [cx - 26, ground - 1, 4]] as [number, number, number][]) {
    rect(g, x, y, w, 2, t.dark);
    rect(g, x, y, w, 1, t.base);
  }
  veGround(g, cx - 24, cx + 20, ground, '#1d1d1a');
  ctx.geo = { cx, cy: by, rx: 20, ry: 28, hx: cx, hy, hr: 10, legTop: by + 8, ground };
}

/**
 * Coilfang: its coil widened into a spring of braided copper and storm glass, hanging from a relay
 * tower with its jaw unhinged. A serpent in visible loops with its head raised, not a stack of rings.
 */
function vsCoilfang(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = VS_COPPER;
  // Three loops, drawn bottom up, so each passes in front of the one under it.
  vsRing(g, cx, ground - 9, 15, 5 + bob, 2, t.base, t.lit, t.dark);
  // The body climbing out of the bottom loop, then the head.
  thickLine(g, cx + 4, ground - 26, cx + 2, ground - 38, 5, t.dark);
  thickLine(g, cx + 3, ground - 26, cx + 1, ground - 38, 4, t.base);
  thickLine(g, cx + 2, ground - 28, cx, ground - 36, 1, t.lit);
  // The top loop is drawn last, so it passes over the neck: the two loops cross.
  vsRing(g, cx + 2, ground - 15, 12, 5 + bob, 2, t.base, t.lit, t.dark);
  // Storm-glass inlays on the loops.
  for (const [x, y] of [[cx - 12, ground - 10], [cx + 13, ground - 8], [cx - 9, ground - 21], [cx + 11, ground - 19]] as [number, number][]) {
    put(g, x, y, VE_GOLD.lit);
    put(g, x + 1, y, VE_GOLD.base);
  }
  // The relay wire it hangs from: thin, with a spark where the hum gathers.
  thickLine(g, cx + 10, 4, cx + 2, 12, 1, VS_SLATE.dark);
  thickLine(g, cx + 10, 4, cx + 14, 10, 1, VS_SLATE.dark);
  put(g, cx + 8, 6, EYE_W);
  put(g, cx + 12, 8, EYE_W);
  // The head: green over copper, its jaw unhinged and dropped, in two parts.
  const hx = cx + 2;
  const hy = ground - 44;
  ellipse(g, hx, hy, 7, 6, VS_COIL.dark);
  ellipse(g, hx - 1, hy - 1, 5, 4, VS_COIL.base);
  // Upper jaw, pushed forward and down.
  poly(g, [[hx - 6, hy + 1], [hx + 5, hy - 2], [hx + 6, hy + 3], [hx - 4, hy + 4]], VS_COIL.base);
  poly(g, [[hx - 6, hy + 2], [hx + 5, hy], [hx + 5, hy + 2], [hx - 5, hy + 3]], VS_COIL.lit);
  // The gape: dark, with the fangs hanging from the upper jaw.
  poly(g, [[hx - 5, hy + 4], [hx + 6, hy + 4], [hx + 5, hy + 8], [hx - 3, hy + 8]], mix(VE_MAROON.dark, INK, 0.6));
  for (const tx of [hx - 4, hx - 1, hx + 3]) rect(g, tx, hy + 4, 1, 2, EYE_W);
  // Lower jaw, dropped wide and hinged at the back.
  poly(g, [[hx - 3, hy + 8], [hx + 6, hy + 7], [hx + 4, hy + 12], [hx - 2, hy + 12]], VS_COIL.dark);
  thickLine(g, hx - 3, hy + 8, hx + 6, hy + 7, 1, VE_GOLD.base);
  // The face: two eyes on the head, with brows.
  veEyes(g, hx, hy - 3, 2, 2, 3, 2, VE_GOLD.lit);
  veGround(g, cx - 16, cx + 16, ground, '#241a10');
  ctx.geo = { cx, cy: ground - 20, rx: 17, ry: 26, hx, hy, hr: 8, legTop: ground - 4, ground };
}

/* ------------------------------------------------------- the Gloom line */

/**
 * The Gloom hand plans: two whole lines (Shadeling to Duskwisp, Veilpup to Veilhound) and the small
 * hooded single form, Grimlet. Gloom is dark by nature, so no plan here is near-black: each one sits
 * on a mid-dark body with a lit plane on one side and an accent that is not dark at all, which is what
 * keeps the tone steps alive at 1x on the battle background.
 */
const GLOOM_HAND = new Set(['Shadeling', 'Duskwisp', 'Veilpup', 'Veilhound', 'Grimlet']);

/** Shade: indigo-violet with the warm amber of whatever lamp it has followed. */
const GL_SHADE = { base: '#3b3a63', lit: '#6f6ba6', dark: '#211f3d', deep: '#121023', pale: '#ffcf8a', paleDark: '#b98b4e' };
/** Dusk: slate blue with a violet edge and a cold white doorframe. */
const GL_DUSK = { base: '#4a5372', lit: '#8794b8', dark: '#262c44', deep: '#141826', pale: '#dfe6f5', paleDark: '#94a0bd' };
/** Veil: mist grey-green, the fog lighter than the dog. */
const GL_VEIL = { base: '#6b6f70', lit: '#a8abab', dark: '#3a3d3f', deep: '#22252a', pale: '#e9efe9', paleDark: '#9aa39c' };
/** Hound: blue-grey, cold, with a fog mane that is nearly white at the tips. */
const GL_HOUND = { base: '#5a6478', lit: '#95a1b8', dark: '#2e3546', deep: '#1b2030', pale: '#d7e2f2', paleDark: '#8b98ad' };
/** Grim: warm brown-violet robe with the cream of an open book, which is the only warm thing. */
const GL_GRIMM = { base: '#5c4a52', lit: '#947a80', dark: '#332630', deep: '#1e1620', pale: '#f0e0b8', paleDark: '#b09662' };

/** Shadeling: a shadow that stayed behind after its owner left. It follows the warmest thing. */
function veShadeling(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 31;
  const t = GL_SHADE;
  const by = ground - 17 + bob;
  // Where it sits: a pool of shade with a torn hem, darker than the body so the edge is not a blob.
  ellipse(g, cx, ground - 3, 17, 4, t.deep);
  for (const [dx, h] of [[-14, 3], [-9, 5], [-3, 6], [3, 4], [9, 5], [14, 3]] as [number, number][]) {
    poly(g, [[cx + dx - 2, ground - 5], [cx + dx, ground + 1 - h], [cx + dx + 2, ground - 5]], t.dark);
  }
  // The body: a low mound with a peak at the back, one lit plane up the near side, and the top edge
  // the only hard line, because a shadow has no shoulders.
  poly(g, [[cx - 16, ground - 4], [cx - 14, by + 4], [cx - 7, by - 4], [cx + 1, by - 9], [cx + 9, by - 5], [cx + 15, by + 3], [cx + 17, ground - 4]], t.dark);
  poly(g, [[cx - 13, ground - 5], [cx - 12, by + 4], [cx - 6, by - 2], [cx + 1, by - 7], [cx + 8, by - 3], [cx + 12, by + 3], [cx + 14, ground - 5]], t.base);
  // Two lit planes, one up the near side and one along the crest, so a dark animal still has three
  // steps from base to edge at 1x.
  poly(g, [[cx - 13, ground - 5], [cx - 12, by + 4], [cx - 6, by - 2], [cx - 5, by + 6], [cx - 4, ground - 5]], t.lit);
  poly(g, [[cx - 2, by - 8], [cx + 5, by - 5], [cx + 8, by - 2], [cx + 1, by - 5]], t.lit);
  // The warm thing it followed: an amber rim down the near side and across the crest, and two amber
  // eyes under a brow, set high where a face would be.
  thickLine(g, cx - 14, by + 4, cx - 9, by - 3, 2, t.pale);
  thickLine(g, cx - 9, by - 3, cx - 3, by - 7, 1, t.paleDark);
  thickLine(g, cx - 1, by - 8, cx + 6, by - 4, 1, t.paleDark);
  veEyes(g, cx + 1, by - 1, 3, 3, 3, 2, t.pale);
  veMouth(g, cx + 2, by + 7, 2, 'flat');
  // Two drips off the hem, and the far edge of the shade it casts.
  rect(g, cx + 11, by + 5, 2, 6, t.deep);
  rect(g, cx - 15, by + 6, 2, 4, t.deep);
  veGround(g, cx - 18, cx + 18, ground, '#101018');
  ctx.geo = { cx, cy: by + 4, rx: 15, ry: 12, hx: cx - 1, hy: by + 1, hr: 8, legTop: ground - 4, ground };
}

/** Duskwisp: thick enough to hold a shape — a hood, a hand, a door that is not there. */
function veDuskwisp(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = GL_DUSK;
  const by = 14 + bob;
  // The body: a tall cloak under a hood, straight-sided, with a torn hem. It is a shape it practises.
  poly(g, [[cx - 13, ground - 3], [cx - 14, by + 16], [cx - 9, by + 4], [cx, by], [cx + 9, by + 4], [cx + 14, by + 16], [cx + 13, ground - 3]], t.dark);
  poly(g, [[cx - 11, ground - 4], [cx - 12, by + 16], [cx - 8, by + 5], [cx, by + 2], [cx + 8, by + 5], [cx + 12, by + 16], [cx + 11, ground - 4]], t.base);
  poly(g, [[cx - 11, ground - 4], [cx - 12, by + 16], [cx - 8, by + 5], [cx - 5, by + 6], [cx - 5, ground - 4]], t.lit);
  for (const dx of [-9, -4, 1, 6]) poly(g, [[cx + dx, ground - 4], [cx + dx + 2, ground - 11], [cx + dx + 4, ground - 4]], t.dark);
  // The door that is not there: a pale frame, open on the dark of the hood, so the shape reads as a
  // thing standing in a doorway of its own making.
  rect(g, cx - 6, by + 8, 13, 17, t.deep);
  rect(g, cx - 6, by + 8, 1, 17, t.pale);
  rect(g, cx + 6, by + 8, 1, 17, t.pale);
  rect(g, cx - 6, by + 8, 13, 1, t.pale);
  put(g, cx + 6, by + 24, t.paleDark);
  // The hand it is practising: four short fingers at the near side, pale at the tips.
  for (const dy of [0, 3, 6]) {
    rect(g, cx - 15, by + 18 + dy, 4, 2, t.base);
    put(g, cx - 16, by + 18 + dy, t.pale);
  }
  veEyes(g, cx - 1, by + 4, 3, 3, 3, 2, t.pale);
  veGround(g, cx - 16, cx + 16, ground, '#101018');
  ctx.geo = { cx, cy: by + 22, rx: 14, ry: 22, hx: cx, hy: by + 4, hr: 8, legTop: ground - 4, ground };
}

/** Veilpup: a grey pup with fog caught in its fur and eyes like two wet stones. */
function veVeilpup(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = GL_VEIL;
  const by = 42 + bob;
  // Legs: short, with a mist ring on the ground where the pawprints were.
  for (const [x, w] of [[cx - 10, 5], [cx - 3, 5], [cx + 4, 5], [cx + 10, 4]] as [number, number][]) {
    rect(g, x, by + 4, w, ground - by - 5, t.dark);
    rect(g, x + 1, by + 5, w - 2, ground - by - 7, t.base);
  }
  for (const x of [cx - 16, cx - 8, cx + 12, cx + 18]) {
    ellipse(g, x, ground - 2, 3, 1, t.paleDark);
  }
  // The body: a compact pup, one lit plane on the back, a pale belly.
  ellipse(g, cx, by, 12, 8, t.dark);
  ellipse(g, cx, by - 1, 10, 6, t.base);
  ellipse(g, cx - 3, by - 4, 6, 3, t.lit);
  ellipse(g, cx, by + 4, 8, 2, t.paleDark);
  // The tail, up and thin, with fog coming off it.
  thickLine(g, cx + 10, by - 3, cx + 15, by - 10, 3, t.dark);
  thickLine(g, cx + 11, by - 4, cx + 15, by - 10, 1, t.lit);
  put(g, cx + 16, by - 11, t.pale);
  // The veil: a hood of mist over the head, hanging past the ears in three soft points.
  const hx = cx - 9;
  const hy = by - 7;
  ellipse(g, hx, hy, 8, 7, t.dark);
  ellipse(g, hx, hy - 1, 6, 5, t.base);
  poly(g, [[hx - 8, hy - 1], [hx - 4, hy - 7], [hx + 4, hy - 7], [hx + 8, hy - 1], [hx + 4, hy + 1], [hx - 4, hy + 1]], t.lit);
  poly(g, [[hx - 8, hy - 1], [hx - 4, hy - 7], [hx - 1, hy - 6], [hx - 2, hy + 2], [hx - 7, hy + 2]], t.pale);
  for (const dx of [-6, -1, 4]) poly(g, [[hx + dx, hy + 1], [hx + dx + 1, hy + 5], [hx + dx + 3, hy + 1]], t.paleDark);
  // The face: two wet stones for eyes and a small mouth, low under the veil.
  veEyes(g, hx, hy + 1, 3, 2, 3, 2, t.pale);
  veMouth(g, hx + 1, hy + 5, 1, 'smile');
  veGround(g, cx - 18, cx + 18, ground, '#101018');
  ctx.geo = { cx, cy: by, rx: 13, ry: 10, hx, hy: hy + 1, hr: 8, legTop: by + 4, ground };
}

/** Veilhound: a long grey hound with a mane of fog and a bark that comes from three directions. */
function veVeilhound(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = GL_HOUND;
  const by = 40 + bob;
  // The mane: five strands of fog off the shoulders and the back, pale at the tips, trailing behind.
  for (const [dx, h] of [[-11, 5], [-7, 8], [-3, 10], [2, 9], [7, 7], [12, 4]] as [number, number][]) {
    poly(g, [[cx + dx - 2, by - 6], [cx + dx + 1, by - 6 - h], [cx + dx + 5, by - 5]], t.paleDark);
    poly(g, [[cx + dx - 1, by - 6], [cx + dx + 1, by - 6 - h], [cx + dx + 2, by - 5]], t.pale);
  }
  // Four long legs, the stride wider than the pup's.
  for (const [x, d] of [[cx - 13, -2], [cx - 5, 1], [cx + 4, -1], [cx + 11, 2]] as [number, number][]) {
    rect(g, x, by + 6, 5, ground - by - 7, t.dark);
    rect(g, x + 1, by + 7, 3, ground - by - 9, t.base);
    rect(g, x + d, ground - 3, 7, 2, t.deep);
  }
  // The body: long, ribbed, the lit plane along the spine and a paler underside.
  ellipse(g, cx - 3, by, 14, 8, t.dark);
  ellipse(g, cx - 3, by - 1, 12, 6, t.base);
  ellipse(g, cx - 6, by - 4, 7, 3, t.lit);
  ellipse(g, cx - 3, by + 4, 9, 2, t.paleDark);
  // The head: low and forward, ears flat, the jaw in two parts.
  const hx = cx - 18;
  const hy = by - 2;
  poly(g, [[hx - 6, hy - 6], [hx + 7, hy - 5], [hx + 8, hy + 3], [hx - 6, hy + 4]], t.dark);
  poly(g, [[hx - 5, hy - 5], [hx + 6, hy - 4], [hx + 7, hy + 2], [hx - 5, hy + 3]], t.base);
  poly(g, [[hx - 8, hy - 6], [hx - 2, hy - 10], [hx + 1, hy - 5]], t.base);
  poly(g, [[hx + 2, hy - 7], [hx + 6, hy - 10], [hx + 7, hy - 4]], t.dark);
  rect(g, hx - 4, hy + 3, 12, 1, t.deep);
  poly(g, [[hx - 4, hy + 4], [hx + 7, hy + 3], [hx + 6, hy + 7], [hx - 3, hy + 7]], t.dark);
  veEyes(g, hx + 1, hy - 3, 3, 2, 3, 2, t.pale);
  veMouth(g, hx + 2, hy + 5, 1, 'grin');
  // The bark from three directions: three pale chevrons, one ahead, one above, one behind.
  for (const [x, y] of [[cx - 25, by - 10], [cx - 2, by - 18], [cx + 19, by - 10]] as [number, number][]) {
    put(g, x, y, t.pale);
    put(g, x - 1, y + 1, t.pale);
    put(g, x + 1, y + 1, t.pale);
    put(g, x - 2, y + 2, t.paleDark);
    put(g, x + 2, y + 2, t.paleDark);
  }
  veGround(g, cx - 24, cx + 20, ground, '#101018');
  ctx.geo = { cx, cy: by, rx: 15, ry: 9, hx: hx + 1, hy: hy - 3, hr: 8, legTop: by + 6, ground };
}

/** Grimlet: a small hooded thing that reads the last page of every book first. */
function veGrimlet(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 31;
  const t = GL_GRIMM;
  const by = 24 + bob;
  // Two feet, under a robe that reaches the ground.
  for (const x of [cx - 8, cx + 2]) {
    rect(g, x, ground - 6, 7, 5, t.dark);
    rect(g, x + 1, ground - 6, 5, 4, t.base);
  }
  // The robe: narrow at the shoulders, flared at the hem, one lit plane and a darker far side.
  poly(g, [[cx - 14, ground - 5], [cx - 8, by + 8], [cx - 5, by + 4], [cx + 6, by + 4], [cx + 9, by + 8], [cx + 14, ground - 5]], t.dark);
  poly(g, [[cx - 12, ground - 6], [cx - 7, by + 8], [cx - 4, by + 5], [cx + 5, by + 5], [cx + 8, by + 8], [cx + 12, ground - 6]], t.base);
  poly(g, [[cx - 12, ground - 6], [cx - 7, by + 8], [cx - 4, by + 5], [cx - 3, by + 9], [cx - 5, ground - 6]], t.lit);
  // The hood: a peak over the head, wider than the shoulders, its opening dark.
  const hx = cx - 1;
  const hy = by + 1;
  poly(g, [[hx - 10, hy + 8], [hx - 8, hy - 2], [hx - 2, hy - 8], [hx + 5, hy - 4], [hx + 9, hy + 8]], t.dark);
  poly(g, [[hx - 9, hy + 7], [hx - 7, hy - 1], [hx - 2, hy - 6], [hx + 4, hy - 3], [hx + 8, hy + 7]], t.base);
  poly(g, [[hx - 9, hy + 7], [hx - 7, hy - 1], [hx - 2, hy - 6], [hx - 1, hy + 2], [hx - 3, hy + 7]], t.lit);
  rect(g, hx - 6, hy + 1, 12, 7, t.deep);
  veEyes(g, hx, hy + 3, 3, 2, 3, 2, t.pale);
  // The book: open, cream pages, held at the chest, the only warm thing on it.
  poly(g, [[hx - 8, hy + 12], [hx - 1, hy + 10], [hx - 1, hy + 18], [hx - 8, hy + 20]], t.pale);
  poly(g, [[hx - 1, hy + 10], [hx + 7, hy + 12], [hx + 7, hy + 20], [hx - 1, hy + 18]], t.paleDark);
  rect(g, hx - 1, hy + 10, 1, 8, t.deep);
  for (const dy of [12, 14, 16]) {
    rect(g, hx - 7, hy + dy + 1, 5, 1, t.deep);
    rect(g, hx + 1, hy + dy + 2, 5, 1, t.deep);
  }
  // The hands: two small claws under the book, holding it open.
  rect(g, hx - 7, hy + 20, 3, 2, t.paleDark);
  rect(g, hx + 4, hy + 20, 3, 2, t.dark);
  veGround(g, cx - 14, cx + 14, ground, '#101018');
  ctx.geo = { cx, cy: by + 16, rx: 13, ry: 22, hx, hy: hy + 3, hr: 8, legTop: ground - 6, ground };
}

/* ------------------------------------------------------- the frost line */

/**
 * The frost hand plans. Two whole lines (Snowlet to Frostail, Icikle to Iciknight) and the old low
 * single form, Permafrost. Each carries its own ice: a pale shift of blue-white, a mid ridge blue, a
 * glassy teal, a violet helm blue and an ancient green-grey, so five cold things are not one beige
 * animal.
 */
const FROST_HAND = new Set(['Snowlet', 'Frostail', 'Icikle', 'Iciknight', 'Permafrost']);

/** Snow-fur: pale blue-white with a cyan shadow, so the coat has shade and not a flat fill. */
const FR_SNOW = { base: '#d2e2f4', lit: '#f8fcff', dark: '#7f98b1', deep: '#48607a', pale: '#ffffff', paleDark: '#a6bccf' };
/** Ridge ice: the blue of a mountainside at dusk, deeper than the kit it belongs to. */
const FR_RIDGE = { base: '#5c86b8', lit: '#aacdee', dark: '#2c4a72', deep: '#182b44', pale: '#e6f2ff', paleDark: '#7fa0c4' };
/** Glass ice: teal, wet, lit from one side, for the icicle that drips on purpose. */
const FR_GLASS = { base: '#7fc4c0', lit: '#d9f5f1', dark: '#3a6e70', deep: '#1e4144', pale: '#ffffff', paleDark: '#a2d3ce' };
/** Knight ice: violet-blue, hard and dark under the helm, so the meltwater sword reads pale. */
const FR_KNIGHT = { base: '#5f70c4', lit: '#aeb9f2', dark: '#2c356e', deep: '#181d3e', pale: '#e2e6ff', paleDark: '#8090d0' };
/** Ancient ice: green-grey, cracked, older than the valley. */
const FR_ANCIENT = { base: '#52675a', lit: '#8ea792', dark: '#2a332d', deep: '#181e1a', pale: '#d8e4d4', paleDark: '#7b9285' };

/** Snowlet: a snow-fox kit with a tail too big for it and a crust of ice along the spine. */
function veSnowlet(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = FR_SNOW;
  const ice = FR_RIDGE;
  const by = 44 + bob;
  // The tail first, because it is the biggest thing on the animal: a plume that curls over its back.
  ellipse(g, cx + 14, by - 2, 7, 9, t.dark);
  ellipse(g, cx + 14, by - 3, 6, 7, t.base);
  poly(g, [[cx + 17, by - 10], [cx + 22, by - 14], [cx + 20, by - 6], [cx + 15, by - 4]], t.lit);
  put(g, cx + 22, by - 14, t.pale);
  // Four short legs with a frost line at the paw.
  for (const [x, w] of [[cx - 11, 5], [cx - 4, 5], [cx + 3, 5], [cx + 9, 4]] as [number, number][]) {
    rect(g, x, by + 5, w, ground - by - 6, t.dark);
    rect(g, x + 1, by + 6, w - 2, ground - by - 8, t.base);
    put(g, x + 1, ground - 2, t.pale);
  }
  // The body: a round kit, chest low, hips high, with the pale underside that a snow-fox has.
  ellipse(g, cx - 1, by, 11, 9, t.dark);
  ellipse(g, cx - 1, by - 1, 9, 7, t.base);
  ellipse(g, cx - 4, by - 4, 5, 4, t.lit);
  ellipse(g, cx - 2, by + 4, 6, 3, t.pale);
  // The crust: three ice shards along the spine, each leaning back.
  for (const [dx, h] of [[-4, 4], [1, 5], [6, 3]] as [number, number][]) {
    poly(g, [[cx + dx, by - 8], [cx + dx + 2, by - 8 - h], [cx + dx + 4, by - 7]], ice.base);
    put(g, cx + dx + 2, by - 8 - h, ice.pale);
  }
  // The head: a kit's, round with a short snout, ice on the brow, and the family face.
  const hx = cx - 11;
  const hy = by - 7;
  ellipse(g, hx, hy, 8, 7, t.dark);
  ellipse(g, hx, hy - 1, 6, 5, t.base);
  poly(g, [[hx - 9, hy + 1], [hx - 4, hy - 1], [hx - 4, hy + 3], [hx - 8, hy + 4]], t.base);
  poly(g, [[hx - 8, hy - 6], [hx - 4, hy - 11], [hx - 1, hy - 6]], t.base);
  poly(g, [[hx + 2, hy - 8], [hx + 6, hy - 12], [hx + 7, hy - 5]], t.dark);
  veEyes(g, hx - 1, hy - 3, 2, 3, 2, 2, ice.lit);
  veMouth(g, hx - 3, hy + 4, 1, 'smile');
  veGround(g, cx - 14, cx + 22, ground, '#1a2634');
  ctx.geo = { cx, cy: by, rx: 12, ry: 10, hx, hy: hy - 3, hr: 8, legTop: by + 5, ground };
}

/** Frostail: a long snow-fox with a broom of a tail and icicles braided into its ruff. */
function veFrostail(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 30;
  const t = FR_RIDGE;
  const coat = FR_SNOW;
  const by = 40 + bob;
  // The broom: five tapered sweeps off the hip, each with a cold tip, so the tail is a fan and a read.
  for (const [dy, len, th] of [[-10, 17, 3], [-5, 21, 3], [1, 20, 3], [7, 15, 3]] as [number, number, number][]) {
    const ey = by + dy;
    thickLine(g, cx + 11, by + 1, cx + 11 + len, ey, th, t.dark);
    thickLine(g, cx + 11, by + 1, cx + 11 + len, ey, th - 2, t.base);
    thickLine(g, cx + 13, by - 2, cx + 10 + len, ey - 2, 1, t.lit);
    put(g, cx + 11 + len, ey, t.pale);
  }
  // Four long legs, the front pair stepped, with frost at the paws.
  for (const [x, d] of [[cx - 12, -2], [cx - 5, 1], [cx + 3, -1], [cx + 9, 2]] as [number, number][]) {
    rect(g, x, by + 6, 5, ground - by - 7, t.dark);
    rect(g, x + 1, by + 7, 3, ground - by - 9, t.base);
    rect(g, x + d, ground - 3, 7, 2, t.deep);
  }
  // The body: long and low, one lit plane down the flank, a paler belly.
  ellipse(g, cx - 3, by, 14, 8, t.dark);
  ellipse(g, cx - 3, by - 1, 12, 6, t.base);
  ellipse(g, cx - 7, by - 3, 6, 3, t.lit);
  ellipse(g, cx - 3, by + 4, 9, 2, coat.pale);
  // The ruff: three icicles braided at the neck, each a different length.
  for (const [dx, h] of [[-12, 6], [-9, 9], [-6, 5]] as [number, number][]) {
    poly(g, [[cx + dx, by - 6], [cx + dx + 2, by - 6 - h], [cx + dx + 4, by - 5]], coat.lit);
    put(g, cx + dx + 2, by - 6 - h, coat.pale);
  }
  // The head: long snout, pointed, with the family face at the hinge of the jaw.
  const hx = cx - 18;
  const hy = by - 3;
  poly(g, [[hx - 4, hy - 6], [hx + 8, hy - 4], [hx + 8, hy + 3], [hx - 4, hy + 4]], t.dark);
  poly(g, [[hx - 3, hy - 5], [hx + 7, hy - 3], [hx + 7, hy + 2], [hx - 3, hy + 3]], t.base);
  poly(g, [[hx - 6, hy - 5], [hx - 1, hy - 10], [hx + 1, hy - 5]], t.base);
  poly(g, [[hx + 1, hy - 6], [hx + 5, hy - 10], [hx + 7, hy - 4]], t.dark);
  rect(g, hx - 3, hy + 3, 11, 1, t.deep);
  poly(g, [[hx - 2, hy + 4], [hx + 8, hy + 3], [hx + 7, hy + 7], [hx - 1, hy + 7]], t.dark);
  veEyes(g, hx + 1, hy - 3, 2, 3, 2, 2, coat.pale);
  veMouth(g, hx + 3, hy + 5, 1, 'grin');
  // The frost it sweeps: three pale grains behind the paws.
  for (const [px2, py2] of [[cx - 18, ground - 2], [cx - 15, ground - 1], [cx + 16, ground - 2]] as [number, number][]) {
    put(g, px2, py2, t.pale);
  }
  veGround(g, cx - 20, cx + 24, ground, '#1a2634');
  ctx.geo = { cx, cy: by, rx: 15, ry: 9, hx: hx + 1, hy: hy - 3, hr: 8, legTop: by + 6, ground };
}

/** Icikle: a knee-high icicle with stubby legs and a chipped face. It drips on purpose. */
function veIcikle(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = FR_GLASS;
  const by = 18 + bob;
  // Two stubby legs, and the puddle it is always standing in.
  for (const x of [cx - 7, cx + 2]) {
    rect(g, x, ground - 12, 5, 10, t.dark);
    rect(g, x + 1, ground - 12, 3, 9, t.base);
  }
  ellipse(g, cx, ground - 2, 14, 3, t.dark);
  ellipse(g, cx - 2, ground - 2, 10, 2, t.base);
  put(g, cx - 8, ground - 2, t.pale);
  // The column: a chipped icicle, pointed at the top, faceted down its length.
  poly(g, [[cx - 10, ground - 12], [cx - 8, by + 14], [cx - 3, by], [cx + 5, by + 6], [cx + 9, by + 20], [cx + 8, ground - 12]], t.dark);
  poly(g, [[cx - 9, ground - 13], [cx - 7, by + 14], [cx - 2, by + 2], [cx + 4, by + 7], [cx + 7, by + 20], [cx + 6, ground - 13]], t.base);
  poly(g, [[cx - 9, ground - 13], [cx - 7, by + 14], [cx - 2, by + 2], [cx - 1, by + 12], [cx - 2, ground - 13]], t.lit);
  // A chipped notch out of the shoulder, and the wet line the melt runs down.
  poly(g, [[cx + 4, by + 8], [cx + 8, by + 12], [cx + 5, by + 15]], t.deep);
  thickLine(g, cx + 2, by + 16, cx + 2, ground - 14, 1, t.paleDark);
  put(g, cx + 2, ground - 10, t.pale);
  // The face: chipped into the front of the column, the family eye and a flat mouth.
  const hx = cx - 3;
  const hy = by + 18;
  rect(g, hx - 6, hy - 1, 13, 9, t.deep);
  rect(g, hx - 6, hy - 1, 1, 9, t.dark);
  rect(g, hx + 6, hy - 1, 1, 9, t.dark);
  rect(g, hx - 5, hy + 4, 11, 2, t.base);
  // The brow overhangs the hollow, so the eye sits in shade rather than on a flat cut face.
  rect(g, hx - 7, hy - 3, 15, 2, t.lit);
  put(g, hx - 7, hy - 1, t.deep);
  put(g, hx + 7, hy - 1, t.deep);
  veEyes(g, hx, hy + 1, 1, 2, 3, 1, t.pale);
  veMouth(g, hx, hy + 6, 2, 'flat');
  veGround(g, cx - 16, cx + 16, ground, '#1a2634');
  ctx.geo = { cx, cy: by + 24, rx: 9, ry: 22, hx, hy: hy + 1, hr: 7, legTop: ground - 12, ground };
}

/** Iciknight: a tall knight of blue ice, a meltwater sword and a helm that never quite fits. */
function veIciknight(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 30;
  const t = FR_KNIGHT;
  const water = FR_GLASS;
  const by = 16 + bob;
  // Two legs, straight and armoured, with frost cracking off the knees.
  for (const x of [cx - 8, cx + 3]) {
    rect(g, x, ground - 22, 7, 21, t.dark);
    rect(g, x + 1, ground - 22, 5, 19, t.base);
    rect(g, x, ground - 3, 8, 3, t.deep);
    put(g, x - 1, ground - 14, t.pale);
  }
  // The body: a tapered trunk of ice, wide at the chest, pinched at the waist, then a flared skirt of
  // icicle points. The waist is what stops it reading as a box on legs.
  poly(g, [[cx - 13, by + 22], [cx - 9, by + 8], [cx - 7, by + 4], [cx + 6, by + 4], [cx + 10, by + 8], [cx + 12, by + 22], [cx + 9, ground - 22], [cx - 10, ground - 22]], t.dark);
  poly(g, [[cx - 11, by + 21], [cx - 8, by + 8], [cx - 6, by + 5], [cx + 5, by + 5], [cx + 8, by + 8], [cx + 10, by + 21], [cx + 8, ground - 23], [cx - 8, ground - 23]], t.base);
  poly(g, [[cx - 10, by + 20], [cx - 7, by + 8], [cx - 5, by + 6], [cx - 4, by + 9], [cx - 5, ground - 24]], t.lit);
  // The tabard: five icicle points off the waist, longest at the middle.
  rect(g, cx - 9, by + 21, 19, 2, t.deep);
  for (const [dx, len] of [[-7, 7], [0, 11], [7, 7]] as [number, number][]) {
    poly(g, [[cx + dx, by + 23], [cx + dx + 2, by + 23 + len], [cx + dx + 4, by + 23]], t.base);
    thickLine(g, cx + dx + 1, by + 24, cx + dx + 2, by + 22 + len, 1, t.lit);
  }
  // A chest seam: the melt line down the middle, which is the only warm-looking thing on it.
  thickLine(g, cx, by + 8, cx, by + 21, 1, t.deep);
  // The shoulders: two plates, wider than the chest, one lit.
  rect(g, cx - 17, by + 8, 9, 6, t.dark);
  rect(g, cx - 16, by + 9, 7, 4, t.base);
  rect(g, cx + 8, by + 8, 9, 6, t.dark);
  rect(g, cx + 9, by + 9, 7, 4, t.lit);
  // The sword: meltwater, held point down at the right, the pale thing on the sprite.
  thickLine(g, cx + 17, by + 11, cx + 17, ground - 8, 3, water.dark);
  thickLine(g, cx + 16, by + 11, cx + 16, ground - 9, 2, water.base);
  put(g, cx + 16, ground - 10, water.pale);
  rect(g, cx + 13, by + 9, 9, 2, t.lit);
  rect(g, cx + 15, by + 11, 4, 2, t.deep);
  // The helm: a size too big, tipped, the visor slit dark, and a plume of frost off the top.
  const hx = cx - 1;
  const hy = by + 2;
  rect(g, hx - 9, hy - 6, 19, 14, t.dark);
  rect(g, hx - 8, hy - 5, 17, 12, t.base);
  rect(g, hx - 8, hy - 5, 6, 10, t.lit);
  rect(g, hx - 7, hy + 1, 16, 4, t.deep);
  veEyes(g, hx, hy + 2, 3, 2, 2, 2, water.pale);
  rect(g, hx - 7, hy + 7, 15, 2, t.deep);
  poly(g, [[hx - 2, hy - 6], [hx + 1, hy - 13], [hx + 5, hy - 6]], t.pale);
  put(g, hx + 1, hy - 13, t.pale);
  // Frost cracking off a joint, in three flakes.
  for (const [px2, py2] of [[cx + 12, ground - 18], [cx - 15, ground - 12], [cx + 14, ground - 26]] as [number, number][]) {
    put(g, px2, py2, water.pale);
  }
  veGround(g, cx - 18, cx + 20, ground, '#1a2634');
  ctx.geo = { cx, cy: by + 20, rx: 12, ry: 26, hx, hy: hy + 2, hr: 9, legTop: ground - 22, ground };
}

/** Permafrost: a lowplate of ancient ice that has not been warm since the world was young. */
function vePermafrost(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = FR_ANCIENT;
  const ice = FR_GLASS;
  const by = 44 + bob;
  // Six stumpy legs along the length, so the mass is carried and not poured.
  for (const [x, w] of [[cx - 19, 6], [cx - 10, 6], [cx - 1, 6], [cx + 8, 6], [cx + 15, 6]] as [number, number][]) {
    rect(g, x, by + 8, w, ground - by - 9, t.dark);
    rect(g, x + 1, by + 9, w - 2, ground - by - 11, t.base);
    put(g, x + 1, ground - 2, t.pale);
  }
  // The mass: very wide and low, one long ridge of old ice along the back, cracked into plates.
  poly(g, [[cx - 24, by + 9], [cx - 26, by - 1], [cx - 18, by - 10], [cx + 2, by - 13], [cx + 18, by - 9], [cx + 25, by - 1], [cx + 24, by + 9]], t.dark);
  poly(g, [[cx - 22, by + 8], [cx - 24, by - 1], [cx - 16, by - 8], [cx + 2, by - 11], [cx + 16, by - 7], [cx + 23, by - 1], [cx + 22, by + 8]], t.base);
  poly(g, [[cx - 21, by + 4], [cx - 23, by - 1], [cx - 15, by - 6], [cx - 6, by - 7], [cx - 8, by + 3]], t.lit);
  // The plates: four seams across the back, each with a cold pale line in the crack.
  for (const [dx, dy] of [[-14, -6], [-5, -8], [5, -8], [14, -5]] as [number, number][]) {
    thickLine(g, cx + dx, by + dy - 2, cx + dx + 2, by + 6, 1, t.deep);
    thickLine(g, cx + dx + 1, by + dy - 1, cx + dx + 3, by + 6, 1, ice.paleDark);
  }
  // The ice it has grown: three tall shards off the shoulder, clear enough to show the crack behind.
  for (const [dx, h] of [[-10, 9], [-3, 12], [5, 7]] as [number, number][]) {
    poly(g, [[cx + dx - 2, by - 8], [cx + dx + 1, by - 8 - h], [cx + dx + 4, by - 7]], ice.base);
    poly(g, [[cx + dx - 1, by - 8], [cx + dx + 1, by - 8 - h], [cx + dx + 2, by - 7]], ice.lit);
    put(g, cx + dx + 1, by - 8 - h, ice.pale);
  }
  // The head: low at the front, under a brow of ice, jaw in two parts, the family face.
  const hx = cx - 20;
  const hy = by + 3;
  poly(g, [[hx - 7, hy - 6], [hx + 7, hy - 7], [hx + 8, hy + 2], [hx - 7, hy + 3]], t.dark);
  poly(g, [[hx - 6, hy - 5], [hx + 6, hy - 6], [hx + 7, hy + 1], [hx - 6, hy + 2]], t.base);
  rect(g, hx - 8, hy - 8, 17, 2, t.pale);
  veEyes(g, hx + 1, hy - 3, 2, 2, 2, 2, ice.lit);
  rect(g, hx - 7, hy + 2, 16, 1, t.deep);
  poly(g, [[hx - 6, hy + 3], [hx + 7, hy + 2], [hx + 6, hy + 6], [hx - 5, hy + 6]], t.dark);
  veGround(g, cx - 26, cx + 26, ground, '#1a2634');
  ctx.geo = { cx, cy: by - 2, rx: 25, ry: 15, hx: hx + 1, hy: hy - 3, hr: 9, legTop: by + 8, ground };
}

/* ------------------------------------------------------- the Slagmoor line */

/**
 * The Slagmoor evolutions. The owner has no design sheet for this route, so these follow the field
 * notes and the family hand: the same 96 px box, the same family face, and a pose that shows what
 * the creature does. Stone is a worked material here (slabs, bricks, breaker bars); Ember is a seam
 * of hot light in it, never a wash of grey. Each one carries its own saturated material, because the
 * shared type palette would make five creatures one beige animal.
 */
// Batticlaw is left out on purpose: it keeps its generic arch plan until it has one of its own,
// because a fallback onto another plan makes two species one silhouette (art:motion caught 1.000).
const SLAG_EVO = new Set([
  'Shalefist', 'Bedrockon', 'Cobbleknight', 'Flintlance', 'Marlcarapace', 'Quarryclaw',
  'Sandwrithe', 'Slagmaw', 'Magmafang', 'Sootclaw', 'Batticlaw',
]);

/** Warm shale, the colour of a cut bank in sun. Shalefist and Bedrockon share it, as one line. */
const SL_SHALE = { base: '#9c7644', lit: '#dcb47c', dark: '#4c3319', deep: '#33220f', pale: '#e6d2b0', paleDark: '#a68c66' };
/** Cool dressed stone, the colour of a kerb and a wall foot. Cobbleknight. */
const SL_KERB = { base: '#6d7566', lit: '#aab596', dark: '#31392e', deep: '#22271f', pale: '#cfd6c2', paleDark: '#8b947f' };
/** Flint: blue-grey, cold, with a hot spark when it is struck. */
const SL_FLINT = { base: '#5a6478', lit: '#9fadc6', dark: '#2a3140', deep: '#1c212c', pale: '#d3dae8', paleDark: '#8d99b0' };
/** Cooled slag: rust red with a gold seam still running through it. */
const SL_SCORIA = { base: '#b4553a', lit: '#e28a5c', dark: '#5c2416', deep: '#33110a', pale: '#f2c79a', paleDark: '#a86a48' };
/** Crust over something still moving: near-black plates split by hot gold. Magmafang and Sootclaw. */
const SL_CRUST = { base: '#4a4038', lit: '#8a7a66', dark: '#241e18', deep: '#14100c', pale: '#e8d2b0', paleDark: '#9a8468' };

/**
 * The four single-form landmarks of Slagmoor. They are not evolutions, but they are what the route
 * looks like: a basalt stump that basks, a standing stone with rings, a glass-scaled drake, and a
 * cooled heart that still remembers burning. Same materials and motifs as the ten evolutions, and no
 * two of them the same silhouette.
 */
const SLAG_LANDMARK = new Set([
  'Basaltine', 'Monolith', 'Obsidrake', 'Scoria',
  'Creepcap', 'Thistlewick', 'Boughbeast', 'Hearthbug', 'Cindertail',
]);

/** Basalt: blue-black column stone, with a sun-warmed top plane. */
const SL_BASALT = { base: '#4a5a66', lit: '#8ba3b0', dark: '#243038', deep: '#141c22', pale: '#d6e2e8', paleDark: '#7c929c' };
/** Obsidian: violet-black glass, its facet edges bright enough to cut. */
const SL_OBSID = { base: '#4b3a68', lit: '#9c86c8', dark: '#241a38', deep: '#150f22', pale: '#e2d8f4', paleDark: '#8a76b0' };

/** Cap and gill: a rust mushroom, warm against the green. */
const SL_CAP = { base: '#a8503a', lit: '#e08a68', dark: '#5a2318', deep: '#33120b', pale: '#f4e2c8', paleDark: '#b08a6c' };
/** Grey-green thistle stem, and the violet head on top of it. */
const SL_THISTLE = { base: '#4a7a6a', lit: '#8fc0a0', dark: '#22402f', deep: '#142a1e', pale: '#e2efe0', paleDark: '#8ca894' };
const SL_BLOOM = { base: '#8a4a9c', lit: '#c891d8', dark: '#4a2358', deep: '#2c1436', pale: '#f0dcf6', paleDark: '#a878b4' };
/** Old orchard bark: warm, cracked, with the green still on it. */
const SL_BARK = { base: '#7a5a3a', lit: '#b08a5c', dark: '#3d2a18', deep: '#241609', pale: '#e0cba8', paleDark: '#9c7f5e' };
/** Oven iron: cool grey plate, so the hot door is the only warm thing on the bug. */
const SL_IRON = { base: '#5a5a66', lit: '#9a9aa8', dark: '#2c2c34', deep: '#191a20', pale: '#d2d2de', paleDark: '#7e7e8c' };

/** Basaltine: a basalt column stood on end to bask. The hexagon face is the front of it. */
function veBasaltine(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 31;
  const t = SL_BASALT;
  const hot = SL_SCORIA;
  const by = 38 + bob;
  // Four short feet, so a column can stand up and walk to a warm stone.
  for (const x of [cx - 12, cx - 5, cx + 3, cx + 9]) {
    // The legs run up into the body, so no breath or hit can part them from it.
    rect(g, x, by + 2, 5, ground - by - 3, t.dark);
    rect(g, x + 1, by + 3, 3, ground - by - 5, t.base);
    put(g, x + 2, ground - 1, t.deep);
  }
  // The column: a hexagon standing on end, its cut face to the front, so the shape is a prism.
  poly(g, [[cx - 16, by + 6], [cx - 18, by - 4], [cx - 9, by - 12], [cx + 9, by - 12], [cx + 18, by - 4], [cx + 16, by + 6]], t.dark);
  poly(g, [[cx - 14, by + 5], [cx - 16, by - 4], [cx - 8, by - 10], [cx + 8, by - 10], [cx + 16, by - 4], [cx + 14, by + 5]], t.base);
  // The two top facets, lit: the flat faces of the prism, and the sun it came out for.
  poly(g, [[cx - 8, by - 10], [cx - 3, by - 14], [cx + 8, by - 12], [cx + 16, by - 4], [cx + 8, by - 10]], t.paleDark);
  poly(g, [[cx - 8, by - 10], [cx - 3, by - 14], [cx + 2, by - 13], [cx - 3, by - 10]], t.lit);
  // The column joints: two seams down the face, so it is a column and not a boulder.
  for (const [x0, x1] of [[-7, -9], [7, 9]] as [number, number][]) {
    thickLine(g, cx + x0, by - 9, cx + x1, by + 4, 1, t.deep);
  }
  // The warm seam it will not let cool, low on the front face.
  thickLine(g, cx - 12, by + 1, cx - 12, by + 5, 2, hot.dark);
  put(g, cx - 12, by + 3, hot.lit);
  put(g, cx + 13, by + 2, hot.base);
  // A dark rim along the lower edge, so the hexagon reads as a shape and not as a soft mass.
  thickLine(g, cx - 14, by + 5, cx + 14, by + 5, 1, t.deep);
  thickLine(g, cx - 17, by - 4, cx - 15, by + 4, 1, t.deep);
  thickLine(g, cx + 17, by - 4, cx + 15, by + 4, 1, t.deep);
  // The face: low in the front face, half asleep in the sun, a brow over each eye.
  const hx = cx - 4;
  const hy = by - 3;
  ellipse(g, hx, hy, 7, 6, t.dark);
  ellipse(g, hx, hy - 1, 5, 4, t.base);
  rect(g, hx - 6, hy - 5, 12, 2, t.lit);
  veEyes(g, hx, hy - 1, 2, 2, 2, 1, hot.lit);
  veMouth(g, hx, hy + 4, 2, 'flat');
  veGround(g, cx - 18, cx + 18, ground, '#241a10');
  ctx.geo = { cx, cy: by - 2, rx: 17, ry: 14, hx, hy: hy - 1, hr: 7, legTop: by + 8, ground };
}

/** Monolith: one standing stone, three rings cut in it, taller than anything else on the route. */
function veMonolith(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 31;
  const t = SL_KERB;
  const wire = VS_COPPER;
  const by = 14 + bob;
  // A plinth, wider than the stone, so it stands and cannot be pushed.
  rect(g, cx - 13, ground - 5, 27, 5, t.dark);
  rect(g, cx - 12, ground - 4, 25, 3, t.base);
  rect(g, cx - 12, ground - 4, 25, 1, t.lit);
  // The stone: tall, slightly tapered, flat topped, one lit face to the left.
  poly(g, [[cx - 9, ground - 5], [cx - 10, by + 6], [cx - 6, by], [cx + 7, by], [cx + 10, by + 6], [cx + 10, ground - 5]], t.dark);
  poly(g, [[cx - 8, ground - 6], [cx - 9, by + 6], [cx - 5, by + 1], [cx + 6, by + 1], [cx + 9, by + 6], [cx + 9, ground - 6]], t.base);
  poly(g, [[cx - 8, ground - 6], [cx - 9, by + 6], [cx - 5, by + 1], [cx - 3, by + 2], [cx - 3, ground - 6]], t.lit);
  rect(g, cx - 5, by, 13, 1, t.pale);
  // Three rings cut across it, each with a copper wire in the groove, which is what the route is.
  for (const [y, w] of [[by + 8, 9], [by + 16, 10], [by + 24, 9]] as [number, number][]) {
    rect(g, cx - w, y, w * 2, 3, t.deep);
    rect(g, cx - w + 1, y + 1, w * 2 - 2, 1, wire.base);
    put(g, cx - w + 1, y + 1, wire.lit);
    put(g, cx + w - 2, y + 1, wire.dark);
    // A rivet each side of the ring, so a band at 1x is not a blank stripe.
    rect(g, cx - w + 3, y + 1, 2, 2, wire.base);
    rect(g, cx + w - 4, y + 1, 2, 2, wire.base);
    put(g, cx - w + 3, y + 1, wire.lit);
  }
  // The face: set in the top ring of stone, so it looks out over the road.
  const hx = cx - 1;
  const hy = by + 11;
  rect(g, hx - 7, hy - 1, 15, 8, t.dark);
  rect(g, hx - 6, hy, 13, 6, t.base);
  rect(g, hx - 8, hy - 3, 17, 2, t.lit);
  veEyes(g, hx, hy + 1, 2, 2, 2, 2, wire.lit);
  veMouth(g, hx, hy + 5, 2, 'flat');
  // A crack at the foot where the frost has been at it.
  thickLine(g, cx + 4, ground - 6, cx + 6, ground - 12, 1, t.deep);
  veGround(g, cx - 16, cx + 16, ground, '#12200f');
  ctx.geo = { cx, cy: by + 20, rx: 11, ry: 26, hx, hy: hy + 1, hr: 8, legTop: ground - 5, ground };
}

/** Obsidrake: a glass-scaled drake. Every plate on it has an edge that would cut you. */
function veObsidrake(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = SL_OBSID;
  const hot = SL_SCORIA;
  const by = 42 + bob;
  // Four legs with sharp knees, set wide, so it crouches low and flat.
  for (const [x, d] of [[cx - 15, -1], [cx - 8, 1], [cx + 6, -1], [cx + 12, 1]] as [number, number][]) {
    thickLine(g, x, by + 4, x + d * 3, ground - 4, 3, t.dark);
    thickLine(g, x + d * 3, ground - 4, x + d * 5, ground - 1, 2, t.deep);
    rect(g, x - 1, ground - 2, 6, 2, t.dark);
  }
  // The body: a faceted wedge, low at the shoulders, with a lit facet down the flank.
  poly(g, [[cx - 17, by + 5], [cx - 18, by - 2], [cx - 8, by - 9], [cx + 7, by - 9], [cx + 17, by - 2], [cx + 16, by + 5]], t.dark);
  poly(g, [[cx - 15, by + 4], [cx - 16, by - 1], [cx - 7, by - 7], [cx + 6, by - 7], [cx + 15, by - 1], [cx + 14, by + 4]], t.base);
  poly(g, [[cx - 14, by + 2], [cx - 15, by - 1], [cx - 7, by - 5], [cx - 4, by - 1], [cx - 6, by + 3]], t.lit);
  // The ridge: five obsidian shards along the back, each on its own angle, brightest at the tip.
  for (const [dx, h] of [[-12, 6], [-5, 9], [2, 11], [9, 8], [15, 5]] as [number, number][]) {
    poly(g, [[cx + dx - 3, by - 6], [cx + dx + 1, by - 7 - h], [cx + dx + 4, by - 5]], t.base);
    poly(g, [[cx + dx - 1, by - 6], [cx + dx + 1, by - 7 - h], [cx + dx + 3, by - 5]], t.paleDark);
    thickLine(g, cx + dx + 1, by - 7 - h, cx + dx + 4, by - 5, 1, t.pale);
    put(g, cx + dx + 1, by - 7 - h, t.pale);
  }
  // The heart of it, seen through one facet: the glass is thin there, and the fire shows.
  poly(g, [[cx + 2, by - 3], [cx + 8, by - 5], [cx + 9, by], [cx + 3, by + 2]], t.deep);
  rect(g, cx + 4, by - 2, 3, 2, hot.dark);
  put(g, cx + 5, by - 1, hot.lit);
  // The head: a wedge of glass, jaw in two parts, one eye of hot light.
  const hx = cx - 15;
  const hy = by - 1;
  poly(g, [[hx - 6, hy - 3], [hx + 5, hy - 5], [hx + 6, hy + 2], [hx - 6, hy + 3]], t.base);
  poly(g, [[hx - 6, hy - 3], [hx + 4, hy - 5], [hx + 5, hy - 2], [hx - 5, hy]], t.lit);
  rect(g, hx - 7, hy + 1, 14, 2, t.deep);
  poly(g, [[hx - 6, hy + 3], [hx + 6, hy + 2], [hx + 5, hy + 6], [hx - 5, hy + 7]], t.dark);
  for (const tx of [hx - 4, hx, hx + 3]) put(g, tx, hy + 3, t.pale);
  veEye(g, hx - 1, hy - 3, 3, 3, hot.lit);
  thickLine(g, hx - 4, hy - 5, hx + 3, hy - 5, 1, t.pale);
  veGround(g, cx - 19, cx + 19, ground, '#241a10');
  ctx.geo = { cx, cy: by - 1, rx: 18, ry: 12, hx, hy: hy - 3, hr: 8, legTop: by + 4, ground };
}

/** Scoria: a cooled stone heart that still remembers burning. Porous, warm inside, slow. */
function veScoria(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = SL_SCORIA;
  const hot = VE_GOLD;
  const by = 40 + bob;
  // Three stub feet, so it stands without being a lump.
  for (const x of [cx - 9, cx - 1, cx + 7]) {
    rect(g, x, by + 8, 5, ground - by - 9, t.dark);
    rect(g, x + 1, by + 9, 3, ground - by - 11, t.base);
  }
  // The mass: a lump of pumice, wider at the bottom, with a lit top-left plane.
  ellipse(g, cx, by, 15, 12, t.dark);
  ellipse(g, cx, by - 1, 13, 10, t.base);
  ellipse(g, cx - 4, by - 4, 7, 5, t.lit);
  // The pores: holes of three sizes, each with a dark inside and a lit rim on its upper edge.
  for (const [dx, dy, r] of [[-7, 2, 2], [-1, 4, 1], [5, 1, 2], [9, -3, 1], [-9, -4, 1], [2, -6, 2]] as [number, number, number][]) {
    ellipse(g, cx + dx, by + dy, r, r, t.deep);
    put(g, cx + dx - r, by + dy - r, t.pale);
  }
  // The heart: the biggest hole is a window onto the fire it came out of.
  ellipse(g, cx + 3, by + 3, 4, 3, t.deep);
  ellipse(g, cx + 3, by + 3, 3, 2, hot.dark);
  rect(g, cx + 1, by + 3, 3, 1, hot.base);
  put(g, cx + 2, by + 2, hot.lit);
  // The face: worn into the front of the lump, under a brow, with its slow mouth.
  const hx = cx - 8;
  const hy = by - 3;
  ellipse(g, hx, hy, 6, 5, t.dark);
  ellipse(g, hx, hy - 1, 4, 3, t.dark);
  rect(g, hx - 5, hy - 4, 10, 2, t.base);
  veEyes(g, hx, hy, 2, 2, 2, 1, hot.lit);
  veMouth(g, hx, hy + 4, 2, 'flat');
  // Warm grit it has shed, still faintly lit.
  put(g, cx + 14, ground - 1, hot.dark);
  put(g, cx - 15, ground - 2, t.lit);
  veGround(g, cx - 17, cx + 17, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 15, ry: 13, hx, hy, hr: 8, legTop: by + 8, ground };
}

/** Creepcap: a stalk under a cap the width of a plate, walking on two root-feet, gills showing. */
function veCreepcap(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = SL_CAP;
  const stalk = VE_CREAM;
  const by = 44 + bob;
  // Two root-feet, splayed, so a mushroom with opinions can walk.
  for (const [x, d] of [[cx - 9, -2], [cx + 4, 2]] as [number, number][]) {
    rect(g, x, by - 2, 6, ground - by + 1, stalk.dark);
    rect(g, x + 1, by - 1, 4, ground - by - 1, stalk.base);
    rect(g, x + d, ground - 3, 7, 2, t.deep);
  }
  // The stalk, and a skirt of torn veil around the middle of it.
  rect(g, cx - 5, by - 12, 11, 14, stalk.dark);
  rect(g, cx - 4, by - 11, 9, 12, stalk.base);
  rect(g, cx - 3, by - 10, 3, 11, stalk.lit);
  poly(g, [[cx - 7, by - 1], [cx + 7, by - 2], [cx + 6, by + 2], [cx - 6, by + 1]], stalk.dark);
  // The cap: wide, domed, with a torn rim that shows the gills under it.
  ellipse(g, cx, by - 18, 17, 9, t.dark);
  ellipse(g, cx, by - 19, 15, 7, t.base);
  // Three steps up the dome, not one: a mid band, a lit cap and a shadow under the rim.
  ellipse(g, cx, by - 21, 12, 5, mix(t.base, t.lit, 0.5));
  ellipse(g, cx - 5, by - 23, 7, 3, t.lit);
  ellipse(g, cx + 6, by - 17, 8, 3, mix(t.dark, t.base, 0.55));
  for (const dx of [-11, -4, 4, 11]) put(g, cx + dx, by - 24 + Math.abs(dx) / 5, t.pale);
  // The rim, torn into three points, and the gills behind it.
  for (const dx of [-13, 0, 12]) poly(g, [[cx + dx - 3, by - 12], [cx + dx, by - 8], [cx + dx + 3, by - 12]], t.base);
  for (const dx of [-10, -5, 0, 5, 10]) thickLine(g, cx + dx, by - 12, cx + dx * 0.7, by - 14, 1, t.paleDark);
  for (const [px2, py2] of [[-8, -25], [3, -27], [10, -22], [-13, -20]] as [number, number][]) {
    put(g, cx + px2, by + py2, t.pale);
  }
  // The face: on the stalk, under the cap, with the family eye and a flat mouth.
  const hx = cx - 1;
  const hy = by - 6;
  veEyes(g, hx, hy, 2, 2, 2, 1, t.lit);
  veMouth(g, hx, hy + 5, 2, 'flat');
  veGround(g, cx - 16, cx + 16, ground, '#12200f');
  ctx.geo = { cx, cy: by - 14, rx: 17, ry: 20, hx, hy, hr: 8, legTop: by - 2, ground };
}

/** Thistlewick: a waist-high bundle of thistle on two root-legs, every leaf ending in a spike. */
function veThistlewick(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = SL_THISTLE;
  const bloom = SL_BLOOM;
  const by = 42 + bob;
  // Two root-legs, and the dust it rolls its thorns in.
  for (const x of [cx - 8, cx + 3]) {
    rect(g, x, by + 8, 5, ground - by - 9, t.dark);
    rect(g, x + 1, by + 9, 3, ground - by - 11, t.base);
  }
  rect(g, cx - 16, ground - 2, 12, 2, '#4a3a22');
  // The bundle: a narrow body of grey-green thistle, wider at the shoulders.
  poly(g, [[cx - 10, by + 9], [cx - 12, by - 4], [cx - 6, by - 13], [cx + 6, by - 13], [cx + 12, by - 4], [cx + 10, by + 9]], t.dark);
  poly(g, [[cx - 9, by + 8], [cx - 11, by - 4], [cx - 5, by - 11], [cx + 5, by - 11], [cx + 10, by - 4], [cx + 8, by + 8]], t.base);
  poly(g, [[cx - 8, by + 6], [cx - 10, by - 4], [cx - 5, by - 9], [cx - 5, by + 5]], t.lit);
  // The spikes: five leaves, each ending in a point that curves away from the body.
  for (const [dx, dy, tx2, ty2] of [[-9, -6, -16, -6], [9, -6, 16, -6], [-11, 0, -17, 8], [11, 0, 17, 8], [0, -12, 4, -20]] as [number, number, number, number][]) {
    // Each leaf runs out, then hooks away: two segments, so the spike curves and is not a pin.
    const mx = Math.round(cx + (dx + tx2) / 2) + (tx2 < 0 ? -1 : 1);
    const my = Math.round(by + (dy + ty2) / 2);
    thickLine(g, cx + dx, by + dy, mx, my, 3, t.dark);
    thickLine(g, cx + dx, by + dy, mx, my, 2, t.base);
    thickLine(g, mx, my, cx + tx2, by + ty2, 2, t.dark);
    thickLine(g, mx, my, cx + tx2, by + ty2, 1, t.base);
    // The last two pixels turn down, which is what makes a thorn and not a pin.
    put(g, cx + tx2, by + ty2, t.pale);
    put(g, cx + tx2 + (tx2 < 0 ? -1 : 1), by + ty2 + 1, t.dark);
    put(g, cx + tx2 + (tx2 < 0 ? -1 : 1), by + ty2 + 2, t.paleDark);
  }
  // The bloom: a thistle head on top, so the silhouette is not a ball of spikes.
  ellipse(g, cx + 1, by - 17, 5, 4, bloom.dark);
  ellipse(g, cx + 1, by - 18, 4, 3, bloom.base);
  for (const dx of [-3, 0, 3]) put(g, cx + 1 + dx, by - 21, bloom.lit);
  // The face: a waist-high bundle still has one, low and small.
  const hx = cx - 1;
  const hy = by - 2;
  veEyes(g, hx, hy, 2, 2, 2, 2, bloom.lit);
  veMouth(g, hx, hy + 5, 2, 'flat');
  veGround(g, cx - 18, cx + 18, ground, '#12200f');
  ctx.geo = { cx, cy: by - 2, rx: 12, ry: 22, hx, hy, hr: 8, legTop: by + 8, ground };
}

/** Boughbeast: an old orchard grown legs, still heavy with fruit. */
function veBoughbeast(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = SL_BARK;
  const leaf = VE_GREEN;
  const fruit = VE_MAROON;
  const by = 42 + bob;
  // Four stumpy legs, and the trunk they carry.
  for (const [x, w] of [[cx - 15, 7], [cx - 7, 6], [cx + 5, 6], [cx + 12, 7]] as [number, number][]) {
    rect(g, x, by + 6, w, ground - by - 7, t.dark);
    rect(g, x + 1, by + 7, w - 2, ground - by - 9, t.base);
    rect(g, x, ground - 3, w, 3, t.deep);
  }
  // The body: a fallen trunk across the back, bark plates showing, one plane lit.
  poly(g, [[cx - 20, by + 7], [cx - 22, by - 2], [cx - 14, by - 8], [cx + 12, by - 10], [cx + 21, by - 4], [cx + 20, by + 7]], t.dark);
  poly(g, [[cx - 18, by + 6], [cx - 20, by - 1], [cx - 13, by - 6], [cx + 11, by - 8], [cx + 19, by - 3], [cx + 18, by + 6]], t.base);
  poly(g, [[cx - 17, by + 3], [cx - 19, by - 1], [cx - 12, by - 5], [cx - 4, by - 5], [cx - 6, by + 2]], t.lit);
  // The bark: four long grooves along the trunk, and a knot where a branch was.
  for (const dy of [-5, -1, 3]) thickLine(g, cx - 14, by + dy, cx + 15, by + dy - 2, 1, t.deep);
  ellipse(g, cx + 6, by - 1, 3, 3, t.deep);
  ellipse(g, cx + 6, by - 1, 2, 2, t.dark);
  // What it still carries: two apples under the bough and three leaves off the top.
  for (const [dx, dy] of [[-8, 8], [10, 9]] as [number, number][]) {
    ellipse(g, cx + dx, by + dy, 3, 3, fruit.dark);
    ellipse(g, cx + dx, by + dy - 1, 2, 2, fruit.base);
    put(g, cx + dx - 1, by + dy - 2, fruit.lit);
  }
  for (const [dx, dy] of [[-10, -10], [-3, -12], [5, -12]] as [number, number][]) {
    poly(g, [[cx + dx, by + dy], [cx + dx + 4, by + dy - 4], [cx + dx + 6, by + dy + 1]], leaf.base);
    put(g, cx + dx + 4, by + dy - 4, leaf.lit);
  }
  // The head: low at the front, under the bough, with a jaw of two parts and the family face.
  const hx = cx - 20;
  const hy = by + 1;
  poly(g, [[hx - 8, hy - 8], [hx + 8, hy - 9], [hx + 9, hy + 2], [hx - 8, hy + 4]], t.dark);
  poly(g, [[hx - 7, hy - 7], [hx + 7, hy - 8], [hx + 8, hy + 1], [hx - 7, hy + 3]], t.base);
  poly(g, [[hx - 7, hy - 7], [hx - 1, hy - 8], [hx - 1, hy + 2], [hx - 6, hy + 3]], t.lit);
  rect(g, hx - 9, hy - 10, 19, 2, t.pale);
  veEyes(g, hx + 1, hy - 4, 2, 3, 3, 2, leaf.lit);
  rect(g, hx - 8, hy + 2, 17, 1, t.deep);
  poly(g, [[hx - 7, hy + 3], [hx + 8, hy + 2], [hx + 7, hy + 7], [hx - 6, hy + 7]], t.dark);
  poly(g, [[hx - 6, hy + 4], [hx + 7, hy + 3], [hx + 6, hy + 5], [hx - 5, hy + 6]], t.base);
  veGround(g, cx - 22, cx + 22, ground, '#12200f');
  ctx.geo = { cx, cy: by - 2, rx: 21, ry: 16, hx: hx + 1, hy: hy - 3, hr: 8, legTop: by + 6, ground };
}

/** Hearthbug: an oval beetle with an oven door on its back. Sleeps in ovens, wakes for bread. */
function veHearthbug(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = SL_IRON;
  const door = SL_SCORIA;
  const hot = VE_GOLD;
  const by = 38 + bob;
  // Six short legs, three a side, and two antennae tasting the flour in the air.
  for (const [dx, dy] of [[-11, 8], [-5, 10], [2, 10], [8, 8]] as [number, number][]) {
    thickLine(g, cx + dx, by + dy, cx + dx - 3, ground - 1, 2, t.dark);
    if (dx < 8) thickLine(g, cx + dx + 10, by + dy, cx + dx + 13, ground - 1, 2, t.dark);
  }
  for (const dx of [-4, 4]) {
    thickLine(g, cx + dx, by - 10, cx + dx * 2, by - 18, 1, t.dark);
    put(g, cx + dx * 2, by - 18, t.pale);
  }
  // The shell: a wide oval, iron grey with a lit top plane and a rim a size too big.
  ellipse(g, cx, by, 19, 12, t.dark);
  ellipse(g, cx, by - 1, 17, 10, t.base);
  ellipse(g, cx - 6, by - 5, 8, 4, t.lit);
  rect(g, cx - 18, by + 6, 36, 2, t.deep);
  // The door on its back: a rounded iron plate, a hot seam all round the hinge, and a handle.
  rect(g, cx - 10, by - 9, 21, 14, t.dark);
  rect(g, cx - 9, by - 8, 19, 12, door.dark);
  rect(g, cx - 8, by - 7, 17, 10, door.base);
  rect(g, cx - 8, by - 7, 17, 1, door.lit);
  thickLine(g, cx - 9, by + 4, cx + 9, by + 4, 1, hot.base);
  put(g, cx - 8, by + 4, hot.lit);
  rect(g, cx + 5, by - 4, 3, 2, t.pale);
  // The face: at the front of the shell, under the rim, with the family eye and a jaw.
  const hx = cx - 12;
  const hy = by + 3;
  ellipse(g, hx, hy, 7, 6, t.dark);
  ellipse(g, hx, hy - 1, 5, 4, t.base);
  // A brow shelf over the face, so the eye has something to sit under when the door is bright.
  rect(g, hx - 8, hy - 6, 16, 2, t.deep);
  rect(g, hx - 7, hy - 4, 14, 1, t.lit);
  veEye(g, hx - 2, hy - 2, 4, 4, hot.lit);
  put(g, hx + 3, hy - 1, hot.base);
  thickLine(g, hx - 6, hy + 3, hx + 5, hy + 3, 1, t.deep);
  rect(g, hx - 5, hy + 4, 10, 2, t.deep);
  rect(g, hx - 5, hy + 5, 3, 1, t.pale);
  veGround(g, cx - 20, cx + 20, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 19, ry: 14, hx, hy: hy - 2, hr: 8, legTop: by + 8, ground };
}

/** Cindertail: a thin serpent that writes with sparks in the air at dusk. */
function veCindertail(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 30;
  const t = SL_CRUST;
  const hot = VE_GOLD;
  const by = 34 + bob;
  // A thin body in one long S, from the coil on the flagstones to the head at the top.
  const path: [number, number][] = [
    [cx + 16, ground - 4], [cx + 8, ground - 12], [cx, by + 8], [cx - 8, by + 2], [cx - 12, by - 8], [cx - 6, by - 16],
  ];
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, y0] = path[i];
    const [x1, y1] = path[i + 1];
    thickLine(g, x0, y0, x1, y1, 6, t.dark);
    thickLine(g, x0, y0, x1, y1, 4, t.base);
    thickLine(g, x0 - 1, y0 - 1, x1 - 1, y1 - 1, 1, t.deep);
  }
  // The bright edge down its back, and two hot bands where it is still cooling.
  for (let i = 1; i < path.length - 1; i++) {
    const [x0, y0] = path[i];
    const [x1, y1] = path[i + 1];
    thickLine(g, x0 + 1, y0, x1 + 1, y1, 1, t.lit);
  }
  for (const [bx, by2] of [[cx + 10, ground - 10], [cx - 4, by + 4]] as [number, number][]) {
    thickLine(g, bx - 3, by2, bx + 3, by2, 1, hot.dark);
    put(g, bx, by2, hot.base);
  }
  // The tail: a raised tip that throws three sparks, which is how it writes.
  thickLine(g, cx + 16, ground - 4, cx + 21, ground - 12, 2, t.dark);
  // Three sparks, each touching the tip, so the sparks are written by the tail and not dropped near it.
  put(g, cx + 22, ground - 13, hot.lit);
  put(g, cx + 23, ground - 15, hot.base);
  put(g, cx + 20, ground - 14, hot.base);
  put(g, cx + 25, ground - 14, hot.dark);
  // The head: blunt, jaw in two parts, one bright eye each side under a brow.
  const hx = cx - 7;
  const hy = by - 18;
  poly(g, [[hx - 7, hy - 2], [hx + 6, hy - 4], [hx + 7, hy + 2], [hx - 6, hy + 3]], t.base);
  poly(g, [[hx - 7, hy - 2], [hx + 5, hy - 4], [hx + 6, hy - 1], [hx - 6, hy]], t.lit);
  rect(g, hx - 8, hy + 2, 16, 1, t.deep);
  poly(g, [[hx - 6, hy + 3], [hx + 7, hy + 2], [hx + 6, hy + 6], [hx - 5, hy + 7]], t.dark);
  veEyes(g, hx, hy - 4, 2, 2, 2, 2, hot.lit);
  thickLine(g, hx - 5, hy + 7, hx + 6, hy + 6, 1, t.deep);
  veGround(g, cx - 16, cx + 22, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 16, ry: 22, hx, hy: hy - 4, hr: 8, legTop: ground - 6, ground };
}

/** Batticlaw: a body hung under two ragged sails. It drops from the tower with the fangs first. */
function veBatticlaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const sail = SL_FLINT;
  const wire = VS_COPPER;
  const hot = VE_GOLD;
  const by = 38 + bob;
  // A wire tail hanging back and down. Nothing of it touches the ground: it is in the air.
  thickLine(g, cx + 5, by + 6, cx + 12, by + 16, 2, wire.dark);
  thickLine(g, cx + 5, by + 6, cx + 12, by + 16, 1, wire.base);
  put(g, cx + 13, by + 17, wire.lit);
  // Two clawed feet, tucked under the body and clear of the mud.
  for (const dx of [-3, 2]) {
    rect(g, cx + dx, by + 10, 3, 3, sail.dark);
    put(g, cx + dx, by + 13, sail.pale);
    put(g, cx + dx + 1, by + 14, sail.paleDark);
  }
  // The body: small and narrow, hung under the wings, so the sails are the silhouette and not a cape
  // over a torso. A pale chest, because the note has it dropping chest-first.
  ellipse(g, cx, by, 7, 9, sail.dark);
  ellipse(g, cx, by - 1, 6, 7, sail.base);
  ellipse(g, cx - 2, by + 2, 4, 5, sail.paleDark);
  // The sails: a fan each side with a ragged trailing edge, and sky under the whole wing.
  for (const dir of [-1, 1] as const) {
    const pts: [number, number][] = [
      [cx + dir * 4, by - 4],
      [cx + dir * 11, by - 12],
      [cx + dir * 15, by - 21],
      [cx + dir * 19, by - 26],
      [cx + dir * 22, by - 21],
      [cx + dir * 19, by - 18],
      [cx + dir * 24, by - 15],
      [cx + dir * 20, by - 11],
      [cx + dir * 23, by - 8],
      [cx + dir * 17, by - 7],
      [cx + dir * 19, by - 3],
      [cx + dir * 12, by - 2],
    ];
    poly(g, pts, sail.dark);
    // The inner half of each sail, so the wing has a lit plane and a dark trailing edge.
    poly(g, pts.slice(0, 6).concat([[cx + dir * 12, by - 4]] as [number, number][]), sail.base);
    // The leading edge, thickened, and the copper barbs that run down it.
    thickLine(g, cx + dir * 4, by - 4, cx + dir * 19, by - 26, 2, sail.paleDark);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const bx = Math.round(cx + dir * (4 + 15 * t));
      const byy = Math.round(by - 4 - 22 * t);
      thickLine(g, bx, byy, bx + dir * 2, byy - 3, 1, wire.base);
      put(g, bx + dir * 2, byy - 3, wire.lit);
    }
    // A torn rib or two, so the sail is ragged and not a fan of cloth.
    thickLine(g, cx + dir * 9, by - 8, cx + dir * 14, by - 4, 1, sail.deep);
  }
  // The head: under the wing shoulders, beak down and forward, hooked.
  const hx = cx - 1;
  const hy = by + 2;
  ellipse(g, hx, hy, 6, 6, sail.dark);
  ellipse(g, hx - 1, hy - 1, 5, 5, sail.base);
  poly(g, [[hx - 9, hy + 1], [hx - 3, hy - 2], [hx - 3, hy + 2], [hx - 8, hy + 4]], wire.dark);
  poly(g, [[hx - 8, hy + 1], [hx - 4, hy], [hx - 4, hy + 2], [hx - 7, hy + 3]], wire.base);
  put(g, hx - 8, hy + 1, wire.lit);
  // The fangs: two of them, out of the upper jaw and past the lower one.
  for (const dx of [-6, -4]) {
    rect(g, hx + dx, hy + 4, 1, 3, sail.pale);
    put(g, hx + dx, hy + 7, EYE_W);
  }
  rect(g, hx - 7, hy + 4, 5, 1, sail.deep);
  // The code it clicks: three bright pixels in the air beside the beak, the pylon's answer.
  put(g, hx - 12, hy - 2, hot.lit);
  put(g, hx - 13, hy - 1, hot.base);
  put(g, hx - 12, hy, hot.base);
  put(g, hx - 15, hy - 3, hot.dark);
  // The family face: an eye each side with a white, a pupil and one lit pixel, under a brow.
  veEyes(g, hx, hy - 3, 1, 2, 2, 2, hot.lit);
  veGround(g, cx - 20, cx + 20, ground, '#2a2118');
  ctx.geo = { cx, cy: by, rx: 22, ry: 20, hx, hy: hy - 3, hr: 7, legTop: by + 10, ground };
}

/** Shalefist: a boxer of shale. Slab fists held clear of the body, one foot stepped in. */
function veShalefist(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 31;
  const t = SL_SHALE;
  const hot = VE_GOLD;
  const by = 46 + bob;
  // A boxer's stance: the near foot forward, the far foot back and braced.
  poly(g, [[cx - 13, by + 2], [cx - 5, by + 2], [cx - 3, ground - 1], [cx - 11, ground - 1]], t.dark);
  rect(g, cx - 10, by + 3, 6, ground - by - 4, t.base);
  poly(g, [[cx + 2, by + 2], [cx + 10, by + 4], [cx + 11, ground - 1], [cx + 3, ground - 1]], t.dark);
  rect(g, cx + 3, by + 4, 6, ground - by - 5, t.base);
  rect(g, cx - 11, ground - 2, 9, 2, t.deep);
  rect(g, cx + 3, ground - 2, 9, 2, t.deep);
  // The torso: one boulder, wide at the chest, with a lit plane down the left.
  poly(g, [[cx - 11, by + 3], [cx - 12, by - 8], [cx - 6, by - 14], [cx + 6, by - 14], [cx + 11, by - 8], [cx + 10, by + 3]], t.dark);
  poly(g, [[cx - 10, by + 2], [cx - 11, by - 7], [cx - 5, by - 12], [cx + 5, by - 12], [cx + 9, by - 7], [cx + 8, by + 2]], t.base);
  poly(g, [[cx - 9, by + 1], [cx - 10, by - 6], [cx - 4, by - 10], [cx - 5, by - 1]], t.lit);
  // The ridge: three shale steps up the back, each over the one below, so it is not a wing.
  for (const [dx, dy] of [[5, -11], [7, -6], [8, -1]] as [number, number][]) {
    rect(g, cx + dx, by + dy, 5, 3, t.base);
    rect(g, cx + dx, by + dy, 5, 1, t.lit);
    rect(g, cx + dx + 4, by + dy + 1, 1, 2, t.deep);
  }
  // The head: a block on top of the chest, under a brow slab, with the family face.
  const hx = cx - 1;
  const hy = by - 26;
  rect(g, hx - 6, hy, 13, 12, t.dark);
  rect(g, hx - 5, hy + 1, 11, 10, t.base);
  rect(g, hx - 7, hy - 2, 15, 3, t.lit);
  veEyes(g, hx, hy + 4, 2, 3, 2, 2, hot.lit);
  veMouth(g, hx, hy + 9, 2, 'flat');
  // The fists are up in a guard, in front of the jaw, each on a short bent arm, so the pose
  // reads as a boxer and not as something with its arms out.
  thickLine(g, cx - 10, by - 12, cx - 12, by - 20, 3, t.base);
  thickLine(g, cx + 9, by - 12, cx + 11, by - 20, 3, t.base);
  for (const [fx, fy] of [[cx - 17, by - 24], [cx + 9, by - 22]] as [number, number][]) {
    rect(g, fx, fy, 8, 8, t.dark);
    rect(g, fx + 1, fy + 1, 6, 6, t.base);
    rect(g, fx + 1, fy + 1, 6, 1, t.lit);
    put(g, fx + 6, fy + 6, t.deep);
    put(g, fx + 3, fy + 7, hot.base);
  }
  veGround(g, cx - 18, cx + 22, ground, '#2a2118');
  ctx.geo = { cx, cy: by - 6, rx: 17, ry: 20, hx, hy: hy + 4, hr: 8, legTop: by + 2, ground };
}

/** Bedrockon: a walking outcrop. One fist tested on the ground, a furnace seam down the chest. */
function veBedrockon(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = SL_SHALE;
  const hot = VE_GOLD;
  const by = 44 + bob;
  // Four pillars, short and straight, with a gap under the belly.
  for (const [x, w] of [[cx - 15, 7], [cx - 7, 6], [cx + 2, 6], [cx + 9, 7]] as [number, number][]) {
    rect(g, x, by + 6, w, ground - by - 6, t.dark);
    rect(g, x + 1, by + 7, w - 2, ground - by - 9, t.base);
    rect(g, x, ground - 3, w, 3, t.deep);
  }
  // The mass: a flat-topped crag, stepped down on the right, so the back is a quarry face.
  poly(g, [[cx - 16, by + 7], [cx - 17, by - 12], [cx - 10, by - 20], [cx + 6, by - 20], [cx + 15, by - 12], [cx + 16, by + 7]], t.dark);
  poly(g, [[cx - 14, by + 6], [cx - 15, by - 11], [cx - 9, by - 18], [cx + 5, by - 18], [cx + 13, by - 11], [cx + 14, by + 6]], t.base);
  poly(g, [[cx - 13, by + 4], [cx - 14, by - 10], [cx - 8, by - 16], [cx - 4, by - 16], [cx - 6, by + 2]], t.lit);
  rect(g, cx - 15, by - 18, 21, 1, t.lit);
  // The furnace seam: three hot bands down the chest, each under its own lip of stone.
  for (const [dy, w] of [[-6, 11], [-1, 12], [4, 9]] as [number, number][]) {
    rect(g, cx - w / 2, by + dy, w, 3, hot.dark);
    rect(g, cx - w / 2 + 1, by + dy + 1, w - 2, 1, hot.base);
    put(g, cx - 1, by + dy + 1, hot.lit);
  }
  // The left arm hangs, its fist resting on the ground: a column, then a block, both clear of the body.
  rect(g, cx - 22, by - 14, 7, 20, t.dark);
  rect(g, cx - 21, by - 13, 5, 18, t.base);
  rect(g, cx - 21, by - 13, 1, 18, t.lit);
  rect(g, cx - 25, ground - 9, 11, 9, t.dark);
  rect(g, cx - 24, ground - 8, 9, 7, t.base);
  rect(g, cx - 24, ground - 8, 9, 1, t.lit);
  put(g, cx - 17, ground - 3, t.deep);
  // The right arm is up over the head, the fist at the top of the box.
  thickLine(g, cx + 12, by - 12, cx + 18, by - 24, 5, t.base);
  rect(g, cx + 15, by - 32, 10, 9, t.dark);
  rect(g, cx + 16, by - 31, 8, 7, t.base);
  rect(g, cx + 16, by - 31, 8, 1, t.lit);
  put(g, cx + 23, by - 25, t.deep);
  // The head: high in the chest under a brow ledge, so it reads as the animal in the rock.
  const hx = cx - 4;
  const hy = by - 15;
  rect(g, hx - 8, hy - 3, 17, 13, t.deep);
  rect(g, hx - 7, hy - 2, 15, 11, t.base);
  rect(g, hx - 9, hy - 5, 19, 3, t.lit);
  veEyes(g, hx, hy + 2, 2, 3, 2, 2, hot.lit);
  veMouth(g, hx, hy + 7, 3, 'flat');
  // Chips knocked off the shoulders, standing on the ground.
  for (const [px2, py2] of [[cx + 21, ground - 3], [cx - 28, ground - 2], [cx + 24, ground - 1]] as [number, number][]) {
    rect(g, px2, py2, 2, 2, t.dark);
  }
  veGround(g, cx - 26, cx + 26, ground, '#2a2118');
  ctx.geo = { cx, cy: by - 6, rx: 18, ry: 24, hx, hy: hy + 2, hr: 9, legTop: by + 6, ground };
}

/** Cobbleknight: a wall that is waiting. Straight sides, moss on one shoulder, no lean at all. */
function veCobbleknight(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = SL_KERB;
  const moss = VE_GREEN;
  const by = 28 + bob;
  // Two feet only, flush with the wall, so the base reads as masonry and not as legs.
  for (const x of [cx - 13, cx + 3]) {
    rect(g, x, ground - 7, 10, 7, t.dark);
    rect(g, x + 1, ground - 6, 8, 5, t.base);
  }
  // The wall: courses of stone, every joint a dark line, the top course wider so it caps.
  rect(g, cx - 14, by + 8, 28, ground - by - 12, t.dark);
  rect(g, cx - 13, by + 9, 26, ground - by - 14, t.base);
  for (let i = 0; i < 5; i++) {
    const y = by + 11 + i * 6;
    thickLine(g, cx - 13, y, cx + 12, y, 1, t.deep);
    const off = i % 2 === 0 ? -6 : 0;
    thickLine(g, cx + off, y, cx + off, y + 5, 1, t.deep);
    thickLine(g, cx + off + 12, y, cx + off + 12, y + 5, 1, t.deep);
  }
  // The cap: a wider slab with the visor gap cut under it.
  rect(g, cx - 16, by + 3, 32, 6, t.dark);
  rect(g, cx - 15, by + 4, 30, 4, t.base);
  rect(g, cx - 15, by + 4, 30, 1, t.lit);
  // The visor: one dark slot, and the family eyes inside it, under a brow each.
  rect(g, cx - 11, by + 12, 23, 5, t.deep);
  veEyes(g, cx, by + 13, 3, 3, 2, 2);
  // A crest of three standing stones on the cap, no two the same height.
  for (const [dx, h] of [[-9, 5], [-1, 7], [7, 4]] as [number, number][]) {
    rect(g, cx + dx, by + 3 - h, 4, h, t.dark);
    rect(g, cx + dx + 1, by + 4 - h, 2, h - 1, t.base);
    put(g, cx + dx + 1, by + 3 - h, t.lit);
  }
  // Moss on the left shoulder: three patches, so it has stood here long enough.
  for (const [dx, dy, w] of [[-13, 22, 4], [-9, 28, 5], [-14, 33, 3]] as [number, number, number][]) {
    rect(g, cx + dx, by + dy, w, 3, moss.dark);
    rect(g, cx + dx + 1, by + dy, w - 1, 1, moss.base);
  }
  // Two stones fallen off at the foot, which is the only sign it moves at all.
  rect(g, cx + 15, ground - 3, 3, 3, t.dark);
  rect(g, cx - 19, ground - 2, 2, 2, t.dark);
  veGround(g, cx - 18, cx + 18, ground, '#12200f');
  ctx.geo = { cx, cy: by + 24, rx: 16, ry: 30, hx: cx, hy: by + 14, hr: 9, legTop: ground - 7, ground };
}

/** Flintlance: two forearms grown into blades. It walks with them crossed, and the air smells of it. */
function veFlintlance(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = SL_FLINT;
  const hot = VE_GOLD;
  const by = 50 + bob;
  // Two legs, one ahead of the other, so the body is caught mid-step.
  for (const [x, d] of [[cx - 8, -2], [cx + 2, 2]] as [number, number][]) {
    rect(g, x, by - 2, 6, ground - by + 1, t.dark);
    rect(g, x + 1, by - 1, 4, ground - by - 1, t.base);
    rect(g, x + d - 1, ground - 3, 8, 2, t.deep);
  }
  // The torso: a broad chipped shard, wider than the flint chip it grew from.
  poly(g, [[cx - 10, by], [cx - 11, by - 12], [cx - 3, by - 20], [cx + 6, by - 18], [cx + 11, by - 10], [cx + 10, by]], t.dark);
  poly(g, [[cx - 9, by - 1], [cx - 10, by - 11], [cx - 3, by - 18], [cx + 5, by - 16], [cx + 9, by - 9], [cx + 8, by - 1]], t.base);
  poly(g, [[cx - 8, by - 2], [cx - 9, by - 10], [cx - 3, by - 15], [cx - 4, by - 3]], t.lit);
  // The blades: grown from the shoulders and crossed in front of the chest, tip past the hip.
  veBlade(g, cx - 8, by - 16, 15, 1, 9, 4, t.base, t.lit);
  veBlade(g, cx + 8, by - 16, 15, -1, 9, 4, t.dark, t.base);
  put(g, cx + 7, by - 6, hot.lit);
  put(g, cx - 7, by - 6, hot.lit);
  put(g, cx + 8, by - 4, hot.base);
  put(g, cx - 8, by - 4, hot.base);
  put(g, cx + 2, by - 10, t.pale);
  // The head: small, between the shoulders and above the crossing, with the family face.
  const hx = cx;
  const hy = by - 24;
  rect(g, hx - 5, hy, 11, 9, t.dark);
  rect(g, hx - 4, hy + 1, 9, 7, t.base);
  rect(g, hx - 6, hy - 2, 13, 3, t.lit);
  veEyes(g, hx, hy + 2, 1, 2, 2, 2, hot.lit);
  veMouth(g, hx, hy + 6, 2, 'flat');
  veGround(g, cx - 16, cx + 16, ground, '#2a2118');
  ctx.geo = { cx, cy: by - 10, rx: 11, ry: 20, hx, hy: hy + 2, hr: 7, legTop: by, ground };
}

/** Quarryclaw: breaker-bar forelegs and the spoil it will not leave behind. It digs only upward. */
function veQuarryclaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 33;
  const t = SL_KERB;
  const hot = VE_GOLD;
  const by = 42 + bob;
  // Hind legs set back and braced; the body tips forward onto the bars.
  poly(g, [[cx + 6, by + 4], [cx + 16, by + 6], [cx + 17, ground - 1], [cx + 8, ground - 1]], t.dark);
  rect(g, cx + 8, by + 6, 8, ground - by - 7, t.base);
  // The body: a low wedge, back end high, nose end down, so the weight is on the front.
  poly(g, [[cx - 12, by + 6], [cx - 14, by - 4], [cx - 2, by - 12], [cx + 12, by - 8], [cx + 16, by + 2], [cx + 12, by + 8]], t.dark);
  poly(g, [[cx - 11, by + 5], [cx - 13, by - 3], [cx - 2, by - 10], [cx + 11, by - 7], [cx + 14, by + 1], [cx + 10, by + 7]], t.base);
  poly(g, [[cx - 10, by + 3], [cx - 12, by - 3], [cx - 2, by - 8], [cx - 3, by + 2]], t.lit);
  // The spoil on the back: three rubble chunks, each overhanging the one below.
  for (const [dx, dy, w] of [[-6, -12, 7], [1, -14, 6], [8, -11, 6]] as [number, number, number][]) {
    rect(g, cx + dx, by + dy, w, 4, t.base);
    rect(g, cx + dx, by + dy, w, 1, t.lit);
    put(g, cx + dx + w - 1, by + dy + 3, t.deep);
  }
  // The forelegs: two breaker bars, jointed at the shoulder, wedge tip on the ground.
  for (const [sx, tx2, ty2] of [[-9, -19, 6], [2, -13, 10]] as [number, number, number][]) {
    thickLine(g, cx + sx, by - 4, cx + tx2, by + ty2, 5, t.dark);
    thickLine(g, cx + sx, by - 4, cx + tx2, by + ty2, 3, t.base);
    rect(g, cx + tx2 - 2, by + ty2, 6, ground - by - ty2, t.dark);
    rect(g, cx + tx2 - 1, by + ty2 + 1, 4, ground - by - ty2 - 2, t.base);
  }
  put(g, cx - 20, by + 10, hot.lit);
  put(g, cx - 21, by + 12, hot.base);
  // The head: low and forward, jaw short, the family face over it.
  const hx = cx - 14;
  const hy = by - 2;
  poly(g, [[hx - 4, hy - 5], [hx + 5, hy - 6], [hx + 6, hy + 2], [hx - 4, hy + 3]], t.dark);
  poly(g, [[hx - 3, hy - 4], [hx + 4, hy - 5], [hx + 5, hy + 1], [hx - 3, hy + 2]], t.base);
  veEyes(g, hx, hy - 2, 1, 2, 2, 2, hot.lit);
  veMouth(g, hx, hy + 3, 2, 'grin');
  veGround(g, cx - 20, cx + 20, ground, '#2a2118');
  ctx.geo = { cx, cy: by - 2, rx: 17, ry: 14, hx, hy: hy - 2, hr: 8, legTop: by + 6, ground };
}

/** Sandwrithe: its bands stretched into a braid of sandstone and slate. It pours through the crack. */
function veSandwrithe(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 31;
  const t = TE_SAND;
  const slate = SL_FLINT;
  const by = ground - 20 + bob;
  // The coil it pours out of: one sand ring on the flagstones, lit along the front arc.
  vsRing(g, cx + 2, ground - 8, 14, 5 + bob, 2, t.base, t.lit, t.dark);
  // The neck climbing out of the ring, banded across, so the braid reads as sandstone in courses.
  const neck: [number, number][] = [[cx - 2, by], [cx - 4, by - 9], [cx - 8, by - 16]];
  for (let i = 0; i < neck.length - 1; i++) {
    const [x0, y0] = neck[i];
    const [x1, y1] = neck[i + 1];
    thickLine(g, x0, y0, x1, y1, 9, t.dark);
    thickLine(g, x0, y0, x1, y1, 7, t.base);
    thickLine(g, x0 - 2, y0, x1 - 2, y1, 2, t.lit);
    thickLine(g, x0 + 2, y0 - 2, x1 + 2, y1 - 2, 1, slate.base);
  }
  for (const [bx, by2] of [[cx - 3, by - 4], [cx - 5, by - 10], [cx - 8, by - 15]] as [number, number][]) {
    thickLine(g, bx - 4, by2, bx + 4, by2 + 2, 1, slate.dark);
  }
  // The dust it leaves: a rope of warm grit and two loose grains on the ground behind it.
  rect(g, cx + 14, ground - 2, 9, 2, t.dark);
  put(g, cx - 14, ground - 2, t.base);
  put(g, cx - 18, ground - 1, slate.dark);
  // The head: a flat wedge snout with a jaw in two parts, and the family face over the hinge.
  const hx = cx - 12;
  const hy = by - 20;
  poly(g, [[hx - 7, hy - 3], [hx + 6, hy - 5], [hx + 7, hy + 1], [hx - 6, hy + 2]], t.base);
  poly(g, [[hx - 7, hy - 3], [hx + 5, hy - 5], [hx + 6, hy - 1], [hx - 6, hy]], t.lit);
  rect(g, hx - 8, hy + 1, 16, 2, slate.dark);
  poly(g, [[hx - 6, hy + 3], [hx + 7, hy + 2], [hx + 6, hy + 7], [hx - 5, hy + 8]], t.dark);
  veEye(g, hx - 1, hy - 4, 3, 3, slate.lit);
  thickLine(g, hx - 4, hy - 6, hx + 3, hy - 6, 1, slate.deep);
  thickLine(g, hx - 6, hy + 8, hx + 6, hy + 7, 1, t.dark);
  veGround(g, cx - 18, cx + 22, ground, '#241a10');
  ctx.geo = { cx, cy: by - 8, rx: 16, ry: 24, hx, hy: hy - 4, hr: 9, legTop: ground - 6, ground };
}

/** Slagmaw: its throat cooled into a cracked funnel. Big bright eyes over a wide mouth. */
function veSlagmaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = SL_SCORIA;
  const hot = VE_GOLD;
  const by = 42 + bob;
  // Four short legs under a heavy body.
  for (const x of [cx - 14, cx - 5, cx + 6, cx + 13]) {
    rect(g, x, by + 6, 5, ground - by - 7, t.dark);
    rect(g, x + 1, by + 7, 3, ground - by - 9, t.base);
  }
  // The body: a wide slab of cooled slag, crusted, with the funnel set in the front of it.
  ellipse(g, cx + 2, by, 16, 12, t.dark);
  ellipse(g, cx + 2, by - 1, 14, 10, t.base);
  ellipse(g, cx - 3, by - 4, 7, 5, t.lit);
  // Crust plates on the back, each with a lit top edge.
  for (const [dx, dy, w] of [[4, -10, 7], [10, -6, 6], [-4, -12, 6]] as [number, number, number][]) {
    rect(g, cx + dx, by + dy, w, 4, t.deep);
    rect(g, cx + dx, by + dy, w, 1, t.lit);
  }
  // The throat funnel: a dark cone opening to the left, its rim cracked and lit.
  poly(g, [[cx - 18, by - 4], [cx - 2, by - 7], [cx - 2, by + 5], [cx - 18, by + 4]], t.deep);
  poly(g, [[cx - 16, by - 2], [cx - 3, by - 5], [cx - 3, by + 3], [cx - 16, by + 2]], hot.dark);
  poly(g, [[cx - 14, by], [cx - 4, by - 3], [cx - 4, by + 1], [cx - 14, by + 1]], hot.base);
  put(g, cx - 6, by - 1, hot.lit);
  for (const [px2, py2] of [[cx - 18, by - 6], [cx - 17, by + 6], [cx - 11, by - 8]] as [number, number][]) {
    put(g, px2, py2, t.lit);
  }
  // The eyes: big and bright, on the near side of the funnel, under a crust brow.
  veEye(g, cx - 9, by - 10, 5, 5, hot.lit);
  rect(g, cx - 11, by - 12, 9, 1, t.deep);
  // A second eye on the far side, smaller, so the face turns.
  veEye(g, cx + 1, by - 9, 3, 3, hot.lit);
  // The jaw: two parts, dropped open under the funnel.
  thickLine(g, cx - 16, by + 5, cx - 2, by + 6, 1, t.pale);
  poly(g, [[cx - 15, by + 8], [cx - 2, by + 7], [cx - 1, by + 12], [cx - 14, by + 12]], t.dark);
  for (const tx of [cx - 12, cx - 8, cx - 4]) rect(g, tx, by + 8, 1, 2, t.pale);
  // Slag chunks it has chewed and left at the foot.
  for (const [px2, w] of [[cx + 17, 4], [cx + 21, 3], [cx - 22, 3]] as [number, number][]) {
    rect(g, px2, ground - 3, w, 3, t.dark);
    rect(g, px2, ground - 3, w, 1, t.lit);
  }
  veGround(g, cx - 22, cx + 24, ground, '#241a10');
  ctx.geo = { cx: cx + 2, cy: by, rx: 17, ry: 15, hx: cx - 6, hy: by - 9, hr: 9, legTop: by + 6, ground };
}

/** Magmafang: hide that is a crust over something still moving. It is never quite cool. */
function veMagmafang(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 31;
  const t = SL_CRUST;
  const hot = SL_SCORIA;
  const by = 40 + bob;
  // Four heavy legs, each with a hot seam at the elbow.
  for (const [x, w] of [[cx - 16, 7], [cx - 7, 6], [cx + 5, 6], [cx + 12, 7]] as [number, number][]) {
    rect(g, x, by + 8, w, ground - by - 9, t.dark);
    rect(g, x + 1, by + 9, w - 2, ground - by - 11, t.base);
    put(g, x + 1, by + 10, hot.base);
  }
  // The mass: a low wide wedge, jaw end forward, split by seams that glow when it breathes.
  poly(g, [[cx - 20, by + 8], [cx - 22, by - 2], [cx - 12, by - 13], [cx + 6, by - 15], [cx + 17, by - 6], [cx + 18, by + 8]], t.dark);
  poly(g, [[cx - 18, by + 7], [cx - 20, by - 1], [cx - 11, by - 11], [cx + 5, by - 13], [cx + 15, by - 5], [cx + 16, by + 7]], t.base);
  poly(g, [[cx - 17, by + 4], [cx - 19, by - 1], [cx - 10, by - 9], [cx - 2, by - 10], [cx - 4, by + 2]], t.lit);
  // The seams: three hot cracks, each a different year of burning.
  for (const [x0, y0, x1, y1] of [[-14, -6, -6, -2], [-4, -8, 4, -4], [2, -1, 11, -3]] as [number, number, number, number][]) {
    thickLine(g, cx + x0, by + y0, cx + x1, by + y1, 2, hot.dark);
    thickLine(g, cx + x0, by + y0, cx + x1, by + y1, 1, hot.lit);
  }
  // The head: jaw forward and dropped, the upper lip cracked, teeth of hot quartz.
  const hx = cx - 13;
  const hy = by - 12;
  poly(g, [[hx - 6, hy - 2], [hx + 6, hy - 4], [hx + 7, hy + 2], [hx - 5, hy + 3]], t.base);
  poly(g, [[hx - 5, hy - 1], [hx + 4, hy - 3], [hx + 5, hy + 1], [hx - 4, hy + 1]], t.lit);
  poly(g, [[hx - 4, hy + 4], [hx + 7, hy + 3], [hx + 6, hy + 9], [hx - 3, hy + 9]], t.deep);
  for (const tx of [hx - 2, hx + 1, hx + 4]) rect(g, tx, hy + 4, 1, 2, hot.lit);
  veEyes(g, hx + 1, hy - 5, 2, 3, 2, 2, hot.lit);
  thickLine(g, hx - 5, hy + 3, hx + 6, hy + 2, 1, t.pale);
  // Ash it has shaken off, in a line at its back.
  for (const [px2, w] of [[cx + 19, 4], [cx + 23, 3], [cx - 24, 3]] as [number, number][]) {
    rect(g, px2, ground - 2, w, 2, t.deep);
  }
  veGround(g, cx - 24, cx + 24, ground, '#241a10');
  ctx.geo = { cx, cy: by - 4, rx: 20, ry: 18, hx: hx + 1, hy: hy - 5, hr: 9, legTop: by + 8, ground };
}

/** Sootclaw: a puppy coat baked into a cracked mantle, each paw a banked coal. */
function veSootclaw(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 60;
  const cx = 32;
  const t = SL_CRUST;
  const hot = SL_SCORIA;
  const by = 44 + bob;
  // Four paws, each a banked coal with a hot centre, so the feet read as feet.
  for (const [x, y] of [[cx - 15, ground - 5], [cx - 7, ground - 4], [cx + 5, ground - 4], [cx + 13, ground - 5]] as [number, number][]) {
    rect(g, x, y + 2, 6, 3, t.dark);
    rect(g, x + 1, y, 4, 3, hot.dark);
    put(g, x + 2, y + 1, hot.lit);
  }
  // Legs, short and thick.
  for (const x of [cx - 14, cx - 6, cx + 6, cx + 12]) {
    rect(g, x, by + 4, 4, ground - by - 9, t.dark);
    rect(g, x + 1, by + 5, 2, ground - by - 11, t.base);
  }
  // The body: a puppy shape, chest low, rump high, in a mantle of cracked crust.
  ellipse(g, cx, by, 15, 10, t.dark);
  ellipse(g, cx, by - 1, 13, 8, t.base);
  ellipse(g, cx - 4, by - 4, 7, 4, t.lit);
  for (const [dx, dy, w] of [[2, -8, 7], [8, -5, 6], [-6, -9, 6], [-10, -3, 4]] as [number, number, number][]) {
    rect(g, cx + dx, by + dy, w, 3, t.deep);
    rect(g, cx + dx, by + dy, w, 1, hot.dark);
  }
  // The head: a puppy's, round, with a soft ear and the family face.
  const hx = cx - 12;
  const hy = by - 8;
  ellipse(g, hx, hy, 9, 8, t.dark);
  ellipse(g, hx, hy - 1, 7, 6, t.base);
  ellipse(g, hx - 3, hy - 3, 4, 3, t.lit);
  poly(g, [[hx - 8, hy - 5], [hx - 3, hy - 9], [hx - 1, hy - 5], [hx - 6, hy - 2]], t.deep);
  veEyes(g, hx - 2, hy - 2, 2, 3, 2, 1, hot.lit);
  veMouth(g, hx - 2, hy + 4, 2, 'smile');
  // A warm grey print where it has marked the ground, and one ash star from a sneeze.
  rect(g, hx - 6, ground - 2, 5, 2, t.deep);
  for (const [px2, py2] of [[cx + 20, by - 12], [cx + 23, by - 9], [cx + 18, by - 15]] as [number, number][]) {
    put(g, px2, py2, t.pale);
  }
  veGround(g, cx - 20, cx + 24, ground, '#241a10');
  ctx.geo = { cx, cy: by, rx: 15, ry: 13, hx, hy: hy - 2, hr: 9, legTop: by + 4, ground };
}

/** Marlcarapace: a segment of riverbank that walks. Bricks and reeds packed into the shell. */
function veMarlcarapace(ctx: Ctx): void {
  const { g, bob } = ctx;
  const ground = 58;
  const cx = 32;
  const t = TE_TEAL;
  const deep = mix(t.dark, INK, 0.4);
  const reed = VE_GREEN;
  const brick = VE_MAROON;
  const by = 40 + bob;
  // Six short legs, three a side, splayed, so the shell is carried and not dragged.
  for (const [dx, dy] of [[-12, 4], [-4, 6], [5, 5]] as [number, number][]) {
    thickLine(g, cx + dx, by + dy, cx + dx - 3, ground - 2, 2, t.dark);
    thickLine(g, cx + dx + 9, by + dy, cx + dx + 12, ground - 2, 2, t.dark);
  }
  // The shell: a long dome, packed solid, its top plane lit.
  ellipse(g, cx, by, 18, 13, t.dark);
  ellipse(g, cx, by - 1, 16, 11, t.base);
  ellipse(g, cx - 5, by - 5, 8, 5, t.lit);
  // The load in the shell: bricks laid in courses, and reeds sticking out of the joints.
  for (const [dx, dy, w] of [[-11, 3, 5], [-4, 4, 6], [4, 3, 5], [-8, -2, 4], [1, -2, 5], [7, -1, 4]] as [number, number, number][]) {
    rect(g, cx + dx, by + dy, w, 3, brick.dark);
    rect(g, cx + dx, by + dy, w, 1, brick.base);
  }
  for (const [dx, dy, len] of [[-13, -3, 6], [-6, -6, 7], [2, -7, 5], [9, -3, 6]] as [number, number, number][]) {
    thickLine(g, cx + dx, by + dy, cx + dx - 2, by + dy - len, 1, reed.dark);
    put(g, cx + dx - 2, by + dy - len, reed.lit);
  }
  // One seam open to breathe: a dark gap with a pale lip, and two soft bubbles of air.
  rect(g, cx - 3, by + 8, 9, 3, deep);
  rect(g, cx - 2, by + 8, 7, 1, t.lit);
  put(g, cx + 7, by + 6, t.lit);
  put(g, cx + 9, by + 3, t.lit);
  // The head: low at the front, with a blunt snout and the family face above the jaw.
  const hx = cx - 14;
  const hy = by + 6;
  poly(g, [[hx - 3, hy - 4], [hx + 5, hy - 5], [hx + 6, hy + 2], [hx - 3, hy + 3]], t.dark);
  poly(g, [[hx - 2, hy - 3], [hx + 4, hy - 4], [hx + 5, hy + 1], [hx - 2, hy + 2]], t.base);
  veEye(g, hx + 1, hy - 3, 3, 3, t.lit);
  thickLine(g, hx - 1, hy - 5, hx + 4, hy - 5, 1, deep);
  veMouth(g, hx + 1, hy + 3, 2, 'flat');
  veGround(g, cx - 20, cx + 20, ground, '#12200f');
  ctx.geo = { cx, cy: by, rx: 18, ry: 15, hx: hx + 1, hy: hy - 3, hr: 8, legTop: by + 6, ground };
}

/** One entry point for the Volt and Stone Route 1 evolutions. */
function voltStone(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Sparkspur':
      vsSparkspur(ctx);
      return;
    case 'Driftwing':
      vsDriftwing(ctx);
      return;
    case 'Cragjaw':
      vsCragjaw(ctx);
      return;
    case 'Titanslate':
      vsTitanslate(ctx);
      return;
    case 'Coilfang':
      vsCoilfang(ctx);
      return;
    default:
      blob(ctx);
  }
}


/** One entry point for the Gloom hand plans. */
function gloomHand(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Shadeling':
      veShadeling(ctx);
      return;
    case 'Duskwisp':
      veDuskwisp(ctx);
      return;
    case 'Veilpup':
      veVeilpup(ctx);
      return;
    case 'Veilhound':
      veVeilhound(ctx);
      return;
    case 'Grimlet':
      veGrimlet(ctx);
      return;
    default:
      veShadeling(ctx);
  }
}

/** One entry point for the frost hand plans. */
function frostHand(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Snowlet':
      veSnowlet(ctx);
      return;
    case 'Frostail':
      veFrostail(ctx);
      return;
    case 'Icikle':
      veIcikle(ctx);
      return;
    case 'Iciknight':
      veIciknight(ctx);
      return;
    case 'Permafrost':
      vePermafrost(ctx);
      return;
    default:
      veSnowlet(ctx);
  }
}

/** One entry point for the Slagmoor evolutions. */
function slagEvo(ctx: Ctx): void {
  switch (ctx.name) {
    case 'Shalefist':
      veShalefist(ctx);
      return;
    case 'Bedrockon':
      veBedrockon(ctx);
      return;
    case 'Cobbleknight':
      veCobbleknight(ctx);
      return;
    case 'Flintlance':
      veFlintlance(ctx);
      return;
    case 'Marlcarapace':
      veMarlcarapace(ctx);
      return;
    case 'Quarryclaw':
      veQuarryclaw(ctx);
      return;
    case 'Sandwrithe':
      veSandwrithe(ctx);
      return;
    case 'Slagmaw':
      veSlagmaw(ctx);
      return;
    case 'Magmafang':
      veMagmafang(ctx);
      return;
    case 'Basaltine':
      veBasaltine(ctx);
      return;
    case 'Monolith':
      veMonolith(ctx);
      return;
    case 'Obsidrake':
      veObsidrake(ctx);
      return;
    case 'Scoria':
      veScoria(ctx);
      return;
    case 'Creepcap':
      veCreepcap(ctx);
      return;
    case 'Thistlewick':
      veThistlewick(ctx);
      return;
    case 'Boughbeast':
      veBoughbeast(ctx);
      return;
    case 'Hearthbug':
      veHearthbug(ctx);
      return;
    case 'Cindertail':
      veCindertail(ctx);
      return;
    case 'Batticlaw':
      veBatticlaw(ctx);
      return;
    case 'Sootclaw':
      veSootclaw(ctx);
      return;
    default:
      veShalefist(ctx);
  }
}
