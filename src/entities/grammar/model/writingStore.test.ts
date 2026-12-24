// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  draftsValue,
  saveAssessment,
  saveDraft,
  submitWriting,
  writingsValue,
} from './writingStore.ts';

const text = '我看书。';
const assessment = {
  scores: { task: 3, grammar: 3, wordOrder: 3, vocabulary: 3, coherence: 3 },
  errors: [],
  correctedText: text,
  summary: '',
};
const refuse = () => {
  const setItem = localStorage.setItem.bind(localStorage);
  return vi
    .spyOn(Storage.prototype, 'setItem')
    .mockImplementation((key, value) => {
      if (key === 'hanzi:grammarWritings') throw new Error('QuotaExceeded');
      setItem(key, value);
    });
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it('hands a text in once, however often storage refused it', () => {
  saveDraft('unit-1', { text });
  const blocked = refuse();
  expect(submitWriting('unit-1', { text })).toBeUndefined();
  expect(submitWriting('unit-1', { text })).toBeUndefined();
  expect(writingsValue.get()).toEqual({});
  expect(draftsValue.get()['unit-1']).toEqual({ text });

  blocked.mockRestore();
  const { id } = submitWriting('unit-1', { text })!;
  expect(Object.keys(writingsValue.get())).toEqual([id]);
  expect(draftsValue.get()).toEqual({});
});

it('shows no assessment that was not saved', () => {
  const { id } = submitWriting('unit-1', { text })!;
  const blocked = refuse();
  expect(saveAssessment(id, assessment)).toBe(false);
  expect(writingsValue.get()[id]?.assessments).toEqual([]);

  blocked.mockRestore();
  expect(saveAssessment(id, assessment)).toBe(true);
  expect(writingsValue.get()[id]?.assessments).toHaveLength(1);
});
