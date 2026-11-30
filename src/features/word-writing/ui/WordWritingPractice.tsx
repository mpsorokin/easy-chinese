import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { prefetchCharData } from '@/entities/hanzi/api/charData.ts';
import { useCharData } from '@/entities/hanzi/model/useCharData.ts';
import { writingOutlines } from '@/entities/word-writing/model/wordWriting.ts';
import type { WordWritingMode } from '@/entities/word-writing/model/wordWriting.ts';
import { copybookStore } from '@/entities/settings/model/copybookStore.ts';
import { normalizeSettings } from '@/entities/settings/model/settings.ts';
import WritingCell from '@/entities/hanzi/ui/WritingCell.tsx';
import type { WriterHandle } from '@/entities/hanzi/model/writer.ts';
import { useWordWritingSession } from '@/features/word-writing/model/useWordWritingSession.ts';
import WordWritingProgress from '@/features/word-writing/ui/WordWritingProgress.tsx';
import WordWritingResult from '@/features/word-writing/ui/WordWritingResult.tsx';
import { t } from '@/shared/i18n/en.ts';
import { vibrate } from '@/shared/lib/haptics.ts';
import { usePersistentState } from '@/shared/hooks/usePersistentState.ts';
import '@/shared/ui/quiz.css';
import '@/features/word-writing/ui/word-writing.css';

// "Write the word": every character of the word in turn, once per repetition, with the
// outline fading. Progress is saved after each character, so leaving and coming back
// resumes the series. `prompt` renders above the practice; `onAnswer` adds a Next button
// once the series is graded.
export default function WordWritingPractice({
  word,
  round,
  mode = 'standard',
  prompt,
  onAnswer,
}: {
  word: string;
  round?: string;
  mode?: WordWritingMode;
  prompt?: (done: boolean) => ReactNode;
  onAnswer?: (right: boolean) => void;
}) {
  const chars = [...word];
  const { attempt, pass, character, record, restart } = useWordWritingSession(
    word,
    round,
    mode,
  );
  const [showing, setShowing] = useState(false);
  const [replay, setReplay] = useState(0);
  const writer = useRef<WriterHandle>(null);
  const [settings] = usePersistentState(
    copybookStore,
    'settings',
    normalizeSettings,
  );
  const char = chars[character] ?? chars[0]!;
  const data = useCharData(char);
  const outlines = writingOutlines(mode);

  // Every character of the word is written in turn: load them all up front.
  useEffect(() => {
    prefetchCharData(word);
  }, [word]);

  const done = attempt.completedAt !== undefined;
  const grade = attempt.grade;

  function show() {
    if (!record('show') || !writer.current) return;
    setShowing(true);
    writer.current.animate(() => {
      setShowing(false);
      setReplay((n) => n + 1);
    });
  }

  return (
    <>
      {prompt?.(done)}
      <WordWritingProgress
        chars={chars}
        pass={pass}
        character={character}
        total={outlines.length}
        done={done}
        mode={mode}
      />
      <div className="quiz-write">
        {done ? (
          <WordWritingResult attempt={attempt} />
        ) : data.status === 'error' ? (
          <button type="button" className="btn" onClick={data.retry}>
            {t.retry}
          </button>
        ) : (
          // The score must be the learner's own writing: strokes are never shown or
          // completed for them, whatever the copybook's hint settings say.
          <WritingCell
            ref={writer}
            char={char}
            gridKind={settings.grid}
            outline={outlines[pass] ?? 0}
            active={!showing && data.status === 'ready'}
            quizKey={`${attempt.id}-${pass}-${character}-${replay}`}
            strict={1}
            hint={0}
            forceAfterMisses={false}
            speed={settings.speed}
            onComplete={({ totalMistakes }) => {
              if (record({ mistakes: totalMistakes })) vibrate(15);
            }}
          />
        )}
        <div className="word-writing-actions">
          {!done && (
            <button
              type="button"
              className="btn quiz-write-show"
              onClick={show}
              disabled={showing || data.status !== 'ready'}
            >
              {t.show}
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={restart}
            disabled={
              showing ||
              (!done &&
                pass === 0 &&
                character === 0 &&
                !attempt.current.assisted)
            }
          >
            {t.wordWritingRestart}
          </button>
          {onAnswer && grade && (
            <button
              type="button"
              className="btn primary"
              onClick={() => onAnswer(grade >= 2)}
            >
              {t.nextArrow}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
