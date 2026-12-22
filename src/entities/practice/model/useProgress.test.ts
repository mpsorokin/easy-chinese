// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  saveQuizAnswer,
  saveAttempt,
  saveExercise,
  savePractice,
  saveStep,
  saveStoryRead,
  useProgress,
} from '@/entities/practice/model/useProgress.ts';
import { _resetProgressCache } from '@/entities/practice/model/progressStore.ts';
import { dayKey } from '@/entities/practice/model/daily.ts';

const attempt = (char: string) => ({
  char,
  mode: 'copybook',
  grade: 3 as const,
  mistakes: 0,
  at: 1,
});

describe('useProgress', () => {
  it('shares one copy between callers in the same tab', () => {
    renderHook(() => useProgress());
    const b = renderHook(() => useProgress());
    act(() => saveAttempt(attempt('人')));
    expect(b.result.current.best['人']).toBe(3);
    expect(localStorage.getItem('hanzi:progress')).toContain('人');
  });

  it('logs a finished character once and starts the streak', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveAttempt({ ...attempt('人'), at: Date.now() }));
    const day = dayKey(Date.now());
    expect(result.current.progress.history?.[day]).toEqual({
      chars: 1,
      answers: 0,
    });
    expect(result.current.progress.daily).toEqual({ day, streak: 1 });
  });

  it('reloads after a write from another tab', () => {
    const { result } = renderHook(() => useProgress());
    const stored = {
      version: 2,
      chars: { 大: { best: 2, attempts: 1, mistakes: 1, lastAt: 1 } },
      lessons: {},
    };
    act(() => {
      localStorage.setItem('hanzi:progress', JSON.stringify(stored));
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'hanzi:progress' }),
      );
    });
    expect(result.current.best['大']).toBe(2);
  });
});

describe('useProgress activity', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 0, 2));
  });
  afterEach(() => vi.useRealTimers());

  it('logs every quiz answer except skipped ones', () => {
    const { result } = renderHook(() => useProgress());
    const day = dayKey(Date.now());
    const question = {
      kind: 'choice',
      prompt: 'Pick a meaning',
      options: ['one', 'two'],
      answer: 0,
      reveal: 'one',
    } as const;
    const q = { ...question, options: [...question.options] };
    act(() => saveQuizAnswer(q, 'class:1:zh-en:1', 'wrong', true));
    expect(result.current.progress.srs).toBeUndefined();
    expect(result.current.progress.daily).toEqual({ day, streak: 1 });
    expect(result.current.progress.history?.[day]?.answers).toBe(1);

    act(() =>
      saveQuizAnswer({ ...q, item: '人' }, 'class:1:zh-en:1', 'right', true),
    );
    expect(result.current.progress.srs?.['人']?.box).toBe(1);
    expect(result.current.progress.history?.[day]?.answers).toBe(2);

    act(() =>
      saveQuizAnswer({ ...q, item: '大' }, 'class:1:zh-en:1', 'wrong', true),
    );
    expect(result.current.progress.srs?.['大']).toEqual({
      box: 0,
      due: Date.now(),
    });
    expect(result.current.progress.history?.[day]?.answers).toBe(3);

    act(() =>
      saveQuizAnswer({ ...q, item: '人' }, 'class:1:zh-en:1', 'skipped', true),
    );
    expect(result.current.progress.srs?.['人']?.box).toBe(1);
    expect(result.current.progress.history?.[day]?.answers).toBe(3);
    // Wrong or skipped, the word is on the list of the class, and nothing else about it.
    expect(result.current.progress.mistakes).toEqual({
      'class:1:人': { at: Date.now() },
      'class:1:大': { at: Date.now() },
    });
  });

  it('stores a lesson exercise grade', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveExercise('1:3', 'meaning', 2));
    expect(result.current.progress.lessons['1:3']?.meaning).toMatchObject({
      best: 2,
      at: Date.now(),
    });
  });

  it('counts the day of a finished step', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveStep('1:c1p1:practice', 1));
    expect(result.current.progress.journey?.['1:c1p1:practice']).toMatchObject({
      best: 1,
    });
    expect(result.current.progress.daily).toEqual({
      day: dayKey(Date.now()),
      streak: 1,
    });
  });

  it('counts the day of a story read, without answers of its own', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveStoryRead('1:c1:story'));
    expect(result.current.progress.journey?.['1:c1:story']).toMatchObject({
      best: 3,
    });
    const day = dayKey(Date.now());
    expect(result.current.progress.daily).toEqual({ day, streak: 1 });
    expect(result.current.progress.history).toEqual({
      [day]: { chars: 0, answers: 0 },
    });
  });
});

describe('class practice dates', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });
  afterEach(() => vi.useRealTimers());

  it('dates each finished round with the moment it ends, and keeps it after a reload', () => {
    const first = new Date(2026, 11, 12, 18, 30).getTime();
    const second = new Date(2026, 11, 14, 9, 5).getTime();
    vi.setSystemTime(first);
    savePractice('class', '1:zh-en:1', 3, { right: 10, total: 16 });
    vi.setSystemTime(second);
    savePractice('class', '1:zh-en:1', 5, { right: 16, total: 16 });

    // Read back from storage, as a new visit would.
    _resetProgressCache();
    const { result } = renderHook(() => useProgress());
    expect(result.current.progress.classPracticeStats?.['1:zh-en:1']).toEqual({
      tries: [
        { stars: 3, right: 10, total: 16, at: first },
        { stars: 5, right: 16, total: 16, at: second },
      ],
    });
  });
});
