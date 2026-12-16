import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ChangeEvent } from 'react';
import type { KeyAction } from '../game/keys';
import {
  KEY_ACTIONS,
  KEY_ACTION_LABELS,
  bindKey,
  defaultKeys,
  keyLabel,
  keyText,
  setKeyCapture,
} from '../game/keys';
import type { BattleSpeed, TextScale, WindowScale } from '../game/prefs';
import { BATTLE_SPEEDS, TEXT_SCALES, TEXT_SCALE_LABELS, prefs } from '../game/prefs';
import { sfx } from '../game/sfx';
import { MANUAL_SLOTS, game } from '../game/store';
import type { ManualSlot } from '../game/store';
import { formatPlaytime } from './SaveSlots';

const SCALES: { value: WindowScale; label: string }[] = [
  { value: 'fit', label: 'Fit' },
  { value: 'whole', label: 'Whole pixels' },
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
];

const SPEEDS = ['Slow', 'Normal', 'Fast', 'Instant'];
const BATTLE_LABELS: Record<BattleSpeed, string> = { 1: 'Normal', 2: 'Fast', 4: 'Instant' };

/** The desktop shell passes its real user-data folder; a browser has only site storage. */
function saveFolderLabel(): string {
  if (typeof window === 'undefined') return 'Browser storage';
  const desktop = new URLSearchParams(window.location.search).get('saveDir');
  return desktop || "this browser's site storage";
}

/** The browser's own fullscreen; the document is the only source of truth. */
function useFullscreen(): [boolean, () => void] {
  const [on, setOn] = useState(() => !!document.fullscreenElement);

  useEffect(() => {
    const sync = () => setOn(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggle = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    const asked = document.documentElement.requestFullscreen?.();
    if (asked) void asked.catch(() => undefined);
  };

  return [on, toggle];
}

/**
 * A volume slider. The engine reads the value on every note, so dragging it is
 * audible immediately instead of waiting for the next zone.
 */
function VolumeSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = Math.round(value * 100);
  return (
    <div className="vol-block">
      <div className="set-row">
        <span className="set-label">{label}</span>
        <span className="set-value">{pct === 0 ? 'Silent' : `${pct}%`}</span>
      </div>
      <input
        className="vol-range"
        type="range"
        min={0}
        max={100}
        step={5}
        value={pct}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
    </div>
  );
}

export function SettingsPanel() {
  const p = useSyncExternalStore(prefs.subscribe, prefs.get);
  const [fullscreen, toggleFullscreen] = useFullscreen();
  const settings = game.save?.settings;
  const canSaveSlots = !!settings && game.screen !== 'title';
  const slots = canSaveSlots ? game.saveSlots() : [];
  const [confirmSlot, setConfirmSlot] = useState<ManualSlot | null>(null);
  const [capturing, setCapturing] = useState<KeyAction | null>(null);
  const [captureNotice, setCaptureNotice] = useState<{ text: string; conflict: boolean } | null>(
    null,
  );

  // Capture in the capture phase: no game action can run before the new key is
  // recorded, and `setKeyCapture` is a second guard for the App listener.
  useEffect(() => {
    if (!capturing) return;
    setKeyCapture(true);
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      if (!e.code) {
        setCaptureNotice({ text: 'That key could not be identified. Try a normal key.', conflict: true });
        return;
      }
      const result = bindKey(p.keys, capturing, e.code);
      if (!result.ok) {
        setCaptureNotice({
          text:
            result.reason === 'reserved'
              ? `${keyLabel(e.code)} is reserved for dialog and battle choices.`
              : `${keyLabel(e.code)} is already used by ${KEY_ACTION_LABELS[result.conflict]}.`,
          conflict: true,
        });
        return;
      }
      prefs.set({ keys: result.bindings });
      setCaptureNotice({
        text: `${KEY_ACTION_LABELS[capturing]} is now ${keyLabel(e.code)}.`,
        conflict: false,
      });
      setCapturing(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      setKeyCapture(false);
    };
  }, [capturing, p.keys]);

  const beginCapture = (action: KeyAction) => {
    setCapturing(action);
    setCaptureNotice(null);
  };

  const resetKeys = () => {
    setCapturing(null);
    prefs.set({ keys: defaultKeys() });
    setCaptureNotice({ text: 'Key bindings reset to defaults.', conflict: false });
  };

  const downloadSave = () => {
    const text = game.exportSave();
    if (!text || !game.save) return;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `wildsign-${game.save.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.wsave`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadSave = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    game.importSave(await file.text());
  };

  return (
    <div className="settings-grid">
      <section className="set-card set-tall">
        <h3>Picture</h3>
        <div className="set-label">Window scale</div>
        <div className="opt-row">
          {SCALES.map((s) => (
            <button
              key={s.label}
              className={`mini-btn${p.windowScale === s.value ? ' on' : ''}`}
              onClick={() => prefs.set({ windowScale: s.value })}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="opt-note">
          Fit fills the window; whole pixels rounds down to 1× or 2× so the art stays square. No
          size is allowed to spill past the window.
        </p>

        <div className="set-label">Pixel smoothing</div>
        <div className="opt-row">
          <button
            className={`mini-btn${p.smoothPixels ? '' : ' on'}`}
            onClick={() => prefs.set({ smoothPixels: false })}
          >
            Crisp
          </button>
          <button
            className={`mini-btn${p.smoothPixels ? ' on' : ''}`}
            onClick={() => prefs.set({ smoothPixels: true })}
          >
            Smooth
          </button>
        </div>

        <div className="set-label">Fullscreen</div>
        <div className="opt-row">
          <button className="mini-btn" onClick={toggleFullscreen}>
            {fullscreen ? 'Leave fullscreen' : 'Go fullscreen'}
          </button>
        </div>

        <div className="set-row">
          <span className="set-label">Frame sync</span>
          <span className="set-value">Locked to the display</span>
        </div>
        <p className="opt-note">
          No simulation loop to cap: the browser presents every change. Auto performance is the
          emergency brake for the scenery, not for your turns.
        </p>

        <div className="set-label">Auto performance</div>
        <div className="opt-row">
          <button
            className={`mini-btn${p.autoFx ? ' on' : ''}`}
            onClick={() => prefs.set({ autoFx: true })}
          >
            On
          </button>
          <button
            className={`mini-btn${p.autoFx ? '' : ' on'}`}
            onClick={() => prefs.set({ autoFx: false })}
          >
            Off
          </button>
        </div>
        <p className="opt-note">
          If the frame rate starts wheezing, the fireflies sit down and ambient motion takes a smoke
          break. Off keeps every effect, even if the GPU writes a stern letter.
        </p>

        <div className="set-label">Frame-rate counter</div>
        <div className="opt-row">
          <button
            className={`mini-btn${p.showFps ? ' on' : ''}`}
            onClick={() => prefs.set({ showFps: true })}
          >
            Show FPS
          </button>
          <button
            className={`mini-btn${p.showFps ? '' : ' on'}`}
            onClick={() => prefs.set({ showFps: false })}
          >
            Hide
          </button>
        </div>
        <p className="opt-note">
          Starts on, because a performance number should not be a scavenger hunt. Turn it off if the
          little green critic is distracting; remembered per machine.
        </p>
      </section>

      <section className="set-card">
        <h3>Text</h3>
        <div className="set-label">Text size</div>
        <div className="opt-row">
          {TEXT_SCALES.map((scale) => (
            <button
              key={scale}
              className={`mini-btn${p.textScale === scale ? ' on' : ''}`}
              aria-pressed={p.textScale === scale}
              onClick={() => prefs.set({ textScale: scale as TextScale })}
            >
              {TEXT_SCALE_LABELS[scale]}
            </button>
          ))}
        </div>
        <p className="opt-note">
          Scales every word in the game — dialogue, menus, the guide, the battle log — without
          changing the window size. Remembered per machine.
        </p>
        <div className="text-sample">
          <span className="text-sample-name">BRANN</span>
          <p className="text-sample-line">
            The millrace is this way. Mind the drop — the water has been taking things.
          </p>
        </div>
      </section>

      <section className="set-card">
        <h3>Sound</h3>
        <div className="set-label">Music</div>
        <div className="opt-row">
          <button
            className={`mini-btn${p.music ? ' on' : ''}`}
            onClick={() => prefs.set({ music: true })}
          >
            On
          </button>
          <button
            className={`mini-btn${p.music ? '' : ' on'}`}
            onClick={() => prefs.set({ music: false })}
          >
            Off
          </button>
        </div>
        <VolumeSlider
          label="Music volume"
          value={p.musicVol}
          onChange={(musicVol) => prefs.set({ musicVol })}
        />
        <div className="set-label">Effects</div>
        <div className="opt-row">
          <button
            className={`mini-btn${p.effects ? ' on' : ''}`}
            onClick={() => prefs.set({ effects: true })}
          >
            On
          </button>
          <button
            className={`mini-btn${p.effects ? '' : ' on'}`}
            onClick={() => prefs.set({ effects: false })}
          >
            Off
          </button>
          <button className="mini-btn" onClick={() => sfx.levelUp()} aria-label="Test the effect volume">
            Test
          </button>
        </div>
        <VolumeSlider
          label="Effects volume"
          value={p.effectsVol}
          onChange={(effectsVol) => prefs.set({ effectsVol })}
        />
        <p className="opt-note">
          Synthesised, with no audio files. Every place has its own tune, and Warden fights get
          their own. Remembered per machine.
        </p>
      </section>

      <section className="set-card">
        <h3>Battles</h3>
        <div className="set-label">Battle speed</div>
        <div className="opt-row">
          {BATTLE_SPEEDS.map((speed) => (
            <button
              key={speed}
              className={`mini-btn${p.battleSpeed === speed ? ' on' : ''}`}
              onClick={() => prefs.set({ battleSpeed: speed })}
            >
              {BATTLE_LABELS[speed]}
            </button>
          ))}
        </div>
        <p className="opt-note">
          Instant lands a whole exchange in one frame. Remembered per machine, like the sound.
        </p>
      </section>

      <section className="set-card key-card">
        <h3>Controls</h3>
        <p className="opt-note">
          Click Change, then press the key you want. A key already used by another action is
          refused, so one press can never do two things. Bindings are remembered on this computer.
        </p>
        <div className="key-list">
          {KEY_ACTIONS.map((action) => {
            const listening = capturing === action;
            return (
              <div className="key-row" key={action}>
                <span className="key-action">{KEY_ACTION_LABELS[action]}</span>
                <span className={`key-combo${listening ? ' listening' : ''}`}>
                  {listening ? 'Press a key…' : keyText(p.keys[action])}
                </span>
                <button
                  className={`mini-btn${listening ? ' on' : ''}`}
                  onClick={() => (listening ? setCapturing(null) : beginCapture(action))}
                >
                  {listening ? 'Cancel' : 'Change'}
                </button>
              </div>
            );
          })}
        </div>
        {captureNotice ? (
          <p className={`key-notice${captureNotice.conflict ? ' conflict' : ''}`}>
            {captureNotice.text}
          </p>
        ) : null}
        <div className="opt-row key-reset">
          <button className="mini-btn" onClick={resetKeys}>
            Reset defaults
          </button>
        </div>
      </section>

      {settings ? (
        <section className="set-card">
          <h3>Text and motion</h3>
          <div className="set-label">Text speed</div>
          <div className="opt-row">
            {SPEEDS.map((label, i) => (
              <button
                key={label}
                className={`mini-btn${settings.textSpeed === i ? ' on' : ''}`}
                onClick={() => game.setTextSpeed(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="set-label">Animation</div>
          <div className="opt-row">
            <button
              className={`mini-btn${settings.reducedMotion ? '' : ' on'}`}
              onClick={() => settings.reducedMotion && game.toggleMotion()}
            >
              Full
            </button>
            <button
              className={`mini-btn${settings.reducedMotion ? ' on' : ''}`}
              onClick={() => !settings.reducedMotion && game.toggleMotion()}
            >
              Reduced
            </button>
          </div>
          <p className="opt-note">
            Reduced settles bobbing, tile sway, screen shake and zone wipes. Everything plays the
            same.
          </p>
        </section>
      ) : null}

      {settings ? (
        <section className="set-card">
          <h3>Save file</h3>
          <p className="opt-note save-folder">Save folder: {saveFolderLabel()}</p>
          <p className="opt-note">
            A downloaded copy keeps this run if the browser ever clears its storage, and it can
            be loaded on another machine. Nothing leaves this computer.
          </p>
          <div className="opt-row">
            <button className="mini-btn" onClick={downloadSave}>
              Download run
            </button>
            <label className="mini-btn file-btn">
              Load a run
              <input type="file" accept=".wsave,text/plain" onChange={loadSave} />
            </label>
          </div>

          {canSaveSlots ? (
            <>
              <div className="set-label">Manual slots</div>
              <p className="opt-note">
                The autosave follows this run. Slots 1–3 only change when you save here, so an old
                checkpoint cannot be overwritten by a new game or a bad battle.
              </p>
              <div className="save-slot-list">
                {MANUAL_SLOTS.map((slot) => {
                  const info = slots.find((s) => s.slot === slot);
                  const occupied = !!info && !info.empty;
                  return (
                    <div key={slot} className="save-slot-row">
                      <span className="save-slot-label">Slot {slot}</span>
                      <span className="save-slot-meta">
                        {occupied
                          ? `${info.name} · ${formatPlaytime(info.playtimeSec ?? 0)} · ${
                              info.sigils ?? 0
                            }/8 sigils`
                          : 'Empty'}
                      </span>
                      <button
                        className="mini-btn"
                        onClick={() => {
                          if (occupied) setConfirmSlot(slot);
                          else {
                            setConfirmSlot(null);
                            game.saveToSlot(slot);
                          }
                        }}
                      >
                        {occupied ? 'Overwrite' : 'Save'}
                      </button>
                    </div>
                  );
                })}
              </div>
              {confirmSlot ? (
                <div className="save-slot-confirm">
                  <span>Replace Slot {confirmSlot}? Its checkpoint cannot be recovered.</span>
                  <button
                    className="mini-btn"
                    onClick={() => {
                      game.saveToSlot(confirmSlot);
                      setConfirmSlot(null);
                    }}
                  >
                    Replace
                  </button>
                  <button className="mini-btn" onClick={() => setConfirmSlot(null)}>
                    Cancel
                  </button>
                </div>
              ) : null}
            </>
          ) : null}
        </section>
      ) : null}

      <p className="settings-foot">
        {game.save
          ? `Text speed and motion are saved with ${game.save.name}. The autosave follows your position as you walk and updates when you change zone or finish a battle; manual slots only change from this screen.`
          : 'Text speed and motion are stored with a playthrough, so they appear once a game is running. The autosave is written whenever you change zone or finish a battle.'}
      </p>
    </div>
  );
}
