import { describe, expect, it } from 'vitest';
import {
  isLiveRound,
  sessionKey,
  mistakeModes,
  pendingMistakes,
  questionFormat,
  recordMistake,
  type Mistakes,
} from '@/entities/practice/index.ts';
import {
  sentenceQuiz,
  type ChoiceQuestion,
} from '@/entities/exercise/index.ts';
import {
  buildMistakesReview,
  reviewedItems,
  reviewRounds,
  reviewSummary,
} from './mistakeReview.ts';

const choice = (word = '电脑'): ChoiceQuestion => ({
  kind: 'choice',
  prompt: word,
  options: ['computer', 'book', 'bottle', 'tea'],
  answer: 0,
  item: word,
  reveal: `${word} · diànnǎo — computer`,
  audio: { text: word },
});

it('groups repeated failures, keeps the question formats and interleaves different words', () => {
  let mistakes = recordMistake(
    undefined,
    choice(),
    'a:0',
    'class:1:zh-en:1',
    'wrong',
    123,
  );
  const audio = { ...choice(), mode: 'listenOnly' as const };
  mistakes = recordMistake(
    mistakes,
    audio,
    'b:0',
    'class:1:listen-en:1',
    'skipped',
    124,
  );
  mistakes = recordMistake(
    mistakes,
    choice('书'),
    'b:1',
    'class:1:zh-en:1',
    'wrong',
    125,
  );

  expect(
    reviewSummary(mistakes, 'class:1').rows.map(({ item, count }) => [
      item,
      count,
    ]),
  ).toEqual([
    ['电脑', 2],
    ['书', 1],
  ]);
  expect(reviewSummary(mistakes, 'class:2').rows).toEqual([]);
  const round = buildMistakesReview(mistakes, 'mixed', 'class:1');
  expect(round.map((q) => [q.reviewId, questionFormat(q)])).toEqual([
    ['a:0', 'meaning'],
    ['b:1', 'meaning'],
    ['b:0', 'listening'],
  ]);
  expect(buildMistakesReview(mistakes, 'writing', 'class:1')).toHaveLength(3);

  const beforeReview = mistakes;
  expect(
    recordMistake(
      mistakes,
      round[2]!,
      'c:2',
      'class:1:listen-en:1',
      'wrong',
      126,
    ),
  ).toBe(beforeReview);
  mistakes = recordMistake(mistakes, round[0]!, 'c:0', undefined, 'right', 127);
  expect(pendingMistakes(mistakes, 'class:1').map(([id]) => id)).toEqual([
    'b:0',
    'b:1',
  ]);
  expect(
    recordMistake(mistakes, round[0]!, 'c:0', undefined, 'right', 128),
  ).toBe(mistakes);
  expect(round).toHaveLength(3);
});

it('chooses a different format for repeat misses and leaves skipped review items pending', () => {
  let mistakes: Mistakes | undefined;
  for (const id of ['a:0', 'b:0'])
    mistakes = recordMistake(
      mistakes,
      choice(),
      id,
      'class:1:zh-en:1',
      'wrong',
      123,
    );
  const round = buildMistakesReview(mistakes, 'mixed', 'class:1');
  expect(round.map(questionFormat)).toEqual(['meaning', 'pinyin']);
  expect(
    recordMistake(mistakes, round[0]!, 'c:0', undefined, 'skipped', 124),
  ).toBe(mistakes);
  expect(pendingMistakes(mistakes, 'class:1')).toHaveLength(2);
  expect(round).toHaveLength(2);
});

it('only offers sentence assembly for a saved sentence', () => {
  const sentence = sentenceQuiz(
    [{ chars: ['我', '喝', '水'], py: 'wǒ hē shuǐ', en: 'I drink water' }],
    ['你', '吃'],
    1,
  )[0]!;
  const mistakes = recordMistake(
    undefined,
    sentence,
    'a:0',
    'class:1:sentence',
    'wrong',
    123,
  );
  expect(reviewSummary(mistakes, 'class:1').counts).toEqual(
    new Map([
      ['mixed', 1],
      ['sentence', 1],
    ]),
  );
  expect(buildMistakesReview(mistakes, 'sentence', 'class:1')[0]).toMatchObject(
    {
      mode: 'sentence',
      reviewId: 'a:0',
      cells: ['我', '喝', '水'],
    },
  );
  expect(buildMistakesReview(mistakes, 'writing', 'class:1')).toEqual([]);
});

it('keeps a story review apart from the classes and other stories, without writing', () => {
  const mistakes = recordMistake(
    undefined,
    choice(),
    'a:0',
    'story:my-new-friend:zh-en:1',
    'wrong',
    123,
  );
  expect(reviewSummary(mistakes, 'story:my-new-friend').rows).toHaveLength(1);
  expect(reviewSummary(mistakes, 'story:my-new').rows).toEqual([]);
  expect(reviewSummary(mistakes, 'class:1').rows).toEqual([]);
  expect(
    buildMistakesReview(mistakes, 'writing', 'story:my-new-friend'),
  ).toEqual([]);
});

describe('reviewRounds', () => {
  const question = {
    kind: 'choice' as const,
    prompt: '你',
    options: ['you', 'good', 'big', 'small'],
    answer: 0,
    reveal: '',
  };

  it('offers rounds with mistakes and unfinished ones, in mode order', () => {
    const counts = new Map([
      ['mixed', 3],
      ['meaning', 2],
    ] as const);
    const saved = { questions: [question, question], answers: [], at: 0 };
    const rounds = reviewRounds(
      counts,
      { [sessionKey('listening', 'class:1')]: saved },
      'class:1',
    );
    expect(rounds.map(({ mode, count }) => [mode, count])).toEqual(
      mistakeModes
        .filter((mode) => ['mixed', 'meaning', 'listening'].includes(mode))
        .map((mode) => [mode, mode === 'mixed' ? 3 : 2]),
    );
  });

  it('drops a saved round whose questions left were all reviewed elsewhere', () => {
    let mistakes: Mistakes | undefined;
    for (const [id, word] of [
      ['a:0', '电脑'],
      ['a:1', '书'],
    ] as const)
      mistakes = recordMistake(
        mistakes,
        choice(word),
        id,
        'class:1:zh-en:1',
        'wrong',
        123,
      );
    const round = buildMistakesReview(mistakes, 'mixed', 'class:1');
    // The first question answered in the mixed round, the second closed in another mode.
    mistakes = recordMistake(
      mistakes,
      round[0]!,
      'b:0',
      undefined,
      'right',
      124,
    );
    const saved = {
      questions: round,
      answers: [{ right: true, reveal: '' }],
      at: 0,
    };
    expect(isLiveRound(saved, mistakes)).toBe(true);
    const closed = recordMistake(
      mistakes,
      round[1]!,
      'c:0',
      undefined,
      'right',
      125,
    );
    expect(isLiveRound(saved, closed)).toBe(false);
    expect(
      reviewRounds(
        reviewSummary(closed, 'class:1').counts,
        { [sessionKey('mixed', '1')]: saved },
        '1',
        closed,
      ),
    ).toEqual([]);
  });

  it('offers nothing without mistakes or saved rounds', () => {
    expect(reviewRounds(new Map(), {}, 'class:1')).toEqual([]);
  });
});

it('lists the items worked through, the latest first, unless they wait again', () => {
  const scope = 'radical:yan';
  const at = (item: string, time: number, reviewedAt?: number) => ({
    source: `${scope}:meaning`,
    item,
    reason: 'wrong' as const,
    format: 'meaning' as const,
    question: { ...choice(item), reveal: `${item} · py-${item} — en-${item}` },
    at: time,
    ...(reviewedAt !== undefined && { reviewedAt }),
  });
  const mistakes: Mistakes = {
    'a:0': at('说', 1, 10),
    'a:1': at('话', 2, 20),
    'a:2': at('语', 3, 5),
    'a:3': at('语', 4),
    'a:4': { ...at('请', 1, 30), source: 'radical:shui:meaning' },
  };
  expect(reviewedItems(mistakes, scope)).toEqual([
    { item: '话', pinyin: 'py-话', meaning: 'en-话' },
    { item: '说', pinyin: 'py-说', meaning: 'en-说' },
  ]);
});
