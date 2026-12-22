import { t } from '@/shared/i18n/index.ts';
import { classCardsPath, classMistakesPath } from '@/shared/config/index.ts';
import {
  classMistakeSource,
  pendingMistakes,
  useProgress,
} from '@/entities/practice/index.ts';
import {
  classTranslationParts,
  classTranslationWords,
  type ClassLesson,
} from '@/entities/class-lesson/index.ts';
import { classPracticePlan } from '@/features/journey/index.ts';
import { ExerciseGrid, practiceTiles } from '@/widgets/exercise-grid/index.ts';

export default function ClassExercises({ lesson }: { lesson: ClassLesson }) {
  const { progress } = useProgress();
  const plan = classPracticePlan(lesson);
  if (!plan) return null;
  return (
    <section
      className="class-section class-exercises"
      aria-labelledby="class-exercises-title"
    >
      <header className="class-section-head">
        <h2 id="class-exercises-title">{t.exercisesLabel}</h2>
      </header>
      <ExerciseGrid
        columns={plan.modes.length + 1}
        tiles={practiceTiles({
          ...plan,
          results: progress.classPractice ?? {},
          cards: {
            path: (part) => classCardsPath(lesson.id, part),
            words: classTranslationParts(classTranslationWords(lesson)).map(
              (words) => words.length,
            ),
          },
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
