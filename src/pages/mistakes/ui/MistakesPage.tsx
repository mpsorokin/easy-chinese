// The routes of the mistakes reviews: a class lesson, a story or a radical, each turned
// into the scope Mistakes shows.
import { Navigate, useLocation, useParams } from 'react-router';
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
  useProgress,
} from '@/entities/practice/index.ts';
import { radicalById } from '@/entities/radical/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import {
  classesPath,
  classJourneyPath,
  classMistakesPath,
  classPath,
  fromJourney,
  missingStoryPath,
  radicalMistakesPath,
  radicalsPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import Mistakes from '@/pages/mistakes/ui/Mistakes.tsx';
import {
  DRILL_STEPS,
  stepQuestion,
} from '@/pages/mistakes/model/radicalDrill.ts';
import MistakeDrill from '@/pages/mistakes/ui/MistakeDrill.tsx';
import RadicalMistakesList from './RadicalMistakesList.tsx';

export default function MistakesPage() {
  const journey = fromJourney(useLocation().search);
  const { lesson: lessonParam, format } = useParams();
  const { progress } = useProgress();
  const unit = classUnit(lessonParam, progress);
  if (!unit) return <Navigate to={classesPath} replace />;
  if (unit.locked) return <Navigate to={classPath(unit.id)} replace />;
  return (
    <Mistakes
      format={format}
      scope={{
        source: classMistakeSource(unit.id),
        words: unit.words,
        pool: unit.pool,
        modes: unit.modes,
        path: classMistakesPath(unit.id),
        journey,
        back: journey
          ? { to: classJourneyPath, children: t.classJourneyBack }
          : unit.back,
        context: unit.name,
        // A boss without missed words has no results.
        ...(unit.words.length > 0 && {
          results: { id: unit.id, name: unit.name },
        }),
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
  const { words, modes } = storyPractice(story);
  return (
    <Mistakes
      format={format}
      scope={{
        source: storyMistakeSource(story.id),
        words,
        modes,
        path: storyMistakesPath(story),
        back: { to: storyPath(story), children: t.readingBackToStory },
        context: story.titleZh,
        contextLang: 'zh-Hans',
      }}
    />
  );
}

// The mistakes made in one radical's quizzes: the pile, worked through one character at
// a time ('drill').
export function RadicalMistakesPage() {
  const { radical: id, format } = useParams();
  const r = radicalById(id);
  if (!r) return <Navigate to={radicalsPath} replace />;
  if (format === 'drill')
    return (
      <MistakeDrill
        key={r.id}
        title={`${t.radicalLabel} ${r.form} · ${t.mistakes.drill}`}
        back={radicalMistakesPath(r.id)}
        scope={radicalMistakeSource(r.id)}
        entries={r.chars}
        itemOf={({ c }) => c}
        steps={DRILL_STEPS}
        ask={(step, entry) => stepQuestion(step, entry, r)}
      />
    );
  if (format !== undefined)
    return <Navigate to={radicalMistakesPath(r.id)} replace />;
  return <RadicalMistakesList key={r.id} r={r} />;
}
