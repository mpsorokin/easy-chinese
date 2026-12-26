// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadStoryGrammar } from '@/entities/story/model/storyGrammar.ts';
import { loadStoryLines } from '@/entities/story/model/storyLines.ts';
import {
  readingStories,
  storiesInFolder,
  storyChapters,
  storyPath,
} from '@/entities/story/model/readingStories.ts';
import {
  _resetProgressCache,
  _seedProgress,
} from '@/entities/practice/model/progressStore.ts';
import {
  loadSentenceStarts,
  storyAudio,
} from '@/pages/reading/model/storyAudio.ts';
import ReadingPage, {
  ReadingHskZeroPage,
  ReadingHskZeroPlusPage,
  ReadingLongTextPage,
  StoryChapterPage,
  StoryTextPage,
} from '@/pages/reading/ui/ReadingPage.tsx';
import {
  courseLessonPath,
  readingHskZeroPath,
  readingHskZeroPlusPath,
  readingLongTextPath,
} from '@/shared/config/paths.ts';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

// Loaded before the first render, so the text page does not wait for them.
await loadStoryLines('my-new-friend');
await loadSentenceStarts('my-new-friend');
await loadStoryLines('ordering-at-a-chinese-cafe');
await loadStoryGrammar('ordering-at-a-chinese-cafe');
await loadSentenceStarts('ordering-at-a-chinese-cafe-04');

function renderReading(entry: string) {
  return renderRoute(
    [
      { path: readingHskZeroPath, element: <ReadingHskZeroPage /> },
      { path: readingHskZeroPlusPath, element: <ReadingHskZeroPlusPage /> },
      { path: readingLongTextPath, element: <ReadingLongTextPage /> },
      { path: '/reading/:folder/:story', element: <ReadingPage /> },
      { path: '/reading/:folder/:story/read', element: <StoryTextPage /> },
      {
        path: '/reading/:folder/:story/read/:chapter',
        element: <StoryChapterPage />,
      },
      {
        path: '/reading/:folder/:story/practice/*',
        element: <h1>practice</h1>,
      },
      { path: '/reading/:story?', element: <ReadingPage /> },
      { path: '/hsk/:level/lessons/:lesson', element: <h1>lesson</h1> },
    ],
    entry,
  );
}

beforeEach(() => {
  stubDialog();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  _resetProgressCache();
});

it('counts the exercises passed in each story and gives gold for all of them', () => {
  // my-new-friend has five exercises in two parts.
  const modes = ['zh-en', 'en-zh', 'listen-zh', 'listen-en', 'pronunciation'];
  const rounds = modes.flatMap((mode) =>
    [1, 2].map((part) => `my-new-friend:${mode}:${part}`),
  );
  const card = () =>
    document.querySelector('a[href="/reading/hsk-0/my-new-friend"]')!;
  const seed = (last: number) =>
    _seedProgress({
      storyPractice: Object.fromEntries(
        rounds.map((key, i) => [key, i ? 4 : last]),
      ),
    });

  seed(3); // three stars do not pass
  renderReading(readingHskZeroPath);
  expect(card().textContent).toContain(t.medals.exercises(9, 10));
  expect(card().textContent).not.toContain(t.medals.gold);
  fireEvent.click(screen.getByRole('button', { name: t.medals.rulesTitle }));
  const rules = screen.getByRole('dialog', { name: t.medals.rulesTitle });
  expect(rules.textContent).toContain(t.medals.gold);
  expect(rules.textContent).not.toContain(t.medals.platinum);
  expect(rules.textContent).not.toContain('writing');

  cleanup();
  seed(4);
  renderReading(readingHskZeroPath);
  expect(card().textContent).toContain(t.medals.exercises(10, 10));
  expect(card().textContent).toContain(t.medals.gold);
});

it('marks only the stories that have a recording', () => {
  renderReading(readingHskZeroPath);
  const marked = screen
    .getAllByRole('img', { name: t.recordingBadgeLabel })
    .map((badge) => badge.closest('a')?.getAttribute('href'));
  const recorded = storiesInFolder('hsk-0').filter(({ id }) => storyAudio(id));
  expect(marked).toEqual(recorded.map((story) => storyPath(story)));
  expect(marked).toContain('/reading/hsk-0/what-time-shall-we-meet');
});

it('opens the HSK-0 folder with every story', () => {
  const withLessons = readingStories.find((story) => story.lessons)!;
  renderReading('/reading');
  expect(screen.getByRole('heading', { name: /阅读/ })).toBeTruthy();
  expect(screen.queryByRole('link', { name: t.vocabulary })).toBeNull();
  expect(screen.queryByRole('listitem')).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: /^HSK-0(?!\+)/ }));
  expect(
    screen.getByRole('heading', { level: 1, name: /^HSK-0(?!\+)/ }),
  ).toBeTruthy();
  expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  expect(document.querySelector('.reading-card-number')?.textContent).toBe(
    '01',
  );
  expect(document.querySelectorAll('a.reading-card')).toHaveLength(
    storiesInFolder('hsk-0').length,
  );
  const ranged = screen.getByRole('link', {
    name: new RegExp(withLessons.titleEn),
  });
  expect(ranged.textContent).toContain(
    t.readingLessons(...withLessons.lessons!),
  );
  const day = readingStories.find((story) => story.id === 'my-day')!;
  const daily = screen.getByRole('link', { name: new RegExp(day.titleEn) });
  expect(daily.textContent).toContain(day.level);
  expect(daily.textContent).not.toContain('HSK Lessons');
});

it('describes the reading folders and counts chapters only for long texts', () => {
  renderReading('/reading');
  const folders = screen.getByRole('navigation', { name: t.readingFolders });
  for (const [id, subtitle] of [
    ['hsk-0', t.readingHskZeroSubtitle],
    ['hsk-0-plus', t.readingHskZeroPlusSubtitle],
    ['hsk-1', t.readingHskOneSubtitle],
    ['long-text', t.readingLongTextSubtitle],
  ] as const) {
    const stories = storiesInFolder(id);
    const summary = t.readingStoryCount(stories.length);
    const chapters = stories.flatMap(storyChapters).length;
    const link = within(folders).getByText(subtitle).closest('a')!;
    expect(link.getAttribute('href')).toBe(`/reading/${id}`);
    expect(
      within(link).getByText(
        id === 'long-text' ? `${summary} · ${chapters} chapters` : summary,
      ),
    ).toBeTruthy();
  }
});

it('sends an unknown story back to the library', () => {
  renderReading('/reading/no-such-story');
  expect(screen.getByRole('heading', { name: /阅读/ })).toBeTruthy();
});

it('lists the HSK-1 stories and moves one under HSK-0 back to HSK-1', () => {
  renderReading('/reading/hsk-0/a-new-friend-in-shanghai');
  expect(
    screen.getByRole('heading', { level: 1, name: '上海的新朋友' }),
  ).toBeTruthy();
  expect(
    screen.getByRole('link', { name: t.readingHskOne }).getAttribute('href'),
  ).toBe('/reading/hsk-1');
  expect(
    screen
      .getByRole('link', { name: new RegExp(t.readingReadText) })
      .getAttribute('href'),
  ).toBe('/reading/hsk-1/a-new-friend-in-shanghai/read');
});

it('opens the HSK-0+ folder and leads its stories back to it', () => {
  const stories = storiesInFolder('hsk-0-plus');
  renderReading('/reading');
  fireEvent.click(screen.getByRole('link', { name: /^HSK-0\+/ }));
  expect(
    screen.getByRole('heading', { level: 1, name: /^HSK-0\+/ }),
  ).toBeTruthy();
  const cards = [...document.querySelectorAll('a.reading-card')];
  expect(cards.map((card) => card.getAttribute('href'))).toEqual(
    stories.map((story) => storyPath(story)),
  );
  const covers = cards.map((card) =>
    card.querySelector('img')!.getAttribute('src'),
  );
  expect(new Set(covers).size).toBe(stories.length);
  cleanup();
  renderReading(storyPath(stories[0]!));
  expect(
    screen
      .getByRole('link', { name: t.readingHskZeroPlus })
      .getAttribute('href'),
  ).toBe(readingHskZeroPlusPath);
});

it('moves an old story link into its HSK folder', () => {
  const story = readingStories.find((item) => item.id === 'my-new-friend')!;
  const href = (link: HTMLElement) => link.getAttribute('href');
  renderReading('/reading/my-new-friend?lesson=2');
  expect(storyPath(story, 2)).toBe('/reading/hsk-0/my-new-friend?lesson=2');
  const back = document.querySelector<HTMLElement>('.back-link')!;
  expect(back.textContent).toContain(t.lessonN(2));
  cleanup();
  renderReading('/reading/hsk-1/my-new-friend');
  expect(href(screen.getByRole('link', { name: t.readingHskZero }))).toBe(
    readingHskZeroPath,
  );
});

it('opens a story menu with its text, rounds by part and mistakes', () => {
  renderReading('/reading/hsk-0/my-new-friend');
  const story = readingStories.find((item) => item.id === 'my-new-friend')!;
  const read = screen.getByRole('link', {
    name: new RegExp(t.readingReadText),
  });
  expect(read.getAttribute('href')).toBe('/reading/hsk-0/my-new-friend/read');
  expect(
    screen.getByText(t.readingNewWords(story.newWords!.length)),
  ).toBeTruthy();
  const first = screen.getByRole('link', {
    name: t.classTranslationPart(t.classTranslation['zh-en'], 'I'),
  });
  expect(first.getAttribute('href')).toBe(
    '/reading/hsk-0/my-new-friend/practice/zh-en/1',
  );
  expect(
    screen
      .getByRole('link', {
        name: t.classTranslationPart(t.classPronunciation, 'II'),
      })
      .getAttribute('href'),
  ).toBe('/reading/hsk-0/my-new-friend/practice/pronunciation/2');
  expect(
    document.querySelectorAll('.class-action:not(.class-action-mistakes)'),
  ).toHaveLength(12);
  expect(
    screen
      .getByRole('link', { name: `${t.classMistakes}: ${t.classNoMistakes}` })
      .getAttribute('href'),
  ).toBe('/reading/hsk-0/my-new-friend/practice/mistakes');
  expect(screen.queryByRole('link', { name: /Writing/ })).toBeNull();
});

it('puts flashcards first in each part of a story', () => {
  const story = '/reading/hsk-1/a-new-friend-in-shanghai';
  renderReading(story);
  for (const [part, numeral] of ['I', 'II'].entries())
    expect(
      screen
        .getByRole('link', {
          name: t.classTranslationPart(t.flashcards.title, numeral),
        })
        .getAttribute('href'),
    ).toBe(`${story}/cards/${part + 1}`);
  expect(
    document.querySelector('.class-exercise-grid a')!.getAttribute('href'),
  ).toBe(`${story}/cards/1`);
});

it('opens a story from a lesson and toggles the readings', () => {
  renderReading('/reading/hsk-0/my-new-friend?lesson=2');
  const menuBack = document.querySelector('.back-link')!;
  expect(menuBack.textContent).toContain(t.lessonN(2));
  expect(menuBack.getAttribute('href')).toBe(courseLessonPath('1', 2));
  fireEvent.click(
    screen.getByRole('link', { name: new RegExp(t.readingReadText) }),
  );
  const back = document.querySelector('.back-link')!;
  expect(back.getAttribute('href')).toBe(
    '/reading/hsk-0/my-new-friend?lesson=2',
  );
  fireEvent.click(screen.getByRole('button', { name: t.readingPinyin }));
  expect(screen.getByText(/Wǒ de xīn péngyou/)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.readingEnglish }));
  expect(screen.getByText('Today is Monday.')).toBeTruthy();
  const word = document.querySelector<HTMLButtonElement>('.story-word');
  expect(word).toBeTruthy();
  fireEvent.click(word!);
  expect(screen.getByRole('dialog')).toBeTruthy();
});

it('ignores a lesson number outside the story', () => {
  renderReading('/reading/hsk-0/my-new-friend/read?lesson=9');
  expect(document.querySelector('.back-link')!.getAttribute('href')).toBe(
    '/reading/hsk-0/my-new-friend',
  );
  cleanup();
  renderReading('/reading/hsk-0/my-new-friend?lesson=9');
  expect(
    screen.getByRole('link', { name: t.readingHskZero }).getAttribute('href'),
  ).toBe(readingHskZeroPath);
});

const longText = '/reading/long-text/ordering-at-a-chinese-cafe';

it('opens a long text with its stories, which fold away, and exercises by topic', () => {
  const story = readingStories.find(({ chapters }) => chapters)!;
  renderReading('/reading');
  fireEvent.click(
    screen.getByRole('link', { name: new RegExp(`^${t.readingLongText}`) }),
  );
  const tile = document.querySelector('a.reading-card')!;
  expect(document.querySelectorAll('a.reading-card')).toHaveLength(
    storiesInFolder('long-text').length,
  );
  expect(tile.querySelector('.reading-card-pro')).toBeTruthy();
  fireEvent.click(tile);

  const cards = [...document.querySelectorAll('a.reading-card')];
  expect(cards.map((card) => card.getAttribute('href'))).toEqual(
    story.chapters!.map((_, i) => `${longText}/read/${i + 1}`),
  );
  expect(
    document.querySelector('.story-intro img')?.getAttribute('src'),
  ).toContain(`/${story.id}.webp`);
  for (const [i, chapter] of storyChapters(story).entries()) {
    expect(cards[i]!.querySelector('img')?.getAttribute('src')).toContain(
      `/${chapter.id}.webp`,
    );
  }
  expect(cards[3]!.textContent).toContain('04');
  expect(cards[3]!.textContent).toContain('红茶还是黑茶？');
  const stories = document.querySelector('details')!;
  expect(stories.open).toBe(true);
  stories.open = false;
  fireEvent(stories, new Event('toggle'));

  for (const [i, { title, words }] of story.topics!.entries()) {
    const topic = within(screen.getByRole('region', { name: title }));
    const tiles = topic.getAllByRole('link');
    expect(tiles.map((link) => link.getAttribute('href'))).toEqual([
      `${longText}/cards/${i + 1}`,
      ...['zh-en', 'en-zh', 'listen-zh', 'listen-en'].map(
        (mode) => `${longText}/practice/${mode}/${i + 1}`,
      ),
      `${longText}/write/${i + 1}`,
      `${longText}/practice/pronunciation/${i + 1}`,
    ]);
    expect(tiles[0]!.textContent).toContain(t.lessonWords(words.length));
  }
  expect(document.querySelectorAll('.class-action-mistakes')).toHaveLength(1);

  // The stories stay folded the next time.
  cleanup();
  renderReading(longText);
  expect(document.querySelector('details')!.open).toBe(false);
});

it('plays every story of a long text and marks the one that plays', () => {
  const sources: string[] = [];
  let audio!: FakeAudio;
  class FakeAudio extends EventTarget {
    currentTime = 0;
    readyState = 1;
    constructor(public src: string) {
      super();
      // oxlint-disable-next-line typescript/no-this-alias
      audio = this;
    }
    play() {
      sources.push(this.src);
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    }
    pause() {
      this.dispatchEvent(new Event('pause'));
    }
  }
  vi.stubGlobal('Audio', FakeAudio);
  renderReading(longText);
  const playing = () =>
    document.querySelector('.reading-card[aria-current]')?.getAttribute('href');
  expect(playing()).toBeUndefined();
  fireEvent.click(
    screen.getByRole('button', { name: new RegExp(t.readingPlayAll) }),
  );
  expect(playing()).toBe(`${longText}/read/1`);
  act(() => void audio.dispatchEvent(new Event('ended')));
  expect(playing()).toBe(`${longText}/read/2`);
  fireEvent.click(screen.getByRole('button', { name: t.recordingNextStory }));
  expect(playing()).toBe(`${longText}/read/3`);

  // Any story can be chosen from the playlist, which then closes.
  const openPlaylist = () => {
    fireEvent.click(screen.getByRole('button', { name: t.recordingPlaylist }));
    return within(screen.getByRole('dialog', { name: t.recordingPlaylist }));
  };
  const rows = openPlaylist().getAllByRole('button', { name: /^\d/ });
  expect(rows).toHaveLength(19);
  expect(rows.filter((row) => row.ariaCurrent === 'true')).toEqual([rows[2]]);
  fireEvent.click(rows[8]!);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(playing()).toBe(`${longText}/read/9`);
  // The one that plays goes on from where it is.
  fireEvent.click(openPlaylist().getByRole('button', { name: /^09/ }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(sources).toEqual(
    [1, 2, 3, 9].map((n) => storyAudio(`ordering-at-a-chinese-cafe-0${n}`)),
  );
});

it('reads one story of a long text, and leads other addresses back to its page', () => {
  renderReading(`${longText}/read/4`);
  expect(
    screen.getByRole('heading', { level: 1, name: '红茶还是黑茶？' }),
  ).toBeTruthy();
  expect(document.querySelectorAll('.story-sentence')).toHaveLength(25);
  expect(document.querySelector('.back-link')!.getAttribute('href')).toBe(
    longText,
  );
  for (const address of ['read', 'read/20', 'read/x']) {
    cleanup();
    renderReading(`${longText}/${address}`);
    expect(document.querySelectorAll('a.reading-card')).toHaveLength(19);
  }
});
