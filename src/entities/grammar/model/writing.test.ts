import { expect, it } from 'vitest';
import { countSentences, insertPiece, MAX_TEXT } from './writing.ts';

it.each([
  ['我每天早上喝茶。我明天看书！我后天做饭\n我今天开车', 4, 0],
  ['我每天早上喝茶. 我明天看书. 我后天做饭. 我今天开车.', 4, 0],
  ['我每天早上喝茶．我明天看书．', 2, 0],
  // The time tells two sentences apart, in digits too.
  ['我每天7点吃饭。我每天8点吃饭。', 2, 0],
  ['我每天7:15吃饭。我每天7:30吃饭。', 2, 0],
  ['我明天7.30吃饭。', 1, 0],
  // The same sentence, however it is written.
  ['我每天7点吃饭。我每天七点吃饭。我 每天七点，吃饭。', 1, 2],
  // Digits do not make a sentence out of a word or two.
  ['7:30吃饭。明天。', 0, 2],
  ['... 。\n', 0, 0],
])('counts the sentences of %j', (text, counted, ignored) => {
  expect(countSentences(text)).toEqual({ counted, ignored });
});

it('puts a phrase in place of the selection, and never cuts the text for it', () => {
  expect(insertPiece('我喝茶。', '今天', 1, 1)).toBe('我今天喝茶。');
  expect(insertPiece('我喝茶。', '看书', 1, 3)).toBe('我看书。');

  const text = `${'我'.repeat(MAX_TEXT - 2)}。`;
  expect(insertPiece(text, '今', 0, 0)).toHaveLength(MAX_TEXT);
  expect(insertPiece(text, '今天', 0, 0)).toBeUndefined();
  // What is replaced makes room.
  expect(insertPiece(text, '今天早上', 0, 3)).toBe(`今天早上${text.slice(3)}`);
});
