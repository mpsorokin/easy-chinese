// Unit 02: the text to write, with fewer sentence openings than in Unit 1.
import type { WritingTask } from '@/entities/grammar/model/types.ts';

export const writing: WritingTask = {
  title: 'Where I Go and What I Do',
  task: 'Write five sentences about your days: what you do, when and where.',
  requirements: [
    'At least five sentences',
    'A time in each sentence',
    'At least three sentences with 在 and a place',
    'At least one sentence with 去: where you go and what for',
    'Four different places',
  ],
  starters: ['我每天在……', '我晚上在家……', '我明天去……'],
  minSentences: 5,
};
