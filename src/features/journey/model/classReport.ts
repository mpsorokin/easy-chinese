// Printed results: one lesson or open boss of the class journey with the state of each exercise,
// its scores and the mistakes made in it. Pure data; pages/my-classes draws it as a PDF.
import { classCatalogCopy } from '@/entities/class-catalog/index.ts';
import {
  classMistakeSource,
  doneItems,
  mistakesKey,
  mistakesSessions,
  pendingItems,
  type PracticeTry,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import {
  CLASS_MISTAKES,
  type ClassOwner,
  type PracticeMode,
} from '@/shared/config/index.ts';
import { placeClassJourney } from '@/features/journey/model/classJourney.ts';
import { t } from '@/shared/i18n/index.ts';

export type StepStatus = 'complete' | 'needsWork' | 'inProgress' | 'notStarted';
export type LessonStatus = 'complete' | 'inProgress' | 'notStarted';

// The latest attempts of an exercise that fit a printed page; progress keeps more of them.
export const PRINTED_TRIES = 20;

// One word missed in the lesson.
export type ReportMistake = {
  item: string;
  pending: boolean; // not worked through yet
};

export type ReportStep = {
  key: string;
  mode: PracticeMode | typeof CLASS_MISTAKES;
  title: string;
  part?: string;
  status: StepStatus;
  best?: number; // stars, 0 to 5
  partial?: { done: number; total: number };
  // The latest PRINTED_TRIES attempts, oldest first; none for rounds played before they were kept.
  tries: PracticeTry[];
};

// The results of one lesson or boss, at the moment `at`.
export type LessonReport = {
  at: number;
  id: ClassOwner;
  name: string; // 'Lesson 3', 'Boss 4'
  hanzi: string; // empty for a boss
  // The words its exercises practise, in lesson order: a lesson's whole vocabulary.
  words: { hanzi: string; pinyin: string }[];
  title: string;
  status: LessonStatus;
  // Exercises complete, writing left out.
  done: number;
  total: number;
  steps: ReportStep[];
  // The runs through its queues of mistakes: every finished one, oldest first, then those
  // under way. They are not among the exercises counted above.
  runs: ReportStep[];
  average?: number; // mean best stars of the exercises tried
  // The lesson's words missed: those still to work through, then those done.
  mistakes: ReportMistake[];
  pending: number; // words to work through, as counted on the journey page
};

type JourneyStep = ReturnType<
  typeof placeClassJourney
>['regions'][number]['steps'][number];

const stepStatus = (step: JourneyStep): StepStatus =>
  step.complete
    ? 'complete'
    : step.partial
      ? 'inProgress'
      : step.score !== undefined
        ? 'needsWork'
        : 'notStarted';

// The runs through the mistakes of `scope`: the finished ones, then those under way.
export function mistakeRuns(
  sessions: Sessions,
  scope: string,
  key: string,
  tries: readonly PracticeTry[] = [],
): ReportStep[] {
  const finished = tries.slice(-PRINTED_TRIES);
  const saved = mistakesSessions(sessions.quiz, scope)
    .map(([, quiz]) => quiz)
    .sort((a, b) => a.at - b.at);
  return [
    ...finished.map((attempt) => ({
      status: 'complete' as const,
      tries: [attempt],
    })),
    ...saved.map(({ answers, questions }) => ({
      status: 'inProgress' as const,
      partial: { done: answers.length, total: questions.length },
      tries: [],
    })),
  ].map((run, i) => ({
    key: `${key}:${i + 1}`,
    mode: CLASS_MISTAKES,
    title: t.results.run(i + 1),
    ...run,
  }));
}

// The results of class lesson or boss `id`; undefined when the journey has none, and for a
// boss that is locked or has no words.
export function buildLessonReport(
  progress: Progress,
  sessions: Sessions,
  id: ClassOwner,
  at = Date.now(),
): LessonReport | undefined {
  const { regions } = placeClassJourney(progress, sessions);
  const lesson = regions.find(({ unit }) => unit.id === id);
  const boss = regions.find(({ boss }) => boss?.unit.id === id)?.boss;
  const region = lesson ?? boss;
  if (!region || region.unit.locked) return undefined;
  const { name, words } = region.unit;
  if (!words.length) return undefined;
  const scope = classMistakeSource(id);
  const runsKey = mistakesKey(id);
  const known = new Set(words.map(({ w }) => w));
  const inLesson = (items: readonly string[], pending: boolean) =>
    items
      .filter((item) => known.has(item))
      .map((item): ReportMistake => ({ item, pending }));
  const steps = region.steps.map((step): ReportStep => {
    return {
      key: step.key,
      mode: step.mode,
      title: step.title,
      ...(step.part ? { part: step.part } : {}),
      status: stepStatus(step),
      ...(step.score !== undefined ? { best: step.score } : {}),
      ...(step.partial
        ? { partial: { done: step.partial.done, total: step.partial.total } }
        : {}),
      tries: (progress.classPracticeStats?.[step.key]?.tries ?? []).slice(
        -PRINTED_TRIES,
      ),
    };
  });
  const mistakes = [
    ...inLesson(pendingItems(progress.mistakes, scope), true),
    ...inLesson(doneItems(progress.mistakes, scope), false),
  ];
  const tried = steps.flatMap((s) => (s.best === undefined ? [] : [s.best]));
  return {
    at,
    id,
    name,
    hanzi: lesson?.lesson.hanzi ?? '',
    words: words.map(({ w, py }) => ({
      hanzi: w,
      pinyin: py,
    })),
    title: boss
      ? t.boss.about(boss.unit.gates.map(({ lesson }) => lesson))
      : (classCatalogCopy[region.unit.lastLesson]?.title ??
        lesson?.lesson.chineseTitle ??
        ''),
    status: region.medal
      ? 'complete'
      : steps.some((s) => s.status !== 'notStarted')
        ? 'inProgress'
        : 'notStarted',
    done: region.done,
    total: region.total,
    steps,
    ...(tried.length
      ? { average: tried.reduce((a, b) => a + b, 0) / tried.length }
      : {}),
    runs: mistakeRuns(
      sessions,
      scope,
      runsKey,
      progress.classPracticeStats?.[runsKey]?.tries,
    ),
    mistakes,
    pending: region.pending,
  };
}
