import { Navigate, useParams } from 'react-router';
import { storyCardsPath, useStoryRoute } from '@/entities/story/index.ts';
import {
  loadStoryExamples,
  storyUnit,
} from '@/features/story-practice/index.ts';
import { partNumber } from '@/pages/class-translation/model/partIndex.ts';
import UnitCards from '@/pages/class-translation/ui/UnitCards.tsx';

// '/reading/<folder>/<story>/cards[/<part>]': flashcards over the story's new words.
export default function StoryCardsPage() {
  const { part } = useParams();
  const route = useStoryRoute((story) =>
    storyCardsPath(story, partNumber(part)),
  );
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  return (
    <UnitCards unit={storyUnit(route.story)} loadExamples={loadStoryExamples} />
  );
}
