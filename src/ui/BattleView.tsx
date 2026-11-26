import { useEffect, useRef, useState } from 'react';
import { displayName, speciesOf, statsOf } from '../game/creature';
import { sfx } from '../game/sfx';
import { game } from '../game/store';
import { TYPE_STYLE } from '../game/types';
import { HpBar, StatusChip, TypeChips, XpBar } from './bits';
import { CreatureSprite } from './sprites';

type Panel = 'main' | 'moves' | 'bag' | 'party';

export function BattleView() {
  const b = game.battle;
  if (!b) return null;

  const active = game.s.party[b.activeIndex];
  const activeSpecies = speciesOf(active);
  const activeStats = statsOf(active);
  const foeSpecies = speciesOf(b.foe);
  const foeStats = statsOf(b.foe);
  const over = b.over;

  const [panel, setPanel] = useState<Panel>('main');
  const [bagTab, setBagTab] = useState<'items' | 'devices'>('items');
  const [hit, setHit] = useState<'foe' | 'me' | null>(null);
  const [pop, setPop] = useState<{ side: 'foe' | 'me'; amount: number; heal: boolean } | null>(
    null,
  );
  const [idle, setIdle] = useState(0);

  // Creatures breathe: the second frame of every sprite is a one-pixel shift.
  useEffect(() => {
    const t = window.setInterval(() => setIdle((f) => (f ? 0 : 1)), 720);
    return () => window.clearInterval(t);
  }, []);
  const prevHp = useRef({ foe: b.foe.hp, me: active.hp });

  // Flash and shake whoever just lost health, and float the number that did it.
  useEffect(() => {
    const prev = prevHp.current;
    const foeDelta = b.foe.hp - prev.foe;
    const meDelta = active.hp - prev.me;
    prevHp.current = { foe: b.foe.hp, me: active.hp };
    const side = foeDelta !== 0 ? 'foe' : meDelta !== 0 ? 'me' : null;
    if (!side) return;
    const delta = side === 'foe' ? foeDelta : meDelta;
    setHit(side);
    setPop({ side, amount: Math.abs(delta), heal: delta > 0 });
    const a = window.setTimeout(() => setHit(null), 340);
    const c = window.setTimeout(() => setPop(null), 820);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(c);
    };
  }, [b.foe.hp, active.hp]);

  // B backs out of an open panel, exactly like the GBA cancel button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'x' || e.key === 'X' || e.key === 'Escape' || e.key === 'Backspace') {
        if (panel !== 'main') {
          e.preventDefault();
          setPanel('main');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  // The engine raises explicit cues; this only plays the ones it has not played.
  const playedCues = useRef(0);
  useEffect(() => {
    const cues = b.events;
    if (cues.length < playedCues.current) playedCues.current = 0;
    for (let i = playedCues.current; i < cues.length; i++) {
      const cue = cues[i];
      if (cue === 'levelUp') sfx.levelUp();
      else if (cue === 'faint') sfx.faint();
      else if (cue === 'capture') sfx.caught();
      else sfx.heal();
    }
    playedCues.current = cues.length;
  }, [b.events.length]);

  useEffect(() => {
    if (b.phase === 'choose') setPanel('main');
    if (b.phase === 'party') setPanel('party');
  }, [b.phase, b.activeIndex]);

  const moves = game.usableMoves(active);
  const outOfPp = moves.every((m) => game.movePp(active, m.id) <= 0);
  const dark = TYPE_STYLE[foeSpecies.types[0]].dark;
  const gradient = `linear-gradient(180deg, ${dark} 0 18%, #18242f 18% 70%, #101820 70% 100%)`;

  return (
    <div className="battle-screen" style={{ background: gradient }}>
      <div className="battle-glow" />

      <div className="battle-info foe-info">
        <div className="info-row">
          <span className="info-name">{b.foeName}</span>
          <span className="info-lv">Lv {b.foe.level}</span>
        </div>
        <div className="info-types">
          <TypeChips types={foeSpecies.types} small />
          <StatusChip status={b.foe.status} />
        </div>
        <HpBar hp={b.foe.hp} max={foeStats.maxHp} />
      </div>

      <div className={`battle-foe ${hit === 'foe' ? 'struck' : ''}`}>
        <CreatureSprite species={foeSpecies} className="battle-sprite foe-sprite" frame={idle} />
        {pop && pop.side === 'foe' ? (
          <span className={`dmg-pop${pop.heal ? ' heal' : ''}`}>
            {pop.heal ? '+' : '−'}
            {pop.amount}
          </span>
        ) : null}
      </div>

      <div className={`battle-player ${hit === 'me' ? 'struck' : ''}`}>
        <CreatureSprite
          species={activeSpecies}
          className="battle-sprite player-sprite"
          frame={idle}
          flip
        />
        {pop && pop.side === 'me' ? (
          <span className={`dmg-pop${pop.heal ? ' heal' : ''}`}>
            {pop.heal ? '+' : '−'}
            {pop.amount}
          </span>
        ) : null}
      </div>

      <div className="battle-info player-info">
        <div className="info-row">
          <span className="info-name">{displayName(active)}</span>
          <span className="info-lv">Lv {active.level}</span>
        </div>
        <div className="info-types">
          <TypeChips types={activeSpecies.types} small />
          <StatusChip status={active.status} />
        </div>
        <HpBar hp={active.hp} max={activeStats.maxHp} />
        <div className="hp-numbers">
          {active.hp} / {activeStats.maxHp}
        </div>
        <XpBar frac={game.xpFraction(active)} />
      </div>

      <div className="battle-console">
        <div className="console-log">
          {b.log.slice(-5).map((line, i) => (
            <p
              key={`${b.log.length}-${i}`}
              className={i === b.log.length - 1 ? 'log-line last' : 'log-line'}
            >
              {line}
            </p>
          ))}
          {b.phase === 'busy' ? <span className="log-wait">…</span> : null}
        </div>
        <div className="console-menu">
          <button
            className="battle-btn"
            disabled={b.phase !== 'choose'}
            onClick={() => setPanel(panel === 'moves' ? 'main' : 'moves')}
          >
            Fight
          </button>
          <button
            className="battle-btn"
            disabled={b.phase !== 'choose'}
            onClick={() => {
              setBagTab('items');
              setPanel(panel === 'bag' ? 'main' : 'bag');
            }}
          >
            Bag
          </button>
          <button
            className="battle-btn"
            disabled={b.phase !== 'choose'}
            onClick={() => setPanel(panel === 'party' ? 'main' : 'party')}
          >
            Party
          </button>
          <button className="battle-btn" disabled={b.phase !== 'choose'} onClick={() => game.flee()}>
            Run
          </button>
        </div>
      </div>

      {panel === 'moves' && b.phase === 'choose' ? (
        <div className="panel-card">
          <div className="card-head">
            <span className="card-title">Moves</span>
            <span className="card-meta">
              {displayName(active)} · Lv {active.level}
            </span>
            <button className="mini-btn" onClick={() => setPanel('main')}>
              Back
            </button>
          </div>
          <div className="card-body">
            <div className="moves-grid">
              {moves.map((m, i) => {
                const pp = game.movePp(active, m.id);
                const spent = pp <= 0;
                return (
                  <button
                    key={m.id}
                    className={`move-btn ${spent ? 'spent' : ''}`}
                    disabled={spent || outOfPp}
                    onClick={() => {
                      sfx.hit();
                      game.useBattleMove(i);
                    }}
                  >
                    <span className="move-swatch" style={{ background: TYPE_STYLE[m.type].main }} />
                    <span className="move-body">
                      <span className="move-name">{m.name}</span>
                      <span className="move-meta">
                        {m.power > 0 ? `${m.power} power` : 'no damage'} · {m.acc}% acc
                      </span>
                    </span>
                    <span className="move-pp">
                      {pp}/{m.pp}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {outOfPp ? (
            <div className="card-foot">
              <button className="btn btn-primary" onClick={() => game.struggle()}>
                Struggle
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {panel === 'bag' && b.phase === 'choose' ? (
        <div className="panel-card">
          <div className="card-head">
            <span className="card-title">Bag</span>
            <span className="card-meta">{bagTab === 'items' ? 'Healing' : 'Devices'}</span>
            <button className="mini-btn" onClick={() => setPanel('main')}>
              Back
            </button>
          </div>
          <div className="card-body">
            <div className="bag-tabs">
              <button
                className={`tab ${bagTab === 'items' ? 'on' : ''}`}
                onClick={() => setBagTab('items')}
              >
                Items
              </button>
              <button
                className={`tab ${bagTab === 'devices' ? 'on' : ''}`}
                onClick={() => setBagTab('devices')}
              >
                Devices
              </button>
            </div>
            <div className="bag-list">
              {bagTab === 'items'
                ? game
                    .bagEntries()
                    .filter((e) => e.item.kind === 'heal' || e.item.kind === 'status')
                    .map((e) => (
                      <button
                        key={e.item.id}
                        className="bag-row"
                        onClick={() => game.useBattleItem(e.item.id)}
                      >
                        <span className="bag-name">{e.item.name}</span>
                        <span className="bag-desc">{e.item.desc}</span>
                        <span className="bag-count">×{e.count}</span>
                      </button>
                    ))
                : game.bagEntries('device').map((e) => (
                    <button
                      key={e.item.id}
                      className="bag-row"
                      onClick={() => game.useBattleItem(e.item.id)}
                    >
                      <span className="bag-name">{e.item.name}</span>
                      <span className="bag-desc">{e.item.desc}</span>
                      <span className="bag-count">×{e.count}</span>
                    </button>
                  ))}
              {bagTab === 'items' &&
              game.bagEntries().filter((e) => e.item.kind === 'heal' || e.item.kind === 'status')
                .length === 0 ? (
                <p className="empty">Nothing useful in the bag.</p>
              ) : null}
              {bagTab === 'devices' && game.bagEntries('device').length === 0 ? (
                <p className="empty">No capture devices left.</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {(panel === 'party' || b.phase === 'party') && (b.phase === 'choose' || b.phase === 'party') ? (
        <div className="panel-card">
          <div className="card-head">
            <span className="card-title">Party</span>
            <span className="card-meta">
              {b.mustSwitch ? `${displayName(active)} is down — send out another` : 'Switch out'}
            </span>
            {!b.mustSwitch ? (
              <button className="mini-btn" onClick={() => setPanel('main')}>
                Back
              </button>
            ) : null}
          </div>
          <div className="card-body">
            <div className="switch-grid">
              {game.s.party.map((c, i) => {
                const sp = speciesOf(c);
                const st = statsOf(c);
                return (
                  <button
                    key={c.uid}
                    className={`switch-card ${i === b.activeIndex ? 'active' : ''} ${c.hp <= 0 ? 'fainted' : ''}`}
                    disabled={c.hp <= 0 || i === b.activeIndex}
                    onClick={() => game.switchTo(i)}
                  >
                    <CreatureSprite species={sp} className="switch-sprite" />
                    <span className="switch-name">{displayName(c)}</span>
                    <span className="switch-lv">Lv {c.level}</span>
                    <HpBar hp={c.hp} max={st.maxHp} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {over ? (
        <div className="over-overlay">
          <div className={`over-card result-${over.result}`}>
            <p className="over-kicker">Battle over</p>
            <h2>{over.title}</h2>
            <p className="over-sub">{over.subtitle}</p>
            {over.caughtName ? <CreatureSprite species={foeSpecies} className="over-sprite" /> : null}
            <div className="over-lines">
              {over.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
            <button className="btn btn-primary" onClick={() => game.endBattle()}>
              Continue
            </button>
          </div>
        </div>
      ) : null}

      {b.kind === 'trainer' && b.trainer ? (
        <div className="trainer-tag">
          {b.trainer.title ?? 'Trainer'} {b.trainer.name} ·{' '}
          {b.foeTeam.filter((c) => c.hp > 0).length} left
        </div>
      ) : null}
    </div>
  );
}
