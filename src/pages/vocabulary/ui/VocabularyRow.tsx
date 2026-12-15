import { Link } from 'react-router';
import { TOP_BOX } from '@/entities/practice/index.ts';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  WORD_WRITING_OUTLINES,
  activeWriting,
  writingStatus,
} from '@/entities/word-writing/index.ts';
import type { WordWritingJournal } from '@/entities/word-writing/index.ts';
import type { WordPractice } from '@/widgets/stats/index.ts';
import { WordStatusControl } from '@/features/word-status/index.ts';
import type { WordStatus } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { vocabularyWritingPath } from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { canSpeak, speakChinese } from '@/shared/lib/index.ts';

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

// One word of the list: its reading and meaning, quiz memory, the "Write" link and the
// learning status.
export default function VocabularyRow({
  entry: { w, py, en },
  practice: { box },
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
  const chars = [...w];
  return (
    <li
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
        {box !== undefined && <MemoryDots box={box} />}
      </span>
      <span className="vocabulary-writing-link">
        <Link to={vocabularyWritingPath(w)}>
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
