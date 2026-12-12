// localStorage keys of the characters chosen on an HSK level's list: one selection for
// printing worksheets, another for the Write tool.
import { STORAGE_PREFIX } from '@/shared/config/index.ts';
import { createStore } from '@/shared/lib/index.ts';

type SelectionStorage = {
  hskSelection: string[]; // characters chosen on the HSK 1 list
} & Record<
  `hskSelection:${string}` | `hskWritingSelection:${string}`,
  string[]
>;

export const hskStore = createStore<SelectionStorage>(STORAGE_PREFIX);

// Selection of a level's list: the Write tool keeps its own one, apart from Print.
export const hskSelectionKey = (level: string, writingOnly: boolean) =>
  writingOnly
    ? (`hskWritingSelection:${level}` as const)
    : level === '1'
      ? ('hskSelection' as const)
      : (`hskSelection:${level}` as const);
