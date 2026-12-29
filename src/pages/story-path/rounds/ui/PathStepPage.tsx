import { Suspense, use, useEffect, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router';
import {
  chapterView,
  linesIn,
  loadChapterTasks,
  pathChapter,
  reviewQueue,
  storyPartOf,
  useStoryPath,
  type PathChapter,
  type PathStep,
} from '@/entities/story-path/index.ts';
import {
  loadStoryLines,
  readingStory,
  storyCover,
} from '@/entities/story/index.ts';
import {
  lineRangesLabel,
  openStep,
  stepStoryPath,
  useReadingPlace,
} from '@/features/story-path/index.ts';
import {
  pathChapterPath,
  pathResultPath,
  pathStepPath,
  storyPathPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { isRecord } from '@/shared/lib/index.ts';
import { useFocusOnMount, WriteIcon } from '@/shared/ui/index.ts';
import { QuizHeader } from '@/widgets/quiz/index.ts';
import {
  isRoundOpen,
  openStepRound,
} from '@/pages/story-path/rounds/model/openRound.ts';
import TaskRound, {
  type RoundOutcomes,
} from '@/pages/story-path/rounds/ui/TaskRound.tsx';
import '@/pages/story-path/rounds/ui/pathRound.css';
import '@/shared/ui/quiz.css';

// '/story-path/lesson-11/plot': one step of a chapter. A step that is still locked leads
// back to the road.
export default function PathStepPage() {
  const params = useParams();
  const path = useStoryPath();
  const chapter = pathChapter(params.chapter);
  if (!chapter) return <Navigate to={storyPathPath} replace />;
  const step = chapter.steps.find(({ id }) => id === params.step);
  const state = chapterView(chapter, path).steps.find(
    ({ id }) => id === step?.id,
  )?.state;
  if (!step || state === 'locked')
    return <Navigate to={pathChapterPath(chapter.id)} replace />;
  return (
    <Suspense fallback={null}>
      <Step key={`${chapter.id}/${step.id}`} chapter={chapter} step={step} />
    </Suspense>
  );
}

const outcomesOf = (state: unknown): RoundOutcomes | undefined =>
  isRecord(state) && isRecord(state.outcomes)
    ? (state.outcomes as RoundOutcomes)
    : undefined;

function Step({ chapter, step }: { chapter: PathChapter; step: PathStep }) {
  const all = use(loadChapterTasks(chapter.id));
  const navigate = useNavigate();
  const index = chapter.steps.indexOf(step);
  // The questions about a story come after reading it.
  const reads = step.kind === 'plot' || step.kind === 'scene';
  const usesStory = reads || step.kind === 'connection' || step.kind === 'role';
  const tasks = all[step.id] ?? [];
  const [open] = useState(() => openStepRound(chapter.id, step.id, tasks));
  const [started, setStarted] = useState(
    () => !reads || !open.waiting.length || isRoundOpen(open.round),
  );
  // Kept with the page's place in history, so a reload shows the result, not a new round.
  const result = outcomesOf(useLocation().state);

  useEffect(() => openStep(chapter, step.id), [chapter, step.id]);

  return (
    <main className="app page-frame quiz-page path-step-page">
      <QuizHeader
        back={pathChapterPath(chapter.id)}
        exitLabel={t.storyPath.backToChapter}
        title={step.title}
        subtitle={
          <p className="path-kicker">
            {t.storyPath.lesson(chapter.lesson)} ·{' '}
            {t.storyPath.stepOf(index + 1, chapter.steps.length)} ·{' '}
            {t.storyPath.kinds[step.kind]}
          </p>
        }
      />
      {!tasks.length ? (
        <p>{t.storyPath.empty}</p>
      ) : result ? (
        <StepDone chapter={chapter} index={index} outcomes={result} />
      ) : !started ? (
        <ReadFirst
          chapter={chapter}
          step={step}
          onStart={() => setStarted(true)}
        />
      ) : (
        <>
          <TaskRound
            open={open}
            chapter={chapter}
            all={all}
            step={step.id}
            onDone={(outcomes, sealed) => {
              if (sealed)
                void navigate(pathResultPath(chapter.id), {
                  replace: true,
                  state: { sealed: true },
                });
              else void navigate('.', { replace: true, state: { outcomes } });
            }}
          />
          {usesStory && (
            <Link
              className="path-story-link"
              to={stepStoryPath(chapter, step, true)}
            >
              <WriteIcon name="book" /> {t.storyPath.backToStory}
            </Link>
          )}
        </>
      )}
    </main>
  );
}

// Before the questions: the story itself, in the reader of the Reading section. A beginner can
// read only the lines the questions are about, or the whole of it.
function ReadFirst({
  chapter,
  step,
  onStart,
}: {
  chapter: PathChapter;
  step: PathStep;
  onStart: () => void;
}) {
  const part = storyPartOf(chapter, step.kind);
  const story = readingStory(part.story);
  const line = useReadingPlace(part.story);
  const total = use(loadStoryLines(part.story)).length;
  const lines = lineRangesLabel(part.lines);
  if (!story) return null;
  return (
    <section className="path-read" aria-labelledby="path-read-title">
      <img
        src={storyCover(story.id)}
        alt=""
        width={280}
        height={200}
        decoding="async"
      />
      <div>
        <p lang="zh-Hans" className="path-read-zh">
          {story.titleZh}
        </p>
        <p>{story.titleEn}</p>
      </div>
      <h2 id="path-read-title">{t.storyPath.readFirst}</h2>
      <ul className="path-routes" role="list">
        <li>
          <h3>{t.storyPath.shortReading}</h3>
          <p>{t.storyPath.shortReadingHint(linesIn(part.lines), total)}</p>
          <Link className="btn primary" to={stepStoryPath(chapter, step, true)}>
            <WriteIcon name="book" /> {t.storyPath.readLines(lines)}
          </Link>
        </li>
        <li>
          <h3>{t.storyPath.fullReading}</h3>
          <p>{t.storyPath.fullReadingHint(total)}</p>
          <Link className="btn" to={stepStoryPath(chapter, step, false)}>
            {line ? t.storyPath.readOn(line + 1) : t.storyPath.readStory}
          </Link>
        </li>
      </ul>
      <div className="path-actions">
        <button type="button" className="btn" onClick={onStart}>
          {t.storyPath.startQuestions} <WriteIcon name="arrow" />
        </button>
      </div>
    </section>
  );
}

function StepDone({
  chapter,
  index,
  outcomes,
}: {
  chapter: PathChapter;
  index: number;
  outcomes: RoundOutcomes;
}) {
  const focus = useFocusOnMount<HTMLHeadingElement>();
  const values = Object.values(outcomes);
  const right = values.filter((outcome) => outcome === 'right').length;
  const helped = values.filter((outcome) => outcome === 'helped').length;
  const queue = reviewQueue(useStoryPath()[chapter.id]);
  const missed = queue.filter((task) => outcomes[task] === 'wrong').length;
  const next = chapter.steps[index + 1];
  return (
    <section className="path-done">
      <span className={missed ? 'path-done-mark hard' : 'path-done-mark'}>
        <WriteIcon name={missed ? 'restart' : 'check'} strokeWidth={2.6} />
      </span>
      <h2 ref={focus} tabIndex={-1}>
        {t.storyPath.stepDone}
      </h2>
      <p>
        <b>{t.storyPath.results(right, values.length)}</b>
      </p>
      {missed > 0 && <p>{t.storyPath.toRepeat(missed)}</p>}
      {helped > 0 && <p>{t.storyPath.toStrengthen(helped)}</p>}
      {right === values.length && <p>{t.storyPath.allRight}</p>}
      <div className="path-actions">
        {next ? (
          <Link className="btn primary" to={pathStepPath(chapter.id, next.id)}>
            {t.storyPath.nextStep} <WriteIcon name="arrow" />
          </Link>
        ) : (
          <Link className="btn primary" to={pathResultPath(chapter.id)}>
            {t.storyPath.seeResult} <WriteIcon name="arrow" />
          </Link>
        )}
        <Link className="btn" to={pathChapterPath(chapter.id)}>
          {t.storyPath.backToChapter}
        </Link>
      </div>
    </section>
  );
}
