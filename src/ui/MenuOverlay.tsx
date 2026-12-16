import { useEffect, useRef, useState } from 'react';
import { displayName, speciesOf, statsOf, xpNeeded } from '../game/creature';
import { KEEPERS, SPECIES, getSpecies, speciesByName } from '../game/creatures';
import { GUIDE, GUIDE_LINES, GUIDE_NO } from '../game/guide';
import { actionForCode, isKeyCapturing, keyText } from '../game/keys';
import type { BoxSort } from '../game/prefs';
import { prefs } from '../game/prefs';
import { getItem } from '../game/items';
import {
  countWardensBeaten,
  journalState,
  rematchPeak,
  trainerLedger,
} from '../game/journal';
import { game } from '../game/store';
import { ZONES } from '../game/zones';
import { TYPES, TYPE_STYLE, strongAgainst, typeMult, weakTo } from '../game/types';
import { HpBar, StatusChip, TypeChips, XpBar } from './bits';
import { SettingsPanel } from './SettingsPanel';
import { CreatureSprite } from './sprites';

type Tab = 'journal' | 'party' | 'bag' | 'dex' | 'map' | 'help' | 'options';

/** The guide mounts this many shelves with the tab, then this many per idle. */
const DEX_FIRST_SHELVES = 12;
const DEX_BATCH = 24;

const TABS: { id: Tab; label: string }[] = [
  { id: 'journal', label: 'Journal' },
  { id: 'party', label: 'Party' },
  { id: 'bag', label: 'Bag' },
  { id: 'dex', label: 'Guide' },
  { id: 'map', label: 'Map' },
  { id: 'help', label: 'Help' },
  { id: 'options', label: 'Settings' },
];

/** Where each species lives, for the guide. Built once from the zone tables. */
const HOMES = new Map<number, string[]>();
for (const zone of Object.values(ZONES)) {
  const note = (name: string) => {
    const sp = speciesByName(name);
    const list = HOMES.get(sp.id) ?? [];
    if (!list.includes(zone.name)) list.push(zone.name);
    HOMES.set(sp.id, list);
  };
  for (const e of zone.encounters ?? []) note(e.species);
  for (const r of zone.roamers ?? []) note(r.species);
  for (const o of zone.objects) if (o.species) note(o.species);
}

/** The pre-evolution of each species, so the guide does not scan every entry per card. */
const EVOLVES_FROM = new Map(
  SPECIES.filter((sp) => sp.evoInto).map((sp) => [sp.evoInto!, sp] as const),
);

/** Playtime, as a player would read it off a save slot. */
function clock(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}` : `${m}m`;
}

/*
/*
 * The map is a schematic, not a second renderer: one card per outdoor stretch,
 * laid out from the zones' own world offsets, so the shape of the valley is
 * the data's shape. Cards are a fixed width because names have to stay legible
 * at every text step; only their positions and heights come from the grid.
 */
const MAP_NODE_W = 200;
const MAP_COL_GAP = 30;
const MAP_PAD = 12;
const MAP_Y_SCALE = 1.85;

const MAP_KINDS = {
  town: { fill: '#5c4d33', edge: '#93794a', label: 'Town' },
  route: { fill: '#3d4f34', edge: '#6f8557', label: 'Route' },
  forge: { fill: '#573123', edge: '#9a573c', label: 'Foundry' },
} as const;

/** Fills for a stretch nobody has walked: dark, but still distinguishable by kind. */
const MAP_UNWALKED = { town: '#2a2419', route: '#1f2619', forge: '#291c16' } as const;

/** The sigil each Warden town hands over, so the map can mark who still owes one. */
const ZONE_SIGIL: Record<string, string> = {
  alder_hollow: 'sigilHollow',
  foundry_yard: 'sigilFoundry',
  bellwether: 'sigilBell',
  saltmarch: 'sigilSalt',
  coppervale: 'sigilCopper',
  highfen: 'sigilFen',
  thornhollow: 'sigilThorn',
  vesper_keep: 'sigilKeep',
};

const mapKindOf = (id: string, kind: string): keyof typeof MAP_KINDS =>
  id === 'foundry_yard' || id === 'ashgate' ? 'forge' : kind === 'town' ? 'town' : 'route';

/** A schematic of the outdoor world, drawn from the zones' own grid offsets. */
function ZoneMap() {
  const outdoor = Object.values(ZONES).filter((z) => z.world);
  const minY = Math.min(...outdoor.map((z) => z.world!.y));
  const maxY = Math.max(...outdoor.map((z) => z.world!.y + z.tiles.length));
  const cols = [...new Set(outdoor.map((z) => z.world!.x))].sort((a, b) => a - b);
  const colX = new Map(cols.map((x, i) => [x, MAP_PAD + i * (MAP_NODE_W + MAP_COL_GAP)]));
  const width = MAP_PAD * 2 + cols.length * (MAP_NODE_W + MAP_COL_GAP) - MAP_COL_GAP;
  const height = MAP_PAD * 2 + (maxY - minY) * MAP_Y_SCALE;

  const nodes = outdoor.map((zone) => {
    const x = colX.get(zone.world!.x)!;
    const y = MAP_PAD + (zone.world!.y - minY) * MAP_Y_SCALE;
    const h = zone.tiles.length * MAP_Y_SCALE;
    return { zone, x, y, h, cx: x + MAP_NODE_W / 2, cy: y + h / 2 };
  });
  const here = game.zone().id;
  const seen = (id: string) => !!game.s.flags[`visited_${id}`] || id === here;

  // Two stretches are joined when their world rectangles share an edge: that is
  // exactly what walking across the boundary does, so the drawn roads and the
  // real ones cannot drift apart.
  const roads: { ax: number; ay: number; bx: number; by: number }[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const aw = a.zone.tiles[0].length;
      const ah = a.zone.tiles.length;
      const bw = b.zone.tiles[0].length;
      const bh = b.zone.tiles.length;
      const ax0 = a.zone.world!.x;
      const ay0 = a.zone.world!.y;
      const bx0 = b.zone.world!.x;
      const by0 = b.zone.world!.y;
      const sideBySide = (ax0 + aw === bx0 || bx0 + bw === ax0) && ay0 < by0 + bh && by0 < ay0 + ah;
      const endToEnd = (ay0 + ah === by0 || by0 + bh === ay0) && ax0 < bx0 + bw && bx0 < ax0 + aw;
      if (sideBySide || endToEnd) roads.push({ ax: a.cx, ay: a.cy, bx: b.cx, by: b.cy });
    }
  }
  const linked = (node: (typeof nodes)[number]) =>
    roads.some(
      (r) => (r.ax === node.cx && r.ay === node.cy) || (r.bx === node.cx && r.by === node.cy),
    );
  // An optional branch reached by a grate or a gate instead of a shared edge
  // still gets a line, to the nearest card, rather than floating unconnected.
  for (const node of nodes) {
    if (linked(node)) continue;
    const near = nodes
      .filter((n) => n !== node)
      .sort(
        (p, q) =>
          Math.hypot(p.cx - node.cx, p.cy - node.cy) - Math.hypot(q.cx - node.cx, q.cy - node.cy),
      )[0];
    if (near) roads.push({ ax: node.cx, ay: node.cy, bx: near.cx, by: near.cy });
  }

  const walked = outdoor.filter((z) => seen(z.id)).length;
  const indoors = Object.values(ZONES).filter((z) => !z.world && z.kind === 'interior');

  return (
    <div className="map-tab">
      <div className="menu-section">
        <strong className="card-title">The road north</strong>
        <span>
          {walked} of {outdoor.length} stretches walked · {game.sigilCount()}/8 sigils
        </span>
      </div>

      <div className="map-grid">
        <svg
          className="zone-map"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Map of Vespera: ${walked} of ${outdoor.length} stretches walked, currently in ${game.zone().name}.`}
        >
          <defs>
            <pattern id="zone-map-grain" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1" fill="#1c1915" />
            </pattern>
          </defs>
          <rect width={width} height={height} fill="#12100e" />
          <rect width={width} height={height} fill="url(#zone-map-grain)" />

          {roads.map((r, i) => (
            <g key={i}>
              <line x1={r.ax} y1={r.ay} x2={r.bx} y2={r.by} stroke="#0c0b09" strokeWidth={9} />
              <line x1={r.ax} y1={r.ay} x2={r.bx} y2={r.by} stroke="#6a5c41" strokeWidth={4} />
              <line
                x1={r.ax}
                y1={r.ay}
                x2={r.bx}
                y2={r.by}
                stroke="#9c8b66"
                strokeWidth={1.5}
                strokeDasharray="5 7"
              />
            </g>
          ))}

          {nodes.map((node) => {
            const { zone, x, y, h } = node;
            const kind = mapKindOf(zone.id, zone.kind);
            const style = MAP_KINDS[kind];
            const open = seen(zone.id);
            const current = zone.id === here;
            const sigil = ZONE_SIGIL[zone.id];
            const earned = !!sigil && !!game.s.flags[sigil];
            return (
              <g key={zone.id}>
                <title>
                  {`${zone.name} — ${style.label}${earned ? ', sigil earned' : ''}${
                    open ? '' : ', not walked yet'
                  }`}
                </title>
                <rect
                  x={x + 1.5}
                  y={y + 1.5}
                  width={MAP_NODE_W - 3}
                  height={Math.max(18, h - 3)}
                  fill={open ? style.fill : MAP_UNWALKED[kind]}
                  stroke={current ? '#ffd76a' : open ? style.edge : '#3d362b'}
                  strokeWidth={current ? 3 : 2}
                  strokeDasharray={open ? undefined : '7 5'}
                />
                {open ? (
                  <>
                    <rect
                      x={x + 3.5}
                      y={y + 3.5}
                      width={MAP_NODE_W - 7}
                      height={3}
                      fill="rgba(255,255,255,0.16)"
                    />
                    <rect
                      x={x + 3.5}
                      y={y + h - 6.5}
                      width={MAP_NODE_W - 7}
                      height={3}
                      fill="rgba(0,0,0,0.28)"
                    />
                    <text
                      className={`zone-map-name${current ? ' current' : ''}`}
                      x={x + 14}
                      y={y + h / 2 + 4}
                    >
                      {zone.name.replace(/^The /, '')}
                    </text>
                  </>
                ) : (
                  <text className="zone-map-name unknown" x={x + 14} y={y + h / 2 + 4}>
                    ?
                  </text>
                )}
                {earned ? (
                  <polygon
                    points={`${x + MAP_NODE_W - 14},${y + h / 2 - 6} ${x + MAP_NODE_W - 8},${y + h / 2} ${x + MAP_NODE_W - 14},${y + h / 2 + 6} ${x + MAP_NODE_W - 20},${y + h / 2}`}
                    fill="#ffd76a"
                    stroke="#3d2a0c"
                    strokeWidth={2}
                  />
                ) : null}
                {current ? (
                  <polygon
                    points={`${x - 9},${node.cy} ${x - 1},${node.cy - 7} ${x - 1},${node.cy + 7}`}
                    fill="#ffd76a"
                  />
                ) : null}
              </g>
            );
          })}
        </svg>

        <div className="map-side">
          <div className="map-legend">
            <span>
              <i style={{ background: MAP_KINDS.town.fill }} /> town
            </span>
            <span>
              <i style={{ background: MAP_KINDS.route.fill }} /> route
            </span>
            <span>
              <i style={{ background: MAP_KINDS.forge.fill }} /> foundry
            </span>
            <span>
              <i style={{ background: '#ffd76a', borderRadius: '50%' }} /> you
            </span>
            <span>
              <i className="legend-sigil" /> sigil earned
            </span>
            <span>
              <i className="legend-unwalked" /> not walked yet
            </span>
          </div>

          <p className="map-caption">
            A stretch is named once you walk it; the roads come from the maps themselves.
          </p>

          <div className="map-side-block">
            <strong className="card-title">Indoors</strong>
            <span>
              {indoors
                .filter((z) => seen(z.id))
                .map((z) => z.name)
                .join(' · ') || 'None yet.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
export function MenuOverlay() {
  const s = game.s;
  const [dexFilter, setDexFilter] = useState<'all' | 'caught' | 'missing'>('all');
  /*
   * How many shelves of the guide are mounted.
   *
   * The guide is 151 cards in one list; mounting all of them cost a 106 ms
   * frame when the tab opened on the minimum-spec machine, most of it layout.
   * The first screenful goes in with the tab, the rest arrive one batch per idle
   * callback, so the tab opens in about the time the other tabs do and the
   * shelves fill in behind it. `content-visibility` on `.dex-card` still skips
   * layout and paint for anything off screen.
   */
  const [dexShown, setDexShown] = useState(DEX_FIRST_SHELVES);
  const [boxSort, setBoxSort] = useState<BoxSort>(prefs.get().boxSort);
  const [releaseUid, setReleaseUid] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const boxed = [...s.box].sort((a, b) => {
    const sa = speciesOf(a);
    const sb = speciesOf(b);
    if (boxSort === 'level') return b.level - a.level || sa.id - sb.id;
    if (boxSort === 'name') return displayName(a).localeCompare(displayName(b)) || b.level - a.level;
    return sa.id - sb.id || b.level - a.level;
  });
  const releaseTarget = releaseUid ? s.box.find((c) => c.uid === releaseUid) : undefined;
  const caught = new Set(s.caught);
  const caughtCount = game.caughtCount();
  // Switching tabs used to keep the old scroll offset, so Settings could open
  // halfway down its page. Each tab starts at the top.
  const bodyRef = useRef<HTMLDivElement>(null);
  const tabKey = game.menu;

  const tab: Tab =
    game.menu === 'bag' ||
    game.menu === 'dex' ||
    game.menu === 'help' ||
    game.menu === 'journal' ||
    game.menu === 'map' ||
    game.menu === 'options'
      ? game.menu
      : 'party';

  // Focus the menu card when it opens or changes tab, so the first key is not
  // spent on a control left behind the overlay (the HUD Menu button) or on a
  // tab button that no longer matches the page.
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, [tab]);

  // Keyboard menu pages: Left/Right (including WASD or a remap) and Tab move
  // between the tabs at once. Typing in a Settings field and capturing a key
  // are left alone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || isKeyCapturing()) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const index = TABS.findIndex((t) => t.id === tab);
      let step = 0;
      if (e.code === 'Tab') {
        step = e.shiftKey ? -1 : 1;
      } else {
        const action = actionForCode(prefs.get().keys, e.code);
        if (action === 'left') step = -1;
        else if (action === 'right') step = 1;
      }
      if (!step) return;
      e.preventDefault();
      e.stopPropagation();
      const next = TABS[(index + step + TABS.length) % TABS.length];
      if (next) game.openMenu(next.id);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [tab]);

  // The guide fills in behind its first screenful (see `dexShown`).
  useEffect(() => {
    if (tab !== 'dex') {
      setDexShown(DEX_FIRST_SHELVES);
      return;
    }
    let cancelled = false;
    let shown = DEX_FIRST_SHELVES;
    const schedule = (fn: () => void) => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(fn, { timeout: 1000 });
      } else {
        window.setTimeout(fn, 120);
      }
    };
    const grow = () => {
      if (cancelled || shown >= GUIDE_LINES.length) return;
      shown = Math.min(GUIDE_LINES.length, shown + DEX_BATCH);
      setDexShown(shown);
      schedule(grow);
    };
    schedule(grow);
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const flags = s.flags;
  const wardensBeaten = countWardensBeaten(flags);
  const peakRematch = rematchPeak(flags);
  const highestLevel = game.highestLevel();
  const postgameWins = Number(flags.postgameWins) || 0;
  const ledger = trainerLedger(flags);
  const ledgerBeaten = ledger.filter((entry) => entry.beaten).length;
  const sableTier = game.rematchTier('sable');
  const guideTotal = game.totalSpecies();
  const keepers = game.keepersCaught();
  const journal = journalState({
    flags,
    caught: s.caught.length,
    guideCaught: game.caughtCount(),
    partySize: s.party.length,
    keepersCaught: keepers,
  });
  const goals = journal.goals;
  const doneCount = journal.done;

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [tabKey]);

  return (
    <div className="overlay" onClick={() => game.closeMenu()}>
      <div
        ref={cardRef}
        tabIndex={-1}
        className={`menu-card${tab === 'options' || tab === 'map' ? ' menu-wide' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="menu-head">
          <div className="tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`tab ${tab === t.id ? 'on' : ''}`}
                onClick={() => game.openMenu(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="menu-meta">
            <span className="money">₽{s.money}</span>
            <button className="btn btn-sm btn-ghost" onClick={() => game.closeMenu()}>
              Close
            </button>
          </div>
        </div>

        <div className="menu-body" ref={bodyRef}>
          {tab === 'journal' ? (
            <>
              <div className="menu-section">
                <strong className="card-title">Journal</strong>
                <span>
                  {doneCount} of {goals.length} aims done · {game.caughtCount()} recorded
                </span>
              </div>
              <div className="journal">
                <div className="journal-main">
                  {/* 0.76.216: the stage chapter, then one goal list per started chain. */}
                  {journal.chapters.map((list) => (
                    <div className="journal-block" key={list.chapter.id}>
                      <div className="journal-chapter">{list.chapter.title}</div>
                      <div className="journal-meter">
                        <div
                          className="journal-meter-fill"
                          style={{ width: `${(list.done / list.total) * 100}%` }}
                        />
                      </div>
                      <ol className="goal-list">
                        {list.goals.map((g) => (
                          <li key={list.chapter.id + g.label} className={`goal ${g.done ? 'done' : ''}`}>
                            <span className="goal-mark">{g.done ? '✓' : '·'}</span>
                            <span className="goal-label">{g.label}</span>
                            {g.note ? <span className="goal-note">{g.note}</span> : null}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                  {flags.creditsSeen ? (
                    <p className="journal-note">
                      The Long Road is open. Sable waits in Vesper Keep with a rematch ladder at
                      tier {sableTier} of 5. Ordinary trainers on the valley routes will fight you
                      again, and their ladders climb to tier 5. The field guide holds {guideTotal}{' '}
                      species: {game.caughtCount()}/{guideTotal} caught, {ledgerBeaten}/
                      {ledger.length} trainers beaten, {postgameWins} road wins. Leave the Keep by
                      the south road and walk the valley to find them.
                    </p>
                  ) : null}
                  {flags.creditsSeen ? (
                    <p className="journal-note">
                      The long road: wild Undermon now follow your party’s median level, up to
                      Lv. 100. Early routes ease down as much as six levels; the last routes keep
                      the cap, so Lv. 100 stays reachable. A single high-level partner will not
                      pin the road while you train a new catch. Trainers train alongside you:
                      ordinary trainers sit one to three levels under your strongest partner,
                      novices a little lower, and Sable, Wardens and named trainers stand at
                      your peak. Rematches pay more at every tier.
                    </p>
                  ) : null}

                </div>
                <aside className="journal-side">
                  <div className="journal-stat">
                    <span>Sigils</span>
                    <strong>{game.sigilCount()}/8</strong>
                  </div>
                  <div className="journal-stat">
                    <span>Time</span>
                    <strong>{clock(s.playtimeSec)}</strong>
                  </div>
                  <div className="journal-stat">
                    <span>Caught</span>
                    <strong>
                      {game.caughtCount()}/{game.totalSpecies()}
                    </strong>
                  </div>
                  <div className="journal-stat">
                    <span>Seen</span>
                    <strong>{s.seen.length}</strong>
                  </div>
                  <div className="journal-stat">
                    <span>Keepers</span>
                    <strong>{keepers}/3</strong>
                  </div>
                  <div className="journal-stat">
                    <span>Wardens</span>
                    <strong>{wardensBeaten}</strong>
                  </div>
                  {flags.creditsSeen ? (
                    <div className="journal-stat">
                      <span>Highest Lv</span>
                      <strong>{highestLevel}/100</strong>
                    </div>
                  ) : null}
                  {flags.creditsSeen ? (
                    <div className="journal-stat">
                      <span>Long-road wins</span>
                      <strong>{postgameWins}</strong>
                    </div>
                  ) : null}
                  {flags.wildsignMade || flags.creditsSeen ? (
                    <div className="journal-stat">
                      <span>Rematch peak</span>
                      <strong>{peakRematch}/5</strong>
                    </div>
                  ) : null}
                  {flags.creditsSeen ? (
                    <button
                      className="mini-btn journal-credits"
                      onClick={() => {
                        game.closeMenu();
                        game.showCredits();
                      }}
                    >
                      View credits
                    </button>
                  ) : null}
                </aside>
              </div>
              {flags.sigilKeep ? (
                <details className="journal-ledger">
                  <summary>
                    <span>Route ledger</span>
                    <span>
                      {ledgerBeaten} of {ledger.length} beaten
                    </span>
                  </summary>
                  <p className="ledger-intro">
                    Rematches pay more at every tier; each trainer's ladder stops at 5.
                  </p>
                  <div className="ledger-grid" role="list">
                    {ledger.map((entry) => (
                      <div
                        key={entry.id}
                        role="listitem"
                        aria-label={`${entry.name}, ${entry.className}, ${entry.zone}, ${entry.beaten ? 'beaten' : 'not beaten'}${entry.tier ? `, rematch tier ${entry.tier}` : ''}`}
                        className={`ledger-row ${entry.beaten ? 'done' : ''}`}
                      >
                        <span className="ledger-mark" aria-hidden="true">
                          {entry.beaten ? '✓' : '·'}
                        </span>
                        <span className="ledger-name">
                          {entry.name}
                          <small>
                            {entry.className} · {entry.zone}
                          </small>
                        </span>
                        <span className="ledger-tier">
                          {entry.tier > 0 ? `Tier ${entry.tier}` : '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}
            </>
          ) : null}

          {tab === 'party' ? (
            <>
              <div className="menu-section">
                <strong className="card-title">Your team</strong>
                <span>
                  {s.party.length} of 6 slots
                  {s.box.length > 0 ? ` · ${s.box.length} in the box` : ''}
                </span>
              </div>
              {s.party.length === 0 ? (
                <p className="empty">You have no Undermon yet. Rook is waiting in his workshop.</p>
              ) : (
                <div className="party-grid">
                  {s.party.map((c) => {
                    const sp = speciesOf(c);
                    const st = statsOf(c);
                    return (
                      <div key={c.uid} className={`party-card ${c.hp <= 0 ? 'down' : ''}`}>
                        <CreatureSprite species={sp} className="party-sprite" />
                        <div className="party-info">
                          <div className="party-name">
                            {displayName(c)} <span className="lv">Lv {c.level}</span>
                          </div>
                          <TypeChips types={sp.types} small />
                          <HpBar hp={c.hp} max={st.maxHp} />
                          <div className="party-hp">
                            {c.hp}/{st.maxHp} HP <StatusChip status={c.status} />
                            <span className="xp-read">XP {c.xp}/{xpNeeded(c.level)}</span>
                          </div>
                          <XpBar frac={game.xpFraction(c)} label={`XP ${c.xp} of ${xpNeeded(c.level)} to the next level`} />
                          <div className="stat-row">
                            <span>ATK {st.atk}</span>
                            <span>DEF {st.def}</span>
                            <span>SPD {st.spd}</span>
                          </div>
                          <p className="party-flavor">{sp.flavor}</p>
                        </div>
                        <div className="party-actions">
                          <button
                            className="mini-btn"
                            disabled={c.hp <= 0 || c.hp >= st.maxHp}
                            onClick={() => game.useHealOn(c.uid)}
                          >
                            Heal
                          </button>
                          <button
                            className="mini-btn"
                            disabled={!c.status}
                            onClick={() => game.useStatusOn(c.uid)}
                          >
                            Cure
                          </button>
                          <button
                            className="mini-btn"
                            disabled={c.hp > 0}
                            onClick={() => game.useReviveOn(c.uid)}
                          >
                            Revive
                          </button>
                          <button
                            className="mini-btn"
                            disabled={s.party.length <= 1}
                            onClick={() => game.depositCreature(c.uid)}
                          >
                            Box
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              <div className="menu-section">
                <strong className="card-title">The box</strong>
                <span>
                  {s.box.length} resting · {s.party.length} of 6 carried
                </span>
              </div>
              {s.box.length === 0 ? (
                <p className="empty">
                  Nothing in the box. A catch with a full party waits here until you make room.
                </p>
              ) : (
                <>
                  <div className="box-tools">
                    <span className="box-tools-label">Sort</span>
                    {(
                      [
                        ['dex', 'Dex'],
                        ['level', 'Level'],
                        ['name', 'A–Z'],
                      ] as [BoxSort, string][]
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        className={`mini-btn${boxSort === key ? ' on' : ''}`}
                        onClick={() => {
                          setBoxSort(key);
                          prefs.set({ boxSort: key });
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {releaseTarget ? (
                    <div className="box-release-bar">
                      <span>
                        Release {displayName(releaseTarget)}? This cannot be undone.
                      </span>
                      <button
                        className="mini-btn danger"
                        onClick={() => {
                          if (game.releaseCreature(releaseTarget.uid)) setReleaseUid(null);
                        }}
                      >
                        Release
                      </button>
                      <button className="mini-btn" onClick={() => setReleaseUid(null)}>
                        Keep
                      </button>
                    </div>
                  ) : null}
                  <div className="box-grid">
                    {boxed.map((c) => {
                      const sp = speciesOf(c);
                      const locked = sp.legendary || KEEPERS.some((k) => k.id === sp.id);
                      return (
                        <div key={c.uid} className="box-card">
                          <CreatureSprite species={sp} className="box-sprite" />
                          <div className="box-info">
                            <div className="party-name">
                              {displayName(c)} <span className="lv">Lv {c.level}</span>
                            </div>
                            <TypeChips types={sp.types} small />
                            <div className="party-hp">
                              {c.hp}/{statsOf(c).maxHp} HP
                            </div>
                          </div>
                          <div className="box-actions">
                            <button
                              className="mini-btn"
                              disabled={s.party.length >= 6}
                              onClick={() => game.withdrawCreature(c.uid)}
                            >
                              Take
                            </button>
                            <button
                              className="mini-btn danger"
                              disabled={locked}
                              title={locked ? `${sp.name} cannot be released.` : undefined}
                              onClick={() => setReleaseUid(c.uid)}
                            >
                              Release
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          ) : null}

          {tab === 'bag' ? (
            <>
              <div className="menu-section">
                <strong className="card-title">Pockets</strong>
                <span>{game.bagEntries().length} kinds carried</span>
              </div>
              <div className="bag-menu">
                {game.bagEntries().length === 0 ? (
                  <p className="empty">The bag is empty.</p>
                ) : (
                  game.bagEntries().map((e) => (
                    <div key={e.item.id} className="bag-menu-row">
                      <span className="bag-menu-name">
                        {e.item.name} <span className="bag-menu-count">×{e.count}</span>
                      </span>
                      <span className="bag-menu-desc">{e.item.desc}</span>
                      <span className="bag-menu-kind">{e.item.kind}</span>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : null}

          {tab === 'dex' ? (
            <>
              <div className="menu-section">
                <strong className="card-title">Field guide</strong>
                <span>
                  Seen {game.guideSeenCount()} · Caught {caughtCount} of {GUIDE.length}
                </span>
              </div>
              <div className="dex-filters">
                {(['all', 'caught', 'missing'] as const).map((f) => (
                  <button
                    key={f}
                    className={`mini-btn${dexFilter === f ? ' on' : ''}`}
                    onClick={() => setDexFilter(f)}
                  >
                    {f === 'all'
                      ? `All ${GUIDE.length}`
                      : f === 'caught'
                        ? `Caught ${caughtCount}`
                        : `Missing ${GUIDE.length - caughtCount}`}
                  </button>
                ))}
              </div>
              <div className="dex-grid">
                {GUIDE_LINES.slice(0, dexShown).map((line) => {
                  const shown = line.filter(
                    (sp) => dexFilter === 'all' || caught.has(sp.id) === (dexFilter === 'caught'),
                  );
                  if (shown.length === 0) return null;
                  return (
                    <div key={line[0].line} className="dex-line">
                      {shown.map((sp) => {
                        const isCaught = caught.has(sp.id);
                        const isSeen = isCaught || s.seen.includes(sp.id);
                        const homes = HOMES.get(sp.id) ?? [];
                        const into = sp.evoInto ? getSpecies(sp.evoInto) : undefined;
                        const from = EVOLVES_FROM.get(sp.id);
                        return (
                          <div key={sp.id} className={`dex-card${isCaught ? '' : ' uncaught'}`}>
                            {isSeen ? (
                              <CreatureSprite species={sp} className="dex-sprite" />
                            ) : (
                              <div className="dex-unknown">?</div>
                            )}
                            <div className="dex-head">
                              <span className="dex-name">{isSeen ? sp.name : '???'}</span>
                              <span className="dex-no">
                                #{String(GUIDE_NO.get(sp.id) ?? sp.id).padStart(3, '0')}
                              </span>
                            </div>
                            {isSeen ? <TypeChips types={sp.types} small /> : null}
                            {isCaught ? (
                              <>
                                <span className="dex-note">
                                  {homes.length > 0
                                    ? homes.join(' · ')
                                    : from
                                      ? `Evolves from ${from.name} at ${from.evolvesAt}`
                                      : 'Not found in the wild'}
                                </span>
                                {into && sp.evolvesAt ? (
                                  <span className="dex-note">
                                    → {into.name} at {sp.evolvesAt}
                                  </span>
                                ) : null}
                                {sp.flavor ? <p className="dex-flavor">{sp.flavor}</p> : null}
                              </>
                            ) : (
                              <span className="dex-note">
                                {homes.length > 0
                                  ? 'Out there somewhere'
                                  : from
                                    ? `Evolves from ${from.name}`
                                    : 'Not yet found'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              <div className="dex-keepers">
                <div className="keepers-head">
                  <strong>The Keepers</strong>
                  <span>
                    {game.keepersCaught()} of 3 caught ·{' '}
                    {game.wildsignCaught() ? 'the Wildsign walks again' : 'the Wildsign is unmade'}
                  </span>
                </div>
                <div className="keepers-row">
                  {game.legendaryList().map((sp) => {
                    const seen = s.seen.includes(sp.id);
                    return (
                      <div key={sp.id} className={`keeper-card ${seen ? 'seen' : ''}`}>
                        {seen ? (
                          <CreatureSprite species={sp} className="keeper-sprite" />
                        ) : (
                          <div className="keeper-unknown">?</div>
                        )}
                        <span className="keeper-name">{seen ? sp.name : '???'}</span>
                        {seen ? <TypeChips types={sp.types} small /> : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}

          {tab === 'help' ? (
            <div className="guide">
              <div className="guide-col">
                <h3>Controls</h3>
                <p>
                  {keyText(prefs.get().keys.up)}, {keyText(prefs.get().keys.down)},{' '}
                  {keyText(prefs.get().keys.left)}, {keyText(prefs.get().keys.right)} to walk.{' '}
                  {keyText(prefs.get().keys.confirm)} to talk, read, and open doors.
                </p>
                <p>
                  {keyText(prefs.get().keys.menu)} opens this menu. {keyText(prefs.get().keys.cancel)}{' '}
                  goes back; from the world it opens this menu too. Inside the menu,{' '}
                  {keyText(prefs.get().keys.left)} / {keyText(prefs.get().keys.right)} or Tab switch
                  pages. Holding {keyText(prefs.get().keys.run)} runs. In battle, keys 1–4 pick a move.
                  Change all of these in Settings → Controls.
                </p>
                <h3>Capturing</h3>
                <p>
                  Throw a device at a wild Undermon. A weakened Undermon, or one with a status, is
                  easier to catch. A device tuned to its type works three times better; a device for
                  a type that beats it works half as well.
                </p>
                <p>Sleep and frostbite make an Undermon twice as easy to catch.</p>
                <h3>Running</h3>
                <p>
                  In a wild battle, Run on the battle menu is a flat 80% chance to get away. A failed
                  attempt spends the turn and the foe answers before you can try again. Trainer
                  battles cannot be run from at all.
                </p>
              </div>
              <div className="guide-col">
                <h3>Types</h3>
                {TYPES.map((t) => (
                  <div key={t} className="guide-type">
                    <span className="guide-swatch" style={{ background: TYPE_STYLE[t].main }} />
                    <strong>{t}</strong>
                    <span>
                      beats {strongAgainst(t).join(' and ')} · weak to {weakTo(t).join(' and ')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="guide-col guide-wide">
                <h3>Full type matrix</h3>
                <p>
                  Attacker down the side, defender across the top. A dual type multiplies both
                  columns, so 4× and ¼× are possible. This is the exact table the battle uses.
                </p>
                <div className="type-matrix-wrap">
                  <table className="type-matrix" aria-label="Type effectiveness matrix">
                    <thead>
                      <tr>
                        <th scope="col">Atk ↓</th>
                        {TYPES.map((t) => (
                          <th key={t} scope="col">
                            {t}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {TYPES.map((attack) => (
                        <tr key={attack}>
                          <th scope="row">{attack}</th>
                          {TYPES.map((defend) => {
                            const mult = typeMult(attack, defend);
                            return (
                              <td
                                key={defend}
                                className={mult > 1 ? 'type-sup' : mult < 1 ? 'type-res' : ''}
                                title={`${attack} against ${defend}: ${mult}×`}
                              >
                                {mult > 1 ? '2×' : mult < 1 ? '½×' : '·'}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="type-matrix-key">
                  <span className="type-sup">2×</span> super effective ·{' '}
                  <span className="type-res">½×</span> resisted · dot (·) neutral
                </p>
              </div>
            </div>
          ) : null}

          {tab === 'map' ? <ZoneMap /> : null}

          {tab === 'options' ? <SettingsPanel /> : null}
        </div>
      </div>
    </div>
  );
}

export function ShopOverlay() {
  const s = game.s;
  return (
    <div className="overlay" onClick={() => game.closeMenu()}>
      <div className="menu-card shop-card" onClick={(e) => e.stopPropagation()}>
        <div className="menu-head">
          <span className="menu-title">{game.shopName ? `${game.shopName}'s stall` : "Harlow's stall"}</span>
          <div className="menu-meta">
            <span className="money">₽{s.money}</span>
            <button className="btn btn-sm btn-ghost" onClick={() => game.closeMenu()}>
              Close
            </button>
          </div>
        </div>
        <div className="shop-list">
          {game.shopStock.map((id) => {
            const item = getItem(id);
            return (
              <div key={id} className="shop-row">
                <span className="shop-name">{item.name}</span>
                <span className="shop-desc">{item.desc}</span>
                <span className="shop-price">₽{item.price}</span>
                <button
                  className="mini-btn"
                  disabled={s.money < item.price}
                  onClick={() => game.buy(id)}
                >
                  Buy
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
