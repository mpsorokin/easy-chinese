// Working through the mistakes of a class or a story: each word answers every type of
// exercise the lesson has, writing aside, before it leaves the list.
import {
  classPronunciationQuestions,
  classTranslationQuestions,
  soundOf,
} from '@/entities/class-lesson/index.ts';
import { OPTIONS, type Question } from '@/entities/exercise/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  type PracticeMode,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { shuffle } from '@/shared/lib/index.ts';

export type DrillMode = Exclude<PracticeMode, typeof CLASS_WRITING>;

export const drillModes = (modes: readonly PracticeMode[]): DrillMode[] =>
  modes.filter((mode): mode is DrillMode => mode !== CLASS_WRITING);

const question = (
  mode: DrillMode,
  word: HskWord,
  pool: readonly HskWord[],
  rng?: () => number,
): Question | undefined =>
  mode === CLASS_PRONUNCIATION
    ? classPronunciationQuestions([word], pool, rng)[0]
    : classTranslationQuestions([word], mode, pool, rng)[0];

// One exercise about one word; the wrong options come from all the words of the lesson. Of
// the words on the list (`mistakes`, whichever queue they are in) at most all but one of the
// wrong options are taken, so at least one word is not a mistake, if the lesson has any.
export function wordQuestion(
  mode: DrillMode,
  word: HskWord,
  all: readonly HskWord[],
  mistakes: readonly HskWord[] = [],
  rng?: () => number,
): Question | undefined {
  const missed = new Set(mistakes.map(({ w }) => w));
  const allowed = new Set(
    shuffle(
      mistakes.filter(({ w }) => w !== word.w),
      rng,
    )
      .slice(0, OPTIONS - 2)
      .map(({ w }) => w),
  );
  const pool = all.filter(
    (other) =>
      other.w === word.w ||
      !missed.has(other.w) ||
      allowed.has(other.w) ||
      // A heard word is shown with everything that sounds the same, never as a wrong option.
      (mode === 'listen-en' && soundOf(other) === soundOf(word)),
  );
  // Too few other words left: take any.
  return question(mode, word, pool, rng) ?? question(mode, word, all, rng);
}
