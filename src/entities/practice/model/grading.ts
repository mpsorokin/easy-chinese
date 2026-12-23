// Grades are 1..3 stars.
import type { Grade } from '@/shared/content/index.ts';
import type { StrokePaths } from '@/shared/strokes/index.ts';

export type { Grade };

export const isGrade = (x: unknown): x is Grade =>
  x === 1 || x === 2 || x === 3;

export type StepResult = {
  grade: Grade;
  mistakes: number;
  paths: StrokePaths;
};

// Best grade per character, as stored in progress.
export type BestGrades = Record<string, Grade>;

export type FinalGrade = {
  grade: Grade;
  total: number;
};

// Grade for a single attempt.
export function gradeFor(mistakes: number, strokeCount: number): Grade {
  if (mistakes === 0) return 3;
  return mistakes <= Math.max(1, Math.ceil(strokeCount / 3)) ? 2 : 1;
}

// The better of a saved grade, if any, and another.
export const betterGrade = (saved: Grade | undefined, other: Grade): Grade =>
  saved !== undefined && saved > other ? saved : other;

// The grade of several writings together, from the grade of each.
export function averageGrade(grades: readonly Grade[]): Grade {
  const average = grades.reduce((sum, grade) => sum + grade, 0) / grades.length;
  return average >= 2.8 ? 3 : average >= 2 ? 2 : 1;
}

// Final grade for a whole copybook exercise, from per-step results ({ grade, mistakes }).
export function finalGrade(
  results: readonly Pick<StepResult, 'grade' | 'mistakes'>[],
): FinalGrade {
  if (results.length === 0) throw new Error('finalGrade: no results');
  const total = results.reduce((a, r) => a + r.mistakes, 0);
  return { grade: averageGrade(results.map(({ grade }) => grade)), total };
}

// Share of right answers a round needs for four stars.
export const FOUR_STAR_SHARE = 0.74;
// Mistakes a round may have for five stars.
export const FIVE_STAR_MISTAKES = 1;

// Stars, 0 to 5, for a quiz round: what every quiz result screen and exercise card shows.
// Four stars take FOUR_STAR_SHARE of right answers, five also no more than
// FIVE_STAR_MISTAKES mistakes; a lower share gets one to three stars, none for no right answer.
export function quizStars(right: number, total: number): number {
  if (total <= 0) return 0;
  const share = Math.max(0, Math.min(right, total)) / total;
  if (share >= FOUR_STAR_SHARE)
    return total - right <= FIVE_STAR_MISTAKES ? 5 : 4;
  return Math.min(3, Math.ceil(share * 5));
}

// Stars for a result stored only as a grade (before stars were kept): the fewest stars
// a round with that grade can have.
export const gradeToStars = (grade: Grade) =>
  grade === 3 ? 5 : grade === 2 ? 4 : 1;

// The grade of a round with these stars (see gradeToStars).
export const starsToGrade = (stars: number): Grade =>
  stars === 5 ? 3 : stars === 4 ? 2 : 1;

// Grade for a quiz exercise, on the same scale as its stars.
export function quizGrade(right: number, total: number): Grade {
  if (total <= 0) throw new Error('quizGrade: no questions');
  return starsToGrade(quizStars(right, total));
}

// Best grade per character from storage: drops anything that is not a valid grade.
export function normalizeBest(raw: unknown): BestGrades {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter((e): e is [string, Grade] => isGrade(e[1])),
  );
}
