import { Link, Navigate, useParams } from 'react-router';
import {
  chapterView,
  continueChapterPath,
  pathChapter,
  Seal,
  useStoryPath,
  type StoryPart,
} from '@/entities/story-path/index.ts';
import { readingStory, storyCover, storyPath } from '@/entities/story/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import {
  classPath,
  pathPracticePath,
  pathResultPath,
  pathReviewPath,
  storyPathPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { PathBanner, StepMap } from '@/widgets/story-path-map/index.ts';
import '@/pages/story-path/chapter/ui/pathChapter.css';

// One chapter: its goal, its two stories, the lesson behind it and the road of its steps.
export default function PathChapterPage() {
  const { chapter: id } = useParams();
  const path = useStoryPath();
  const chapter = pathChapter(id);
  if (!chapter) return <Navigate to={storyPathPath} replace />;

  const view = chapterView(chapter, path);
  const { done, total, review, helped, next, completed, sealedAt } = view;
  const sealed = sealedAt !== undefined;

  return (
    <main className="app page-frame path-page">
      <PageToolbar
        back={{ to: storyPathPath, children: t.storyPath.backToMap }}
      />
      <PathBanner className="path-chapter-head">
        <div>
          <p className="path-kicker">
            {t.storyPath.lesson(chapter.lesson)}
            <span lang="zh-Hans">{chapter.phrases}</span>
          </p>
          <h1>{chapter.title}</h1>
          <p>{chapter.goal}</p>
        </div>
        <div className="path-total">
          <span>
            <b>{t.storyPath.exercises(done, total)}</b>
          </span>
          <Meter value={done} max={total} />
        </div>
        <div className="path-actions">
          {next !== undefined && (
            <Link className="btn primary" to={continueChapterPath(view)}>
              {done || view.state !== 'new'
                ? t.storyPath.continue
                : t.storyPath.start}
              <WriteIcon name="arrow" />
            </Link>
          )}
          {review > 0 && (
            <Link className="btn path-review" to={pathReviewPath(chapter.id)}>
              <WriteIcon name="restart" />
              {t.storyPath.review(review)}
            </Link>
          )}
          {helped > 0 && (
            <Link className="btn" to={pathPracticePath(chapter.id)}>
              <WriteIcon name="hint" />
              {t.storyPath.practise(helped)}
            </Link>
          )}
          <Link className="btn" to={classPath(chapter.lesson)}>
            <WriteIcon name="chalkboard" />
            {t.storyPath.notes}
          </Link>
        </div>
      </PathBanner>

      <section className="path-two-stories" aria-label={t.storyPath.storiesOf}>
        <StoryLink part={chapter.main} label={t.storyPath.mainStory} />
        <StoryLink part={chapter.final} label={t.storyPath.finalStory} />
      </section>

      <StepMap
        view={view}
        finish={
          completed ? (
            <Link className="path-goal" to={pathResultPath(chapter.id)}>
              <Seal char={chapter.seal} earned={sealed} size="large" />
              <span>
                <strong>{t.storyPath.chapterDone}</strong>
                {sealed ? t.storyPath.seeResult : t.storyPath.sealHint}
              </span>
            </Link>
          ) : (
            <div className="path-goal">
              <Seal char={chapter.seal} earned={sealed} size="large" />
              <span>{t.storyPath.sealSteps}</span>
            </div>
          )
        }
      />
    </main>
  );
}

function StoryLink({ part, label }: { part: StoryPart; label: string }) {
  const story = readingStory(part.story);
  if (!story) return null;
  return (
    <Link to={storyPath(story)}>
      <img
        src={storyCover(story.id)}
        alt=""
        width={96}
        height={96}
        decoding="async"
      />
      <span>
        <small>{label}</small>
        <strong lang="zh-Hans">{story.titleZh}</strong>
        <span>{story.titleEn}</span>
      </span>
    </Link>
  );
}
