import { ruleById } from '../game/wardenRule';
import { useEffect, useRef, useState } from 'react';
import { displayName, speciesOf, statsOf, xpNeeded } from '../game/creature';
import { actionForCode } from '../game/keys';
import { prefs } from '../game/prefs';
import { sfx } from '../game/sfx';
import { MERCY_CALM, game } from '../game/store';
import type { BattleEvent } from '../game/store';
import { TYPE_STYLE } from '../game/types';
import { TRAINER_CLASS_FRAME, trainerClassOf } from '../game/zones';
import { WEATHER_BOOST, WEATHER_NAME } from '../game/weather';
import { HpBar, StatusChip, TypeChips, XpBar } from './bits';
import { CreatureSprite } from './sprites';
import { BattleArena } from './BattleArena';
import { StrikeMeter } from './StrikeMeter';
import { ChargeMeter } from './ChargeMeter';
import { RiskRoll } from './RiskRoll';
import { KIND_LABEL, kindHint, strikeKindOf } from '../game/strike';
import type { StrikeKind } from '../game/strike';
import { spareReady as calmEnough } from '../game/act';

type Panel = 'main' | 'moves' | 'act' | 'bag' | 'party' | 'mercy';

/** One floating number. `heal` decides both its colour and whether it shakes. */
interface Pop {
  id: number;
  side: 'foe' | 'me';
  amount: number;
  heal: boolean;
  /** The multiplier the strike was paid at, printed beside the number. */
  mult?: number;
}

const CUE_SOUND: Record<BattleEvent, () => void> = {
  levelUp: sfx.levelUp,
  faint: sfx.faint,
  capture: sfx.caught,
  heal: sfx.heal,
  missFoe: sfx.miss,
  missMe: sfx.miss,
};

/**
 * How long the picture holds on the frame a hit lands. Long enough to feel like
 * impact, short enough that the turn is not waiting on it: the log keeps
 * running underneath and the player can still skip lines.
 */
const HITSTOP_MS = 55;
/** One dodge, matching the 0.32 s keyframe in `styles.css`. */
const DODGE_MS = 320;
/**
 * The lean in before the hit lands.
 *
 * Every damaging move used to resolve on the same frame as the press, so the
 * attack pose, the number and the shake all arrived together and the swing had
 * no beginning. The pose now starts first and the store is called a beat later:
 * the player sees the creature commit, then the hit, then the recoil. It is
 * short enough to sit inside the log's own first beat.
 */
const WINDUP_MS = 150;
/** The attacker comes out of the strike and settles, instead of posing for a beat. */
const RECOIL_MS = 220;

/** Keep long foe names inside the card without letting them crowd the level. */
function infoNameClass(name: string): string {
  return name.length > 14 ? 'info-name long' : 'info-name';
}

/**
 * The active creature's vitals, repeated in every battle panel. An open panel
 * is drawn over the player's own card, so without this a player picks a move,
 * an item or a spare without being able to see their health.
 */
function Vitals({ name, hp, max }: { name: string; hp: number; max: number }) {
  return (
    <span className="card-vitals" title={`${name} — ${hp} of ${max} HP`}>
      <span className="vitals-name">{name}</span>
      <span className="vitals-bar">
        <HpBar hp={hp} max={max} />
      </span>
      <span className="vitals-hp">
        {hp}/{max}
      </span>
    </span>
  );
}

export function BattleView() {
  const b = game.battle;
  if (!b) return null;

  const active = game.s.party[b.activeIndex];
  const activeSpecies = speciesOf(active);
  const activeStats = statsOf(active);
  const foeSpecies = speciesOf(b.foe);
  const foeStats = statsOf(b.foe);
  const over = b.over;
  const trainerClass = b.trainer ? trainerClassOf(b.trainer) : undefined;
  const trainerLabel =
    trainerClass === 'warden' ? 'Warden' : trainerClass === 'pilgrim' ? 'Pilgrim' : 'Route ace';

  const [panel, setPanel] = useState<Panel>('main');
  // The class frame is a first-meeting beat, not a banner over every rematch.
  const [trainerIntro, setTrainerIntro] = useState(!!b.trainer && !b.rematchTier);
  useEffect(() => {
    if (!trainerIntro) return;
    const t = window.setTimeout(() => setTrainerIntro(false), 2800);
    // It is character, not a gate: any press or click clears it now, and the
    // 2.8 s is only there for a player who wants to read it. Capture so the
    // battle's own confirm key cannot be swallowed by a dead banner.
    const dismiss = () => setTrainerIntro(false);
    window.addEventListener('pointerdown', dismiss, { capture: true, once: true });
    window.addEventListener('keydown', dismiss, { capture: true, once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('pointerdown', dismiss, true);
      window.removeEventListener('keydown', dismiss, true);
    };
  }, [trainerIntro]);
  const [bagTab, setBagTab] = useState<'items' | 'devices'>('items');
  const [strike, setStrike] = useState<{
    index: number;
    name: string;
    kind: StrikeKind;
    power: number;
  } | null>(null);
  // Set from the meter's answer until the damage lands, so the number can show
  // what the choice was worth.
  const lastResolve = useRef<{ mult: number } | null>(null);
  const [striking, setStriking] = useState(false);
  // A one-shot settle on the foe when an act is accepted, so the calm is seen
  // on the creature, not only on the pips.
  const [calmSettle, setCalmSettle] = useState(false);
  const seenCalm = useRef(b.calm);
  // The lunge outlives the timing meter: while the move resolves, the player's creature is posed into
  // its attack stance instead of standing in its idle loop behind the panel.
  const [lunge, setLunge] = useState(false);
  const [pops, setPops] = useState<{ foe: Pop | null; me: Pop | null }>({ foe: null, me: null });
  // Flash and shake whoever just changed health, and float the number that did
  // it. Identities are part of the comparison: a trainer's next creature starts
  // on a different uid, so it cannot inherit the last one's HP and print a hit
  // that never happened. Both sides are checked because one exchange changes
  // both in the same render.
  const seen = useRef({ foe: b.foe.uid, me: active.uid, foeHp: b.foe.hp, meHp: active.hp });
  const popId = useRef(0);
  // Impact: the frame holds, then the camera jolts. Both are skipped under the
  // save's "Reduced" animation setting, which already parks the shake.
  const [hitstop, setHitstop] = useState(false);
  const [dodge, setDodge] = useState({ foe: false, me: false });
  const impacts = useRef<number[]>([]);
  const screen = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      for (const t of impacts.current) window.clearTimeout(t);
    },
    [],
  );
  /**
   * The camera jolt, four frames of a few pixels.
   *
   * It is driven here rather than by a class because `.battle-screen` already
   * owns the battle-entry animation, and swapping `animation-name` to shake it
   * would replay that flash on every hit. An inline transform touches no other
   * rule.
   */
  const joltCamera = () => {
    const el = screen.current;
    if (!el) return;
    const steps = ['translate(-4px, 2px)', 'translate(3px, -2px)', 'translate(-1px, 1px)', ''];
    steps.forEach((tf, i) =>
      impacts.current.push(
        window.setTimeout(() => {
          if (el.isConnected) el.style.transform = tf;
        }, i * 40),
      ),
    );
  };
  useEffect(() => {
    const prev = seen.current;
    seen.current = { foe: b.foe.uid, me: active.uid, foeHp: b.foe.hp, meHp: active.hp };
    const fresh: Pop[] = [];
    if (prev.foe === b.foe.uid && prev.foeHp !== b.foe.hp) {
      const delta = b.foe.hp - prev.foeHp;
      const mult = delta < 0 ? lastResolve.current?.mult : undefined;
      fresh.push({
        id: (popId.current += 1),
        side: 'foe',
        amount: Math.abs(delta),
        heal: delta > 0,
        mult,
      });
      lastResolve.current = null;
    }
    if (prev.me === active.uid && prev.meHp !== active.hp) {
      const delta = active.hp - prev.meHp;
      fresh.push({ id: (popId.current += 1), side: 'me', amount: Math.abs(delta), heal: delta > 0 });
    }
    if (!fresh.length) return;
    // The punch lands when the damage does, not when the button was pressed.
    if (fresh.some((p) => !p.heal)) {
      sfx.hit();
      if (!game.s.settings.reducedMotion) {
        // Hold the impact frame, then jolt. The hold is the hitstop: the sprite's
        // own shake is paused by `.battle-screen.hitstop`, and the white-hot
        // flash it would have started with is drawn statically instead.
        setHitstop(true);
        impacts.current.push(
          window.setTimeout(() => {
            setHitstop(false);
            joltCamera();
          }, HITSTOP_MS),
        );
      }
    }
    setPops((p) => ({
      foe: fresh.find((x) => x.side === 'foe') ?? p.foe,
      me: fresh.find((x) => x.side === 'me') ?? p.me,
    }));
  }, [b.foe.uid, b.foe.hp, active.uid, active.hp]);

  useEffect(() => {
    if (b.calm <= seenCalm.current) {
      seenCalm.current = b.calm;
      return;
    }
    seenCalm.current = b.calm;
    if (game.s.settings.reducedMotion) return;
    setCalmSettle(true);
    const t = window.setTimeout(() => setCalmSettle(false), 560);
    return () => window.clearTimeout(t);
  }, [b.calm]);

  // One sweep clears every number together; a new hit restarts it.
  useEffect(() => {
    if (!pops.foe && !pops.me) return;
    const t = window.setTimeout(() => setPops({ foe: null, me: null }), 820);
    return () => window.clearTimeout(t);
  }, [pops]);

  // The remappable cancel action backs out of an open battle panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (actionForCode(prefs.get().keys, e.code) === 'cancel' && panel !== 'main') {
        e.preventDefault();
        setPanel('main');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel]);

  // While the log is running, a press advances it. The turn itself cannot be
  // hurried — only the reading, which is five seconds of it at the default
  // speed.
  useEffect(() => {
    if (b.phase !== 'busy') return;
    const onKey = (e: KeyboardEvent) => {
      const action = actionForCode(prefs.get().keys, e.code);
      if (action === 'confirm' || action === 'cancel' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        game.skipBattleLine();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [b.phase]);

  // The engine raises explicit cues; this only plays the ones it has not played.
  // A miss also moves the defender out of the way, which is the third channel a
  // miss was missing: text, sound and now motion.
  const playedCues = useRef(0);
  useEffect(() => {
    const hop = (side: 'foe' | 'me') => {
      if (game.s.settings.reducedMotion) return;
      setDodge((d) => ({ ...d, [side]: true }));
      impacts.current.push(
        window.setTimeout(() => setDodge((d) => ({ ...d, [side]: false })), DODGE_MS),
      );
    };
    for (let i = playedCues.current; i < b.events.length; i++) {
      const cue = b.events[i];
      CUE_SOUND[cue]();
      if (cue === 'missFoe') hop('me');
      if (cue === 'missMe') hop('foe');
    }
    playedCues.current = b.events.length;
  }, [b.events.length]);

  useEffect(() => {
    if (b.phase === 'choose') setPanel('main');
    if (b.phase === 'party') setPanel('party');
    if (b.phase !== 'choose') setStrike(null);
  }, [b.phase, b.activeIndex]);

  const moves = game.usableMoves(active);
  const outOfPp = moves.every((m) => game.movePp(active, m.id) <= 0);

  /**
   * A picked move, from the press to the store.
   *
   * The lean in runs first and the turn is called when it lands, so the pose is
   * not decoration on top of a hit that already happened. Reduced motion skips
   * the lean and resolves at once, as it skips every other strike animation.
   */
  const resolveMove = (index: number, mult: number) => {
    lastResolve.current = { mult };
    setStrike(null);
    if (game.s.settings.reducedMotion) {
      game.useBattleMove(index, mult);
      return;
    }
    setStriking(true);
    setLunge(true);
    sfx.swing();
    impacts.current.push(
      window.setTimeout(() => {
        game.useBattleMove(index, mult);
        impacts.current.push(
          window.setTimeout(() => {
            setLunge(false);
            setStriking(false);
          }, RECOIL_MS),
        );
      }, WINDUP_MS),
    );
  };

  const pickMove = (index: number) => {
    const move = moves[index];
    if (!move) return;
    const kind = strikeKindOf(move);
    if (kind && kind !== 'plain') setStrike({ index, name: move.name, kind, power: move.power });
    else if (kind === 'plain') resolveMove(index, 1);
    else game.useBattleMove(index);
  };

  // The move panel keeps its old 1-4 promise; the kind decides what opens.
  useEffect(() => {
    if (b.phase !== 'choose' || (panel !== 'main' && panel !== 'moves') || strike || striking)
      return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || !/^[1-4]$/.test(e.key)) return;
      const index = Number(e.key) - 1;
      const move = moves[index];
      if (!move || game.movePp(active, move.id) <= 0) return;
      e.preventDefault();
      // The global 1–4 battle shortcut must not resolve the move behind the
      // meter; this listener owns the digit while the move panel is open.
      e.stopPropagation();
      pickMove(index);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [b.phase, panel, strike, striking, moves, active]);
  const spareReady = b.kind === 'wild' && calmEnough(b.calm, b.open);
  const foeStyle = TYPE_STYLE[foeSpecies.types[0]];
  const weather = game.zone().mood?.weather;
  const boostedTypes = weather ? WEATHER_BOOST[weather] : [];

  return (
    <div
      ref={screen}
      className={`battle-screen${panel === 'main' ? '' : ' panel-open'}${hitstop ? ' hitstop' : ''}`}
    >
      <BattleArena
        zone={game.zone()}
        accent={foeStyle.main}
        shade={foeStyle.dark}
        weather={weather}
        calm={b.calm}
        trainer={b.kind === 'trainer'}
      />
      {trainerClass && trainerIntro ? (
        <div className={`trainer-intro ${trainerClass}`} aria-hidden="true">
          <span className="trainer-intro-kicker">{trainerLabel}</span>
          <strong className="trainer-intro-name">
            {b.trainer?.title ? `${b.trainer.title} ` : ''}
            {b.trainer?.name}
          </strong>
          <span className="trainer-intro-line">{TRAINER_CLASS_FRAME[trainerClass]}</span>
        </div>
      ) : null}

      {weather ? (
        <div
          className={`battle-weather ${weather}`}
          title={`${WEATHER_NAME[weather]}: ${boostedTypes.join(' and ')} moves do 1.5× damage.`}
        >
          <span className="bw-name">{WEATHER_NAME[weather]}</span>
          <span className="bw-sep">·</span>
          <span className="bw-boost">
            {boostedTypes.join(' / ')} ×1.5
          </span>
        </div>
      ) : null}

      <div className="battle-info foe-info">
        {trainerClass ? (
          <div className={`trainer-class-tag ${trainerClass}`}>
            <span>{trainerLabel}</span>
            {b.rematchTier ? <small>Rematch {b.rematchTier}</small> : null}
          </div>
        ) : null}
        <div className="info-row">
          <span className={infoNameClass(b.foeName)} title={b.foeName}>
            {b.foeName}
          </span>
          <span className="info-lv">Lv {b.foe.level}</span>
        </div>
        <div className="info-types">
          <TypeChips types={foeSpecies.types} small />
          <StatusChip status={b.foe.status} />
          {spareReady ? (
            <span className="calm-chip" title="Calm enough to spare">
              CALM
            </span>
          ) : null}
        </div>
        {ruleById(b.trainer?.rule) ? (
          <div className="info-rule">
            <span className="rule-chip" title={ruleById(b.trainer?.rule)?.line}>
              RULE · {ruleById(b.trainer?.rule)?.hud}
            </span>
          </div>
        ) : null}
        <HpBar hp={b.foe.hp} max={foeStats.maxHp} />
      </div>

      <div
        key={b.foe.uid}
        className={`battle-foe ${pops.foe && !pops.foe.heal ? 'struck' : ''} ${dodge.foe ? 'dodged' : ''} ${b.foe.hp <= 0 ? 'fainted' : ''}${spareReady ? ' calmed' : ''}${calmSettle ? ' settle' : ''}`}
      >
        <CreatureSprite
          species={foeSpecies}
          className="battle-sprite foe-sprite"
          mood={b.foe.hp <= 0 ? 'faint' : pops.foe && !pops.foe.heal ? 'hurt' : 'idle'}
        />
        {pops.foe ? (
          <span
            className={`dmg-pop${pops.foe.heal ? ' heal' : ''}${
              pops.foe.mult && pops.foe.mult >= 1.65 ? ' big' : ''
            }`}
          >
            {pops.foe.heal ? '+' : '−'}
            {pops.foe.amount}
            {pops.foe.mult && pops.foe.mult !== 1 ? (
              <span className="dmg-mult">×{pops.foe.mult}</span>
            ) : null}
          </span>
        ) : null}
      </div>

      <div
        key={active.uid}
        className={`battle-player ${pops.me && !pops.me.heal ? 'struck' : ''} ${dodge.me ? 'dodged' : ''} ${active.hp <= 0 ? 'fainted' : ''}`}
      >
        <CreatureSprite
          species={activeSpecies}
          className="battle-sprite player-sprite"
          mood={active.hp <= 0 ? 'faint' : lunge ? 'attack' : pops.me && !pops.me.heal ? 'hurt' : 'idle'}
          flip
        />
        {pops.me ? (
          <span className={`dmg-pop${pops.me.heal ? ' heal' : ''}`}>
            {pops.me.heal ? '+' : '−'}
            {pops.me.amount}
          </span>
        ) : null}
      </div>

      <div className="battle-info player-info">
        <div className="info-row">
          <span className={infoNameClass(displayName(active))} title={displayName(active)}>
            {displayName(active)}
          </span>
          <span className="info-lv">Lv {active.level}</span>
        </div>
        <div className="info-types">
          <TypeChips types={activeSpecies.types} small />
          <StatusChip status={active.status} />
        </div>
        <HpBar hp={active.hp} max={activeStats.maxHp} />
        <div className="hp-numbers">
          <span className="xp-read">XP {active.xp}/{xpNeeded(active.level)}</span>
          <span>
            {active.hp} / {activeStats.maxHp}
          </span>
        </div>
        <XpBar frac={game.xpFraction(active)} label={`XP ${active.xp} of ${xpNeeded(active.level)} to the next level`} />
      </div>

      <div className="battle-console" onClick={() => game.skipBattleLine()}>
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
            onClick={() => setPanel(panel === 'act' ? 'main' : 'act')}
          >
            Act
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
          <button
            className={`battle-btn${spareReady ? ' mercy-ready' : ''}`}
            disabled={b.phase !== 'choose'}
            onClick={() => setPanel(panel === 'mercy' ? 'main' : 'mercy')}
          >
            Mercy
          </button>
          <button
            className="battle-btn"
            disabled={b.phase !== 'choose'}
            onClick={() => game.flee()}
          >
            Run
          </button>
        </div>
      </div>

      {panel === 'moves' && b.phase === 'choose' ? (
        <div className="panel-card">
          <div className="card-head">
            <span className="card-title">Moves</span>
            <span className="card-meta">
              <Vitals name={displayName(active)} hp={active.hp} max={activeStats.maxHp} />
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
                const boosted = boostedTypes.includes(m.type) && m.power > 0;
                return (
                  <button
                    key={m.id}
                    className={`move-btn ${spent ? 'spent' : ''}${boosted ? ' boosted' : ''}`}
                    disabled={spent || striking}
                    onClick={() => pickMove(i)}
                  >
                    <span className="move-key" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="move-swatch" style={{ background: TYPE_STYLE[m.type].main }} />
                    <span className="move-body">
                      <span className="move-name">{m.name}</span>
                      <span className="move-meta">
                        {m.power > 0 ? `${m.power} power` : 'no damage'} · {m.acc}% acc
                        {boosted ? <span className="move-boost"> · ×1.5 boosted</span> : null}
                      </span>
                    </span>
                    {(() => {
                      const kind = strikeKindOf(m);
                      return kind ? (
                        <span className={`move-kind k-${kind}`} title={kindHint(kind, m.power)}>
                          {KIND_LABEL[kind]}
                        </span>
                      ) : null;
                    })()}
                    <span className="move-pp">
                      {pp}/{m.pp}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="move-key-hint">
              Plain lands on the press. Charge holds to build. Risk is a coin at the printed odds.
              Timing stops the light.
            </p>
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

      {panel === 'act' && b.phase === 'choose' ? (
        <div className="panel-card act-card">
          <div className="card-head">
            <span className="card-title">Act</span>
            <span className="card-meta">
              <Vitals name={b.foeName} hp={b.foe.hp} max={foeStats.maxHp} />
              <Vitals name={displayName(active)} hp={active.hp} max={activeStats.maxHp} />
            </span>
            <button className="mini-btn" onClick={() => setPanel('main')}>
              Back
            </button>
          </div>
          <div className="card-body">
            <p className="act-copy">
              Look closer, offer a hand, or make a terrible joke. Wild Undermon can be calmed by
              attention; a trainer's team will simply take the opening.
            </p>
            {b.kind === 'wild' ? (
              <div className="act-calm" aria-label={`${b.calm} of ${b.open ? MERCY_CALM - 1 : MERCY_CALM} calm`}>
                <span className="act-calm-label">
                  {spareReady ? 'Ready to spare' : `Calm ${b.calm}/${b.open ? MERCY_CALM - 1 : MERCY_CALM}`}
                </span>
                <div className="mercy-pips">
                  {Array.from({ length: b.open ? MERCY_CALM - 1 : MERCY_CALM }, (_, i) => (
                    <span key={i} className={`pip${i < b.calm ? ' on' : ''}`} />
                  ))}
                </div>
                <span className="act-calm-note">
                  {spareReady
                    ? `${foeSpecies.name} has lowered its guard.`
                    : 'Each act it accepts brings it closer to leaving.'}
                </span>
              </div>
            ) : null}
            <div className="act-grid">
              {game.actOptions().map((option) => (
                <button
                  key={option.id}
                  className="act-row"
                  onClick={() => {
                    setPanel('main');
                    game.act(option.id);
                  }}
                >
                  <span className="act-label">{option.label}</span>
                  <span className="act-hint">{option.hint}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {panel === 'bag' && b.phase === 'choose' ? (
        <div className="panel-card">
          <div className="card-head">
            <span className="card-title">Bag</span>
            <span className="card-meta">
              {bagTab === 'items' ? 'Healing' : 'Devices'}
              <Vitals name={displayName(active)} hp={active.hp} max={activeStats.maxHp} />
            </span>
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

      {panel === 'mercy' && b.phase === 'choose' ? (
        <div className="panel-card mercy-card">
          <div className="card-head">
            <span className="card-title">Mercy</span>
            <span className="card-meta">
              {b.kind === 'wild' ? `${b.calm}/${MERCY_CALM} calm` : 'Trainer battle'}
              <Vitals name={b.foeName} hp={b.foe.hp} max={foeStats.maxHp} />
              <Vitals name={displayName(active)} hp={active.hp} max={activeStats.maxHp} />
            </span>
            <button className="mini-btn" onClick={() => setPanel('main')}>
              Back
            </button>
          </div>
          <div className="card-body mercy-body">
            {b.kind === 'wild' ? (
              <>
                <p className="mercy-copy">
                  {spareReady
                    ? `${foeSpecies.name} has lowered its guard. It is waiting for you to decide.`
                    : `Slow your breathing and give ${foeSpecies.name} a reason not to fight. It will still answer while it is wary.`}
                </p>
                <div
                  className="mercy-pips"
                  aria-label={`${b.calm} of ${MERCY_CALM} calm`}
                >
                  {Array.from({ length: MERCY_CALM }, (_, i) => (
                    <span key={i} className={`pip${i < b.calm ? ' on' : ''}`} />
                  ))}
                </div>
                <div className="mercy-actions">
                  <button
                    className="btn"
                    disabled={b.calm >= MERCY_CALM}
                    onClick={() => {
                      sfx.soothe();
                      game.soothe();
                    }}
                  >
                    Soothe
                  </button>
                  <button
                    className={`btn${spareReady ? ' btn-primary' : ''}`}
                    onClick={() => {
                      if (spareReady) sfx.spare();
                      else sfx.spareFail();
                      game.spare();
                    }}
                  >
                    Spare
                  </button>
                  <button className="btn" onClick={() => game.flee()}>
                    Run
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mercy-copy">
                  This trainer's team is not wild. There is nothing here to calm or spare.
                </p>
                <div className="mercy-actions">
                  <button className="btn" disabled>
                    Soothe
                  </button>
                  <button className="btn" disabled>
                    Spare
                  </button>
                  <button className="btn" onClick={() => game.flee()}>
                    Run
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      {b.phase === 'party' || (panel === 'party' && b.phase === 'choose') ? (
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

      {strike?.kind === 'timing' ? (
        <StrikeMeter
          moveName={strike.name}
          onResolve={(multiplier) => resolveMove(strike.index, multiplier)}
          onCancel={() => setStrike(null)}
        />
      ) : null}
      {strike?.kind === 'charge' ? (
        <ChargeMeter
          moveName={strike.name}
          onResolve={(multiplier) => resolveMove(strike.index, multiplier)}
          onCancel={() => setStrike(null)}
        />
      ) : null}
      {strike?.kind === 'risk' ? (
        <RiskRoll
          moveName={strike.name}
          power={strike.power}
          onResolve={(multiplier) => resolveMove(strike.index, multiplier)}
          onCancel={() => setStrike(null)}
        />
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
