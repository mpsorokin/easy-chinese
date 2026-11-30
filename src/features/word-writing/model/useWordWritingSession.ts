import { shownWriting } from '@/entities/word-writing/model/wordWriting.ts';
import type {
  WordWritingMode,
  WritingAction,
} from '@/entities/word-writing/model/wordWriting.ts';
import {
  restartWordWriting,
  saveWordWriting,
  useWordWritingJournals,
} from '@/entities/word-writing/model/wordWritingStore.ts';

// The attempt shown for `word` (resumed from the journal, or a new one that is stored with
// its first character) and where it stands. `round` ties it to a quiz round, so a word
// finished in that round shows its result.
export function useWordWritingSession(
  word: string,
  round: string | undefined,
  mode: WordWritingMode,
) {
  const journal = useWordWritingJournals()[word] ?? { word, attempts: [] };
  const attempt = shownWriting(journal, round, mode);
  const pass = attempt.passes.length;
  const character = attempt.current.mistakes.length;

  // Undefined when the position was stale; the journal then shows the current attempt.
  const record = (action: WritingAction) =>
    saveWordWriting(
      word,
      round,
      mode,
      { id: attempt.id, pass, character },
      action,
    );

  const restart = () => restartWordWriting(word, round, mode);

  return { attempt, pass, character, record, restart };
}
