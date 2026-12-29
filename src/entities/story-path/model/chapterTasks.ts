// The exercises of a chapter: a chunk per chapter, loaded by the page that runs them.
import type { ChapterTasks } from '@/entities/story-path/model/tasks.ts';
import { loadOnce } from '@/shared/lib/index.ts';

const files = import.meta.glob<ChapterTasks>('../data/lesson-*.ts', {
  import: 'tasks',
});

// The same promise for the same chapter, so React's use() can wait on it.
export const loadChapterTasks = loadOnce(
  async (chapter: string): Promise<ChapterTasks> =>
    (await files[`../data/${chapter}.ts`]?.()) ?? {},
);
