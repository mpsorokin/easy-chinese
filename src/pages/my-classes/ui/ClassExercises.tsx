import { t } from '@/shared/i18n/index.ts';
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
  practiceTiles,
  type PracticeMode,
} from '@/widgets/exercise-grid/index.ts';

export default function ClassExercises({ lesson }: { lesson: ClassLesson }) {
  const { progress } = useProgress();
  const words = classTranslationWords(lesson);
  if (!words.length) return null;

  const parts = classTranslationParts(words);
  const directions = translationDirections.filter((direction) =>
    parts.every((part) => canPracticeClass(part, direction)),
  );
  const pronunciation = parts.every(canPracticeClassPronunciation);
  const modes: PracticeMode[] = [...directions, CLASS_WRITING];
  if (pronunciation) modes.push(CLASS_PRONUNCIATION);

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
        tiles={practiceTiles({
          owner: lesson.id,
          parts: parts.length,
          modes,
          results: progress.classPractice ?? {},
          path: (mode, part) =>
            mode === CLASS_WRITING
              ? classWritingPath(lesson.id, part)
              : mode === CLASS_PRONUNCIATION
                ? classPronunciationPath(lesson.id, part)
                : classTranslationPath(lesson.id, mode, part),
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
