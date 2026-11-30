import type { WordWritingMode } from '@/entities/word-writing/model/wordWriting.ts';
import { t } from '@/shared/i18n/en.ts';

// The word built so far, a dot per repetition and (in a story) the characters written.
export default function WordWritingProgress({
  chars,
  pass,
  character,
  total,
  done,
  mode,
}: {
  chars: readonly string[];
  pass: number;
  character: number;
  total: number;
  done: boolean;
  mode: WordWritingMode;
}) {
  return (
    <div className="quiz-write-status">
      <div className={'quiz-built' + (done ? ' right' : '')}>
        {chars.map((c, index) => (
          <span
            key={index}
            lang="zh-Hans"
            className={index === character && !done ? 'current' : ''}
          >
            {done || index < character ? c : ''}
          </span>
        ))}
      </div>
      <span className="quiz-passes" role="status">
        {Array.from({ length: total }, (_, index) => (
          <i
            key={index}
            aria-hidden
            className={index < pass ? 'done' : index === pass ? 'now' : ''}
          />
        ))}
        <span>{t.wordWritingProgress(pass, total)}</span>
      </span>
      {mode === 'reading' && chars.length > 1 && (
        <span className="quiz-character-progress">
          {t.wordWritingCharacters(
            pass * chars.length + character,
            total * chars.length,
          )}
        </span>
      )}
    </div>
  );
}
