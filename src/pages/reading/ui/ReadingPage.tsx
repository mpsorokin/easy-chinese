import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import {
  readingStories,
  storiesInFolder,
  storyFolder,
  storyPath,
  storyTextPath,
  type ReadingStory,
} from '@/entities/story/index.ts';
import { t } from '@/shared/i18n/index.ts';
import StoryReader from '@/pages/reading/ui/StoryReader.tsx';
import StoryMenu from '@/pages/reading/ui/StoryMenu.tsx';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';
import { folderCovers, storyCover } from '@/pages/reading/model/storyCovers.ts';
import { storyCoverage } from '@/pages/reading/model/storyCoverage.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  readingFolderIds,
  readingHskOnePath,
  readingHskZeroPath,
  readingFolderPath,
  readingPath,
  type ReadingFolderId,
} from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/reading/ui/reading.css';

type ReadingFolder = {
  path: string;
  title: string;
  cover: string;
  stories: readonly ReadingStory[];
};

const readingFolders = {
  hskZero: {
    path: readingHskZeroPath,
    title: t.readingHskZero,
    cover: folderCovers.hskZero,
    stories: storiesInFolder('hsk-0'),
  },
  hskOne: {
    path: readingHskOnePath,
    title: t.readingHskOne,
    cover: folderCovers.hskOne,
    stories: storiesInFolder('hsk-1'),
  },
} satisfies Record<string, ReadingFolder>;

function ReadingBanner({ folder }: { folder?: ReadingFolder }) {
  const compact = folder === readingFolders.hskZero;
  const sentences = folder?.stories.reduce(
    (sum, story) => sum + story.lines.length,
    0,
  );
  const banner = folder
    ? 'reading-banner'
    : 'reading-banner reading-banner-library';
  return (
    <div className={compact ? undefined : banner}>
      {!compact && (
        <span className="reading-kicker">
          {folder ? t.reading : t.readingStoryCount(readingStories.length)}
        </span>
      )}
      <h1>
        {folder?.title ?? t.reading} <span lang="zh-Hans">阅读</span>
      </h1>
      <p>
        {folder && !compact
          ? `${t.readingStoryCount(folder.stories.length)} · ${t.readingLines(sentences ?? 0)}`
          : t.readingDescription}
      </p>
    </div>
  );
}

function ReadingLibrary({ folder }: { folder?: ReadingFolder }) {
  const compact = folder === readingFolders.hskZero;
  return (
    <main
      className={`app page-frame reading-library${compact ? '' : ' reading-catalog'}`}
    >
      <header className={compact ? 'reading-header' : 'reading-catalog-header'}>
        <PageToolbar
          back={
            folder
              ? { to: readingPath, children: t.reading }
              : { to: '/', children: t.homeLabel }
          }
        />
        <ReadingBanner folder={folder} />
      </header>
      {!folder ? (
        <nav className="reading-folders" aria-label={t.readingFolders}>
          <h2>{t.readingChooseLevel}</h2>
          {Object.values(readingFolders).map(
            ({ path, title, cover, stories }) => (
              <Link className="reading-level" key={path} to={path}>
                <span>
                  <strong>{title}</strong>
                  <span>
                    {stories.length
                      ? t.readingStoryCount(stories.length)
                      : t.readingEmpty}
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
        <StoryList stories={folder.stories} compact={compact} />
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

function StoryList({
  stories,
  compact,
}: {
  stories: readonly ReadingStory[];
  compact: boolean;
}) {
  const statuses = useWordStatuses();
  return (
    <ul className="reading-list" role="list">
      {stories.map((story, index) => {
        const { knownPercent, fresh } = storyCoverage(story.id, statuses);
        return (
          <li key={story.id}>
            <Link to={storyPath(story)} className="reading-card">
              <span className="reading-card-copy">
                <span className="reading-card-title">
                  <span className="reading-card-number">
                    {compact
                      ? `${index + 1}.`
                      : String(index + 1).padStart(2, '0')}
                  </span>{' '}
                  <span lang="zh-Hans">{story.titleZh}</span>
                </span>
                <span className="reading-card-english">{story.titleEn}</span>
                <span className="reading-card-meta">
                  {!compact && <WriteIcon name="book" strokeWidth={1.6} />}
                  {story.level && <span>{story.level}</span>}
                  {story.lessons && (
                    <span>{t.readingLessons(...story.lessons)}</span>
                  )}
                  <span>{t.readingLines(story.lines.length)}</span>
                </span>
                {compact && (
                  <span className="reading-card-coverage">
                    {t.readingCoverage(knownPercent, fresh)}
                  </span>
                )}
              </span>
              <img
                src={storyCover(story.id)}
                alt=""
                loading="lazy"
                decoding="async"
              />
              {!compact && (
                <>
                  <span className="reading-progress">
                    <span>{t.readingKnown(knownPercent)}</span>
                    <span className="reading-track" aria-hidden="true">
                      <span style={{ width: `${knownPercent}%` }} />
                    </span>
                    <span>{t.readingFresh(fresh)}</span>
                  </span>
                  <WriteIcon name="chevron" />
                </>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function ReadingHskZeroPage() {
  return <ReadingLibrary folder={readingFolders.hskZero} />;
}

export function ReadingHskOnePage() {
  return <ReadingLibrary folder={readingFolders.hskOne} />;
}

function isFolder(folder: string | undefined): folder is ReadingFolderId {
  return readingFolderIds.some((id) => id === folder);
}

// The story of a '/reading/<folder>/<story>' route and the HSK lesson it was opened from,
// or where to go instead: an unknown story goes to its folder (or the library), and an
// old '/reading/<story>' link or a story under the wrong folder moves to its own folder.
function useStoryRoute(
  path: (story: ReadingStory, lesson?: number) => string,
):
  | { story: ReadingStory; fromLesson?: number; redirect?: undefined }
  | { redirect: string } {
  const { folder, story: id } = useParams();
  const [params] = useSearchParams();
  const story = readingStories.find((item) => item.id === id);
  if (!story)
    return {
      redirect: isFolder(folder) ? readingFolderPath(folder) : readingPath,
    };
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

// '/reading' lists the folders; '/reading/<folder>/<story>' is a story's menu.
export default function ReadingPage() {
  const { story: id } = useParams();
  const route = useStoryRoute(storyPath);
  if (!id) return <ReadingLibrary />;
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  const { story, fromLesson } = route;
  return (
    <StoryMenu
      key={story.id}
      story={story}
      cover={storyCover(story.id)}
      fromLesson={fromLesson}
    />
  );
}

// '/reading/<folder>/<story>/read': the story's text with its audio player.
export function StoryTextPage() {
  const route = useStoryRoute(storyTextPath);
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  const { story, fromLesson } = route;
  return <StoryReader key={story.id} story={story} fromLesson={fromLesson} />;
}
