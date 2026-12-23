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
import {
  hasStoryCards,
  storyPractice,
} from '@/features/story-practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  COURSE_LEVEL,
  courseLessonPath,
  readingFolderPath,
  type ReadingFolderId,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { ExerciseGrid, practiceTiles } from '@/widgets/exercise-grid/index.ts';

const folderTitles: Record<ReadingFolderId, string> = {
  'hsk-0': t.readingHskZero,
  'hsk-0-plus': t.readingHskZeroPlus,
  'hsk-1': t.readingHskOne,
};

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
  const cards = hasStoryCards(words);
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
      <header className="story-intro">
        <div>
          <p className="story-intro-label">
            {folderTitles[folder]}
            <span lang="zh-Latn-pinyin">{story.titlePinyin}</span>
          </p>
          <h1 lang="zh-Hans">{story.titleZh}</h1>
          <p className="story-intro-title">{story.titleEn}</p>
        </div>
        <img src={cover} alt="" decoding="async" />
      </header>

      <Link
        className="reading-folder story-menu-read"
        to={storyTextPath(story, fromLesson)}
      >
        <span className="reading-folder-icon">
          <WriteIcon name="book" />
        </span>
        <span className="reading-folder-copy">
          <strong>{t.readingReadText}</strong>
          <span>{t.readingReadTextHint(story.lines.length)}</span>
        </span>
        <span className="reading-folder-arrow">
          <WriteIcon name="chevron" />
        </span>
      </Link>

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
            columns={modes.length + (cards ? 1 : 0)}
            tiles={practiceTiles({
              owner: story.id,
              parts: parts.length,
              modes,
              results: progress.storyPractice ?? {},
              path: (mode, part) => storyPracticePath(story, mode, part),
              cards: cards
                ? {
                    path: (part) => storyCardsPath(story, part),
                    words: parts.map((part) => part.length),
                  }
                : undefined,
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
