import { displayName, speciesOf, statsOf } from '../game/creature';
import { getItem } from '../game/items';
import { journalState } from '../game/journal';
import { sfx } from '../game/sfx';
import { game } from '../game/store';
import { TYPES, TYPE_STYLE, strongAgainst } from '../game/types';
import { HpBar, StatusChip, TypeChips, XpBar } from './bits';
import { CreatureSprite } from './sprites';

type Tab = 'journal' | 'party' | 'bag' | 'dex' | 'help' | 'options';

const TABS: { id: Tab; label: string }[] = [
  { id: 'journal', label: 'Journal' },
  { id: 'party', label: 'Party' },
  { id: 'bag', label: 'Bag' },
  { id: 'dex', label: 'Guide' },
  { id: 'help', label: 'Help' },
  { id: 'options', label: 'Options' },
];

export function MenuOverlay() {
  const s = game.s;
  const tab: Tab =
    game.menu === 'bag' ||
    game.menu === 'dex' ||
    game.menu === 'help' ||
    game.menu === 'journal' ||
    game.menu === 'options'
      ? game.menu
      : 'party';

  const flags = s.flags;
  const wardensBeaten = Object.keys(flags).filter((k) => k.startsWith('beat_')).length;
  const keepers = game.keepersCaught();
  const journal = journalState({
    flags,
    caught: s.caught.length,
    partySize: s.party.length,
    keepersCaught: keepers,
  });
  const goals = journal.goals;
  const doneCount = journal.done;

  return (
    <div className="overlay" onClick={() => game.closeMenu()}>
      <div className="menu-card" onClick={(e) => e.stopPropagation()}>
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

        <div className="menu-body">
          {tab === 'journal' ? (
            <>
              <div className="menu-section">
                <strong className="card-title">Journal</strong>
                <span>
                  {doneCount} of {goals.length} aims done · {s.caught.length} recorded
                </span>
              </div>
              <div className="journal">
                <div className="journal-main">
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
                    <strong>{flags['sigilHollow'] ? 1 : 0}/8</strong>
                  </div>
                  <div className="journal-stat">
                    <span>Caught</span>
                    <strong>
                      {s.caught.length}/{game.totalSpecies()}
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
                  <div className="journal-stat">
                    <span>Purse</span>
                    <strong>₽{s.money}</strong>
                  </div>
                </aside>
              </div>
            </>
          ) : null}

          {tab === 'party' ? (
            <>
              <div className="menu-section">
                <strong className="card-title">Your team</strong>
                <span>{s.party.length} of 6 slots</span>
              </div>
              {s.party.length === 0 ? (
                <p className="empty">You have no creatures yet. Rook is waiting in his workshop.</p>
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
                        </div>
                      </div>
                    );
                  })}
                </div>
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
                  Seen {s.seen.length} · Caught {game.dexList().length} of {game.totalSpecies()}
                </span>
              </div>
              <div className="dex-grid">
                {game.dexList().map((sp) => (
                  <div key={sp.id} className="dex-card">
                    <CreatureSprite species={sp} className="dex-sprite" />
                    <span className="dex-name">{sp.name}</span>
                    <span className="dex-no">#{String(sp.id).padStart(3, '0')}</span>
                    <TypeChips types={sp.types} small />
                  </div>
                ))}
                {game.dexList().length === 0 ? (
                  <p className="empty">Nothing caught yet. The Millrace Path is full of things.</p>
                ) : null}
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
                <p>Arrows or WASD to walk. Space or Enter to talk, read, and open doors.</p>
                <p>M opens this menu. In battle, keys 1–4 pick a move.</p>
                <h3>Capturing</h3>
                <p>
                  Weaken a creature and put a status on it, then throw a device. A device tuned to
                  the creature's type works three times better; a device for a type that beats it
                  works half as well.
                </p>
                <p>Sleep and frostbite make a creature twice as easy to catch.</p>
              </div>
              <div className="guide-col">
                <h3>Types</h3>
                {TYPES.map((t) => (
                  <div key={t} className="guide-type">
                    <span className="guide-swatch" style={{ background: TYPE_STYLE[t].main }} />
                    <strong>{t}</strong>
                    <span>beats {strongAgainst(t).join(' and ')}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {tab === 'options' ? (
            <div className="guide">
              <div className="guide-col">
                <h3>Text speed</h3>
                <div className="opt-row">
                  {['Slow', 'Normal', 'Fast', 'Instant'].map((label, i) => (
                    <button
                      key={label}
                      className={`mini-btn${s.settings.textSpeed === i ? ' on' : ''}`}
                      onClick={() => game.setTextSpeed(i)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <h3>Motion</h3>
                <div className="opt-row">
                  <button
                    className={`mini-btn${s.settings.reducedMotion ? '' : ' on'}`}
                    onClick={() => s.settings.reducedMotion && game.toggleMotion()}
                  >
                    Full
                  </button>
                  <button
                    className={`mini-btn${s.settings.reducedMotion ? ' on' : ''}`}
                    onClick={() => !s.settings.reducedMotion && game.toggleMotion()}
                  >
                    Reduced
                  </button>
                </div>
                <p className="opt-note">
                  Reduced turns off bobbing, screen shake and zone wipes — steadier on the eyes.
                </p>
              </div>
              <div className="guide-col">
                <h3>Sound</h3>
                <div className="opt-row">
                  <button
                    className={`mini-btn${sfx.muted ? '' : ' on'}`}
                    onClick={() => sfx.muted && game.toggleSound()}
                  >
                    On
                  </button>
                  <button
                    className={`mini-btn${sfx.muted ? ' on' : ''}`}
                    onClick={() => !sfx.muted && game.toggleSound()}
                  >
                    Off
                  </button>
                </div>
                <p className="opt-note">
                  Everything you hear is synthesised in the browser; there are no audio files.
                </p>
                <h3>Saving</h3>
                <p className="opt-note">
                  The game saves itself whenever you change zone or finish a battle. There is one
                  save slot, named {s.name}.
                </p>
              </div>
            </div>
          ) : null}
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
