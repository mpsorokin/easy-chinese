import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { readingStories } from '@/data/readingStories.ts';
import { vocabularyEntry } from '@/data/vocabulary.ts';
import { t } from '@/shared/i18n/en.ts';
import StoryReader from '@/features/reading/StoryReader.tsx';
import { useWordStatuses } from '@/features/vocabulary/vocabularyStore.ts';
import classmates from '@/features/lesson/art/lesson-3/classmates.webp';
import family from '@/features/lesson/art/level/family.webp';
import dinner from '@/features/lesson/art/exercises/dinner.webp';
import phone from '@/features/lesson/art/exercises/smartphone.webp';
import groceries from '@/features/lesson/art/exercises/groceries.webp';
import shopping from '@/features/lesson/art/level/shopping.webp';
import keys from '@/features/reading/art/where-are-my-keys.webp';
import umbrella from '@/features/reading/art/it-started-raining.webp';
import books from '@/features/reading/art/at-the-library.webp';
import meetingCover from '@/features/reading/art/what-time-shall-we-meet.webp';
import cookingCover from '@/features/reading/art/can-my-brother-cook.webp';
import eveningCover from '@/features/reading/art/evening-after-work.webp';
import libraryCover from '@/features/reading/art/finding-the-library.webp';
import textbookCover from '@/features/reading/art/whose-textbook.webp';
import classmateCover from '@/features/reading/art/my-new-classmate.webp';
import readingCover1 from '@/features/reading/art/my-day.webp';
import readingCover2 from '@/features/reading/art/my-trip-to-the-supermarket.webp';
import readingCover3 from '@/features/reading/art/where-is-my-phone.webp';
import readingCover4 from '@/features/reading/art/at-the-coffee-shop.webp';
import readingCover5 from '@/features/reading/art/little-kitten.webp';
import readingCover6 from '@/features/reading/art/why-i-learn-chinese.webp';
import readingCover7 from '@/features/reading/art/a-rainy-morning.webp';
import readingCover8 from '@/features/reading/art/first-time-in-beijing.webp';
import PageToolbar from '@/features/settings/PageToolbar.tsx';
import {
  readingPath,
  readingStoryPath,
  vocabularyPath,
} from '@/shared/paths.ts';
import '@/features/reading/reading.css';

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

function ReadingLibrary() {
  const statuses = useWordStatuses();
  const groupedIds = new Set(storyGroups.flatMap((group) => group.ids));
  const ungrouped = readingStories.filter((story) => !groupedIds.has(story.id));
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
    <main className="app page-frame reading-library">
      <header className="reading-header">
        <PageToolbar back={{ to: '/', children: t.homeLabel }}>
          <Link className="toolbar-link" to={vocabularyPath}>
            {t.vocabulary}
          </Link>
        </PageToolbar>
        <h1>
          {t.reading} <span lang="zh-Hans">阅读</span>
        </h1>
        <p>{t.readingDescription}</p>
      </header>
      {groups.map((group) => {
        const stories = group.ids.flatMap((id) => {
          const story = readingStories.find((item) => item.id === id);
          return story ? [story] : [];
        });
        return (
          <section className="reading-group" key={group.title}>
            <h2>
              {group.title} <span lang="zh-Hans">{group.zh}</span>{' '}
              <small>{stories.length}</small>
            </h2>
            <ul className="reading-list" role="list">
              {stories.map((story) => {
                const words = storyWords.get(story.id) ?? [];
                const known = words.filter(
                  (word) => statuses[word] === 'known',
                ).length;
                const fresh = words.filter((word) => !statuses[word]).length;
                return (
                  <li key={story.id}>
                    <Link
                      to={readingStoryPath(story.id)}
                      className="reading-card"
                    >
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
    </main>
  );
}

export default function ReadingPage() {
  const { story: id } = useParams();
  const [params] = useSearchParams();
  if (!id) return <ReadingLibrary />;
  const story = readingStories.find((item) => item.id === id);
  if (!story) return <Navigate to={readingPath} replace />;
  const lesson = Number(params.get('lesson'));
  const fromLesson =
    story.lessons &&
    Number.isInteger(lesson) &&
    lesson >= story.lessons[0] &&
    lesson <= story.lessons[1]
      ? lesson
      : undefined;
  return <StoryReader key={story.id} story={story} fromLesson={fromLesson} />;
}
