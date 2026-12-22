// The dialogues of a course lesson: a chunk per lesson, loaded by the pages that show or
// quiz them, so the rest of the app does not download every lesson's lines.
import type { CourseDialogues } from '@/entities/course/model/courseTypes.ts';
import { loadOnce } from '@/shared/lib/index.ts';

const files = import.meta.glob<CourseDialogues>(
  '../data/lesson*.dialogues.ts',
  { import: 'dialogues' },
);

// The same promise for the same lesson, so React's use() can wait on it. A lesson with no
// dialogues file has none.
export const loadDialogues = loadOnce(
  async (lesson: number): Promise<CourseDialogues> =>
    (await files[`../data/lesson${lesson}.dialogues.ts`]?.()) ?? {},
);
