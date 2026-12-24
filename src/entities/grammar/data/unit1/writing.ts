// Unit 01: the text to write, with sentence openings. Later units give less help.
import type { WritingTask } from '@/entities/grammar/model/types.ts';

export const writing: WritingTask = {
  title: 'My Days',
  task: 'Write four sentences about your days: one habit and three plans.',
  requirements: [
    'At least four sentences',
    'A different time in each sentence',
    'At least one clock time with 点',
    'Four different phrases of this unit',
  ],
  starters: ['我每天早上……', '我今天下午……', '我明天晚上……', '我后天上午……'],
  minSentences: 4,
};
