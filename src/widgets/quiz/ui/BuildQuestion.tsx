import { useState } from 'react';
import type { BuildQuestion as Question } from '@/entities/exercise/index.ts';
import { t } from '@/shared/i18n/index.ts';
import Prompt from '@/widgets/quiz/ui/Prompt.tsx';
import { useAutoplay } from '@/widgets/quiz/ui/useAutoplay.ts';

const BUILD_LABEL = {
  build: t.quizBuild,
  listen: t.quizListenBuild,
  reading: t.quizReading,
  gap: t.quizGap,
  sentence: t.quizSentence,
  order: t.quizOrder,
} as const;

const fills = (q: Question, picked: readonly number[]) =>
  q.blanks.every((cell, j) => q.tiles[picked[j] ?? -1] === q.cells[cell]) ||
  !!q.also?.includes(picked.map((k) => q.tiles[k]).join(''));

export default function BuildQuestion({
  q,
  chosen,
  onDraft,
  onAnswer,
}: {
  q: Question;
  // When the round is opened again: the tiles of this answer, or those placed so far.
  chosen?: readonly number[] | undefined;
  onDraft?: ((picked: number[]) => void) | undefined; // the answer is not full yet
  onAnswer: (right: boolean, picked: number[]) => void;
}) {
  const [picked, setPicked] = useState([...(chosen ?? [])]); // tile indexes in tap order
  const size = q.blanks.length;
  const done = picked.length === size;
  const tap = (k: number) => {
    if (done || picked.includes(k)) return;
    const next = [...picked, k];
    setPicked(next);
    if (next.length === size) onAnswer(fills(q, next), next);
    else onDraft?.(next);
  };
  const undo = () => {
    const next = picked.slice(0, -1);
    setPicked(next);
    onDraft?.(next);
  };
  useAutoplay(q.mode === 'listen' && !done ? q.audio?.text : undefined);
  const pinyin = q.tileLang === 'pinyin';
  // Tiles as wide as their text: syllables and whole words.
  const wide = pinyin || q.mode === 'order';
  const tileLang = pinyin ? 'zh-Latn-pinyin' : 'zh-Hans';
  return (
    <>
      <Prompt
        text={q.prompt}
        hint={q.hint}
        small={q.mode !== 'reading'}
        label={BUILD_LABEL[q.mode]}
        audio={q.audio}
        answered={done}
        listen={q.mode === 'listen'}
      />
      <div
        className={
          'quiz-built' +
          (wide ? ' quiz-built-pinyin' : '') +
          (done ? (fills(q, picked) ? ' right' : ' wrong') : '')
        }
      >
        {q.cells.map((cell, k) => {
          const blank = q.blanks.indexOf(k);
          if (blank < 0)
            return (
              <span key={k} className="given" lang="zh-Hans">
                {cell}
              </span>
            );
          return (
            <span
              key={k}
              className={blank === picked.length && !done ? 'current' : ''}
              lang={tileLang}
            >
              {q.tiles[picked[blank] ?? -1] ?? ''}
            </span>
          );
        })}
        <button
          className="quiz-undo"
          disabled={done || picked.length === 0}
          onClick={undo}
          aria-label={t.quizUndoLabel}
        >
          {t.quizUndo}
        </button>
      </div>
      <div className={wide ? 'quiz-tiles quiz-tiles-pinyin' : 'quiz-tiles'}>
        {q.tiles.map((c, k) => (
          <button
            key={k}
            className="quiz-tile"
            disabled={done || picked.includes(k)}
            onClick={() => tap(k)}
            lang={tileLang}
          >
            {c}
          </button>
        ))}
      </div>
    </>
  );
}
