import type { Species } from '../game/creatures';
import { creatureGrid, personSheet } from '../game/creatureArt';
import type { Look } from '../game/looks';
import { toDataUrl } from '../game/pixel';

const cache = new Map<string, string>();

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
  frame = 0,
}: {
  species: Species;
  className?: string;
  flip?: boolean;
  frame?: number;
}) {
  const src = imageUrl(`c${species.id}:${frame}`, () => toDataUrl(creatureGrid(species, frame)));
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
export function PersonSprite({
  shirt = '#4a6fa5',
  hair = '#2f2a26',
  hat,
  dir = 'down',
  frame = 0,
  size = 64,
  className,
}: {
  shirt?: string;
  hair?: string;
  hat?: string;
  dir?: 'up' | 'down' | 'left' | 'right';
  frame?: number;
  size?: number;
  className?: string;
}) {
  const look: Look = { label: 'p', shirt, hair, hat };
  const src = imageUrl(`p${shirt}${hair}${hat ?? ''}`, () => toDataUrl(personSheet(look)));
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
