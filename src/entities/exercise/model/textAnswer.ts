// Checks a typed Chinese answer against the model answer and patterns of the other right ones.
// A pattern is plain characters with two marks: (早上|上午) is one of several, [都] may be left
// out. Pure TypeScript.
import type { TextQuestion } from '@/entities/exercise/model/types.ts';
import { chineseNumber } from '@/shared/lib/index.ts';

// 2 o'clock is 两点, never 二点.
const hour = (n: number) => (n === 2 ? '两' : chineseNumber(n));
const minutes = (n: number) =>
  n === 0 ? '' : `${n < 10 ? '零' : ''}${chineseNumber(n)}分`;

// 8:30 and 8点30分 as they are read: 八点三十分.
const readDigits = (text: string) =>
  text
    .replace(
      /(\d{1,2})[:：](\d{2})/gu,
      (_, h: string, m: string) => `${hour(Number(h))}点${minutes(Number(m))}`,
    )
    .replace(/(\d{1,2})(?=点)/gu, (n) => hour(Number(n)))
    .replace(/(\d{1,2})/gu, (n) => chineseNumber(Number(n)));

// The answer without what does not matter: spaces, punctuation, full-width forms.
export const normalizeAnswer = (text: string, exact?: true) => {
  const plain = text.normalize('NFKC').replace(/\s+/gu, '');
  return (exact ? plain : readDigits(plain)).replace(/[\p{P}\p{S}]+/gu, '');
};

const toRegExp = (pattern: string) =>
  new RegExp(
    `^${pattern
      .replaceAll('(', '(?:')
      .replaceAll('[', '(?:')
      .replaceAll(']', ')?')}$`,
    'u',
  );

export type AnswerCheck =
  | 'right'
  | 'order' // the same characters as the model answer, in another order
  | 'different';

export function checkAnswer(
  { answer, accept, exact }: Pick<TextQuestion, 'answer' | 'accept' | 'exact'>,
  typed: string,
): AnswerCheck {
  const given = normalizeAnswer(typed, exact);
  const model = normalizeAnswer(answer);
  if (
    given === model ||
    accept.some((pattern) => toRegExp(pattern).test(given))
  )
    return 'right';
  const sorted = (text: string) => [...text].sort().join('');
  return sorted(given) === sorted(model) ? 'order' : 'different';
}
