/**
 * Style test for 0.76.81. Three hand-built Spriglet sprites at 64x64, one per style, to test a new build
 * order: pose first, silhouette first, curved ink, cute proportions, a real eye and hand-placed tones.
 *
 * This is a test tool. It does not touch the game's creature art or any game data.
 *
 *   npx tsx scripts/style-test.ts
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const W = 64;
const H = 64;
const OUT = 'C:/work/wildsign-review/style-test-0.76.81';

// ---------------------------------------------------------------- png writer
function png(width: number, height: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const crcTable = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c;
  }
  const crc = (buf: Buffer): number => {
    let c = -1;
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, crcBuf]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 6 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ---------------------------------------------------------------- canvas
type Pt = [number, number];

class Sprite {
  px: (string | null)[] = new Array(W * H).fill(null);
  mask = new Uint8Array(W * H);
  constructor(readonly bg: string) {}

  at(x: number, y: number): number {
    return y * W + x;
  }

  set(x: number, y: number, c: string, toMask = true): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    this.px[this.at(xi, yi)] = c;
    if (toMask) this.mask[this.at(xi, yi)] = 1;
  }

  onlyMask(x: number, y: number, c: string): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    if (this.mask[this.at(xi, yi)]) this.px[this.at(xi, yi)] = c;
  }

  /** A polygon of body pixels. */
  poly(pts: Pt[], c: string, toMask = true): void {
    let minY = 1e9;
    let maxY = -1e9;
    for (const p of pts) {
      minY = Math.min(minY, p[1]);
      maxY = Math.max(maxY, p[1]);
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if (a[1] === b[1]) continue;
        const y0 = Math.min(a[1], b[1]);
        const y1 = Math.max(a[1], b[1]);
        if (y + 0.5 < y0 || y + 0.5 > y1) continue;
        const t = (y + 0.5 - a[1]) / (b[1] - a[1]);
        xs.push(a[0] + (b[0] - a[0]) * t);
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) this.set(x, y, c, toMask);
      }
    }
  }

  /** An ellipse of body pixels; ry may differ from rx for squash and stretch. */
  oval(cx: number, cy: number, rx: number, ry: number, c: string, toMask = true): void {
    const pts: Pt[] = [];
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2;
      pts.push([cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry]);
    }
    this.poly(pts, c, toMask);
  }

  /** A thick line of body pixels. */
  bar(x0: number, y0: number, x1: number, y1: number, w: number, c: string, toMask = true): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const r = w / 2;
      this.oval(x, y, r, r, c, toMask);
    }
  }

  /**
   * Ink the silhouette with varied thickness: one pixel on the top and left, two on the bottom and right,
   * plus a wobble so no two spans match. This is the curved outline, not a mirrored ring.
   */
  ink(col: string): void {
    const copy = this.mask.slice();
    const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && copy[y * W + x] === 1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!solid(x, y)) continue;
        const up = !solid(x, y - 1);
        const down = !solid(x, y + 1);
        const left = !solid(x - 1, y);
        const right = !solid(x + 1, y);
        if (!up && !down && !left && !right) continue;
        const wobble = (x * 7 + y * 13) % 5 === 0 ? 1 : 0;
        const thickDown = down || right;
        if (thickDown) {
          // two pixels, spilling outward, with a wobble
          if (down) this.set(x, y + 1, col, false);
          if (right) this.set(x + 1, y, col, false);
          if (down && right) this.set(x + 1, y + 1, col, false);
          if (wobble) this.set(x + (right ? 1 : 0), y + (down ? 1 : 0) + 1, col, false);
        } else {
          this.set(x, y, col, false);
        }
      }
    }
  }

  /** Cut a hole in the silhouette, so a head can sit apart from a body. */
  notch(x: number, y: number, w: number, h: number): void {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xi = x + i;
        const yi = y + j;
        if (xi < 0 || yi < 0 || xi >= W || yi >= H) continue;
        this.px[this.at(xi, yi)] = this.bg;
        this.mask[this.at(xi, yi)] = 0;
      }
    }
  }

  /** Rim light on the upper-left edge only, inside the ink. */
  rim(col: string): void {
    const copy = this.mask.slice();
    const solid = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W && y < H && copy[y * W + x] === 1;
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        if (!solid(x, y)) continue;
        const edgeUpLeft = !solid(x - 1, y) || !solid(x, y - 1);
        const inside = solid(x - 2, y) || solid(x, y - 2) || solid(x - 1, y - 1);
        if (edgeUpLeft && inside) this.onlyMask(x + 1, y + 1, col);
      }
    }
  }

  buffer(flat?: string, clear = false): Uint8Array {
    const px = new Uint8Array(W * H * 4);
    const [br, bg, bb] = hex(this.bg);
    const flatRGB = flat ? hex(flat) : null;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = this.at(x, y);
        const c = flatRGB ? (this.mask[i] ? flatRGB : null) : this.px[i];
        const o = i * 4;
        if (!c) {
          px[o] = clear ? 0 : br;
          px[o + 1] = clear ? 0 : bg;
          px[o + 2] = clear ? 0 : bb;
          px[o + 3] = clear ? 0 : 255;
        } else {
          const [r, g, b] = hex(c as string);
          px[o] = r;
          px[o + 1] = g;
          px[o + 2] = b;
          px[o + 3] = 255;
        }
      }
    }
    return px;
  }
}

// ---------------------------------------------------------------- palette
const P = {
  ink: '#16231a',
  deep: '#1e3a26',
  dark: '#2d5733',
  mid: '#437a3d',
  base: '#5f9c48',
  light: '#86c45f',
  pale: '#b9e38a',
  rim: '#e6f7bf',
  leaf: '#7fc44a',
  leafDeep: '#2f6b2c',
  leafRim: '#e9f9b6',
  white: '#fbfdf3',
  iris: '#24361f',
  irisLight: '#3f6b34',
  pupil: '#111c10',
  glint: '#ffffff',
  tongue: '#d9736f',
  cheek: '#e9a9a0',
  shadow: '#2b2f2c',
};

function contact(s: Sprite, cx: number, ry: number): void {
  // One deep contact shadow under the feet, wider than the feet, darker in the middle.
  s.oval(cx, 58, 17, ry, '#3b423a', false);
  s.oval(cx, 58, 12, ry - 1, '#2b312b', false);
  s.oval(cx + 1, 58, 7, ry - 2, '#1f2420', false);
}

// ---------------------------------------------------------------- A: cute chibi
function cute(): Sprite {
  const s = new Sprite('#8b9a86');
  // Pose: front three-quarter, weight on the near leg, head tilted toward the viewer's right.
  // Silhouette first, then tones. Head is 45% of the height, eyes low on the face.
  // Body
  s.oval(33, 46, 10, 9, P.base);
  s.oval(31, 44, 8, 7, P.light);
  // Far leg, back and small, with a foot that sits outside the body
  s.bar(27, 52, 26, 55, 4, P.dark);
  s.oval(24, 56, 4, 2.4, P.mid);
  // Near leg, planted forward
  s.bar(38, 51, 39, 55, 5, P.mid);
  s.oval(40, 56, 5, 2.6, P.light);
  // Head: big, slightly wider at the cheeks, tilted
  s.oval(30, 26, 15, 14, P.base);
  s.oval(28, 24, 13, 12, P.light);
  // Cheek puff on the far side, so the head is not a circle
  s.oval(42, 30, 6, 5, P.base);
  // The neck: two notches, so the head sits on the body instead of melting into it
  s.notch(20, 37, 3, 3);
  s.notch(43, 36, 3, 3);
  // The leaf sprout: two leaves, tilted right, one back
  s.bar(30, 13, 31, 7, 2, P.leafDeep);
  s.poly([[31, 9], [41, 3], [38, 12]], P.leaf);
  s.poly([[30, 8], [21, 4], [24, 12]], P.leaf);
  // Ear notches: two small bites out of the head outline (drawn as background)
  s.oval(44, 22, 2, 2, '#8b9a86', false);
  s.mask[s.at(44, 22)] = 0;
  s.mask[s.at(43, 21)] = 0;
  // Tone bands: shadow under the chin and down the right side, hard edged
  s.poly([[31, 33], [44, 33], [44, 40], [31, 38]], P.mid);
  s.poly([[24, 34], [31, 38], [34, 52], [24, 50]], P.mid);
  s.poly([[37, 36], [45, 34], [42, 50], [36, 50]], P.dark);
  // Lit cheek and brow, upper left
  s.poly([[18, 20], [26, 14], [30, 20], [21, 28]], P.pale);
  s.ink(P.ink);
  s.rim(P.rim);
  // The eye: two iris tones, a highlight and a lower glint, pupil looking at the viewer.
  const eye = (cx: number, cy: number, rx: number, ry: number): void => {
    // A wide white sclera, an iris that sits low, a dark pupil, one big sparkle and a low glint.
    s.oval(cx, cy, rx, ry, P.white, false);
    s.oval(cx + 0.4, cy + 0.8, rx - 1.4, ry - 1.6, P.iris, false);
    s.oval(cx + 0.8, cy + 1.4, rx - 2.4, ry - 2.6, P.irisLight, false);
    s.oval(cx + 0.8, cy + 0.8, 1.3, 1.5, P.pupil, false);
    s.set(cx - 0.6, cy - 0.4, P.glint, false);
    s.set(cx + 0.4, cy - 0.4, P.glint, false);
    s.set(cx - 0.6, cy + 0.6, P.glint, false);
    s.set(cx + 1.4, cy + 2.4, '#cfe6f2', false);
    // An upper lid line, so the eye has a brow and not just a circle.
    for (let x = cx - rx + 1; x <= cx + rx - 1; x++) s.set(x, cy - ry, P.ink, false);
  };
  eye(23, 29, 5, 6);
  eye(38, 30, 4, 4.5);
  // Mouth: a wide open smile, dark throat, tongue on the floor of it
  s.oval(31, 37.5, 5, 3.4, P.deep, false);
  s.oval(31, 38, 4, 2.4, '#3a1616', false);
  s.oval(31, 39, 2.6, 1.4, P.tongue, false);
  s.set(28, 36, P.deep, false);
  s.set(34, 36, P.deep, false);
  // Cheeks, small and sharp
  s.set(18, 33, P.cheek, false);
  s.set(19, 33, P.cheek, false);
  s.set(18, 34, P.cheek, false);
  s.set(43, 34, P.cheek, false);
  s.set(42, 35, P.cheek, false);
  // Toes: three sharp marks on the near foot
  s.set(42, 56, P.ink, false);
  s.set(44, 56, P.ink, false);
  // Leaf vein
  for (let i = 0; i < 6; i++) s.set(32 + i, 9 - Math.round(i * 0.7), P.leafDeep, false);
  contact(s, 33, 4);
  return s;
}

// ---------------------------------------------------------------- B: dynamic action
function action(): Sprite {
  const s = new Sprite('#7f8a7a');
  // Pose: leaning forward-right, mid-step, one leg lifted, leaf sprout trailing back as a counterweight.
  // Less cute, more cool: narrower eyes, a determined mouth, stronger contrast.
  // Body, angled
  s.poly([[24, 40], [42, 34], [47, 47], [30, 53]], P.base);
  s.poly([[26, 39], [40, 35], [42, 44], [30, 49]], P.light);
  // Back leg, pushing off, toes down
  s.bar(28, 50, 22, 56, 4, P.dark);
  s.oval(20, 57, 5, 2.4, P.mid);
  // Front leg, lifted and bent, foreshortened so the knee is big
  s.bar(42, 48, 48, 52, 5, P.mid);
  s.oval(49, 53, 4.5, 3, P.light);
  s.oval(51, 55, 3, 1.6, P.pale);
  // Head, pushed forward and turned to camera, chin up
  s.oval(33, 22, 13, 12, P.base);
  s.oval(34, 20, 11, 10, P.light);
  // Snout wedge to the right, for foreshortening
  s.poly([[40, 22], [49, 24], [44, 31], [38, 30]], P.base);
  // The neck: a notch at the back, so the head is thrown forward off the shoulders
  s.notch(22, 33, 3, 3);
  // Leaf sprout, swept back left
  s.bar(27, 12, 20, 8, 2, P.leafDeep);
  s.poly([[22, 9], [9, 5], [16, 15]], P.leaf);
  s.poly([[20, 8], [12, 14], [7, 16]], P.leafDeep);
  // Deep shadow under the body and along the right of the head
  s.poly([[30, 44], [46, 40], [45, 50], [30, 54]], P.dark);
  s.poly([[40, 16], [46, 20], [44, 30], [38, 29]], P.mid);
  s.poly([[24, 44], [31, 42], [33, 54], [24, 52]], P.deep);
  s.ink(P.ink);
  s.rim(P.rim);
  // Determined eyes: narrower, brows angled in
  const eye = (cx: number, cy: number, rx: number, ry: number): void => {
    s.oval(cx, cy, rx, ry, P.white, false);
    s.oval(cx + 0.5, cy + 0.6, rx - 1.4, ry - 1.4, P.iris, false);
    s.oval(cx + 1, cy + 1.2, rx - 2.2, ry - 2.2, P.irisLight, false);
    s.oval(cx + 1.2, cy + 0.8, 1.4, 1.6, P.pupil, false);
    s.set(cx - 0.4, cy - 0.6, P.glint, false);
    s.set(cx + 0.6, cy - 0.6, P.glint, false);
    s.set(cx + 1.2, cy + 2.2, '#b8d8e8', false);
  };
  eye(29, 24, 4.5, 4.5);
  eye(40, 25, 3.5, 3.5);
  // Brows: two hard ink wedges, angled down toward the nose
  s.poly([[25, 18], [32, 20], [32, 21], [25, 20]], P.ink, false);
  s.poly([[38, 20], [44, 18], [44, 20], [38, 22]], P.ink, false);
  // Mouth: a determined line, with one small tooth
  for (let x = 33; x <= 40; x++) s.set(x, 32, P.deep, false);
  s.set(38, 32, P.white, false);
  s.set(39, 32, P.white, false);
  // Tail leaf behind, small
  s.poly([[24, 44], [16, 47], [22, 51]], P.leaf);
  // Toes on the lifted foot
  s.set(51, 56, P.ink, false);
  s.set(53, 55, P.ink, false);
  // Vein in the swept leaf
  for (let i = 0; i < 7; i++) s.set(21 - i, 8 + Math.round(i * 0.5), P.leafDeep, false);
  contact(s, 34, 3.5);
  return s;
}

// ---------------------------------------------------------------- C: storybook
function storybook(): Sprite {
  const s = new Sprite('#94a08d');
  // Pose: calm stand, slight lean, head turned a little, hands folded low. Softer curves, richer shading.
  // Body, pear shaped
  s.oval(33, 45, 10, 10, P.dark);
  s.oval(32, 44, 9, 9, P.base);
  s.oval(30, 42, 7, 7, P.light);
  // Feet: small, rounded, one behind, both clear of the body
  s.oval(26, 56, 4.5, 2.6, P.dark);
  s.oval(39, 56, 5, 2.8, P.mid);
  s.oval(38, 55, 3.4, 1.8, P.light);
  // Head: round, soft, wide at the cheeks
  s.oval(31, 26, 14, 13, P.base);
  s.oval(30, 25, 12, 11, P.light);
  s.oval(40, 31, 5, 4.5, P.base);
  // The neck: two notches, so the head sits on the body
  s.notch(21, 37, 3, 3);
  s.notch(42, 36, 3, 3);
  // Leaf: a stem with two soft leaves, one leaf drooping
  s.bar(32, 14, 34, 8, 2, P.leafDeep);
  s.poly([[33, 10], [41, 4], [43, 11], [36, 13]], P.leaf);
  s.poly([[32, 9], [25, 6], [24, 13], [30, 13]], P.leafDeep);
  // Richer shading: three bands plus a core shadow, hand placed
  s.poly([[30, 34], [44, 34], [42, 42], [30, 40]], P.mid);
  s.poly([[40, 30], [45, 31], [42, 46], [37, 46]], P.mid);
  s.poly([[36, 38], [44, 36], [41, 50], [34, 49]], P.dark);
  s.poly([[33, 43], [40, 42], [38, 53], [32, 52]], P.deep);
  s.poly([[19, 20], [26, 15], [31, 21], [22, 29]], P.pale);
  s.oval(41, 20, 3, 2, P.pale);
  s.ink(P.ink);
  s.rim(P.rim);
  // Calm eyes: half lidded, two iris tones, a soft glint
  const eye = (cx: number, cy: number, rx: number, ry: number): void => {
    s.oval(cx, cy, rx, ry, P.white, false);
    s.oval(cx + 0.4, cy + 1, rx - 1.6, ry - 1.8, P.iris, false);
    s.oval(cx + 0.8, cy + 1.4, rx - 2.4, ry - 2.6, P.irisLight, false);
    s.oval(cx + 0.8, cy + 1, 1.4, 1.5, P.pupil, false);
    s.set(cx - 0.6, cy - 0.2, P.glint, false);
    s.set(cx + 0.4, cy - 0.2, P.glint, false);
    s.set(cx + 1.2, cy + 2.4, '#cfe4ee', false);
    // a heavy upper lid over the iris only, so the look is calm and the brow stays clean
    for (let x = cx - rx + 1; x <= cx + rx - 1; x++) s.set(x, cy - ry + 1, P.ink, false);
  };
  eye(25, 29, 4.5, 5);
  eye(37, 30, 3.6, 4);
  // Small closed smile
  for (let x = 30; x <= 35; x++) s.set(x, 36 + (x > 32 ? -0 : 0), P.deep, false);
  s.set(29, 35, P.deep, false);
  s.set(36, 35, P.deep, false);
  // Cheeks, soft
  s.set(19, 34, P.cheek, false);
  s.set(20, 34, P.cheek, false);
  s.set(42, 34, P.cheek, false);
  // Toes and a leaf vein
  s.set(28, 55, P.dark, false);
  s.set(30, 55, P.dark, false);
  for (let i = 0; i < 6; i++) s.set(34 + i, 10 - Math.round(i * 0.6), P.leafDeep, false);
  contact(s, 32, 4);
  return s;
}

// ---------------------------------------------------------------- write
function scaled(src: Uint8Array, k: number): Uint8Array {
  const w = Math.round(W * k);
  const h = Math.round(H * k);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = Math.floor(x / k);
      const sy = Math.floor(y / k);
      const si = (sy * W + sx) * 4;
      const oi = (y * w + x) * 4;
      out[oi] = src[si];
      out[oi + 1] = src[si + 1];
      out[oi + 2] = src[si + 2];
      out[oi + 3] = src[si + 3];
    }
  }
  return out;
}

mkdirSync(OUT, { recursive: true });
const tests: [string, Sprite][] = [
  ['a-cute', cute()],
  ['b-action', action()],
  ['c-storybook', storybook()],
];
for (const [name, s] of tests) {
  for (const k of [1, 2, 4]) writeFileSync(`${OUT}/${name}-x${k}.png`, png(W * k, H * k, scaled(s.buffer(), k)));
  writeFileSync(`${OUT}/${name}-silhouette-x4.png`, png(W * 4, H * 4, scaled(s.buffer(P.mid), 4)));
  // 1.5x, the size the game draws a 96 box from a 64 art box
  writeFileSync(`${OUT}/${name}-x1.5.png`, png(96, 96, scaled(s.buffer(), 1.5)));
  writeFileSync(`${OUT}/${name}-x1.5-clear.png`, png(96, 96, scaled(s.buffer(undefined, true), 1.5)));
}
console.log('style test written:', OUT);
