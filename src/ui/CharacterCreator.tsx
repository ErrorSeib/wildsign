import { useEffect, useRef, useState } from 'react';
import { LOOKS } from '../game/looks';
import { game } from '../game/store';
import { PersonSprite } from './sprites';

export function CharacterCreator({ onCancel }: { onCancel: () => void }) {
  const [name, setName] = useState('Wren');
  const [look, setLook] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const clean = name.trim().slice(0, 12);
  const chosen = LOOKS[look];

  // 0.76.293: the creator card opens with the name field focused, so the first
  // Backspace or letter goes into the name. The native window can settle its
  // focus a moment after the click that opened this card, so focus again on the
  // next frame and when the window regains focus. The field stays in normal
  // tab order; Tab reaches it like any other input.
  useEffect(() => {
    const focusName = () => nameRef.current?.focus({ preventScroll: true });
    focusName();
    const frame = window.requestAnimationFrame(focusName);
    const timer = window.setTimeout(focusName, 0);
    window.addEventListener('focus', focusName);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener('focus', focusName);
    };
  }, []);

  return (
    <div className="creator">
      <div className="creator-card">
        <div className="card-head">
          <span className="card-title">New trainer</span>
          <span className="card-meta">Vespera</span>
        </div>

        <div className="creator-body">
          <h2>Who are you?</h2>
          <p className="creator-sub">
            Rook has known you since you were small enough to sit on the workbench. Remind him of
            your name.
          </p>

          <div className="creator-preview">
            <PersonSprite
              shirt={chosen.shirt}
              hair={chosen.hair}
              hat={chosen.hat}
              skin={chosen.skin}
              personKey={`look:${chosen.label}`}
              label={chosen.label}
              size={72}
            />
            <div className="creator-fields">
              <label className="creator-label" htmlFor="wren-name">
                Name
              </label>
              <input
                ref={nameRef}
                id="wren-name"
                className="creator-input"
                value={name}
                maxLength={12}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && clean) game.newGame({ name: clean, look });
                }}
              />
              <span className="creator-look-label">{chosen.label}</span>
            </div>
          </div>

          <div className="creator-looks">
            {LOOKS.map((l, i) => (
              <button
                key={l.label}
                className={`look ${look === i ? 'on' : ''}`}
                onClick={() => setLook(i)}
                title={l.label}
              >
                <PersonSprite shirt={l.shirt} hair={l.hair} hat={l.hat} skin={l.skin} personKey={`look:${l.label}`} label={l.label} size={44} />
              </button>
            ))}
          </div>
        </div>

        <div className="card-foot">
          <button className="btn btn-ghost" onClick={onCancel}>
            Back
          </button>
          <button
            className="btn btn-primary"
            disabled={!clean}
            onClick={() => game.newGame({ name: clean, look })}
          >
            Begin
          </button>
        </div>
      </div>
    </div>
  );
}
