import { Suspense, use } from 'react';
import { Navigate, useParams } from 'react-router';
import {
  wordSpeech,
  type ClassExample,
} from '@/entities/class-lesson/index.ts';
import type { PracticeUnit } from '@/entities/practice/index.ts';
import { Flashcards } from '@/widgets/flashcards/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';

// Of the sentences a word has, its card shows this many at random.
const EXAMPLES_SHOWN = 4;

type UnitCardsProps = {
  unit: PracticeUnit;
  // Loads what gives a word its examples, by the last class lesson the learner has had.
  // Always the same promise, for use().
  loadExamples: () => Promise<(word: string, lesson: number) => ClassExample[]>;
};

// '…/cards[/<part>]': the flashcards over one part of the words of a class, a boss or a
// story (the same parts as the rounds'), in a random order. Practice only: nothing is
// written to progress.
export default function UnitCards({ unit, loadExamples }: UnitCardsProps) {
  const index = partIndex(useParams().part);
  if (!unit.parts[index] || unit.locked)
    return <Navigate to={unit.back.to} replace />;
  return (
    <Suspense fallback={null}>
      <Deck
        key={`${unit.id}:${index}`}
        unit={unit}
        index={index}
        loadExamples={loadExamples}
      />
    </Suspense>
  );
}

function Deck({
  unit: { name, back, parts, lastLesson = Infinity },
  index,
  loadExamples,
}: UnitCardsProps & { index: number }) {
  const examples = use(loadExamples());
  const word = useWordDialog();
  const cards = (parts[index] ?? []).map((word) => ({
    zh: word.w,
    py: word.py,
    en: word.en,
    speech: wordSpeech(word),
    examples: examples(word.w, lastLesson),
  }));
  return (
    <>
      <Flashcards
        onWord={word.open}
        cards={cards}
        examplesShown={EXAMPLES_SHOWN}
        header={(progress) => (
          <ScreenHeader
            view="cards"
            back={back}
            kicker={
              parts.length > 1
                ? `${name} · ${t.classJourneyPart(romanNumeral(index + 1))}`
                : name
            }
          >
            <h1>{t.flashcards.title}</h1>
            {progress}
          </ScreenHeader>
        )}
      />
      <WordDialog {...word.dialog} />
    </>
  );
}
