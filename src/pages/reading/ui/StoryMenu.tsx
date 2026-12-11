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
  storyPracticeKey,
  useProgress,
} from '@/entities/practice/index.ts';
import {
  storyPractice,
  type StoryMode,
} from '@/features/story-practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  CLASS_PRONUNCIATION,
  COURSE_LEVEL,
  courseLessonPath,
  readingFolderPath,
  vocabularyPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { ExerciseGrid } from '@/widgets/exercise-grid/index.ts';

const modeTitles = {
  ...t.classTranslation,
  [CLASS_PRONUNCIATION]: t.classPronunciation,
};

const modeIcons = {
  'zh-en': 'book',
  'en-zh': 'book',
  'listen-en': 'volume',
  [CLASS_PRONUNCIATION]: 'volume',
} as const;

function practiceTiles(
  story: ReadingStory,
  parts: number,
  modes: readonly StoryMode[],
  results: Record<string, number>,
) {
  const several = parts > 1;
  return Array.from({ length: parts }, (_, index) => index + 1).flatMap(
    (part) =>
      modes.map((mode, modeIndex) => {
        const key = storyPracticeKey(story.id, mode, part);
        const title = modeTitles[mode];
        const numeral = several ? romanNumeral(part) : undefined;
        return {
          key,
          to: storyPracticePath(story, mode, several ? part : undefined),
          title,
          icon: modeIcons[mode],
          score: results[key] ?? 0,
          numeral,
          partStart: several && modeIndex === 0,
          label: numeral ? t.classTranslationPart(title, numeral) : title,
        };
      }),
  );
}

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
            tiles={practiceTiles(
              story,
              parts.length,
              modes,
              progress.storyPractice ?? {},
            )}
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
