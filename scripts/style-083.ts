/**
 * Roster style pass for 0.76.83. Twenty creatures at 64x64: the ten from 0.76.82 with an animal build,
 * four of them with a targeted fix, and the next ten by Route 1 weight.
 *
 * Follows docs/art/style.md. The outline-weight target is refrence/ref-crop-4x.png.
 * A test tool: it does not touch the game's creature art or any game data.
 *
 *   npx tsx scripts/style-083.ts
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const W = 64;
const H = 64;
const GROUND = 56;
const OUT = 'C:/work/wildsign-review/style-0.76.83';

// ---------------------------------------------------------------- png writer
function png(width: number, height: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, px.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  const crc = (b: Buffer): number => {
    let c = -1;
    for (const x of b) c = table[(c ^ x) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
  const chunk = (t: string, d: Buffer): Buffer => {
    const l = Buffer.alloc(4);
    l.writeUInt32BE(d.length);
    const body = Buffer.concat([Buffer.from(t, 'ascii'), d]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(body));
    return Buffer.concat([l, body, c]);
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

// ---------------------------------------------------------------- ramps
interface Ramp {
  rim: string;
  lit: string;
  mid: string;
  core: string;
  deep: string;
  ink: string;
  far: string; // the far side of the body, a step darker than core
  belly: string; // a second hue for the lit underside plane
  accent: string;
  accent2: string;
}

const RAMP: Record<string, Ramp> = {
  verdant: { rim: '#eafbc4', lit: '#a9db6c', mid: '#78b34b', core: '#4f8a38', deep: '#2e5a29', ink: '#142c1a', far: '#3f7030', belly: '#d9e8a0', accent: '#f2e07a', accent2: '#8a7a2e' },
  ember: { rim: '#ffeec0', lit: '#ffc25c', mid: '#e8822e', core: '#b55420', deep: '#743013', ink: '#26100a', far: '#8f3c18', belly: '#ffd9a0', accent: '#fff2b0', accent2: '#ff7a2e' },
  tide: { rim: '#e2faff', lit: '#93d9f2', mid: '#4fa8d8', core: '#2f7aa8', deep: '#1b4a6e', ink: '#0a2232', far: '#24648c', belly: '#d8f2f8', accent: '#f2f7c0', accent2: '#3f8ab0' },
  gale: { rim: '#f4f6ff', lit: '#ccd6f6', mid: '#98a8dc', core: '#6a78b0', deep: '#434c7c', ink: '#181c38', far: '#586298', belly: '#e8ecff', accent: '#ffd45e', accent2: '#b08a3a' },
  stone: { rim: '#f4ece0', lit: '#cdbda4', mid: '#9d8d75', core: '#6f6253', deep: '#493f37', ink: '#221d18', far: '#5b5044', belly: '#ded0bc', accent: '#e8c860', accent2: '#8a6a20' },
  moss: { rim: '#e8f8cc', lit: '#b9d27d', mid: '#88a654', core: '#5d7b39', deep: '#3b5425', ink: '#1c2a16', far: '#4b6630', belly: '#cfe0a0', accent: '#f0d060', accent2: '#7a6420' },
  gloom: { rim: '#ece0f8', lit: '#beaad6', mid: '#8d78ac', core: '#61507c', deep: '#3d3252', ink: '#181222', far: '#514368', belly: '#ddd0ec', accent: '#f0d8ff', accent2: '#6a5480' },
  volt: { rim: '#fffbd0', lit: '#ffe66e', mid: '#e8b830', core: '#b8861c', deep: '#7a5511', ink: '#28200a', far: '#9a6c14', belly: '#fff3b8', accent: '#fff0a0', accent2: '#8a6a10' },
};

const FACE = { white: '#fdfef8', pupil: '#101416', tongue: '#e0707a', mouth: '#3a0f13', cheek: '#ef9a8a', brow: '#2a1c14' };

// ---------------------------------------------------------------- canvas
type Pt = [number, number];

class Cv {
  mask = new Uint8Array(W * H);
  tone = new Uint8Array(W * H);
  colours: (string | null)[] = new Array(W * H).fill(null);
  seamColour = '#3a2a24';

  solid(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < W && y < H && this.mask[y * W + x] === 1;
  }

  set(x: number, y: number, c: string): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    this.colours[yi * W + xi] = c;
  }

  put(x: number, y: number, c: string): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    this.colours[yi * W + xi] = c;
    this.tone[yi * W + xi] = 7;
  }

  poly(pts: Pt[]): void {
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
        xs.push(a[0] + ((b[0] - a[0]) * (y + 0.5 - a[1])) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          this.mask[y * W + x] = 1;
        }
      }
    }
  }

  oval(cx: number, cy: number, rx: number, ry: number, rot = 0): void {
    const pts: Pt[] = [];
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    for (let a = 0; a < 32; a++) {
      const t = (a / 32) * Math.PI * 2;
      const x = Math.cos(t) * rx;
      const y = Math.sin(t) * ry;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    this.poly(pts);
  }

  limb(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const r = (w0 + (w1 - w0) * t) / 2;
      this.oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r);
    }
  }

  /** A two-joint leg: hip, knee (bent), foot. The knee is the point of this helper. */
  leg(hip: Pt, knee: Pt, foot: Pt, wHip: number, wFoot: number): void {
    this.limb(hip[0], hip[1], knee[0], knee[1], wHip, wHip * 0.8);
    this.limb(knee[0], knee[1], foot[0], foot[1], wHip * 0.8, wFoot);
  }

  /** A tapered tail along a curve. */
  tail(pts: Pt[], w0: number, w1: number): void {
    for (let i = 0; i + 1 < pts.length; i++) {
      const t0 = i / (pts.length - 1);
      const t1 = (i + 1) / (pts.length - 1);
      this.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w0 + (w1 - w0) * t0, w0 + (w1 - w0) * t1);
    }
  }

  ear(x: number, y: number, h: number, w: number, dir: number): void {
    this.poly([
      [x - w / 2, y],
      [x + w / 2, y],
      [x + dir * h * 0.55, y - h],
    ]);
  }

  seam(pts: Pt[]): void {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + ((x1 - x0) * k) / n);
        const y = Math.round(y0 + ((y1 - y0) * k) / n);
        if (this.solid(x, y)) this.set(x, y, this.seamColour);
      }
    }
  }

  light(r: Ramp): void {
    const dl = new Uint8Array(W * H);
    const ds = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!this.solid(x, y)) continue;
        let a = 0;
        while (a < 9 && this.solid(x - a - 1, y - a - 1)) a++;
        dl[y * W + x] = a;
        let b = 0;
        while (b < 9 && this.solid(x + b + 1, y + b + 1)) b++;
        ds[y * W + x] = b;
      }
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!this.solid(x, y)) continue;
        const up = dl[i];
        const dn = ds[i];
        let tone = 3;
        if (up === 1 && dn >= 6) tone = 1;
        else if (dn === 0) tone = 5;
        else if (up <= 3 && dn >= 5) tone = 2;
        else if (dn <= 1 && up >= 4) tone = 4;
        else if (dn <= 3 && up >= 6) tone = 4;
        this.tone[i] = tone;
      }
    }
  }

  ink(r: Ramp, breakAt: Pt): void {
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
        if (Math.abs(x - breakAt[0]) <= 1 && Math.abs(y - breakAt[1]) <= 1) continue;
        this.put(x, y, r.ink);
        if (down) this.put(x, y + 1, r.ink);
        if (right) this.put(x + 1, y, r.ink);
        if (down && right) this.put(x + 1, y + 1, r.ink);
      }
    }
  }

  /** Force a tone inside a hand-placed polygon: a face plane, the dark under a cap. */
  patch(pts: Pt[], tone: number): void {
    let minY = 1e9, maxY = -1e9;
    for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if (a[1] === b[1]) continue;
        const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
        if (y + 0.5 < y0 || y + 0.5 > y1) continue;
        xs.push(a[0] + ((b[0] - a[0]) * (y + 0.5 - a[1])) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++)
          if (x >= 0 && y >= 0 && x < W && y < H && this.mask[y * W + x]) this.tone[y * W + x] = tone;
    }
  }

  render(toneMap: Record<number, string>): Uint8Array {
    const px = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      const o = i * 4;
      const c = this.colours[i] ?? toneMap[this.tone[i]] ?? null;
      if (!c) {
        px[o] = 132;
        px[o + 1] = 138;
        px[o + 2] = 128;
        px[o + 3] = 255;
        continue;
      }
      const [r, g, b] = hex(c);
      px[o] = r;
      px[o + 1] = g;
      px[o + 2] = b;
      px[o + 3] = 255;
    }
    return px;
  }

  renderClear(toneMap: Record<number, string>): Uint8Array {
    const px = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      const o = i * 4;
      const c = this.colours[i] ?? toneMap[this.tone[i]] ?? null;
      if (!c) continue;
      const [r, g, b] = hex(c);
      px[o] = r;
      px[o + 1] = g;
      px[o + 2] = b;
      px[o + 3] = 255;
    }
    return px;
  }

  maskBuffer(flat: string): Uint8Array {
    const px = new Uint8Array(W * H * 4);
    const [fr, fg, fb] = hex(flat);
    for (let i = 0; i < W * H; i++) {
      const o = i * 4;
      if (this.mask[i]) {
        px[o] = fr;
        px[o + 1] = fg;
        px[o + 2] = fb;
        px[o + 3] = 255;
      } else {
        px[o] = 132;
        px[o + 1] = 138;
        px[o + 2] = 128;
        px[o + 3] = 255;
      }
    }
    return px;
  }
}

// ---------------------------------------------------------------- faces
interface FaceSpec {
  near: [number, number, number, number];
  far: [number, number, number, number];
  look: number;
  mouth: 'open' | 'smile' | 'smirk' | 'o' | 'grin' | 'flat' | 'gape' | 'snarl';
  mouthAt: [number, number];
  brow?: { dy: number; len?: number };
  muzzle?: { cx: number; cy: number; rx: number; ry: number };
  cheek?: Pt[];
  tooth?: boolean;
}

function drawFace(s: Cv, f: FaceSpec, r: Ramp): void {
  // the muzzle is its own plane in a second hue, with a dark nose: the head gets structure
  if (f.muzzle) {
    const { cx, cy, rx, ry } = f.muzzle;
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++)
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++)
        if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 <= 1) s.put(x, y, r.belly);
    s.put(cx - rx + 1, cy - 1, r.ink);
    s.put(cx - rx + 1, cy, r.ink);
    s.put(cx - rx + 2, cy + 1, r.ink);
  }
  const eye = ([cx, cy, rx0, ry0]: [number, number, number, number], far: boolean): void => {
    const rx = rx0 * 0.85;
    const ry = ry0 * 0.85;
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 <= 1) s.put(x, y, FACE.white);
      }
    }
    const irx = rx - 0.6;
    const iry = ry - 0.7;
    const icx = cx + f.look * 0.7;
    const icy = cy + 0.7;
    for (let y = Math.round(icy - iry); y <= Math.round(icy + iry); y++) {
      for (let x = Math.round(icx - irx); x <= Math.round(icx + irx); x++) {
        const d = (x - icx) ** 2 / irx ** 2 + (y - icy) ** 2 / iry ** 2;
        if (d <= 1) s.put(x, y, d < 0.45 ? (far ? r.core : r.ink) : r.deep);
      }
    }
    s.put(icx + f.look * 0.4, icy + 0.6, FACE.pupil);
    s.put(icx - 1.4, icy - 1.4, FACE.white);
    s.put(icx + 1, icy + ry - 1.2, '#a9c6d6');
    for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) s.put(x, cy - ry + 0.4, r.ink);
  };
  eye(f.near, false);
  eye(f.far, true);

  if (f.brow) {
    const len = f.brow.len ?? 5;
    const [nx, ny] = f.near;
    const [fx, fy] = f.far;
    for (let i = 0; i < len; i++) {
      s.put(nx - Math.floor(len / 2) + i, ny - f.near[3] - 3 + Math.round((i - len / 2) * f.brow.dy), r.ink);
    }
    for (let i = 0; i < len - 1; i++) {
      s.put(fx - Math.floor((len - 1) / 2) + i, fy - f.far[3] - 3 + Math.round((i - (len - 1) / 2) * f.brow.dy), r.ink);
    }
  }

  const [mx, my] = f.mouthAt;
  const m = f.mouth;
  if (m === 'open') {
    s.oval(mx, my, 4.2, 3);
    for (let y = my - 3; y <= my + 3; y++)
      for (let x = mx - 4; x <= mx + 4; x++) if ((x - mx) ** 2 / 16 + (y - my) ** 2 / 9 <= 1) s.put(x, y, FACE.mouth);
    for (let x = mx - 2; x <= mx + 2; x++) s.put(x, my + 1.4, FACE.tongue);
    s.put(mx - 4, my - 3, r.ink);
    s.put(mx + 3, my - 3, r.ink);
  } else if (m === 'gape') {
    // a wide open beak: dark inside, a pale lower mandible line, an ink jaw
    for (let y = my - 3; y <= my + 4; y++)
      for (let x = mx - 4; x <= mx + 4; x++) if ((x - mx) ** 2 / 15 + (y - my) ** 2 / 11 <= 1) s.put(x, y, FACE.mouth);
    for (let x = mx - 3; x <= mx + 3; x++) s.put(x, my + 3.5, r.accent);
    for (let x = mx - 4; x <= mx + 4; x++) s.put(x, my - 4, r.ink);
    s.put(mx, my + 1, FACE.tongue);
  } else if (m === 'grin') {
    for (let x = mx - 3; x <= mx + 3; x++) s.put(x, my + Math.round(Math.sin((x - mx) * 0.6) * 1.4), FACE.mouth);
    s.put(mx - 2, my + 2, FACE.white);
    s.put(mx + 1, my + 2, FACE.white);
    if (f.tooth) s.put(mx + 3, my, FACE.white);
  } else if (m === 'snarl') {
    for (let x = mx - 4; x <= mx + 4; x++) s.put(x, my + (x < mx ? -1 : 1), FACE.mouth);
    s.put(mx - 2, my - 1, FACE.white);
    s.put(mx + 2, my + 1, FACE.white);
  } else if (m === 'smile') {
    for (let x = mx - 3; x <= mx + 3; x++) s.put(x, my + (x === mx - 3 || x === mx + 3 ? -1 : 0), r.ink);
  } else if (m === 'smirk') {
    for (let x = mx - 2; x <= mx + 3; x++) s.put(x, my + (x > mx ? -1 : 0), r.ink);
  } else if (m === 'o') {
    s.oval(mx, my, 2.2, 2.6);
    for (let y = my - 2; y <= my + 2; y++)
      for (let x = mx - 2; x <= mx + 2; x++) if ((x - mx) ** 2 / 5 + (y - my) ** 2 / 7 <= 1) s.put(x, y, FACE.mouth);
    s.put(mx, my + 1, FACE.tongue);
  } else {
    for (let x = mx - 2; x <= mx + 2; x++) s.put(x, my, r.ink);
  }
  if (f.cheek) for (const [cx, cy] of f.cheek) s.put(cx, cy, FACE.cheek);
}

function contactShadow(s: Cv, cx: number, rx: number): void {
  for (let y = GROUND - 1; y <= GROUND + 2; y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const d = (x - cx) ** 2 / rx ** 2 + (y - GROUND) ** 2 / 2.4;
      if (d <= 1) s.put(x, y, d < 0.35 ? '#1e221d' : '#3a4038');
    }
  }
}

// ---------------------------------------------------------------- schema
interface Spec {
  name: string;
  ramp: Ramp;
  draw: (s: Cv, r: Ramp) => void;
  face: FaceSpec;
  shadow: [number, number];
  breakAt: Pt;
  note: string;
  patches?: [Pt[], number][];
}

const specs: Spec[] = [];

function add(name: string, ramp: Ramp, note: string, face: FaceSpec, shadow: [number, number], breakAt: Pt, draw: (s: Cv, r: Ramp) => void): void {
  specs.push({ name, ramp, note, face, shadow, breakAt, draw });
}

// ================================================================ THE TEN, ANIMAL BUILD

// SPRIGLET — seed on split root-halves, coat split down the back, cotyledons off the front shoulder, blunt buds.
add('spriglet', RAMP.verdant, 'seed on split root-halves, cotyledons off the front shoulder, blunt buds',
  { near: [25, 26, 3.1, 3.7], far: [35, 26.5, 2.3, 2.8], look: 0, mouth: 'open', mouthAt: [31, 34], brow: { dy: 0.4 , muzzle: { cx: 20, cy: 30, rx: 5, ry: 4 }}, cheek: [[19, 31], [21, 31]] },
  [32, 16], [20, 20], (s, r) => {
    // coat: a low body with a split down the back, the pale seed showing through
    s.oval(33, 42, 13, 10, -0.12);
    s.poly([[36, 34], [42, 30], [44, 44], [38, 48]]); // haunch
    // split root-halves as hind legs, bent
    s.leg([40, 46], [46, 50], [44, 55], 6, 4);
    s.leg([30, 48], [26, 51], [28, 55], 6, 4);
    // front root toes
    s.leg([24, 45], [21, 50], [23, 55], 5, 3.5);
    // head, turned left, with the jaw out
    s.oval(29, 24, 11, 10, 0.08);
    s.oval(20, 27, 5, 4); // muzzle
    s.ear(35, 17, 6, 4, 1); // near bud
    s.ear(24, 15, 5, 3.5, -1); // far bud
    // cotyledons off the shoulder
    s.poly([[40, 34], [51, 26], [49, 37]]);
    s.poly([[42, 38], [52, 34], [48, 42]]);
    // tail: a root tip
    s.tail([[44, 44], [50, 46], [53, 51]], 4, 2);
    s.seam([[20, 26], [26, 30], [34, 30], [40, 27]]);
    s.seam([[38, 35], [40, 44], [38, 50]]);
  });

// EMBERLING — hearth coal on four stub legs, glowing seams, snout of black cinder, flame tail (BIG, white-hot core).
add('emberling', RAMP.ember, 'coal on four stub legs, snout of black cinder, flame tail with a white-hot core',
  { near: [24, 29, 3.0, 3.4], far: [34, 29.5, 2.2, 2.6], look: 1, mouth: 'grin', mouthAt: [31, 36], tooth: true, brow: { dy: -0.8 } , muzzle: { cx: 21, cy: 33, rx: 5.5, ry: 4.5 }},
  [32, 16], [21, 26], (s, r) => {
    s.oval(33, 41, 12, 10, 0.1);
    // head, then the cinder snout in front of it
    s.oval(28, 29, 10, 9);
    s.oval(22, 33, 6, 5);
    s.poly([[18, 30], [14, 33], [19, 37]]);
    // four stub legs, near hind bent
    s.leg([40, 46], [45, 48], [44, 55], 5.5, 4);
    s.leg([30, 47], [26, 49], [28, 55], 5.5, 4);
    s.leg([24, 44], [21, 48], [22, 55], 5, 3.5);
    s.leg([36, 45], [33, 49], [34, 55], 5, 3.5);
    // ears: two cinder shards
    s.poly([[33, 18], [36, 11], [40, 19]]);
    s.poly([[25, 18], [21, 12], [20, 21]]);
    // tail: a big flame, 12px tall, two parts
    s.poly([[43, 38], [52, 30], [50, 40], [46, 42]]);
    s.poly([[50, 34], [56, 22], [53, 36]]);
    s.seam([[22, 30], [28, 34], [36, 33]]);
    s.seam([[40, 36], [42, 44], [40, 49]]);
  });

// FINLET — a bead of river water, pale spine-bead, thread tail. Serpent: no legs, a curve.
add('finlet', RAMP.tide, 'bead of river water, pale spine-bead inside, thread tail trailing off the back',
  { near: [27, 30, 3.2, 3.8], far: [37, 31, 2.4, 3], look: 1, mouth: 'smile', mouthAt: [33, 37], brow: { dy: 0.5 , muzzle: { cx: 19, cy: 34, rx: 4.5, ry: 3.5 }}, cheek: [[22, 34], [24, 34]] },
  [32, 15], [22, 28], (s, r) => {
    // body: a water bead leaning forward, with a curl
    s.oval(32, 38, 13, 12, -0.15);
    s.oval(36, 34, 9, 9, -0.2);
    // head merged into the bead, jaw forward
    s.oval(24, 30, 8, 7.5);
    s.oval(19, 34, 4.5, 3.5);
    // crest fin, three spikes breaking the outline
    s.poly([[30, 22], [32, 11], [36, 21]]);
    s.poly([[36, 22], [41, 14], [41, 24]]);
    // thread tail: thin, curls right and up
    s.tail([[42, 40], [50, 44], [54, 40], [52, 35]], 4, 1.5);
    // pale spine bead inside the back
    s.tail([[40, 30], [44, 34], [44, 40]], 3, 2);
    s.seam([[18, 33], [24, 37], [31, 37]]);
  });

// FLUFFIN — ball of down, wings too small, one tuft of a tail.
add('fluffin', RAMP.gale, 'ball of down, wings too small to argue with, one tuft of a tail',
  { near: [26, 26, 3.2, 3.6], far: [34, 26.5, 2.4, 2.9], look: -1, mouth: 'o', mouthAt: [38, 29], brow: { dy: 0.6 } , muzzle: { cx: 37, cy: 27, rx: 4, ry: 3 }},
  [32, 16], [24, 17], (s, r) => {
    s.oval(31, 40, 13, 11, -0.1);
    // wings: small, swept back, clear of the body by an ink seam
    s.poly([[40, 34], [50, 28], [48, 40], [42, 42]]);
    s.poly([[22, 34], [13, 29], [16, 40], [21, 42]]);
    // legs: two, one lifted
    s.leg([28, 47], [26, 51], [27, 55], 4.5, 3.5);
    s.leg([36, 47], [39, 50], [38, 53], 4.5, 3.5);
    // head, cheeks out, beak
    s.oval(29, 25, 11, 10, 0.1);
    s.poly([[39, 23], [45, 25], [39, 28]]);
    s.poly([[39, 28], [44, 30], [39, 30]]);
    // tail tuft: three feathers, breaking the back outline
    s.poly([[42, 36], [52, 34], [46, 41]]);
    s.poly([[44, 41], [52, 42], [46, 46]]);
    s.seam([[21, 33], [27, 36], [34, 35]]);
    s.seam([[41, 35], [43, 42], [41, 47]]);
  });

// MOSSIP — palmful of wet moss, two pinprick eyes, no other shape. Blob, tiny feet, damp.
add('mossip', RAMP.moss, 'palmful of wet moss, two pinprick eyes, no other shape it will commit to',
  { near: [26, 29, 3.0, 3.2], far: [34, 29.5, 2.3, 2.6], look: 0, mouth: 'smile', mouthAt: [30, 35], brow: { dy: 0.3 } , muzzle: { cx: 23, cy: 32, rx: 4.5, ry: 3.5 }},
  [31, 16], [23, 24], (s, r) => {
    // a lump with a heavy droop, not symmetric
    s.oval(31, 42, 15, 12, -0.1);
    s.oval(38, 37, 9, 8, 0.2);
    // tiny root feet, one forward
    s.leg([24, 50], [22, 52], [25, 55], 5, 4);
    s.leg([38, 49], [41, 51], [39, 55], 5, 4);
    // head: a moss knot on the shoulder, tilted
    s.oval(29, 27, 10, 9, -0.12);
    // tufts breaking the top outline
    s.poly([[22, 21], [16, 15], [24, 19]]);
    s.poly([[33, 19], [39, 13], [38, 22]]);
    s.poly([[27, 18], [28, 12], [32, 19]]);
    // a small wet tail of moss
    s.tail([[44, 40], [50, 44], [49, 49]], 5, 2.5);
    s.seam([[20, 34], [27, 37], [36, 36]]);
  });

// CREEPCAP — short stalk under a cap, two root-feet, gills showing. Cap pushed back, face forward and lit.
add('creepcap', RAMP.moss, 'short stalk under a cap, two root-feet, gills showing',
  { near: [27, 30, 3.3, 3.7], far: [35, 30.5, 2.4, 2.8], look: 1, mouth: 'smirk', mouthAt: [31, 36], brow: { dy: -0.6 } , muzzle: { cx: 23, cy: 34, rx: 4.5, ry: 3.5 }},
  [32, 13], [25, 20], (s, r) => {
    // stalk, leaning back so the face sits in the light
    s.oval(30, 44, 9, 8);
    s.oval(26, 37, 8, 6);
    // two root feet, one forward
    s.leg([26, 49], [23, 52], [26, 55], 5.5, 4);
    s.leg([35, 48], [39, 51], [37, 55], 5.5, 4);
    // cap: shorter, pushed back and up, rim clear of the face
    s.poly([[20, 30], [24, 20], [38, 14], [48, 20], [46, 26], [28, 27]]);
    s.poly([[22, 27], [40, 24], [44, 28], [26, 30]]);
    // gills: three short lines under the cap, in the dark
    // face forward, outside the cap
    s.oval(28, 31, 8, 7);
    // a stalk tuft breaking the silhouette
    s.poly([[14, 40], [8, 38], [14, 45]]);
    s.seam([[20, 28], [26, 29], [34, 28]]);
    s.seam([[22, 37], [24, 42], [22, 47]]);
  });

// CHIRPET — stub-tailed squab, all gape and no neck. Beak two values with a dark line, far wing lifted clear.
add('chirpet', RAMP.gale, 'stub-tailed squab, all gape and no neck, sings at the ceiling',
  { near: [25, 27, 3.3, 3.8], far: [34, 28, 2.4, 2.9], look: 1, mouth: 'gape', mouthAt: [37, 29], brow: { dy: 0.7 } , muzzle: { cx: 36, cy: 28, rx: 4.5, ry: 3.5 }},
  [30, 14], [23, 19], (s, r) => {
    s.oval(30, 41, 12, 11, -0.08);
    // far wing: lifted clear of the body, high and back
    s.poly([[22, 32], [12, 24], [18, 34], [24, 37]]);
    // near wing: low, swept forward
    s.poly([[38, 36], [47, 33], [44, 44], [36, 44]]);
    // legs: two, one lifted mid-hop
    s.leg([28, 47], [26, 51], [27, 55], 4.5, 3.5);
    s.leg([35, 46], [39, 49], [37, 52], 4.5, 3.2);
    // head: no neck, big gape
    s.oval(29, 26, 10, 9.5, 0.12);
    // upper beak and lower beak, two values, separated by ink
    s.poly([[37, 22], [46, 24], [37, 26]]);
    s.poly([[37, 28], [45, 30], [37, 31]]);
    // stub tail: a fan, upward
    s.poly([[41, 38], [49, 34], [47, 43]]);
    s.seam([[20, 33], [26, 36], [33, 35]]);
    s.seam([[37, 26], [44, 26], [38, 27]]);
  });

// PEBBLIT — one loose cobble on four short legs, one flat face standing in for a brow.
add('pebblit', RAMP.stone, 'one loose cobble on four legs too short to be useful, one flat face for a brow',
  { near: [32, 33, 3.0, 3.2], far: [39, 33.5, 2.2, 2.5], look: 1, mouth: 'snarl', mouthAt: [35, 38], brow: { dy: 0, len: 6 } , muzzle: { cx: 30, cy: 36, rx: 5, ry: 3.5 }},
  [32, 15], [21, 26], (s, r) => {
    // the cobble: a hard, faceted lump
    s.poly([[19, 38], [24, 27], [37, 23], [46, 29], [47, 42], [39, 49], [24, 47]]);
    // the flat brow face, cut into the stone: its own plane, lit above, dark behind the eyes
    s.poly([[26, 31], [40, 27], [44, 35], [34, 40]]);
    // four legs, all short, one bent
    s.leg([26, 45], [22, 49], [24, 55], 5, 4);
    s.leg([41, 44], [46, 48], [44, 55], 5, 4);
    s.leg([31, 46], [29, 50], [30, 55], 4.5, 3.5);
    s.leg([38, 45], [36, 49], [37, 55], 4.5, 3.5);
    // a chip off the top: the head corner is broken
    s.poly([[37, 24], [43, 16], [44, 26]]);
    // a stub tail, a nub
    s.poly([[46, 34], [51, 36], [46, 40]]);
    s.seam([[19, 37], [26, 39], [33, 39]]);
  });

// ZAPLET — static puff, fur in spikes, tin ring collar.
add('zaplet', RAMP.volt, 'static puff, fur in spikes, a plain tin ring where a collar should be',
  { near: [26, 28, 3.3, 3.7], far: [35, 28.5, 2.4, 2.8], look: 0, mouth: 'grin', mouthAt: [31, 34], tooth: true, brow: { dy: -0.5 } , muzzle: { cx: 23, cy: 31, rx: 4.5, ry: 3.5 }},
  [31, 16], [21, 24], (s, r) => {
    s.oval(32, 41, 12, 10, -0.05);
    // fur spikes breaking the body outline
    for (const [x, y, dx, dy] of [[19, 34, -6, -2], [20, 40, -7, 1], [45, 33, 6, -2], [46, 40, 6, 2], [40, 32, 4, -6]]) {
      s.poly([[x, y], [x + dx, y + dy], [x + 2, y + 3]]);
    }
    // four legs, near hind bent
    s.leg([27, 46], [23, 50], [25, 55], 5, 4);
    s.leg([40, 45], [45, 48], [43, 55], 5, 4);
    s.leg([33, 47], [31, 51], [32, 55], 4.5, 3.5);
    s.leg([37, 46], [38, 50], [37, 55], 4.5, 3.5);
    // head with spiked cheeks
    s.oval(29, 26, 10, 9.5, 0.06);
    s.poly([[19, 23], [12, 20], [18, 28]]);
    s.poly([[39, 22], [46, 18], [41, 27]]);
    // tin ring collar
    s.tail([[33, 33], [38, 35], [42, 34]], 2.5, 2.5);
    // tail: a sparking spike
    s.poly([[43, 37], [51, 38], [45, 44]]);
    s.seam([[21, 32], [27, 35], [35, 34]]);
  });

// BUBBLIT — round pup, wet spiky fur, a mouth built for rings.
add('bubblit', RAMP.tide, 'round pup, fur wet and standing in spikes, a mouth built for rings',
  { near: [27, 30, 3.2, 3.7], far: [36, 30.5, 2.4, 2.9], look: 0, mouth: 'o', mouthAt: [32, 37], brow: { dy: 0.4 } , muzzle: { cx: 24, cy: 33, rx: 4.5, ry: 3.5 }},
  [32, 15], [22, 26], (s, r) => {
    s.oval(32, 39, 13, 12, -0.06);
    // wet spikes along the top and the back
    for (const [x, y, dx, dy] of [[22, 30, -5, -4], [28, 27, -2, -7], [37, 27, 3, -7], [43, 31, 6, -3]]) {
      s.poly([[x, y], [x + dx, y + dy], [x + 3, y + 4]]);
    }
    // four short legs, near front bent
    s.leg([25, 46], [21, 50], [23, 55], 5, 4);
    s.leg([39, 46], [44, 49], [42, 55], 5, 4);
    s.leg([31, 47], [29, 51], [30, 55], 4.5, 3.5);
    s.leg([36, 47], [37, 51], [36, 55], 4.5, 3.5);
    // head, low on the shoulders
    s.oval(31, 26, 11, 9.5, 0.05);
    s.oval(24, 29, 5, 4); // muzzle
    // tail: a wet flipper
    s.poly([[44, 38], [52, 41], [45, 46]]);
    s.seam([[21, 32], [27, 35], [36, 34]]);
  });

// ================================================================ THE NEXT TEN

// FERNICK 5 — verdant/gale, quad
add('fernick', RAMP.verdant, 'fern-eared quadruped, spores off the crest, quick on its feet',
  { near: [25, 27, 3.2, 3.6], far: [34, 27.5, 2.4, 2.8], look: -1, mouth: 'smile', mouthAt: [31, 35], brow: { dy: 0.5 } , muzzle: { cx: 18, cy: 29, rx: 4.5, ry: 3.5 }},
  [32, 15], [21, 22], (s, r) => {
    s.oval(33, 41, 12, 9, -0.1);
    s.leg([27, 46], [23, 50], [25, 55], 5, 4);
    s.leg([40, 45], [45, 48], [43, 55], 5, 4);
    s.leg([32, 47], [30, 51], [31, 55], 4.5, 3.5);
    s.leg([37, 46], [38, 50], [37, 55], 4.5, 3.5);
    s.oval(26, 25, 10, 9, 0.1);
    s.oval(18, 29, 5, 4); // muzzle
    // fern ears: three fronds, asymmetric
    s.poly([[31, 17], [34, 8], [37, 18]]);
    s.poly([[22, 16], [18, 8], [21, 19]]);
    s.poly([[27, 15], [25, 7], [30, 16]]);
    s.tail([[43, 40], [51, 42], [54, 37]], 5, 2);
    s.seam([[18, 28], [24, 32], [32, 31]]);
    s.seam([[40, 35], [42, 42], [40, 47]]);
  });

// ACORNY 5 — verdant/stone, quad
add('acorny', RAMP.verdant, 'acorn-bodied quadruped, cap for a crown, a short tail',
  { near: [25, 28, 3.2, 3.6], far: [34, 28.5, 2.4, 2.8], look: 1, mouth: 'grin', mouthAt: [31, 36], tooth: true, brow: { dy: -0.4 } , muzzle: { cx: 19, cy: 30, rx: 4.5, ry: 3.5 }},
  [32, 15], [21, 24], (s, r) => {
    s.oval(33, 42, 12, 10, 0.05);
    s.leg([27, 47], [23, 51], [25, 55], 5, 4);
    s.leg([40, 46], [45, 49], [43, 55], 5, 4);
    s.leg([32, 48], [30, 52], [31, 55], 4.5, 3.5);
    s.leg([37, 47], [38, 51], [37, 55], 4.5, 3.5);
    s.oval(27, 26, 10, 9, 0.08);
    s.oval(19, 30, 5, 4);
    // acorn cap: a wide brim, tilted, breaking the head top
    s.poly([[16, 21], [20, 12], [34, 9], [40, 15], [34, 20], [20, 22]]);
    // the stem
    s.poly([[27, 10], [29, 4], [31, 10]]);
    s.tail([[43, 41], [50, 43], [52, 39]], 4.5, 2);
    s.seam([[18, 29], [24, 33], [32, 32]]);
  });

// CRABBLE 5 — tide/stone, quad
add('crabble', RAMP.tide, 'shore crab, shell-backed, claws forward, low walk',
  { near: [24, 30, 3.0, 3.4], far: [33, 30.5, 2.2, 2.6], look: 1, mouth: 'snarl', mouthAt: [29, 37], brow: { dy: -0.7 } , muzzle: { cx: 24, cy: 34, rx: 4.5, ry: 3.5 }},
  [32, 16], [20, 28], (s, r) => {
    s.oval(32, 42, 13, 9, -0.05);
    s.poly([[20, 36], [26, 28], [40, 28], [45, 38]]); // shell
    // four legs, crab-like, bent hard
    s.leg([24, 46], [18, 49], [21, 55], 4.5, 3.5);
    s.leg([40, 46], [46, 49], [43, 55], 4.5, 3.5);
    s.leg([29, 47], [26, 51], [28, 55], 4, 3);
    s.leg([37, 46], [40, 50], [38, 55], 4, 3);
    // claws: two, forward and up
    s.poly([[18, 34], [12, 30], [16, 38]]);
    s.poly([[45, 33], [51, 28], [49, 37]]);
    s.oval(30, 31, 8, 7);
    // eyes on stalks would be more crab-like, but keep the face on the shell
    s.tail([[44, 40], [50, 44], [48, 49]], 4, 2);
    s.seam([[21, 34], [28, 37], [37, 36]]);
  });

// EELIP 4 — tide/volt, serpent
add('eelip', RAMP.tide, 'river eel, one long curve, a lit dorsal thread',
  { near: [30, 27, 3.0, 3.4], far: [38, 28, 2.2, 2.6], look: -1, mouth: 'open', mouthAt: [26, 33], brow: { dy: 0.4 } , muzzle: { cx: 20, cy: 31, rx: 4.5, ry: 3.5 }},
  [32, 14], [25, 22], (s, r) => {
    // a long S body, thick at the head, thin at the tip
    s.tail([[22, 28], [26, 38], [32, 44], [40, 48], [48, 44], [50, 38]], 12, 2);
    s.oval(24, 27, 9, 8, -0.2);
    // dorsal thread: the pale spine
    s.tail([[28, 22], [34, 26], [38, 34]], 3, 1.5);
    // a fin breaking the back
    s.poly([[33, 24], [37, 17], [40, 25]]);
    s.seam([[20, 30], [26, 33], [32, 32]]);
  });

// GULPIP 4 — tide/frost, quad
add('gulpip', RAMP.tide, 'round frog pup, wide mouth, webbed feet',
  { near: [24, 26, 3.2, 3.6], far: [35, 26.5, 2.4, 2.8], look: 0, mouth: 'open', mouthAt: [30, 34], brow: { dy: 0.3 } , muzzle: { cx: 24, cy: 31, rx: 5, ry: 4 }},
  [32, 14], [20, 22], (s, r) => {
    s.oval(32, 42, 13, 10, -0.05);
    // four legs, hind bent hard (frog)
    s.leg([24, 46], [18, 49], [22, 55], 5, 4);
    s.leg([39, 46], [48, 48], [43, 55], 5.5, 4.5);
    s.leg([30, 47], [27, 51], [29, 55], 4.5, 3.5);
    s.leg([36, 46], [37, 50], [36, 55], 4.5, 3.5);
    s.oval(30, 25, 11, 9, 0.05);
    // eyes high on the head, frog bumps
    s.oval(25, 21, 4, 4);
    s.oval(36, 22, 3.5, 3.5);
    s.tail([[44, 41], [50, 45], [48, 50]], 4, 1.8);
    s.seam([[20, 31], [26, 34], [34, 33]]);
  });

// PIPWING 4 — gale/ember, avian
add('pipwing', RAMP.gale, 'small hawk, wings out, tail fan, beak hooked',
  { near: [26, 26, 3.2, 3.6], far: [34, 26.5, 2.4, 2.8], look: 1, mouth: 'snarl', mouthAt: [34, 32], brow: { dy: -0.6 } , muzzle: { cx: 36, cy: 25, rx: 4, ry: 3 }},
  [31, 14], [23, 19], (s, r) => {
    s.oval(31, 39, 12, 10, -0.1);
    // wings: one up, one down, asymmetric
    s.poly([[24, 32], [10, 22], [16, 36], [23, 38]]);
    s.poly([[39, 34], [52, 40], [46, 46], [38, 42]]);
    s.leg([28, 46], [26, 50], [27, 55], 4.5, 3.5);
    s.leg([35, 46], [38, 50], [36, 53], 4.5, 3.2);
    s.oval(28, 25, 10, 9, 0.1);
    // hooked beak
    s.poly([[38, 22], [46, 24], [38, 26]]);
    s.poly([[38, 26], [43, 29], [38, 28]]);
    s.tail([[41, 36], [52, 34], [47, 44]], 5, 2);
    s.seam([[20, 32], [26, 35], [33, 34]]);
  });

// PUDDLET 4 — tide/gloom, blob
add('puddlet', RAMP.tide, 'a puddle that keeps a shape, wide low body, a ripple for a brow',
  { near: [26, 29, 3.1, 3.3], far: [34, 29.5, 2.3, 2.6], look: 0, mouth: 'smile', mouthAt: [31, 36], brow: { dy: 0.2 } , muzzle: { cx: 23, cy: 33, rx: 4.5, ry: 3.5 }},
  [31, 16], [22, 24], (s, r) => {
    s.oval(31, 44, 16, 10, -0.05);
    s.oval(38, 38, 8, 7);
    // two root-feet, one forward
    s.leg([25, 51], [23, 53], [26, 55], 4, 3);
    s.leg([37, 50], [40, 52], [38, 55], 4, 3);
    s.oval(29, 28, 10, 8, -0.05);
    // ripple crest
    s.poly([[22, 22], [26, 16], [30, 22]]);
    s.poly([[31, 21], [35, 15], [38, 22]]);
    s.tail([[45, 42], [52, 44], [50, 49]], 4, 2);
    s.seam([[20, 34], [27, 37], [36, 36]]);
  });

// RAYFIN 4 — tide/gale, serpent
add('rayfin', RAMP.tide, 'ray, flat wings, a whip tail',
  { near: [30, 25, 3.0, 3.4], far: [38, 26, 2.2, 2.6], look: 1, mouth: 'grin', mouthAt: [27, 31], brow: { dy: -0.3 } , muzzle: { cx: 26, cy: 28, rx: 4.5, ry: 3.5 }},
  [32, 13], [24, 20], (s, r) => {
    // flat diamond body, one wing up
    s.poly([[22, 30], [32, 22], [44, 30], [32, 44]]);
    s.poly([[24, 30], [14, 22], [20, 36]]);
    s.oval(30, 26, 8, 7);
    // whip tail
    s.tail([[32, 42], [34, 50], [30, 55]], 3, 1);
    s.seam([[22, 32], [30, 34], [40, 32]]);
  });

// ROOTLING 4 — verdant/stone, quad
add('rootling', RAMP.verdant, 'root quadruped, low and leggy, root toes',
  { near: [25, 28, 3.2, 3.6], far: [34, 28.5, 2.4, 2.8], look: 1, mouth: 'smirk', mouthAt: [31, 36], brow: { dy: -0.4 } , muzzle: { cx: 18, cy: 30, rx: 4.5, ry: 3.5 }},
  [32, 15], [21, 24], (s, r) => {
    s.oval(33, 42, 12, 9, -0.05);
    s.leg([26, 46], [22, 50], [24, 55], 5, 4);
    s.leg([41, 45], [46, 48], [44, 55], 5, 4);
    s.leg([31, 47], [29, 51], [30, 55], 4.5, 3.5);
    s.leg([38, 46], [39, 50], [38, 55], 4.5, 3.5);
    s.oval(26, 26, 10, 9, 0.1);
    s.oval(18, 30, 5, 4);
    // root ears: two blunt horns
    s.poly([[31, 17], [33, 9], [36, 18]]);
    s.poly([[21, 16], [18, 9], [22, 18]]);
    // root toes on the near front foot
    s.poly([[22, 55], [19, 58], [24, 57]]);
    s.tail([[44, 41], [51, 44], [53, 40]], 4.5, 2);
    s.seam([[18, 29], [24, 33], [32, 32]]);
  });

// STALKLET 4 — verdant/gale, quad
add('stalklet', RAMP.verdant, 'long-legged sprout, tall stalk tail, head held high',
  { near: [26, 24, 3.2, 3.7], far: [35, 24.5, 2.4, 2.8], look: 0, mouth: 'open', mouthAt: [31, 32], brow: { dy: 0.5 } , muzzle: { cx: 19, cy: 26, rx: 4.5, ry: 3.5 }},
  [32, 13], [21, 20], (s, r) => {
    s.oval(33, 38, 11, 9, -0.1);
    s.leg([27, 44], [23, 50], [25, 55], 4.5, 3.5);
    s.leg([40, 43], [45, 48], [43, 55], 4.5, 3.5);
    s.leg([32, 45], [30, 51], [31, 55], 4, 3);
    s.leg([37, 44], [38, 50], [37, 55], 4, 3);
    s.oval(27, 22, 10, 9, 0.1);
    s.oval(19, 26, 5, 4);
    // tall stalk with two leaves, breaking the head top
    s.tail([[29, 14], [30, 5]], 3, 2);
    s.poly([[30, 8], [40, 3], [35, 11]]);
    s.poly([[28, 7], [19, 4], [24, 11]]);
    s.tail([[43, 37], [50, 39], [52, 34]], 4, 1.8);
    s.seam([[19, 25], [25, 29], [33, 28]]);
  });

// hand-placed tone patches, after the automatic light
const byName = (n: string): Spec => specs.find((x) => x.name === n)!;
byName('pebblit').patches = [
  [[[26, 31], [40, 27], [44, 35], [34, 40]], 4],
  [[[26, 30], [41, 26], [36, 30]], 2],
];
byName('creepcap').patches = [[[[22, 27], [40, 24], [44, 28], [26, 30]], 5]];

// ================================================================ render
function scaled(src: Uint8Array, k: number): Uint8Array {
  const w = Math.round(W * k);
  const h = Math.round(H * k);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (Math.min(H - 1, Math.floor(y / k)) * W + Math.min(W - 1, Math.floor(x / k))) * 4;
      const oi = (y * w + x) * 4;
      out[oi] = src[si];
      out[oi + 1] = src[si + 1];
      out[oi + 2] = src[si + 2];
      out[oi + 3] = src[si + 3];
    }
  }
  return out;
}

const tones = (r: Ramp): Record<number, string> => ({ 1: r.rim, 2: r.lit, 3: r.mid, 4: r.core, 5: r.deep, 6: r.ink });

mkdirSync(OUT, { recursive: true });
for (const sp of specs) {
  const s = new Cv();
  sp.draw(s, sp.ramp);
  s.seamColour = sp.ramp.core;
  s.light(sp.ramp);
  if (sp.patches) for (const [pts, tone] of sp.patches) s.patch(pts, tone);
  s.ink(sp.ramp, sp.breakAt);
  contactShadow(s, sp.shadow[0], sp.shadow[1]);
  drawFace(s, sp.face, sp.ramp);

  // extra: rim kiss on the lit edge of the head, and the white-hot core on a flame
  const base = s.render(tones(sp.ramp));
  for (const k of [1, 2, 4]) writeFileSync(`${OUT}/${sp.name}-x${k}.png`, png(W * k, H * k, scaled(base, k)));
  writeFileSync(`${OUT}/${sp.name}-silhouette-x4.png`, png(W * 4, H * 4, scaled(s.maskBuffer(sp.ramp.mid), 4)));
  writeFileSync(`${OUT}/${sp.name}-x1.5-clear.png`, png(96, 96, scaled(s.renderClear(tones(sp.ramp)), 1.5)));
}
console.log('written:', specs.length, 'creatures into', OUT);
