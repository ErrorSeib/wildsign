/**
 * The side-quest chains (0.76.214, second chain 0.76.215).
 *
 * The data is a list so a second chain is an entry, not a new system. A step is done when its flag is set; the
 * step number is derived from the flags, never stored, so a lost fight or a reload cannot put a chain ahead of
 * what the player did.
 *
 * 0.76.215: the marker that tells a chain fight from a free walk-up lives in the battle, not in the save, so a
 * reload mid-fight cannot leave a flag behind.
 */

import { speciesByName } from './creatures';

export interface QuestStep {
  /** Step id, used in the journal. */
  id: string;
  /** The flag that marks this step done. */
  flag: string;
  /** What the giver says when this step is the one in front of the player. */
  say: string[];
  /** How the step completes: a talk with the giver (the default), a walk onto a spot, a catch, or a fight. */
  kind?: 'talk' | 'walk' | 'catch' | 'fight';
  /** For kind 'fight': the id of the trainer whose defeat finishes the step. */
  fightTrainer?: string;
  /** For kind 'walk': the id of the spot the player must stand on. */
  walkTo?: string;
  /** 0.76.231: a walk or catch does not count until this flag is set, so a helper's word can come first. */
  requiresFlag?: string;
  /** For kind 'catch': the species id the player must catch. An id survives a rename. */
  catchId?: number;
  /** What the giver says while a helper or a fight still owns this step. */
  waitSay?: string[];
  /** The journal line for this step. */
  label: string;
  /** For kind 'walk': what the player hears the moment the step is done, on the tile itself. */
  arriveSay?: string[];
}

/** What the helper says at one step, and the flag that talk completes, if any. */
export interface HelperSay {
  atStep: number;
  setFlag?: string;
  /** 0.76.230: the flag that must be set before this helper gives the word. Without it the helper refuses. */
  requiresFlag?: string;
  /** What the helper says when `requiresFlag` is not set yet. */
  refuseSay?: string[];
  say: string[];
}

export interface SideQuest {
  id: string;
  title: string;
  /** Zone the giver stands in. */
  zone: string;
  /** Interactable id of the giver. */
  giver: string;
  /** The person who names the next place, or '' for a chain with no helper. */
  helper: string;
  /** Interactable id of the trainer whose fight is the chain's one fight, or ''. */
  trainer: string;
  /** The item the player receives, from the game's own 34. */
  rewardItem: string;
  /** Flag set when the reward was handed over. */
  claimedFlag: string;
  /** What the player keeps afterwards, and what the journal shows as done. */
  keepsakeFlag: string;
  /** What the trainer says before the chain fight, if the chain has one. */
  fightLines?: string[];
  /** What the helper says, step by step. */
  helperSay?: HelperSay[];
  /** What the giver says once the reward is gone. */
  afterLines?: string[];
  /** 0.76.224: what the giver says while handing the reward over, when the last step's lines do not fit. */
  claimSay?: string[];
  /** The journal's done line for this chain. */
  doneLabel: string;
  /**
   * 0.76.218: set by the giver's first talk, so a chain whose first step is a walk or a catch can still
   * be told apart from a chain nobody has started. Without it a walk spot could never light up.
   */
  startedFlag: string;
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
  claimedFlag: 'questKettleClaimed',
  keepsakeFlag: 'questKettleDone',
  doneLabel: 'Take the kettle back to Old Merrit',
  startedFlag: 'questKettleHeard',
  fightLines: ['Pell puts the kettle down.', 'Fight me for it. One round.'],
  helperSay: [
    { atStep: 0, say: ['A kettle? Ask Old Merrit.', 'By the square. Alder Hollow.'] },
    {
      atStep: 1,
      setFlag: 'questKettleAsked',
      say: ['I saw it. Pell took it to the mill.', 'Ask Pell. Pell likes a fight first.'],
    },
    { atStep: 2, say: ['The mill. East of the square.'] },
  ],
  afterLines: ['That kettle is back on the hook.', 'The town is quiet again.'],
  claimSay: ['Pell gave it back? Good.', 'Here. A Quiet Leaf, and my thanks.'],
  steps: [
    {
      id: 'kettle-hear',
      flag: 'questKettleHeard',
      label: 'Ask Old Merrit what he lost',
      say: ['My kettle is gone.', 'Ask Pip. Pip is east of the bridge.'],
    },
    {
      id: 'kettle-ask',
      flag: 'questKettleAsked',
      label: 'Ask Pip east of the bridge',
      waitSay: ['Pip is east of the bridge.', 'Ask him about the kettle.'],
      say: ['Pip says Pell has it.', 'The mill is east of the square.'],
    },
    {
      id: 'kettle-won',
      flag: 'questKettleFought',
      label: 'Win the fight Pell asks for',
      kind: 'fight',
      fightTrainer: 'pell',
      waitSay: ['Pell has the kettle at the mill.', 'He wants a fight first.'],
      say: ['Pell gave it back? Good.', 'Here. A Quiet Leaf, and my thanks.'],
    },
  ],
};

/**
 * The second chain, in a zone the player reaches later: one giver, two steps, no fight, one small reward.
 * It exists to prove the list works, not to be a second big chain.
 */
export const LEDGER_QUEST: SideQuest = {
  id: 'ledger',
  title: 'Odda’s count',
  zone: 'slagmoor',
  giver: 'foreman_odda',
  helper: '',
  trainer: '',
  rewardItem: 'dry_board',
  claimedFlag: 'questLedgerClaimed',
  keepsakeFlag: 'questLedgerDone',
  doneLabel: 'Report the count to Foreman Odda',
  startedFlag: 'questLedgerBriefed',
  afterLines: ['The yard is counted and open.', 'Mind the loose slats on your way out.'],
  steps: [
    {
      id: 'ledger-count',
      flag: 'questLedgerCounted',
      label: 'Walk the stack tiles for Odda',
      // 0.76.216: the count is checked by walking, not by a talk. Odda cannot finish this step, and the
      // words promise only the walk the game really checks.
      kind: 'walk',
      walkTo: 'stack_tiles',
      say: ['Half the stacks are down.', 'Walk the stack tiles, south of me.'],
      // 0.76.221: the count speaks on the tiles, so the player is not left in silence where the step ends.
      arriveSay: ['Nine stacks, and the loose ones counted.', 'That is the count. Odda will want it.'],
    },
    {
      id: 'ledger-tell',
      flag: 'questLedgerTold',
      label: 'Tell Foreman Odda the count',
      say: ['You walked the whole yard?', 'Then it is counted. Good.'],
    },
  ],
};

/**
 * The third chain (0.76.216), and the first with a catch step: the player must catch a Pebblit. Two steps, no
 * fight, one small reward, once. It exists to prove one new step kind, not to be a third big chain.
 */
const PEBBLIT_ID = speciesByName('Pebblit').id;

export const PEBBLE_QUEST: SideQuest = {
  id: 'pebble',
  title: 'Greta’s pebble',
  zone: 'slagmoor',
  giver: 'greta',
  helper: '',
  trainer: '',
  rewardItem: 'rain_swatch',
  claimedFlag: 'questPebbleClaimed',
  keepsakeFlag: 'questPebbleDone',
  doneLabel: 'Show Greta the Pebblit',
  startedFlag: 'questPebbleBriefed',
  afterLines: ['That swatch is yours.', 'Keep it dry and it keeps the rain off.'],
  // 0.76.225: the hand-over speaks its own words, so it never reads as the step again.
  claimSay: ['A live one, and none the worse.', 'Here. A swatch of the rain.'],
  steps: [
    {
      id: 'pebble-catch',
      flag: 'questPebbleCaught',
      label: 'Catch a Pebblit for Greta',
      kind: 'catch',
      catchId: PEBBLIT_ID,
      say: ['Bring me one live Pebblit.', 'The scree is full of them.'],
    },
    {
      id: 'pebble-tell',
      flag: 'questPebbleTold',
      label: 'Take the Pebblit to Greta',
      say: ['A whole one, still warm.', 'Good. That is what I wanted.'],
    },
  ],
};

/**
 * The fourth chain (0.76.219), on the moor's side road. Talk and walk only: no new step kind, no new code.
 * Two steps, one small reward, once.
 */
export const CAIRN_QUEST: SideQuest = {
  id: 'cairn',
  title: 'Holloway’s cairn',
  zone: 'slagmoor_road',
  giver: 'holloway',
  helper: '',
  trainer: '',
  rewardItem: 'lamp_chit',
  claimedFlag: 'questCairnClaimed',
  keepsakeFlag: 'questCairnDone',
  doneLabel: 'Take the lamp chit to Holloway',
  startedFlag: 'questCairnHeard',
  afterLines: ['The cairn stands again.', 'Walk soft on this road.'],
  // 0.76.225: the walk ends the chain, so the hand-over names its own words.
  claimSay: ['The ring holds. Good.', 'Here. A chit for the lamp room.'],
  steps: [
    {
      id: 'cairn-hear',
      flag: 'questCairnHeard',
      label: 'Hear Holloway out at the cairn',
      say: ['Someone knocked my cairn down.', 'Walk up and stand on the ring.'],
    },
    {
      id: 'cairn-stand',
      flag: 'questCairnStood',
      kind: 'walk',
      walkTo: 'cairn_ring',
      label: 'Stand on the cairn ring',
      say: ['The ring is set right again.', 'Here, take this chit.'],
      // 0.76.220: the words come on the walk, not on the later talk that hands over the reward.
      arriveSay: ['The ring is set right again.', 'That will do. Go back down to Holloway.'],
    },
  ],
};


/**
 * The fifth chain (0.76.221): the foundry yard, after the moor. A catch and a hand-over, one reward, once.
 * The prentice is already in the yard; the chain only gives him work.
 */
const CINDERPUP_ID = speciesByName('Cinderpup').id;

export const MOLD_QUEST: SideQuest = {
  id: 'mold',
  title: 'The prentice’s mold',
  zone: 'foundry_yard',
  giver: 'prentice',
  helper: '',
  trainer: '',
  rewardItem: 'cup_mold',
  claimedFlag: 'questMoldClaimed',
  keepsakeFlag: 'questMoldDone',
  doneLabel: 'Take the cup mold to the prentice',
  startedFlag: 'questMoldBriefed',
  afterLines: ['The mold set clean, first try.', 'The cups will come out straight.'],
  // 0.76.225: the hand-over has words of its own, not the step's line again.
  claimSay: ['The store is quiet again.', 'Here is the mold. It sets fast.'],
  steps: [
    {
      id: 'mold-catch',
      flag: 'questMoldCaught',
      label: 'Catch a Cinderpup in the yard',
      kind: 'catch',
      catchId: CINDERPUP_ID,
      say: ['A Cinderpup got into the mold store.', 'Catch one and bring it here.'],
    },
    {
      id: 'mold-take',
      flag: 'questMoldTold',
      label: 'Take the Cinderpup to the prentice',
      say: ['That is the one. It ate the wax.', 'Here. A mold, before it sets.'],
    },
  ],
};


/**
 * The sixth chain (0.76.222): the Ashgate, after the foundry, and the first chain whose helper sits in another
 * place. The warden needs the quarry clerk's word, so the chain has a giver, a helper, two steps and one reward.
 */
export const GATE_QUEST: SideQuest = {
  id: 'gate',
  title: 'The warden’s gate',
  zone: 'ashgate',
  giver: 'gate_warden',
  helper: 'clerk_vell',
  trainer: '',
  rewardItem: 'eighth_tag',
  claimedFlag: 'questGateClaimed',
  keepsakeFlag: 'questGateDone',
  doneLabel: 'Take Vell’s word to the warden',
  startedFlag: 'questGateBriefed',
  afterLines: ['The gate is mine to open now.', 'Go on. Before someone counts again.'],
  claimSay: ['Vell signed it, then.', 'Here. A tag for the bell, and my thanks.'],
  helperSay: [
    { atStep: 0, say: ['The gate is the warden’s business.', 'Ask him, at the gate.'] },
    {
      atStep: 1,
      setFlag: 'questGateWord',
      say: ['The warden wants my word?', 'Tell him the quarry count is signed.'],
    },
  ],
  steps: [
    {
      id: 'gate-ask',
      flag: 'questGateHeard',
      label: 'Ask the gate warden what he needs',
      say: ['The gate stays shut till Vell signs.', 'Ask Clerk Vell in the quarry office.'],
    },
    {
      id: 'gate-word',
      flag: 'questGateWord',
      label: 'Get Clerk Vell’s word',
      say: ['Vell signs it, the gate opens.', 'The quarry office, past the yard.'],
    },
  ],
};


/**
 * The seventh chain (0.76.223, helper changed in 0.76.224): the millrace. Orla wants the bag count walked, but
 * only after Hollis gives his word. Two people, one word, one walk, one reward, once.
 */
export const COUNT_QUEST: SideQuest = {
  id: 'count',
  title: 'Orla’s count',
  zone: 'millrace_path',
  giver: 'orla',
  helper: 'hollis',
  trainer: '',
  rewardItem: 'warp_thread',
  claimedFlag: 'questCountClaimed',
  keepsakeFlag: 'questCountDone',
  doneLabel: 'Take the count to Orla',
  startedFlag: 'questCountBriefed',
  afterLines: ['Then the mill is square.', 'Go on, before the tally moves again.'],
  // 0.76.225: the walk ends the step, so the hand-over needs words of its own. Hand play found only the item line.
  claimSay: ['That is the tally, then.', 'Here. A warp thread, for the walk.'],
  helperSay: [
    {
      atStep: 0,
      setFlag: 'questCountWord',
      say: ['Orla sent you? Good.', 'Four bags short, and the tally is mine.'],
    },
  ],
  steps: [
    {
      id: 'count-word',
      flag: 'questCountWord',
      label: 'Ask Hollis about the tally',
      say: ['The mill count is out by four bags.', 'Ask Hollis by the lower path first.'],
    },
    {
      id: 'count-walk',
      flag: 'questCountWalked',
      label: 'Walk the millrace bags',
      kind: 'walk',
      walkTo: 'mill_rows',
      say: ['The bags are stacked by the race.', 'Walk them, then come back.'],
      arriveSay: ['Four bags, and the tally is square.', 'That is the count. Take it to Orla.'],
    },
  ],
};


/**
 * The eighth chain (0.76.227): the moor road. Tam wants the count walked past the leaning stone, but only after
 * Siskin's word. The hints were already on the road: warm peat, nine carts up, eight back.
 */
export const PEAT_QUEST: SideQuest = {
  id: 'peat',
  title: 'Tam’s peat',
  zone: 'moor_side_road',
  giver: 'tam',
  helper: 'siskin',
  trainer: '',
  rewardItem: 'oldest_cutting',
  claimedFlag: 'questPeatClaimed',
  keepsakeFlag: 'questPeatDone',
  doneLabel: 'Take the tally back to Tam',
  startedFlag: 'questPeatBriefed',
  afterLines: ['The peat will stay cold now.', 'Siskin has the count right by morning.'],
  // The walk ends the chain, so the hand-over needs words of its own.
  claimSay: ['Nine up, eight back. That is the tally wrong.', 'Here. The oldest cutting, for the walk.'],
  helperSay: [
    {
      atStep: 1,
      setFlag: 'questPeatWord',
      say: ['Eight came back. One cart is still out.', 'Tam will want the count. Go on.'],
    },
  ],
  steps: [
    {
      id: 'peat-ask',
      flag: 'questPeatAsked',
      label: 'Hear Tam out at the wide spot',
      say: ['Nine carts came up the road last week.', 'Eight came back. Siskin has the tally.'],
    },
    {
      id: 'peat-word',
      flag: 'questPeatWord',
      label: 'Get Siskin’s word on the carts',
      say: ['Ask Siskin at the far end first.', 'She counts what I only stack.'],
    },
    {
      id: 'peat-walk',
      flag: 'questPeatWalked',
      label: 'Walk the leaning stone',
      kind: 'walk',
      walkTo: 'lean_stone',
      say: ['The stone leans past the grass.', 'Walk it, once Siskin’s count is in.'],
      arriveSay: ['The stone is warm under the grass.', 'Warm underfoot, and the count is short.'],
    },
  ],
};

/**
 * The ninth chain (0.76.230): the far moor gate. The keeper wants the thing that walks the far side named, but Hesk
 * will only give his word once he has been beaten. The gate is the walk, and the keeper hands over a gloom lantern.
 */
export const MOOR_QUEST: SideQuest = {
  id: 'moor',
  title: 'The far-side walker',
  zone: 'far_moor_gate',
  giver: 'moor_keeper',
  helper: 'far_moor_walker',
  trainer: '',
  rewardItem: 'gloom_lantern',
  claimedFlag: 'questMoorClaimed',
  keepsakeFlag: 'questMoorDone',
  doneLabel: 'Take the gate watch to the keeper',
  startedFlag: 'questMoorBriefed',
  afterLines: ['The gate holds, then.', 'Walk back in the light.'],
  // The walk ends the chain, so the hand-over needs words of its own.
  claimSay: ['So it walks, and you walked it back.', 'Here. A gloom lantern, for the far side.'],
  helperSay: [
    {
      atStep: 1,
      setFlag: 'questMoorWord',
      // 0.76.230: Hesk's word is only given to someone who has beaten him.
      requiresFlag: 'beat_far_moor_walker',
      refuseSay: ['You want my word? Beat me first.', 'The moor does not hand out answers.'],
      say: ['You held the road. That is the word.', 'It walks the far side. It hates a lamp.'],
    },
  ],
  steps: [
    {
      id: 'moor-ask',
      flag: 'questMoorAsked',
      label: 'Hear the keeper out at the gate',
      say: ['Something walks the far side at night.', 'Closer each night. Hesk watches it.'],
    },
    {
      id: 'moor-word',
      flag: 'questMoorWord',
      label: 'Beat Hesk, then take his word',
      say: ['Hesk is on the road. He wants a fight.', 'Beat him, and he will tell you.'],
    },
    {
      id: 'moor-walk',
      flag: 'questMoorWalked',
      label: 'Walk the gate at the far end',
      kind: 'walk',
      walkTo: 'far_gate',
      say: ['The gate is at the end of the road.', 'Stand at it, now you know what walks.'],
      arriveSay: ['The gate is cold, and the bar is warm.', 'Something leaned here, and it was not a person.'],
    },
  ],
};

/**
 * The tenth chain (0.76.231): the far moor ridge. A catch chain, not a walk chain: the salter wants a hide from the
 * far side, Ivy's word says where the Charhide dens, and the catch does not count until she has said it.
 */
const CHARHIDE_ID = speciesByName('Charhide').id;

export const RIDGE_QUEST: SideQuest = {
  id: 'ridge',
  title: 'A hide from the far side',
  zone: 'far_moor_ridge',
  giver: 'ridge_salter',
  helper: 'ridge_watcher',
  trainer: '',
  rewardItem: 'child_knot',
  claimedFlag: 'questRidgeClaimed',
  keepsakeFlag: 'questRidgeDone',
  doneLabel: 'Bring the hide to the salter',
  startedFlag: 'questRidgeBriefed',
  afterLines: ['The hide will hold the salt off a year.', 'Walk down while the light is good.'],
  // The catch ends the chain, so the hand-over needs words of its own.
  claimSay: ['That is the one. Salt-cured before it dried.', 'Take this knot. It was my mother’s, and it keeps.'],
  helperSay: [
    {
      atStep: 1,
      setFlag: 'questRidgeWord',
      // 0.76.231: Ivy's word is only given to someone who has beaten her, the same rule as the gate.
      requiresFlag: 'beat_ridge_watcher',
      refuseSay: ['My word costs a fight.', 'You are not the first to ask for it free.'],
      say: ['The Charhide den under the north shelf.', 'Catch one, and she will believe it.'],
    },
  ],
  steps: [
    {
      id: 'ridge-ask',
      flag: 'questRidgeAsked',
      label: 'Hear the salter out on the ridge',
      say: ['Something out there leaves a hide.', 'Bring me one. Ivy knows where they den.'],
    },
    {
      id: 'ridge-word',
      flag: 'questRidgeWord',
      label: 'Beat Ivy, then take her word',
      say: ['Ivy watches the ridge. Ask her where.', 'Beat her, and ask her where they den.'],
    },
    {
      id: 'ridge-fight',
      flag: 'questRidgeFight',
      label: 'Beat Brack on the ridge road',
      kind: 'fight',
      fightTrainer: 'ridge_sentry',
      // 0.76.233: a fight step waits for the word the same way a catch does.
      requiresFlag: 'questRidgeWord',
      say: ['Brack holds the road. None pass him.'],
    },
    {
      id: 'ridge-catch',
      flag: 'questRidgeCaught',
      label: 'Catch a Charhide under the shelf',
      kind: 'catch',
      catchId: CHARHIDE_ID,
      // 0.76.231: the catch does not count before Ivy's word, and not before Brack is beaten.
      requiresFlag: 'questRidgeFight',
      say: ['The north shelf, out of the wind.'],
    },
  ],
};

/**
 * The eleventh chain (0.76.235): the ridge road. Its first step is a fight, not a talk: the sheller says what the road
 * costs, and Brack's defeat is the step, taken before any word is asked for.
 */
export const RIDGE_ROAD_QUEST: SideQuest = {
  id: 'ridge_road',
  title: 'The road past Brack',
  zone: 'far_moor_ridge',
  giver: 'ridge_sheller',
  helper: '',
  trainer: '',
  rewardItem: 'good_year',
  claimedFlag: 'questRidgeRoadClaimed',
  keepsakeFlag: 'questRidgeRoadDone',
  doneLabel: 'Tell the sheller the road is clear',
  startedFlag: 'questRidgeRoadBriefed',
  afterLines: ['The salt goes where the road goes.', 'Brack may come down for a cup.'],
  claimSay: ['He stood his ground. Good.', 'Here. A cork with a good year on it.'],
  steps: [
    {
      id: 'ridge-road-fight',
      flag: 'questRidgeRoadFight',
      label: 'Beat the road warden',
      kind: 'fight',
      fightTrainer: 'ridge_warden',
      say: ['Cass keeps the road shut.', 'Beat her and the way is open.'],
    },
    {
      id: 'ridge-road-word',
      flag: 'questRidgeRoadWord',
      label: 'Say the road is clear',
      requiresFlag: 'questRidgeRoadFight',
      say: ['You put him down and walked on.', 'Tell the sheller the road is clear.'],
    },
  ],
};

export const SIDE_QUESTS: SideQuest[] = [
  KETTLE_QUEST,
  LEDGER_QUEST,
  PEBBLE_QUEST,
  CAIRN_QUEST,
  MOLD_QUEST,
  GATE_QUEST,
  COUNT_QUEST,
  PEAT_QUEST,
  MOOR_QUEST,
  RIDGE_QUEST,
  RIDGE_ROAD_QUEST,
];

/** 0 at the first step, 1 after the first flag, and so on; steps.length once every step is done. */
export function questStep(quest: SideQuest, flags: Record<string, unknown>): number {
  let step = 0;
  for (const s of quest.steps) {
    if (!flags[s.flag]) break;
    step += 1;
  }
  return step;
}

/**
 * 0.76.218: a spot is drawn only while a chain that names it is live: started, and that step not done.
 * A spot no chain names is never drawn, and neither is a spot whose chain is finished.
 */
export function questStarted(quest: SideQuest, flags: Record<string, unknown>): boolean {
  // 0.76.282: a chain is on show only after its giver has briefed it. A catch or walk made
  // before the brief is kept for when the brief comes, but it cannot start the chain early.
  return !!flags[quest.startedFlag] || !!flags[quest.claimedFlag] || !!flags[quest.keepsakeFlag];
}

export function spotIsLive(spotId: string, flags: Record<string, unknown>): boolean {
  return SIDE_QUESTS.some((q) => {
    if (!questStarted(q, flags)) return false;
    return q.steps.some((st) => st.kind === 'walk' && st.walkTo === spotId && !flags[st.flag]);
  });
}

export function questDone(quest: SideQuest, flags: Record<string, unknown>): boolean {
  return questStep(quest, flags) >= quest.steps.length;
}

/** The lines the giver says now: the current step, or the done line once the reward is handed over. */
export function giverLines(quest: SideQuest, flags: Record<string, unknown>, fallback: string[]): string[] {
  const step = questStep(quest, flags);
  if (step < quest.steps.length) return quest.steps[step].say;
  return flags[quest.keepsakeFlag] ? (quest.afterLines ?? fallback) : fallback;
}

/** Every chain line, for the length test. */
export function allQuestLines(): { chain: string; where: string; line: string }[] {
  const out: { chain: string; where: string; line: string }[] = [];
  for (const q of SIDE_QUESTS) {
    q.steps.forEach((s, i) => {
      s.say.forEach((line) => out.push({ chain: q.id, where: `step ${i + 1}`, line }));
      (s.waitSay ?? []).forEach((line) => out.push({ chain: q.id, where: `step ${i + 1} wait`, line }));
    });
    (q.fightLines ?? []).forEach((line) => out.push({ chain: q.id, where: 'fight', line }));
    (q.helperSay ?? []).forEach((h) =>
      h.say.forEach((line) => out.push({ chain: q.id, where: `helper step ${h.atStep + 1}`, line })),
    );
    (q.afterLines ?? []).forEach((line) => out.push({ chain: q.id, where: 'after', line }));
  }
  return out;
}

/** Every flag a chain names, with the chain that names it. */
export function questFlags(): { chain: string; flag: string; role: string }[] {
  const out: { chain: string; flag: string; role: string }[] = [];
  for (const q of SIDE_QUESTS) {
    q.steps.forEach((s) => out.push({ chain: q.id, flag: s.flag, role: 'step' }));
    (q.helperSay ?? []).forEach((h) => h.setFlag && out.push({ chain: q.id, flag: h.setFlag, role: 'helper' }));
    out.push({ chain: q.id, flag: q.claimedFlag, role: 'claimed' });
    out.push({ chain: q.id, flag: q.keepsakeFlag, role: 'keepsake' });
  }
  return out;
}
