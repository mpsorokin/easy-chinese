// The words of the app's vocabulary: every all-Chinese word of the lessons' word lists, then
// the given entries (syllabus words and story glosses), which win over a lesson's wording.
// Types only, so the build script (scripts/build-data.ts) collects the same words as the app.
import type { CourseLesson } from '@/data/courseTypes.ts';
import type { HskWord } from '@/domain/types.ts';

const isChineseWord = (text: string) => /^\p{Script=Han}+$/u.test(text);

export function collectVocabulary(
  lessons: readonly CourseLesson[],
  entries: readonly HskWord[],
): Map<string, HskWord> {
  const byWord = new Map<string, HskWord>();
  for (const { words } of lessons) {
    for (const { zh, py, en } of words ?? []) {
      if (isChineseWord(zh)) byWord.set(zh, { w: zh, py, en });
    }
  }
  for (const entry of entries) byWord.set(entry.w, entry);
  return byWord;
}
