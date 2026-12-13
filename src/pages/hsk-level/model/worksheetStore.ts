// localStorage key of the print dialog (same prefix as the rest of the app).
import type { PrintOptions } from '@/pages/hsk-level/model/printOptions.ts';
import { appStore } from '@/shared/lib/index.ts';

export const worksheetStore = appStore<{ printOptions: PrintOptions }>();
