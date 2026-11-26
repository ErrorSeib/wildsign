import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { displayName, speciesOf, statsOf } from '../game/creature';
import { prefs } from '../game/prefs';
import { game } from '../game/store';
import { TYPE_STYLE } from '../game/types';
import { LOOKS } from '../game/looks';
import { ZONES, tileAt } from '../game/zones';
import type { Zone } from '../game/zones';
import { speciesByName } from '../game/creatures';
import { CreatureSprite, PersonSprite } from './sprites';
import { TILE_ANIM, TILE_EDGED, tileImage, tileStrip } from './tiles';

/** A 4x scale of a 320x180 widescreen screen: 20 x 11.25 tiles of 16px. */
const TILE = 64;
const VIEW_W = 20;
const VIEW_H = 11;

type Dir4 = 'up' | 'down' | 'left' | 'right';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Outdoor zones sit in one shared tile grid, so they can be drawn together. */
const WORLD_ZONES: Zone[] = Object.values(ZONES).filter((z) => z.world);

function useWalk(posKey: string, running: boolean): number {
  const [step, setStep] = useState(0);
  const prev = useRef(posKey);
  useEffect(() => {
    if (prev.current === posKey) return;
    prev.current = posKey;
    setStep((s) => (s === 1 ? 2 : 1));
    const t = setTimeout(() => setStep(0), running ? 112 : 220);
    return () => clearTimeout(t);
  }, [posKey, running]);
  return step;
}

/**
 * Camera in world tiles. Outdoors it is free to travel across a boundary, but
 * only as far as the zones that actually cover the visible band can fill it —
 * that is what stops the pan from revealing empty grid past the map edge.
 */
function cameraFor(zone: Zone, px: number, py: number): { camX: number; camY: number } {
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  if (!zone.world) {
    return {
      camX: clamp(px - Math.floor(VIEW_W / 2), 0, Math.max(0, cols - VIEW_W)),
      camY: clamp(py - Math.floor(VIEW_H / 2), 0, Math.max(0, rows - VIEW_H)),
    };
  }

  const x0 = zone.world.x;
  const y0 = zone.world.y;
  const own = (lo: number, hi: number) => ({ lo, hi });
  const spanX = (z: Zone) => own(z.world!.x, z.world!.x + z.tiles[0].length);
  const spanY = (z: Zone) => own(z.world!.y, z.world!.y + z.tiles.length);

  /** Zones overlapping a band, and whether together they fill all of it. */
  const band = (span: (z: Zone) => { lo: number; hi: number }, lo: number, hi: number) => {
    const hits = WORLD_ZONES.filter((z) => {
      const s = span(z);
      return s.lo < hi && s.hi > lo;
    });
    const edges = hits.map(span).sort((a, b) => a.lo - b.lo);
    let reach = lo;
    for (const e of edges) {
      if (e.lo > reach) break;
      reach = Math.max(reach, e.hi);
    }
    return { hits, covered: reach >= hi };
  };

  // The frame is 720 tall but the viewport inside its border is 712, which is
  // less than eleven 64px tiles. Clamping to a whole tile would leave a sliver
  // of background at a map edge, so the bounds keep one spare tile.
  const limits = (spans: { lo: number; hi: number }[], size: number) => {
    const lo = Math.min(...spans.map((s) => s.lo));
    const hi = Math.max(...spans.map((s) => s.hi));
    return { lo, hi: Math.max(lo, hi - size - 1) };
  };

  const centreX = x0 + px - Math.floor(VIEW_W / 2);
  const centreY = y0 + py - Math.floor(VIEW_H / 2);

  // Settle the camera against the zones that actually fill the view, so a pan
  // across a seam never has to snap back inside a single zone's rectangle.
  let camY = clamp(centreY, y0, Math.max(y0, y0 + rows - VIEW_H - 1));
  let camX = clamp(centreX, x0, Math.max(x0, x0 + cols - VIEW_W - 1));
  for (let i = 0; i < 3; i++) {
    // Only zones that also cover the other axis may widen the range: two zones
    // sharing an x range but not a y range must not let the camera drift into
    // the empty band between them.
    const across = band(spanX, camX, camX + VIEW_W);
    if (across.covered) {
      const over = across.hits.filter((z) => {
        const s = spanY(z);
        return s.lo < camY + VIEW_H && s.hi > camY;
      });
      if (over.length) {
        const l = limits(over.map(spanY), VIEW_H);
        camY = clamp(centreY, l.lo, l.hi);
      }
    }
    const down = band(spanY, camY, camY + VIEW_H);
    if (down.covered) {
      const over = down.hits.filter((z) => {
        const s = spanX(z);
        return s.lo < camX + VIEW_W && s.hi > camX;
      });
      if (over.length) {
        const l = limits(over.map(spanX), VIEW_W);
        camX = clamp(centreX, l.lo, l.hi);
      }
    }
  }
  return { camX, camY };
}

export function WorldView({ running = false }: { running?: boolean }) {
  const zone = game.zone();
  const { camX, camY } = cameraFor(zone, game.player.x, game.player.y);
  const sigils = game.sigilCount();

  const p = useSyncExternalStore(prefs.subscribe, prefs.get);
  const muted = !p.music && !p.effects;
  const [idle, setIdle] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setIdle((f) => (f ? 0 : 1)), 760);
    return () => window.clearInterval(t);
  }, []);
  const facing = ((game.player as unknown as { dir?: Dir4 }).dir ?? 'down') as Dir4;
  const posKey = `${game.player.x}:${game.player.y}`;
  const step = useWalk(posKey, running);

  // Walking through tall grass kicks up a little burst of leaves.
  const [rustle, setRustle] = useState<{ x: number; y: number; key: string } | null>(null);
  const wasAt = useRef(posKey);
  useEffect(() => {
    if (wasAt.current === posKey) return;
    wasAt.current = posKey;
    if (tileAt(zone, game.player.x, game.player.y) !== 'g') return;
    setRustle({ x: game.player.x, y: game.player.y, key: posKey });
    const t = window.setTimeout(() => setRustle(null), 380);
    return () => window.clearTimeout(t);
  }, [posKey, zone]);
  const look = LOOKS[game.s.look] ?? LOOKS[0];

  // Every outdoor zone the camera can see; an interior is always alone.
  const layers = zone.world
    ? WORLD_ZONES.filter((z) => {
        const wx = z.world!.x;
        const wy = z.world!.y;
        return (
          wx + z.tiles[0].length > camX &&
          wx < camX + VIEW_W &&
          wy + z.tiles.length > camY &&
          wy < camY + VIEW_H
        );
      })
    : [zone];

  const tilesOf = (layer: Zone, ox: number, oy: number): ReactNode[] =>
    layer.tiles.flatMap((row, y) =>
      row.split('').map((ch, x) => {
        const roof = ch === 'H' && tileAt(layer, x, y - 1) !== 'H';
        const midWall =
          ch === 'H' && tileAt(layer, x, y - 1) === 'H' && tileAt(layer, x, y + 1) === 'H';
        // 0-2 seed the tile's speckle. Walls reserve 3 for the lit window.
        const variant = midWall ? 3 : (x * 7 + y * 13) % 3;
        const edges = TILE_EDGED.has(ch)
          ? (tileAt(layer, x, y - 1) !== ch ? 1 : 0) |
            (tileAt(layer, x + 1, y) !== ch ? 2 : 0) |
            (tileAt(layer, x, y + 1) !== ch ? 4 : 0) |
            (tileAt(layer, x - 1, y) !== ch ? 8 : 0)
          : 0;
        const loop = TILE_ANIM[ch];
        const moving = loop !== undefined;
        const image = moving
          ? tileStrip(layer.id, ch, layer.palette, variant, roof, edges, 3)
          : tileImage(layer.id, ch, layer.palette, variant, roof, edges);
        const style = {
          left: (ox + x) * TILE,
          top: (oy + y) * TILE,
          backgroundImage: `url(${image})`,
          ...(moving
            ? {
                '--dur': `${loop}ms`,
                '--delay': `-${(x * 137 + y * 89) % 1700}ms`,
              }
            : {}),
        } as CSSProperties;
        return <div key={`${x}-${y}`} className={moving ? 'tile anim' : 'tile'} style={style} />;
      }),
    );

  const objectsOf = (layer: Zone): ReactNode =>
    layer.objects
      .filter((o) => {
        if (o.kind === 'item' && game.s.flags[`item_${layer.id}_${o.id}`]) return false;
        if (o.species && game.s.caught.includes(speciesByName(o.species).id)) return false;
        return true;
      })
      .map((o) => {
        const left = o.x * TILE;
        const top = o.y * TILE;
        const z = 20 + o.y;
        if (o.kind === 'item') {
          return (
            <div key={o.id} className="sparkle" style={{ left, top, zIndex: z }}>
              ✦
            </div>
          );
        }
        if (o.sprite === 'stone') {
          return (
            <div
              key={o.id}
              className="cairn-obj"
              style={{ left, top: top - TILE * 0.7, zIndex: z }}
            >
              <span className="cairn-stone c" />
              <span className="cairn-stone b" />
              <span className="cairn-stone a" />
              <span className="cairn-hollows" />
            </div>
          );
        }
        if (o.species) {
          return (
            <div
              key={o.id}
              className="entity roamer"
              style={{ left, top: top - TILE, zIndex: z }}
              title={o.name}
            >
              <CreatureSprite
                species={speciesByName(o.species)}
                className="roamer-sprite"
                frame={idle}
              />
            </div>
          );
        }
        if (o.kind === 'sign') {
          return (
            <div key={o.id} className="signpost" style={{ left, top, zIndex: z }}>
              <span className="post" />
              <span className="board" />
            </div>
          );
        }
        return (
          <div key={o.id} className="entity" style={{ left, top: top - TILE, zIndex: z }}>
            <PersonSprite
              shirt={o.color}
              hair={o.hair}
              dir={((o as { dir?: string }).dir as Dir4) ?? 'down'}
              size={TILE}
            />
            {o.kind === 'trainer' ? <span className="trainer-mark">!</span> : null}
          </div>
        );
      });

  return (
    <div className={`world-screen ${running ? 'running' : ''}`}>
      <div className="map-viewport">
        {layers.map((layer) => {
          const cols = layer.tiles[0].length;
          const rows = layer.tiles.length;
          const here = layer.id === zone.id;
          const ox = (layer.world?.x ?? 0) - camX;
          const oy = (layer.world?.y ?? 0) - camY;
          const padX = layer.world ? 0 : Math.max(0, (VIEW_W - cols) * TILE) / 2;
          const padY = layer.world ? 0 : Math.max(0, (VIEW_H - rows) * TILE) / 2;
          return (
            <div
              key={layer.id}
              className={layer.world ? 'map world' : 'map'}
              style={{
                width: cols * TILE,
                height: rows * TILE,
                left: padX + ox * TILE,
                top: padY + oy * TILE,
              }}
            >
              {tilesOf(layer, 0, 0)}
              {objectsOf(layer)}

              {here
                ? game.roamers.map((r) => (
                    <div
                      key={r.uid}
                      className="entity roamer"
                      style={{ left: r.x * TILE, top: r.y * TILE, zIndex: 12 + r.y }}
                      title={game.speciesById(r.speciesId).name}
                    >
                      <CreatureSprite
                        species={game.speciesById(r.speciesId)}
                        className="roamer-sprite"
                        frame={idle}
                      />
                    </div>
                  ))
                : null}

              {here && rustle ? (
                <div
                  key={rustle.key}
                  className="rustle"
                  style={{ left: rustle.x * TILE, top: rustle.y * TILE, zIndex: 18 + rustle.y }}
                />
              ) : null}

              {here ? (
                <div
                  className="entity player"
                  style={{
                    left: game.player.x * TILE,
                    top: game.player.y * TILE - TILE,
                    zIndex: 40 + game.player.y,
                  }}
                >
                  <PersonSprite
                    shirt={look.shirt}
                    hair={look.hair}
                    hat={look.hat}
                    dir={facing}
                    frame={step}
                    size={TILE}
                  />
                </div>
              ) : null}
            </div>
          );
        })}

        {zone.mood ? (
          <>
            <div
              className="mood"
              style={{ '--tint': zone.mood.tint, '--alpha': zone.mood.alpha } as CSSProperties}
            />
            {zone.mood.weather ? (
              <div className={`weather ${zone.mood.weather}`} aria-hidden="true" />
            ) : null}
            <div className="vignette" aria-hidden="true" />
          </>
        ) : null}

        <div className="world-hud">
          <div className="hud-panel hud-left">
            <div className="hud-zone">{zone.name}</div>
            <div className="hud-sub">
              {sigils} / 8 sigils · {game.s.caught.length} caught
            </div>
          </div>
          <div className="hud-panel hud-right">
            <span className="money">₽{game.s.money}</span>
            <button
              className={`hud-btn hud-sound ${muted ? 'off' : ''}`}
              title={muted ? 'Sound off' : 'Sound on'}
              onClick={() => prefs.set({ music: muted, effects: muted })}
            >
              ♪
            </button>
            <button className="hud-btn" onClick={() => game.openMenu('journal')}>
              Menu
            </button>
          </div>
        </div>

        {game.s.party.length > 0 ? (
          <div className="party-strip">
            {game.s.party.map((c) => {
              const sp = speciesOf(c);
              const st = statsOf(c);
              return (
                <div
                  key={c.uid}
                  className={`party-dot ${c.hp <= 0 ? 'down' : ''}`}
                  style={{ borderColor: TYPE_STYLE[sp.types[0]].main }}
                  title={`${displayName(c)} · Lv ${c.level}`}
                  onClick={() => game.openMenu('party')}
                >
                  <span className="party-dot-lv">{c.level}</span>
                  <div className="party-dot-bar">
                    <div style={{ width: `${Math.max(0, (c.hp / st.maxHp) * 100)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        <div className="world-controls">
          <div className="dpad">
            <button className="dpad-btn up" onClick={() => game.move('up')}>
              ▲
            </button>
            <button className="dpad-btn left" onClick={() => game.move('left')}>
              ◀
            </button>
            <button className="dpad-btn right" onClick={() => game.move('right')}>
              ▶
            </button>
            <button className="dpad-btn down" onClick={() => game.move('down')}>
              ▼
            </button>
          </div>
          <button
            className="action-btn b-btn"
            title="Back"
            onClick={() => {
              if (game.dialog) game.advanceDialog();
              else if (game.menu !== 'none') game.closeMenu();
            }}
          >
            B
          </button>
          <button className="action-btn" onClick={() => game.interact()}>
            A
          </button>
        </div>
      </div>
    </div>
  );
}
