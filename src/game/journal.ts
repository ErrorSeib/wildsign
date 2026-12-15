/**
 * Journal aims live here, next to the zones and flags, so that adding a
 * chapter is a data edit rather than a change to a screen component.
 *
 * An aim declares how it completes: either a save flag is set, or a counter
 * reaches a threshold. The UI only renders what this module returns.
 */

import { ZONES, trainerClassOf } from './zones';
import { SIDE_QUESTS, questStarted } from './sidequest';

export type CounterKey =
  | 'caught'
  | 'guideCaught'
  | 'partySize'
  | 'keepersCaught'
  | 'trainersBeaten'
  | 'wardensBeaten'
  | 'rematchPeak'
  | 'rematchWins'
  | 'postgameWins';

/** Trainer flags are the authoritative record; do not recount unrelated beat_ keys. */
const TRAINER_ENTRIES = Object.values(ZONES).flatMap((zone) =>
  zone.objects
    .filter((object) => !!object.trainer)
    .map((object) => ({ trainer: object.trainer!, zone })),
);
const TRAINER_DEFS = TRAINER_ENTRIES.map((entry) => entry.trainer);
const TRAINER_IDS = [...new Set(TRAINER_DEFS.map((trainer) => trainer.id))];
const WARDEN_IDS = [
  ...new Set(
    TRAINER_DEFS.filter((trainer) => trainerClassOf(trainer) === 'warden').map(
      (trainer) => trainer.id,
    ),
  ),
];
export const TRAINER_COUNT = TRAINER_IDS.length;
export const WARDEN_COUNT = WARDEN_IDS.length;

function countBeat(flags: Record<string, unknown>, ids: string[]): number {
  return ids.filter((id) => !!flags[`beat_${id}`]).length;
}

export function countTrainersBeaten(flags: Record<string, unknown>): number {
  return countBeat(flags, TRAINER_IDS);
}

export function countWardensBeaten(flags: Record<string, unknown>): number {
  return countBeat(flags, WARDEN_IDS);
}

export function rematchWins(flags: Record<string, unknown>): number {
  return Object.entries(flags).filter(
    ([key, value]) => key.startsWith('rematch_') && Number(value) > 0,
  ).length;
}

export function rematchPeak(flags: Record<string, unknown>): number {
  let peak = 0;
  for (const [key, value] of Object.entries(flags)) {
    if (!key.startsWith('rematch_')) continue;
    peak = Math.max(peak, Math.min(5, Number(value) || 0));
  }
  return peak;
}

export interface LedgerEntry {
  id: string;
  name: string;
  title: string;
  zone: string;
  className: string;
  beaten: boolean;
  tier: number;
}

/** The post-game roster, grouped by the zone where each trainer is authored. */
export function trainerLedger(flags: Record<string, unknown>): LedgerEntry[] {
  return TRAINER_ENTRIES.map(({ trainer, zone }) => ({
    id: trainer.id,
    name: trainer.name,
    title: trainer.title ?? '',
    zone: zone.name,
    className: trainerClassOf(trainer),
    beaten: !!flags[`beat_${trainer.id}`],
    tier: Math.min(5, Number(flags[`rematch_${trainer.id}`]) || 0),
  }));
}

export interface GoalDef {
  id: string;
  label: string;
  /** Optional aims stay on show, but do not hold a finished stage open. */
  optional?: boolean;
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
  guideCaught: number;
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
      // 0.76.252: the hatch can only be found before a partner is chosen: once the run has a starter, Rook's hatch
      // script only says the hatch has gone quiet. Finding it adds a fourth choice at the workshop.
      { id: 'hatchling', label: 'Find the lost hatchling', flag: 'foundHatch', optional: true },
      { id: 'partner', label: 'Choose a partner in Rook\u2019s workshop', flag: 'starter' },
      { id: 'first-catch', label: 'Catch your first Undermon', counter: 'caught', atLeast: 1, note: 'count' },
      { id: 'full-team', label: 'Fill a team of six', counter: 'partySize', atLeast: 6, note: 'of', of: 6, optional: true },
      { id: 'warden', label: 'Beat a Warden in a standing battle', counter: 'wardensBeaten', atLeast: 1, note: 'beaten', optional: true },
      { id: 'juno', label: 'Beat Juno at the Millrace lock', flag: 'junoBeaten' },
      // 0.76.252: Rook hands over the Hollow sigil only after Juno is beaten, so the aim shows after her, not before.
      { id: 'sigil-hollow', label: 'Earn the Hollow sigil', flag: 'sigilHollow' },
    ],
  },
  {
    id: 'stage-two',
    title: 'Stage two — Slagmoor',
    goals: [
      { id: 'reach-slagmoor', label: 'Climb the road to Slagmoor', flag: 'visited_slagmoor' },
      { id: 'reach-cairn', label: 'Find the Cairn above the moor', flag: 'foundCairn' },
      { id: 'serle', label: 'Get past Gate-warden Serle', flag: 'beat_serle', optional: true },
      { id: 'moor-battles', label: 'Win five trainer battles', counter: 'trainersBeaten', atLeast: 5, note: 'beaten', optional: true },
      // 0.76.252: the keeper stands on `slagmoor_road`, which the Hollow sigil opens, so the aim lives in stage two.
      { id: 'keeper', label: 'Catch one of the three Keepers', counter: 'keepersCaught', atLeast: 1, note: 'of', of: 3, optional: true },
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
      { id: 'sigil-foundry', label: 'Earn the Foundry sigil', flag: 'sigilFoundry' },
      { id: 'shift-drained', label: 'Drain the flooded shift', flag: 'shiftDrained', optional: true },
      { id: 'sigil-keep', label: 'Earn the Keep sigil', flag: 'sigilKeep', optional: true },
      { id: 'wildsign', label: 'Put the three Keepers back together', flag: 'wildsignMade' },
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
  {
    id: 'stage-five',
    title: 'Post-game \u2014 the long road',
    goals: [
      { id: 'rematch-one', label: 'Fight any trainer again', counter: 'rematchWins', atLeast: 1, note: 'count' },
      {
        id: 'rematch-five',
        label: 'Climb one rematch ladder to tier 5',
        counter: 'rematchPeak',
        atLeast: 5,
        note: 'of',
        of: 5,
      },
      { id: 'level-100', label: 'Raise a partner to Lv. 100', flag: 'level100' },
      { id: 'long-road', label: 'Win 10 wild battles after the credits', counter: 'postgameWins', atLeast: 10, note: 'count' },
      {
        id: 'trainers-all',
        label: 'Beat every trainer on the road',
        counter: 'trainersBeaten',
        atLeast: TRAINER_COUNT,
        note: 'of',
        of: TRAINER_COUNT,
      },
      { id: 'guide-all', label: 'Complete the field guide', counter: 'guideCaught', atLeast: 151, note: 'of', of: 151 },
    ],
  },
];

function counterValue(ctx: JournalContext, key: CounterKey): number {
  if (key === 'trainersBeaten') return countTrainersBeaten(ctx.flags);
  if (key === 'wardensBeaten') return countWardensBeaten(ctx.flags);
  if (key === 'rematchPeak') return rematchPeak(ctx.flags);
  if (key === 'rematchWins') return rematchWins(ctx.flags);
  if (key === 'postgameWins') return Number(ctx.flags.postgameWins) || 0;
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
  /** 0.76.216: every list on show: the stage chapter first, then each started chain. */
  chapters: JournalState[];
  /** 0.76.218: a finished chain folds to one line: its tick and its done line. */
  folded: boolean;
}

/**
 * The chapter on show is the first one with an unfinished required aim. Optional
 * aims stay visible under their own stage, but they do not hold the journal on
 * an old chapter once the story has moved on. Earlier unfinished optional aims
 * are still shown in a carried block, so every aim stays true and visible.
 */
export function journalState(ctx: JournalContext): JournalState {
  const chapters = CHAPTERS.length ? CHAPTERS : [{ id: 'empty', title: 'Journal', goals: [] }];
  const stageChapters = chapters.filter((c) => c.id !== 'side-quests');
  const stageEntries = stageChapters.map((chapter) => {
    const goals = evaluate(chapter.goals, ctx);
    const openCore = chapter.goals.some((goal, i) => !goal.optional && !goals[i].done);
    return { chapter, goals, openCore };
  });
  const openIndex = stageEntries.findIndex((entry) => entry.openCore);
  const stageIndex = openIndex === -1 ? stageEntries.length - 1 : openIndex;
  // The stage chapter is always on show: a chain must never hide it.
  const stage = stageEntries[stageIndex]?.chapter ?? chapters[0];
  // 0.76.216: one goal list per chain, in chain order, for every chain the player has started.
  const chains: JournalState[] = [];
  for (const q of SIDE_QUESTS) {
    const flags = ctx.flags;
    const started = questStarted(q, flags);
    if (!started) continue;
    const goals: GoalProgress[] = q.steps.map((st) => ({
      id: st.id,
      label: st.label,
      done: !!flags[st.flag],
      note: '',
    }));
    goals.push({
      id: q.id + '-done',
      label: q.doneLabel,
      done: !!flags[q.keepsakeFlag],
      note: '',
    });
    chains.push({
      chapter: {
        id: 'chain-' + q.id,
        title: q.title,
        goals: goals.map((g) => ({ id: g.id, label: g.label })),
      },
      goals,
      done: goals.filter((g) => g.done).length,
      total: goals.length,
      chapters: [],
      // 0.76.218: a finished chain folds to its done line, so a fourth and fifth chain still fit.
      folded: goals.every((g) => g.done),
    });
  }
  const stageGoals = stageEntries[stageIndex]?.goals ?? evaluate(stage.goals, ctx);
  const stageState: JournalState = {
    chapter: stage,
    goals: stageGoals,
    done: stageGoals.filter((g) => g.done).length,
    total: stageGoals.length,
    chapters: [],
    // The stage chapter is always open, whatever state it is in.
    folded: false,
  };
  // Earlier unfinished optional aims stay on show in their own block.
  const carried: JournalState[] = [];
  for (const entry of stageEntries.slice(0, stageIndex)) {
    const open = entry.goals.filter((g) => !g.done);
    if (!open.length) continue;
    const shortTitle = entry.chapter.title.split('—').pop()?.trim() ?? entry.chapter.title;
    carried.push({
      chapter: { ...entry.chapter, id: `still-open-${entry.chapter.id}`, title: `Still open — ${shortTitle}` },
      goals: open,
      done: 0,
      total: open.length,
      chapters: [],
      folded: false,
    });
  }
  // A finished chain shows one line: its last goal, the done line, already ticked.
  const shown = chains.map((c) => (c.folded ? { ...c, goals: [c.goals[c.goals.length - 1]] } : c));
  return { ...stageState, chapters: [stageState, ...carried, ...shown] };
}