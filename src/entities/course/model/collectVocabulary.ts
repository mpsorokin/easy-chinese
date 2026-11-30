// The words of the app's vocabulary: every all-Chinese word of the lessons' word lists, then
// the given entries (syllabus words and story glosses), which win over a lesson's wording.
// Imports types only, so the build script (scripts/build-data.ts) collects the same words
// as the app.
import type {
  CourseLesson,
  CourseWord,
} from '@/entities/course/model/courseTypes.ts';
import type { HskWord } from '@/entities/hanzi/model/types.ts';

// An entry of a lesson's word list as a vocabulary word.
export const toHskWord = ({ zh, py, en }: CourseWord): HskWord => ({
  w: zh,
  py,
  en,
});

const isChineseWord = (text: string) => /^\p{Script=Han}+$/u.test(text);

export function collectVocabulary(
  lessons: readonly CourseLesson[],
  entries: readonly HskWord[],
): Map<string, HskWord> {
  const byWord = new Map<string, HskWord>();
  for (const { words } of lessons) {
    for (const word of words ?? []) {
      if (isChineseWord(word.zh)) byWord.set(word.zh, toHskWord(word));
    }
  }
  for (const entry of entries) byWord.set(entry.w, entry);
  return byWord;
}
