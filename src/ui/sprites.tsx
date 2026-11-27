import { useSyncExternalStore } from 'react';
import type { Species } from '../game/creatures';
import { CREATURE_FRAMES, creatureGrid, personSheet } from '../game/creatureArt';
import type { Look } from '../game/looks';
import { toDataUrl } from '../game/pixel';
import type { DecorKind } from '../game/zones';
import { propGrid } from './propArt';

const cache = new Map<string, string>();

/** One clock keeps every creature in step without a timer per sprite. */
let idleFrame = 0;
let idleTimer: ReturnType<typeof setInterval> | undefined;
const idleListeners = new Set<() => void>();

function subscribeIdle(cb: () => void): () => void {
  idleListeners.add(cb);
  if (!idleTimer) {
    idleTimer = setInterval(() => {
      idleFrame = (idleFrame + 1) % CREATURE_FRAMES;
      for (const listener of idleListeners) listener();
    }, 140);
  }
  return () => {
    idleListeners.delete(cb);
    if (idleListeners.size === 0 && idleTimer) {
      clearInterval(idleTimer);
      idleTimer = undefined;
    }
  };
}

function idleSnapshot(): number {
  return idleFrame;
}

function imageUrl(key: string, build: () => string): string {
  const hit = cache.get(key);
  if (hit) return hit;
  const made = build();
  cache.set(key, made);
  return made;
}

const DIR_ROW: Record<string, number> = { down: 0, up: 1, left: 2, right: 2 };

export function CreatureSprite({
  species,
  className,
  flip,
  frame,
}: {
  species: Species;
  className?: string;
  flip?: boolean;
  /** Override the shared idle clock for a deliberately frozen sprite. */
  frame?: number;
}) {
  const idle = useSyncExternalStore(subscribeIdle, idleSnapshot, idleSnapshot);
  const shown = frame ?? idle;
  const src = imageUrl(`c${species.id}:${shown}`, () => toDataUrl(creatureGrid(species, shown)));
  return (
    <img
      src={src}
      alt={species.name}
      className={`pixel ${className ?? ''}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      draggable={false}
    />
  );
}

/**
 * A 16x32 walker drawn from a 3x3 sheet (three directions, three frames).
 * `size` is the width in CSS pixels; height is twice that.
 */
export function PropSprite({ kind }: { kind: DecorKind }) {
  const src = imageUrl(`d${kind}`, () => toDataUrl(propGrid(kind)));
  return <img src={src} alt="" className="pixel prop-img" draggable={false} />;
}

export function PersonSprite({
  shirt = '#4a6fa5',
  hair = '#2f2a26',
  hat,
  skin,
  dir = 'down',
  frame = 0,
  size = 64,
  className,
}: {
  shirt?: string;
  hair?: string;
  hat?: string;
  skin?: string;
  dir?: 'up' | 'down' | 'left' | 'right';
  frame?: number;
  size?: number;
  className?: string;
}) {
  const look: Look = { label: 'p', shirt, hair, hat, skin };
  const src = imageUrl(`p${shirt}${hair}${hat ?? ''}${skin ?? ''}`, () => toDataUrl(personSheet(look)));
  const h = size * 2;
  const row = DIR_ROW[dir] ?? 0;
  return (
    <div
      className={`pixel walker ${className ?? ''}`}
      style={{
        width: size,
        height: h,
        backgroundImage: `url(${src})`,
        backgroundSize: `${size * 3}px ${h * 3}px`,
        backgroundPosition: `${-frame * size}px ${-row * h}px`,
        // The side sheet is drawn facing right; only left needs the mirror.
        transform: dir === 'left' ? 'scaleX(-1)' : undefined,
      }}
    />
  );
}
