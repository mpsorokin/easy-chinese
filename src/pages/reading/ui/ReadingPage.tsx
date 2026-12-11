import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import {
  readingStories,
  storiesInFolder,
  storyFolder,
  storyPath,
  storyTextPath,
  type ReadingStory,
} from '@/entities/story/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import StoryReader from '@/pages/reading/ui/StoryReader.tsx';
import StoryMenu from '@/pages/reading/ui/StoryMenu.tsx';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';
import classmates from '@/shared/art/lesson/lesson-3/classmates.webp';
import family from '@/shared/art/lesson/level/family.webp';
import dinner from '@/shared/art/lesson/exercises/dinner.webp';
import calligraphy from '@/shared/art/lesson/exercises/calligraphy.webp';
import phone from '@/shared/art/lesson/exercises/smartphone.webp';
import groceries from '@/shared/art/lesson/exercises/groceries.webp';
import shopping from '@/shared/art/lesson/level/shopping.webp';
import travel from '@/shared/art/lesson/exercises/travel.webp';
import speaking from '@/shared/art/lesson/level/speaking.webp';
import keys from '@/shared/art/reading/where-are-my-keys.webp';
import umbrella from '@/shared/art/reading/it-started-raining.webp';
import books from '@/shared/art/reading/at-the-library.webp';
import meetingCover from '@/shared/art/reading/what-time-shall-we-meet.webp';
import cookingCover from '@/shared/art/reading/can-my-brother-cook.webp';
import eveningCover from '@/shared/art/reading/evening-after-work.webp';
import libraryCover from '@/shared/art/reading/finding-the-library.webp';
import textbookCover from '@/shared/art/reading/whose-textbook.webp';
import classmateCover from '@/shared/art/reading/my-new-classmate.webp';
import readingCover1 from '@/shared/art/reading/my-day.webp';
import readingCover2 from '@/shared/art/reading/my-trip-to-the-supermarket.webp';
import readingCover3 from '@/shared/art/reading/where-is-my-phone.webp';
import readingCover4 from '@/shared/art/reading/at-the-coffee-shop.webp';
import readingCover5 from '@/shared/art/reading/little-kitten.webp';
import readingCover6 from '@/shared/art/reading/why-i-learn-chinese.webp';
import readingCover7 from '@/shared/art/reading/a-rainy-morning.webp';
import readingCover8 from '@/shared/art/reading/first-time-in-beijing.webp';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  readingFolderIds,
  readingHskOnePath,
  readingHskZeroPath,
  readingFolderPath,
  readingPath,
  vocabularyPath,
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
    cover: books,
    stories: storiesInFolder('hsk-0'),
  },
  hskOne: {
    path: readingHskOnePath,
    title: t.readingHskOne,
    cover: calligraphy,
    stories: storiesInFolder('hsk-1'),
  },
} satisfies Record<string, ReadingFolder>;

const covers = new Map([
  ['what-time-shall-we-meet', meetingCover],
  ['can-my-brother-cook', cookingCover],
  ['evening-after-work', eveningCover],
  ['finding-the-library', libraryCover],
  ['whose-textbook', textbookCover],
  ['my-new-classmate', classmateCover],
  ['my-new-friend', classmates],
  ['sunday-with-my-family', family],
  ['dinner-tomorrow', dinner],
  ['an-expensive-phone', phone],
  ['today-at-the-supermarket', groceries],
  ['lets-go-to-the-supermarket', shopping],
  ['where-are-my-keys', keys],
  ['it-started-raining', umbrella],
  ['at-the-library', books],
  ['my-day', readingCover1],
  ['my-trip-to-the-supermarket', readingCover2],
  ['where-is-my-phone', readingCover3],
  ['at-the-coffee-shop', readingCover4],
  ['little-kitten', readingCover5],
  ['why-i-learn-chinese', readingCover6],
  ['a-rainy-morning', readingCover7],
  ['first-time-in-beijing', readingCover8],
  ['a-new-friend-in-shanghai', speaking],
  ['a-trip-to-thailand', travel],
]);

// The distinct dictionary words of each story; stories are static, so this runs once.
const storyWords = new Map(
  readingStories.map((story) => [
    story.id,
    [...new Set(story.lines.flatMap((line) => line.tokens))].filter((token) =>
      vocabularyEntry(token),
    ),
  ]),
);

const storyGroups = [
  {
    title: 'Friends & plans',
    zh: '朋友与计划',
    ids: [
      'my-new-friend',
      'my-new-classmate',
      'dinner-tomorrow',
      'what-time-shall-we-meet',
    ],
  },
  {
    title: 'Learning & school',
    zh: '学习与学校',
    ids: [
      'finding-the-library',
      'whose-textbook',
      'at-the-library',
      'why-i-learn-chinese',
    ],
  },
  {
    title: 'Family & daily life',
    zh: '家人与日常',
    ids: [
      'sunday-with-my-family',
      'can-my-brother-cook',
      'my-day',
      'evening-after-work',
      'little-kitten',
    ],
  },
  {
    title: 'Shopping & food',
    zh: '购物与美食',
    ids: [
      'an-expensive-phone',
      'today-at-the-supermarket',
      'lets-go-to-the-supermarket',
      'my-trip-to-the-supermarket',
      'at-the-coffee-shop',
    ],
  },
  {
    title: 'Out & about',
    zh: '出门与旅行',
    ids: [
      'where-are-my-keys',
      'where-is-my-phone',
      'it-started-raining',
      'a-rainy-morning',
      'first-time-in-beijing',
    ],
  },
];

function ReadingLibrary({ folder }: { folder?: ReadingFolder }) {
  return (
    <main className="app page-frame reading-library">
      <header className={folder ? 'reading-header' : 'reading-catalog-header'}>
        <PageToolbar
          back={
            folder
              ? { to: readingPath, children: t.reading }
              : { to: '/', children: t.homeLabel }
          }
        >
          <Link className="toolbar-link" to={vocabularyPath}>
            {t.vocabulary}
          </Link>
        </PageToolbar>
        <div className={folder ? undefined : 'reading-banner'}>
          <h1>
            {folder?.title ?? t.reading} <span lang="zh-Hans">阅读</span>
          </h1>
          <p>{t.readingDescription}</p>
        </div>
      </header>
      {!folder ? (
        <nav className="reading-folders" aria-label={t.readingFolders}>
          {Object.values(readingFolders).map(
            ({ path, title, cover, stories }) => (
              <Link className="reading-folder" key={path} to={path}>
                <span className="reading-folder-art">
                  <img src={cover} alt="" decoding="async" />
                </span>
                <span className="reading-folder-copy">
                  <strong>{title}</strong>
                  <span>
                    {stories.length
                      ? t.readingStoryCount(stories.length)
                      : t.readingEmpty}
                  </span>
                </span>
                <span className="reading-folder-arrow">
                  <WriteIcon name="chevron" />
                </span>
              </Link>
            ),
          )}
        </nav>
      ) : folder.stories.length ? (
        <StoryGroups stories={folder.stories} />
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

function StoryGroups({ stories }: { stories: readonly ReadingStory[] }) {
  const statuses = useWordStatuses();
  const groupedIds = new Set(storyGroups.flatMap((group) => group.ids));
  const ungrouped = stories.filter((story) => !groupedIds.has(story.id));
  const groups = ungrouped.length
    ? [
        ...storyGroups,
        {
          title: 'More stories',
          zh: '更多故事',
          ids: ungrouped.map((story) => story.id),
        },
      ]
    : storyGroups;
  return (
    <>
      {groups.map((group) => {
        const groupStories = group.ids.flatMap((id) => {
          const story = stories.find((item) => item.id === id);
          return story ? [story] : [];
        });
        if (!groupStories.length) return null;
        return (
          <section className="reading-group" key={group.title}>
            <h2>
              {group.title} <span lang="zh-Hans">{group.zh}</span>{' '}
              <small>{groupStories.length}</small>
            </h2>
            <ul className="reading-list" role="list">
              {groupStories.map((story) => {
                const words = storyWords.get(story.id) ?? [];
                const known = words.filter(
                  (word) => statuses[word] === 'known',
                ).length;
                const fresh = words.filter((word) => !statuses[word]).length;
                return (
                  <li key={story.id}>
                    <Link to={storyPath(story)} className="reading-card">
                      <span className="reading-card-copy">
                        <span className="reading-card-title" lang="zh-Hans">
                          {story.titleZh}
                        </span>
                        <span className="reading-card-english">
                          {story.titleEn}
                        </span>
                        <span className="reading-card-meta">
                          {story.level && <span>{story.level}</span>}
                          {story.lessons && (
                            <span>{t.readingLessons(...story.lessons)}</span>
                          )}
                          <span>{t.readingLines(story.lines.length)}</span>
                        </span>
                        <span className="reading-card-coverage">
                          {t.readingCoverage(
                            words.length
                              ? Math.round((100 * known) / words.length)
                              : 0,
                            fresh,
                          )}
                        </span>
                      </span>
                      <img
                        src={covers.get(story.id) ?? shopping}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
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
      cover={covers.get(story.id) ?? shopping}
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
