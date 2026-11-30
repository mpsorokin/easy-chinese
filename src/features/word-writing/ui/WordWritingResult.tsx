import { wordWritingScore } from '@/entities/word-writing/model/wordWriting.ts';
import type { WordWritingAttempt } from '@/entities/word-writing/model/wordWriting.ts';
import { stars, t } from '@/shared/i18n/en.ts';

// A finished series: its stars (an ungraded story series just says it is complete) and score.
export default function WordWritingResult({
  attempt,
}: {
  attempt: WordWritingAttempt;
}) {
  const score = wordWritingScore(attempt);
  return (
    <div className="word-writing-result">
      {attempt.grade ? (
        <div
          className="quiz-result-stars"
          aria-label={t.wordWritingStars(attempt.grade)}
        >
          {stars(attempt.grade)}
        </div>
      ) : (
        <strong>{t.wordWritingFinished}</strong>
      )}
      <p>
        {t.wordWritingScore(
          score.clean,
          score.independentTotal,
          score.mistakes,
        )}
      </p>
    </div>
  );
}
