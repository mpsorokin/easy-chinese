// What the statistics page and the printed report show of the activities: their names, the
// totals of a period and the shades of the calendar. Pure data.
import { levelData } from '@/entities/hanzi/index.ts';
import {
  isSessionId,
  sessionTitle,
  unitCard,
} from '@/entities/grammar/index.ts';
import type { Activity, Progress } from '@/entities/practice/index.ts';
import { isExercise } from '@/entities/exercise/index.ts';
import { radicalById } from '@/entities/radical/index.ts';
import { readingStory, storyPath } from '@/entities/story/index.ts';
import { classUnit } from '@/features/journey/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import { startedCheck } from '@/features/word-checks/index.ts';
import {
  CLASS_MISTAKES,
  checkPoolPath,
  classPath,
  courseLessonPath,
  grammarUnitPath,
  journeyPath,
  lessonPath,
  radicalPath,
  type PracticeMode,
} from '@/shared/config/index.ts';
import { practiceTitles, t } from '@/shared/i18n/index.ts';
import { romanNumeral } from '@/shared/lib/index.ts';
import type { IconName } from '@/shared/ui/index.ts';
import { exerciseIcons, practiceIcons } from '@/widgets/exercise-grid/index.ts';

export type ActivityName = {
  title: string;
  icon: IconName;
  place: string; // the lesson or story, or the characters written
  to?: string; // its page
};

const joined = (...parts: (string | undefined)[]) =>
  parts.filter(Boolean).join(' · ');

const isPracticeMode = (mode: string): mode is PracticeMode =>
  Object.hasOwn(practiceTitles, mode);

// "3:zh-en:1" in a class or "my-day:zh-en:1" in a story.
function practiceName(
  mode: string,
  part: string | undefined,
): Pick<ActivityName, 'title' | 'icon'> {
  if (!isPracticeMode(mode)) return { title: t.stats.mistakes, icon: 'target' };
  return {
    title: joined(practiceTitles[mode], part),
    icon: practiceIcons[mode],
  };
}

// "unit-1:swap:1" of the grammar course.
function grammarName(key: string): ActivityName {
  const [id = '', session] = key.split(':');
  const card = unitCard(id);
  return {
    title: isSessionId(session) ? sessionTitle(id, session) : t.stats.mistakes,
    icon: 'pencil',
    place: card
      ? `${t.grammar.unitN(card.n)} · ${card.title}`
      : t.grammar.title,
    ...(card && { to: grammarUnitPath(id) }),
  };
}

// "1:3:meaning", "1:c3p2:words", "1:c3:checkpoint", "1:review", "radical:yan:listen".
function exerciseName(key: string): ActivityName {
  const [first = '', owner = '', exercise = owner] = key.split(':');
  const named = isExercise(exercise)
    ? { title: t.exercises[exercise].title, icon: exerciseIcons[exercise] }
    : exercise === CLASS_MISTAKES
      ? { title: t.stats.mistakes, icon: 'target' as const }
      : exercise === 'practice'
        ? { title: t.journey.kinds.practice, icon: 'target' as const }
        : exercise === 'checkpoint'
          ? { title: t.journey.kinds.checkpoint, icon: 'medal' as const }
          : { title: t.journey.kinds.review, icon: 'restart' as const };
  if (first === 'radical') {
    const radical = radicalById(owner);
    return {
      ...named,
      place: joined(t.radicalLabel, radical?.form),
      ...(radical && { to: radicalPath(owner) }),
    };
  }
  const level = t.levelTitle(first);
  const [, lesson, part] = /^c(\d+)(?:p(\d+))?$/.exec(owner) ?? [];
  if (lesson)
    return {
      ...named,
      place: joined(
        level,
        t.lessonN(Number(lesson)),
        part && t.partN(Number(part)),
      ),
      to: courseLessonPath(first, Number(lesson)),
    };
  const topic = levelData(first)?.lessons.find(
    ({ id }) => id === Number(owner),
  );
  return topic
    ? {
        ...named,
        place: joined(level, topic.title),
        to: lessonPath(first, topic.id),
      }
    : { ...named, place: level, to: journeyPath(first) };
}

// Names activities; the classes, stories and checks they belong to are looked up once.
export function activityNamer(progress: Progress) {
  const owners = new Map<
    string,
    { place: string; to?: string; several: boolean }
  >();
  const classOwner = (id: string) => {
    const unit = classUnit(id, progress);
    return unit
      ? {
          place: unit.name,
          to: classPath(unit.id),
          several: unit.parts.length > 1,
        }
      : { place: t.myClasses, several: false };
  };
  const storyOwner = (id: string) => {
    const story = readingStory(id);
    return story
      ? {
          place: story.titleEn,
          to: storyPath(story),
          several: storyPractice(story).parts.length > 1,
        }
      : { place: t.stats.stories, several: false };
  };

  const checkOwner = (id: string) => {
    const check = startedCheck(progress, id);
    return {
      place: check?.title ?? t.checks.title,
      ...(check && { to: checkPoolPath(id) }),
      several: false,
    };
  };

  return (activity: Activity): ActivityName => {
    if (activity.kind === 'copybook')
      return {
        title: t.stats.copybook,
        icon: 'brush',
        place: activity.chars.map(({ char }) => char).join(' '),
      };
    if (activity.kind === 'day')
      return {
        title: t.stats.dayOnly,
        icon: 'calendar',
        place: t.stats.dayOnlyCounts(activity.chars, activity.answers),
      };
    const { kind, key } = activity;
    if (kind === 'exercise') return exerciseName(key);
    if (kind === 'grammar') return grammarName(key);
    const [id = '', mode = '', part] = key.split(':');
    const known = owners.get(`${kind}:${id}`);
    const { several, ...owner } =
      known ??
      (kind === 'class'
        ? classOwner(id)
        : kind === 'check'
          ? checkOwner(id)
          : storyOwner(id));
    if (!known) owners.set(`${kind}:${id}`, { several, ...owner });
    return {
      ...practiceName(mode, several ? romanNumeral(Number(part)) : undefined),
      ...owner,
    };
  };
}

// Queues of mistakes repeat a word until it is right, so they say nothing of the accuracy.
const isMistakesRound = (key: string) =>
  key.split(':').includes(CLASS_MISTAKES);

// The totals of a list of activities. `accuracy` is a share, undefined without any question.
export function activitySummary(activities: readonly Activity[]) {
  let seconds = 0;
  let right = 0;
  let total = 0;
  for (const activity of activities) {
    if (activity.kind === 'copybook' || activity.kind === 'day') continue;
    seconds += activity.seconds ?? 0;
    if (isMistakesRound(activity.key)) continue;
    right += activity.right;
    total += activity.total;
  }
  return {
    days: new Set(activities.map(({ day }) => day)).size,
    activities: activities.length,
    seconds,
    accuracy: total ? right / total : undefined,
  };
}

// The activities of each day, in the order they come.
export function byDay(activities: readonly Activity[]) {
  const days = new Map<string, Activity[]>();
  for (const activity of activities) {
    const list = days.get(activity.day);
    if (list) list.push(activity);
    else days.set(activity.day, [activity]);
  }
  return days;
}

// Characters written and questions answered.
const workOf = (activity: Activity) =>
  activity.kind === 'copybook'
    ? activity.chars.reduce((sum, { times }) => sum + times, 0)
    : activity.kind === 'day'
      ? activity.chars + activity.answers
      : activity.total;

// The shade of a day in the calendar, 0 to 4. Any practised day is at least 1.
export function dayLevel(activities: readonly Activity[] | undefined) {
  if (!activities?.length) return 0;
  const work = activities.reduce((sum, activity) => sum + workOf(activity), 0);
  return work < 10 ? 1 : work < 20 ? 2 : work < 40 ? 3 : 4;
}
