import type { StatusName } from '../game/moves';
import { STATUS_INFO } from '../game/moves';
import type { TypeName } from '../game/types';
import { TYPE_STYLE } from '../game/types';

export function TypeChips({ types, small }: { types: TypeName[]; small?: boolean }) {
  return (
    <span className={`chips ${small ? 'chips-small' : ''}`}>
      {types.map((t) => (
        <span
          key={t}
          className="chip"
          style={{ background: TYPE_STYLE[t].main, color: TYPE_STYLE[t].ink }}
        >
          {t}
        </span>
      ))}
    </span>
  );
}

export function StatusChip({ status }: { status?: StatusName }) {
  if (!status) return null;
  const info = STATUS_INFO[status];
  return (
    <span
      className="status-chip"
      style={{ background: info.color }}
      title={`${info.label}: ${info.blurb}`}
    >
      <span className="status-icon" aria-hidden="true">
        {info.icon}
      </span>
      {info.label}
    </span>
  );
}

export function HpBar({ hp, max }: { hp: number; max: number }) {
  const frac = Math.max(0, Math.min(1, hp / max));
  const color = frac > 0.5 ? '#4fbf6a' : frac > 0.2 ? '#e0b526' : '#d9534f';
  return (
    <div className="bar hpbar">
      <i style={{ width: `${frac * 100}%`, background: color }} />
    </div>
  );
}

export function XpBar({ frac, label }: { frac: number; label?: string }) {
  return (
    <div className="bar xpbar" role="img" aria-label={label ?? 'Experience to next level'} title={label}>
      <i style={{ width: `${Math.max(0, Math.min(1, frac)) * 100}%` }} />
    </div>
  );
}
