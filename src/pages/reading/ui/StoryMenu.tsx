import { Link } from 'react-router';
import {
  storyCardsPath,
  storyFolder,
  storyMistakesPath,
  storyPracticePath,
  storyTextPath,
  type ReadingStory,
} from '@/entities/story/index.ts';
import {
  pendingEntries,
  storyMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { chaptersOfStory } from '@/entities/story-path/index.ts';
import { PathLink } from '@/features/story-path/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  COURSE_LEVEL,
  courseLessonPath,
  readingFolderPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import StoryIntro from '@/pages/reading/ui/StoryIntro.tsx';
import { folderTitles } from '@/pages/reading/model/folderTitles.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { ExerciseGrid, practiceTiles } from '@/widgets/exercise-grid/index.ts';

// What a story opens on, laid out like a class lesson: its titles and picture, the text to
// read, then the flashcards and rounds over its new words and the mistakes made in them.
export default function StoryMenu({
  story,
  cover,
  fromLesson,
}: {
  story: ReadingStory;
  cover: string;
  fromLesson?: number;
}) {
  const { progress } = useProgress();
  const { words, parts, modes } = storyPractice(story);
  const folder = storyFolder(story);

  return (
    <main className="app page-frame story-menu">
      <PageToolbar
        back={
          fromLesson === undefined
            ? { to: readingFolderPath(folder), children: folderTitles[folder] }
            : {
                to: courseLessonPath(COURSE_LEVEL, fromLesson),
                children: t.lessonN(fromLesson),
              }
        }
      />
      <StoryIntro story={story} cover={cover} />

      <Link
        className="reading-folder story-menu-read"
        to={storyTextPath(story, fromLesson)}
      >
        <span className="reading-folder-icon">
          <WriteIcon name="book" />
        </span>
        <span className="reading-folder-copy">
          <strong>{t.readingReadText}</strong>
          <span>{t.readingReadTextHint(story.lineCount)}</span>
        </span>
        <span className="reading-folder-arrow">
          <WriteIcon name="chevron" />
        </span>
      </Link>

      {chaptersOfStory(story.id).map(({ chapter }) => (
        <PathLink
          key={chapter.id}
          chapter={chapter}
          title={t.storyPath.fromStory(chapter.lesson)}
        />
      ))}

      {parts.length > 0 && (
        <section
          className="story-menu-exercises"
          aria-labelledby="story-exercises-title"
        >
          <header>
            <h2 id="story-exercises-title">{t.exercisesLabel}</h2>
            <span>{t.readingNewWords(words.length)}</span>
          </header>
          <ExerciseGrid
            columns={modes.length + 1}
            tiles={practiceTiles({
              owner: story.id,
              parts: parts.length,
              modes,
              results: progress.storyPractice ?? {},
              path: (mode, part) => storyPracticePath(story, mode, part),
              cards: {
                path: (part) => storyCardsPath(story, part),
                words: parts.map((part) => part.length),
              },
            })}
            mistakes={{
              to: storyMistakesPath(story),
              count: pendingEntries(
                progress.mistakes,
                storyMistakeSource(story.id),
                words,
                ({ w }) => w,
              ).length,
            }}
          />
        </section>
      )}
    </main>
  );
}
