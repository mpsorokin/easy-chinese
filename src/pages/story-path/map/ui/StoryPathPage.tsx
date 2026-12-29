import { Link, useSearchParams } from 'react-router';
import {
  chapterView,
  pathChapters,
  pathSummary,
  Seal,
  useStoryPath,
  type ChapterView,
} from '@/entities/story-path/index.ts';
import { readingStory, storyCover, storyPath } from '@/entities/story/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  pathChapterPath,
  pathStepPath,
  STORY_PATH_STORIES,
  storyPathPath,
  storyPathStoriesPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { ChapterMap, PathBanner } from '@/widgets/story-path-map/index.ts';
import '@/pages/story-path/map/ui/storyPath.css';

// The whole of Story Path: the map of its chapters, or the list of their stories.
export default function StoryPathPage() {
  const path = useStoryPath();
  const [params] = useSearchParams();
  const stories = params.get('view') === STORY_PATH_STORIES;
  const views = pathChapters.map((chapter) => chapterView(chapter, path));
  const { current, to, seals, chapters, stepsDone, steps } = pathSummary(path);

  return (
    <main className="app page-frame path-page">
      <PageToolbar back={{ to: '/', children: t.homeLabel }} />
      <PathBanner>
        <div>
          <h1>{t.storyPath.title}</h1>
          <p>{t.storyPath.description}</p>
        </div>
        <div className="path-total">
          <span>
            <b>{t.storyPath.totalExercises(stepsDone, steps)}</b>
            <b>{t.storyPath.seals(seals, chapters)}</b>
          </span>
          <Meter value={stepsDone} max={steps} />
        </div>
        <ul className="path-shelf" role="list">
          {views.map(({ chapter, sealedAt }) => (
            <li key={chapter.id}>
              <Seal char={chapter.seal} earned={sealedAt !== undefined} />
            </li>
          ))}
        </ul>
        {current ? (
          <Link className="btn primary path-continue" to={to}>
            <span>
              {current.state === 'new'
                ? t.storyPath.start
                : t.storyPath.continue}
              <small>
                {t.storyPath.chapterName(
                  current.chapter.lesson,
                  current.chapter.title,
                )}
              </small>
            </span>
            <WriteIcon name="arrow" />
          </Link>
        ) : (
          <p className="path-all-sealed">{t.storyPath.allSealed}</p>
        )}
      </PathBanner>

      <nav className="path-views" aria-label={t.storyPath.views}>
        <Link
          to={storyPathPath}
          replace
          aria-current={stories ? undefined : 'page'}
        >
          {t.storyPath.chapters}
        </Link>
        <Link
          to={storyPathStoriesPath}
          replace
          aria-current={stories ? 'page' : undefined}
        >
          {t.storyPath.stories}
        </Link>
      </nav>

      {stories ? (
        <StoryList views={views} />
      ) : (
        <ChapterMap views={views} current={current?.chapter.id} />
      )}
    </main>
  );
}

function StoryList({ views }: { views: readonly ChapterView[] }) {
  return (
    <ul className="path-stories" role="list">
      {views.flatMap((view) => {
        const { chapter, steps, sealedAt } = view;
        return ([chapter.main, chapter.final] as const).flatMap((part) => {
          const story = readingStory(part.story);
          if (!story) return [];
          // The steps that work with this story.
          const own = chapter.steps.filter(({ kind }) =>
            part === chapter.final
              ? kind === 'scene' || kind === 'challenge'
              : kind === 'connection' || kind === 'plot' || kind === 'role',
          );
          const done = own.filter(({ id }) =>
            steps.some(
              (step) =>
                step.id === id &&
                (step.state === 'done' || step.state === 'review'),
            ),
          ).length;
          // The exercise to go on with; one that is still locked opens from the chapter.
          const open = own.filter(({ id }) =>
            steps.some((step) => step.id === id && step.state !== 'locked'),
          );
          const exercise =
            open.find(({ id }) =>
              steps.some((step) => step.id === id && step.state === 'current'),
            ) ?? open[0];
          return [
            <li key={`${chapter.id}-${story.id}`}>
              <Link className="path-story" to={storyPath(story)}>
                <img
                  src={storyCover(story.id)}
                  alt=""
                  width={96}
                  height={96}
                  loading="lazy"
                  decoding="async"
                />
                <span className="path-story-copy">
                  <span>
                    {t.storyPath.lesson(chapter.lesson)} ·{' '}
                    {part === chapter.main
                      ? t.storyPath.mainStory
                      : t.storyPath.finalStory}
                  </span>
                  <strong lang="zh-Hans">{story.titleZh}</strong>
                  <span>{story.titleEn}</span>
                  <Meter value={done} max={own.length} />
                  <span>{t.storyPath.exercises(done, own.length)}</span>
                </span>
                {sealedAt === undefined ? (
                  <WriteIcon name="chevron" />
                ) : (
                  <Seal char={chapter.seal} earned />
                )}
              </Link>
              <Link
                className="path-story-exercise"
                to={
                  exercise
                    ? pathStepPath(chapter.id, exercise.id)
                    : pathChapterPath(chapter.id)
                }
              >
                <span>
                  {exercise
                    ? t.storyPath.exercise(exercise.title)
                    : t.storyPath.toChapter(chapter.title)}
                </span>
                <WriteIcon name="arrow" />
              </Link>
            </li>,
          ];
        });
      })}
    </ul>
  );
}
