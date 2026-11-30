// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { readingStories } from '@/entities/story/model/readingStories.ts';
import StoryReader from '@/widgets/story-reader/ui/StoryReader.tsx';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('speaks the selected word and stops its audio when the word dialog closes', () => {
  const story = readingStories.find((entry) => entry.id === 'my-new-friend')!;
  const monday = '\u661f\u671f\u4e00';
  class Utterance {
    onend?: () => void;
    constructor(readonly text: string) {}
  }
  let current: Utterance | undefined;
  const speak = vi.fn((utterance: Utterance) => {
    current = utterance;
  });
  const cancel = vi.fn(() => {
    current = undefined;
  });
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance);
  vi.stubGlobal('speechSynthesis', {
    get speaking() {
      return current !== undefined;
    },
    pending: false,
    getVoices: () => [],
    speak,
    cancel,
  });

  const { container } = render(
    <MemoryRouter>
      <StoryReader story={story} />
    </MemoryRouter>,
  );
  const dialog = container.querySelector('dialog')!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  fireEvent.click(screen.getAllByRole('button', { name: monday })[0]!);
  const word = within(screen.getByRole('dialog', { name: monday }));
  expect(word.getByText('Monday')).toBeTruthy();
  expect(word.getByRole('combobox')).toBeTruthy();
  expect(speak).not.toHaveBeenCalled();

  fireEvent.click(word.getByRole('button', { name: 'Listen' }));
  expect(speak).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ text: monday, lang: 'zh-CN' }),
  );
  expect(word.getByRole('button', { name: 'Stop' })).toBeTruthy();
  act(() => {
    const finished = current;
    current = undefined;
    finished?.onend?.();
  });
  fireEvent.click(word.getByRole('button', { name: 'Listen' }));
  dialog.open = false;
  fireEvent(dialog, new Event('close'));
  expect(cancel).toHaveBeenCalledOnce();
});
