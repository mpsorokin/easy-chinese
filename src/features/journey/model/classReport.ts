// Printed lesson results: one lesson of the class journey with the state of each exercise,
// its scores and the mistakes made in it. Pure data; pages/my-classes draws it as a PDF.
import { classCatalogCopy } from '@/entities/class-catalog/index.ts';
import { classTranslationWords } from '@/entities/class-lesson/index.ts';
import {
  classMistakeSource,
  fromClass,
  inScope,
  type Mistake,
  type MistakeFormat,
  type PracticeTry,
  type Progress,
  type Sessions,
} from '@/entities/practice/index.ts';
import type { PracticeMode } from '@/shared/config/index.ts';
import { placeClassJourney } from '@/features/journey/model/classJourney.ts';

export type StepStatus = 'complete' | 'needsWork' | 'inProgress' | 'notStarted';
export type LessonStatus = 'complete' | 'inProgress' | 'notStarted';

// One word or sentence missed in a scope, however often.
export type ReportMistake = {
  item: string;
  formats: MistakeFormat[];
  wrong: number;
  skipped: number;
  saved: number; // older entries without details
  times: number; // all of them: wrong + skipped + saved
  pending: boolean; // at least one of them is not reviewed yet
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
  mistakes: ReportMistake[];
};

// The results of one lesson, at the moment `at`.
export type LessonReport = {
  at: number;
  id: number;
  hanzi: string;
  // The lesson's vocabulary, in lesson order: the words its exercises practise.
  words: { hanzi: string; pinyin: string }[];
  title: string;
  status: LessonStatus;
  // Exercises complete, writing left out.
  done: number;
  total: number;
  steps: ReportStep[];
  average?: number; // mean best stars of the exercises tried
  // Mistakes saved for the lesson but not for one of its current exercises.
  earlier: ReportMistake[];
  // Items with a mistake still waiting for review.
  toReview: string[];
  pending: number; // mistakes to review, as counted on the journey page
};

function groupMistakes(entries: Mistake[]): ReportMistake[] {
  const byItem = new Map<string, ReportMistake>();
  for (const entry of [...entries].sort((a, b) => a.at - b.at)) {
    const row = byItem.get(entry.item) ?? {
      item: entry.item,
      formats: [],
      wrong: 0,
      skipped: 0,
      saved: 0,
      times: 0,
      pending: false,
    };
    if (!row.formats.includes(entry.format)) row.formats.push(entry.format);
    if (entry.reason === 'wrong') row.wrong++;
    else if (entry.reason === 'skipped') row.skipped++;
    else row.saved++;
    row.times++;
    row.pending ||= entry.reviewedAt === undefined;
    byItem.set(entry.item, row);
  }
  return [...byItem.values()];
}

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

// The results of class lesson `id`; undefined when the journey has no such lesson.
export function buildLessonReport(
  progress: Progress,
  sessions: Sessions,
  id: number,
  at = Date.now(),
): LessonReport | undefined {
  const region = placeClassJourney(progress, sessions).regions.find(
    (r) => r.lesson.id === id,
  );
  if (!region) return undefined;
  const { lesson } = region;
  const inLesson = Object.values(progress.mistakes ?? {}).filter((m) =>
    fromClass(m.source, lesson.id),
  );
  const used = new Set<Mistake>();
  const steps = region.steps.map((step): ReportStep => {
    const scope = classMistakeSource(step.key);
    const own = inLesson.filter((m) => inScope(m.source, scope));
    for (const m of own) used.add(m);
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
      mistakes: groupMistakes(own),
    };
  });
  const tried = steps.flatMap((s) => (s.best === undefined ? [] : [s.best]));
  const toReview = [
    ...new Set(
      inLesson
        .filter((m) => m.reviewedAt === undefined)
        .sort((a, b) => a.at - b.at)
        .map((m) => m.item),
    ),
  ];
  return {
    at,
    id: lesson.id,
    hanzi: lesson.hanzi,
    words: classTranslationWords(lesson).map(({ w, py }) => ({
      hanzi: w,
      pinyin: py,
    })),
    title: classCatalogCopy[lesson.id]?.title ?? lesson.chineseTitle ?? '',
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
    earlier: groupMistakes(inLesson.filter((m) => !used.has(m))),
    toReview,
    pending: region.pending,
  };
}
