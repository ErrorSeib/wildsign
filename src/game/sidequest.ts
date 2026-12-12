/**
 * The first side-quest chain (0.76.214).
 *
 * One chain, one giver, three steps, one fight, one reward. The data is a list so a second chain can be added
 * later without a new system: the fields are the same for any chain.
 *
 * A step is done when its flag is set. The step number is derived from the flags, never stored, so a lost fight or
 * a reload cannot put the chain ahead of what the player did.
 */

export interface QuestStep {
  /** Step id, used in the journal. */
  id: string;
  /** The flag that marks this step done. */
  flag: string;
  /** What the giver says when this step is the one in front of the player. */
  say: string[];
}

export interface SideQuest {
  id: string;
  title: string;
  /** Zone the giver stands in. */
  zone: string;
  /** Interactable id of the giver. */
  giver: string;
  /** The person who names the next place. */
  helper: string;
  /** Interactable id of the trainer whose fight is the chain's one fight. */
  trainer: string;
  /** The item the player receives, from the game's own 34. */
  rewardItem: string;
  /** Flag set while a chain fight is running, so a win can be told apart from a free walk-up. */
  fightFlag: string;
  /** Flag set when the reward was handed over. */
  claimedFlag: string;
  /** What the player keeps afterwards, and what the journal shows as done. */
  keepsakeFlag: string;
  steps: QuestStep[];
}

export const KETTLE_QUEST: SideQuest = {
  id: 'kettle',
  title: 'Merrit’s kettle',
  zone: 'alder_hollow',
  giver: 'merrit',
  helper: 'pip',
  trainer: 'pell',
  rewardItem: 'quiet_leaf',
  fightFlag: 'questKettleFighting',
  claimedFlag: 'questKettleClaimed',
  keepsakeFlag: 'questKettleDone',
  steps: [
    {
      id: 'kettle-hear',
      flag: 'questKettleHeard',
      say: [
        'My kettle is gone.',
        'Ask Pip. Pip stands by the west millrace.',
      ],
    },
    {
      id: 'kettle-ask',
      flag: 'questKettleAsked',
      say: [
        'Pip says Pell has it.',
        'Pell keeps the mill, east of the square.',
      ],
    },
    {
      id: 'kettle-won',
      flag: 'questKettleFought',
      say: [
        'Pell gave it back? Good.',
        'Here. A Quiet Leaf, and my thanks.',
      ],
    },
  ],
};

export const SIDE_QUESTS: SideQuest[] = [KETTLE_QUEST];

/** 0 at the first step, 1 after the first flag, and so on; steps.length once every step is done. */
export function questStep(quest: SideQuest, flags: Record<string, unknown>): number {
  let step = 0;
  for (const s of quest.steps) {
    if (!flags[s.flag]) break;
    step += 1;
  }
  return step;
}

export function questDone(quest: SideQuest, flags: Record<string, unknown>): boolean {
  return questStep(quest, flags) >= quest.steps.length;
}

/** The lines the giver says now: the current step, or the done line once the reward is handed over. */
export function giverLines(quest: SideQuest, flags: Record<string, unknown>, fallback: string[]): string[] {
  if (questDone(quest, flags)) {
    return flags[quest.keepsakeFlag]
      ? ['That kettle is back on the hook. The town is quiet again.', 'You did that.']
      : ['You did that. Nobody else gets either.'];
  }
  const step = questStep(quest, flags);
  return step < quest.steps.length ? quest.steps[step].say : fallback;
}
