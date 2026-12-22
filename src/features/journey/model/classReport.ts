// Printed results: one lesson or open boss of the class journey with the state of each exercise,
// its scores and the mistakes made in it. Pure data; pages/my-classes draws it as a PDF.
import { classCatalogCopy } from '@/entities/class-catalog/index.ts';
import {
  classMistakeSource,
  doneItems,
  pendingItems,
  type PracticeTry,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import type { ClassOwner, PracticeMode } from '@/shared/config/index.ts';
import { placeClassJourney } from '@/features/journey/model/classJourney.ts';
import { classUnit } from '@/features/journey/model/classUnits.ts';
import { t } from '@/shared/i18n/index.ts';

export type StepStatus = 'complete' | 'needsWork' | 'inProgress' | 'notStarted';
export type LessonStatus = 'complete' | 'inProgress' | 'notStarted';

// One word missed in the lesson.
export type ReportMistake = {
  item: string;
  pending: boolean; // not worked through yet
};

export type ReportStep = {
  key: string;
  mode: PracticeMode;
  title: string;
  part?: string;
  status: StepStatus;
  best?: number; // stars, 0 to 5
  partial?: { done: number; total: number };
  // Every finished attempt kept, oldest first; none for rounds played before they were kept.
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

// The results of class lesson or boss `id`; undefined when the journey has none, and for a
// boss that is locked or has no words.
export function buildLessonReport(
  progress: Progress,
  sessions: Sessions,
  id: ClassOwner,
  at = Date.now(),
): LessonReport | undefined {
  const { regions, bosses } = placeClassJourney(progress, sessions);
  const region =
    regions.find(({ lesson }) => lesson.id === id) ??
    bosses.find(({ boss }) => boss.id === id && !boss.locked);
  const unit = classUnit(String(id), progress);
  if (!region || !unit?.words.length) return undefined;
  const { words } = unit;
  const scope = classMistakeSource(id);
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
      tries: progress.classPracticeStats?.[step.key]?.tries ?? [],
    };
  });
  const tried = steps.flatMap((s) => (s.best === undefined ? [] : [s.best]));
  return {
    at,
    id,
    name: unit.name,
    hanzi: 'lesson' in region ? region.lesson.hanzi : '',
    words: words.map(({ w, py }) => ({
      hanzi: w,
      pinyin: py,
    })),
    title:
      'lesson' in region
        ? (classCatalogCopy[region.lesson.id]?.title ??
          region.lesson.chineseTitle ??
          '')
        : t.boss.about(region.boss.gates.map(({ lesson }) => lesson)),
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
    mistakes: [
      ...inLesson(pendingItems(progress.mistakes, scope), true),
      ...inLesson(doneItems(progress.mistakes, scope), false),
    ],
    pending: region.pending,
  };
}
