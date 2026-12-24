// Statistics of the checks, one by one and by stage, from the rounds kept. Pure data.
import {
  checkMistakeSource,
  mistakesKey,
  missedItems,
  practiceKey,
  type PracticeTry,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  wordStatuses,
  type WordStatuses,
} from '@/entities/vocabulary/index.ts';
import { CHECK_STAGES, type CheckStage } from '@/shared/config/index.ts';
import {
  checkModes,
  type StartedCheck,
} from '@/features/word-checks/model/checkPools.ts';

export type CheckReport = {
  words: number;
  missed: number; // words that were ever in its mistakes
  right: number;
  answers: number; // in the exercises; working through mistakes repeats a word until it is right
  seconds: number; // mistakes included
};

export function checkReport(
  progress: Progress,
  { id, entries }: StartedCheck,
): CheckReport {
  const triesOf = (key: string): PracticeTry[] =>
    progress.checkPracticeStats?.[key]?.tries ?? [];
  const rounds = checkModes.flatMap((mode) =>
    triesOf(practiceKey(id, mode, 1)),
  );
  const missed = new Set(
    missedItems(progress.mistakes, checkMistakeSource(id)),
  );
  const sum = (tries: readonly PracticeTry[], of: (t: PracticeTry) => number) =>
    tries.reduce((total, one) => total + of(one), 0);
  return {
    words: entries.length,
    missed: entries.filter(({ w }) => missed.has(w)).length,
    right: sum(rounds, ({ right }) => right),
    answers: sum(rounds, ({ total }) => total),
    seconds: sum(
      [...rounds, ...triesOf(mistakesKey(id))],
      ({ seconds = 0 }) => seconds,
    ),
  };
}

export type StageReport = CheckReport & {
  stage: CheckStage;
  passed: number; // words in this status or further along
  finished: number; // checks
  started: number;
};

export function stageReports(
  progress: Progress,
  checks: readonly StartedCheck[],
  statuses: WordStatuses,
): StageReport[] {
  const all = Object.values(statuses);
  return CHECK_STAGES.map((stage) => {
    const ofStage = checks.filter((check) => check.stage === stage);
    const reports = ofStage.map((check) => checkReport(progress, check));
    const sum = (field: keyof CheckReport) =>
      reports.reduce((total, report) => total + report[field], 0);
    const rank = wordStatuses.indexOf(stage);
    return {
      stage,
      passed: all.filter(
        (status) => wordStatuses.indexOf(status ?? 'new') >= rank,
      ).length,
      finished: ofStage.filter(({ finished }) => finished).length,
      started: ofStage.length,
      words: sum('words'),
      missed: sum('missed'),
      right: sum('right'),
      answers: sum('answers'),
      seconds: sum('seconds'),
    };
  });
}
