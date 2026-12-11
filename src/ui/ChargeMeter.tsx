import { useCallback, useEffect, useRef, useState } from 'react';
import { CHARGE_BUILD_MS, chargeBand } from '../game/strike';

interface Props {
  moveName: string;
  onResolve: (multiplier: number) => void;
  onCancel: () => void;
}

/**
 * Hold to build, let go to swing.
 *
 * The bar fills in `CHARGE_BUILD_MS` and keeps going past the gold into the
 * red: a player who panics and holds too long gets the floor, which is the
 * whole trade. The band on the track is drawn from `chargeBand`, the same
 * function that scores the release, so the gold cannot promise a hit the store
 * will not pay for.
 */
export function ChargeMeter({ moveName, onResolve, onCancel }: Props) {
  const [frac, setFrac] = useState(0);
  const fracRef = useRef(0);
  const holding = useRef(false);
  const started = useRef(0);
  const done = useRef(false);
  const raf = useRef(0);

  const release = useCallback(() => {
    if (done.current || !holding.current) return;
    done.current = true;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    onResolve(chargeBand(fracRef.current).mult);
  }, [onResolve]);

  const start = useCallback(() => {
    if (done.current || holding.current) return;
    holding.current = true;
    started.current = performance.now();
    const tick = (now: number) => {
      if (!holding.current) return;
      const next = Math.min(1.15, (now - started.current) / CHARGE_BUILD_MS);
      fracRef.current = next;
      setFrac(next);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const cancel = useCallback(() => {
    if (done.current) return;
    done.current = true;
    holding.current = false;
    cancelAnimationFrame(raf.current);
    onCancel();
  }, [onCancel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cancel();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) start();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        release();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [cancel, release, start]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const band = chargeBand(frac);

  return (
    <div className="strike-overlay" role="dialog" aria-modal="true" aria-label={`Charge ${moveName}`}>
      <div className="strike-card">
        <p className="strike-kicker">Charge</p>
        <h3>{moveName}</h3>
        <p className="strike-copy">
          Hold to build. Let go in the gold for the clean hit, or hold past it and swing wild.
        </p>
        <div
          className="charge-track"
          onPointerDown={(e) => {
            e.preventDefault();
            start();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            release();
          }}
          onPointerLeave={() => release()}
        >
          <span className="charge-band" />
          <span className="charge-over" />
          <span className="charge-fill" style={{ width: `${Math.min(1, frac) * 100}%` }} />
          <span className="charge-head" style={{ left: `${Math.min(1, frac) * 100}%` }} />
        </div>
        <p className={`charge-read${band.mult === 1.65 ? ' good' : ''}`}>
          {frac === 0 ? 'HOLD' : band.label.toUpperCase()} · ×{band.mult}
        </p>
        <div className="strike-actions">
          <button
            className="btn btn-primary"
            onPointerDown={(e) => {
              e.preventDefault();
              start();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              release();
            }}
          >
            Hold to build
          </button>
          <button className="btn btn-ghost" onClick={cancel}>
            Back
          </button>
        </div>
        <p className="strike-hint">Hold Space / Enter, then let go · Esc to choose again</p>
      </div>
    </div>
  );
}
