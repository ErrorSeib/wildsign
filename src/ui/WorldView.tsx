import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { displayName, speciesOf, statsOf } from '../game/creature';
import { sfx } from '../game/sfx';
import { game } from '../game/store';
import { TYPE_STYLE } from '../game/types';
import { LOOKS } from '../game/looks';
import { tileAt } from '../game/zones';
import { speciesByName } from '../game/creatures';
import { CreatureSprite, PersonSprite } from './sprites';
import { ANIMATED, tileImage, tileStrip } from './tiles';

/** A 4x scale of a 320x180 widescreen screen: 20 x 11.25 tiles of 16px. */
const TILE = 64;
const VIEW_W = 20;
const VIEW_H = 11;

type Dir4 = 'up' | 'down' | 'left' | 'right';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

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

export function WorldView({ running = false }: { running?: boolean }) {
  const zone = game.zone();
  const cols = zone.tiles[0].length;
  const rows = zone.tiles.length;
  const camX = clamp(game.player.x - Math.floor(VIEW_W / 2), 0, Math.max(0, cols - VIEW_W));
  const camY = clamp(game.player.y - Math.floor(VIEW_H / 2), 0, Math.max(0, rows - VIEW_H));
  const padX = Math.max(0, (VIEW_W - cols) * TILE) / 2;
  const padY = Math.max(0, (VIEW_H - rows) * TILE) / 2;
  const palette = zone.palette;
  const sigils = game.s.flags.sigilHollow ? 1 : 0;

  const [muted, setMuted] = useState(sfx.muted);
  const [idle, setIdle] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setIdle((f) => (f ? 0 : 1)), 760);
    return () => window.clearInterval(t);
  }, []);
  const facing = ((game.player as unknown as { dir?: Dir4 }).dir ?? 'down') as Dir4;
  const step = useWalk(`${game.player.x}:${game.player.y}`, running);
  const look = LOOKS[game.s.look] ?? LOOKS[0];

  return (
    <div className={`world-screen ${running ? 'running' : ''}`}>
      <div className="map-viewport">
        <div
          className="map"
          style={{
            width: cols * TILE,
            height: rows * TILE,
            left: padX,
            top: padY,
            transform: `translate(${-camX * TILE}px, ${-camY * TILE}px)`,
          }}
        >
          {zone.tiles.map((row, y) =>
            row.split('').map((ch, x) => {
              const roof = ch === 'H' && tileAt(zone, x, y - 1) !== 'H';
              const midWall =
                ch === 'H' && tileAt(zone, x, y - 1) === 'H' && tileAt(zone, x, y + 1) === 'H';
              const variant = midWall ? 3 : (x * 7 + y * 13) % 3;
              const edged = ch === 'w' || ch === 'g' || ch === '=';
              const edges = edged
                ? (tileAt(zone, x, y - 1) !== ch ? 1 : 0) |
                  (tileAt(zone, x + 1, y) !== ch ? 2 : 0) |
                  (tileAt(zone, x, y + 1) !== ch ? 4 : 0) |
                  (tileAt(zone, x - 1, y) !== ch ? 8 : 0)
                : 0;
              const moving = ANIMATED.has(ch);
              const image = moving
                ? tileStrip(zone.id, ch, palette, variant, roof, edges, 3)
                : tileImage(zone.id, ch, palette, variant, roof, edges);
              const style = {
                left: x * TILE,
                top: y * TILE,
                backgroundImage: `url(${image})`,
                ...(moving
                  ? {
                      '--dur': ch === 'w' ? '1500ms' : ch === 'g' ? '2400ms' : '1900ms',
                      '--delay': `-${(x * 137 + y * 89) % 1700}ms`,
                    }
                  : {}),
              } as CSSProperties;
              return (
                <div key={`${x}-${y}`} className={moving ? 'tile anim' : 'tile'} style={style} />
              );
            }),
          )}

          {zone.objects
            .filter((o) => {
              if (o.kind === 'item' && game.s.flags[`item_${zone.id}_${o.id}`]) return false;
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
            })}

          {game.roamers.map((r) => (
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
          ))}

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
        </div>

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
              onClick={() => setMuted(sfx.toggle())}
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
