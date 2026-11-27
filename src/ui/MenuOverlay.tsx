import { useEffect, useRef, useState } from 'react';
import { displayName, speciesOf, statsOf } from '../game/creature';
import { KEEPERS, SPECIES, getSpecies, speciesByName } from '../game/creatures';
import { GUIDE, GUIDE_LINES, GUIDE_NO } from '../game/guide';
import { keyText } from '../game/keys';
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

const TABS: { id: Tab; label: string }[] = [
  { id: 'journal', label: 'Journal' },
  { id: 'party', label: 'Party' },
  { id: 'bag', label: 'Bag' },
  { id: 'dex', label: 'Guide' },
  { id: 'map', label: 'Map' },
  { id: 'help', label: 'Help' },
  { id: 'options', label: 'Settings' },
];

const MAP_SCALE = 6;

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

/** A schematic of the outdoor world, drawn from the zones' own grid offsets. */
function ZoneMap() {
  const outdoor = Object.values(ZONES).filter((z) => z.world);
  const minX = Math.min(...outdoor.map((z) => z.world!.x));
  const minY = Math.min(...outdoor.map((z) => z.world!.y));
  const maxX = Math.max(...outdoor.map((z) => z.world!.x + z.tiles[0].length));
  const maxY = Math.max(...outdoor.map((z) => z.world!.y + z.tiles.length));
  const w = (maxX - minX) * MAP_SCALE;
  const h = (maxY - minY) * MAP_SCALE;
  const here = game.zone().id;
  const indoors = Object.values(ZONES).filter((z) => !z.world && z.kind === 'interior');

  return (
    <div className="map-tab">
      <div className="menu-section">
        <strong className="card-title">The Hollow and the moor</strong>
        <span>
          {outdoor.filter((z) => game.s.flags[`visited_${z.id}`]).length} of {outdoor.length}{' '}
          stretches walked
        </span>
      </div>

      <svg
        className="zone-map"
        viewBox={`0 0 ${w} ${h}`}
        width={w}
        height={h}
        role="img"
        aria-label="Map of the hollows, the moor and the foundry"
      >
        <rect x={0} y={0} width={w} height={h} fill="#12100e" />
        {outdoor.map((z) => {
          const x = (z.world!.x - minX) * MAP_SCALE;
          const y = (z.world!.y - minY) * MAP_SCALE;
          const zw = z.tiles[0].length * MAP_SCALE;
          const zh = z.tiles.length * MAP_SCALE;
          const seen = !!game.s.flags[`visited_${z.id}`] || z.id === here;
          const fill =
            z.kind === 'town' ? (seen ? '#6b5a3a' : '#2a251d') : seen ? '#4a5a3a' : '#231f1a';
          const isFoundry = z.id === 'foundry_yard';
          return (
            <g key={z.id}>
              <rect
                x={x + 1}
                y={y + 1}
                width={zw - 2}
                height={zh - 2}
                fill={isFoundry && seen ? '#5a3a2a' : fill}
                stroke={z.id === here ? '#e8b64c' : '#3a332a'}
                strokeWidth={z.id === here ? 3 : 1}
              />
              {seen ? (
                <text x={x + 8} y={y + zh / 2 + 4} className="zone-map-label">
                  {z.name}
                </text>
              ) : null}
            </g>
          );
        })}
        {(() => {
          const z = game.zone();
          if (!z.world) return null;
          const cx = (z.world.x - minX + game.player.x) * MAP_SCALE + MAP_SCALE / 2;
          const cy = (z.world.y - minY + game.player.y) * MAP_SCALE + MAP_SCALE / 2;
          return <circle cx={cx} cy={cy} r={5} fill="#ffd76a" stroke="#2a1d10" strokeWidth={2} />;
        })()}
      </svg>

      <div className="map-legend">
        <span>
          <i style={{ background: '#6b5a3a' }} /> town
        </span>
        <span>
          <i style={{ background: '#4a5a3a' }} /> route
        </span>
        <span>
          <i style={{ background: '#5a3a2a' }} /> foundry
        </span>
        <span>
          <i style={{ background: '#ffd76a', borderRadius: '50%' }} /> you
        </span>
      </div>

      <div className="menu-section">
        <strong className="card-title">Indoors</strong>
        <span>
          {indoors
            .filter((z) => game.s.flags[`visited_${z.id}`])
            .map((z) => z.name)
            .join(' · ') || 'None yet.'}
        </span>
      </div>
    </div>
  );
}

export function MenuOverlay() {
  const s = game.s;
  const [dexFilter, setDexFilter] = useState<'all' | 'caught' | 'missing'>('all');
  const [boxSort, setBoxSort] = useState<BoxSort>(prefs.get().boxSort);
  const [releaseUid, setReleaseUid] = useState<string | null>(null);
  const boxed = [...s.box].sort((a, b) => {
    const sa = speciesOf(a);
    const sb = speciesOf(b);
    if (boxSort === 'level') return b.level - a.level || sa.id - sb.id;
    if (boxSort === 'name') return displayName(a).localeCompare(displayName(b)) || b.level - a.level;
    return sa.id - sb.id || b.level - a.level;
  });
  const releaseTarget = releaseUid ? s.box.find((c) => c.uid === releaseUid) : undefined;
  const caught = new Set(s.caught);
  const caughtCount = game.guideCaughtCount();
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

  const flags = s.flags;
  const wardensBeaten = countWardensBeaten(flags);
  const peakRematch = rematchPeak(flags);
  const highestLevel = game.highestLevel();
  const postgameWins = Number(flags.postgameWins) || 0;
  const ledger = trainerLedger(flags);
  const ledgerBeaten = ledger.filter((entry) => entry.beaten).length;
  const keepers = game.keepersCaught();
  const journal = journalState({
    flags,
    caught: s.caught.length,
    guideCaught: game.guideCaughtCount(),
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
        className={`menu-card${tab === 'options' ? ' menu-wide' : ''}`}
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
                  {doneCount} of {goals.length} aims done · {game.guideCaughtCount()} recorded
                </span>
              </div>
              <div className="journal">
                <div className="journal-main">
                  <div className="journal-chapter">{journal.chapter.title}</div>
                  {flags.creditsSeen ? (
                    <p className="journal-note">
                      The long road: wild Undermon now follow your party’s median level, up to
                      Lv. 100. Early routes ease down as much as six levels; the last routes keep
                      the cap, so Lv. 100 stays reachable. A single high-level partner will not
                      pin the road while you train a new catch. Trainer rematches keep their
                      authored ladders.
                    </p>
                  ) : null}
                  <div className="journal-meter">
                    <div
                      className="journal-meter-fill"
                      style={{ width: `${(doneCount / goals.length) * 100}%` }}
                    />
                  </div>
                  <ol className="goal-list">
                    {goals.map((g) => (
                      <li key={g.label} className={`goal ${g.done ? 'done' : ''}`}>
                        <span className="goal-mark">{g.done ? '✓' : '·'}</span>
                        <span className="goal-label">{g.label}</span>
                        {g.note ? <span className="goal-note">{g.note}</span> : null}
                      </li>
                    ))}
                  </ol>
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
                      {game.guideCaughtCount()}/{game.totalSpecies()}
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
                          </div>
                          <XpBar frac={game.xpFraction(c)} />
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
                {GUIDE_LINES.map((line) => {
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
                  goes back; from the world it opens this menu too. Holding{' '}
                  {keyText(prefs.get().keys.run)} runs. In battle, keys 1–4 pick a move. Change all of
                  these in Settings → Controls.
                </p>
                <h3>Capturing</h3>
                <p>
                  Weaken an Undermon and put a status on it, then throw a device. A device tuned to
                  the Undermon's type works three times better; a device for a type that beats it
                  works half as well.
                </p>
                <p>Sleep and frostbite make an Undermon twice as easy to catch.</p>
                <h3>Running</h3>
                <p>
                  In a wild battle, Run is a flat 80% chance to get away. A failed attempt spends the
                  turn and the foe answers before you can try again. Trainer battles cannot be run
                  from at all.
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
          <span className="menu-title">Harlow's stall</span>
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
