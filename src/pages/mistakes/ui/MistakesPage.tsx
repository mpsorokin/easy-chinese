// The routes of the mistakes reviews: a class lesson, a story, a check or a radical, each turned
// into the scope Mistakes shows.
import { Navigate, useLocation, useParams } from 'react-router';
import { storyMistakesPath, useStoryRoute } from '@/entities/story/index.ts';
import {
  checkMistakeSource,
  classMistakeSource,
  radicalMistakeSource,
  storyMistakeSource,
  useProgress,
} from '@/entities/practice/index.ts';
import { useWordStatuses } from '@/entities/vocabulary/index.ts';
import { checkUnit, startedCheck } from '@/features/word-checks/index.ts';
import { radicalById } from '@/entities/radical/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import { storyUnit } from '@/features/story-practice/index.ts';
import {
  checkMistakesPath,
  checksPath,
  classesPath,
  classJourneyPath,
  classMistakesPath,
  classPath,
  fromJourney,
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
  const { format } = useParams();
  const route = useStoryRoute(storyMistakesPath);
  if (route.redirect !== undefined)
    return <Navigate to={route.redirect} replace />;
  const { story } = route;
  return (
    <Mistakes
      format={format}
      scope={{
        ...storyUnit(story),
        source: storyMistakeSource(story.id),
        path: storyMistakesPath(story),
      }}
    />
  );
}

// The review of the mistakes made in a check: a word passes it once it is worked through.
export function CheckMistakesPage() {
  const { pool, format } = useParams();
  const { progress } = useProgress();
  const statuses = useWordStatuses();
  const check = startedCheck(progress, pool);
  if (!check) return <Navigate to={checksPath} replace />;
  return (
    <Mistakes
      format={format}
      scope={{
        ...checkUnit(check, statuses),
        source: checkMistakeSource(check.id),
        path: checkMistakesPath(check.id),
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
