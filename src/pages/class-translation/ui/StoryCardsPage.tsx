import { Navigate, useParams } from 'react-router';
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
import { missingStoryPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { partIndex } from '@/pages/class-translation/model/partIndex.ts';
import WordCards from '@/pages/class-translation/ui/WordCards.tsx';

// '/reading/<folder>/<story>/cards[/<part>]': flashcards over a part of the story's new words
// (the same parts as the rounds').
export default function StoryCardsPage() {
  const { folder, story: id, part } = useParams();
  const story = readingStory(id);
  if (!story) return <Navigate to={missingStoryPath(folder)} replace />;
  const { words, parts } = storyPractice(story);
  const index = partIndex(part);
  if (!parts[index] || !hasStoryCards(words))
    return <Navigate to={storyPath(story)} replace />;
  if (folder !== storyFolder(story))
    return (
      <Navigate
        to={storyCardsPath(story, part === undefined ? undefined : index + 1)}
        replace
      />
    );
  return (
    <WordCards
      key={`${story.id}:${index}`}
      name={story.titleZh}
      back={{ to: storyPath(story), children: t.readingBackToStory }}
      parts={parts}
      index={index}
      examples={storyExamples}
    />
  );
}
