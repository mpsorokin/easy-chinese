import { Navigate, useParams } from 'react-router';
import { loadClassExamples } from '@/entities/class-lesson/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import { classesPath } from '@/shared/config/index.ts';
import UnitCards from '@/pages/class-translation/ui/UnitCards.tsx';

// '/my-classes/<n>/cards[/<part>]': flashcards over the words of a class or a boss.
export default function ClassCardsPage() {
  const { progress } = useProgress();
  const unit = classUnit(useParams().lesson, progress);
  if (!unit) return <Navigate to={classesPath} replace />;
  return <UnitCards unit={unit} loadExamples={loadClassExamples} />;
}
