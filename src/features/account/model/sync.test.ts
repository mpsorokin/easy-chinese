// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import {
  activitiesOf,
  deleteActivities,
  emptyProgress,
  courseLessonKey,
  journeyKey,
  lessonKey,
  practiceKey,
  progressValue,
  saveAttempt,
  saveExercise,
  saveItemReviewed,
  markItemReviewed,
  recordMistake,
  savePractice,
  saveQuizAnswer,
  saveStep,
  saveStoryRead,
  srsAnswer,
  addDay,
  dayKey,
  type Grade,
  type Progress,
} from '@/entities/practice/index.ts';
import { addAttempt } from '@/entities/practice/model/charAttempts.ts';
import { deviceId } from '@/entities/practice/model/deviceId.ts';
import { RADICALS, radicalKey } from '@/entities/radical/index.ts';
import { readingStories } from '@/entities/story/index.ts';
import {
  setWordStatus,
  wordMarksValue,
  wordStatusesValue,
  handStatuses,
} from '@/entities/vocabulary/index.ts';
import { recordOutcome, storyPathValue } from '@/entities/story-path/index.ts';
import { hashDoc, toDocs, fromDocs } from '@/features/account/model/docs.ts';
import { syncNow } from '@/features/account/model/sync.ts';
import { CLASS_WRITING } from '@/shared/config/index.ts';
import { _resetStoredValues } from '@/shared/lib/storage.ts';

type Row = { version: number; schema: number; data: unknown };
type Change = { doc: string; base: number; schema: number; data: unknown };
type Args = { known: Record<string, number>; changes: Change[] };

// The sync_progress function of supabase/migrations, in memory.
const server = vi.hoisted(() => ({
  user: 'me',
  rows: new Map<string, unknown>(),
  calls: [] as unknown[],
  before: undefined as (() => void) | undefined,
  failure: undefined as number | undefined,
}));
const rows = server.rows as Map<string, Row>;
const calls = server.calls as Args[];

function respond({ known, changes }: Args) {
  server.before?.();
  const accepted: Record<string, number> = {};
  for (const { doc, base, schema, data } of changes) {
    const row = rows.get(doc);
    if (base === 0 ? row : row?.version !== base || row.schema > schema)
      continue;
    rows.set(doc, { version: base + 1, schema, data });
    accepted[doc] = base + 1;
  }
  const docs = [...rows]
    .filter(
      ([doc, row]) =>
        !(doc in accepted) &&
        (row.version !== known[doc] || changes.some((c) => c.doc === doc)),
    )
    .map(([doc, row]) => ({ doc, ...row }));
  return { accepted, docs };
}

vi.mock('@/shared/api/index.ts', () => ({
  loadSupabase: () =>
    Promise.resolve({
      auth: {
        getSession: () =>
          Promise.resolve({
            data: { session: { user: { id: server.user } } },
            error: null,
          }),
      },
      rpc: (_: string, args: Args) => ({
        abortSignal: () => {
          const sent = JSON.parse(JSON.stringify(args)) as Args;
          calls.push(sent);
          return Promise.resolve(
            server.failure === undefined
              ? {
                  data: JSON.parse(JSON.stringify(respond(sent))) as unknown,
                  error: null,
                  status: 200,
                }
              : { data: null, error: {}, status: server.failure },
          );
        },
      }),
    }),
}));

beforeEach(() => {
  rows.clear();
  calls.length = 0;
  server.user = 'me';
  server.before = undefined;
  server.failure = undefined;
});

// Several devices take turns with the one localStorage of the test.
function devices(count: number) {
  const saved: Record<string, string>[] = Array.from(
    { length: count },
    () => ({}),
  );
  let current = 0;
  const swap = (next: number) => {
    saved[current] = { ...localStorage };
    localStorage.clear();
    for (const [key, text] of Object.entries(saved[next]!))
      localStorage.setItem(key, text);
    _resetStoredValues();
    current = next;
  };
  return swap;
}

const here = () => toDocs(progressValue.get(), wordMarksValue.get());

it('carries progress to a second device and then has nothing to send', async () => {
  const use = devices(2);
  progressValue.set({ ...emptyProgress(), classPractice: { '3:zh-en:1': 4 } });
  setWordStatus('电脑', 'known');
  expect(await syncNow()).toBe('ok');
  expect([...rows.keys()].sort()).toEqual(['class:3', 'words']);

  use(1);
  expect(await syncNow()).toBe('ok');
  expect(progressValue.get().classPractice).toEqual({ '3:zh-en:1': 4 });
  expect(wordStatusesValue.get()).toEqual({ 电脑: 'known' });

  setWordStatus('电脑', 'new');
  expect(await syncNow()).toBe('ok');
  expect(calls.at(-1)!.changes.map(({ doc }) => doc)).toEqual(['words']);

  use(0);
  expect(await syncNow()).toBe('ok');
  expect(wordStatusesValue.get()).toEqual({}); // the reset did not come back
  expect(await syncNow()).toBe('ok');
  expect(calls.at(-1)!.changes).toEqual([]);
});

// Every kind of practice, saved by the functions its pages use.
const question = {
  kind: 'choice',
  prompt: '你',
  options: ['a', 'b'],
  answer: 0,
  reveal: '你',
  item: '你',
} as const;
const wrong = (source: string | undefined) =>
  saveQuizAnswer({ ...question, options: ['a', 'b'] }, source, 'wrong', true);
const practice: [string, string, () => void][] = [
  [
    'a copybook character',
    'hsk',
    () =>
      saveAttempt({
        char: '你',
        mode: 'copybook',
        grade: 3,
        mistakes: 0,
        at: Date.now(),
      }),
  ],
  [
    'an HSK topic',
    'hsk',
    () => saveExercise(lessonKey('1', 3), 'meaning', 3, 5),
  ],
  [
    'an HSK lesson part',
    'hsk',
    () => saveExercise(courseLessonKey('1', 3, 2), 'meaning', 2, 3),
  ],
  ['HSK dialogues', 'hsk', () => saveStoryRead(journeyKey('1', 3, 'story'))],
  [
    'a journey round',
    'hsk',
    () => saveStep(journeyKey('1', 3, 'practice', 2), 3),
  ],
  [
    'a journey checkpoint',
    'hsk',
    () => saveStep(journeyKey('1', 3, 'checkpoint'), 3),
  ],
  ['a journey review', 'hsk', () => wrong(undefined)],
  [
    'a class round',
    'class:3',
    () =>
      savePractice('class', practiceKey(3, 'zh-en', 1), 4, {
        right: 8,
        total: 10,
      }),
  ],
  [
    'class writing',
    'class:4',
    () =>
      savePractice('class', practiceKey(4, CLASS_WRITING, 1), 4, {
        right: 8,
        total: 10,
      }),
  ],
  ['a class mistake', 'class:5', () => wrong('class:5:zh-en:1')],
  ...readingStories.flatMap(({ id }): [string, string, () => void][] => [
    [
      `the story ${id}`,
      `story:${id}`,
      () => savePractice('story', practiceKey(id, 'zh-en', 1), 4),
    ],
    [`a mistake in ${id}`, `story:${id}`, () => wrong(`story:${id}:zh-en:1`)],
  ]),
  ...RADICALS.flatMap(({ id }): [string, string, () => void][] => [
    [
      `the radical ${id}`,
      'hsk',
      () => saveExercise(radicalKey(id), 'meaning', 3, 5),
    ],
    [
      `a mistake in ${id}`,
      `radical:${id}`,
      () => {
        wrong(`${radicalKey(id)}:meaning`);
        saveItemReviewed(radicalKey(id), '你');
      },
    ],
  ]),
  ['a word status', 'words', () => setWordStatus('电脑', 'known')],
];

it.each(practice)(
  'carries %s to another device in %s',
  async (_, doc, save) => {
    const use = devices(2);
    save();
    const saved = { ...progressValue.get() };
    delete saved.lastClassPractice; // stays on the device
    const words = wordMarksValue.get();
    expect(await syncNow()).toBe('ok');
    expect([...rows.keys()]).toContain(doc);

    use(1);
    expect(await syncNow()).toBe('ok');
    expect(progressValue.get()).toEqual(saved);
    expect(wordMarksValue.get()).toEqual(words);
  },
);

it('carries a deletion to another device, which cannot bring it back', async () => {
  const use = devices(2);
  const key = practiceKey(3, 'zh-en', 1);
  savePractice('class', key, 5, { right: 10, total: 10 });
  expect(await syncNow()).toBe('ok');
  use(1);
  expect(await syncNow()).toBe('ok');
  expect(activitiesOf(progressValue.get())).toHaveLength(1);

  use(0);
  const ids = activitiesOf(progressValue.get()).map(({ id }) => id);
  expect(deleteActivities(ids)).toBe(true);
  expect(await syncNow()).toBe('ok');

  use(1);
  expect(await syncNow()).toBe('ok');
  expect(activitiesOf(progressValue.get())).toEqual([]);
  expect(progressValue.get().classPractice?.[key]).toBeUndefined();

  use(0);
  expect(await syncNow()).toBe('ok');
  expect(activitiesOf(progressValue.get())).toEqual([]);
});

it('keeps an answer given while a sync is on its way', async () => {
  setWordStatus('电脑', 'known');
  server.before = () => {
    server.before = undefined;
    setWordStatus('瓶子', 'learning');
  };
  await syncNow();
  expect(wordStatusesValue.get()).toEqual({ 电脑: 'known', 瓶子: 'learning' });
  await syncNow();
  expect(rows.get('words')!.data).toEqual({ words: wordMarksValue.get() });
});

it('never mixes two accounts', async () => {
  setWordStatus('电脑', 'known');
  await syncNow();
  const before = { ...localStorage };
  server.user = 'someone else';
  calls.length = 0;
  expect(await syncNow()).toBe('owner');
  expect(calls).toEqual([]);
  expect({ ...localStorage }).toEqual(before);
});

it('leaves documents of a newer app alone', async () => {
  rows.set('words', { version: 7, schema: 99, data: { words: {} } });
  setWordStatus('电脑', 'known');
  expect(await syncNow()).toBe('update');
  expect(rows.get('words')!.version).toBe(7);
  expect(wordStatusesValue.get()).toEqual({ 电脑: 'known' });
});

it('sends everything again when the account lost its copy', async () => {
  setWordStatus('电脑', 'known');
  await syncNow();
  rows.clear();
  setWordStatus('瓶子', 'learning');
  expect(await syncNow()).toBe('ok');
  expect(rows.get('words')!.data).toEqual({ words: wordMarksValue.get() });
});

it('writes only the kind of data that came', async () => {
  rows.set('hsk', {
    version: 1,
    schema: 1,
    data: { journey: { '1:c3:story': { best: 3, at: 5 } } },
  });
  const onWords = vi.fn();
  const stop = wordStatusesValue.subscribe(onWords);
  expect(await syncNow()).toBe('ok');
  stop();
  expect(progressValue.get().journey).toEqual({
    '1:c3:story': { best: 3, at: 5 },
  });
  expect(onWords).not.toHaveBeenCalled();
});

it('tells a missing SDK from a bug', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  server.before = () => {
    throw new Error('error loading dynamically imported module');
  };
  expect(await syncNow()).toBe('offline');
  expect(log).not.toHaveBeenCalled();
  server.before = () => {
    throw new TypeError('x is undefined');
  };
  expect(await syncNow()).toBe('other');
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
});

it('changes nothing when the call fails', async () => {
  setWordStatus('电脑', 'known');
  for (const [status, result] of [
    [0, 'offline'],
    [540, 'offline'],
    [401, 'login'],
    [400, 'other'],
  ] as const) {
    server.failure = status;
    expect(await syncNow()).toBe(result);
  }
  expect(localStorage.getItem('hanzi:sync')).toBeNull();
});

it('asks for the documents again when the browser refused to store them', async () => {
  rows.set('words', {
    version: 3,
    schema: 1,
    data: { words: { 电脑: { status: 'known', at: 5 } } },
  });
  const setItem = localStorage.setItem.bind(localStorage);
  const spy = vi
    .spyOn(Storage.prototype, 'setItem')
    .mockImplementation((key, text) => {
      if (key === 'hanzi:vocabulary') throw new Error('QuotaExceededError');
      setItem(key, text);
    });
  expect(await syncNow()).toBe('storage');
  spy.mockRestore();
  _resetStoredValues();
  expect(await syncNow()).toBe('ok');
  expect(wordStatusesValue.get()).toEqual({ 电脑: 'known' });
});

it('ignores the order of keys and damaged documents', () => {
  expect(hashDoc({ a: 1, b: { c: 2, d: [3] } })).toBe(
    hashDoc({ b: { d: [3], c: 2 }, a: 1 }),
  );
  expect(hashDoc({ a: 1 })).not.toBe(hashDoc({ a: 2 }));
  expect(
    fromDocs([null, 'x', { words: { 你: 7 }, chars: 5, srs: { x: 1 } }]),
  ).toEqual({
    progress: emptyProgress(),
    words: {},
    writings: {},
    storyPath: {},
  });
});

it('keeps a grammar unit in a document of its own', () => {
  const id = 'unit-1:w-abcd1234';
  const writings = {
    [id]: { id, unit: 'unit-1', text: '我看书。', at: 5, assessments: [] },
  };
  const progress = {
    ...emptyProgress(),
    grammarPractice: { 'unit-1:swap:1': 4 },
    grammarPracticeStats: {
      'unit-1:swap:1': { tries: [{ stars: 4, right: 9, total: 10, at: 3 }] },
    },
    mistakes: { 'grammar:unit-1:swap-3': { at: 2 } },
  };
  const docs = toDocs(progress, {}, writings);
  expect(Object.keys(docs)).toEqual(['grammar:unit-1']);
  expect(fromDocs(Object.values(docs))).toEqual({
    progress,
    words: {},
    writings,
    storyPath: {},
  });
});

it('sends a chapter of Story Path with its class, without touching the class', async () => {
  const path = recordOutcome({}, 'lesson-11', 'plot/a', 'wrong', 5);
  const progress = { ...emptyProgress(), classPractice: { '11:zh-en:1': 5 } };
  const docs = toDocs(progress, {}, {}, path);
  expect(docs['class:11']).toEqual({
    classPractice: { '11:zh-en:1': 5 },
    storyPath: path,
  });
  const back = fromDocs(Object.values(docs));
  expect(back.storyPath).toEqual(path);
  expect(back.progress.classPractice).toEqual({ '11:zh-en:1': 5 });

  storyPathValue.set(path);
  expect(await syncNow()).toBe('ok');
  storyPathValue.set({});
  localStorage.removeItem('hanzi:sync');
  _resetStoredValues();
  expect(await syncNow()).toBe('ok');
  expect(storyPathValue.get()).toEqual(path);
  await syncNow();
  expect(storyPathValue.get()).toEqual(path);
});

it('keeps a check in a document of its own', () => {
  const id = 'check1-20261224-abc';
  const progress = {
    ...emptyProgress(),
    checkPools: { [id]: { stage: 'check1' as const, words: ['你'], at: 2 } },
    checkPractice: { [`${id}:zh-en:1`]: 4 },
    checkPracticeStats: {
      [`${id}:zh-en:1`]: { tries: [{ stars: 4, right: 9, total: 10, at: 3 }] },
    },
    mistakes: { [`check:${id}:你`]: { at: 2 } },
  };
  const words = {
    你: { status: 'known' as const, at: 0, dates: { known: 1 } },
  };
  const docs = toDocs(progress, words);
  expect(Object.keys(docs).sort()).toEqual([`check:${id}`, 'words']);
  expect(fromDocs(Object.values(docs))).toEqual({
    progress,
    words,
    writings: {},
    storyPath: {},
  });
});

// A random practice event; the same seed gives the same history.
function practise(random: () => number, now: number) {
  const pick = <T>(items: readonly T[]) =>
    items[Math.floor(random() * items.length)]!;
  const item = pick(['你', '好', '人']);
  const lesson = pick([1, 2]);
  const key = `${lesson}:zh-en:1`;
  const n = Math.floor(random() * 6);
  const grade = pick([1, 2, 3] as const);
  const better = (best: Grade | undefined): Grade =>
    best && best > grade ? best : grade;
  if (random() < 0.3) {
    vi.setSystemTime(now);
    setWordStatus(item, pick(handStatuses));
  }
  const device = deviceId();
  progressValue.update((p): Progress => {
    const day = dayKey(now);
    const seen = p.history?.[day] ?? { chars: 0, answers: 0 };
    const reviewed = `class:${pick([1, 2])}`;
    return {
      ...p,
      // As in the app, a best result never gets worse.
      chars: {
        ...p.chars,
        [item]: {
          best: better(p.chars[item]?.best),
          ...addAttempt(p.chars[item], device, n),
          lastAt: now,
        },
      },
      lessons: {
        '1:3': {
          meaning: {
            best: better(p.lessons['1:3']?.meaning?.best),
            at: now,
            stars: Math.max(p.lessons['1:3']?.meaning?.stars ?? 0, n),
          },
        },
      },
      journey: {
        '1:c3:story': {
          best: better(p.journey?.['1:c3:story']?.best),
          at: now,
        },
      },
      classPractice: {
        ...p.classPractice,
        [key]: Math.max(p.classPractice?.[key] ?? 0, n),
      },
      classPracticeStats: {
        ...p.classPracticeStats,
        [key]: {
          tries: [
            ...(p.classPracticeStats?.[key]?.tries ?? []),
            { stars: n, right: n, total: 5, at: now },
          ].slice(-20),
        },
      },
      storyPractice: {
        'my-day:zh-en:1': Math.max(p.storyPractice?.['my-day:zh-en:1'] ?? 0, n),
      },
      srs: { ...p.srs, [item]: srsAnswer(p.srs?.[item], n > 2, now) },
      daily: addDay(p.daily, now),
      history: { ...p.history, [day]: { ...seen, answers: seen.answers + 1 } },
      mistakes: recordMistake(
        n > 3
          ? markItemReviewed(
              p.mistakes,
              reviewed,
              pick(['你', '好', '人']),
              now,
            )
          : p.mistakes,
        `class:${key}`,
        item,
        now,
      ),
    };
  });
}

it('brings three devices to the same progress, whatever the order', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  let seed = 7;
  const random = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let story = 0; story < 150; story++) {
    rows.clear();
    localStorage.clear();
    _resetStoredValues();
    const use = devices(3);
    let now = Date.UTC(2026, 10, 1, 9);
    for (let step = 0; step < 24; step++) {
      now += Math.floor(random() * 30) * 3_600_000 + 1;
      use(Math.floor(random() * 3));
      practise(random, now);
      if (random() < 0.3) expect(await syncNow()).toBe('ok');
    }
    for (const device of [0, 1, 2, 0, 1]) {
      use(device);
      expect(await syncNow()).toBe('ok');
    }
    const copies: string[] = [];
    for (const device of [0, 1, 2]) {
      use(device);
      calls.length = 0;
      expect(await syncNow()).toBe('ok');
      expect(calls).toHaveLength(1);
      expect(calls[0]!.changes).toEqual([]); // nothing goes back and forth
      copies.push(hashDoc(here()));
    }
    expect(new Set(copies).size).toBe(1);
  }
  vi.useRealTimers();
});
