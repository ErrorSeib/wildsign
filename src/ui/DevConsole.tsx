import { useEffect, useRef, useState } from 'react';
import { COMMANDS, runConsole } from '../game/console';

/**
 * The cheat and debug console, 0.76.61.
 *
 * Invisible until `~` or F9 is pressed, and it never opens while a text field has focus, so typing a
 * name or an import string can never fire a cheat. Esc closes it, Up/Down walk the history, and an
 * empty console lists every command.
 */
export function DevConsole() {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const input = useRef<HTMLInputElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  // The game listens for Enter on the window (confirm, advance dialog). The console takes the key in
  // the capture phase and never lets it through, or a command line would never submit - found in the
  // packaged app, 0.76.62.
  const submitRef = useRef<() => void>(() => {});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      const isToggle = e.key === '`' || e.key === '~' || e.key === 'F9';
      // A text field owns the keyboard: never toggle, never fire a command from one.
      if (typing && !isToggle) return;
      if (isToggle && !typing) {
        e.preventDefault();
        setOpen((was) => !was);
        return;
      }
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key === 'Enter' && open) {
        e.preventDefault();
        e.stopPropagation();
        submitRef.current();
        return;
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  useEffect(() => {
    submitRef.current = () => {
      const text = value.trim();
      if (!text) return;
      const out = runConsole(text);
      if (out.length) setLines((old) => [...old, ...out].slice(-200));
      setHistory((old) => [...old, text].slice(-50));
      setCursor(-1);
      setValue('');
    };
  }, [value]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, open]);

  if (!open) return null;

  return (
    <div className="devconsole" role="dialog" aria-label="Developer console">
      <div className="devconsole-head">
        <span>console</span>
        <span className="devconsole-hint">type help · Esc closes</span>
      </div>
      <div className="devconsole-log" ref={scroller}>
        {lines.length === 0 ? (
          <>
            <div className="devconsole-line">Wildsign console. {COMMANDS.length} commands:</div>
            {COMMANDS.map((c) => (
              <div className="devconsole-line" key={c.name}>
                <b>{c.usage}</b> — {c.help}
              </div>
            ))}
          </>
        ) : (
          lines.map((l, i) => (
            <div className="devconsole-line" key={i}>
              {l}
            </div>
          ))
        )}
      </div>
      <form
        className="devconsole-form"
        onSubmit={(e) => {
          e.preventDefault();
          submitRef.current();
        }}
      >
        <span className="devconsole-prompt">&gt;</span>
        <input
          ref={input}
          className="devconsole-input"
          value={value}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              if (!history.length) return;
              const next = cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1);
              setCursor(next);
              setValue(history[next]);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              if (cursor < 0) return;
              const next = cursor + 1;
              if (next >= history.length) {
                setCursor(-1);
                setValue('');
              } else {
                setCursor(next);
                setValue(history[next]);
              }
            }
          }}
        />
      </form>
    </div>
  );
}
