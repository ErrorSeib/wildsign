import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type {
  CSSProperties,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from 'react';
import { displayName, speciesOf, statsOf } from '../game/creature';
import { prefs } from '../game/prefs';
import { stepMs } from '../game/motion';
import { game } from '../game/store';
import { TYPE_STYLE } from '../game/types';
import { LOOKS, npcHat, npcSkin } from '../game/looks';
import { LAYER_OVERLAY } from '../game/layers';
import { tileAt } from '../game/zones';
import type { Zone } from '../game/zones';
import { spotIsLive } from '../game/sidequest';
import { speciesByName } from '../game/creatures';
import { CreatureSprite, PersonSprite, PropSprite } from './sprites';
import { rimFogStyle } from './rimFog';
import {
  GROUND_DEPTH,
  WORLD_BLEED,
  WORLD_BLEED_Y,
  lowPolyTallRows,
  lowPolyZoneImage,
  terrainHeight,
  WORLD_SHEAR,
  WORLD_TALL_PAD,
  WORLD_TALL_TOP,
  zoneFog,
} from './lowPolyMap';
import { WORLD_ZOOM, WORLD_ZONES, cameraFor, worldViewFor } from './camera';
import { STAGE_H, STAGE_W } from './layout';
import { zoneMapImage } from './tiles';
import { padPress, padRelease } from './touchPad';
import { prewarmAround } from './zonePrewarm';

/** A 4x scale of a 320x180 widescreen screen: 20 x 11.25 tiles of 16px. */
const TILE = 64;
const VIEW_W = 20;
const VIEW_H = 11;

/** One depth band per map row: tall scenery first, actors in front. */
const rowZ = (y: number): number => 100 + y * 10;

type Dir4 = 'up' | 'down' | 'left' | 'right';

/**
 * The on-screen pad is a held control, not four tap targets. Pointer capture
 * keeps a finger that slides off the button wired to the same hold, and each
 * pointer id is its own hold, so two thumbs can press two directions (or the
 * same one twice) without cancelling each other. A click with `detail === 0`
 * is a keyboard activation of a focused button; it has no pointer event to
 * pair with, so it takes exactly one tile.
 */
function padHandlers(dir: Dir4) {
  return {
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      padPress(dir, e.pointerId);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => padRelease(dir, e.pointerId),
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => padRelease(dir, e.pointerId),
    onLostPointerCapture: (e: ReactPointerEvent<HTMLButtonElement>) => padRelease(dir, e.pointerId),
    onClick: (e: ReactMouseEvent<HTMLButtonElement>) => {
      if (e.detail === 0) game.move(dir);
    },
    onContextMenu: (e: ReactMouseEvent<HTMLButtonElement>) => e.preventDefault(),
  };
}

function useWalk(posKey: string, running: boolean): number {
  const [step, setStep] = useState(0);
  const prev = useRef(posKey);
  useEffect(() => {
    if (prev.current === posKey) return;
    prev.current = posKey;
    setStep((s) => (s === 1 ? 2 : 1));
    // Hold the step through the whole tile transition; only return to idle once
    // the next step is genuinely late.
    const t = setTimeout(() => setStep(0), stepMs(running) + 20);
    return () => clearTimeout(t);
  }, [posKey, running]);
  return step;
}

/**
 * The map itself is a baked low-poly board; only characters, props and
 * effects stay as live DOM nodes. A camera step therefore moves a handful
 * of planes rather than reconciling every tile.
 */
export function WorldView({
  running = false,
  frameW = STAGE_W,
  frameH = STAGE_H,
}: {
  running?: boolean;
  /** The board this is drawn on. A phone gets a portrait one (see `frameFor`). */
  frameW?: number;
  frameH?: number;
}) {
  const zone = game.zone();
  const zoom = zone.world ? WORLD_ZOOM : 1;
  const worldWindow = worldViewFor(frameW, frameH);
  const viewW = zone.world ? worldWindow.viewW : VIEW_W;
  const viewH = zone.world ? worldWindow.viewH : VIEW_H;
  const { camX, camY } = cameraFor(zone, game.player.x, game.player.y, viewW, viewH);
  const sigils = game.sigilCount();

  // The zone plate is a greeting, not furniture: it reads for a moment after
  // the step in, then fades so the map is all that is left on screen.
  const [zonePlate, setZonePlate] = useState(true);
  useEffect(() => {
    setZonePlate(true);
    const t = window.setTimeout(() => setZonePlate(false), 2600);
    return () => window.clearTimeout(t);
  }, [zone.id]);

  useEffect(() => {
    prewarmAround(zone.id);
  }, [zone.id]);

  const p = useSyncExternalStore(prefs.subscribe, prefs.get);
  const muted = !p.music && !p.effects;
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
          wx < camX + viewW &&
          wy + z.tiles.length > camY &&
          wy < camY + viewH
        );
      })
    : [zone];

  const decorOf = (layer: Zone): ReactNode =>
    layer.decor?.map((d) => {
      const h = terrainHeight(layer, d.x, d.y);
      return (
        <div
          key={d.id}
          className="prop"
          style={{
            transform: `translate3d(${d.x * TILE - h * WORLD_SHEAR}px, ${d.y * TILE - h}px, 0)`,
            zIndex: rowZ(d.y) + 2,
          }}
        >
          <PropSprite kind={d.kind} />
        </div>
      );
    }) ?? null;

  // 0.76.217: a mark on every chain spot, so a player can see where to stand. It is not an object: it cannot
  // be picked up and it cannot block a step. 0.76.223: four corner brackets, a dashed bottom edge and a scuff,
  // with the sprite's box plus 4 pixels left clear in the middle. No top line, no side lines, no clip.
  // 0.76.218: only a spot a live chain names is drawn. A spot no chain names, or one whose chain is
  // finished, draws nothing.

  const spotsOf = (layer: Zone): ReactNode =>
    layer.spots?.filter((sp) => spotIsLive(sp.id, game.s.flags)).map((sp) => {
      const h = terrainHeight(layer, sp.x, sp.y);
      return (
        <div
          key={sp.id}
          className="spot-mark"
          style={{
            transform: `translate3d(${sp.x * TILE - h * WORLD_SHEAR}px, ${sp.y * TILE - h}px, 0)`,
            // 0.76.220: the mark draws above the player, the way fog and overlays do. A mark on the ground
            // loses to the sprite that stands on it, whatever its size.
            // 0.76.221: the depth is one named value, shared by every overlay, so it cannot drift.
            zIndex: LAYER_OVERLAY,
          }}
          aria-hidden="true"
        >
          <span className="spot-scuff" />
          <span className="spot-base" />
          <span className="spot-corner tl" />
          <span className="spot-corner tr" />
          <span className="spot-corner bl" />
          <span className="spot-corner br" />
        </div>
      );
    }) ?? null;

  const objectsOf = (layer: Zone): ReactNode =>
    layer.objects
      .filter((o) => {
        if (o.kind === 'item' && game.s.flags[`item_${layer.id}_${o.id}`]) return false;
        // A buried cache has no marker until the step that finds it reveals it.
        if (o.kind === 'item' && o.hidden && !game.s.flags[`hint_${layer.id}_${o.id}`]) {
          return false;
        }
        if (o.species && game.s.caught.includes(speciesByName(o.species).id)) return false;
        return true;
      })
      .map((o) => {
        const h = terrainHeight(layer, o.x, o.y);
        const left = o.x * TILE - h * WORLD_SHEAR;
        const top = o.y * TILE - h;
        const z = rowZ(o.y) + 3;
        if (o.kind === 'item') {
          return (
            <div key={o.id} className="sparkle" style={{ left, top, zIndex: z }}>
              ✦
            </div>
          );
        }
        // 0.76.227: the moor road's stone leans, so it is drawn as one tilted slab over its own shadow instead of
        // the cairn's three stacked stones.
        if (o.sprite === 'lean_stone') {
          return (
            <div key={o.id} className="lean-stone" style={{ left, top: top - TILE * 0.7, zIndex: z }}>
              <span className="lean-shadow" />
              <span className="lean-body" />
              <span className="lean-face" />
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
              style={{ transform: `translate3d(${left}px, ${top - TILE}px, 0)`, zIndex: z }}
              title={o.name}
            >
              <CreatureSprite
                species={speciesByName(o.species)}
                className="roamer-sprite"
                mood="walk"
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
          <div
            key={o.id}
            className="entity"
            style={{ transform: `translate3d(${left}px, ${top - TILE}px, 0)`, zIndex: z }}
          >
            <PersonSprite
              shirt={o.color}
              hair={o.hair}
              hat={npcHat(o.id)}
              skin={npcSkin(o.id)}
              personKey={`${layer.id}:${o.id}`}
              label={o.name}
              dir={((o as { dir?: string }).dir as Dir4) ?? 'down'}
              size={TILE * 0.68}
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
          // Stage 3 of the world art pass: the fog that keeps a zone's edge from showing. It sits under every
          // actor, so a sprite is never washed, and it is one static element, so it costs no frame time.
          const fog = layer.world ? zoneFog(layer.id) : null;
          const ox = (layer.world?.x ?? 0) - camX;
          const oy = (layer.world?.y ?? 0) - camY;
          const padX = layer.world ? 0 : Math.max(0, (viewW - cols) * TILE) / 2;
          const padY = layer.world ? 0 : Math.max(0, (viewH - rows) * TILE) / 2;
          return (
            <div
              key={layer.id}
              className={layer.world ? 'map world' : 'map'}
              style={{
                width: cols * TILE + (layer.world ? WORLD_BLEED : 0),
                height: rows * TILE + (layer.world ? WORLD_BLEED_Y : 0),
                // The zone fog is a second background layer on the map itself: one paint, no extra element and no
                // extra compositing layer, so a camera pan costs exactly what it cost before.
                backgroundImage: fog
                  ? `radial-gradient(ellipse at 50% 48%, transparent 52%, ${fog}b0 100%), url(${layer.kind === 'interior' ? zoneMapImage(layer) : lowPolyZoneImage(layer)})`
                  : `url(${layer.kind === 'interior' ? zoneMapImage(layer) : lowPolyZoneImage(layer)})`,
                backgroundSize: fog ? '100% 100%, 100% 100%' : '100% 100%',
                backgroundRepeat: 'no-repeat',
                imageRendering: layer.kind === 'interior' ? 'pixelated' : undefined,
                transformOrigin: 'top left',
                ...({ '--sprite-height': layer.world ? 1 / GROUND_DEPTH : 1 } as CSSProperties),
                transform: `scale(${zoom}, ${zoom * (layer.world ? GROUND_DEPTH : 1)}) translate3d(${padX + ox * TILE}px, ${padY + oy * TILE}px, 0)`,
              }}
            >

              {layer.world
                ? lowPolyTallRows(layer).map((row) => (
                    <img
                      key={`tall-${row.y}`}
                      className="tall-row"
                      src={row.url}
                      alt=""
                      draggable={false}
                      style={{
                        left: -WORLD_TALL_PAD,
                        top: row.y * TILE - WORLD_TALL_TOP,
                        width: cols * TILE + WORLD_TALL_PAD * 2,
                        height: WORLD_TALL_TOP + TILE,
                        zIndex: rowZ(row.y),
                      }}
                    />
                  ))
                : null}

              {here && layer.mood?.lights
                ? layer.mood.lights.map((light, i) => (
                    <div
                      key={`light-${i}`}
                      className="room-light"
                      aria-hidden="true"
                      style={{
                        left: light.x * TILE,
                        top: light.y * TILE,
                        width: light.radius * 2 * TILE,
                        height: light.radius * 2 * TILE,
                        marginLeft: -light.radius * TILE,
                        marginTop: -light.radius * TILE,
                        background: `radial-gradient(circle, ${light.color} 0%, transparent 68%)`,
                        opacity: light.strength ?? 0.2,
                      }}
                    />
                  ))
                : null}

              {decorOf(layer)}
              {spotsOf(layer)}
              {objectsOf(layer)}

              {here
                ? game.roamers.map((r) => (
                    <div
                      key={r.uid}
                      className="entity roamer"
                      style={{
                        transform: `translate3d(${r.x * TILE}px, ${r.y * TILE}px, 0)`,
                        zIndex: rowZ(r.y) + 4,
                      }}
                      title={game.speciesById(r.speciesId).name}
                    >
                      <div
                        className="lift"
                        style={{
                          transform: `translate3d(${-terrainHeight(layer, r.x, r.y) * WORLD_SHEAR}px, ${-terrainHeight(layer, r.x, r.y)}px, 0)`,
                        }}
                      >
                        <CreatureSprite
                          species={game.speciesById(r.speciesId)}
                          className="roamer-sprite"
                          mood="walk"
                        />
                      </div>
                    </div>
                  ))
                : null}

              {here && rustle ? (
                <div
                  key={rustle.key}
                  className="rustle"
                  style={{
                    left: rustle.x * TILE - terrainHeight(zone, rustle.x, rustle.y) * WORLD_SHEAR,
                    top: rustle.y * TILE - terrainHeight(zone, rustle.x, rustle.y),
                    zIndex: rowZ(rustle.y) + 1,
                  }}
                />
              ) : null}

              {here ? (
                <div
                  className="entity player"
                  data-player-x={game.player.x}
                  data-player-y={game.player.y}
                  data-zone={zone.id}
                  style={{
                    transform: `translate3d(${game.player.x * TILE}px, ${game.player.y * TILE - TILE}px, 0)`,
                    zIndex: rowZ(game.player.y) + 5,
                  }}
                >
                  <div
                    className="lift"
                    style={{
                      transform: `translate3d(${-terrainHeight(zone, game.player.x, game.player.y) * WORLD_SHEAR}px, ${-terrainHeight(zone, game.player.x, game.player.y)}px, 0)`,
                    }}
                  >
                    <PersonSprite
                      shirt={look.shirt}
                      hair={look.hair}
                      hat={look.hat}
                      skin={look.skin}
                      personKey={`look:${look.label}`}
                      label={look.label}
                      dir={facing}
                      frame={step}
                      size={TILE * 0.68}
                    />
                  </div>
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
            {/* 0.76.229: one ring only. The old `.vignette` layer is folded into this one, and a zone may set its own
                fog through `zone.fog`. Numbers in `rimFog.ts`; the middle of the frame stays clear. */}
            <div className="rim-fog" style={rimFogStyle(zone.fog) as CSSProperties} aria-hidden="true" />
          </>
        ) : null}

        <div className="world-hud">
          <div className={`hud-panel hud-left ${zonePlate ? '' : 'plate-out'}`}>
            <div className="hud-zone">{zone.name}</div>
            <div className="hud-sub">
              {sigils} / 8 sigils · {game.caughtCount()} / {game.totalSpecies()} caught
            </div>
          </div>
          <div className={`hud-panel hud-right ${game.menu !== 'none' ? 'hud-open' : ''}`}>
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

        {/* Movement on the left, actions on the right: the shape a touch port
            expects, and it keeps the pad away from the menu button. */}
        <div className="world-controls dpad-pad">
          <div className="dpad">
            <button className="dpad-btn up" aria-label="Walk up" {...padHandlers('up')}>
              ▲
            </button>
            <button className="dpad-btn left" aria-label="Walk left" {...padHandlers('left')}>
              ◀
            </button>
            <button className="dpad-btn right" aria-label="Walk right" {...padHandlers('right')}>
              ▶
            </button>
            <button className="dpad-btn down" aria-label="Walk down" {...padHandlers('down')}>
              ▼
            </button>
          </div>
        </div>
        <div className="world-controls actions-pad">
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
