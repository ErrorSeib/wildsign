import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import type { Species } from '../game/creatures';
import { CREATURE_FRAMES, creatureGrid, type CreatureMood } from '../game/creatureArt';
import { personSheet } from '../game/peopleArt';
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

/**
 * Park the shared clock on one frame. Used by the animation capture script so a
 * filmstrip shows frames 0..7 in order instead of whatever the interval happened to
 * land on; no game code calls it.
 */
export function setIdleFrame(frame: number): void {
  idleFrame = ((frame % CREATURE_FRAMES) + CREATURE_FRAMES) % CREATURE_FRAMES;
  for (const listener of idleListeners) listener();
}

function subscribeStatic(): () => void {
  return () => {};
}

function staticSnapshot(): number {
  return 0;
}

/**
 * Subscribe to the shared clock only while the sprite is on screen. The dex
 * mounts every guide entry at once; without this gate a full guide repaints
 * every card below the fold at seven frames a second.
 */
function useVisibleIdle(active: boolean): number {
  return useSyncExternalStore(
    active ? subscribeIdle : subscribeStatic,
    active ? idleSnapshot : staticSnapshot,
    active ? idleSnapshot : staticSnapshot,
  );
}

/** One observer serves every sprite, including the full field guide. */
const visibleCallbacks = new Map<Element, (visible: boolean) => void>();
let visibleObserver: IntersectionObserver | undefined;

function watchVisibility(el: Element, cb: (visible: boolean) => void): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    cb(true);
    return () => {};
  }
  if (!visibleObserver) {
    visibleObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visibleCallbacks.get(entry.target)?.(entry.isIntersecting);
      },
      { rootMargin: '0px' },
    );
  }
  visibleCallbacks.set(el, cb);
  visibleObserver.observe(el);
  return () => {
    visibleCallbacks.delete(el);
    visibleObserver?.unobserve(el);
    if (visibleCallbacks.size === 0) {
      visibleObserver?.disconnect();
      visibleObserver = undefined;
    }
  };
}

/** Tracks whether this sprite is inside the viewport (with a small margin). */
function useOnScreen<T extends Element>(): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return watchVisibility(el, setVisible);
  }, []);
  return [ref, visible];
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
  mood = 'idle',
}: {
  species: Species;
  className?: string;
  flip?: boolean;
  /** Override the shared idle clock for a deliberately frozen sprite. */
  frame?: number;
  /** `hurt` while the creature is struck, so the art can react to the beat. */
  mood?: CreatureMood;
}) {
  const [ref, visible] = useOnScreen<HTMLImageElement>();
  const idle = useVisibleIdle(visible && frame === undefined);
  const shown = frame ?? idle;
  const src = imageUrl(`c${species.id}:${shown}:${mood}`, () =>
    toDataUrl(creatureGrid(species, shown, mood)),
  );
  return (
    <img
      ref={ref}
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
  personKey,
  label,
}: {
  shirt?: string;
  hair?: string;
  hat?: string;
  skin?: string;
  dir?: 'up' | 'down' | 'left' | 'right';
  frame?: number;
  size?: number;
  className?: string;
  /** Pass 33 role key: `<zoneId>:<objectId>` or `look:<label>`. Art only. */
  personKey?: string;
  label?: string;
}) {
  const look: Look = { label: label ?? 'p', shirt, hair, hat, skin, key: personKey };
  const src = imageUrl(
    `p${personKey ?? ''}${shirt}${hair}${hat ?? ''}${skin ?? ''}`,
    () => toDataUrl(personSheet(look)),
  );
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
