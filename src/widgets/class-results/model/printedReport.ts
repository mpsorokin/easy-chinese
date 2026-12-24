// What Print results prints: a class lesson, a boss or a unit of the grammar course.
import type { UnitId } from '@/entities/grammar/index.ts';
import type { LessonReport, ReportStep } from '@/features/journey/index.ts';
import type { ClassOwner } from '@/shared/config/index.ts';

export type ResultsOwner = ClassOwner | UnitId;

export const isUnitId = (id: ResultsOwner): id is UnitId =>
  typeof id === 'string' && id.startsWith('unit-');

// `label` replaces the name of the status.
export type PrintedStep = Omit<ReportStep, 'mode'> & { label?: string };

export type PrintedReport = Omit<LessonReport, 'id' | 'steps' | 'runs'> & {
  id: ResultsOwner;
  steps: PrintedStep[];
  runs: PrintedStep[];
};
