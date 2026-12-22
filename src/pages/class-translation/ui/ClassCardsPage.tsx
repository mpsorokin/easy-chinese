import { Navigate, useParams } from 'react-router';
import { classExamples, wordSpeech } from '@/entities/class-lesson/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import { Flashcards } from '@/widgets/flashcards/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';
import { classPath, classesPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';

// '/my-classes/<n>/cards[/<part>]': flashcards over a part of the words of a class or a boss (the
// same parts as the rounds') in a random order.
// Practice only: nothing is written to progress.
export default function ClassCardsPage() {
  const { lesson: id, part } = useParams();
  const { progress: saved } = useProgress();
  const unit = classUnit(id, saved);
  if (!unit) return <Navigate to={classesPath} replace />;
  const { parts } = unit;
  const index = partIndex(part);
  const words = parts[index];
  if (!words || unit.locked)
    return <Navigate to={classPath(unit.id)} replace />;
  return (
    <Flashcards
      key={`${unit.id}:${index}`}
      cards={words.map((word) => ({
        zh: word.w,
        py: word.py,
        en: word.en,
        speech: wordSpeech(word),
        examples: classExamples(word.w, unit.lastLesson),
      }))}
      header={(progress) => (
        <ScreenHeader
          view="cards"
          back={unit.back}
          kicker={
            parts.length > 1
              ? `${unit.name} · ${t.classJourneyPart(romanNumeral(index + 1))}`
              : unit.name
          }
        >
          <h1>{t.radicalCards.title}</h1>
          {progress}
        </ScreenHeader>
      )}
    />
  );
}
