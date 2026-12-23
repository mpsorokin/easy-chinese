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
import { CLASS_PRONUNCIATION, choiceModes } from '@/shared/config/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';

// The story's new words with their dictionary readings and glosses, in the order picked.
export function storyPracticeWords(story: ReadingStory): HskWord[] {
  return (story.newWords ?? []).flatMap((w) => {
    const entry = vocabularyEntry(w);
    return entry ? [{ w, py: entry.py, en: entry.en }] : [];
  });
}

// The rounds of a story: its new words in parts of at most STORY_PART_MAX, and the
// exercises every part has enough distinct answers for.
export function storyPractice(story: ReadingStory) {
  const words = storyPracticeWords(story);
  const parts = words.length
    ? classTranslationParts(words, STORY_PART_MAX)
    : [];
  const modes = choiceModes.filter((mode) =>
    parts.every((part) =>
      mode === CLASS_PRONUNCIATION
        ? canPracticeClassPronunciation(part)
        : canPracticeClass(part, mode),
    ),
  );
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

// Passed rounds and the medal of a story, by the same rules as a class lesson. Stories have
// no writing, so gold is their top medal. Undefined for a story without exercises.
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
        writing: false,
      })),
    ),
  );
}
