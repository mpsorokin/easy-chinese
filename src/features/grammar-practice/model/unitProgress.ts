// What is open in a grammar unit and how far it has got, from the rounds, the texts handed in
// and the words known. Pure data.
import {
  grammarUnit,
  hasItem,
  hasPassed,
  OPEN_SESSIONS,
  partsOf,
  UNIT_CARDS,
  unitCard,
  unitSessions,
  unitSubmissions,
  type GrammarUnit,
  type SessionId,
  type Submission,
  type Writings,
} from '@/entities/grammar/index.ts';
import {
  grammarMistakeSource,
  medalProgress,
  pendingItems,
  practiceKey,
  PASS_STARS,
  type MedalProgress,
  type Progress,
} from '@/entities/practice/index.ts';

// The stars every round of a unit needs, and a text handed in, to open its boss.
export const UNIT_BOSS_STARS = 3;

// The stars the first round over the words needs to open the exercises.
export const UNIT_WORDS_STARS = 3;

export type UnitRound = {
  session: SessionId;
  part: number;
  parts: number;
  key: string; // of its results (practiceKey)
  stars: number | undefined; // the best, once it was finished
};

export type UnitProgress = {
  unit: GrammarUnit;
  rounds: readonly UnitRound[];
  boss: UnitRound;
  // What the exercises still wait for; all true once they are open.
  gates: {
    previous: boolean; // the boss of the unit before is passed
    known: number; // words known in My Vocabulary
    knownNeeded: number;
    words: boolean; // the first round over the unit's words is passed
  };
  open: boolean;
  bossGates: { passed: number; total: number; written: boolean };
  bossOpen: boolean;
  submissions: readonly Submission[]; // the latest first
  written: boolean; // a text has passed its assessment
  mistakes: readonly string[]; // the items to review
  medal: MedalProgress;
};

// The latest assessment of a text counts in a unit.
export const latestAssessment = ({ assessments }: Submission) =>
  assessments.at(-1);

export function statusOf(submission: Submission) {
  const assessment = latestAssessment(submission);
  if (!assessment) return 'pending';
  return hasPassed(assessment.scores) ? 'passed' : 'failed';
}

const bossStars = (id: string, progress: Progress) =>
  progress.grammarPractice?.[practiceKey(id, 'boss', 1)] ?? 0;

export function unitProgress(
  unit: GrammarUnit,
  progress: Progress,
  writings: Writings,
  known: number,
): UnitProgress {
  const all = unitSessions(unit).map(({ session, part }): UnitRound => {
    const key = practiceKey(unit.id, session, part);
    return {
      session,
      part,
      parts: partsOf(unit, session),
      key,
      stars: progress.grammarPractice?.[key],
    };
  });
  const rounds = all.filter(({ session }) => session !== 'boss');
  const boss = all.find(({ session }) => session === 'boss')!;
  const card = unitCard(unit.id);
  const before = UNIT_CARDS.find(({ n }) => n === (card?.n ?? 1) - 1);
  const knownNeeded = card?.knownWords ?? 0;
  const gates = {
    previous: !before || bossStars(before.id, progress) >= PASS_STARS,
    known,
    knownNeeded,
    words: rounds.some(
      ({ session, part, stars = 0 }) =>
        session === 'words' && part === 1 && stars >= UNIT_WORDS_STARS,
    ),
  };
  const open = gates.previous && known >= knownNeeded && gates.words;
  const submissions = unitSubmissions(writings, unit.id);
  const written = submissions.some((one) => statusOf(one) === 'passed');
  const bossGates = {
    passed: rounds.filter(({ stars = 0 }) => stars >= UNIT_BOSS_STARS).length,
    total: rounds.length,
    written: submissions.length > 0,
  };
  return {
    unit,
    rounds,
    boss,
    gates,
    open,
    bossGates,
    bossOpen: open && bossGates.passed === bossGates.total && bossGates.written,
    submissions,
    written,
    mistakes: pendingItems(
      progress.mistakes,
      grammarMistakeSource(unit.id),
    ).filter((item) => hasItem(unit, item)),
    medal: medalProgress([
      ...all.map(({ stars = 0 }) => ({ stars, writing: false })),
      { stars: written ? PASS_STARS : 0, writing: true },
    ]),
  };
}

// The words of a unit can be practised before its exercises are open.
export const isRoundOpen = (state: UnitProgress, session: SessionId) =>
  session === 'boss'
    ? state.bossOpen
    : state.open || OPEN_SESSIONS.includes(session);

// Where to go on: the first open round not passed yet, then the text, then the boss, and last
// a text that has not passed its assessment.
export type NextStep =
  | { kind: 'round'; round: UnitRound }
  | { kind: 'writing' }
  | { kind: 'assess' | 'rewrite'; submission: Submission }
  | undefined;
export function nextStep(state: UnitProgress): NextStep {
  const round = state.rounds.find(
    ({ session, stars = 0 }) =>
      stars < UNIT_BOSS_STARS && isRoundOpen(state, session),
  );
  if (round) return { kind: 'round', round };
  if (!state.open) return undefined;
  if (!state.bossGates.written) return { kind: 'writing' };
  if (state.bossOpen && (state.boss.stars ?? 0) < PASS_STARS)
    return { kind: 'round', round: state.boss };
  const latest = state.submissions[0];
  if (state.written || !latest) return undefined;
  return {
    kind: statusOf(latest) === 'pending' ? 'assess' : 'rewrite',
    submission: latest,
  };
}

export const progressOf = (
  id: string | undefined,
  progress: Progress,
  writings: Writings,
  known: number,
) => {
  const unit = grammarUnit(id);
  return unit && unitProgress(unit, progress, writings, known);
};
