// Tiles of the exercise grid: one builder for class and story rounds, one for the
// exercises of topic lessons, course parts and radicals, so every lesson shows the same
// cards with the same 0 to 5 stars.
import type { ComponentProps, ReactNode } from 'react';
import {
  exerciseStars,
  practiceKey,
  type ExerciseId,
  type LessonProgress,
} from '@/entities/practice/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  type TranslationDirection,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import type { WriteIcon } from '@/shared/ui/index.ts';

type IconName = ComponentProps<typeof WriteIcon>['name'];

export type ExerciseTile = {
  key: string;
  to: string;
  // Router state for the link: the copybook opens at the character it gives.
  state?: { start: string };
  title: string;
  icon: IconName;
  score: number; // best result, 0 to 5 stars
  // A line under the title: what the exercise asks, or how far it has got.
  hint?: ReactNode;
  // Picture behind the card (course lessons).
  art?: ReactNode;
  // Roman numeral of the part, when the words are practised in several.
  numeral?: string;
  // The first tile of a part after the first: it starts a new row.
  partStart?: boolean;
  label: string;
};

// Rounds over the words of a class or a story.
export type PracticeMode =
  | TranslationDirection
  | typeof CLASS_WRITING
  | typeof CLASS_PRONUNCIATION;

const practiceTitles: Record<PracticeMode, string> = {
  ...t.classTranslation,
  [CLASS_WRITING]: t.classWriting,
  [CLASS_PRONUNCIATION]: t.classPronunciation,
};

const practiceIcons: Record<PracticeMode, IconName> = {
  'zh-en': 'book',
  'en-zh': 'book',
  'listen-en': 'volume',
  [CLASS_WRITING]: 'brush',
  [CLASS_PRONUNCIATION]: 'volume',
};

// The tiles of a class or story, part by part: each part's modes on a row of their own.
// `path` gets the part only when the words are practised in several.
export function practiceTiles<M extends PracticeMode>({
  owner,
  parts,
  modes,
  results,
  path,
}: {
  owner: number | string; // class lesson id or story id
  parts: number;
  modes: readonly M[];
  results: Readonly<Record<string, number>>;
  path: (mode: M, part: number | undefined) => string;
}): ExerciseTile[] {
  const several = parts > 1;
  return Array.from({ length: parts }, (_, index) => index + 1).flatMap(
    (part) =>
      modes.map((mode, modeIndex) => {
        const key = practiceKey(owner, mode, part);
        const title = practiceTitles[mode];
        const numeral = several ? romanNumeral(part) : undefined;
        return {
          key,
          to: path(mode, several ? part : undefined),
          title,
          icon: practiceIcons[mode],
          score: results[key] ?? 0,
          numeral,
          partStart: several && modeIndex === 0,
          label: !numeral
            ? title
            : mode === CLASS_WRITING
              ? t.classWritingPart(numeral)
              : t.classTranslationPart(title, numeral),
        };
      }),
  );
}

const exerciseIcons: Record<ExerciseId, IconName> = {
  write: 'brush',
  wordWrite: 'brush',
  pick: 'target',
  meaning: 'target',
  pinyin: 'volume',
  words: 'book',
  listen: 'play',
  toChar: 'book',
  listenMeaning: 'volume',
};

// The exercise tiles of a topic lesson, a course lesson part or a radical.
export function lessonTiles({
  exercises,
  results,
  written,
  totalChars,
  writeStart,
  path,
  art,
}: {
  exercises: readonly ExerciseId[];
  results: LessonProgress;
  written: number; // characters of the lesson written at least once
  totalChars: number;
  // The character the copybook opens at: the first one not written yet.
  writeStart?: string;
  path: (ex: ExerciseId) => string;
  art?: (ex: ExerciseId) => ReactNode;
}): ExerciseTile[] {
  return exercises.map((ex) => {
    const title = t.exercises[ex].title;
    return {
      key: ex,
      to: path(ex),
      ...(ex === 'write' && writeStart ? { state: { start: writeStart } } : {}),
      title,
      icon: exerciseIcons[ex],
      score: exerciseStars(results[ex]),
      hint:
        ex === 'write'
          ? t.writeProgress(written, totalChars)
          : t.exercises[ex].hint,
      art: art?.(ex),
      label: title,
    };
  });
}
