// The whole course: 20 units in four chapters. A unit without content (units.ts) is shown as
// coming later. Titles only, so the overview does not load the exercises.
import type { SessionId, UnitId } from '@/entities/grammar/model/types.ts';
import { t } from '@/shared/i18n/index.ts';

export type UnitCard = {
  id: UnitId;
  n: number;
  title: string;
  zh: string; // what it is about, in Chinese
  about: string;
  // Known words (My Vocabulary) its exercises ask for.
  knownWords?: number;
  // Its own name for the rounds over its words, and its own hint of the round "Grow".
  wordsTitle?: string;
  growHint?: string;
};

export type Chapter = {
  n: number;
  title: string;
  exam: string;
  units: readonly UnitCard[];
};

type Entry = Omit<UnitCard, 'id' | 'n'>;

const plan: readonly { title: string; exam: string; units: Entry[] }[] = [
  {
    title: 'Sentence Foundations',
    exam: 'Sentence Foundations Exam',
    units: [
      {
        title: 'Talking About Time',
        zh: '时间',
        about: 'Days, parts of the day, clock time and where they go',
        knownWords: 20,
        wordsTitle: 'Time words',
        growHint: 'Add one more time',
      },
      {
        title: 'Daily Activities and Places',
        zh: '在哪儿',
        about: 'Time, place, verb, object: the full sentence',
        knownWords: 30,
        wordsTitle: 'Place words',
      },
      {
        title: 'Frequency and Habits',
        zh: '常常',
        about: '都, 经常, 有时候 and other words for how often',
        knownWords: 40,
        wordsTitle: 'Frequency words',
      },
      {
        title: 'Asking Questions',
        zh: '问问题',
        about: '吗, A-not-A and question words',
        knownWords: 55,
      },
      {
        title: 'Negation',
        zh: '不和没',
        about: '不 and 没, and everything so far together',
        knownWords: 65,
      },
    ],
  },
  {
    title: 'Everyday Communication',
    exam: 'Everyday Communication Exam',
    units: [
      { title: 'Wants and Plans', zh: '想和要', about: '想, 要, 需要' },
      { title: 'Can, May, Should', zh: '会和能', about: '会, 能, 可以, 应该' },
      { title: 'Where Things Are', zh: '在和有', about: '在, 有, 没有' },
      { title: 'Counting Things', zh: '量词', about: '个, 本, 杯, 张, 件' },
      { title: 'Completed Actions', zh: '了', about: '了 and 没' },
    ],
  },
  {
    title: 'Expanding Your Chinese',
    exam: 'Expanding Your Chinese Exam',
    units: [
      { title: 'Actions in Progress', zh: '正在', about: '正在, 在, 呢' },
      { title: 'Past Experiences', zh: '过', about: '过 and 没有……过' },
      { title: 'Ranges and Duration', zh: '从到', about: '从……到……' },
      { title: 'One After Another', zh: '先然后', about: '先……然后……, 再, 就' },
      { title: 'Reasons and Results', zh: '因为所以', about: '因为……所以……' },
    ],
  },
  {
    title: 'Independent Expression',
    exam: 'Final Grammar Exam',
    units: [
      { title: 'Comparisons', zh: '比', about: '比, 没有, 更, 最' },
      { title: 'Opinions and Emotions', zh: '觉得', about: '很, 太……了, 觉得' },
      {
        title: 'Before and After',
        zh: '以前以后',
        about: '以前, 以后, ……之后',
      },
      { title: 'With Other People', zh: '给和跟', about: '给, 跟, 和, 得' },
      { title: 'All Together', zh: '总复习', about: 'The whole course, mixed' },
    ],
  },
];

export const CHAPTERS: readonly Chapter[] = plan.map((chapter, c) => ({
  ...chapter,
  n: c + 1,
  units: chapter.units.map((unit, i) => {
    const n = plan.slice(0, c).reduce((sum, p) => sum + p.units.length, 0) + i;
    return { ...unit, n: n + 1, id: `unit-${n + 1}` as const };
  }),
}));

export const UNIT_CARDS = CHAPTERS.flatMap(({ units }) => units);
export const unitCard = (id: string | undefined) =>
  UNIT_CARDS.find((unit) => unit.id === id);

// What a round of a unit is called, and the line under it.
export const sessionTitle = (id: string | undefined, session: SessionId) =>
  (session === 'words' && unitCard(id)?.wordsTitle) ||
  t.grammar.sessions[session].title;
export const sessionHint = (id: string | undefined, session: SessionId) =>
  (session === 'grow' && unitCard(id)?.growHint) ||
  t.grammar.sessions[session].hint;
