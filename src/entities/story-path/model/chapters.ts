// The catalogue of Story Path: which lesson of My Classes leads to which stories, and the
// steps of every chapter. It is light, so the home page and the map can show a chapter
// without loading its exercises (chapterTasks.ts). A new chapter is an entry here and a file
// of tasks in data/; nothing else has to change.

// What a step practises. It decides how the step looks and which story its lines are from.
export const STEP_KINDS = [
  'vocabulary',
  'translation',
  'build',
  'connection',
  'plot',
  'role',
  'scene',
  'challenge',
] as const;
export type StepKind = (typeof STEP_KINDS)[number];

// `id` stays in saved progress and in the address: never change it.
export type PathStep = { id: string; kind: StepKind; title: string };

// Lines of a story, counted from 1, both ends included.
export type LineRange = readonly [from: number, to: number];
// `lines` are the short reading of the story: enough to answer every question about it.
export type StoryPart = { story: string; lines: readonly LineRange[] };

export type AreaId = 'first' | 'everyday' | 'plans';

export type PathChapter = {
  id: string; // 'lesson-11', kept in saved progress
  lesson: number; // of My Classes
  title: string;
  phrases: string; // what the lesson gives, in Chinese
  goal: string;
  seal: string; // the character on the award
  area: AreaId;
  main: StoryPart; // read in steps 4 to 6
  final: StoryPart; // where the same words meet other circumstances
  steps: readonly PathStep[];
};

export const pathAreas: readonly { id: AreaId; title: string; zh: string }[] = [
  { id: 'first', title: 'First conversations', zh: '初次见面' },
  { id: 'everyday', title: 'Everyday life', zh: '日常生活' },
  { id: 'plans', title: 'Plans and experiences', zh: '计划和经历' },
];

// One step of every kind, in the usual order.
const steps = (...titles: readonly string[]): readonly PathStep[] =>
  STEP_KINDS.map((kind, index) => ({
    id: kind,
    kind,
    title: titles[index] ?? kind,
  }));

export const pathChapters: readonly PathChapter[] = [
  {
    id: 'lesson-1',
    lesson: 1,
    title: 'Return the question',
    phrases: '你呢？ · 也 · 吗',
    goal: 'Answer, then ask the same thing back.',
    seal: '问',
    area: 'first',
    main: {
      story: 'my-new-classmate',
      lines: [
        [1, 6],
        [11, 11],
      ],
    },
    final: { story: 'evening-after-work', lines: [[6, 8]] },
    steps: steps(
      'Words for a first hello',
      'And you?',
      'Me too',
      'One little word, 呢',
      'A new classmate',
      'Answer as Anna',
      'A call on Friday evening',
      'This time you are busy',
    ),
  },
  {
    id: 'lesson-2',
    lesson: 2,
    title: 'Offer a drink',
    phrases: '要 · 想喝 · 不要',
    goal: 'Offer someone a drink, accept it or turn it down.',
    seal: '茶',
    area: 'first',
    main: {
      story: 'the-coffee-nobody-wants',
      lines: [
        [3, 6],
        [19, 21],
      ],
    },
    final: { story: 'at-the-coffee-shop', lines: [[2, 3]] },
    steps: steps(
      'Words around a cup',
      'Yes, please. No, thanks.',
      'Coffee for Dad',
      'Want or would like?',
      'Nobody wants coffee',
      'Offer and refuse',
      'Tea at the coffee shop',
      'No tea today',
    ),
  },
  {
    id: 'lesson-3',
    lesson: 3,
    title: 'Introduce a classmate',
    phrases: '是 · 不是 · 哪国人',
    goal: 'Say who someone is, and who they are not.',
    seal: '学',
    area: 'first',
    main: {
      story: 'the-student-who-isnt-a-student',
      lines: [
        [7, 8],
        [11, 12],
        [17, 18],
      ],
    },
    final: { story: 'my-new-friend', lines: [[2, 4]] },
    steps: steps(
      'People and countries',
      'Is he a teacher?',
      'Not a teacher, a student',
      'A polite question',
      'The man in the suit',
      'Clear up the mistake',
      'Anna in China',
      'Introduce another Anna',
    ),
  },
  {
    id: 'lesson-4',
    lesson: 4,
    title: 'Whose is it?',
    phrases: '谁的 · 是……的 · 什么',
    goal: 'Find out who a thing belongs to.',
    seal: '书',
    area: 'everyday',
    main: { story: 'whose-textbook', lines: [[2, 11]] },
    final: { story: 'the-wrong-chinese-notebook', lines: [[8, 12]] },
    steps: steps(
      'Things on the desk',
      'Mine, yours, whose?',
      'This dictionary is mine',
      'When the noun goes missing',
      'Two books on the table',
      'Find the owner',
      'The notebook full of drawings',
      'A dictionary in the library',
    ),
  },
  {
    id: 'lesson-5',
    lesson: 5,
    title: 'Talk about work',
    phrases: '做什么工作 · 在……工作',
    goal: 'Ask what someone does, and say where you work.',
    seal: '工',
    area: 'everyday',
    main: { story: 'dinner-with-my-chinese-friend', lines: [[14, 17]] },
    final: { story: 'my-new-home-in-bangkok', lines: [[13, 14]] },
    steps: steps(
      'Words about a job',
      'What do you do?',
      'First the place, then the work',
      'Ask and answer about a job',
      'Dinner with the family',
      'Questions at the table',
      'Working in Bangkok',
      'A new job for you',
    ),
  },
  {
    id: 'lesson-6',
    lesson: 6,
    title: 'Meet and introduce',
    phrases: '认识 · 请问 · 这是',
    goal: 'Talk to a stranger, and introduce two people.',
    seal: '友',
    area: 'everyday',
    main: {
      story: 'a-stranger-at-my-door',
      lines: [
        [6, 9],
        [12, 16],
        [20, 21],
      ],
    },
    final: { story: 'a-new-friend-in-shanghai', lines: [[7, 11]] },
    steps: steps(
      'Words for meeting people',
      'Nice to meet you',
      'Let me introduce you',
      'I am the one you want',
      'Who is Gao Fei?',
      'At the door',
      'A table in Shanghai',
      'Bring two friends together',
    ),
  },
  {
    id: 'lesson-7',
    lesson: 7,
    title: 'Find the floor and the room',
    phrases: '几层 · 几号 · 在哪儿',
    goal: 'Ask for a room, and say where you are.',
    seal: '楼',
    area: 'everyday',
    main: { story: 'room-204-doesnt-exist', lines: [[13, 20]] },
    final: { story: 'the-elevator-that-goes-nowhere', lines: [[10, 12]] },
    steps: steps(
      'Numbers and floors',
      'Where is Room 204?',
      'Second floor, number ten',
      'Reading a room number',
      'The missing room',
      'Not four, ten!',
      'Which floor are you on?',
      'Third floor, number eight',
    ),
  },
  {
    id: 'lesson-8',
    lesson: 8,
    title: 'Change the plan',
    phrases: '怎么样？ · 好吗？ · 太……了',
    goal: 'Suggest a plan, and another one when it rains.',
    seal: '雨',
    area: 'plans',
    main: {
      story: 'the-perfect-plan-for-a-bad-day',
      lines: [
        [4, 7],
        [10, 11],
      ],
    },
    final: { story: 'a-week-in-pattaya', lines: [[13, 14]] },
    steps: steps(
      'Weather and free time',
      'Shall we go?',
      'It is too cold',
      'Two uses of 怎么样',
      'Rain at noon',
      'Save the weekend',
      'An invitation in Pattaya',
      'Your own plan B',
    ),
  },
  {
    id: 'lesson-9',
    lesson: 9,
    title: 'Ask for help',
    phrases: '会 · 能 · 需要',
    goal: 'Say what you can do, and ask someone to help.',
    seal: '帮',
    area: 'plans',
    main: {
      story: 'can-my-brother-cook',
      lines: [
        [2, 6],
        [10, 10],
      ],
    },
    final: { story: 'my-phone-is-broken', lines: [[6, 10]] },
    steps: steps(
      'Words for asking',
      'Can you cook?',
      'I can, and I need',
      '会 or 能?',
      'Noodles without Mom',
      'In the kitchen',
      'At the phone shop',
      'Now it is the computer',
    ),
  },
  {
    id: 'lesson-10',
    lesson: 10,
    title: 'Good wishes and gifts',
    phrases: '祝 · 送给 · 还是',
    goal: 'Wish someone well, and give a present.',
    seal: '礼',
    area: 'plans',
    main: {
      story: 'the-gift-with-the-wrong-name',
      lines: [
        [8, 8],
        [13, 15],
        [17, 18],
      ],
    },
    final: {
      story: 'the-silent-day-in-bali',
      lines: [
        [1, 2],
        [7, 8],
      ],
    },
    steps: steps(
      'Words for a holiday',
      'Happy New Year!',
      'This one is for you',
      'A wish, a gift, a choice',
      'The mixed-up gifts',
      'Hand over the presents',
      'A silent New Year',
      'It is a birthday',
    ),
  },
  {
    id: 'lesson-11',
    lesson: 11,
    title: 'Making plans',
    phrases: '有时间吗？ · 恐怕不行 · 几点见？',
    goal: 'Turn an invitation down politely, and agree on another time.',
    seal: '约',
    area: 'plans',
    main: {
      story: 'the-invitation-i-cant-accept',
      lines: [
        [2, 2],
        [4, 5],
        [8, 12],
        [22, 22],
      ],
    },
    final: { story: 'what-time-shall-we-meet', lines: [[3, 5]] },
    steps: steps(
      'Words for making plans',
      'I am afraid I cannot',
      'Do you have time?',
      '有时间 and 有空',
      'Basketball or the exam',
      'Say no, offer Saturday',
      'What time shall we meet?',
      'Half past six at the cinema',
    ),
  },
];

export const pathChapter = (id: string | undefined) =>
  pathChapters.find((chapter) => chapter.id === id);

export const chapterOfLesson = (lesson: number) =>
  pathChapters.find((chapter) => chapter.lesson === lesson);

// The chapters a story belongs to, with the part it plays there.
export const chaptersOfStory = (story: string) =>
  pathChapters.flatMap((chapter) =>
    chapter.main.story === story
      ? [{ chapter, part: chapter.main }]
      : chapter.final.story === story
        ? [{ chapter, part: chapter.final }]
        : [],
  );

// The story a step takes its lines from.
export const storyPartOf = (chapter: PathChapter, kind: StepKind): StoryPart =>
  kind === 'scene' || kind === 'challenge' ? chapter.final : chapter.main;

export const linesIn = (ranges: readonly LineRange[]) =>
  ranges.reduce((sum, [from, to]) => sum + to - from + 1, 0);

export const inRanges = (ranges: readonly LineRange[], line: number) =>
  ranges.some(([from, to]) => line >= from && line <= to);
