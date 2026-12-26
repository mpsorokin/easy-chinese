import type { ReadingFolderId } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';

export const folderTitles: Record<ReadingFolderId, string> = {
  'hsk-0': t.readingHskZero,
  'hsk-0-plus': t.readingHskZeroPlus,
  'hsk-1': t.readingHskOne,
  'long-text': t.readingLongText,
};
