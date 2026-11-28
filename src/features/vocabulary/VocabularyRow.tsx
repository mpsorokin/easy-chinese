import { Link } from 'react-router';
import type { Grade } from '@/domain/grading.ts';
import { TOP_BOX } from '@/domain/srs.ts';
import type { HskWord } from '@/domain/types.ts';
import {
  WORD_WRITING_OUTLINES,
  activeWriting,
  bestWritingGrade,
  writingStatus,
} from '@/domain/wordWriting.ts';
import type { WordWritingJournal } from '@/domain/wordWriting.ts';
import type { WordPractice } from '@/features/stats/stats.ts';
import WordStatusControl from '@/features/vocabulary/WordStatusControl.tsx';
import type { WordStatus } from '@/features/vocabulary/vocabularyStore.ts';
import { t } from '@/shared/i18n/en.ts';
import { vocabularyWritingPath } from '@/shared/paths.ts';
import WriteIcon from '@/shared/ui/WriteIcon.tsx';

// Writing stars and quiz memory of a word.
function PracticeBadges({
  grade,
  label,
  box,
}: {
  grade: Grade | undefined;
  label: string;
  box: number | undefined;
}) {
  return (
    <span className="vocabulary-practice">
      <span
        className="vocabulary-written"
        data-written={grade ? 'true' : undefined}
        title={label}
      >
        <span className="vocabulary-writing-mark" aria-hidden>
          <WriteIcon name="pencil" />
          {grade ? (
            <>
              {'★'.repeat(grade)}
              <span className="vocabulary-star-off">
                {'★'.repeat(3 - grade)}
              </span>
            </>
          ) : (
            '–'
          )}
        </span>
        <span className="visually-hidden">{label}</span>
      </span>
      {box !== undefined && (
        <span
          className="vocabulary-memory"
          title={t.wordMemory(box, TOP_BOX)}
          role="img"
          aria-label={t.wordMemory(box, TOP_BOX)}
        >
          {Array.from({ length: TOP_BOX }, (_, i) => (
            <span key={i} data-on={i < box ? 'true' : undefined} />
          ))}
        </span>
      )}
    </span>
  );
}

// One word of the list: its reading and meaning, practice badges, the "Write" link and the
// learning status. The best "Write the word" grade wins over the copybook's stars.
export default function VocabularyRow({
  entry: { w, py, en },
  practice: { written, box },
  journal,
  status,
  beforeStatusChange,
}: {
  entry: HskWord;
  practice: WordPractice;
  journal: WordWritingJournal | undefined;
  status: WordStatus | undefined;
  beforeStatusChange: (next: WordStatus, control: HTMLSelectElement) => void;
}) {
  const active = journal && activeWriting(journal);
  const writing = writingStatus(journal);
  const wordGrade = bestWritingGrade(journal);
  const label = wordGrade
    ? t.wordWritingStars(wordGrade)
    : written
      ? t.wordWritten(written)
      : t.wordNotWritten;
  return (
    <li>
      <span className="vocabulary-entry">
        <b
          className="vocabulary-hanzi"
          lang="zh-Hans"
          data-single={[...w].length === 1 ? '' : undefined}
        >
          {w}
        </b>
        <span className="vocabulary-pinyin" lang="zh-Latn-pinyin">
          {py}
        </span>
        <span className="vocabulary-meaning">{en}</span>
        <PracticeBadges grade={wordGrade ?? written} label={label} box={box} />
        <span className="vocabulary-writing-link">
          <Link to={vocabularyWritingPath(w)}>
            {active
              ? t.wordWritingContinue(
                  active.passes.length,
                  WORD_WRITING_OUTLINES.length,
                )
              : t.wordWritingStart}
          </Link>
          {writing !== 'new' && (
            <span>
              {writing === 'learned'
                ? t.wordWritingLearned
                : t.wordWritingKnown}
            </span>
          )}
        </span>
      </span>
      <span className="vocabulary-status" data-word-status={status ?? 'new'}>
        <WordStatusControl
          word={w}
          status={status}
          beforeChange={beforeStatusChange}
        />
        <WriteIcon name="chevron" />
      </span>
    </li>
  );
}
