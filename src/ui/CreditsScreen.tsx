import { displayName } from '../game/creature';
import { game } from '../game/store';

function playtime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${Math.max(1, m)}m`;
}

/**
 * The one screen the game has been walking towards. It shows the run's own
 * numbers rather than a generic congratulations, then gets out of the way.
 */
export function CreditsScreen() {
  const s = game.s;
  const caught = game.guideCaughtCount();
  const total = game.totalSpecies();
  const sigils = game.sigilCount();
  const lead = s.party[0];

  return (
    <div className="credits-screen" role="dialog" aria-modal="true" aria-label="End of chapter two">
      <div className="credits-sky" aria-hidden="true" />
      <div className="credits-inner">
        <p className="credits-kicker">END OF CHAPTER TWO</p>
        <h1 className="credits-logo">POKETALES</h1>
        <p className="credits-sub">UNDERMON · a Vespera chronicle</p>

        <p className="credits-line">
          Eight sigils. Three keepers. One valley, still standing.
        </p>
        <p className="credits-quote">
          “The road north is open. What you do with it is yours.”
        </p>

        <div className="credits-stats">
          <div>
            <span>Trainer</span>
            <strong>{s.name}</strong>
          </div>
          <div>
            <span>Played</span>
            <strong>{playtime(s.playtimeSec)}</strong>
          </div>
          <div>
            <span>Sigils</span>
            <strong>{sigils} / 8</strong>
          </div>
          <div>
            <span>Guide</span>
            <strong>
              {caught} / {total}
            </strong>
          </div>
          <div>
            <span>Lead</span>
            <strong>{lead ? `${displayName(lead)} Lv ${lead.level}` : '—'}</strong>
          </div>
          <div>
            <span>Wildsign</span>
            <strong>{game.wildsignCaught() ? 'walks again' : 'unmade'}</strong>
          </div>
        </div>

        <div className="credits-roll">
          <p>
            <span>Design, code, art and sound</span>
            made for this valley
          </p>
          <p>
            <span>Every tile, creature and note</span>
            drawn and synthesised in code
          </p>
          <p>
            <span>Built with</span>
            React, TypeScript and Vite
          </p>
        </div>

        <p className="credits-thanks">Thank you for walking the moor.</p>
        <button className="btn btn-primary credits-close" onClick={() => game.closeCredits()}>
          Return to the valley
        </button>
        <p className="credits-foot">
          {caught === total
            ? 'The guide is complete. Rook would be insufferable about it.'
            : 'The guide still has room in it. The valley is not going anywhere.'}
        </p>
      </div>
    </div>
  );
}
