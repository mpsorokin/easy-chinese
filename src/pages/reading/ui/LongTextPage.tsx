import { Suspense, useState } from 'react';
import {
  storyCardsPath,
  storyChapterPath,
  storyChapters,
  storyFolder,
  storyMistakesPath,
  storyPracticePath,
  type ReadingStory,
} from '@/entities/story/index.ts';
import {
  pendingEntries,
  storyMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import { RecordingPlayer, useRecording } from '@/features/read-aloud/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { folderTitles } from '@/pages/reading/model/folderTitles.ts';
import { storyAudio } from '@/pages/reading/model/storyAudio.ts';
import LongTextGrammar from '@/pages/reading/ui/LongTextGrammar.tsx';
import StoryCard from '@/pages/reading/ui/StoryCard.tsx';
import StoryIntro from '@/pages/reading/ui/StoryIntro.tsx';
import { readingFolderPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  appStore,
  pad,
  romanNumeral,
  usePersistentState,
} from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  ExerciseGrid,
  MistakesLink,
  practiceTiles,
} from '@/widgets/exercise-grid/index.ts';
import { MedalRules } from '@/widgets/medals/index.ts';

const pageStore = appStore<{ longTextFolded: boolean }>();
const isFolded = (raw: unknown) => raw === true;

// What a long text opens on: its whole recording, the stories it is made of, which fold away,
// the exercises over its words, topic by topic, and its grammar.
export default function LongTextPage({
  story,
  cover,
}: {
  story: ReadingStory;
  cover: string;
}) {
  const folder = storyFolder(story);
  const chapters = storyChapters(story);
  const recorded = chapters.filter(({ id }) => storyAudio(id));
  const recording = useRecording(
    recorded.flatMap(({ id }) => storyAudio(id) ?? []),
  );
  const [showPlayer, setShowPlayer] = useState(false);
  const [folded, setFolded] = usePersistentState(
    pageStore,
    'longTextFolded',
    isFolded,
  );
  const current = showPlayer ? recorded[recording.track] : undefined;

  return (
    <main className="app page-frame story-menu">
      <PageToolbar
        back={{ to: readingFolderPath(folder), children: folderTitles[folder] }}
      />
      <StoryIntro story={story} cover={cover} />

      {recorded.length > 0 && (
        <button
          type="button"
          className="reading-folder long-text-play"
          onClick={() => {
            setShowPlayer(true);
            recording.toggle();
          }}
        >
          <span className="reading-folder-icon">
            <WriteIcon name={recording.playing ? 'pause' : 'play'} />
          </span>
          <span className="reading-folder-copy">
            <strong>
              {recording.playing ? t.readingPause : t.readingPlayAll}
            </strong>
            <span>{t.recordingWhole(recorded.length)}</span>
          </span>
        </button>
      )}

      <details
        className="long-text-stories"
        open={!folded}
        onToggle={(event) => {
          const next = !event.currentTarget.open;
          if (next !== folded) setFolded(next);
        }}
      >
        <summary>
          <h2>{t.readingChapters(chapters.length)}</h2>
          <WriteIcon name="chevron" />
        </summary>
        <ol className="reading-list reading-tiles" role="list">
          {chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <StoryCard
                story={chapter}
                to={storyChapterPath(story, chapter.number)}
                index={index}
                recorded={storyAudio(chapter.id) !== undefined}
                playing={chapter.id === current?.id}
              />
            </li>
          ))}
        </ol>
      </details>

      <TopicExercises story={story} />

      <Suspense fallback={null}>
        <LongTextGrammar story={story} />
      </Suspense>

      {current && (
        <RecordingPlayer
          recording={recording}
          tracks={recorded.map(({ number, titleZh, titleEn }) => ({
            number: pad(number),
            titleZh,
            titleEn,
          }))}
          onClose={() => {
            recording.pause();
            setShowPlayer(false);
          }}
        />
      )}
    </main>
  );
}

// The exercises of a class lesson, with the words of each topic for a part.
function TopicExercises({ story }: { story: ReadingStory }) {
  const { progress } = useProgress();
  const { words, parts, modes } = storyPractice(story);
  if (!parts.length) return null;
  const tiles = practiceTiles({
    owner: story.id,
    parts: parts.length,
    modes,
    results: progress.storyPractice ?? {},
    path: (mode, part) => storyPracticePath(story, mode, part),
    cards: {
      path: (part) => storyCardsPath(story, part),
      words: parts.map((part) => part.length),
    },
  });
  const perTopic = modes.length + 1; // the flashcards and a tile per exercise
  return (
    <section
      className="story-menu-exercises"
      aria-labelledby="story-exercises-title"
    >
      <header>
        <h2 id="story-exercises-title">{t.exercisesLabel}</h2>
        <MedalRules />
      </header>
      {story.topics?.map(({ title }, index) => (
        <section key={title} className="long-text-topic" aria-label={title}>
          <h3>
            <span>{romanNumeral(index + 1)}</span> {title}
          </h3>
          <ExerciseGrid
            columns={perTopic}
            tiles={tiles.slice(index * perTopic, (index + 1) * perTopic)}
          />
        </section>
      ))}
      <MistakesLink
        to={storyMistakesPath(story)}
        count={
          pendingEntries(
            progress.mistakes,
            storyMistakeSource(story.id),
            words,
            ({ w }) => w,
          ).length
        }
      />
    </section>
  );
}
