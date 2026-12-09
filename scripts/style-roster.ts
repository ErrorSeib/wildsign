/**
 * Roster style pass for 0.76.82. Ten creatures at 64x64 in style A (cute chibi proportions) with the pose
 * vocabulary of style B, following docs/art/style.md: pose, silhouette, light, ink, face, detail.
 *
 * A test tool. It does not touch the game's creature art or any game data.
 *
 *   npx tsx scripts/style-roster.ts
 */
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

const W = 64;
const H = 64;
const OUT = 'C:/work/wildsign-review/style-0.76.82';

// ---------------------------------------------------------------- png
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

// ---------------------------------------------------------------- palette
interface Ramp {
  rim: string;
  lit: string;
  mid: string;
  core: string;
  deep: string;
  ink: string;
  accent: string;
  accentDark: string;
}

const RAMP: Record<string, Ramp> = {
  verdant: { rim: '#e8f9c0', lit: '#a7d96a', mid: '#77b24a', core: '#4f8a38', deep: '#2f5c2a', ink: '#16301c', accent: '#f2e07a', accentDark: '#8a7a2e' },
  ember: { rim: '#ffe3a8', lit: '#ffb64a', mid: '#e8802e', core: '#b8541f', deep: '#7a3414', ink: '#2a1208', accent: '#ffe066', accentDark: '#8a5410' },
  tide: { rim: '#d8f6ff', lit: '#8ad4ef', mid: '#4fa8d8', core: '#2f7aa8', deep: '#1d4f74', ink: '#0c2434', accent: '#f2f7c0', accentDark: '#5a7a3a' },
  gale: { rim: '#f0f2ff', lit: '#c8d2f2', mid: '#97a6d8', core: '#6a78b0', deep: '#454e80', ink: '#1a1e3a', accent: '#ffd45e', accentDark: '#8a6a1e' },
  stone: { rim: '#efe6d8', lit: '#c8b8a0', mid: '#9a8a72', core: '#6e6152', deep: '#4a4038', ink: '#241f1a', accent: '#e8c860', accentDark: '#7a6220' },
  moss: { rim: '#e4f6c8', lit: '#b6cf7a', mid: '#86a452', core: '#5c7a38', deep: '#3c5426', ink: '#1e2c18', accent: '#f0d060', accentDark: '#7a6420' },
  gloom: { rim: '#e6dcf2', lit: '#b9a6d0', mid: '#8a76a8', core: '#5f4f7a', deep: '#3e3352', ink: '#1a1424', accent: '#f0d8ff', accentDark: '#6a5480' },
  volt: { rim: '#fff6c0', lit: '#ffe066', mid: '#e8b82e', core: '#b8841a', deep: '#7a5410', ink: '#2a2008', accent: '#fff0a0', accentDark: '#8a6a10' },
};

const FACE = { white: '#fbfdf6', pupil: '#14181a', tongue: '#e0707a', mouth: '#3a1014', cheek: '#ef9a8a' };

// ---------------------------------------------------------------- canvas
type Pt = [number, number];

class Cv {
  seamColour = '#3a2a24';
  mask = new Uint8Array(W * H);
  tone = new Uint8Array(W * H); // 0 none, 1 rim, 2 lit, 3 mid, 4 core, 5 deep, 6 ink, 7 feature
  colours: (string | null)[] = new Array(W * H).fill(null);

  idx(x: number, y: number): number {
    return y * W + x;
  }

  solid(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < W && y < H && this.mask[y * W + x] === 1;
  }

  put(x: number, y: number, c: string): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    this.colours[this.idx(xi, yi)] = c;
    this.tone[this.idx(xi, yi)] = 7;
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
        const t = (y + 0.5 - a[1]) / (b[1] - a[1]);
        xs.push(a[0] + (b[0] - a[0]) * t);
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue;
          this.mask[this.idx(x, y)] = 1;
        }
      }
    }
  }

  oval(cx: number, cy: number, rx: number, ry: number): void {
    const pts: Pt[] = [];
    for (let a = 0; a < 26; a++) {
      const ang = (a / 26) * Math.PI * 2;
      pts.push([cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry]);
    }
    this.poly(pts);
  }

  limb(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const r = (w0 + (w1 - w0) * t) / 2;
      this.oval(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r);
    }
  }

  /** Shade by distance inside the form, biased to a light from the upper left. */
  light(r: Ramp): void {
    const dl = new Uint8Array(W * H);
    const ds = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!this.solid(x, y)) continue;
        let a = 0;
        while (a < 9 && this.solid(x - a - 1, y - a - 1)) a++;
        dl[this.idx(x, y)] = a;
        let b = 0;
        while (b < 9 && this.solid(x + b + 1, y + b + 1)) b++;
        ds[this.idx(x, y)] = b;
      }
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = this.idx(x, y);
        if (!this.solid(x, y)) continue;
        const up = dl[i];
        const dn = ds[i];
        let tone = 3;
        if (up === 0 && dn >= 4) tone = 1;
        else if (dn === 0) tone = 5;
        else if (up <= 1 && dn >= 5) tone = 2;
        else if (dn <= 1 && up >= 4) tone = 4;
        else if (dn <= 2 && up >= 5) tone = 4;
        this.tone[i] = tone;
      }
    }
  }

  /** The outline: 1px toward the light, 2px away, broken once on the lit side. */
  ink(r: Ramp, breakAt: Pt = [-99, -99]): void {
    const copy = this.mask.slice();
    const solid = (x: number, y: number): boolean =>
      x >= 0 && y >= 0 && x < W && y < H && copy[y * W + x] === 1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!solid(x, y)) continue;
        const up = !solid(x, y - 1);
        const down = !solid(x, y + 1);
        const left = !solid(x - 1, y);
        const right = !solid(x + 1, y);
        if (!up && !down && !left && !right) continue;
        const broken = Math.abs(x - breakAt[0]) <= 1 && Math.abs(y - breakAt[1]) <= 1;
        if (broken) continue;
        const away = down || right;
        if (away) {
          if (down) this.over(x, y + 1, r.ink);
          if (right) this.over(x + 1, y, r.ink);
          if (down && right) this.over(x + 1, y + 1, r.ink);
        } else {
          this.over(x, y, r.ink);
        }
      }
    }
  }

  over(x: number, y: number, c: string): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    this.colours[this.idx(xi, yi)] = c;
    this.tone[this.idx(xi, yi)] = 6;
  }

  /** A hand-placed 1px ink line, to separate a head from a body or a near limb from the trunk. */
  seam(pts: Pt[]): void {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + ((x1 - x0) * k) / n);
        const y = Math.round(y0 + ((y1 - y0) * k) / n);
        if (this.solid(x, y)) this.over(x, y, this.seamColour);
      }
    }
  }

  render(r: Ramp, toneMap: Record<number, string>): Uint8Array {
    const px = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = this.idx(x, y);
        const o = i * 4;
        const c = this.colours[i] ?? toneMap[this.tone[i]] ?? null;
        if (!c) {
          // a warm grey backdrop, so the sprite is judged on its own edge
          px[o] = 132;
          px[o + 1] = 138;
          px[o + 2] = 128;
          px[o + 3] = 255;
          continue;
        }
        const [rr, gg, bb] = hex(c);
        px[o] = rr;
        px[o + 1] = gg;
        px[o + 2] = bb;
        px[o + 3] = 255;
      }
    }
    return px;
  }

  /** Same as render, but the background is transparent, for the in-world proof. */
  renderClear(r: Ramp, toneMap: Record<number, string>): Uint8Array {
    const px = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) {
      const o = i * 4;
      const c = this.colours[i] ?? toneMap[this.tone[i]] ?? null;
      if (!c) continue;
      const [rr, gg, bb] = hex(c);
      px[o] = rr;
      px[o + 1] = gg;
      px[o + 2] = bb;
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

// ---------------------------------------------------------------- shared parts
interface FaceSpec {
  near: [number, number, number, number]; // x, y, rx, ry
  far: [number, number, number, number];
  look: number; // -1 left, 0 at you, 1 right
  mouth: 'open' | 'smile' | 'smirk' | 'o' | 'grin' | 'flat';
  mouthAt: [number, number];
  tooth?: boolean;
  cheek?: [number, number][] | null;
}

function drawFace(s: Cv, f: FaceSpec, r: Ramp): void {
  const eye = ([cx, cy, rx, ry]: [number, number, number, number], far: boolean): void => {
    s.oval(cx, cy, rx, ry);
    for (let y = Math.round(cy - ry); y <= Math.round(cy + ry); y++) {
      for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
        if ((x - cx) ** 2 / rx ** 2 + (y - cy) ** 2 / ry ** 2 <= 1) s.put(x, y, FACE.white);
      }
    }
    // iris sits low, two tones
    const irx = rx - 0.6;
    const iry = ry - 0.7;
    const icx = cx + f.look * 0.8;
    const icy = cy + 0.8;
    for (let y = Math.round(icy - iry); y <= Math.round(icy + iry); y++) {
      for (let x = Math.round(icx - irx); x <= Math.round(icx + irx); x++) {
        const d = (x - icx) ** 2 / irx ** 2 + (y - icy) ** 2 / iry ** 2;
        if (d <= 1) s.put(x, y, d < 0.45 ? (far ? r.core : r.ink) : r.deep);
      }
    }
    // pupil
    for (let y = -1; y <= 0; y++) {
      for (let x = 0; x <= 0; x++) s.put(icx + x + f.look * 0.4, icy + y + 0.6, FACE.pupil);
    }
    // one bright highlight, one faint lower glint
    s.put(icx - 1.4, icy - 1.4, FACE.white);
    s.put(icx + 1, icy + ry - 1.2, '#a9c6d6');
    // upper lid, over the iris only
    for (let x = Math.round(cx - rx + 1); x <= Math.round(cx + rx - 1); x++) {
      s.put(x, cy - ry + 0.4, r.ink);
    }
  };
  eye(f.near, false);
  eye(f.far, true);
  const [mx, my] = f.mouthAt;
  if (f.mouth === 'open') {
    s.oval(mx, my, 4.2, 3);
    for (let y = my - 3; y <= my + 3; y++)
      for (let x = mx - 4; x <= mx + 4; x++) if ((x - mx) ** 2 / 16 + (y - my) ** 2 / 9 <= 1) s.put(x, y, FACE.mouth);
    s.oval(mx, my + 1.4, 2.4, 1.2);
    for (let x = mx - 2; x <= mx + 2; x++) s.put(x, my + 1.4, FACE.tongue);
    s.put(mx - 4, my - 3, r.ink);
    s.put(mx + 4, my - 3, r.ink);
  } else if (f.mouth === 'grin') {
    for (let x = mx - 3; x <= mx + 3; x++) s.put(x, my + Math.round(Math.sin((x - mx) * 0.6) * 1.4), FACE.mouth);
    s.put(mx - 2, my + 2, FACE.white);
    s.put(mx + 1, my + 2, FACE.white);
    if (f.tooth) s.put(mx + 3, my, FACE.white);
  } else if (f.mouth === 'smile') {
    for (let x = mx - 3; x <= mx + 3; x++) s.put(x, my + (x === mx - 3 || x === mx + 3 ? -1 : 0), r.ink);
  } else if (f.mouth === 'smirk') {
    for (let x = mx - 2; x <= mx + 3; x++) s.put(x, my + (x > mx ? -1 : 0), r.ink);
  } else if (f.mouth === 'o') {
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
  // one deep shadow, wider than the feet, under the form
  for (let y = 56; y <= 58; y++) {
    for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
      const d = (x - cx) ** 2 / rx ** 2 + (y - 57) ** 2 / 2.2;
      if (d <= 1) s.over(x, y, d < 0.35 ? '#20241f' : '#3b413a');
    }
  }
}

function finish(s: Cv, r: Ramp, breakAt: Pt, t: number, cx: number, sw: number, face: FaceSpec): void {
  s.seamColour = r.core;
  s.light(r);
  s.ink(r, breakAt);
  contactShadow(s, cx, sw);
  drawFace(s, face, r);
}

// ---------------------------------------------------------------- scale and write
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

const tones = (r: Ramp): Record<number, string> => ({
  1: r.rim,
  2: r.lit,
  3: r.mid,
  4: r.core,
  5: r.deep,
  6: r.ink,
});

// ================================================================ THE TEN
type Build = { name: string; ramp: Ramp; draw: (s: Cv) => void; t: number; cx: number; sw: number; breakAt: Pt };

const ten: Build[] = [];

// 1. SPRIGLET — verdant sprout, front three-quarter, one foot forward, big open smile.
ten.push({
  name: 'spriglet',
  ramp: RAMP.verdant,
  t: 45,
  cx: 32,
  sw: 15,
  breakAt: [19, 22],
  draw: (s) => {
    s.oval(32, 45, 11, 8); // body
    s.seam([[21, 38], [26, 39.5], [32, 40], [38, 39.5], [43, 38]]);
    s.limb(29, 49, 27, 54, 5, 5); // far leg
    s.oval(25, 55, 6, 2.8);
    s.limb(37, 48, 40, 54, 6, 5.5); // near leg
    s.oval(42, 55, 6.5, 3);
    s.oval(30, 26, 14, 13); // head
    s.oval(42, 31, 5.5, 4.5); // cheek puff
    s.limb(31, 14, 33, 8, 2, 1.5); // stem
    s.poly([[33, 9], [43, 3], [40, 12]]); // leaf A
    s.poly([[31, 8], [21, 5], [25, 13]]); // leaf B
  },
});

// 2. EMBERLING — ember coal on four stub legs, mid-step, tail flame, grin.
ten.push({
  name: 'emberling',
  ramp: RAMP.ember,
  t: 48,
  cx: 32,
  sw: 14,
  breakAt: [22, 30],
  draw: (s) => {
    s.oval(32, 45, 11, 8);
    s.seam([[21, 37], [27, 39], [33, 39.5], [39, 38]]);
    s.limb(26, 50, 22, 54, 5.5, 4.5);
    s.oval(20, 55, 6, 2.6);
    s.limb(39, 51, 45, 54, 6, 5);
    s.oval(46, 55, 6.5, 2.8);
    s.oval(30, 31, 12, 9); // head, low and wide, turned
    // tail flame behind
    s.poly([[24, 42], [16, 38], [18, 32], [24, 36]]);
    s.poly([[18, 34], [14, 26], [21, 31]]);
  },
});

// 3. FINLET — tide runner leaning forward, crest fin, big smile.
ten.push({
  name: 'finlet',
  ramp: RAMP.tide,
  t: 44,
  cx: 31,
  sw: 15,
  breakAt: [20, 30],
  draw: (s) => {
    s.poly([[23, 40], [42, 36], [47, 48], [27, 51]]); // body, leaning
    s.seam([[25, 38], [31, 39], [38, 37]]);
    s.limb(26, 48, 21, 54, 5.5, 4.5);
    s.oval(20, 55, 6, 2.6);
    s.limb(42, 47, 48, 52, 6, 5);
    s.oval(50, 54, 6, 2.6);
    s.oval(34, 26, 12, 11); // head
    s.poly([[34, 16], [36, 6], [42, 14]]); // crest fin
    s.poly([[30, 17], [26, 8], [34, 14]]);
    s.poly([[24, 38], [17, 33], [22, 43]]); // tail fin
  },
});

// 4. FLUFFIN — fluffy gale bird, wings out, head turned, chirp.
ten.push({
  name: 'fluffin',
  ramp: RAMP.gale,
  t: 40,
  cx: 32,
  sw: 15,
  breakAt: [26, 18],
  draw: (s) => {
    s.oval(32, 43, 13, 9); // body
    s.seam([[20, 36], [26, 38], [33, 38]]);
    s.poly([[22, 36], [10, 28], [14, 44], [22, 44]]); // far wing
    s.poly([[42, 36], [54, 26], [52, 44], [42, 44]]); // near wing
    s.limb(29, 50, 27, 54, 5, 4.5);
    s.limb(36, 50, 38, 54, 5, 4.5);
    s.oval(26, 55, 5, 2.4);
    s.oval(40, 55, 5, 2.4);
    s.oval(30, 26, 11, 10); // head
    s.poly([[40, 24], [47, 26], [40, 29]]); // beak
  },
});

// 5. MOSSIP — moss blob sitting, drooping, sleepy smile.
ten.push({
  name: 'mossip',
  ramp: RAMP.moss,
  t: 48,
  cx: 32,
  sw: 15,
  breakAt: [22, 26],
  draw: (s) => {
    s.oval(31, 43, 15, 12); // low wide body
    s.seam([[19, 35], [26, 37], [34, 37], [41, 35]]);
    s.oval(26, 53, 6, 3); // foot
    s.oval(39, 53, 6, 3);
    s.oval(30, 28, 11, 10); // head sunk into the body
    s.poly([[20, 22], [14, 16], [24, 18]]); // moss tuft
    s.poly([[40, 20], [46, 14], [44, 24]]);
  },
});

// 6. CREEPCAP — mushroom cap tilted, one eye wide, smirk.
ten.push({
  name: 'creepcap',
  ramp: RAMP.moss,
  t: 46,
  cx: 32,
  sw: 13,
  breakAt: [24, 20],
  draw: (s) => {
    s.oval(32, 46, 10, 7); // stalk base
    s.oval(40, 54, 5, 2.4);
    s.oval(24, 54, 4.5, 2.2);
    s.poly([[14, 34], [20, 20], [40, 16], [50, 28], [44, 36], [20, 38]]); // cap, tilted
    s.oval(30, 30, 8, 7); // face tucked under the cap
  },
});

// 7. CHIRPET — small bird hopping, beak open, wings back.
ten.push({
  name: 'chirpet',
  ramp: RAMP.gale,
  t: 42,
  cx: 30,
  sw: 12,
  breakAt: [24, 20],
  draw: (s) => {
    s.oval(30, 43, 10, 9);
    s.seam([[21, 36], [25, 38], [30, 38]]);
    s.poly([[22, 38], [12, 34], [18, 46]]); // wing back
    s.limb(27, 50, 25, 54, 4.5, 4);
    s.oval(24, 55, 3.5, 2);
    s.limb(34, 50, 36, 54, 4.5, 4); // lifted foot
    s.oval(29, 27, 10, 9);
    s.poly([[38, 24], [45, 25], [39, 28]]);
    s.poly([[38, 28], [44, 30], [38, 30]]);
  },
});

// 8. PEBBLIT — stone lump stomping, grumpy.
ten.push({
  name: 'pebblit',
  ramp: RAMP.stone,
  t: 46,
  cx: 32,
  sw: 14,
  breakAt: [20, 28],
  draw: (s) => {
    s.poly([[20, 34], [30, 26], [44, 30], [46, 46], [26, 50]]); // rock body
    s.limb(25, 48, 21, 54, 6, 5);
    s.oval(20, 55, 5, 2.4);
    s.limb(40, 47, 43, 54, 6, 5);
    s.oval(44, 55, 6.5, 2.8);
    s.oval(35, 34, 8, 7); // face boss
    s.poly([[30, 24], [34, 18], [38, 24]]); // crest of stone
  },
});

// 9. ZAPLET — volt bug, leaning, sparking.
ten.push({
  name: 'zaplet',
  ramp: RAMP.volt,
  t: 44,
  cx: 31,
  sw: 13,
  breakAt: [22, 26],
  draw: (s) => {
    s.oval(31, 43, 12, 9);
    s.seam([[20, 36], [26, 38], [34, 38]]);
    for (let i = 0; i < 3; i++) s.limb(26 + i * 5, 47, 22 + i * 6, 55, 2.5, 2);
    s.oval(30, 27, 10, 9); // head
    s.poly([[20, 22], [12, 16], [22, 18]]); // antenna
    s.poly([[40, 21], [48, 15], [44, 24]]);
    s.poly([[42, 38], [52, 34], [48, 44], [40, 44]]); // wing case
  },
});

// 10. BUBBLIT — tide bubble floating, mouth O, curious.
ten.push({
  name: 'bubblit',
  ramp: RAMP.tide,
  t: 42,
  cx: 32,
  sw: 12,
  breakAt: [22, 24],
  draw: (s) => {
    s.oval(32, 36, 13, 12); // round body, up off the ground
    s.seam([[21, 30], [26, 32], [33, 32]]);
    s.oval(24, 47, 4, 3); // small feet
    s.oval(40, 47, 4, 3);
    s.oval(31, 30, 9, 8); // face patch
    s.poly([[34, 20], [38, 12], [42, 20]]); // bubble crest
  },
});

// ================================================================ faces
const FACES: Record<string, FaceSpec> = {
  spriglet: { near: [24, 29, 3.1, 3.7], far: [36, 29.5, 2.3, 2.8], look: 0, mouth: 'open', mouthAt: [31, 36], cheek: [[18, 33], [20, 33]] },
  emberling: { near: [25, 32, 3.0, 3.4], far: [35, 32.5, 2.2, 2.6], look: 1, mouth: 'grin', mouthAt: [31, 38], tooth: true },
  finlet: { near: [29, 27, 3.0, 3.6], far: [38, 28, 2.2, 2.6], look: 1, mouth: 'open', mouthAt: [35, 33], cheek: [[25, 31], [27, 31]] },
  fluffin: { near: [26, 27, 3.0, 3.4], far: [34, 27.5, 2.2, 2.6], look: -1, mouth: 'o', mouthAt: [38, 30] },
  mossip: { near: [26, 29, 2.9, 3.1], far: [34, 29.5, 2.1, 2.5], look: 0, mouth: 'smile', mouthAt: [30, 34] },
  creepcap: { near: [27, 31, 3.6, 4], far: [35, 31.5, 2.2, 2.6], look: 1, mouth: 'smirk', mouthAt: [31, 36] },
  chirpet: { near: [26, 28, 3.0, 3.4], far: [33, 28.5, 2.1, 2.5], look: 1, mouth: 'open', mouthAt: [37, 29] },
  pebblit: { near: [33, 34, 2.9, 3.1], far: [39, 34.5, 2.1, 2.3], look: 1, mouth: 'flat', mouthAt: [36, 39] },
  zaplet: { near: [26, 28, 3.6, 3.8], far: [35, 28.5, 2.2, 2.6], look: 0, mouth: 'grin', mouthAt: [31, 33], tooth: true },
  bubblit: { near: [28, 31, 3.0, 3.4], far: [36, 31.5, 2.2, 2.6], look: 0, mouth: 'o', mouthAt: [32, 37] },
};

mkdirSync(OUT, { recursive: true });
for (const b of ten) {
  const s = new Cv();
  b.draw(s);
  finish(s, b.ramp, b.breakAt, b.t, b.cx, b.sw, FACES[b.name]);
  const base = s.render(b.ramp, tones(b.ramp));
  for (const k of [1, 2, 4]) writeFileSync(`${OUT}/${b.name}-x${k}.png`, png(W * k, H * k, scaled(base, k)));
  writeFileSync(`${OUT}/${b.name}-silhouette-x4.png`, png(W * 4, H * 4, scaled(s.maskBuffer(b.ramp.mid), 4)));
  writeFileSync(`${OUT}/${b.name}-x1.5-clear.png`, png(96, 96, scaled(s.renderClear(b.ramp, tones(b.ramp)), 1.5)));
}
console.log('ten written:', OUT);
