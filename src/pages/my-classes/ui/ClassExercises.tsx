import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import {
  CLASS_PRONUNCIATION,
  CLASS_WRITING,
  classMistakesPath,
  classWritingPath,
  classTranslationPath,
  classPronunciationPath,
  translationDirections,
} from '@/shared/config/index.ts';
import {
  classMistakeSource,
  classPracticeKey,
  pendingMistakes,
  useProgress,
} from '@/entities/practice/index.ts';
import {
  canPracticeClass,
  canPracticeClassPronunciation,
  classTranslationParts,
  classTranslationWords,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import {
  ExerciseGrid,
  type ExerciseTile,
} from '@/widgets/exercise-grid/index.ts';

const exerciseTitles = {
  ...t.classTranslation,
  [CLASS_WRITING]: t.classWriting,
  [CLASS_PRONUNCIATION]: t.classPronunciation,
};

const exerciseIcons = {
  'zh-en': 'book',
  'en-zh': 'book',
  'listen-en': 'volume',
  [CLASS_WRITING]: 'brush',
  [CLASS_PRONUNCIATION]: 'volume',
} as const;

type ExerciseMode = keyof typeof exerciseTitles;

function exerciseTile(
  lesson: number,
  mode: ExerciseMode,
  part: number | undefined,
  score: number,
): ExerciseTile {
  const writing = mode === CLASS_WRITING;
  const title = exerciseTitles[mode];
  const numeral = part === undefined ? undefined : romanNumeral(part);
  return {
    to: writing
      ? classWritingPath(lesson, part)
      : mode === CLASS_PRONUNCIATION
        ? classPronunciationPath(lesson, part)
        : classTranslationPath(lesson, mode, part),
    title,
    icon: exerciseIcons[mode],
    score,
    numeral,
    label: !numeral
      ? title
      : writing
        ? t.classWritingPart(numeral)
        : t.classTranslationPart(title, numeral),
  };
}

export default function ClassExercises({ lesson }: { lesson: ClassLesson }) {
  const { progress } = useProgress();
  const words = classTranslationWords(lesson);
  if (!words.length) return null;

  const parts = classTranslationParts(words);
  const directions = translationDirections.filter((direction) =>
    parts.every((part) => canPracticeClass(part, direction)),
  );
  const pronunciation = parts.every(canPracticeClassPronunciation);
  const modes: ExerciseMode[] = [...directions, CLASS_WRITING];
  if (pronunciation) modes.push(CLASS_PRONUNCIATION);
  const results = progress.classPractice ?? {};
  const several = parts.length > 1;

  return (
    <section
      className="class-section class-exercises"
      aria-labelledby="class-exercises-title"
    >
      <header className="class-section-head">
        <h2 id="class-exercises-title">{t.exercisesLabel}</h2>
      </header>
      <ExerciseGrid
        columns={modes.length}
        tiles={parts.flatMap((_, index) => {
          const part = index + 1;
          return modes.map((mode, modeIndex) => {
            const key = classPracticeKey(lesson.id, mode, part);
            return {
              key,
              ...exerciseTile(
                lesson.id,
                mode,
                several ? part : undefined,
                results[key] ?? 0,
              ),
              partStart: several && modeIndex === 0,
            };
          });
        })}
        mistakes={{
          to: classMistakesPath(lesson.id),
          count: pendingMistakes(
            progress.mistakes,
            classMistakeSource(lesson.id),
          ).length,
        }}
      />
    </section>
  );
}
