import { useParams, useSearchParams } from 'react-router';
import {
  readingStory,
  storyFolder,
} from '@/entities/story/model/readingStories.ts';
import type { ReadingStory } from '@/entities/story/model/storyTypes.ts';
import { missingStoryPath } from '@/shared/config/index.ts';

// The story of a '/reading/<folder>/<story>…' route and the HSK lesson it was opened from,
// or where to go instead: an unknown story goes to its folder (or the library), and an
// old '/reading/<story>' link or a story under the wrong folder moves to its own folder,
// to the address `path` gives there.
export function useStoryRoute(
  path: (story: ReadingStory, lesson?: number) => string,
):
  | { story: ReadingStory; fromLesson?: number; redirect?: undefined }
  | { redirect: string } {
  const { folder, story: id } = useParams();
  const [params] = useSearchParams();
  const story = readingStory(id);
  if (!story) return { redirect: missingStoryPath(folder) };
  const lesson = Number(params.get('lesson'));
  if (folder !== storyFolder(story))
    return {
      redirect: path(story, params.has('lesson') ? lesson : undefined),
    };
  const fromLesson =
    story.lessons &&
    Number.isInteger(lesson) &&
    lesson >= story.lessons[0] &&
    lesson <= story.lessons[1]
      ? lesson
      : undefined;
  return { story, fromLesson };
}
