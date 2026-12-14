import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { HskWord } from '@/entities/hanzi/index.ts';
import { dialogueTokens, type DialogueLine } from '@/entities/course/index.ts';
import { vocabularyEntry } from '@/entities/vocabulary/index.ts';
import {
  ReaderToggles,
  SentencePlayer,
  useSentenceAudio,
} from '@/features/read-aloud/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { WordStatusLegend } from '@/features/word-status/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import { useWordDialog } from '@/widgets/dialogue-reader/model/useWordDialog.ts';
import TappableText from '@/widgets/dialogue-reader/ui/TappableText.tsx';
import WordDialog from '@/widgets/dialogue-reader/ui/WordDialog.tsx';
import blossomsArt from '@/shared/art/lesson/dialogue-blossoms.webp';
import hillsArt from '@/shared/art/lesson/dialogue-hills.webp';
import '@/widgets/dialogue-reader/ui/courseExercise.css';

const dialogueArt = {
  '--dialogue-blossoms': `url("${blossomsArt}")`,
  '--dialogue-hills': `url("${hillsArt}")`,
} as CSSProperties;

// What is shown under and over the characters; both start hidden.
export type ReaderView = { pinyin: boolean; english: boolean };

const isWord = (text: string) => vocabularyEntry(text) !== undefined;

// HSK exercises: the lines read aloud one by one by the player, HSK words underlined in
// their learning status and opening a word card, ruby over the annotated characters and
// the English of each line, each behind its own switch. `view` and `onView` keep the
// switches across pages (the lesson run); without them the reader keeps its own.
export default function DialogueReader({
  title,
  titleLang,
  subtitle,
  lines,
  backTo,
  backLabel,
  view,
  onView,
  progress,
  footer,
  afterLine,
}: {
  title: string;
  titleLang?: string;
  subtitle?: ReactNode;
  lines: readonly DialogueLine[];
  backTo: string;
  backLabel: string;
  view?: ReaderView;
  onView?: (view: ReaderView) => void;
  progress?: ReactNode;
  footer?: ReactNode;
  afterLine?: (text: string) => ReactNode;
}) {
  const [ownView, setOwnView] = useState<ReaderView>({
    pinyin: false,
    english: false,
  });
  const shown = view ?? ownView;
  const setShown = onView ?? setOwnView;
  const rows = useRef<HTMLDivElement[]>([]);
  const texts = lines.map((line) =>
    line.segments.map((segment) => segment.t).join(''),
  );
  const audio = useSentenceAudio(texts, (index) =>
    rows.current[index]?.scrollIntoView({ block: 'nearest' }),
  );
  const word = useWordDialog();

  function openWord(entry: HskWord) {
    if (audio.playing) audio.pause();
    word.open(entry);
  }

  return (
    <main className="page-frame course-exercise" style={dialogueArt}>
      <header className="course-exercise-header">
        <PageToolbar
          back={{
            to: backTo,
            icon: 'chevron',
            className: 'course-exercise-back',
            children: backLabel,
          }}
        />
        {progress}
        <h1 lang={titleLang}>{title}</h1>
        {subtitle && <p className="course-exercise-subtitle">{subtitle}</p>}
      </header>

      <div className="course-exercise-controls">
        <WordStatusLegend />
        <ReaderToggles
          pinyin={shown.pinyin}
          english={shown.english}
          onPinyin={() => setShown({ ...shown, pinyin: !shown.pinyin })}
          onEnglish={() => setShown({ ...shown, english: !shown.english })}
        />
      </div>

      <div
        id="course-dialogue"
        className="course-dialogue"
        data-pinyin={shown.pinyin}
        data-english={shown.english}
      >
        {lines.map((line, index) => {
          const tokens = dialogueTokens(line, isWord);
          return (
            <div
              className="course-dialogue-row"
              key={index}
              aria-current={index === audio.index ? 'true' : undefined}
              ref={(row) => {
                if (row) rows.current[index] = row;
              }}
            >
              <button
                type="button"
                className="course-dialogue-audio"
                aria-label={t.listenDialogueLine(index + 1)}
                disabled={!audio.supported}
                onClick={() => audio.playSentence(index)}
              >
                <WriteIcon name="volume" />
              </button>
              <div className="course-dialogue-copy">
                <p className="course-dialogue-zh" lang="zh-Hans">
                  <TappableText
                    tokens={tokens.map((token) => token.text)}
                    onWord={openWord}
                    render={(position) =>
                      tokens[position]?.segments.map((segment, part) =>
                        segment.py ? (
                          <ruby key={part}>
                            {segment.t}
                            <rt lang="zh-Latn">{segment.py}</rt>
                          </ruby>
                        ) : (
                          <span key={part}>{segment.t}</span>
                        ),
                      )
                    }
                  />
                </p>
                <p className="course-dialogue-en" lang="en">
                  {line.en}
                </p>
                {afterLine?.(texts[index] ?? '')}
              </div>
            </div>
          );
        })}
      </div>

      {footer}
      <SentencePlayer audio={audio} count={lines.length} />
      <WordDialog {...word.dialog} />
    </main>
  );
}
