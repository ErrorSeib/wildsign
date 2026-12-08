export type Pix = string | null;
export type Grid = Pix[][];

export function grid(w: number, h: number): Grid {
  const g: Grid = [];
  for (let y = 0; y < h; y++) g.push(new Array<Pix>(w).fill(null));
  return g;
}

export function put(g: Grid, x: number, y: number, c: Pix): void {
  const px = Math.round(x);
  const py = Math.round(y);
  if (py < 0 || py >= g.length) return;
  const row = g[py];
  if (px < 0 || px >= row.length) return;
  row[px] = c;
}

export function get(g: Grid, x: number, y: number): Pix {
  if (y < 0 || y >= g.length) return null;
  const row = g[y];
  if (x < 0 || x >= row.length) return null;
  return row[x];
}

export function rect(g: Grid, x: number, y: number, w: number, h: number, c: Pix): void {
  for (let iy = 0; iy < h; iy++) for (let ix = 0; ix < w; ix++) put(g, x + ix, y + iy, c);
}

export function ellipse(g: Grid, cx: number, cy: number, rx: number, ry: number, c: Pix): void {
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      const nx = (x + 0.5) / rx;
      const ny = (y + 0.5) / ry;
      if (nx * nx + ny * ny <= 1) put(g, cx + x, cy + y, c);
    }
  }
}

export function line(g: Grid, x0: number, y0: number, x1: number, y1: number, c: Pix): void {
  let ax = Math.round(x0);
  let ay = Math.round(y0);
  const bx = Math.round(x1);
  const by = Math.round(y1);
  const dx = Math.abs(bx - ax);
  const sx = ax < bx ? 1 : -1;
  const dy = -Math.abs(by - ay);
  const sy = ay < by ? 1 : -1;
  let err = dx + dy;
  for (let guard = 0; guard < 400; guard++) {
    put(g, ax, ay, c);
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ax += sx;
    }
    if (e2 <= dx) {
      err += dx;
      ay += sy;
    }
  }
}

export function thickLine(
  g: Grid,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  thickness: number,
  c: Pix,
): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  const off = Math.floor(thickness / 2);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    rect(g, x - off, y - off, thickness, thickness, c);
  }
}

export function poly(g: Grid, pts: [number, number][], c: Pix): void {
  const ys = pts.map((p) => p[1]);
  const minY = Math.floor(Math.min(...ys));
  const maxY = Math.ceil(Math.max(...ys));
  for (let y = minY; y <= maxY; y++) {
    const crossings: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        crossings.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
      }
    }
    crossings.sort((p, q) => p - q);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      for (let x = Math.round(crossings[i]); x <= Math.round(crossings[i + 1]); x++) {
        put(g, x, y, c);
      }
    }
  }
}

function parse(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${[[r, g, b].map((n) => clamp(n).toString(16).padStart(2, '0')).join('')]}`;
}

export function lighten(hex: string, amount: number): string {
  const [r, g, b] = parse(hex);
  return toHex(r + (255 - r) * amount, g + (255 - g) * amount, b + (255 - b) * amount);
}

export function darken(hex: string, amount: number): string {
  const [r, g, b] = parse(hex);
  return toHex(r * (1 - amount), g * (1 - amount), b * (1 - amount));
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

/** One-pixel rim light on exposed tops, one-pixel shade on exposed bottoms. */
export function shade(g: Grid, up = 0.22, down = 0.3): void {
  const h = g.length;
  const w = g[0].length;
  const src = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = src[y][x];
      if (!c) continue;
      const above = y > 0 ? src[y - 1][x] : null;
      const below = y < h - 1 ? src[y + 1][x] : null;
      if (!above) put(g, x, y, lighten(c, up));
      else if (!below) put(g, x, y, darken(c, down));
    }
  }
}

/** Adds a one-pixel dark rim around the silhouette. */
export function outline(g: Grid, color: string): Grid {
  const h = g.length;
  const w = g[0].length;
  const out = g.map((r) => r.slice());
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (g[y][x]) continue;
      const near =
        (x > 0 && g[y][x - 1]) ||
        (x < w - 1 && g[y][x + 1]) ||
        (y > 0 && g[y - 1][x]) ||
        (y < h - 1 && g[y + 1][x]);
      if (near) out[y][x] = color;
    }
  }
  return out;
}

export function blit(dst: Grid, src: Grid, ox: number, oy: number): void {
  for (let y = 0; y < src.length; y++) {
    for (let x = 0; x < src[y].length; x++) {
      const c = src[y][x];
      if (c) put(dst, ox + x, oy + y, c);
    }
  }
}

/** `#rrggbb` or `#rgb` to packed RGBA. Anything else is transparent. */
function rgbaOf(c: string): number {
  if (!c || c[0] !== '#') return 0;
  const hex = c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c;
  const n = Number.parseInt(hex.slice(1, 7), 16);
  if (Number.isNaN(n)) return 0;
  // Little-endian RGBA in a Uint32 view: 0xAABBGGRR.
  return ((255 << 24) | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
}

export function toDataUrl(g: Grid): string {
  const h = g.length;
  const w = g[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';
  /*
   * One `putImageData` rather than a `fillRect` per pixel.
   *
   * The old loop queued 9,216 draws for a 96x96 creature and left them for the
   * canvas to rasterise lazily at `toDataURL`, so the PNG readback was billed
   * 34 ms a sprite on the minimum-spec machine (13 sprites = 444 ms when a wild
   * battle opened). Writing the pixels into one buffer removes the per-pixel
   * draw calls entirely; the encode that remains is the same.
   */
  const data = new ImageData(w, h);
  const px = new Uint32Array(data.data.buffer);
  for (let y = 0; y < h; y++) {
    const row = g[y];
    const off = y * w;
    for (let x = 0; x < w; x++) {
      const c = row[x];
      if (c) px[off + x] = rgbaOf(c);
    }
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL('image/png');
}

export function toRuns(g: Grid): { x: number; y: number; w: number; c: string }[] {
  const runs: { x: number; y: number; w: number; c: string }[] = [];
  for (let y = 0; y < g.length; y++) {
    let x = 0;
    while (x < g[y].length) {
      const c = g[y][x];
      if (!c) {
        x += 1;
        continue;
      }
      let run = 1;
      while (x + run < g[y].length && g[y][x + run] === c) run += 1;
      runs.push({ x, y, w: run, c });
      x += run;
    }
  }
  return runs;
}
