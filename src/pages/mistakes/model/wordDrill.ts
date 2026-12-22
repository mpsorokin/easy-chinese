// Working through the mistakes of a class or a story: each word answers every type of
// exercise the lesson has before it leaves the list.
import {
  classPronunciationQuestions,
  classTranslationQuestions,
  classWritingQuestions,
} from '@/entities/class-lesson/index.ts';
import type { Question } from '@/entities/exercise/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  type PracticeMode,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';

// One exercise about one word; the wrong options come from all the words of the lesson.
export function wordQuestion(
  mode: PracticeMode,
  word: HskWord,
  all: readonly HskWord[],
): Question | undefined {
  if (mode === CLASS_WRITING) return classWritingQuestions([word])[0];
  if (mode === CLASS_PRONUNCIATION)
    return classPronunciationQuestions([word], all)[0];
  return classTranslationQuestions([word], mode, all)[0];
}
