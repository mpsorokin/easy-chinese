import { lazy, Suspense, useId, useRef, useState } from 'react';
import type { Ref } from 'react';
import { flushSync } from 'react-dom';
import type { HskWord } from '@/entities/hanzi/index.ts';
import { useWordPronunciation } from '@/features/read-aloud/index.ts';
import { WordStatusControl } from '@/features/word-status/index.ts';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { canSpeak } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/widgets/dialogue-reader/ui/wordDialog.css';

// Handwriting (hanzi-writer) loads only when a word is opened for writing.
const WordWritingPractice = lazy(() =>
  import('@/features/word-writing/index.ts').then((module) => ({
    default: module.WordWritingPractice,
  })),
);

// A word opened from a text: its reading and meaning, learning status, pronunciation and
// a short writing practice.
function WordCard({
  word,
  titleId,
  onWriting,
}: {
  word: HskWord;
  titleId: string;
  onWriting: (writing: boolean) => void;
}) {
  const [writing, setWriting] = useState(false);
  const statuses = useWordStatuses();
  const pronunciation = useWordPronunciation();
  const writeButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const speech = canSpeak();

  function showWriting(show: boolean) {
    flushSync(() => {
      pronunciation.stop();
      setWriting(show);
      onWriting(show);
    });
    (show ? backButton : writeButton).current?.focus();
  }

  return (
    <>
      <header className="story-word-heading">
        <div>
          <h2 id={titleId} lang="zh-Hans">
            {word.w}
          </h2>
          <p className="story-pinyin" lang="zh-Latn-pinyin">
            {word.py}
          </p>
        </div>
        <form method="dialog">
          <button className="story-word-close" aria-label={t.close}>
            <WriteIcon name="close" />
          </button>
        </form>
      </header>
      <div className="story-word-details">
        <p id={`${titleId}-meaning`} className="story-word-meaning" lang="en">
          {word.en}
        </p>
        {!writing && (
          <span
            className="story-word-status"
            data-word-status={statuses[word.w] ?? 'new'}
          >
            <WordStatusControl word={word.w} status={statuses[word.w]} />
            <WriteIcon name="chevron" />
          </span>
        )}
      </div>
      {writing ? (
        <div className="quiz story-word-practice">
          <button
            ref={backButton}
            className="story-word-back"
            type="button"
            onClick={() => showWriting(false)}
          >
            <WriteIcon name="back" />
            {t.readingBackToWord}
          </button>
          <Suspense fallback={null}>
            <WordWritingPractice word={word.w} mode="reading" />
          </Suspense>
        </div>
      ) : (
        <>
          <div className="story-word-actions">
            <button
              type="button"
              className="story-word-listen"
              disabled={!speech}
              onClick={() => pronunciation.toggle(word.w)}
            >
              <WriteIcon
                name={pronunciation.playback === 'playing' ? 'stop' : 'volume'}
              />
              {pronunciation.playback === 'playing'
                ? t.readingStopWord
                : t.readingListenWord}
            </button>
            <button
              ref={writeButton}
              type="button"
              className="story-word-write"
              onClick={() => showWriting(true)}
            >
              <WriteIcon name="pencil" />
              {t.wordWritingStart}
            </button>
          </div>
          {!speech ? (
            <p className="story-word-audio-message" role="status">
              {t.readingNoSpeech}
            </p>
          ) : (
            (pronunciation.playback === 'error' ||
              pronunciation.playback === 'no-voice') && (
              <p className="story-word-audio-message" role="status">
                {pronunciation.playback === 'no-voice'
                  ? t.readingNoChineseVoice
                  : t.readingWordAudioError}
              </p>
            )
          )}
        </>
      )}
    </>
  );
}

// The modal for a word of a text. The page opens it with showModal() after setting
// `word`; a new `word.id` starts a fresh card, and closing it calls onClose, which should
// clear `word` so speech and writing stop with the card.
export default function WordDialog({
  ref,
  word,
  onClose,
}: {
  ref: Ref<HTMLDialogElement>;
  word: { entry: HskWord; id: number } | undefined;
  onClose: () => void;
}) {
  const titleId = useId();
  const [writing, setWriting] = useState(false);
  return (
    <dialog
      ref={ref}
      className="story-word-dialog"
      data-writing={(word && writing) || undefined}
      aria-label={word ? undefined : t.wordDetails}
      aria-labelledby={word ? titleId : undefined}
      aria-describedby={word ? `${titleId}-meaning` : undefined}
      // A tap on the backdrop closes the card. The backdrop belongs to the dialog element,
      // so a click on the dialog itself counts only outside its box (not on its padding).
      onClick={(event) => {
        const dialog = event.currentTarget;
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        const inside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        if (!inside) dialog.close();
      }}
      onClose={(event) => {
        if (event.currentTarget.open) return;
        setWriting(false);
        onClose();
      }}
    >
      {word && (
        <WordCard
          key={word.id}
          word={word.entry}
          titleId={titleId}
          onWriting={setWriting}
        />
      )}
    </dialog>
  );
}
