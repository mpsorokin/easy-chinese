import {
  canPracticeClass,
  canPracticeClassPronunciation,
  classTranslationParts,
} from '@/entities/class-lesson/index.ts';
import {
  medalProgress,
  practiceKey,
  type MedalProgress,
  type PracticeUnit,
  type Progress,
} from '@/entities/practice/index.ts';
import {
  STORY_PART_MAX,
  storyPath,
  type ReadingStory,
} from '@/entities/story/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  translationDirections,
  type PracticeMode,
} from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';

const practiceWords = (
  words: readonly (string | { w: string; en: string })[],
): HskWord[] =>
  words.flatMap((word) => {
    const { w, en } =
      typeof word === 'string' ? { w: word, en: undefined } : word;
    const entry = vocabularyEntry(w);
    return entry ? [{ w, py: entry.py, en: en ?? entry.en }] : [];
  });

// The story's new words, or those of a long text's topics, with their dictionary readings
// and glosses, in the order picked.
export const storyPracticeWords = (story: ReadingStory): HskWord[] =>
  practiceWords(
    story.topics?.flatMap(({ words }) => words) ?? story.newWords ?? [],
  );

// The parts a story is practised in: its new words by at most STORY_PART_MAX, or the topics of
// a long text, each whole.
function storyParts(story: ReadingStory, words: HskWord[]): HskWord[][] {
  if (story.topics)
    return story.topics.map((topic) => practiceWords(topic.words));
  return words.length ? classTranslationParts(words, STORY_PART_MAX) : [];
}

// The rounds of a story: its parts and the exercises every part has enough distinct answers
// for. Only a long text has the copybook, like a class lesson.
export function storyPractice(story: ReadingStory) {
  const words = storyPracticeWords(story);
  const parts = storyParts(story, words);
  const modes: PracticeMode[] = translationDirections.filter((direction) =>
    parts.every((part) => canPracticeClass(part, direction)),
  );
  if (story.topics) modes.push(CLASS_WRITING);
  if (parts.every((part) => canPracticeClassPronunciation(part)))
    modes.push(CLASS_PRONUNCIATION);
  return { words, parts: parts.length && modes.length ? parts : [], modes };
}

// The story as the practice pages take it, like a class lesson.
export const storyUnit = (story: ReadingStory) =>
  ({
    id: story.id,
    name: story.titleZh,
    context: story.titleZh,
    contextLang: 'zh-Hans',
    back: { to: storyPath(story), children: t.readingBackToStory },
    ...storyPractice(story),
  }) satisfies PracticeUnit;

// Passed rounds and the medal of a story, by the same rules as a class lesson. Without
// writing gold is the top medal. Undefined for a story without exercises.
export function storyProgress(
  story: ReadingStory,
  progress: Progress,
): MedalProgress | undefined {
  const { parts, modes } = storyPractice(story);
  if (!parts.length) return undefined;
  return medalProgress(
    parts.flatMap((_, i) =>
      modes.map((mode) => ({
        stars:
          progress.storyPractice?.[practiceKey(story.id, mode, i + 1)] ?? 0,
        writing: mode === CLASS_WRITING,
      })),
    ),
  );
}
