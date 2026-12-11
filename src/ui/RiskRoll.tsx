import { useCallback, useEffect, useRef, useState } from 'react';
import { RISK_LOSS, RISK_WIN, riskChanceOf } from '../game/strike';

interface Props {
  moveName: string;
  power: number;
  onResolve: (multiplier: number) => void;
  onCancel: () => void;
}

/** The face flips on this schedule; the gaps grow, so the coin looks slower. */
const FLIP_AT = [60, 135, 230, 350, 500, 685];
const FACE_MS = 140;

/**
 * One coin, at odds printed before the press.
 *
 * The result is decided when the card opens, not when the face stops, so a
 * player who presses through cannot get a different coin. The face throws six
 * times and settles; the number it settles on is the one the damage uses.
 */
export function RiskRoll({ moveName, power, onResolve, onCancel }: Props) {
  const chance = riskChanceOf(power);
  const won = useRef(Math.random() < chance);
  const [face, setFace] = useState<0 | 1>(0);
  const [landed, setLanded] = useState(false);
  const done = useRef(false);
  const timers = useRef<number[]>([]);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onResolve(won.current ? RISK_WIN : RISK_LOSS);
  }, [onResolve]);

  useEffect(() => {
    FLIP_AT.forEach((at, i) => {
      timers.current.push(
        window.setTimeout(() => setFace(i % 2 === 0 ? 1 : 0), at),
      );
    });
    timers.current.push(
      window.setTimeout(() => {
        setFace(won.current ? 1 : 0);
        setLanded(true);
      }, FLIP_AT[FLIP_AT.length - 1] + FACE_MS),
    );
    const own = timers.current;
    return () => {
      for (const t of own) window.clearTimeout(t);
    };
  }, []);

  // Once the face is down the player reads it, then the turn goes on by itself.
  useEffect(() => {
    if (!landed) return;
    const t = window.setTimeout(finish, 720);
    return () => window.clearTimeout(t);
  }, [landed, finish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (!done.current) {
          done.current = true;
          onCancel();
        }
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        finish();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [finish, onCancel]);

  const settling = landed;
  const up = settling && won.current;

  return (
    <div className="strike-overlay" role="dialog" aria-modal="true" aria-label={`Risk roll for ${moveName}`}>
      <div className="strike-card">
        <p className="strike-kicker">Risk</p>
        <h3>{moveName}</h3>
        <p className="strike-copy">
          {Math.round(chance * 100)}% it lands clean at ×{RISK_WIN}. Otherwise ×{RISK_LOSS}. No middle.
        </p>
        <div className={`risk-face${settling ? (up ? ' win' : ' lose') : ' rolling'}`}>
          <span className="risk-word">
            {settling ? (up ? 'SNAP' : 'FIZZLE') : face ? 'ROLLING' : '· · ·'}
          </span>
          <span className="risk-mult">×{settling ? (up ? RISK_WIN : RISK_LOSS) : '—'}</span>
        </div>
        <div className="strike-actions">
          <button className="btn btn-primary" onClick={finish}>
            {settling ? 'Take it' : 'Settle now'}
          </button>
        </div>
        <p className="strike-hint">Space / Enter to settle · Esc before the coin is down</p>
      </div>
    </div>
  );
}
