import { Link } from 'react-router';
import {
  storyFolder,
  storyMistakesPath,
  storyPracticePath,
  storyTextPath,
  type ReadingStory,
} from '@/entities/story/index.ts';
import {
  pendingMistakes,
  storyMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  COURSE_LEVEL,
  courseLessonPath,
  readingFolderPath,
  vocabularyPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { ExerciseGrid, practiceTiles } from '@/widgets/exercise-grid/index.ts';

// What a story opens on: its text to read, then the rounds over its new words and the
// mistakes made in them.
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
      <header className="reading-header story-heading">
        <PageToolbar
          back={
            fromLesson === undefined
              ? {
                  to: readingFolderPath(folder),
                  children:
                    folder === 'hsk-1' ? t.readingHskOne : t.readingHskZero,
                }
              : {
                  to: courseLessonPath(COURSE_LEVEL, fromLesson),
                  children: t.lessonN(fromLesson),
                }
          }
        >
          <Link className="toolbar-link" to={vocabularyPath}>
            {t.vocabulary}
          </Link>
        </PageToolbar>
        <h1 lang="zh-Hans">{story.titleZh}</h1>
        <p className="story-pinyin" lang="zh-Latn-pinyin">
          {story.titlePinyin}
        </p>
        <p className="story-subtitle">{story.titleEn}</p>
      </header>

      <Link
        className="reading-folder story-menu-read"
        to={storyTextPath(story, fromLesson)}
      >
        <span className="reading-folder-art">
          <img src={cover} alt="" decoding="async" />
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
            columns={modes.length}
            tiles={practiceTiles({
              owner: story.id,
              parts: parts.length,
              modes,
              results: progress.storyPractice ?? {},
              path: (mode, part) => storyPracticePath(story, mode, part),
            })}
            mistakes={{
              to: storyMistakesPath(story),
              count: pendingMistakes(
                progress.mistakes,
                storyMistakeSource(story.id),
              ).length,
            }}
          />
        </section>
      )}
    </main>
  );
}
