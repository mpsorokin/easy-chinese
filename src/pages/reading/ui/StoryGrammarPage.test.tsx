// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { readingStories } from '@/entities/story/model/readingStories.ts';
import { loadStoryGrammar } from '@/entities/story/model/storyGrammar.ts';
import ReadingPage from '@/pages/reading/ui/ReadingPage.tsx';
import StoryGrammarPage from '@/pages/reading/ui/StoryGrammarPage.tsx';
import { t } from '@/shared/i18n/en.ts';
import { stubDialog } from '@/shared/lib/test/dom.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

// Loaded before the first render, so the pages do not wait for it.
const story = readingStories.find(
  ({ id }) => id === 'ordering-at-a-chinese-cafe',
)!;
const rules = (await loadStoryGrammar(story.id)).flatMap(({ rules }) => rules);
const [first, second] = rules as [
  (typeof rules)[number],
  (typeof rules)[number],
];
const longText = `/reading/long-text/${story.id}`;

const open = (entry: string) =>
  renderRoute(
    [
      { path: '/reading/:folder/:story', element: <ReadingPage /> },
      {
        path: '/reading/:folder/:story/grammar/:rule',
        element: <StoryGrammarPage />,
      },
    ],
    entry,
  );
const tiles = () => [...document.querySelectorAll('a.grammar-tile')];
const hrefs = () => tiles().map((tile) => tile.getAttribute('href'));
const pathOf = ({ id }: { id: string }) => `${longText}/grammar/${id}`;

beforeEach(() => stubDialog());
afterEach(() => {
  cleanup();
  localStorage.clear();
});

it('ends a long text with a tile per rule, which opens its page', () => {
  open(longText);
  expect(hrefs()).toEqual(rules.map(pathOf));
  expect(document.querySelector('main')!.lastElementChild!.textContent).toMatch(
    t.readingGrammar(rules.length),
  );
  fireEvent.click(tiles()[0]!);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    `${first.zh} ${first.title}`,
  );
  expect(document.querySelectorAll('.rule-example')).toHaveLength(8);
  expect(document.querySelector('.back-link')!.getAttribute('href')).toBe(
    longText,
  );
});

it('hides the pinyin and the English of the examples, on the next rule too', () => {
  open(pathOf(first));
  const { en } = first.examples[0]!;
  expect(document.querySelector('rt')).toBeTruthy();
  expect(screen.getByText(en)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.readingPinyin }));
  expect(document.querySelector('rt')).toBeNull();
  expect(screen.getByText(en)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: t.readingEnglish }));
  expect(screen.queryByText(en)).toBeNull();

  expect(hrefs()).toEqual([pathOf(second)]); // nothing before the first rule
  fireEvent.click(tiles()[0]!);
  expect(hrefs()).toEqual([pathOf(first), pathOf(rules[2]!)]);
  expect(document.querySelector('rt')).toBeNull();
  expect(screen.queryByText(second.examples[0]!.en)).toBeNull();
});

it('marks what the rule is about and opens the card of a tapped word', () => {
  open(pathOf(first));
  const marked = document.querySelectorAll('.rule-example')[0]!;
  const marks = [...marked.querySelectorAll('mark')];
  expect(marks.map((mark) => mark.textContent).join('')).toBe('还是');
  fireEvent.click(marks[0]!.closest('button')!);
  expect(screen.getByRole('dialog').textContent).toContain('还是');
});

it('leads an unknown rule back to the text', () => {
  open(`${longText}/grammar/no-such-rule`);
  expect(tiles()).toHaveLength(rules.length);
});
