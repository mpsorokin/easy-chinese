// The routes of the mistakes reviews: a class lesson, a story or a radical, each turned
// into the scope Mistakes shows.
import { Navigate, useLocation, useParams } from 'react-router';
import { classLesson } from '@/entities/class-lesson/index.ts';
import {
  readingStory,
  storyFolder,
  storyMistakesPath,
  storyPath,
} from '@/entities/story/index.ts';
import {
  classMistakeSource,
  radicalMistakeSource,
  storyMistakeSource,
} from '@/entities/practice/index.ts';
import { radicalById } from '@/entities/radical/index.ts';
import {
  classesPath,
  classJourneyPath,
  classMistakesPath,
  classPath,
  fromJourney,
  missingStoryPath,
  radicalMistakeCardsPath,
  radicalMistakeDrillPath,
  radicalMistakesPath,
  radicalPath,
  radicalsPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import Mistakes from '@/pages/mistakes/ui/Mistakes.tsx';
import RadicalMistakeDrill from '@/pages/mistakes/ui/RadicalMistakeDrill.tsx';
import MistakesList from '@/pages/mistakes/ui/MistakesList.tsx';

export default function MistakesPage() {
  const journey = fromJourney(useLocation().search);
  const { lesson: lessonParam, format } = useParams();
  const lesson = classLesson(lessonParam);
  if (!lesson) return <Navigate to={classesPath} replace />;
  const { id } = lesson;
  return (
    <Mistakes
      format={format}
      scope={{
        source: classMistakeSource(id),
        session: String(id),
        path: classMistakesPath(id),
        journey,
        back: journey
          ? { to: classJourneyPath, children: t.classJourneyBack }
          : { to: classPath(id), children: t.classBackToLesson },
        context: t.lessonN(id),
      }}
    />
  );
}

// The review of the mistakes made in one story's rounds.
export function StoryMistakesPage() {
  const { folder, story: storyId, format } = useParams();
  const story = readingStory(storyId);
  if (!story) return <Navigate to={missingStoryPath(folder)} replace />;
  if (folder !== storyFolder(story))
    return <Navigate to={storyMistakesPath(story)} replace />;
  return (
    <Mistakes
      format={format}
      scope={{
        source: storyMistakeSource(story.id),
        session: `story-${story.id}`,
        path: storyMistakesPath(story),
        back: { to: storyPath(story), children: t.readingBackToStory },
        context: story.titleZh,
        contextLang: 'zh-Hans',
      }}
    />
  );
}

// The mistakes made in one radical's quizzes: the pile, worked through one character at
// a time ('drill'). The review modes of classes and stories are not offered here.
export function RadicalMistakesPage() {
  const { radical: id, format } = useParams();
  const r = radicalById(id);
  if (!r) return <Navigate to={radicalsPath} replace />;
  const path = radicalMistakesPath(r.id);
  if (format === 'drill') return <RadicalMistakeDrill key={r.id} r={r} />;
  if (format !== undefined) return <Navigate to={path} replace />;
  return (
    <MistakesList
      key={path}
      scope={{
        source: radicalMistakeSource(r.id),
        session: `radical-${r.id}`,
        path,
        back: { to: radicalPath(r.id), children: t.radicalBack },
        context: `${t.radicalLabel} ${r.form}`,
        drill: {
          to: radicalMistakeDrillPath(r.id),
          cards: radicalMistakeCardsPath(r.id),
        },
      }}
    />
  );
}
