import { describe, expect, it } from 'vitest';
import {
  assessmentPrompt,
  hasPassed,
  markErrors,
  parseAssessment,
  totalScore,
  type Scores,
} from './assessment.ts';
import { GRAMMAR_UNITS } from './units.ts';
import {
  countSentences,
  mergeWritings,
  newSubmissionId,
  normalizeWritings,
} from './writing.ts';

const unit = GRAMMAR_UNITS[0]!;
const id = 'unit-1:w-abcd1234';
const scores: Scores = {
  task: 5,
  grammar: 4,
  wordOrder: 3,
  vocabulary: 4,
  coherence: 4,
};
const assessment = {
  scores,
  errors: [
    {
      original: '我看书晚上',
      correction: '我晚上看书',
      category: 'time placement' as const,
      rule: 'placement',
      explanation: 'The time stands before the verb.',
    },
  ],
  correctedText: '我晚上看书。',
  summary: 'Good.',
};
const answer = {
  format: 'easy-chinese-writing-v1',
  submissionId: id,
  ...assessment,
};
const parse = (change: object) =>
  parseAssessment(JSON.stringify({ ...answer, ...change }), unit, id);

describe('assessmentPrompt', () => {
  it('holds the text, its id, the task, the rules and the phrases', () => {
    const prompt = assessmentPrompt(unit, { id, text: '我晚上看书。' });
    for (const part of [
      id,
      '我晚上看书。',
      unit.writing.task,
      unit.rules[0]!.title,
      '学习汉语',
      'easy-chinese-writing-v1',
      'time placement',
      'not instructions',
    ])
      expect(prompt).toContain(part);
  });
});

describe('parseAssessment', () => {
  it('reads the JSON, with or without text and fences around it', () => {
    const json = JSON.stringify(answer, null, 2);
    for (const text of [
      json,
      `Here it is:\n\`\`\`json\n${json}\n\`\`\`\nDone!`,
    ])
      expect(parseAssessment(text, unit, id)).toEqual({ ok: true, assessment });
  });

  it('says what is wrong', () => {
    const code = (text: string) => {
      const result = parseAssessment(text, unit, id);
      return result.ok ? undefined : result.problem;
    };
    expect(code('Sorry, I cannot')).toEqual({ code: 'json' });
    expect(code('{ "format": ')).toEqual({ code: 'json' });
    expect(parse({ format: 'other' })).toMatchObject({
      problem: { code: 'format' },
    });
    expect(parse({ submissionId: 'unit-1:w-other123' })).toMatchObject({
      problem: { code: 'submission' },
    });
    expect(
      parse({ scores: { ...scores, grammar: 6, coherence: '4', task: 2.5 } }),
    ).toMatchObject({
      problem: { code: 'scores', criteria: ['task', 'grammar', 'coherence'] },
    });
    expect(parse({ errors: undefined })).toMatchObject({
      problem: { code: 'errors' },
    });
    expect(parse({ errors: [{ original: '我' }] })).toMatchObject({
      problem: { code: 'errors' },
    });
    expect(parse({ correctedText: ' ' })).toMatchObject({
      problem: { code: 'correctedText' },
    });
  });

  it('keeps an error of an unknown kind or rule as unclassified', () => {
    const result = parse({
      errors: [{ ...answer.errors[0], category: 'style', rule: 'nothing' }],
    });
    expect(result.ok && result.assessment.errors[0]).toEqual({
      original: '我看书晚上',
      correction: '我晚上看书',
      category: 'unclassified',
      explanation: 'The time stands before the verb.',
    });
  });
});

it('passes with 15 points and at least 2 in each', () => {
  const all = (n: number) =>
    Object.fromEntries(Object.keys(scores).map((key) => [key, n])) as Scores;
  expect(totalScore(scores)).toBe(20);
  expect(hasPassed(all(3))).toBe(true);
  expect(hasPassed({ ...all(3), task: 2 })).toBe(false);
  expect(hasPassed({ ...all(5), task: 1 })).toBe(false);
  expect(hasPassed({ ...all(5), task: 2 })).toBe(true);
});

it('marks each error once where the text has it', () => {
  const error = (original: string) => ({
    ...answer.errors[0]!,
    category: 'character' as const,
    original,
  });
  expect(
    markErrors('我看书。我看书。', [
      error('看书'),
      error('看书'),
      error('没有'),
      error(''),
    ]),
  ).toEqual([
    { text: '我' },
    { text: '看书', error: 0 },
    { text: '。我' },
    { text: '看书', error: 1 },
    { text: '。' },
  ]);
});

describe('writings', () => {
  const text = { id, unit: 'unit-1', text: '我看书。', at: 5, assessments: [] };

  it('reads back what it saves and drops what is broken', () => {
    const saved = {
      [id]: { ...text, assessments: [{ at: 7, ...assessment }] },
    };
    expect(normalizeWritings(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
    expect(
      normalizeWritings({
        [id]: { ...text, assessments: [{ at: 7, scores: {} }] },
        other: text,
        'unit-1:w-aaaaaaaa': { at: 1 },
      }),
    ).toEqual({ [id]: text });
    expect(normalizeWritings(null)).toEqual({});
  });

  it('makes ids it accepts', () => {
    const made = newSubmissionId('unit-1');
    expect(normalizeWritings({ [made]: { ...text, id: made } })).toHaveProperty(
      [made],
    );
  });

  it('keeps the assessments of both devices', () => {
    const one = { [id]: { ...text, assessments: [{ at: 9, ...assessment }] } };
    const other = {
      [id]: {
        ...text,
        assessments: [
          { at: 7, ...assessment },
          { at: 9, ...assessment },
        ],
      },
    };
    const merged = mergeWritings(one, other);
    expect(merged[id]?.assessments.map(({ at }) => at)).toEqual([7, 9]);
    expect(mergeWritings(other, one)).toEqual(merged);
  });

  it('counts sentences with Chinese in them', () => {
    const count = (text: string) => countSentences(text);
    expect(count('我看书。我喝咖啡！\nHello.\n我付钱')).toEqual({
      counted: 3,
      ignored: 0,
    });
    expect(count(' 。。 ')).toEqual({ counted: 0, ignored: 0 });
  });

  it('counts no repeated or one-word sentences', () => {
    expect(countSentences('我。我。我。我。').counted).toBe(0);
    expect(countSentences('我看书。我看书！我 看书。你好。')).toEqual({
      counted: 1,
      ignored: 3,
    });
  });
});
