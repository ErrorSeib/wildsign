import { useCallback, useEffect, useRef, useState } from 'react';

interface Props {
  moveName: string;
  onResolve: (multiplier: number) => void;
  onCancel: () => void;
}

/**
 * A small Undertale-style timing bar. The cursor keeps sweeping; stop it in
 * the bright centre for a clean hit, or settle for a grazing one. This is
 * deliberately a damage multiplier, not a hit/miss check: a bad stop still
 * does something, so the battle never stalls on a twitch reflex.
 */
export function StrikeMeter({ moveName, onResolve, onCancel }: Props) {
  const [pos, setPos] = useState(0.04);
  const posRef = useRef(0.04);
  const direction = useRef(1);
  const done = useRef(false);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      let next = posRef.current + (direction.current * dt) / 1450;
      if (next > 1) {
        next = 2 - next;
        direction.current = -1;
      } else if (next < 0) {
        next = -next;
        direction.current = 1;
      }
      posRef.current = next;
      setPos(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stop = useCallback(() => {
    if (done.current) return;
    done.current = true;
    const distance = Math.abs(posRef.current - 0.5);
    const multiplier = distance <= 0.055 ? 1.75 : distance <= 0.16 ? 1.25 : 0.65;
    onResolve(multiplier);
  }, [onResolve]);

  const cancel = useCallback(() => {
    if (done.current) return;
    done.current = true;
    onCancel();
  }, [onCancel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        cancel();
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        stop();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [cancel, stop]);

  return (
    <div className="strike-overlay" role="dialog" aria-modal="true" aria-label={`Timing strike for ${moveName}`}>
      <div className="strike-card">
        <p className="strike-kicker">Incoming</p>
        <h3>{moveName}</h3>
        <p className="strike-copy">Stop the light in the bright band for a clean hit.</p>
        <div className="strike-track">
          <span className="strike-target" />
          <span className="strike-cursor" style={{ left: `${pos * 100}%` }} />
        </div>
        <div className="strike-actions">
          <button className="btn btn-primary" onClick={stop}>
            Strike
          </button>
          <button className="btn btn-ghost" onClick={cancel}>
            Back
          </button>
        </div>
        <p className="strike-hint">Space / Enter to strike · Esc to choose again</p>
      </div>
    </div>
  );
}
