import { useEffect, useState } from 'react';
import { game, TEXT_SPEED_MS } from '../game/store';

export function DialogBox() {
  const d = game.dialog;
  const [shown, setShown] = useState(0);

  const line = d ? d.lines[d.index] : '';
  const complete = shown >= line.length;
  const speed = game.save?.settings.textSpeed ?? 1;

  useEffect(() => {
    setShown(0);
  }, [d?.index, d?.lines]);

  useEffect(() => {
    if (speed >= 3) {
      setShown(line.length);
      return;
    }
    if (shown >= line.length) return;
    const t = setTimeout(() => setShown((s) => s + 2), TEXT_SPEED_MS[speed] ?? 18);
    return () => clearTimeout(t);
  }, [shown, line, speed]);

  if (!d) return null;

  const atLast = d.index >= d.lines.length - 1;
  const showChoices = complete && atLast && d.choices && d.choices.length > 0;

  const advance = () => {
    if (!complete) {
      setShown(line.length);
      return;
    }
    game.advanceDialog();
  };

  return (
    <div
      className="dialog-wrap"
      onClick={() => {
        if (!showChoices) advance();
      }}
    >
      <div className="dialog">
        {d.name ? <div className="dialog-name">{d.name}</div> : null}
        <p className="dialog-text">{line.slice(0, shown)}</p>
        {showChoices ? (
          <div className="dialog-choices">
            {d.choices!.map((c, i) => (
              <button
                key={c.value}
                className="choice"
                onClick={(e) => {
                  e.stopPropagation();
                  game.chooseDialog(c.value);
                }}
              >
                <span className="choice-key">{i + 1}</span>
                <span className="choice-label">{c.label}</span>
              </button>
            ))}
          </div>
        ) : complete ? (
          <div className="dialog-next">▼</div>
        ) : null}
      </div>
    </div>
  );
}
