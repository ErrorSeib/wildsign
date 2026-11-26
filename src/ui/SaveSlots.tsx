import { game } from '../game/store';

/** Playtime short enough to fit a slot row. */
export function formatPlaytime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}` : `${m}m`;
}

function savedWhen(ms: number | undefined): string {
  if (!ms) return '';
  return new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}

/**
 * The title-screen load picker. Autosave is the live run; slots 1–3 are
 * snapshots written from Settings. Loading any slot makes it the live run and
 * refreshes the autosave, while the manual snapshot stays put.
 */
export function SaveSlotPicker({ onClose }: { onClose: () => void }) {
  const slots = game.saveSlots();

  return (
    <div className="overlay" onClick={onClose}>
      <div className="menu-card slot-card" onClick={(e) => e.stopPropagation()}>
        <div className="menu-head">
          <span className="menu-title">Load a run</span>
          <button className="btn btn-sm btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="menu-body">
          <div className="slot-list">
            {slots.map((slot) => (
              <button
                key={slot.slot}
                className={`slot-row${slot.empty ? ' is-empty' : ''}`}
                disabled={slot.empty}
                onClick={() => game.continueGame(slot.slot)}
              >
                <span className="slot-label">{slot.label}</span>
                <span className="slot-body">
                  <span className="slot-title">{slot.empty ? 'Empty' : slot.name}</span>
                  <span className="slot-meta">
                    {slot.empty
                      ? 'Save a run here from Settings → Save file while playing.'
                      : `${formatPlaytime(slot.playtimeSec ?? 0)} played · ${slot.zone} · ${
                          slot.sigils ?? 0
                        }/8 sigils · ${slot.caught ?? 0} caught${
                          slot.savedAt ? ` · saved ${savedWhen(slot.savedAt)}` : ''
                        }`}
                  </span>
                </span>
                <span className="slot-action">{slot.empty ? '' : 'Load'}</span>
              </button>
            ))}
          </div>
          <p className="slot-note">
            The autosave follows your current run. Slots 1–3 are manual snapshots and are never
            overwritten by autosave.
          </p>
        </div>
      </div>
    </div>
  );
}
