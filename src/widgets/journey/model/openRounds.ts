// Loaded apart from Home, as every unit and the vocabulary come with it.
import { sessionOf, writingsValue } from '@/entities/grammar/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import {
  isKnownStatus,
  wordStatusesValue,
} from '@/entities/vocabulary/index.ts';
import { isRoundOpen, progressOf } from '@/features/grammar-practice/index.ts';
import type { GrammarRound } from '@/widgets/journey/model/grammarRounds.ts';

// Whether the page of the round would open it, as SessionPage decides.
export function isOpen(
  { unit, session, part }: GrammarRound,
  progress: Progress,
): boolean {
  const known = Object.values(wordStatusesValue.get()).filter(
    isKnownStatus,
  ).length;
  const state = progressOf(unit, progress, writingsValue.get(), known);
  return (
    state !== undefined &&
    sessionOf(state.unit, session, String(part)) !== undefined &&
    isRoundOpen(state, session)
  );
}
