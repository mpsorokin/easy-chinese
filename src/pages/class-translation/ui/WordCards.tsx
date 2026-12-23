import {
  wordSpeech,
  type ClassExample,
} from '@/entities/class-lesson/index.ts';
import { Flashcards } from '@/widgets/flashcards/index.ts';
import { useWordDialog, WordDialog } from '@/widgets/dialogue-reader/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';
import type { HskWord } from '@/shared/content/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';

// The flashcards over one part of the words of a class, a boss or a story, in a random order.
// Give it a key per part. Practice only: nothing is written to progress.
export default function WordCards({
  name,
  back,
  parts,
  index,
  examples,
  examplesShown,
}: {
  name: string;
  back: { to: string; children: string };
  parts: readonly (readonly HskWord[])[];
  index: number;
  examples: (word: string) => ClassExample[];
  // How many of them a card shows, at random; all by default.
  examplesShown?: number;
}) {
  const word = useWordDialog();
  const cards = (parts[index] ?? []).map((word) => ({
    zh: word.w,
    py: word.py,
    en: word.en,
    speech: wordSpeech(word),
    examples: examples(word.w),
  }));
  return (
    <>
      <Flashcards
        onWord={word.open}
        cards={cards}
        examplesShown={examplesShown}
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
