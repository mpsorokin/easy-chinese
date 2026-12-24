import { GRAMMAR_UNITS, writingsValue } from '@/entities/grammar/index.ts';
import { useProgress } from '@/entities/practice/index.ts';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';
import {
  progressOf,
  unitProgress,
} from '@/features/grammar-practice/model/unitProgress.ts';
import { useStoredValue } from '@/shared/lib/index.ts';

function useSources() {
  const { progress } = useProgress();
  const writings = useStoredValue(writingsValue);
  const statuses = useWordStatuses();
  const known = Object.values(statuses).filter(
    (status) => status === 'known',
  ).length;
  return [progress, writings, known] as const;
}

// The unit an address names, as the learner's progress makes it.
export function useGrammarUnit(id: string | undefined) {
  return progressOf(id, ...useSources());
}

// Every unit that has content.
export function useGrammarUnits() {
  const sources = useSources();
  return GRAMMAR_UNITS.map((unit) => unitProgress(unit, ...sources));
}
