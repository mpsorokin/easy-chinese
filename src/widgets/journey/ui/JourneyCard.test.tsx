// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it } from 'vitest';
import type { Question } from '@/entities/exercise/index.ts';
import {
  emptyProgress,
  practiceKey,
  saveQuiz,
  sessionsValue,
  type Progress,
} from '@/entities/practice/index.ts';
import { vocabulary, wordStatusesValue } from '@/entities/vocabulary/index.ts';
import { t } from '@/shared/i18n/en.ts';
import JourneyCard from '@/widgets/journey/ui/JourneyCard.tsx';

const question: Question = {
  kind: 'choice',
  prompt: '人',
  options: ['person', 'a', 'b', 'c'],
  answer: 0,
  reveal: 'person',
};
const right = { right: true, reveal: 'person' };

// Rounds left at the given times, one answer into three.
function leave(rounds: Record<string, number>) {
  for (const key of Object.keys(rounds))
    saveQuiz(key, [question, question, question], [right]);
  const { quiz, story } = sessionsValue.get();
  sessionsValue.set({
    story,
    quiz: Object.fromEntries(
      Object.entries(quiz).map(([key, round]) => [
        key,
        { ...round, at: Date.now() - 10_000 + rounds[key]! },
      ]),
    ),
  });
}
const card = (progress: Progress = emptyProgress()) =>
  render(
    <MemoryRouter>
      <JourneyCard progress={progress} />
    </MemoryRouter>,
  );
const action = () => document.querySelector('.journey-card-cta')!;

afterEach(cleanup);

it('starts the first lesson, then continues the next step', () => {
  card();
  expect(action().textContent).toContain(t.journey.startLesson);
  cleanup();
  card({ ...emptyProgress(), classPractice: { '1:zh-en:1': 5 } });
  expect(action().textContent).toContain(t.journey.continue);
});

it('resumes the round left last, of the grammar or of a class', () => {
  leave({ 'grammar:unit-1:words:2': 2, 'class:1:zh-en:1': 1 });
  card();
  expect(
    screen.getByText(t.journey.grammarUnit(t.grammar.unitN(1))),
  ).toBeTruthy();
  expect(screen.getByText(t.journey.part(2))).toBeTruthy();
  expect(screen.getByText(t.journey.question(2, 3))).toBeTruthy();
  expect(action().textContent).toContain(t.journey.resume);
  expect(action().getAttribute('href')).toBe(
    '/grammar/unit-1/practice/words/2',
  );
  cleanup();

  leave({ 'grammar:unit-1:words:2': 1, 'class:1:zh-en:1': 2 });
  card();
  expect(action().getAttribute('href')).toContain(
    '/my-classes/1/practice/zh-en',
  );
});

it('follows a round left or finished in another tab', () => {
  leave({ 'grammar:unit-1:words:2': 1 });
  const other = localStorage.getItem('hanzi:sessions')!;
  sessionsValue.set({ quiz: {}, story: {} });
  card();
  expect(action().textContent).toContain(t.journey.startLesson);
  const write = (text: string) =>
    act(() => {
      localStorage.setItem('hanzi:sessions', text);
      window.dispatchEvent(
        new StorageEvent('storage', { key: 'hanzi:sessions' }),
      );
    });
  write(other);
  expect(action().getAttribute('href')).toBe(
    '/grammar/unit-1/practice/words/2',
  );
  write('{}');
  expect(action().textContent).toContain(t.journey.startLesson);
});

it('drops a round closed by a word that is no longer known, and brings it back', async () => {
  leave({ 'grammar:unit-1:swap:1': 1 });
  const know = (n: number) =>
    wordStatusesValue.set(
      Object.fromEntries(
        vocabulary.slice(0, n).map(({ w }) => [w, 'known' as const]),
      ),
    );
  know(20);
  card({
    ...emptyProgress(),
    grammarPractice: { [practiceKey('unit-1', 'words', 1)]: 5 },
  });
  const swap = '/grammar/unit-1/practice/swap/1';
  // Until the check is loaded the round is only assumed to be open.
  await import('@/widgets/journey/model/openRounds.ts');
  await act(async () => {});
  expect(action().getAttribute('href')).toBe(swap);
  act(() => void know(19));
  expect(action().getAttribute('href')).not.toBe(swap);
  act(() => void know(20));
  expect(action().getAttribute('href')).toBe(swap);
});

it('passes over a grammar round that is closed or not a round', async () => {
  // The exercises wait for known words; queues of mistakes are not offered here.
  leave({
    'grammar:unit-1:swap:1': 3,
    'grammar:unit-1:mistakes:2': 4,
    'grammar:unit-1:words:9': 5,
    'grammar:unit-1:words:1': 1,
  });
  card();
  await waitFor(() =>
    expect(action().getAttribute('href')).toBe(
      '/grammar/unit-1/practice/words/1',
    ),
  );
});
