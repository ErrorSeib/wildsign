import { useState } from 'react';
import { speciesByName } from '../game/creatures';
import { game } from '../game/store';
import { CharacterCreator } from './CharacterCreator';
import { SaveSlotPicker } from './SaveSlots';
import { SettingsPanel } from './SettingsPanel';
import { CreatureSprite } from './sprites';

export function TitleScreen() {
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);
  const [picker, setPicker] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);

  // Reading the slots is also what migrates a pre-v0.17 single save.
  const slots = game.saveSlots();
  const auto = slots.find((slot) => slot.slot === 'auto')!;
  const hasAny = slots.some((slot) => !slot.empty);

  const startNew = () => {
    setConfirmNew(false);
    setCreating(true);
  };

  return (
    <div className="title-screen">
      <div className="title-sky" />
      <div className="title-rings" />
      <div className="title-critters">
        {['Spriglet', 'Emberling', 'Finlet'].map((name) => (
          <CreatureSprite key={name} species={speciesByName(name)} className="title-critter" />
        ))}
      </div>
      <div className="logo">
        <span className="logo-main">POKETALES</span>
        <span className="logo-sub">UNDERMON · a Vespera chronicle</span>
      </div>
      <div className="title-actions">
        {!auto.empty ? (
          <button className="btn btn-primary" onClick={() => game.continueGame('auto')}>
            Continue
          </button>
        ) : null}
        <button
          className={`btn${auto.empty ? ' btn-primary' : ''}`}
          onClick={() => (auto.empty ? startNew() : setConfirmNew(true))}
        >
          New game
        </button>
        {hasAny ? (
          <button className="btn" onClick={() => setPicker(true)}>
            Load a run
          </button>
        ) : null}
        <button className="btn btn-ghost" onClick={() => setSettings(true)}>
          Settings
        </button>
      </div>
      <p className="title-foot">Eight sigils, three keepers, and a road north</p>

      {creating ? <CharacterCreator onCancel={() => setCreating(false)} /> : null}

      {confirmNew ? (
        <div className="overlay" onClick={() => setConfirmNew(false)}>
          <div className="menu-card slot-card" onClick={(e) => e.stopPropagation()}>
            <div className="menu-head">
              <span className="menu-title">Start over?</span>
            </div>
            <div className="menu-body">
              <p className="slot-confirm-copy">
                A new game replaces the autosave{auto.name ? ` (${auto.name})` : ''}. Slots 1–3 are
                untouched, so save a checkpoint there first if you want to keep this run.
              </p>
              <p className="slot-note">
                The autosave was last written automatically; manual slots only change when you press
                Save in Settings → Save file.
              </p>
            </div>
            <div className="card-foot">
              <button className="btn btn-ghost" onClick={() => setConfirmNew(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={startNew}>
                Start new
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {picker ? <SaveSlotPicker onClose={() => setPicker(false)} /> : null}

      {settings ? (
        <div className="overlay" onClick={() => setSettings(false)}>
          <div className="menu-card settings-card" onClick={(e) => e.stopPropagation()}>
            <div className="menu-head">
              <span className="menu-title">Settings</span>
              <button className="btn btn-sm btn-ghost" onClick={() => setSettings(false)}>
                Close
              </button>
            </div>
            <div className="menu-body">
              <SettingsPanel />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
