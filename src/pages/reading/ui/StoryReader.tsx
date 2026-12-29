import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import type { HskWord } from '@/entities/hanzi/index.ts';
import {
  type ReadingLine,
  type ReadingStory,
  sentenceAt,
  storyAudio,
} from '@/entities/story/index.ts';
import {
  ReaderToggles,
  RecordingPlayer,
  SentencePlayer,
  useRecording,
  useSentenceAudio,
} from '@/features/read-aloud/index.ts';
import {
  inVisit,
  readingPlace,
  saveReadingPlace,
  useReadingRows,
  VisitBar,
  VisitReturn,
  type PathVisit,
} from '@/features/story-path/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { WordStatusLegend } from '@/features/word-status/index.ts';
import {
  TappableText,
  WordDialog,
  useWordDialog,
} from '@/widgets/dialogue-reader/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { COURSE_LEVEL, courseLessonPath } from '@/shared/config/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

// Lines just brought to the top of the screen are not the next ones.
const NEXT_BELOW_PX = 120;

// The text of a story or of a chapter of a long text, sentence by sentence.
export default function StoryReader({
  text: story,
  back,
  lines,
  starts,
  recordedSentences = false,
  visit,
}: {
  text: Pick<
    ReadingStory,
    'id' | 'titleZh' | 'titleEn' | 'titlePinyin' | 'lessons'
  >;
  back: { to: string; children: string };
  lines: readonly ReadingLine[];
  starts?: readonly number[] | undefined; // of the sentences in the recording, in seconds
  // Every sentence can also be heard by itself in the recording.
  recordedSentences?: boolean;
  // Opened from a step of Story Path: its lines are marked and the place in the text is kept.
  visit?: PathVisit | undefined;
}) {
  const [showPinyin, setPinyin] = useState(false);
  const [showEnglish, setEnglish] = useState(false);
  const rows = useRef<HTMLLIElement[]>([]);
  const count = lines.length;
  const audio = useSentenceAudio(
    lines.map((line) => line.spoken ?? line.zh),
    (index) => rows.current[index]?.scrollIntoView({ block: 'nearest' }),
  );
  const recordingFile = storyAudio(story.id);
  const recording = useRecording(recordingFile);
  // Which bar is at the bottom: the recording's or the one of the browser's voice.
  const [showRecording, setShowRecording] = useState(false);
  const recorded =
    showRecording && starts
      ? sentenceAt(starts, recording.piece?.from ?? recording.time)
      : undefined;
  const current = showRecording ? recorded : audio.index;
  const lessons = story.lessons;
  const word = useWordDialog();
  const visitStart = (visit?.lines[0]?.[0] ?? 1) - 1;
  const [openAt] = useState(() =>
    !visit ? undefined : visit.toLines ? visitStart : readingPlace(story.id),
  );
  useReadingRows(
    rows,
    openAt,
    visit &&
      ((row) => {
        // The short reading may show the last line without the rest having been read.
        if (row || !visit.toLines) saveReadingPlace(story.id, row);
      }),
  );

  // The next marked lines below the top of the screen, else the first ones again.
  function showNextLines() {
    const starts = visit?.lines.map(([from]) => rows.current[from - 1]) ?? [];
    const next =
      starts.find(
        (row) => row && row.getBoundingClientRect().top > NEXT_BELOW_PX,
      ) ?? starts[0];
    next?.scrollIntoView({ block: 'start' });
  }

  useEffect(() => {
    if (recorded !== undefined)
      rows.current[recorded]?.scrollIntoView({ block: 'nearest' });
  }, [recorded]);

  function playRecording() {
    if (audio.playing) audio.pause();
    setShowRecording(true);
    recording.play();
  }

  function playRecorded(index: number) {
    const from = starts?.[index];
    if (from === undefined) return;
    if (audio.playing) audio.pause();
    setShowRecording(true);
    recording.playPiece(from, starts?.[index + 1] ?? Infinity);
  }

  function closeRecording() {
    recording.pause();
    setShowRecording(false);
  }

  function openWord(entry: HskWord) {
    if (audio.playing) audio.pause();
    recording.pause();
    word.open(entry);
  }

  const visitReturn = visit && (
    <VisitReturn visit={visit} onNextLines={showNextLines} />
  );

  return (
    <main className="app page-frame story-reader">
      <header className="reading-header story-heading">
        <PageToolbar back={back} />
        <h1 lang="zh-Hans">{story.titleZh}</h1>
        {showPinyin && (
          <p className="story-pinyin" lang="zh-Latn-pinyin">
            {story.titlePinyin}
          </p>
        )}
        <p className="story-subtitle">{story.titleEn}</p>
        {lessons && (
          <nav
            className="story-lesson-links"
            aria-label={t.readingLessons(...lessons)}
          >
            <span>{t.levelTitle(COURSE_LEVEL)}</span>
            {Array.from({ length: lessons[1] - lessons[0] + 1 }, (_, step) => {
              const lesson = lessons[0] + step;
              return (
                <Link key={lesson} to={courseLessonPath(COURSE_LEVEL, lesson)}>
                  {t.lessonN(lesson)}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      {visit && <VisitBar visit={visit} />}

      <div className="story-controls">
        <div className="story-play-buttons">
          <button
            type="button"
            className="story-play-all"
            disabled={!audio.supported}
            onClick={() => {
              closeRecording();
              if (audio.playingAll) audio.pause();
              else audio.playAll();
            }}
          >
            <WriteIcon name={audio.playingAll ? 'stop' : 'play'} />
            {audio.playingAll ? t.readingStopAll : t.readingPlayAll}
          </button>
          {recordingFile && (
            <button
              type="button"
              className="story-play-all story-play-pro"
              onClick={recording.playing ? recording.pause : playRecording}
            >
              <WriteIcon name={recording.playing ? 'pause' : 'play'} />
              {recording.playing ? t.recordingPause : t.recordingPlay}
            </button>
          )}
        </div>
        <WordStatusLegend />
        <ReaderToggles
          pinyin={showPinyin}
          english={showEnglish}
          onPinyin={() => setPinyin(!showPinyin)}
          onEnglish={() => setEnglish(!showEnglish)}
        />
      </div>

      <ol className="story-sentences" role="list">
        {lines.map((line, index) => (
          <li
            key={index}
            className={
              visit && inVisit(visit, index)
                ? 'story-sentence story-sentence-marked'
                : 'story-sentence'
            }
            aria-current={index === current ? 'true' : undefined}
            ref={(row) => {
              if (row) rows.current[index] = row;
            }}
          >
            <div className="story-line-buttons">
              <button
                type="button"
                className="story-line-play"
                aria-label={t.readingListenSentence(index + 1)}
                disabled={!audio.supported}
                onClick={() => {
                  closeRecording();
                  audio.playOnly(index);
                }}
              >
                <WriteIcon name="volume" />
              </button>
              {recordedSentences && recordingFile && starts && (
                <button
                  type="button"
                  className="story-line-play story-line-recorded"
                  aria-label={t.recordingListenSentence(index + 1)}
                  title={t.recordingListenSentence(index + 1)}
                  onClick={() => playRecorded(index)}
                >
                  <WriteIcon name="microphone" />
                </button>
              )}
            </div>
            <div className="story-line-copy">
              {showPinyin && (
                <p className="story-pinyin" lang="zh-Latn-pinyin">
                  {line.pinyin}
                </p>
              )}
              <p className="story-line-zh" lang="zh-Hans">
                <TappableText tokens={line.tokens} onWord={openWord} />
              </p>
              {showEnglish && (
                <p className="story-line-en" lang="en">
                  {line.en}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>

      {showRecording ? (
        <RecordingPlayer
          recording={recording}
          above={visitReturn}
          onClose={closeRecording}
        />
      ) : (
        <SentencePlayer audio={audio} count={count} above={visitReturn} />
      )}

      <WordDialog {...word.dialog} />
    </main>
  );
}
