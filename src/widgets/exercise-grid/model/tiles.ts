// Tiles of the exercise grid: one builder for class and story rounds, one for the
// exercises of topic lessons, course parts and radicals, so every lesson shows the same
// cards with the same 0 to 5 stars.
import type { ComponentProps, ReactNode } from 'react';
import {
  exerciseStars,
  practiceKey,
  type LessonProgress,
} from '@/entities/practice/index.ts';
import { type ExerciseId } from '@/entities/exercise/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  type PracticeMode,
} from '@/shared/config/index.ts';
import { practiceTitles, t } from '@/shared/i18n/index.ts';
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
  // Best result, 0 to 5 stars; left out for practice that keeps no score.
  score?: number;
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

export const practiceIcons: Record<PracticeMode, IconName> = {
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
  cards,
}: {
  owner: number | string; // class lesson id or story id
  parts: number;
  modes: readonly M[];
  results: Readonly<Record<string, number>>;
  path: (mode: M, part: number | undefined) => string;
  // Flashcards as the first tile of each part: their link and how many words each part has.
  cards?: {
    path: (part: number | undefined) => string;
    words: readonly number[];
  };
}): ExerciseTile[] {
  const several = parts > 1;
  return Array.from({ length: parts }, (_, index) => index + 1).flatMap(
    (part) => {
      const numeral = several ? romanNumeral(part) : undefined;
      const linkPart = several ? part : undefined;
      const rounds = modes.map((mode): ExerciseTile => {
        const key = practiceKey(owner, mode, part);
        const title = practiceTitles[mode];
        return {
          key,
          to: path(mode, linkPart),
          title,
          icon: practiceIcons[mode],
          score: results[key] ?? 0,
          numeral,
          label: !numeral
            ? title
            : mode === CLASS_WRITING
              ? t.classWritingPart(numeral)
              : t.classTranslationPart(title, numeral),
        };
      });
      const title = t.radicalCards.title;
      const tiles: ExerciseTile[] = cards
        ? [
            {
              key: `${owner}:cards:${part}`,
              to: cards.path(linkPart),
              title,
              icon: 'layers',
              hint: t.lessonWords(cards.words[part - 1] ?? 0),
              numeral,
              label: numeral ? t.classTranslationPart(title, numeral) : title,
            },
            ...rounds,
          ]
        : rounds;
      return tiles.map((tile, i) => ({
        ...tile,
        partStart: several && i === 0,
      }));
    },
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
