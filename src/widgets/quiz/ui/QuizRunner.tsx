import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { OPTIONS, type Question } from '@/entities/exercise/index.ts';
import {
  quizGrade,
  quizStars,
  type Grade,
  type RoundResult,
  type QuizAnswer,
  type QuizReview,
} from '@/entities/practice/index.ts';
import type { SpeechFailure } from '@/shared/lib/index.ts';
import { Meter, WriteIcon } from '@/shared/ui/index.ts';
import { t } from '@/shared/i18n/index.ts';
import TextQuestion from '@/widgets/quiz/ui/TextQuestion.tsx';
import ChoiceQuestion from '@/widgets/quiz/ui/ChoiceQuestion.tsx';
import BuildQuestion from '@/widgets/quiz/ui/BuildQuestion.tsx';
import '@/shared/ui/quiz.css';

// Handwriting (hanzi-writer) loads only when a round has a word to write.
const WriteWordQuestion = lazy(
  () => import('@/widgets/quiz/ui/WriteWordQuestion.tsx'),
);

// By default a right answer moves on after this delay.
export const AUTO_NEXT_MS = 700;
export const SKIP_REVEAL_MS = 4_000;

type Answer = QuizAnswer;

// Runs a list of questions one by one, then hands off to the result screen.
// onAnswer is called for every answer; onFinish once, when the last question is answered,
// with the grade (1 to 3), the stars and the right answers out of all.
// The parent shows the results only after the learner leaves the final answer.
export default function QuizRunner({
  questions,
  heading,
  roundId,
  initialAnswers = [],
  pendingReveal,
  review,
  onReview,
  draft,
  onDraft,
  onSilent,
  onProgress,
  onFinish,
  onAnswer,
  manualNext = false,
  canAddToMistakes = false,
  readUnheard,
  exam = false,
  onRevealComplete,
  onComplete,
}: {
  questions: Question[];
  heading?: ReactNode;
  roundId?: string;
  initialAnswers?: Answer[];
  pendingReveal?: true;
  // A typed answer being compared with the model one when the page was left.
  review?: QuizReview;
  onReview?: (review: QuizReview) => void;
  // The tiles placed so far in the question the round opens at, and every change of them.
  draft?: readonly number[] | undefined;
  onDraft?: (picked: number[]) => void;
  // The word of a "listen" question could not be played, by itself or after a tap. The
  // parent may put another question in its place.
  onSilent?: (failure: SpeechFailure, tapped: boolean) => void;
  // `pending`: the feedback on the last answer stays until the learner leaves it.
  onProgress?: (answers: Answer[], pending: boolean) => void;
  onFinish?: (grade: Grade, stars: number, result: RoundResult) => void;
  onAnswer?: (
    q: Question,
    outcome: 'right' | 'wrong' | 'skipped',
    index: number,
  ) => void;
  manualNext?: boolean;
  canAddToMistakes?: boolean;
  // For a round without a way to skip: a listening question that cannot be played is read.
  readUnheard?: boolean;
  // No hints and no word on the answers until the end.
  exam?: boolean;
  onRevealComplete?: (answers: Answer[]) => void;
  // Called once past the last question. The parent may
  // insert questions after the current one from onAnswer (a retry): answers stay aligned.
  onComplete?: () => void;
}) {
  const [i, setI] = useState(initialAnswers.length - (pendingReveal ? 1 : 0));
  const [first] = useState(i); // where the round was opened: `review` is of that question
  const submitted = useRef(initialAnswers.length);
  const advanced = useRef(-1);
  const [answers, setAnswers] = useState<Answer[]>(initialAnswers);
  const q = questions[i];
  const answered = answers.length > i;
  const current = answers[i];
  // Whether the feedback on an answer waits for Next, or for the longer look at a skipped one.
  const waits = ({ right, skipped }: Pick<Answer, 'right' | 'skipped'>) =>
    skipped || manualNext || !right;

  // `next`: the answer needs no feedback here.
  const answer = (
    right: boolean,
    {
      skipped,
      given,
      picked,
      next: move,
    }: Partial<Answer> & { next?: true } = {},
  ) => {
    if (!q || submitted.current > i) return;
    submitted.current = i + 1;
    // A write question has its own Next button: skip the feedback row.
    const silent = q.kind === 'write' || exam || move === true;
    const pending = !silent && waits({ right, skipped });
    const next: Answer[] = [
      ...answers,
      {
        right,
        reveal: q.reveal,
        ...(skipped && { skipped }),
        ...(given && { given }),
        ...(pending && picked && { picked }),
        ...('explanation' in q && q.explanation && { note: q.explanation }),
      },
    ];
    setAnswers(next);
    onAnswer?.(q, skipped ? 'skipped' : right ? 'right' : 'wrong', i);
    onProgress?.(next, pending);
    if (next.length === questions.length) {
      const right = next.filter((a) => a.right).length;
      onFinish?.(quizGrade(right, next.length), quizStars(right, next.length), {
        right,
        total: next.length,
      });
    }
    if (silent) setI(next.length);
  };
  const leftOpen =
    current !== undefined &&
    waits(current) &&
    (current.skipped || answers.length < questions.length);
  const goNext = useCallback(() => {
    if (advanced.current >= i) return;
    advanced.current = i;
    if (leftOpen) onRevealComplete?.(answers);
    setI(i + 1);
  }, [i, leftOpen, onRevealComplete, answers]);

  // A new question replaces the controls that had focus (the answered option is gone),
  // which would drop keyboard and screen-reader focus to the page: keep it in the quiz.
  const root = useRef<HTMLDivElement>(null);
  const firstStep = useRef(i);
  useEffect(() => {
    if (i === firstStep.current) return;
    const focused = document.activeElement;
    if (!focused || focused === document.body)
      root.current?.focus({ preventScroll: true });
  }, [i]);

  useEffect(() => {
    if (!current?.skipped && (manualNext || !current?.right)) return;
    const id = setTimeout(
      goNext,
      current?.skipped ? SKIP_REVEAL_MS : AUTO_NEXT_MS,
    );
    return () => clearTimeout(id);
  }, [current, manualNext, goNext]);

  const completed = useRef(false);
  useLayoutEffect(() => {
    if (q || !onComplete || completed.current) return;
    completed.current = true;
    onComplete();
  }, [q, onComplete]);

  if (!q) return null;
  const listening =
    q.kind === 'choice' && q.mode === 'listenOnly' ? q : undefined;

  return (
    <div
      className={q.kind === 'choice' ? 'quiz quiz-choice' : 'quiz'}
      ref={root}
      tabIndex={-1}
    >
      <div className="quiz-top">
        {heading}
        <Meter value={i + 1} max={questions.length} />
        <span>{t.stepOfTotal(i + 1, questions.length)}</span>
      </div>

      {q.kind === 'choice' ? (
        <ChoiceQuestion
          key={i}
          q={q}
          answered={answered}
          readUnheard={readUnheard}
          chosen={current?.picked}
          onSilent={onSilent}
          onAnswer={(right, picked) => answer(right, { picked })}
        />
      ) : q.kind === 'build' ? (
        <BuildQuestion
          key={i}
          q={q}
          chosen={current?.picked ?? (i === first ? draft : undefined)}
          onDraft={onDraft}
          onAnswer={(right, picked) => answer(right, { picked })}
        />
      ) : q.kind === 'text' ? (
        <TextQuestion
          key={i}
          q={q}
          answered={answered}
          exam={exam}
          review={i === first && !answered ? review : undefined}
          given={current?.given}
          onReview={onReview}
          onAnswer={(right, given, next) =>
            answer(right, { given, ...(next && { next }) })
          }
        />
      ) : (
        <Suspense fallback={null}>
          <WriteWordQuestion
            key={i}
            q={q}
            round={roundId ? `${roundId}:${i}` : undefined}
            mode={q.mode}
            onAnswer={(right) => answer(right)}
          />
        </Suspense>
      )}

      {canAddToMistakes &&
        q.kind === 'choice' &&
        q.options.length === OPTIONS &&
        !current && (
          <button
            type="button"
            className="btn quiz-add-mistakes"
            onClick={() => answer(false, { skipped: true })}
          >
            <WriteIcon name="bookmark-plus" />
            {t.classAddToMistakes}
          </button>
        )}

      <div
        className={
          'quiz-feedback' +
          (current
            ? current.skipped
              ? ' skipped'
              : current.right
                ? ' ok'
                : ' err'
            : '')
        }
        role="status"
      >
        {current && (
          <>
            <b>
              {current.skipped
                ? t.classAddedToMistakes
                : current.right
                  ? t.quizRight
                  : t.quizWrong}
            </b>
            {listening ? (
              <span className="quiz-listening-reveal">
                <strong lang="zh-Hans">{listening.prompt}</strong>
                {listening.hint && (
                  <span lang="zh-Latn-pinyin">{listening.hint}</span>
                )}
                <span lang="en">{listening.options[listening.answer]}</span>
              </span>
            ) : (
              <span>{current.reveal}</span>
            )}
            {current.note && <span className="quiz-note">{current.note}</span>}
          </>
        )}
      </div>

      {current && (manualNext || !current.right) && (
        <button
          className="btn primary"
          // Enter checks a typed answer, then moves on.
          autoFocus={q.kind === 'text'}
          onClick={goNext}
        >
          {t.nextArrow}
        </button>
      )}
    </div>
  );
}
