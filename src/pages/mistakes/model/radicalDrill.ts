// Working through a radical's mistakes: each character answers every quiz exercise of
// the radical in card order, writing aside, before it leaves the pile.
import { HSK1_LEVEL } from '@/entities/hanzi/index.ts';
import {
  RADICAL_EXERCISES,
  buildQuiz,
  isRadicalQuizKind,
  type Question,
  type RadicalQuizKind,
  type Rng,
} from '@/entities/exercise/index.ts';
import type { Radical, RadicalChar } from '@/entities/radical/index.ts';

export const DRILL_STEPS: readonly RadicalQuizKind[] =
  RADICAL_EXERCISES.filter(isRadicalQuizKind);

export type DrillQuestion = Question & { step: RadicalQuizKind };

// One exercise about one character, taken from the radical's whole round, so the
// distractors are its other characters first, which look alike, then HSK 1.
export function stepQuestion(
  step: RadicalQuizKind,
  entry: RadicalChar,
  r: Radical,
  rng: Rng = Math.random,
): DrillQuestion {
  const question = buildQuiz(
    step,
    {
      chars: r.chars,
      words: [],
      pool: { chars: HSK1_LEVEL.chars, words: [] },
      known: [],
    },
    rng,
  ).find(({ item }) => item === entry.c);
  return { ...question!, step };
}

export const wordQuestions = (
  entry: RadicalChar,
  r: Radical,
  rng: Rng = Math.random,
) => DRILL_STEPS.map((step) => stepQuestion(step, entry, r, rng));
