import { t } from '@/shared/i18n/index.ts';
import { classCardsPath, classMistakesPath } from '@/shared/config/index.ts';
import {
  classMistakeSource,
  pendingEntries,
  useProgress,
} from '@/entities/practice/index.ts';
import { classPracticePlan, type ClassUnit } from '@/features/journey/index.ts';
import { PrintResultsButton } from '@/widgets/class-results/index.ts';
import { ExerciseGrid, practiceTiles } from '@/widgets/exercise-grid/index.ts';
import { MedalRules } from '@/widgets/medals/index.ts';

// Print results, the exercises of a lesson or a boss, and the link to its mistakes.
export default function ClassExercises({ unit }: { unit: ClassUnit }) {
  const { progress } = useProgress();
  if (!unit.parts.length) return null;
  return (
    <>
      <PrintResultsButton key={unit.id} id={unit.id} name={unit.name} />
      <section
        className="class-section class-exercises"
        aria-labelledby="class-exercises-title"
      >
        <header className="class-section-head">
          <h2 id="class-exercises-title">{t.exercisesLabel}</h2>
          <MedalRules />
        </header>
        <ExerciseGrid
          columns={unit.modes.length + 1}
          tiles={practiceTiles({
            ...classPracticePlan(unit),
            results: progress.classPractice ?? {},
            cards: {
              path: (part) => classCardsPath(unit.id, part),
              words: unit.parts.map((part) => part.length),
            },
          })}
          mistakes={{
            to: classMistakesPath(unit.id),
            count: pendingEntries(
              progress.mistakes,
              classMistakeSource(unit.id),
              unit.words,
              ({ w }) => w,
            ).length,
          }}
        />
      </section>
    </>
  );
}
