// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type {
  ChoiceQuestion,
  Question,
} from '@/entities/exercise/model/exercises.ts';
import type { QuizCallbacks } from '@/entities/hanzi/model/writer.ts';
import { _resetWordWritingStore } from '@/entities/word-writing/model/wordWritingStore.ts';
import QuizRunner, {
  AUTO_NEXT_MS,
  SKIP_REVEAL_MS,
} from '@/widgets/quiz/ui/QuizRunner.tsx';
import * as speech from '@/shared/lib/speech.ts';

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
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const run = (
  q: Question,
  canAddToMistakes = false,
  onComplete?: () => void,
) => {
  const onFinish = vi.fn();
  render(
    <QuizRunner
      questions={[q]}
      canAddToMistakes={canAddToMistakes}
      onComplete={onComplete}
      onFinish={onFinish}
    />,
  );
  return onFinish;
};

const choice = (prompt: string): Question => ({
  kind: 'choice',
  prompt,
  options: ['one', 'two', 'three', 'four'],
  answer: 0,
  reveal: prompt,
});

const tap = (text: string) =>
  fireEvent.click(screen.getByRole('button', { name: text }));

it('speaks the Chinese word from an English prompt before an answer is selected', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const speak = vi
    .spyOn(speech, 'speakChinese')
    .mockImplementation(() => undefined);
  run({
    kind: 'choice',
    mode: 'toWord',
    prompt: 'to buy',
    options: ['买', '做', '喜欢', '工作'],
    answer: 0,
    reveal: '买',
    audio: { text: '买' },
  });
  fireEvent.click(screen.getByRole('button', { name: /listen/i }));
  expect(speak).toHaveBeenCalledWith('买');
});

it('picks every character of the word from the tiles', () => {
  const onFinish = run({
    kind: 'build',
    mode: 'gap',
    prompt: 'to study',
    hint: 'xuéxí',
    cells: ['学', '习'],
    blanks: [0, 1],
    tiles: ['中', '习', '语', '学', '文'],
    tileLang: 'zh',
    reveal: '学习',
  });
  expect(screen.getByText('Pick the characters')).toBeTruthy();
  expect(document.querySelector('.quiz-built .given')).toBeNull();
  tap('学');
  tap('习');
  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 1, total: 1 });
});

it('builds the reading from syllable tiles', () => {
  const onFinish = run({
    kind: 'build',
    mode: 'reading',
    prompt: '学习',
    hint: 'to study',
    cells: ['xué', 'xí'],
    blanks: [0, 1],
    tiles: ['xí', 'xuě', 'xué', 'xì'],
    tileLang: 'pinyin',
    reveal: '学习',
  });
  tap('xué');
  tap('xì');
  expect(onFinish).toHaveBeenCalledWith(1, 0, { right: 0, total: 1 });
  expect(document.querySelector('.quiz-built.wrong')).toBeTruthy();
});

it('previews each character without answering and marks both choices after a mistake', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const speak = vi
    .spyOn(speech, 'speakChinese')
    .mockImplementation(() => undefined);
  const options = ['河', '海', '洗', '汉'];
  const finish = run({
    kind: 'choice',
    mode: 'toWord',
    optionLang: 'zh',
    prompt: 'sea',
    options,
    optionAudio: options,
    answer: 1,
    reveal: '海 · hǎi — sea',
  });

  expect(screen.getByText('Choose the character')).toBeTruthy();
  for (const option of options) {
    tap('Play ' + option);
    expect(speak.mock.lastCall?.[0]).toBe(option);
  }
  expect(finish).not.toHaveBeenCalled();
  tap('河');
  expect(
    screen
      .getByRole('button', { name: '河' })
      .querySelector('.write-icon-close'),
  ).toBeTruthy();
  expect(
    screen
      .getByRole('button', { name: '海' })
      .querySelector('.write-icon-check'),
  ).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain('海 · hǎi — sea');
});

it('chooses the Chinese word for a meaning', () => {
  const onFinish = run({
    kind: 'choice',
    mode: 'toWord',
    optionLang: 'zh',
    prompt: 'classmate',
    options: ['同学', '学习', '中文', '老师'],
    answer: 0,
    reveal: '同学',
  });
  expect(screen.getByText('Choose the word')).toBeTruthy();
  tap('同学');
  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 1, total: 1 });
});

const listeningQuestion: ChoiceQuestion = {
  kind: 'choice',
  mode: 'listenOnly',
  prompt: '你好',
  hint: 'nǐ hǎo',
  options: ['hello', 'busy', 'coffee', 'friend'],
  answer: 0,
  reveal: '你好 · nǐ hǎo - hello',
  audio: { text: '你好' },
};

it('waits for playback before accepting an English answer and revealing the text', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const speak = vi.spyOn(speech, 'speakChinese').mockImplementation(() => {});
  const onFinish = run(listeningQuestion);
  const hello = screen.getByRole<HTMLButtonElement>('button', {
    name: 'hello',
  });

  expect(speak).not.toHaveBeenCalled();
  expect(screen.queryByText('你好')).toBeNull();
  expect(screen.queryByText(/nǐ hǎo/)).toBeNull();
  expect(hello.disabled).toBe(true);

  tap('Play audio');
  expect(speak.mock.lastCall?.[0]).toBe('你好');
  expect(
    screen
      .getByRole('button', { name: 'Playing…' })
      .getAttribute('aria-disabled'),
  ).toBe('true');
  act(() => speak.mock.lastCall?.[1]?.onError?.('failed'));
  expect(screen.getByText(/Speech could not play/)).toBeTruthy();
  expect(hello.disabled).toBe(true);
  tap('Play audio');
  act(() => speak.mock.lastCall?.[1]?.onEnd?.());
  expect(hello.disabled).toBe(false);
  expect(screen.queryByText('你好')).toBeNull();
  tap('Replay');
  act(() => speak.mock.lastCall?.[1]?.onStop?.());
  expect(screen.getByRole('button', { name: 'Replay' })).toBeTruthy();
  tap('hello');

  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 1, total: 1 });
  const feedback = within(screen.getByRole('status'));
  expect(feedback.getByText('你好').getAttribute('lang')).toBe('zh-Hans');
  expect(feedback.getByText('nǐ hǎo')).toBeTruthy();
  expect(feedback.getByText('hello')).toBeTruthy();
  expect(hello.classList.contains('right')).toBe(true);
});

it('keeps the listening prompt hidden when speech synthesis is unavailable', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(false);
  run(listeningQuestion);

  expect(screen.getByText('This browser cannot read text aloud.')).toBeTruthy();
  expect(screen.queryByText('你好')).toBeNull();
  expect(
    screen.getByRole<HTMLButtonElement>('button', { name: 'hello' }).disabled,
  ).toBe(true);
});

it('shows the text of a listening question instead, where the round asks for it', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const speak = vi.spyOn(speech, 'speakChinese').mockImplementation(() => {});
  const onFinish = vi.fn();
  render(
    <QuizRunner
      questions={[listeningQuestion]}
      readUnheard
      onFinish={onFinish}
    />,
  );
  expect(screen.queryByText('你好')).toBeNull();
  tap('Play audio');
  act(() => speak.mock.lastCall?.[1]?.onError?.('failed'));
  expect(screen.getByText('你好')).toBeTruthy();
  tap('hello');
  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 1, total: 1 });
});

const pronunciationQuestion: ChoiceQuestion = {
  kind: 'choice',
  optionLang: 'pinyin',
  prompt: '好',
  options: ['hào', 'hǎo', 'hěn', 'wǒ'],
  optionAudio: ['号', '郝', '很', '我'],
  answer: 1,
  reveal: '好 · hǎo',
};

it('plays each pronunciation only on demand and grades only the pinyin choice', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const stop = vi.fn();
  const speak = vi.spyOn(speech, 'speakChinese').mockReturnValue(stop);
  const onFinish = run(pronunciationQuestion);

  expect(screen.getByText('好')).toBeTruthy();
  expect(speak).not.toHaveBeenCalled();
  for (const [index, option] of pronunciationQuestion.options.entries()) {
    tap(`Play ${option}`);
    expect(speak.mock.lastCall?.[0]).toBe(
      pronunciationQuestion.optionAudio?.[index],
    );
  }
  expect(stop).toHaveBeenCalledTimes(3);
  expect(onFinish).not.toHaveBeenCalled();
  const answer = screen.getByRole('button', { name: 'hǎo' });
  expect(answer.getAttribute('lang')).toBe('zh-Latn-pinyin');
  fireEvent.click(answer);
  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 1, total: 1 });
  expect(answer.classList.contains('right')).toBe(true);
});

it('accepts a pinyin answer even when audio is unavailable', () => {
  vi.spyOn(speech, 'canSpeak').mockReturnValue(false);
  const onFinish = run(pronunciationQuestion);
  expect(
    screen.getByRole<HTMLButtonElement>('button', { name: 'Play hǎo' })
      .disabled,
  ).toBe(true);
  tap('hào');
  expect(onFinish).toHaveBeenCalledWith(1, 0, { right: 0, total: 1 });
  expect(screen.getByText('Not quite')).toBeTruthy();
});

it('resumes a saved round at the first unanswered question', () => {
  const onFinish = vi.fn();
  const onProgress = vi.fn();
  render(
    <QuizRunner
      questions={[choice('人'), choice('大')]}
      initialAnswers={[{ right: false, reveal: '人' }]}
      onProgress={onProgress}
      onFinish={onFinish}
    />,
  );
  expect(screen.getByText('2 / 2')).toBeTruthy();
  tap('one');
  // It moves on by itself: nothing to come back to.
  expect(onProgress).toHaveBeenCalledWith(
    [
      { right: false, reveal: '人' },
      { right: true, reveal: '大' },
    ],
    false,
  );
  // One of two right → grade 1, three of five stars.
  expect(onFinish).toHaveBeenCalledWith(1, 3, { right: 1, total: 2 });
});

it('moves on after a right answer and waits after a wrong one', () => {
  vi.useFakeTimers();
  render(
    <QuizRunner questions={[choice('人'), choice('大')]} onFinish={vi.fn()} />,
  );
  tap('one');
  expect(screen.getByText('1 / 2')).toBeTruthy();
  expect(screen.getByText('Correct!')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Next ›' })).toBeNull();
  act(() => {
    vi.advanceTimersByTime(AUTO_NEXT_MS - 1);
  });
  expect(screen.getByText('1 / 2')).toBeTruthy();
  act(() => {
    vi.advanceTimersByTime(1);
  });
  expect(screen.getByText('2 / 2')).toBeTruthy();
  expect(screen.queryByText('Correct!')).toBeNull();

  tap('two');
  expect(screen.getByText('Not quite')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Next ›' })).toBeTruthy();
  act(() => {
    vi.advanceTimersByTime(AUTO_NEXT_MS);
  });
  expect(screen.getByText('2 / 2')).toBeTruthy();
});

it('keeps a right answer on screen until Next when the round advances by hand', () => {
  vi.useFakeTimers();
  render(
    <QuizRunner
      questions={[choice('人'), choice('大')]}
      manualNext
      onFinish={vi.fn()}
    />,
  );
  tap('one');
  expect(screen.getByText('Correct!')).toBeTruthy();
  act(() => {
    vi.advanceTimersByTime(AUTO_NEXT_MS);
  });
  expect(screen.getByText('1 / 2')).toBeTruthy();
  tap('Next ›');
  expect(screen.getByText('2 / 2')).toBeTruthy();
  expect(screen.getByText('大')).toBeTruthy();
});

it('ignores a second tap on the same option', () => {
  const onAnswer = vi.fn();
  render(
    <QuizRunner
      questions={[choice('人')]}
      onAnswer={onAnswer}
      onFinish={vi.fn()}
    />,
  );
  const option = screen.getByRole('button', { name: 'one' });
  fireEvent.click(option);
  fireEvent.click(option);
  expect(onAnswer).toHaveBeenCalledTimes(1);
  expect(onAnswer).toHaveBeenCalledWith(
    expect.objectContaining({ prompt: '人' }),
    'right',
    0,
  );
});

it('skips the feedback of a written word and opens the next question', async () => {
  const onAnswer = vi.fn();
  render(
    <QuizRunner
      questions={[
        {
          kind: 'write',
          prompt: 'one',
          hint: 'yī',
          answer: '一',
          reveal: '一 · yī',
          audio: { text: '一' },
        },
        choice('大'),
      ]}
      onAnswer={onAnswer}
      onFinish={vi.fn()}
    />,
  );
  await screen.findByText('0/8 repetitions');
  for (let i = 1; i <= 8; i++) {
    fireEvent.click(screen.getByRole('button', { name: 'Write glyph' }));
    await screen.findByText(`${i}/8 repetitions`);
  }
  expect(screen.queryByText('Correct!')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Next ›' }));
  expect(screen.getByText('2 / 2')).toBeTruthy();
  expect(screen.getByText('大')).toBeTruthy();
  expect(screen.queryByText('Correct!')).toBeNull();
  expect(screen.queryByText('一 · yī')).toBeNull();
  expect(onAnswer).toHaveBeenCalledTimes(1);
  expect(onAnswer).toHaveBeenCalledWith(
    expect.objectContaining({ kind: 'write', answer: '一' }),
    'right',
    0,
  );
});

it('keeps the given characters of a sentence and undoes a tile', () => {
  const onFinish = run({
    kind: 'build',
    mode: 'sentence',
    prompt: 'How are you?',
    cells: ['你', '好', '吗'],
    blanks: [1, 2],
    tiles: ['吗', '好', '很'],
    tileLang: 'zh',
    reveal: '你好吗',
  });
  expect(screen.getByText('Build the sentence')).toBeTruthy();
  const cells = () =>
    [...document.querySelectorAll('.quiz-built > span')].map(
      (cell) => cell.textContent,
    );
  expect(cells()).toEqual(['你', '', '']);
  tap('吗');
  expect(cells()).toEqual(['你', '吗', '']);
  tap('Undo');
  expect(cells()).toEqual(['你', '', '']);
  expect(onFinish).not.toHaveBeenCalled();
  tap('好');
  tap('吗');
  expect(onFinish).toHaveBeenCalledWith(3, 5, { right: 1, total: 1 });
  expect(document.querySelector('.quiz-built.right')).toBeTruthy();
});

it('opens a built answer again as it was left', () => {
  const question = {
    kind: 'build',
    prompt: 'hello',
    mode: 'build',
    cells: ['你', '好'],
    blanks: [0, 1],
    tiles: ['好', '你', '他'],
    tileLang: 'zh',
    reveal: '你好',
  } as const;
  const onAnswer = vi.fn();
  render(
    <QuizRunner
      questions={[
        {
          ...question,
          cells: [...question.cells],
          blanks: [...question.blanks],
          tiles: [...question.tiles],
        },
        choice('大'),
      ]}
      initialAnswers={[{ right: false, reveal: '你好', picked: [0, 1] }]}
      pendingReveal
      onAnswer={onAnswer}
    />,
  );
  expect(document.querySelector('.quiz-built')!.textContent).toContain('好你');
  expect(document.querySelector('.quiz-built.wrong')).toBeTruthy();
  expect(screen.getByText('Not quite')).toBeTruthy();
  tap('Next ›');
  expect(screen.getByText('2 / 2')).toBeTruthy();
  expect(onAnswer).not.toHaveBeenCalled();
});

it('offers Add to Mistakes only when the round records mistakes', () => {
  run(choice('一'));
  expect(screen.queryByRole('button', { name: 'Add to Mistakes' })).toBeNull();
});

it('reveals the last listening answer after a skip and moves to results automatically', () => {
  vi.useFakeTimers();
  vi.spyOn(speech, 'canSpeak').mockReturnValue(true);
  const onComplete = vi.fn();
  const onFinish = run(listeningQuestion, true, onComplete);
  tap('Add to Mistakes');
  const feedback = within(screen.getByRole('status'));
  expect(feedback.getByText('你好')).toBeTruthy();
  expect(feedback.getByText('nǐ hǎo')).toBeTruthy();
  expect(
    screen.getByRole('button', { name: 'hello' }).classList.contains('right'),
  ).toBe(true);
  expect(screen.getByRole('button', { name: 'Replay' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Next ›' })).toBeTruthy();
  expect(onFinish).toHaveBeenCalledWith(1, 0, { right: 0, total: 1 });

  act(() => {
    vi.advanceTimersByTime(SKIP_REVEAL_MS);
  });
  expect(onComplete).toHaveBeenCalledOnce();
});

it('hands the end of the round to onComplete instead of the result screen', () => {
  vi.useFakeTimers();
  const onComplete = vi.fn();
  render(<QuizRunner questions={[choice('一')]} onComplete={onComplete} />);
  tap('one');
  expect(onComplete).not.toHaveBeenCalled();
  act(() => {
    vi.advanceTimersByTime(AUTO_NEXT_MS);
  });
  expect(onComplete).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('button', { name: 'Again' })).toBeNull();
});
