// Unit 03: the text to write, with only two sentence openings.
import type { WritingTask } from '@/entities/grammar/model/types.ts';

export const writing: WritingTask = {
  title: 'My Habits',
  task: 'Write six sentences about your habits: what you do always, often, sometimes and rarely.',
  requirements: [
    'At least six sentences',
    'A word for how often in at least four sentences',
    'Three different words for how often',
    'At least one sentence with 每 and 都',
    'At least two sentences with a place',
  ],
  starters: ['我每天都……', '我周末经常……'],
  minSentences: 6,
};
