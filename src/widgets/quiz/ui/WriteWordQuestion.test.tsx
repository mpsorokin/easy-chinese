// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { wordWriteQuestion } from '@/entities/practice/model/exercises.ts';
import { writingStatus } from '@/entities/word-writing/model/wordWriting.ts';
import WriteWordQuestion from '@/widgets/quiz/ui/WriteWordQuestion.tsx';
import WordWritingPractice from '@/features/word-writing/ui/WordWritingPractice.tsx';
import {
  _resetWordWritingStore,
  wordWritingJournals,
} from '@/entities/word-writing/model/wordWritingStore.ts';
import type { QuizCallbacks } from '@/entities/hanzi/model/writer.ts';

const status = (word: string) => writingStatus(wordWritingJournals()[word]);

vi.mock('@/entities/hanzi/model/useCharData.ts', () => ({
  useCharData: () => ({ status: 'ready' }),
}));

vi.mock('@/entities/hanzi/ui/WritingCell.tsx', () => ({
  default: ({ char, onComplete }: QuizCallbacks & { char: string }) => (
    <button
      data-char={char}
      onClick={() => onComplete?.({ totalMistakes: 0, paths: [] })}
    >
      Write glyph
    </button>
  ),
}));

afterEach(() => {
  cleanup();
  localStorage.clear();
  _resetWordWritingStore();
});

it('writes the three characters of 星期一 in order for exactly four repetitions', async () => {
  const word = '星期一';
  const open = () => render(<WordWritingPractice word={word} mode="reading" />);
  const firstView = open();
  await screen.findByText('0/4 repetitions');
  await screen.findByText('0/12 characters');

  for (const [i, char] of [...word.repeat(4)].entries()) {
    const input = screen.getByRole('button', { name: 'Write glyph' });
    expect(input.getAttribute('data-char')).toBe(char);
    fireEvent.click(input);
    await screen.findByText(`${i + 1}/12 characters`);
    if (i === 3) {
      firstView.unmount();
      open();
      await screen.findByText('4/12 characters');
    }
  }

  expect(screen.getByText('4/4 repetitions')).toBeTruthy();
  expect(screen.getByText('Practice complete')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Write glyph' })).toBeNull();
  expect(status(word)).toBe('known');
});

it('continues at 3/8 after reopening, restarts at 0/8, and restores the saved grade', async () => {
  const word = '一';
  const q = wordWriteQuestion({ w: word, py: 'yī', en: 'one' });
  const onAnswer = vi.fn();
  const open = () =>
    render(<WriteWordQuestion q={q} round="lesson:0" onAnswer={onAnswer} />);
  const writeUntil = async (from: number, to: number) => {
    for (let i = from; i <= to; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Write glyph' }));
      await screen.findByText(`${i}/8 repetitions`);
    }
  };

  const initial = open();
  await screen.findByText('0/8 repetitions');
  await writeUntil(1, 3);
  initial.unmount();

  const resumed = open();
  await screen.findByText('3/8 repetitions');
  fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
  await screen.findByText('0/8 repetitions');
  expect(status(word)).toBe('known');
  await writeUntil(1, 8);
  expect(screen.getByLabelText('3 out of 3 stars')).toBeTruthy();
  expect(onAnswer).toHaveBeenCalledTimes(0);
  resumed.unmount();

  open();
  await screen.findByLabelText('3 out of 3 stars');
  fireEvent.click(screen.getByRole('button', { name: /Next/ }));
  await waitFor(() => expect(onAnswer).toHaveBeenCalledExactlyOnceWith(true));
});

it('stores the journal in localStorage, so another visit resumes it', async () => {
  const word = '一';
  const view = render(<WordWritingPractice word={word} />);
  await screen.findByText('0/8 repetitions');
  fireEvent.click(screen.getByRole('button', { name: 'Write glyph' }));
  await screen.findByText('1/8 repetitions');
  view.unmount();
  _resetWordWritingStore();
  expect(localStorage.getItem('hanzi:wordWriting')).toContain('"passes"');
  render(<WordWritingPractice word={word} />);
  await screen.findByText('1/8 repetitions');
});
