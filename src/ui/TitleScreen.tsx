import { useState } from 'react';
import { speciesByName } from '../game/creatures';
import { game } from '../game/store';
import { CharacterCreator } from './CharacterCreator';
import { SettingsPanel } from './SettingsPanel';
import { CreatureSprite } from './sprites';

export function TitleScreen() {
  const [hasSave] = useState(() => game.hasSave());
  const [creating, setCreating] = useState(false);
  const [settings, setSettings] = useState(false);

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
        <button className="btn btn-primary" onClick={() => setCreating(true)}>
          New game
        </button>
        {hasSave ? (
          <button className="btn" onClick={() => game.continueGame()}>
            Continue
          </button>
        ) : null}
        <button className="btn btn-ghost" onClick={() => setSettings(true)}>
          Settings
        </button>
      </div>
      <p className="title-foot">Eight sigils, three keepers, and a road north</p>
      {creating ? <CharacterCreator onCancel={() => setCreating(false)} /> : null}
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
