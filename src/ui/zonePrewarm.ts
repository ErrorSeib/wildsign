import { ZONES } from '../game/zones';
import { prewarmLowPolyZone } from './lowPolyMap';
import { zoneMapImage } from './tiles';

/**
 * Bake zone boards that are about to scroll into view, one idle slice at a
 * time. A zone is only visible for a few tiles before its seam, which is far
 * less than the time the player spends in the zone before it; doing the canvas
 * work here means the entry frame paints a cached board instead of baking it.
 */
type IdleDeadline = { timeRemaining(): number };

function nextIdle(): Promise<void> {
  return new Promise((resolve) => {
    const ric = (globalThis as unknown as { requestIdleCallback?: (cb: (d: IdleDeadline) => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    if (typeof ric === 'function') ric(() => resolve(), { timeout: 220 });
    else setTimeout(resolve, 16);
  });
}

const queue: string[] = [];
const queued = new Set<string>();
const done = new Set<string>();
let running = false;

async function pump(): Promise<void> {
  if (running) return;
  running = true;
  try {
    while (queue.length) {
      const id = queue.shift()!;
      queued.delete(id);
      if (done.has(id)) continue;
      const zone = ZONES[id];
      if (!zone) continue;
      if (zone.world) {
        await prewarmLowPolyZone(zone, nextIdle);
      } else {
        // Interior boards are small (11–15 tiles wide); one idle slot covers one.
        await nextIdle();
        zoneMapImage(zone);
      }
      done.add(id);
    }
  } finally {
    running = false;
  }
}

/**
 * Warm the zones whose boards can scroll into the camera while the player is
 * in `zoneId`: the current board (for the title/new-game warm-up), its outdoor
 * neighbours and the rooms behind its doors. Adjacent seams come first.
 */
export function prewarmAround(zoneId: string): void {
  const centre = ZONES[zoneId];
  if (!centre) return;
  const ids: string[] = [];
  if (centre.world) {
    const x = centre.world.x;
    const y = centre.world.y;
    const w = centre.tiles[0].length;
    const h = centre.tiles.length;
    const padX = 20;
    const padY = 18;
    const near: { id: string; gap: number }[] = [];
    for (const z of Object.values(ZONES)) {
      if (z.id === zoneId) continue;
      if (!z.world) {
        if ((centre.warps ?? []).some((warp) => warp.to === z.id)) near.push({ id: z.id, gap: 0 });
        continue;
      }
      const gx = Math.max(z.world.x - (x + w), x - (z.world.x + z.tiles[0].length));
      const gy = Math.max(z.world.y - (y + h), y - (z.world.y + z.tiles.length));
      if (gx <= padX && gy <= padY) near.push({ id: z.id, gap: Math.max(gx, gy) });
    }
    near.sort((a, b) => a.gap - b.gap);
    ids.push(zoneId, ...near.map((n) => n.id));
  } else {
    ids.push(zoneId);
  }
  // New neighbours jump the queue ahead of stale outer zones.
  for (let i = ids.length - 1; i >= 0; i--) {
    const id = ids[i];
    if (done.has(id) || queued.has(id)) continue;
    queue.unshift(id);
    queued.add(id);
  }
  void pump();
}
