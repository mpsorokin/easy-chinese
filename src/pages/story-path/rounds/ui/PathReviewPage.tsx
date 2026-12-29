import { Suspense, use, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import {
  chapterView,
  loadChapterTasks,
  pathChapter,
  useStoryPath,
  type PathChapter,
} from '@/entities/story-path/index.ts';
import {
  pathChapterPath,
  pathResultPath,
  storyPathPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { useFocusOnMount, WriteIcon } from '@/shared/ui/index.ts';
import { QuizHeader } from '@/widgets/quiz/index.ts';
import {
  isRoundOpen,
  openReviewRound,
  type ReviewKind,
} from '@/pages/story-path/rounds/model/openRound.ts';
import TaskRound from '@/pages/story-path/rounds/ui/TaskRound.tsx';
import '@/pages/story-path/rounds/ui/pathRound.css';
import '@/shared/ui/quiz.css';

// Only the tasks of a chapter that did not work out. A right answer takes one off the list,
// and the last one of a completed chapter earns the seal.
export const PathReviewPage = () => <ReviewPage kind="review" />;

// The tasks that worked out only with help, once more without it. The seal does not wait for
// them.
export const PathPracticePage = () => <ReviewPage kind="practice" />;

function ReviewPage({ kind }: { kind: ReviewKind }) {
  const chapter = pathChapter(useParams().chapter);
  if (!chapter) return <Navigate to={storyPathPath} replace />;
  return (
    <Suspense fallback={null}>
      <Review key={`${chapter.id}/${kind}`} chapter={chapter} kind={kind} />
    </Suspense>
  );
}

function Review({ chapter, kind }: { chapter: PathChapter; kind: ReviewKind }) {
  const all = use(loadChapterTasks(chapter.id));
  const navigate = useNavigate();
  const [open] = useState(() =>
    openReviewRound(kind, chapter.id, Object.values(all).flat()),
  );
  const [begun] = useState(() => isRoundOpen(open.round));
  const [done, setDone] = useState(false);

  if (!open.waiting.length && !begun)
    return <Navigate to={pathChapterPath(chapter.id)} replace />;

  return (
    <main className="app page-frame quiz-page path-step-page">
      <QuizHeader
        back={pathChapterPath(chapter.id)}
        exitLabel={t.storyPath.backToChapter}
        title={t.storyPath.reviews[kind].title}
        subtitle={
          <p className="path-kicker">
            {t.storyPath.chapterName(chapter.lesson, chapter.title)}
          </p>
        }
      />
      {done ? (
        <ReviewDone chapter={chapter} kind={kind} />
      ) : (
        <TaskRound
          open={open}
          chapter={chapter}
          all={all}
          onDone={(_, sealed) => {
            if (sealed)
              void navigate(pathResultPath(chapter.id), {
                replace: true,
                state: { sealed: true },
              });
            else setDone(true);
          }}
        />
      )}
    </main>
  );
}

function ReviewDone({
  chapter,
  kind,
}: {
  chapter: PathChapter;
  kind: ReviewKind;
}) {
  const focus = useFocusOnMount<HTMLHeadingElement>();
  const { review, helped } = chapterView(chapter, useStoryPath());
  const left = kind === 'review' ? review : helped;
  const text = t.storyPath.reviews[kind];
  return (
    <section className="path-done">
      <span className={left ? 'path-done-mark hard' : 'path-done-mark'}>
        <WriteIcon name={left ? 'restart' : 'check'} strokeWidth={2.6} />
      </span>
      <h2 ref={focus} tabIndex={-1}>
        {text.done}
      </h2>
      <p>{left ? text.left(left) : text.clear}</p>
      <div className="path-actions">
        <Link className="btn primary" to={pathChapterPath(chapter.id)}>
          {t.storyPath.backToChapter}
        </Link>
      </div>
    </section>
  );
}
