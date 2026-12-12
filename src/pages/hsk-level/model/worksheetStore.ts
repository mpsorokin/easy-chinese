// localStorage key of the print dialog (same prefix as the rest of the app).
import type { PrintOptions } from '@/pages/hsk-level/model/printOptions.ts';
import { STORAGE_PREFIX } from '@/shared/config/index.ts';
import { createStore } from '@/shared/lib/index.ts';

export const worksheetStore = createStore<{ printOptions: PrintOptions }>(
  STORAGE_PREFIX,
);
