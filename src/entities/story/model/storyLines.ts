// The text of a reading story: a chunk per story, loaded by the page that shows it, so the
// lists, the rounds and the statistics do not download every story.
import type {
  ReadingLine,
  StoryLineSource,
} from '@/entities/story/model/storyTypes.ts';
import { loadOnce } from '@/shared/lib/index.ts';

const files = import.meta.glob<readonly StoryLineSource[]>(
  '../data/*.lines.ts',
  { import: 'lines' },
);

// The same promise for the same story, so React's use() can wait on it.
export const loadStoryLines = loadOnce(
  async (id: string): Promise<readonly ReadingLine[]> => {
    const lines = (await files[`../data/${id}.lines.ts`]?.()) ?? [];
    return lines.map(({ segmented, ...line }) => ({
      ...line,
      zh: segmented.replaceAll('|', ''),
      tokens: segmented.split('|'),
    }));
  },
);
