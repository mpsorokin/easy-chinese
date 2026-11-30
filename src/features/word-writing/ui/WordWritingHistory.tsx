import { writingOutlines } from '@/entities/word-writing/model/wordWriting.ts';
import type { WordWritingJournal } from '@/entities/word-writing/model/wordWriting.ts';
import { stars, t } from '@/shared/i18n/en.ts';

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

// Past series of a word, newest first: their stars, or how far an unfinished one got.
export default function WordWritingHistory({
  journal,
}: {
  journal: WordWritingJournal | undefined;
}) {
  const history =
    journal?.attempts
      .filter(
        (attempt) => attempt.passes.length || attempt.abandonedAt !== undefined,
      )
      .reverse() ?? [];
  if (history.length === 0) return null;
  return (
    <details className="word-writing-history">
      <summary>{t.wordWritingHistory}</summary>
      <ul>
        {history.map((attempt) => {
          const at = attempt.completedAt ?? attempt.startedAt;
          return (
            <li key={attempt.id}>
              <time dateTime={new Date(at).toISOString()}>
                {dateFormat.format(at)}
              </time>
              {attempt.grade ? (
                <span aria-label={t.wordWritingStars(attempt.grade)}>
                  {stars(attempt.grade)}
                </span>
              ) : (
                t.wordWritingProgress(
                  attempt.passes.length,
                  writingOutlines(attempt.mode).length,
                )
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
