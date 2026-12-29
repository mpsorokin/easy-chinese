import type { ComponentType } from 'react';
import { Navigate, createBrowserRouter } from 'react-router';
import {
  accountPath,
  hskPath,
  loginPath,
  readingHskOnePath,
  readingHskZeroPath,
  readingHskZeroPlusPath,
  readingLongTextPath,
  registerPath,
} from '@/shared/config/index.ts';
import RequireAccount from '@/app/RequireAccount.tsx';
import RootLayout from '@/app/RootLayout.tsx';
import RouteError from '@/app/RouteError.tsx';
import {
  JourneyTab,
  LessonsTab,
  OldTopic,
  TopicsTab,
} from '@/app/redirects.tsx';

// Old links and installed PWAs may still open '#/hsk'; rewrite them to the path form
// before the router below reads the URL.
const hash = /^#\/(.*)$/.exec(window.location.hash);
if (hash)
  window.history.replaceState(
    null,
    '',
    import.meta.env.BASE_URL + (hash[1] ?? ''),
  );

// Every page is its own chunk, so the first visit loads only the page it opens
// (the copybook's hanzi-writer, the lessons' data and CSS come with their pages).
const page =
  <M extends Record<string, unknown>>(
    load: () => Promise<M>,
    name: keyof M & string = 'default',
  ) =>
  async () => ({
    Component: (await load())[name] as ComponentType,
  });

const auth = () => import('@/pages/user/auth/index.ts');
const copybook = () => import('@/pages/copybook/index.ts');
const journey = () => import('@/pages/journey/index.ts');
const myClasses = () => import('@/pages/my-classes/index.ts');
const reading = () => import('@/pages/reading/index.ts');
const mistakes = () => import('@/pages/mistakes/index.ts');
const wordChecks = () => import('@/pages/words/checks/index.ts');
const grammar = () => import('@/pages/grammar/course/index.ts');
const grammarPractice = () => import('@/pages/grammar/practice/index.ts');
const grammarWriting = () => import('@/pages/grammar/writing/index.ts');
const storyPathMap = () => import('@/pages/story-path/map/index.ts');
const storyPathChapter = () => import('@/pages/story-path/chapter/index.ts');
const storyPathRounds = () => import('@/pages/story-path/rounds/index.ts');
const classTranslation = () => import('@/pages/class-translation/index.ts');
// Only login and register open without an account.
// '/' home; '/write[/<level>]' the copybook; '/hsk' the level list;
// '/hsk/<level>' a level with Journey, Lessons, Topics and All characters;
// '/hsk/<level>/topics/<n>[/<exercise>|/write]' a themed topic;
// '/hsk/<level>/lessons/<n>[/…]' a lesson of the Lessons tab;
// '/hsk/<level>/journey[/…]' the journey map (a tab) and its rounds; unknown paths go home.
// The basename lets the app work when deployed under a subdirectory. The host must
// serve index.html for unknown paths (SPA fallback); the service worker does the same offline.
export const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      errorElement: <RouteError />,
      children: [
        { path: loginPath, lazy: page(auth, 'LoginPage') },
        { path: registerPath, lazy: page(auth, 'RegisterPage') },
        {
          element: <RequireAccount />,
          children: [
            {
              index: true,
              lazy: page(() => import('@/pages/home/index.ts')),
            },
            {
              path: 'my-classes',
              lazy: page(myClasses),
            },
            {
              path: 'my-classes/journey',
              lazy: page(myClasses, 'ClassJourneyPage'),
            },
            {
              path: 'my-classes/:lesson',
              lazy: page(myClasses, 'ClassLessonPage'),
            },
            {
              path: readingHskZeroPath,
              lazy: page(reading, 'ReadingHskZeroPage'),
            },
            {
              path: readingHskZeroPlusPath,
              lazy: page(reading, 'ReadingHskZeroPlusPage'),
            },
            {
              path: readingHskOnePath,
              lazy: page(reading, 'ReadingHskOnePage'),
            },
            {
              path: readingLongTextPath,
              lazy: page(reading, 'ReadingLongTextPage'),
            },
            { path: 'reading/:folder/:story', lazy: page(reading) },
            {
              path: 'reading/:folder/:story/read',
              lazy: page(reading, 'StoryTextPage'),
            },
            {
              path: 'reading/:folder/:story/read/:chapter',
              lazy: page(reading, 'StoryChapterPage'),
            },
            {
              path: 'reading/:folder/:story/grammar/:rule',
              lazy: page(reading, 'StoryGrammarPage'),
            },
            {
              path: 'reading/:folder/:story/write/:part?',
              lazy: page(classTranslation, 'StoryWritingPage'),
            },
            {
              path: 'reading/:folder/:story/practice/mistakes/:format?',
              lazy: page(mistakes, 'StoryMistakesPage'),
            },
            {
              path: 'reading/:folder/:story/practice/:direction/:part?',
              lazy: page(classTranslation, 'StoryTranslationPage'),
            },
            {
              path: 'reading/:folder/:story/cards/:part?',
              lazy: page(classTranslation, 'StoryCardsPage'),
            },
            { path: 'reading/:story?', lazy: page(reading) },
            { path: 'story-path', lazy: page(storyPathMap) },
            { path: 'story-path/:chapter', lazy: page(storyPathChapter) },
            {
              path: 'story-path/:chapter/review',
              lazy: page(storyPathRounds, 'PathReviewPage'),
            },
            {
              path: 'story-path/:chapter/practice',
              lazy: page(storyPathRounds, 'PathPracticePage'),
            },
            {
              path: 'story-path/:chapter/result',
              lazy: page(storyPathChapter, 'PathResultPage'),
            },
            {
              path: 'story-path/:chapter/:step',
              lazy: page(storyPathRounds),
            },
            {
              path: 'vocabulary',
              lazy: page(() => import('@/pages/vocabulary/index.ts')),
            },
            {
              path: 'vocabulary/write/:word',
              lazy: page(() => import('@/pages/vocabulary-writing/index.ts')),
            },
            { path: 'vocabulary/checks', lazy: page(wordChecks) },
            {
              path: 'vocabulary/checks/:pool',
              lazy: page(wordChecks, 'CheckPage'),
            },
            {
              path: 'vocabulary/checks/:pool/practice/mistakes/:format?',
              lazy: page(mistakes, 'CheckMistakesPage'),
            },
            {
              path: 'vocabulary/checks/:pool/practice/:direction',
              lazy: page(classTranslation, 'CheckTranslationPage'),
            },
            {
              path: 'vocabulary/checks/:pool/write',
              lazy: page(classTranslation, 'CheckWritingPage'),
            },
            {
              path: 'radicals/:radical?',
              lazy: page(() => import('@/pages/radicals/index.ts')),
            },
            {
              path: 'radicals/:radical/write',
              lazy: page(copybook, 'RadicalCopybookScreen'),
            },
            {
              path: 'radicals/:radical/quiz/:exercise',
              lazy: page(() => import('@/pages/radical-quiz/index.ts')),
            },
            {
              path: 'radicals/:radical/cards',
              lazy: page(() => import('@/pages/radical-cards/index.ts')),
            },
            {
              path: 'radicals/:radical/mistakes/:format?',
              lazy: page(mistakes, 'RadicalMistakesPage'),
            },
            { path: 'grammar', lazy: page(grammar) },
            { path: 'grammar/:unit', lazy: page(grammar, 'UnitPage') },
            {
              path: 'grammar/:unit/reference',
              lazy: page(grammar, 'ReferencePage'),
            },
            { path: 'grammar/:unit/words', lazy: page(grammar, 'WordsPage') },
            {
              path: 'grammar/:unit/cards/:part',
              lazy: page(grammar, 'CardsPage'),
            },
            {
              path: 'grammar/:unit/practice/mistakes',
              lazy: page(mistakes, 'GrammarMistakesPage'),
            },
            {
              path: 'grammar/:unit/practice/:session/:part?',
              lazy: page(grammarPractice),
            },
            {
              path: 'grammar/:unit/writing',
              lazy: page(grammarWriting),
            },
            {
              path: 'grammar/:unit/writing/:submission',
              lazy: page(grammarWriting, 'SubmissionPage'),
            },
            {
              path: 'stats',
              lazy: page(() => import('@/pages/stats/index.ts')),
            },
            {
              path: accountPath,
              lazy: page(() => import('@/pages/user/account/index.ts')),
            },
            {
              path: 'my-classes/:lesson/practice/mistakes/:format?',
              lazy: page(mistakes),
            },
            {
              path: 'my-classes/:lesson/practice/:direction/:part?',
              lazy: page(classTranslation),
            },
            {
              path: 'my-classes/:lesson/write/:part?',
              lazy: page(classTranslation, 'ClassWritingPage'),
            },
            {
              path: 'my-classes/:lesson/cards/:part?',
              lazy: page(classTranslation, 'ClassCardsPage'),
            },
            { path: 'write/:level?', lazy: page(copybook) },
            {
              path: hskPath,
              lazy: page(
                () => import('@/pages/hsk-level/index.ts'),
                'LevelsPage',
              ),
            },
            {
              path: 'hsk/:level',
              lazy: page(() => import('@/pages/hsk-level/index.ts')),
            },

            { path: 'hsk/:level/topics', element: <TopicsTab /> },
            {
              path: 'hsk/:level/topics/:lesson',
              lazy: page(() => import('@/pages/topic-lesson/index.ts')),
            },
            {
              path: 'hsk/:level/topics/:lesson/write',
              lazy: page(copybook, 'TopicCopybookScreen'),
            },
            {
              path: 'hsk/:level/topics/:lesson/:exercise',
              lazy: page(() => import('@/pages/topic-exercise/index.ts')),
            },

            { path: 'hsk/:level/lessons', element: <LessonsTab /> },
            {
              path: 'hsk/:level/lessons/:lesson',
              lazy: page(() => import('@/pages/course-lesson/index.ts')),
            },
            {
              path: 'hsk/:level/lessons/:lesson/:exercise',
              lazy: page(() => import('@/pages/course-exercise/index.ts')),
            },
            {
              path: 'hsk/:level/lessons/:lesson/play/:step',
              lazy: page(() => import('@/pages/course-lesson-run/index.ts')),
            },
            {
              path: 'hsk/:level/lessons/:lesson/write/:part',
              lazy: page(copybook, 'CourseCopybookScreen'),
            },
            {
              path: 'hsk/:level/lessons/:lesson/quiz/:part/:exercise',
              lazy: page(() => import('@/pages/course-quiz/index.ts')),
            },

            { path: 'hsk/:level/journey', element: <JourneyTab /> },
            {
              path: 'hsk/:level/journey/practice/:lesson/:part',
              lazy: page(journey, 'JourneyPracticePage'),
            },
            {
              path: 'hsk/:level/journey/checkpoint/:lesson',
              lazy: page(journey, 'JourneyCheckpointPage'),
            },
            {
              path: 'hsk/:level/journey/review',
              lazy: page(journey, 'JourneyReviewPage'),
            },

            { path: 'hsk/:level/:lesson', element: <OldTopic /> },
            { path: 'hsk/:level/:lesson/:exercise', element: <OldTopic /> },
            { path: '*', element: <Navigate to="/" replace /> },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
