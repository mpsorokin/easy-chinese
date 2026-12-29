// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest';
import { _resetStoredValues } from '@/shared/lib/storage.ts';
import type {
  ChoiceQuestion,
  Question,
} from '@/entities/exercise/model/exercises.ts';
import { isQuestion } from '@/entities/exercise/model/questionValidation.ts';
import {
  SESSION_TTL_MS,
  WRITING_SESSION_TTL_MS,
  clearQuiz,
  clearStory,
  loadQuiz,
  loadSessions,
  saveQuiz,
  saveStory,
} from '@/entities/practice/model/sessionStore.ts';

const q = (prompt: string): ChoiceQuestion => ({
  kind: 'choice',
  prompt,
  options: ['a', 'b', 'c', 'd'],
  answer: 1,
  reveal: prompt,
});
const right = { right: true, reveal: 'x' };

describe('sessionStore', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(1_000_000);
  });
  afterEach(() => vi.useRealTimers());

  it('saves a round in progress and loads it back', () => {
    saveQuiz('1:c1p1:practice', [q('人'), q('大')], [right]);
    expect(loadQuiz('1:c1p1:practice')).toEqual({
      questions: [q('人'), q('大')],
      answers: [right],
      at: 1_000_000,
    });
  });

  it('drops rounds with no answers, finished rounds and cleared ones', () => {
    saveQuiz('a', [q('人')], []);
    expect(loadQuiz('a')).toBeUndefined();
    saveQuiz('b', [q('人')], [right]);
    expect(loadQuiz('b')).toBeUndefined();
    saveQuiz('c', [q('人'), q('大')], [right]);
    clearQuiz('c');
    expect(loadQuiz('c')).toBeUndefined();
  });

  it('keeps the open feedback of an answer, of the last one only after a skip', () => {
    const wrong = { right: false, reveal: 'x', picked: [2] };
    const reload = (questions: ChoiceQuestion[], answer: object) => {
      saveQuiz('p', questions, [{ ...wrong, ...answer }], 'round', true);
      _resetStoredValues();
      return loadQuiz('p');
    };
    expect(reload([q('人'), q('大')], {})).toMatchObject({
      pendingReveal: true,
      answers: [wrong],
    });
    expect(reload([q('人')], {})).toBeUndefined();
    expect(reload([q('人')], { skipped: true })).toMatchObject({
      pendingReveal: true,
    });
    expect(reload([q('人'), q('大')], { picked: ['2'] })).toBeUndefined();
  });

  it('keeps the tiles placed so far, also in the first question', () => {
    const build: Question = {
      kind: 'build',
      mode: 'order',
      prompt: 'I am busy',
      cells: ['我', '很', '忙'],
      blanks: [0, 1, 2],
      tiles: ['忙', '我', '很'],
      tileLang: 'zh',
      reveal: '我很忙',
    };
    const save = (draft?: number[]) =>
      saveQuiz(
        'r',
        [build],
        [],
        'round',
        undefined,
        undefined,
        undefined,
        draft,
      );
    save([1, 2]);
    _resetStoredValues();
    expect(loadQuiz('r')).toMatchObject({ answers: [], draft: [1, 2] });
    save([1, 7]); // no such tile
    _resetStoredValues();
    expect(loadQuiz('r')).not.toHaveProperty('draft');
    save([]);
    expect(loadQuiz('r')).toBeUndefined();
  });

  it('keeps the review of a typed answer, also of the first one', () => {
    const typed = {
      kind: 'text',
      label: 'Write',
      prompt: 'read',
      answer: '看书',
      accept: [],
      reveal: '看书',
    } as const;
    const questions = [{ ...typed, accept: [] }, q('人')];
    const review = { given: '书看' };
    const save = (list: typeof questions) =>
      saveQuiz('r', [...list], [], 'round', undefined, undefined, review);
    save(questions);
    _resetStoredValues();
    expect(loadQuiz('r')).toMatchObject({ answers: [], review });
    // Only a typed question has one.
    save([...questions].reverse());
    _resetStoredValues();
    expect(loadQuiz('r')).not.toHaveProperty('review');
  });

  it('restores the first word of a writing round before any quiz answer', () => {
    const questions = [
      {
        kind: 'write',
        prompt: 'hello',
        hint: 'ni hao',
        answer: '\u4f60\u597d',
        reveal: 'hello',
        audio: { text: '\u4f60\u597d' },
      },
    ] as const;
    saveQuiz('writing', [...questions], [], 'writing-round');
    vi.setSystemTime(1_000_000 + SESSION_TTL_MS + 1);
    expect(loadQuiz('writing')).toMatchObject({
      questions,
      answers: [],
      roundId: 'writing-round',
    });
  });

  it('forgets a writing round after its longer lifetime', () => {
    const write = {
      kind: 'write',
      prompt: 'hello',
      hint: 'ni hao',
      answer: '你好',
      reveal: 'hello',
      audio: { text: '你好' },
    } as const;
    saveQuiz('writing', [write], [], 'writing-round');
    vi.setSystemTime(1_000_000 + WRITING_SESSION_TTL_MS + 1);
    expect(loadQuiz('writing')).toBeUndefined();
  });

  it('forgets old work', () => {
    saveQuiz('a', [q('人'), q('大')], [right]);
    saveStory('1:c1:story', 3, 13);
    vi.setSystemTime(1_000_000 + SESSION_TTL_MS + 1);
    expect(loadSessions()).toEqual({ quiz: {}, story: {} });
  });

  it('keeps the dialogue step reached, from step 2 to the last one', () => {
    saveStory('1:c1:story', 1, 13);
    expect(loadSessions().story).toEqual({});
    saveStory('1:c1:story', 13, 13);
    expect(loadSessions().story['1:c1:story']).toMatchObject({
      step: 13,
      total: 13,
    });
    clearStory('1:c1:story');
    expect(loadSessions().story).toEqual({});
  });

  it('keeps only the 30 most recent rounds', () => {
    for (let i = 0; i < 31; i++) {
      vi.setSystemTime(1_000_000 + i);
      saveQuiz(`q${i}`, [q('人'), q('大')], [right]);
    }
    const keys = Object.keys(loadSessions().quiz);
    expect(keys).toHaveLength(30);
    expect(keys).not.toContain('q0');
    expect(keys).toContain('q30');
  });

  it('drops a stored key longer than 64 characters', () => {
    const ok = 'k'.repeat(64);
    const long = 'k'.repeat(65);
    saveQuiz(ok, [q('人'), q('大')], [right]);
    saveQuiz(long, [q('人'), q('大')], [right]);
    expect(loadQuiz(ok)).toBeDefined();
    expect(loadQuiz(long)).toBeUndefined();
  });

  it('does not keep a choice round that has no answers yet', () => {
    saveQuiz('plain', [q('人'), q('大')], [], 'choice-round');
    expect(loadQuiz('plain')).toBeUndefined();
  });

  it('keeps the attempt ID of a choice round for its normal lifetime', () => {
    saveQuiz('plain', [q('人'), q('大')], [right], 'choice-round');
    expect(loadQuiz('plain')?.roundId).toBe('choice-round');
    vi.setSystemTime(1_000_000 + SESSION_TTL_MS + 1);
    expect(loadQuiz('plain')).toBeUndefined();
  });

  it('drops a dialogue step of 0 or past the end', () => {
    saveStory('zero', 0, 4);
    saveStory('past', 5, 4);
    expect(loadSessions().story).toEqual({});
  });

  it('ignores broken stored data', () => {
    localStorage.setItem(
      'hanzi:sessions',
      JSON.stringify({
        quiz: {
          bad: { questions: [{ kind: 'choice' }], answers: [], at: 1_000_000 },
        },
        story: { s: { step: 9, total: 3, at: 1_000_000 } },
      }),
    );
    expect(loadSessions()).toEqual({ quiz: {}, story: {} });
    localStorage.setItem('hanzi:sessions', '{oops');
    expect(loadSessions()).toEqual({ quiz: {}, story: {} });
  });
});

describe('isQuestion', () => {
  it('checks each kind of question', () => {
    expect(isQuestion(q('人'))).toBe(true);
    expect(isQuestion({ ...q('人'), answer: 9 })).toBe(false);
    expect(
      isQuestion({
        kind: 'build',
        mode: 'gap',
        prompt: 'p',
        reveal: 'r',
        cells: ['学', '习'],
        blanks: [0, 1],
        tiles: ['学', '习', '中'],
        tileLang: 'zh',
      }),
    ).toBe(true);
    expect(
      isQuestion({
        kind: 'build',
        mode: 'gap',
        prompt: 'p',
        reveal: 'r',
        cells: ['学'],
        blanks: [3],
        tiles: [],
        tileLang: 'zh',
      }),
    ).toBe(false);
    expect(
      isQuestion({
        kind: 'write',
        prompt: 'p',
        hint: 'h',
        answer: '学习',
        reveal: 'r',
        audio: { text: '学习' },
      }),
    ).toBe(true);
    expect(isQuestion({ kind: 'other', prompt: 'p', reveal: 'r' })).toBe(false);
  });
});
