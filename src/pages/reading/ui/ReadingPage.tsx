import { Suspense, use } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import {
  loadStoryLines,
  readingStories,
  storyChapterPath,
  storyChapters,
  storiesInFolder,
  storyPath,
  storyTextPath,
  useStoryRoute,
  type ReadingStory,
  type StoryChapter,
  isRecorded,
  loadSentenceStarts,
  folderCovers,
  storyCover,
} from '@/entities/story/index.ts';
import { t } from '@/shared/i18n/index.ts';
import StoryReader from '@/pages/reading/ui/StoryReader.tsx';
import StoryMenu from '@/pages/reading/ui/StoryMenu.tsx';
import LongTextPage from '@/pages/reading/ui/LongTextPage.tsx';
import StoryCard from '@/pages/reading/ui/StoryCard.tsx';
import { useProgress } from '@/entities/practice/index.ts';
import { storyProgress } from '@/features/story-practice/index.ts';
import { usePathVisit } from '@/features/story-path/index.ts';
import { MedalRules } from '@/widgets/medals/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  pathStepPath,
  readingHskOnePath,
  readingHskZeroPath,
  readingHskZeroPlusPath,
  readingLongTextPath,
  readingPath,
} from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/reading/ui/reading.css';

type ReadingFolder = {
  path: string;
  title: string;
  subtitle: string;
  cover: string;
  stories: readonly ReadingStory[];
};

const readingFolders = {
  hskZero: {
    path: readingHskZeroPath,
    title: t.readingHskZero,
    subtitle: t.readingHskZeroSubtitle,
    cover: folderCovers.hskZero,
    stories: storiesInFolder('hsk-0'),
  },
  hskZeroPlus: {
    path: readingHskZeroPlusPath,
    title: t.readingHskZeroPlus,
    subtitle: t.readingHskZeroPlusSubtitle,
    cover: folderCovers.hskZeroPlus,
    stories: storiesInFolder('hsk-0-plus'),
  },
  hskOne: {
    path: readingHskOnePath,
    title: t.readingHskOne,
    subtitle: t.readingHskOneSubtitle,
    cover: folderCovers.hskOne,
    stories: storiesInFolder('hsk-1'),
  },
  longText: {
    path: readingLongTextPath,
    title: t.readingLongText,
    subtitle: t.readingLongTextSubtitle,
    cover: folderCovers.longText,
    stories: storiesInFolder('long-text'),
  },
} satisfies Record<string, ReadingFolder>;

function folderSummary(stories: readonly ReadingStory[]) {
  if (!stories.length) return t.readingEmpty;
  const chapters = stories.reduce(
    (sum, story) => sum + (story.chapters?.length ?? 0),
    0,
  );
  const count = t.readingStoryCount(stories.length);
  return chapters ? `${count} · ${t.readingChapterCount(chapters)}` : count;
}

function ReadingBanner({ folder }: { folder?: ReadingFolder }) {
  const sentences = folder?.stories.reduce(
    (sum, story) => sum + story.lineCount,
    0,
  );
  return (
    <div
      className={
        folder ? 'reading-banner' : 'reading-banner reading-banner-library'
      }
    >
      <span className="reading-kicker">
        {folder ? t.reading : t.readingStoryCount(readingStories.length)}
      </span>
      <h1>
        {folder?.title ?? t.reading} <span lang="zh-Hans">阅读</span>
      </h1>
      <p>
        {folder
          ? `${t.readingStoryCount(folder.stories.length)} · ${t.readingLines(sentences ?? 0)}`
          : t.readingDescription}
      </p>
    </div>
  );
}

function ReadingLibrary({ folder }: { folder?: ReadingFolder }) {
  return (
    <main className="app page-frame reading-library reading-catalog">
      <header className="reading-catalog-header">
        <PageToolbar
          back={
            folder
              ? { to: readingPath, children: t.reading }
              : { to: '/', children: t.homeLabel }
          }
        />
        <ReadingBanner folder={folder} />
        {folder && (
          <MedalRules writing={folder.stories.some(({ topics }) => topics)} />
        )}
      </header>
      {!folder ? (
        <nav className="reading-folders" aria-label={t.readingFolders}>
          <h2>{t.readingChooseLevel}</h2>
          {Object.values(readingFolders).map(
            ({ path, title, subtitle, cover, stories }) => (
              <Link className="reading-level" key={path} to={path}>
                <span>
                  <strong>{title}</strong>
                  <span className="reading-level-subtitle">{subtitle}</span>
                  <span className="reading-level-meta">
                    {folderSummary(stories)}
                  </span>
                  <b>
                    {t.readingViewStories} <WriteIcon name="arrow" />
                  </b>
                </span>
                <img src={cover} alt="" decoding="async" />
              </Link>
            ),
          )}
        </nav>
      ) : folder.stories.length ? (
        <StoryList stories={folder.stories} />
      ) : (
        <section className="reading-empty">
          <span className="reading-folder-icon">
            <WriteIcon name="folder" />
          </span>
          <h2>{t.readingEmpty}</h2>
        </section>
      )}
    </main>
  );
}

function StoryList({ stories }: { stories: readonly ReadingStory[] }) {
  const { progress } = useProgress();
  return (
    <ul className="reading-list reading-tiles" role="list">
      {stories.map((story, index) => (
        <li key={story.id}>
          <StoryCard
            story={story}
            to={storyPath(story)}
            index={index}
            recorded={isRecorded(story)}
            progress={storyProgress(story, progress)}
          />
        </li>
      ))}
    </ul>
  );
}

export function ReadingHskZeroPage() {
  return <ReadingLibrary folder={readingFolders.hskZero} />;
}

export function ReadingHskZeroPlusPage() {
  return <ReadingLibrary folder={readingFolders.hskZeroPlus} />;
}

export function ReadingHskOnePage() {
  return <ReadingLibrary folder={readingFolders.hskOne} />;
}

export function ReadingLongTextPage() {
  return <ReadingLibrary folder={readingFolders.longText} />;
}

// '/reading' lists the folders; '/reading/<folder>/<story>' is a story's menu.
export default function ReadingPage() {
  const { story: id } = useParams();
  const route = useStoryRoute(storyPath);
  if (!id) return <ReadingLibrary />;
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  const { story, fromLesson } = route;
  if (story.chapters)
    return (
      <LongTextPage key={story.id} story={story} cover={storyCover(story.id)} />
    );
  return (
    <StoryMenu
      key={story.id}
      story={story}
      cover={storyCover(story.id)}
      fromLesson={fromLesson}
    />
  );
}

// '/reading/<folder>/<story>/read': the story's text with its audio player. A long text is
// read chapter by chapter, from its own page.
export function StoryTextPage() {
  const route = useStoryRoute(storyTextPath);
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  const { story, fromLesson } = route;
  if (story.chapters) return <Navigate to={storyPath(story)} replace />;
  return (
    <Suspense fallback={null}>
      <StoryText key={story.id} story={story} fromLesson={fromLesson} />
    </Suspense>
  );
}

// '/reading/<folder>/<story>/read/<chapter>': a chapter of a long text.
export function StoryChapterPage() {
  const number = Number(useParams().chapter);
  const route = useStoryRoute((story) => storyChapterPath(story, number));
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  const { story } = route;
  const chapter = storyChapters(story).find((item) => item.number === number);
  if (!chapter) return <Navigate to={storyPath(story)} replace />;
  return (
    <Suspense fallback={null}>
      <ChapterText key={chapter.id} story={story} chapter={chapter} />
    </Suspense>
  );
}

// The text comes in its own chunk (loadStoryLines).
function StoryText({
  story,
  fromLesson,
}: {
  story: ReadingStory;
  fromLesson?: number;
}) {
  const starts = loadSentenceStarts(story.id); // asked for before the text is waited on
  const visit = usePathVisit(story.id);
  return (
    <StoryReader
      text={story}
      back={
        visit
          ? {
              to: pathStepPath(visit.chapter.id, visit.step.id),
              children: t.storyPath.backToExercise,
            }
          : { to: storyPath(story, fromLesson), children: story.titleEn }
      }
      lines={use(loadStoryLines(story.id))}
      starts={use(starts)}
      recordedSentences={visit !== undefined}
      visit={visit}
    />
  );
}

function ChapterText({
  story,
  chapter,
}: {
  story: ReadingStory;
  chapter: StoryChapter;
}) {
  const starts = loadSentenceStarts(chapter.id);
  const { firstLine, lineCount } = chapter;
  return (
    <StoryReader
      text={chapter}
      back={{ to: storyPath(story), children: story.titleEn }}
      lines={use(loadStoryLines(story.id)).slice(
        firstLine,
        firstLine + lineCount,
      )}
      starts={use(starts)}
      recordedSentences
    />
  );
}
