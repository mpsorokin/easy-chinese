// How well each skill went in a list of activities, and what to practise for the weakest.
// Pure data.
import { radicalById } from '@/entities/radical/index.ts';
import { readingStory, storyPracticePath } from '@/entities/story/index.ts';
import type {
  Activity,
  Progress,
  RoundActivity,
} from '@/entities/practice/index.ts';
import { classPracticePlan, classUnit } from '@/features/journey/index.ts';
import { storyPractice } from '@/features/story-practice/index.ts';
import {
  courseQuizPath,
  exercisePath,
  isChoiceMode,
  radicalQuizPath,
} from '@/shared/config/index.ts';

export const SKILLS = [
  'reading',
  'recall',
  'listening',
  'pronunciation',
] as const;
export type Skill = (typeof SKILLS)[number];

// The skill an exercise is about. Mixed rounds (words, practice, checkpoints, reviews),
// writing and the queues of mistakes, which repeat a word until it is right, have none.
const SKILL_OF: ReadonlyMap<string, Skill> = new Map([
  ['zh-en', 'reading'],
  ['meaning', 'reading'],
  ['en-zh', 'recall'],
  ['toChar', 'recall'],
  ['listen-zh', 'listening'],
  ['listen-en', 'listening'],
  ['listen', 'listening'],
  ['listenMeaning', 'listening'],
  ['pronunciation', 'pronunciation'],
  ['pinyin', 'pronunciation'],
]);

// Fewer answers than this say nothing of a skill.
export const MIN_ANSWERS = 20;
// A skill this good is not called weak, even when the others are better.
const GOOD_ACCURACY = 0.9;

// "3:zh-en:1" of a class or a story, "1:c3p2:meaning" of a lesson or a radical.
const exerciseOf = ({ kind, key }: RoundActivity) =>
  kind === 'exercise' ? key.split(':').at(-1) : key.split(':')[1];

function skillOf(activity: Activity): Skill | undefined {
  if (activity.kind === 'copybook' || activity.kind === 'day') return undefined;
  return SKILL_OF.get(exerciseOf(activity) ?? '');
}

export type SkillStat = {
  skill: Skill;
  right: number;
  total: number;
  accuracy?: number; // a share, once there are enough answers
};

// The skills practised in the activities, in the order of SKILLS.
export function skillStats(activities: readonly Activity[]): SkillStat[] {
  const sums = new Map<Skill, { right: number; total: number }>();
  for (const activity of activities) {
    const skill = skillOf(activity);
    if (!skill || !('total' in activity)) continue;
    const { right, total } = sums.get(skill) ?? { right: 0, total: 0 };
    sums.set(skill, {
      right: right + activity.right,
      total: total + activity.total,
    });
  }
  return SKILLS.flatMap((skill) => {
    const sum = sums.get(skill);
    if (!sum?.total) return [];
    return [
      {
        skill,
        ...sum,
        ...(sum.total >= MIN_ANSWERS && { accuracy: sum.right / sum.total }),
      },
    ];
  });
}

// The skill to work on: clearly the least accurate of at least two that can be compared.
export function weakestSkill(stats: readonly SkillStat[]): Skill | undefined {
  const [first, second] = stats
    .flatMap(({ skill, accuracy }) =>
      accuracy === undefined ? [] : [{ skill, accuracy }],
    )
    .sort((a, b) => a.accuracy - b.accuracy);
  return first &&
    second &&
    first.accuracy < second.accuracy &&
    first.accuracy < GOOD_ACCURACY
    ? first.skill
    : undefined;
}

// The address of the exercise a round was of; undefined when it is no longer offered.
function roundPath(
  { kind, key }: RoundActivity,
  progress: Progress,
): string | undefined {
  const [owner = '', second = '', third = ''] = key.split(':');
  if (kind === 'exercise') {
    if (owner === 'radical')
      return radicalById(second) && radicalQuizPath(second, third);
    const [, lesson, part] = /^c(\d+)p(\d+)$/.exec(second) ?? [];
    if (lesson && part)
      return courseQuizPath(owner, Number(lesson), Number(part), third);
    return /^\d+$/.test(second)
      ? exercisePath(owner, Number(second), third)
      : undefined;
  }
  const part = Number(third);
  // A check is over once its words have passed.
  if (kind === 'grammar' || kind === 'check' || !isChoiceMode(second))
    return undefined;
  if (kind === 'class') {
    const unit = classUnit(owner, progress);
    if (!unit || unit.locked) return undefined;
    const { parts, modes, path } = classPracticePlan(unit);
    return part <= parts && modes.includes(second)
      ? path(second, parts > 1 ? part : undefined)
      : undefined;
  }
  const story = readingStory(owner);
  if (!story) return undefined;
  const { parts, modes } = storyPractice(story);
  return part <= parts.length && modes.includes(second)
    ? storyPracticePath(story, second, parts.length > 1 ? part : undefined)
    : undefined;
}

// The exercise of a skill to repeat: the one whose latest round went worst. `activities` come
// the latest first, so of two that went the same the later one is taken.
export function skillPractice(
  activities: readonly Activity[],
  skill: Skill,
  progress: Progress,
): { activity: RoundActivity; to: string } | undefined {
  const latest = new Map<string, RoundActivity>();
  for (const activity of activities) {
    if (skillOf(activity) !== skill || !('total' in activity)) continue;
    const id = `${activity.kind}:${activity.key}`;
    if (activity.total && !latest.has(id)) latest.set(id, activity);
  }
  const worst = [...latest.values()].sort(
    (a, b) => a.right / a.total - b.right / b.total,
  );
  for (const activity of worst) {
    const to = roundPath(activity, progress);
    if (to) return { activity, to };
  }
  return undefined;
}
