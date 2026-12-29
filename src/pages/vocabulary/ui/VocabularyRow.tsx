import type { MouseEvent } from 'react';
import { Link } from 'react-router';
import { TOP_BOX } from '@/entities/practice/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  WORD_WRITING_OUTLINES,
  activeWriting,
  writingStatus,
  type WordWritingJournal,
} from '@/entities/word-writing/index.ts';
import type { WordPractice } from '@/widgets/stats/index.ts';
import { WordStatusControl } from '@/features/word-status/index.ts';
import {
  checkReadyAt,
  wordStatuses,
  type DatedStatus,
  type HandStatus,
  type WordDates,
  type WordStatus,
} from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  CHECK_STAGES,
  vocabularyRowId,
  vocabularyWritingPath,
} from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { canSpeak, formatDate, speakChinese } from '@/shared/lib/index.ts';

// Quiz memory of a word: one dot per box, filled up to its current box.
function MemoryDots({ box }: { box: number }) {
  return (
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
  );
}

// When the word became known and passed each check, and from when the next one may come.
function StatusDates({
  status,
  dates,
}: {
  status: WordStatus | undefined;
  dates: WordDates;
}) {
  const reached = wordStatuses.filter(
    (one): one is DatedStatus => one in dates,
  );
  const next = CHECK_STAGES.flatMap((stage) => {
    const at = checkReadyAt(stage, status, dates);
    return at === undefined
      ? []
      : [t.wordNextCheck(t.wordStatus[stage], formatDate(at))];
  });
  return (
    <span className="vocabulary-dates">
      {[
        ...reached.map((one) =>
          t.wordDate(t.wordStatus[one], formatDate(dates[one]!)),
        ),
        ...next,
      ].join(' · ')}
    </span>
  );
}

// One word of the list: its reading and meaning, quiz memory, status dates, the "Write" link and the
// learning status.
export default function VocabularyRow({
  entry: { w, py, en },
  practice: { box },
  journal,
  status,
  dates,
  beforeStatusChange,
  onWrite,
}: {
  entry: HskWord;
  practice: WordPractice;
  journal: WordWritingJournal | undefined;
  status: WordStatus | undefined;
  dates: WordDates | undefined;
  beforeStatusChange: (next: HandStatus, control: HTMLSelectElement) => void;
  onWrite: (event: MouseEvent, word: string) => void;
}) {
  const active = journal && activeWriting(journal);
  const writing = writingStatus(journal);
  const chars = [...w];
  return (
    <li
      id={vocabularyRowId(w)}
      className="study-card"
      data-word-status={status ?? 'new'}
      data-writing-active={active ? '' : undefined}
    >
      <span className="vocabulary-entry">
        {/* One character in a 米-grid tile; a longer word gets one grid cell per character. */}
        {chars.length === 1 ? (
          <b className="vocabulary-hanzi" lang="zh-Hans" data-single="">
            {w}
          </b>
        ) : (
          <b className="vocabulary-hanzi" lang="zh-Hans" data-cells="">
            {chars.map((c, i) => (
              <span key={i} className="vocabulary-cell">
                {c}
              </span>
            ))}
          </b>
        )}
        <span className="vocabulary-reading">
          <span className="vocabulary-pinyin" lang="zh-Latn-pinyin">
            {py}
          </span>
          {canSpeak() && (
            <button
              type="button"
              className="vocabulary-audio"
              onClick={() => speakChinese(w)}
              aria-label={t.listenCharacter(w)}
            >
              <WriteIcon name="volume" />
            </button>
          )}
        </span>
        <span className="vocabulary-meaning">{en}</span>
        {(box !== undefined || dates) && (
          <span className="vocabulary-practice">
            {box !== undefined && <MemoryDots box={box} />}
            {dates && <StatusDates status={status} dates={dates} />}
          </span>
        )}
      </span>
      <span className="vocabulary-writing-link">
        <Link
          to={vocabularyWritingPath(w)}
          onClick={(event) => onWrite(event, w)}
        >
          <WriteIcon name="brush" />
          {active
            ? t.wordWritingContinue(
                active.passes.length,
                WORD_WRITING_OUTLINES.length,
              )
            : t.wordWritingStart}
        </Link>
        {writing !== 'new' && (
          <span>
            {writing === 'learned' ? t.wordWritingLearned : t.wordWritingKnown}
          </span>
        )}
      </span>
      <span className="vocabulary-status">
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
