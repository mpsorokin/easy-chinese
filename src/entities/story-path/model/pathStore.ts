// Story Path progress under `hanzi:storyPath`. The rounds left unfinished and the place in a
// story stay on the device, under a key of their own (features/story-path).
import {
  normalizeStoryPath,
  type StoryPathProgress,
} from '@/entities/story-path/model/pathProgress.ts';
import { appStore, useStoredValue } from '@/shared/lib/index.ts';

export const storyPathValue = appStore<{
  storyPath: StoryPathProgress;
}>().key('storyPath', normalizeStoryPath);

export const useStoryPath = () => useStoredValue(storyPathValue);
