// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { TextQuestion } from '@/entities/exercise/index.ts';
import type { QuizReview } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import QuizRunner from './QuizRunner.tsx';

const question = (item: string): TextQuestion => ({
  kind: 'text',
  label: 'Write in Chinese',
  prompt: 'I read in the evening.',
  answer: '我晚上看书。',
  accept: ['晚上我(看|读)书'],
  clue: 'wǎn shang',
  reveal: '我晚上看书。 · wǒ wǎn shang kàn shū',
  explanation: 'The time stands before the verb.',
  item,
});
const run = (exam = false, review?: QuizReview) => {
  const onReview = vi.fn();
  const onAnswer = vi.fn();
  const onFinish = vi.fn();
  const onProgress = vi.fn();
  render(
    <QuizRunner
      questions={[question('swap-1'), question('swap-2')]}
      manualNext
      exam={exam}
      review={review}
      onReview={onReview}
      onAnswer={onAnswer}
      onFinish={onFinish}
      onProgress={onProgress}
    />,
  );
  return { onAnswer, onFinish, onProgress, onReview };
};
const field = () => screen.getByLabelText<HTMLInputElement>(t.quizText.input);
const type = (value: string) => {
  fireEvent.change(field(), { target: { value } });
  fireEvent.submit(field().form!);
};
const button = (name: string) => screen.getByRole('button', { name });

it('takes another right answer and explains it', () => {
  const { onAnswer } = run();
  type('晚上我读书');
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), 'right', 0);
  expect(screen.getByText('The time stands before the verb.')).toBeTruthy();
  fireEvent.click(button(t.nextArrow));
  expect(field().value).toBe('');
});

it('shows the model answer and moves on with a mistake', () => {
  const { onAnswer, onProgress } = run();
  type('我看书晚上');
  expect(screen.getByText(t.quizText.order)).toBeTruthy();
  expect(onAnswer).not.toHaveBeenCalled();
  fireEvent.click(button(t.nextArrow));
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), 'wrong', 0);
  expect(onProgress).toHaveBeenCalledWith(
    [expect.objectContaining({ right: false, given: '我看书晚上' })],
    false,
  );
  expect(field().value).toBe('');
});

it('lets the learner say that an answer is right too', () => {
  const { onAnswer } = run();
  type('我傍晚看书');
  fireEvent.click(button(t.quizText.alsoRight));
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), 'right', 0);
});

it('gives a hint on request, and no way to call an empty answer right', () => {
  const { onAnswer } = run();
  fireEvent.click(button(t.quizText.clue));
  expect(screen.getByText('wǎn shang')).toBeTruthy();
  fireEvent.click(button(t.quizText.show));
  expect(
    screen.queryByRole('button', { name: t.quizText.alsoRight }),
  ).toBeNull();
  fireEvent.click(button(t.nextArrow));
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), 'wrong', 0);
});

it('has no way to call an answer right after the model was asked for', () => {
  const { onReview } = run();
  fireEvent.change(field(), { target: { value: '我傍晚看书' } });
  fireEvent.click(button(t.quizText.show));
  expect(onReview).toHaveBeenCalledWith({ given: '我傍晚看书', shown: true });
  expect(
    screen.queryByRole('button', { name: t.quizText.alsoRight }),
  ).toBeNull();
});

it('opens the comparison it was left at', () => {
  const { onAnswer } = run(false, { given: '我看书晚上' });
  expect(field().value).toBe('我看书晚上');
  expect(field().readOnly).toBe(true);
  expect(screen.getByText(t.quizText.order)).toBeTruthy();
  fireEvent.click(button(t.nextArrow));
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), 'wrong', 0);
  // The next question starts empty.
  expect(field().value).toBe('');
  expect(field().readOnly).toBe(false);
});

it('leaves Enter to the pinyin keyboard while it composes', () => {
  run();
  fireEvent.change(field(), { target: { value: 'wo' } });
  expect(fireEvent.keyDown(field(), { key: 'Enter', isComposing: true })).toBe(
    false,
  );
  expect(fireEvent.keyDown(field(), { key: 'Enter', keyCode: 229 })).toBe(
    false,
  );
  expect(fireEvent.keyDown(field(), { key: 'Enter' })).toBe(true);
});

it('says nothing of the answers in an exam', () => {
  const { onAnswer, onFinish } = run(true);
  expect(screen.queryByRole('button', { name: t.quizText.clue })).toBeNull();
  type('我看书晚上');
  expect(onAnswer).toHaveBeenCalledWith(expect.anything(), 'wrong', 0);
  expect(screen.queryByText(t.quizWrong)).toBeNull();
  expect(screen.queryByText(t.quizText.alsoRight)).toBeNull();
  type('我晚上看书');
  expect(onFinish).toHaveBeenCalledWith(expect.anything(), expect.anything(), {
    right: 1,
    total: 2,
  });
});
