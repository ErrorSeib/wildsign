/**
 * Journal aims live here, next to the zones and flags, so that adding a
 * chapter is a data edit rather than a change to a screen component.
 *
 * An aim declares how it completes: either a save flag is set, or a counter
 * reaches a threshold. The UI only renders what this module returns.
 */

export type CounterKey = 'caught' | 'partySize' | 'keepersCaught' | 'wardensBeaten';

export interface GoalDef {
  id: string;
  label: string;
  /** Set once this save flag is truthy. */
  flag?: string;
  /** Or: satisfied when the counter reaches `atLeast`. */
  counter?: CounterKey;
  atLeast?: number;
  /** How the trailing counter is written, if at all. */
  note?: 'count' | 'of' | 'beaten';
  /** Only used by `note: 'of'`. */
  of?: number;
}

export interface Chapter {
  id: string;
  title: string;
  goals: GoalDef[];
}

/** What the aim evaluation needs from a save. */
export interface JournalContext {
  flags: Record<string, unknown>;
  caught: number;
  partySize: number;
  keepersCaught: number;
}

export interface GoalProgress {
  id: string;
  label: string;
  done: boolean;
  note: string;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'stage-one',
    title: 'Stage one — Alder Hollow',
    goals: [
      { id: 'partner', label: 'Choose a partner in Rook\u2019s workshop', flag: 'starter' },
      { id: 'first-catch', label: 'Catch your first Undermon', counter: 'caught', atLeast: 1, note: 'count' },
      { id: 'full-team', label: 'Fill a team of six', counter: 'partySize', atLeast: 6, note: 'of', of: 6 },
      { id: 'warden', label: 'Beat a Warden in a standing battle', counter: 'wardensBeaten', atLeast: 1, note: 'beaten' },
      { id: 'sigil-hollow', label: 'Earn the Hollow sigil', flag: 'sigilHollow' },
      { id: 'hatchling', label: 'Find the lost hatchling', flag: 'foundHatch' },
      { id: 'keeper', label: 'Catch one of the three Keepers', counter: 'keepersCaught', atLeast: 1, note: 'of', of: 3 },
      { id: 'juno', label: 'Beat Juno at the Millrace lock', flag: 'junoBeaten' },
    ],
  },
  {
    id: 'stage-two',
    title: 'Stage two — Slagmoor',
    goals: [
      { id: 'reach-slagmoor', label: 'Climb the road to Slagmoor', flag: 'visited_slagmoor' },
      { id: 'reach-cairn', label: 'Find the Cairn above the moor', flag: 'foundCairn' },
      { id: 'serle', label: 'Get past Gate-warden Serle', flag: 'beat_serle' },
      { id: 'moor-battles', label: 'Win five battles on the moor', counter: 'wardensBeaten', atLeast: 5, note: 'beaten' },
      { id: 'keepers', label: 'Catch all three Keepers', counter: 'keepersCaught', atLeast: 3, note: 'of', of: 3 },
      { id: 'wildsign', label: 'Put the Keepers back together at the Cairn', flag: 'wildsignMade' },
      {
        id: 'foundry',
        label: 'Open the Ashgate and take the Foundry Sigil',
        flag: 'sigilFoundry',
      },
    ],
  },
  {
    id: 'stage-three',
    title: 'Stage three \u2014 the counting room',
    goals: [
      { id: 'counting-room', label: 'Climb to the counting room above the yard', flag: 'cassielMet' },
      { id: 'end-chapter', label: 'Decide what the Wildsign is worth', flag: 'endingChapterOne' },
    ],
  },
  {
    id: 'stage-four',
    title: 'Stage four \u2014 the northern reach',
    goals: [
      { id: 'north-road', label: 'Take the north road out of the foundry', flag: 'visited_bellwether' },
      { id: 'sigil-bell', label: 'Earn the Bell sigil', flag: 'sigilBell' },
      { id: 'sigil-salt', label: 'Earn the Salt sigil', flag: 'sigilSalt' },
      { id: 'sigil-copper', label: 'Earn the Copper sigil', flag: 'sigilCopper' },
      { id: 'sigil-fen', label: 'Earn the Fen sigil', flag: 'sigilFen' },
      { id: 'sigil-thorn', label: 'Earn the Thorn sigil', flag: 'sigilThorn' },
      { id: 'sigil-keep', label: 'Take the eighth sigil from the Provost', flag: 'sigilKeep' },
    ],
  },
];

function counterValue(ctx: JournalContext, key: CounterKey): number {
  if (key === 'wardensBeaten') {
    return Object.keys(ctx.flags).filter((k) => k.startsWith('beat_')).length;
  }
  return ctx[key];
}

function isDone(goal: GoalDef, ctx: JournalContext): boolean {
  if (goal.flag) return !!ctx.flags[goal.flag];
  if (goal.counter) return counterValue(ctx, goal.counter) >= (goal.atLeast ?? 1);
  return false;
}

function noteFor(goal: GoalDef, ctx: JournalContext): string {
  if (!goal.note || !goal.counter) return '';
  const value = counterValue(ctx, goal.counter);
  if (goal.note === 'count') return `${value}`;
  if (goal.note === 'of') return `${value}/${goal.of ?? goal.atLeast ?? 1}`;
  return value > 0 ? `${value} beaten` : '';
}

export function evaluate(goals: GoalDef[], ctx: JournalContext): GoalProgress[] {
  return goals.map((goal) => ({
    id: goal.id,
    label: goal.label,
    done: isDone(goal, ctx),
    note: noteFor(goal, ctx),
  }));
}

export interface JournalState {
  chapter: Chapter;
  goals: GoalProgress[];
  done: number;
  total: number;
}

/**
 * The chapter on show is the first one still unfinished, so finishing stage
 * one rolls the journal onto whatever chapter is added next.
 */
export function journalState(ctx: JournalContext): JournalState {
  const chapters = CHAPTERS.length ? CHAPTERS : [{ id: 'empty', title: 'Journal', goals: [] }];
  const active =
    chapters.find((c) => evaluate(c.goals, ctx).some((g) => !g.done)) ??
    chapters[chapters.length - 1];
  const goals = evaluate(active.goals, ctx);
  return {
    chapter: active,
    goals,
    done: goals.filter((g) => g.done).length,
    total: goals.length,
  };
}
