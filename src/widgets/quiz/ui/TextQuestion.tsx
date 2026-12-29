import { useEffect, useId, useRef, useState } from 'react';
import {
  checkAnswer,
  type TextQuestion as Question,
} from '@/entities/exercise/index.ts';
import type { QuizReview } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import Prompt from '@/widgets/quiz/ui/Prompt.tsx';
import { useAutoplay } from '@/widgets/quiz/ui/useAutoplay.ts';
import '@/widgets/quiz/ui/text.css';

// Type the answer in Chinese. One that is not on the list of right answers may still be right:
// outside an exam the learner compares it with the model answer and decides.
export default function TextQuestion({
  q,
  answered,
  exam,
  review: saved,
  given: answer = '',
  onReview,
  onAnswer,
}: {
  q: Question;
  answered: boolean;
  exam: boolean;
  // The comparison with the model answer that was open when the page was left.
  review?: QuizReview;
  given?: string; // the answer, when the round is opened again on it
  onReview?: (review: QuizReview) => void;
  // `next`: the question has shown its own feedback, so the round moves on at once.
  onAnswer: (right: boolean, given: string, next?: true) => void;
}) {
  const [text, setText] = useState(saved?.given ?? answer);
  const [clue, setClue] = useState(false);
  const [review, setReview] = useState(saved);
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const given = text.trim();
  const done = answered || review !== undefined;

  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (review) continueButton.current?.focus({ preventScroll: true });
  }, [review]);

  useAutoplay(q.listen && !done ? q.audio?.text : undefined);

  const compare = (next: QuizReview) => {
    setReview(next);
    onReview?.(next);
  };
  const check = () => {
    if (done || !given) return;
    const right = checkAnswer(q, given) === 'right';
    if (exam || right) onAnswer(right, given);
    else compare({ given });
  };

  return (
    <>
      <Prompt
        text={q.source ?? q.prompt}
        hint={q.source && q.prompt}
        small
        lang={q.source || q.listen ? 'zh-Hans' : undefined}
        label={q.label}
        audio={q.audio}
        answered={done}
        listen={q.listen}
      />
      <form
        className="quiz-text"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <label className="visually-hidden" htmlFor={id}>
          {t.quizText.input}
        </label>
        <input
          id={id}
          ref={input}
          className={answered ? 'right' : review ? 'wrong' : undefined}
          lang="zh-Hans"
          value={text}
          readOnly={done}
          placeholder={t.quizText.placeholder}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="done"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // Enter that chooses a word in the pinyin keyboard is not an answer. Safari
            // ends the composition first and tells only by the key code.
            if (
              event.key === 'Enter' &&
              (event.nativeEvent.isComposing || event.keyCode === 229)
            )
              event.preventDefault();
          }}
        />
        {!done && (
          <div className="quiz-text-actions">
            <button type="submit" className="btn primary" disabled={!given}>
              {t.quizText.check}
            </button>
            {!exam && q.clue && !clue && (
              <button
                type="button"
                className="btn"
                onClick={() => setClue(true)}
              >
                <WriteIcon name="hint" />
                {t.quizText.clue}
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={() =>
                exam ? onAnswer(false, given) : compare({ given, shown: true })
              }
            >
              {exam ? t.quizText.skip : t.quizText.show}
            </button>
          </div>
        )}
      </form>
      {clue && !done && (
        <p className="quiz-text-clue" role="status">
          {q.clue}
        </p>
      )}
      {review && !answered && (
        <div className="quiz-text-review">
          <div role="status">
            <b>
              {!review.shown && checkAnswer(q, review.given) === 'order'
                ? t.quizText.order
                : t.quizText.different}
            </b>
            <span className="quiz-text-model" lang="zh-Hans">
              {q.answer}
            </span>
            <span className="quiz-text-reveal">
              {q.reveal.replace(`${q.answer} · `, '')}
            </span>
            {q.explanation && <p>{q.explanation}</p>}
          </div>
          <div className="quiz-text-actions">
            <button
              ref={continueButton}
              type="button"
              className="btn primary"
              onClick={() => onAnswer(false, given, true)}
            >
              {t.nextArrow}
            </button>
            {given && !review.shown && (
              <button
                type="button"
                className="btn"
                onClick={() => onAnswer(true, given, true)}
              >
                <WriteIcon name="check" />
                {t.quizText.alsoRight}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
