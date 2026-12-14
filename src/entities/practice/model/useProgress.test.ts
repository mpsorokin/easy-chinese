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
import { XP } from '@/entities/practice/model/progressUpdates.ts';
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
  beforeEach(() => {
    localStorage.clear();
    _resetProgressCache();
  });

  it('shares one copy between callers in the same tab', () => {
    renderHook(() => useProgress());
    const b = renderHook(() => useProgress());
    act(() => saveAttempt(attempt('人')));
    expect(b.result.current.best['人']).toBe(3);
    expect(localStorage.getItem('hanzi:progress')).toContain('人');
  });

  it('logs a finished character once, with its XP', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveAttempt({ ...attempt('人'), at: Date.now() }));
    const day = dayKey(Date.now());
    expect(result.current.progress.history?.[day]).toEqual({
      xp: XP.char,
      chars: 1,
      answers: 0,
    });
    expect(result.current.progress.daily?.xp).toBe(XP.char);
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

describe('useProgress rewards', () => {
  beforeEach(() => {
    localStorage.clear();
    _resetProgressCache();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 0, 2));
  });
  afterEach(() => vi.useRealTimers());

  it('logs a quiz answer and adds XP only when it is right', () => {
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
    act(() => saveQuizAnswer(q, 'a:0', 'lesson', 'wrong', true));
    expect(result.current.progress.srs).toBeUndefined();
    expect(result.current.progress.daily).toBeUndefined();
    expect(result.current.progress.history?.[day]?.answers).toBe(1);

    act(() =>
      saveQuizAnswer({ ...q, item: '人' }, 'a:1', 'lesson', 'right', true),
    );
    expect(result.current.progress.srs?.['人']?.box).toBe(1);
    expect(result.current.progress.daily?.xp).toBe(XP.answer);

    act(() =>
      saveQuizAnswer({ ...q, item: '大' }, 'a:2', 'lesson', 'wrong', true),
    );
    expect(result.current.progress.srs?.['大']).toEqual({
      box: 0,
      due: Date.now(),
    });
    expect(result.current.progress.daily?.xp).toBe(XP.answer);
    expect(result.current.progress.history?.[day]?.answers).toBe(3);

    act(() =>
      saveQuizAnswer({ ...q, item: '人' }, 'a:3', 'lesson', 'skipped', true),
    );
    expect(result.current.progress.srs?.['人']?.box).toBe(1);
    expect(result.current.progress.history?.[day]?.answers).toBe(3);
    expect(result.current.progress.mistakes?.['a:3']).toMatchObject({
      item: '人',
      reason: 'skipped',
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

  it('pays the step bonus only for a passing grade', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveStep('1:c1p1:practice', 1));
    expect(result.current.progress.journey?.['1:c1p1:practice']).toMatchObject({
      best: 1,
    });
    expect(result.current.progress.daily).toBeUndefined();
    act(() => saveStep('1:c1p1:practice', 2));
    expect(result.current.progress.daily?.xp).toBe(XP.step);
  });

  it('pays the story bonus only the first time', () => {
    const { result } = renderHook(() => useProgress());
    act(() => saveStoryRead('1:c1:story'));
    expect(result.current.progress.journey?.['1:c1:story']).toMatchObject({
      best: 3,
    });
    expect(result.current.progress.daily?.xp).toBe(XP.story);
    act(() => saveStoryRead('1:c1:story'));
    expect(result.current.progress.daily?.xp).toBe(XP.story);
  });
});

describe('class practice dates', () => {
  beforeEach(() => {
    localStorage.clear();
    _resetProgressCache();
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
