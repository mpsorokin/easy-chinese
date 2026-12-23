import { Navigate, useParams, useSearchParams } from 'react-router';
import { decomposition, radicalById } from '@/entities/radical/index.ts';
import type { Radical, RadicalChar } from '@/entities/radical/index.ts';
import { Flashcards, type Flashcard } from '@/widgets/flashcards/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import { RadicalHeader } from '@/widgets/radical-header/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  pendingEntries,
  radicalMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import {
  MISTAKES_ONLY,
  radicalMistakesPath,
  radicalPath,
  radicalsPath,
} from '@/shared/config/index.ts';

const flashcard = (r: Radical, entry: RadicalChar): Flashcard => ({
  zh: entry.c,
  py: entry.py,
  en: entry.en,
  parts: decomposition(r, entry),
  leading: r.leadingStrokes,
  examples: entry.examples.map((ex) => ({
    ...ex,
    marks: new Set([...ex.zh].flatMap((ch, i) => (ch === entry.c ? [i] : []))),
  })),
});

function RadicalCards({
  r,
  chars,
  title,
  back,
  exitLabel,
}: {
  r: Radical;
  chars: readonly RadicalChar[];
  title: string;
  back: string;
  exitLabel: string;
}) {
  const word = useWordDialog();
  return (
    <>
      <Flashcards
        onWord={word.open}
        cards={chars.map((entry) => flashcard(r, entry))}
        header={(progress) => (
          <RadicalHeader
            view="cards"
            radical={r}
            title={title}
            back={{ to: back, children: exitLabel }}
          >
            {progress}
          </RadicalHeader>
        )}
      />
      <WordDialog {...word.dialog} />
    </>
  );
}

// The radical's characters waiting in its mistakes (the cards shuffle them anyway).
function useMistakeChars(r: Radical | undefined) {
  const { progress } = useProgress();
  if (!r) return [];
  return pendingEntries(
    progress.mistakes,
    radicalMistakeSource(r.id),
    r.chars,
    ({ c }) => c,
  );
}

// '/radicals/<id>/cards': flashcards over a radical's characters in a random order;
// with '?mistakes', over only those waiting in its mistakes. Practice only: nothing is
// written to progress.
export default function RadicalCardsPage() {
  const r = radicalById(useParams().radical);
  const mistakesOnly = useSearchParams()[0].has(MISTAKES_ONLY);
  const mistakeChars = useMistakeChars(r);
  if (!r) return <Navigate to={radicalsPath} replace />;
  if (!mistakesOnly)
    return (
      <RadicalCards
        key={r.id}
        r={r}
        chars={r.chars}
        title={t.flashcards.title}
        back={radicalPath(r.id)}
        exitLabel={t.radicalBack}
      />
    );
  const back = radicalMistakesPath(r.id);
  if (!mistakeChars.length) return <Navigate to={back} replace />;
  return (
    <RadicalCards
      key={`${r.id}:${MISTAKES_ONLY}`}
      r={r}
      chars={mistakeChars}
      title={t.mistakes.cardsTitle}
      back={back}
      exitLabel={t.classMistakes}
    />
  );
}
