import { Navigate, useParams } from 'react-router';
import { classExamples } from '@/entities/class-lesson/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import { classPath, classesPath } from '@/shared/config/index.ts';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
import WordCards from '@/pages/class-translation/ui/WordCards.tsx';

// Of the sentences a word has, its card shows this many at random.
const EXAMPLES_SHOWN = 4;

// '/my-classes/<n>/cards[/<part>]': flashcards over a part of the words of a class or a boss (the
// same parts as the rounds').
export default function ClassCardsPage() {
  const { lesson: id, part } = useParams();
  const { progress } = useProgress();
  const unit = classUnit(id, progress);
  if (!unit) return <Navigate to={classesPath} replace />;
  const index = partIndex(part);
  if (!unit.parts[index] || unit.locked)
    return <Navigate to={classPath(unit.id)} replace />;
  return (
    <WordCards
      key={`${unit.id}:${index}`}
      name={unit.name}
      back={unit.back}
      parts={unit.parts}
      index={index}
      examples={(word) => classExamples(word, unit.lastLesson)}
      examplesShown={EXAMPLES_SHOWN}
    />
  );
}
