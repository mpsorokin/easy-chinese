import { use, useState } from 'react';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  loadSentenceStarts,
  storyAudio,
  type ReadingLine,
} from '@/entities/story/index.ts';
import type { Phrase } from '@/entities/story-path/index.ts';
import { ReaderToggles, useRecording } from '@/features/read-aloud/index.ts';
import { WordStatusLegend } from '@/features/word-status/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { canSpeak, speakChinese } from '@/shared/lib/index.ts';
import { SpeakButton, WriteIcon } from '@/shared/ui/index.ts';
import {
  TappableText,
  WordDialog,
  useWordDialog,
} from '@/widgets/dialogue-reader/index.ts';

// Some lines of a story as in the reader: the words open their cards, and a line is heard in
// the recording of the story, or in the browser's voice where there is none or it does not
// load. `open`: with pinyin and English from the start.
export default function StoryLines({
  story,
  lines,
  numbers,
  open = false,
}: {
  story: string;
  lines: readonly ReadingLine[];
  numbers: readonly number[]; // from 1
  open?: boolean;
}) {
  const starts = use(loadSentenceStarts(story));
  const recording = useRecording(starts && storyAudio(story));
  const [pinyin, setPinyin] = useState(open);
  const [english, setEnglish] = useState(open);
  const word = useWordDialog();
  const recorded = starts !== undefined && !recording.error;

  const play = (index: number) => {
    const from = starts?.[index];
    if (recorded && from !== undefined)
      recording.playPiece(from, starts?.[index + 1] ?? Infinity);
    else speakChinese(lines[index]?.spoken ?? lines[index]?.zh ?? '');
  };

  return (
    <div className="path-lines">
      <ReaderToggles
        pinyin={pinyin}
        english={english}
        onPinyin={() => setPinyin(!pinyin)}
        onEnglish={() => setEnglish(!english)}
      />
      {numbers.map((number) => {
        const line = lines[number - 1];
        if (!line) return null;
        return (
          <div key={number} className="path-line">
            {(recorded || canSpeak()) && (
              <button
                type="button"
                className="path-listen"
                aria-label={t.readingListenSentence(number)}
                onClick={() => play(number - 1)}
              >
                <WriteIcon name="volume" />
              </button>
            )}
            <div>
              {pinyin && <p lang="zh-Latn-pinyin">{line.pinyin}</p>}
              <p className="path-line-zh" lang="zh-Hans">
                <TappableText
                  tokens={line.tokens}
                  onWord={(entry: HskWord) => {
                    recording.pause();
                    word.open(entry);
                  }}
                />
              </p>
              {english && <p lang="en">{line.en}</p>}
            </div>
          </div>
        );
      })}
      <span className="path-legend">
        <WordStatusLegend />
      </span>
      <WordDialog {...word.dialog} />
    </div>
  );
}

// A phrase that is not in a story: the browser's voice reads it.
export function PhraseLine({
  phrase: { zh, py, en },
  open = false,
}: {
  phrase: Phrase;
  open?: boolean;
}) {
  const [shown, setShown] = useState(open);
  return (
    <div className="path-line">
      <SpeakButton
        text={zh}
        label={t.storyPath.listenLine}
        className="path-listen"
      />
      <div>
        {shown && <p lang="zh-Latn-pinyin">{py}</p>}
        <p className="path-line-zh" lang="zh-Hans">
          {zh}
        </p>
        {shown ? (
          <p lang="en">{en}</p>
        ) : (
          <button
            type="button"
            className="path-show"
            onClick={() => setShown(true)}
          >
            {t.storyPath.pinyin} · {t.storyPath.english}
          </button>
        )}
      </div>
    </div>
  );
}
