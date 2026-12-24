import { Navigate, useParams } from 'react-router';
import {
  examplesOf,
  grammarUnit,
  linePinyin,
  lineText,
  readingOf,
  unitCard,
  type GrammarUnit,
} from '@/entities/grammar/index.ts';
import { grammarPath, grammarWordsPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import { Flashcards, type Flashcard } from '@/widgets/flashcards/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';

const g = t.grammar;
const EXAMPLES_SHOWN = 3;

const DECKS = {
  1: {
    title: g.cardsWords,
    cards: (unit: GrammarUnit): Flashcard[] =>
      unit.words.map(({ w, en }) => ({
        zh: w,
        py: readingOf(w),
        en,
        examples: examplesOf(unit, w),
      })),
  },
  2: {
    title: g.cardsPhrases,
    cards: (unit: GrammarUnit): Flashcard[] =>
      unit.phrases.map(({ zh, en }) => ({
        zh: lineText(zh),
        py: linePinyin(zh),
        en,
        examples: examplesOf(unit, lineText(zh)),
      })),
  },
} as const;

// '/grammar/<unit>/cards/<1|2>': the words of a unit, or its phrases, as flashcards.
export default function CardsPage() {
  const { unit: id, part } = useParams();
  const unit = grammarUnit(id);
  const card = unitCard(id);
  const word = useWordDialog();
  if (!unit || !card) return <Navigate to={grammarPath} replace />;
  if (part !== '1' && part !== '2')
    return <Navigate to={grammarWordsPath(unit.id)} replace />;
  const deck = DECKS[part];
  return (
    <>
      <Flashcards
        key={part}
        cards={deck.cards(unit)}
        examplesShown={EXAMPLES_SHOWN}
        onWord={word.open}
        header={(progress) => (
          <ScreenHeader
            view="cards"
            back={{ to: grammarWordsPath(unit.id), children: g.words }}
            kicker={g.unitN(card.n)}
          >
            <h1>{deck.title}</h1>
            {progress}
          </ScreenHeader>
        )}
      />
      <WordDialog {...word.dialog} />
    </>
  );
}
