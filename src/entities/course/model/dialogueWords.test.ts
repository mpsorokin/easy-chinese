import { expect, it } from 'vitest';
import { dialogueTokens } from '@/entities/course/model/dialogueWords.ts';

const line = (text: string) => ({
  segments: [...text].map((t) => ({ t, py: 'x' })),
  en: '',
});
const words = new Set(['你好', '朋友', '好', '中国人', '中国']);
const isWord = (text: string) => words.has(text);
const texts = (text: string) =>
  dialogueTokens(line(text), isWord).map((token) => token.text);

it('takes the longest word at each position', () => {
  expect(texts('你好朋友')).toEqual(['你好', '朋友']);
  expect(texts('中国人。')).toEqual(['中国人', '。']);
});

it('leaves unknown characters and punctuation as single segments', () => {
  expect(texts('我是，')).toEqual(['我', '是', '，']);
});

it('keeps the segments of each word for the pinyin', () => {
  const [first] = dialogueTokens(line('朋友'), isWord);
  expect(first?.segments).toHaveLength(2);
});

it('keeps a multi-character segment whole', () => {
  const tokens = dialogueTokens(
    { segments: [{ t: '朋友', py: 'péngyou' }], en: '' },
    isWord,
  );
  expect(tokens).toEqual([
    { text: '朋友', segments: [{ t: '朋友', py: 'péngyou' }] },
  ]);
});
