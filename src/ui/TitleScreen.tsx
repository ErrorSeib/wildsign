import { useState } from 'react';
import { speciesByName } from '../game/creatures';
import { game } from '../game/store';
import { CharacterCreator } from './CharacterCreator';
import { CreatureSprite } from './sprites';

export function TitleScreen() {
  const [hasSave] = useState(() => game.hasSave());
  const [creating, setCreating] = useState(false);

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
        <span className="logo-main">WILDSIGN</span>
        <span className="logo-sub">VESPERA · a creature chronicle</span>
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
      </div>
      <p className="title-foot">Two sigils, three keepers, and a road north</p>
      {creating ? <CharacterCreator onCancel={() => setCreating(false)} /> : null}
    </div>
  );
}
