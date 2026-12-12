// localStorage keys owned by the progress feature (same `hanzi:` prefix as the rest of the app).
import { normalizeBest } from '@/entities/practice/model/grading.ts';
import type { BestGrades } from '@/entities/practice/model/grading.ts';
import { createStore } from '@/shared/lib/index.ts';
import { STORAGE_PREFIX } from '@/shared/config/index.ts';
import {
  emptyProgress,
  migrateBestGrades,
  normalizeProgress,
} from '@/entities/practice/model/progress.ts';
import type { Progress } from '@/entities/practice/model/progress.ts';

import {
  legacyClassMistakes,
  mergeMistakes,
} from '@/entities/practice/model/mistakes.ts';

type ProgressStorage = {
  progress: Progress;
  classMistakes: unknown; // old per-class lists
  best: BestGrades; // legacy (pre-v1): read once for migration, never written or deleted
};

const progressStore = createStore<ProgressStorage>(STORAGE_PREFIX);

// Normalizer for the `progress` key: valid v1 data, otherwise migrated legacy best grades.
export const loadProgress = (raw: unknown): Progress => {
  const progress =
    normalizeProgress(raw) ??
    migrateBestGrades(progressStore.get('best', normalizeBest));
  const legacy = legacyClassMistakes(
    progressStore.get('classMistakes', (value) => value),
  );
  return Object.keys(legacy).length
    ? { ...progress, mistakes: mergeMistakes(progress.mistakes, legacy) }
    : progress;
};

// One copy per tab, shared by every reader (see storage.ts).
const progress = progressStore.key('progress', loadProgress);

export const progressValue = progress;
export const getProgress = progress.get;
export const updateProgress = progress.update;
// Tests only: forget the in-memory copy.
export const _resetProgressCache = progress.reset;
// Tests only: save progress as an earlier session would have.
export const _seedProgress = (seed: Partial<Progress>): void => {
  progress.set({ ...emptyProgress(), ...seed });
};
