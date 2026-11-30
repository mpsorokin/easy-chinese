// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import {
  _resetWordWritingStore,
  restartWordWriting,
  saveWordWriting,
  wordWritingJournals,
} from '@/entities/word-writing/model/wordWritingStore.ts';

const attempt = {
  id: 1,
  mode: 'standard',
  startedAt: 1,
  rounds: [],
  passes: [],
  current: { mistakes: [], assisted: false },
};

beforeEach(() => {
  localStorage.clear();
  _resetWordWritingStore();
});

it('drops a whole journal when one attempt is broken', () => {
  localStorage.setItem(
    'hanzi:wordWriting',
    JSON.stringify({
      你好: { word: '你好', attempts: [attempt, { id: 'nope' }] },
      好: { word: '好', attempts: [attempt] },
    }),
  );
  const journals = wordWritingJournals();
  expect(journals['你好']).toBeUndefined();
  expect(journals['好']?.attempts).toHaveLength(1);
});

it('stores a new series when a word is restarted', () => {
  restartWordWriting('你好', 'round-1', 'standard');
  expect(wordWritingJournals()['你好']?.attempts).toMatchObject([
    { mode: 'standard', rounds: ['round-1'] },
  ]);
});

it('returns undefined when the writing position is stale', () => {
  const saved = saveWordWriting(
    '你好',
    undefined,
    'standard',
    { id: 99, pass: 0, character: 0 },
    { mistakes: 1 },
  );
  expect(saved).toBeUndefined();
  const [opened] = wordWritingJournals()['你好']?.attempts ?? [];
  expect(opened?.current.mistakes).toEqual([]);
});
