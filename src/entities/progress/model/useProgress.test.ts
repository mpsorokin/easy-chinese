// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProgress } from '@/entities/progress/model/useProgress.ts';
import { XP } from '@/entities/progress/model/progress.ts';
import { _resetProgressCache } from '@/entities/progress/model/progressStore.ts';
import { dayKey } from '@/entities/progress/model/daily.ts';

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
    const a = renderHook(() => useProgress());
    const b = renderHook(() => useProgress());
    act(() => a.result.current.record(attempt('人')));
    expect(b.result.current.best['人']).toBe(3);
    expect(localStorage.getItem('hanzi:progress')).toContain('人');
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
    act(() => result.current.answer(undefined, false));
    expect(result.current.progress.srs).toBeUndefined();
    expect(result.current.progress.daily).toBeUndefined();
    expect(result.current.progress.history?.[day]?.answers).toBe(1);

    act(() => result.current.answer('人', true));
    expect(result.current.progress.srs?.['人']?.box).toBe(1);
    expect(result.current.progress.daily?.xp).toBe(XP.answer);

    act(() => result.current.answer('大', false));
    expect(result.current.progress.srs?.['大']).toEqual({
      box: 0,
      due: Date.now(),
    });
    expect(result.current.progress.daily?.xp).toBe(XP.answer);
    expect(result.current.progress.history?.[day]?.answers).toBe(3);
  });

  it('stores a lesson exercise grade', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.recordExercise('1:3', 'meaning', 2));
    expect(result.current.progress.lessons['1:3']?.meaning).toMatchObject({
      best: 2,
      at: Date.now(),
    });
  });

  it('pays the step bonus only for a passing grade', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.recordStep('1:c1p1:practice', 1));
    expect(result.current.progress.journey?.['1:c1p1:practice']).toMatchObject({
      best: 1,
    });
    expect(result.current.progress.daily).toBeUndefined();
    act(() => result.current.recordStep('1:c1p1:practice', 2));
    expect(result.current.progress.daily?.xp).toBe(XP.step);
  });

  it('pays the story bonus only the first time', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.readStory('1:c1:story'));
    expect(result.current.progress.journey?.['1:c1:story']).toMatchObject({
      best: 3,
    });
    expect(result.current.progress.daily?.xp).toBe(XP.story);
    act(() => result.current.readStory('1:c1:story'));
    expect(result.current.progress.daily?.xp).toBe(XP.story);
  });
});
