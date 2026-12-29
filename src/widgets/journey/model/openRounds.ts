// Loaded apart from Home, as every unit and the vocabulary come with it.
import { writingsValue } from '@/entities/grammar/index.ts';
import type { Progress } from '@/entities/practice/index.ts';
import {
  isKnownStatus,
  wordStatusesValue,
} from '@/entities/vocabulary/index.ts';
import { openRound, progressOf } from '@/features/grammar-practice/index.ts';
import type { GrammarRound } from '@/widgets/journey/model/grammarRounds.ts';

// Calls back when what opens a round, other than the progress, changes: in any tab.
export function onGatesChange(onChange: () => void): () => void {
  const stops = [
    wordStatusesValue.subscribe(onChange),
    writingsValue.subscribe(onChange),
  ];
  return () => stops.forEach((stop) => stop());
}

// Whether the page of the round would open it, as SessionPage decides.
export function isOpen(
  { unit, session, part }: GrammarRound,
  progress: Progress,
): boolean {
  const known = Object.values(wordStatusesValue.get()).filter(
    isKnownStatus,
  ).length;
  const state = progressOf(unit, progress, writingsValue.get(), known);
  return state !== undefined && openRound(state, session, part) !== undefined;
}
