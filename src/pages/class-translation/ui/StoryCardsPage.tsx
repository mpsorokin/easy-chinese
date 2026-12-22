import { Navigate, useParams } from 'react-router';
import { wordSpeech } from '@/entities/class-lesson/index.ts';
import {
  readingStory,
  storyCardsPath,
  storyFolder,
  storyPath,
} from '@/entities/story/index.ts';
import {
  hasStoryCards,
  storyExamples,
  storyPractice,
} from '@/features/story-practice/index.ts';
import { Flashcards } from '@/widgets/flashcards/index.ts';
import { ScreenHeader } from '@/widgets/radical-header/index.ts';
import { missingStoryPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';

// '/reading/<folder>/<story>/cards[/<part>]': flashcards over a part of the story's new words
// (the same parts as the rounds') in a random order.
// Practice only: nothing is written to progress.
export default function StoryCardsPage() {
  const { folder, story: id, part } = useParams();
  const story = readingStory(id);
  if (!story) return <Navigate to={missingStoryPath(folder)} replace />;
  const { words: all, parts } = storyPractice(story);
  const index = partIndex(part);
  const words = parts[index];
  if (!words || !hasStoryCards(all))
    return <Navigate to={storyPath(story)} replace />;
  if (folder !== storyFolder(story))
    return (
      <Navigate
        to={storyCardsPath(story, part === undefined ? undefined : index + 1)}
        replace
      />
    );
  return (
    <Flashcards
      key={`${story.id}:${index}`}
      cards={words.map((word) => ({
        zh: word.w,
        py: word.py,
        en: word.en,
        speech: wordSpeech(word),
        examples: storyExamples(word.w),
      }))}
      header={(progress) => (
        <ScreenHeader
          view="cards"
          back={{ to: storyPath(story), children: t.readingBackToStory }}
          kicker={
            parts.length > 1
              ? `${story.titleZh} · ${t.classJourneyPart(romanNumeral(index + 1))}`
              : story.titleZh
          }
        >
          <h1>{t.radicalCards.title}</h1>
          {progress}
        </ScreenHeader>
      )}
    />
  );
}
