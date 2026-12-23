import { expect, it } from 'vitest';
import type { ChoiceQuestion } from '@/entities/exercise/index.ts';
import { seeded } from '@/shared/lib/test/rng.ts';
import { itemsLeft, queueQuestions, splitQueues, withRetry } from './queue.ts';

const same = (x: string) => x;
const ask = (step: string, item: string): ChoiceQuestion => ({
  kind: 'choice',
  prompt: `${item}:${step}`,
  options: ['a', 'b', 'c', 'd'],
  optionAudio: ['A', 'B', 'C', 'D'],
  answer: 2,
  reveal: item,
  item,
});
const prompts = (list: readonly { prompt: string }[]) =>
  list.map(({ prompt }) => prompt);

const split = (
  words: readonly string[],
  saved?: Parameters<typeof splitQueues<string, ReturnType<typeof round>>>[2],
) => splitQueues(words, same, saved).map(({ entries }) => entries.join(''));
const round = (items: string) => ({
  questions: [...items].map((item) => ask('1', item)),
  answers: [],
});

it('cuts 11 words into queues of 6 and 5', () => {
  const words = [...'abcdefghijk'];
  expect(split(words)).toEqual(['abcdef', 'ghijk']);
  expect(split(words.slice(0, 6))).toEqual(['abcdef']);
  expect(split([])).toEqual([]);
});

it('keeps unfinished queues as they are, in their place on the list', () => {
  const words = [...'bcdefghijk'];
  // The second was begun, then the first too.
  expect(split([...'abcdefghijk'], [['x', round('ghijk')]])).toEqual([
    'abcdef',
    'ghijk',
  ]);
  const both = splitQueues(words, same, [
    ['x', round('ghijk')],
    ['y', round('bcdef')],
  ]);
  expect(both.map(({ saved }) => saved?.key)).toEqual(['y', 'x']);
  // Its word is not waiting any more.
  expect(split(words, [['x', round('az')]])).toEqual(['bcdefg', 'hijk']);
});

it('asks every exercise of every word once, words and exercises mixed', () => {
  const words = [...'abcdef'];
  const steps = ['1', '2', '3', '4', '5'];
  const asked = prompts(queueQuestions(words, steps, ask, seeded(1)));
  const inOrder = words.flatMap((w) => steps.map((s) => `${w}:${s}`));
  expect(asked).not.toEqual(inOrder);
  expect([...asked].sort()).toEqual(inOrder);
  // Neither words nor exercises come in blocks.
  const changes = (k: number) =>
    asked.filter((p, i) => i > 0 && p[k] !== asked[i - 1]![k]).length;
  expect(changes(0)).toBeGreaterThan(words.length);
  expect(changes(2)).toBeGreaterThan(steps.length);
});

it('brings a missed question back later, with its options moved together', () => {
  const questions = [...'abcd'].map((w) => ask('1', w));
  for (let seed = 0; seed < 30; seed++) {
    const next = withRetry(questions, 1, seeded(seed));
    expect(next).toHaveLength(5);
    expect(next.slice(0, 3)).toEqual(questions.slice(0, 3));
    const again = next.slice(3).find(({ item }) => item === 'b');
    if (again?.kind !== 'choice') throw new Error('choice expected');
    expect(again.options[again.answer]).toBe('c');
    expect(again.optionAudio).toEqual(
      again.options.map((o) => o.toUpperCase()),
    );
  }
  // The last question can only come straight back.
  expect(prompts(withRetry(questions, 3))).toEqual([
    ...prompts(questions),
    'd:1',
  ]);
});

it('counts a word as left while any question about it is', () => {
  const questions = [ask('1', 'a'), ask('1', 'b'), ask('2', 'a')];
  const answers = [{ right: true, reveal: '' }];
  expect([...itemsLeft({ questions, answers })].sort()).toEqual(['a', 'b']);
});
