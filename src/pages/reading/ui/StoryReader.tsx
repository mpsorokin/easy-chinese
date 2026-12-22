import { useRef, useState } from 'react';
import { Link } from 'react-router';
import type { HskWord } from '@/entities/hanzi/index.ts';
import { storyPath, type ReadingStory } from '@/entities/story/index.ts';
import {
  ReaderToggles,
  SentencePlayer,
  useSentenceAudio,
} from '@/features/read-aloud/index.ts';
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

export default function StoryReader({
  story,
  fromLesson,
}: {
  story: ReadingStory;
  fromLesson?: number;
}) {
  const [showPinyin, setPinyin] = useState(false);
  const [showEnglish, setEnglish] = useState(false);
  const rows = useRef<HTMLLIElement[]>([]);
  const count = story.lines.length;
  const audio = useSentenceAudio(
    story.lines.map((line) => line.spoken ?? line.zh),
    (index) => rows.current[index]?.scrollIntoView({ block: 'nearest' }),
  );
  const lessons = story.lessons;
  const word = useWordDialog();

  function openWord(entry: HskWord) {
    if (audio.playing) audio.pause();
    word.open(entry);
  }

  return (
    <main className="app page-frame story-reader">
      <header className="reading-header story-heading">
        <PageToolbar
          back={{
            to: storyPath(story, fromLesson),
            children: story.titleEn,
          }}
        />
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

      <div className="story-controls">
        <button
          type="button"
          className="story-play-all"
          disabled={!audio.supported}
          onClick={audio.playingAll ? audio.pause : audio.playAll}
        >
          <WriteIcon name={audio.playingAll ? 'stop' : 'play'} />
          {audio.playingAll ? t.readingStopAll : t.readingPlayAll}
        </button>
        <WordStatusLegend />
        <ReaderToggles
          pinyin={showPinyin}
          english={showEnglish}
          onPinyin={() => setPinyin(!showPinyin)}
          onEnglish={() => setEnglish(!showEnglish)}
        />
      </div>

      <ol className="story-sentences" role="list">
        {story.lines.map((line, index) => (
          <li
            key={index}
            className="story-sentence"
            aria-current={index === audio.index ? 'true' : undefined}
            ref={(row) => {
              if (row) rows.current[index] = row;
            }}
          >
            <button
              type="button"
              className="story-line-play"
              aria-label={t.readingListenSentence(index + 1)}
              disabled={!audio.supported}
              onClick={() => audio.playOnly(index)}
            >
              <WriteIcon name="volume" />
            </button>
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

      <SentencePlayer audio={audio} count={count} />

      <WordDialog {...word.dialog} />
    </main>
  );
}
