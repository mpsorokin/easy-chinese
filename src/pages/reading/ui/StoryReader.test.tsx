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
import {
  loadStoryLines,
  readingStory,
  storyChapters,
} from '@/entities/story/index.ts';
import StoryReader from '@/pages/reading/ui/StoryReader.tsx';
import { t } from '@/shared/i18n/index.ts';
import { stubScrollIntoView } from '@/shared/lib/test/dom.ts';

const back = { to: '/reading', children: 'Reading' };

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('speaks the selected word and stops its audio when the word dialog closes', async () => {
  const story = readingStory('my-new-friend')!;
  const lines = await loadStoryLines(story.id);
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
      <StoryReader text={story} back={back} lines={lines} />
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

it('marks the sentence the recording reads and scrolls to it', async () => {
  const story = readingStory('my-new-friend')!;
  const lines = await loadStoryLines(story.id);
  let audio!: FakeAudio;
  class FakeAudio extends EventTarget {
    currentTime = 0;
    pause = vi.fn();
    constructor() {
      super();
      // oxlint-disable-next-line typescript/no-this-alias
      audio = this;
    }
    play = () => Promise.resolve();
  }
  vi.stubGlobal('Audio', FakeAudio);
  const scrolled = stubScrollIntoView();
  render(
    <MemoryRouter>
      <StoryReader
        text={story}
        back={back}
        lines={lines}
        starts={lines.map((_, i) => i * 4)}
      />
    </MemoryRouter>,
  );
  const rows = [...document.querySelectorAll('.story-sentence')];
  const marked = () => rows.filter((row) => row.ariaCurrent === 'true');
  const playTo = (time: number) =>
    act(() => {
      audio.currentTime = time;
      audio.dispatchEvent(new Event('timeupdate'));
    });

  fireEvent.click(screen.getByRole('button', { name: t.recordingPlay }));
  expect(marked()).toEqual([rows[0]]);
  playTo(9);
  expect(marked()).toEqual([rows[2]]);
  expect(scrolled.mock.contexts).toEqual([rows[0], rows[2]]);
  // Within one sentence the page stays where the reader has scrolled it.
  playTo(10);
  expect(scrolled).toHaveBeenCalledTimes(2);

  fireEvent.click(screen.getByRole('button', { name: t.recordingClose }));
  expect(marked()).toEqual([rows[0]]);
});

it('plays the piece of the recording with one sentence of a long text', async () => {
  const [chapter] = storyChapters(readingStory('ordering-at-a-chinese-cafe')!);
  const lines = (await loadStoryLines('ordering-at-a-chinese-cafe')).slice(
    0,
    chapter!.lineCount,
  );
  const played: number[] = [];
  class FakeAudio extends EventTarget {
    currentTime = 0;
    readyState = 1;
    pause = vi.fn();
    play = () => {
      played.push(this.currentTime);
      return Promise.resolve();
    };
  }
  vi.stubGlobal('Audio', FakeAudio);
  stubScrollIntoView();
  render(
    <MemoryRouter>
      <StoryReader
        text={chapter!}
        back={back}
        lines={lines}
        starts={lines.map((_, i) => i * 4)}
        recordedSentences
      />
    </MemoryRouter>,
  );
  fireEvent.click(
    screen.getByRole('button', { name: t.recordingListenSentence(3) }),
  );
  expect(played).toEqual([8]);
  const rows = [...document.querySelectorAll('.story-sentence')];
  expect(rows.filter((row) => row.ariaCurrent === 'true')).toEqual([rows[2]]);
});
