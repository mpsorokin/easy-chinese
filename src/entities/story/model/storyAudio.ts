import {
  storyChapters,
  type ReadingStory,
} from '@/entities/story/model/readingStories.ts';
import { loadOnce } from '@/shared/lib/index.ts';

// Recorded readings of the stories: /story-audio/<story id>.ogg. A file put there gives its
// story the Play Pro button. They are made with tts-comparison/record.py, see its README. A
// long text has a file for each chapter, cut from its own recording: <story id>-01.ogg.
const files = import.meta.glob<string>('/story-audio/*.ogg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const storyAudio = (id: string): string | undefined =>
  files[`/story-audio/${id}.ogg`];

// Whether the story, or any chapter of it, can be heard as a recording.
export const isRecorded = (story: ReadingStory) =>
  [story, ...storyChapters(story)].some(({ id }) => storyAudio(id));

// Next to a recording, <story id>.json: the seconds at which its sentences start.
const starts = import.meta.glob<readonly number[]>('/story-audio/*.json', {
  import: 'default',
});

// The same promise for the same story, so React's use() can wait on it.
export const loadSentenceStarts = loadOnce(
  async (id: string): Promise<readonly number[] | undefined> =>
    starts[`/story-audio/${id}.json`]?.(),
);

// A sentence is marked a little before it is heard: the eye gets there first.
const LEAD = 0.3;

// The sentence read at `time`, or the last one read in the pause after it.
export const sentenceAt = (starts: readonly number[], time: number) =>
  Math.max(0, starts.filter((start) => start - LEAD <= time).length - 1);
