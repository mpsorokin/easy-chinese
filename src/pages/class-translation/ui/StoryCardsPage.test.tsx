// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';
import StoryCardsPage from './StoryCardsPage.tsx';

const STORY = '/reading/hsk-1/a-new-friend-in-shanghai';
const render = (entry: string) =>
  renderRoute(
    [
      {
        path: '/reading/:folder/:story/cards/:part?',
        element: <StoryCardsPage />,
      },
      { path: '/reading/:folder/:story', element: <p>story</p> },
      { path: '/reading/:folder', element: <p>folder</p> },
    ],
    entry,
  );

afterEach(cleanup);

it('turns a word over to its three sentences', () => {
  render(`${STORY}/cards/2`);
  expect(
    screen
      .getByRole('link', { name: t.readingBackToStory })
      .getAttribute('href'),
  ).toBe(STORY);
  const card = screen.getByRole('button', {
    description: new RegExp(t.radicalCards.tapToFlip),
  });
  const word = card.querySelector(
    '.radical-flashcard-front .radical-flashcard-char',
  )!.textContent;
  fireEvent.click(card);
  const items = [
    ...screen
      .getByRole('region', { name: t.radicalCards.examples })
      .querySelectorAll('li'),
  ];
  expect(items).toHaveLength(3);
  for (const item of items)
    expect(
      [...item.querySelectorAll('u')].map((u) => u.textContent).join(''),
    ).toBe(word);
});

it('sends other addresses to the right place', () => {
  const at = (entry: string) => {
    const path = render(entry).router.state.location.pathname;
    cleanup();
    return path;
  };
  expect(at(`${STORY}/cards/3`)).toBe(STORY);
  expect(at('/reading/hsk-0/my-new-friend/cards')).toBe(
    '/reading/hsk-0/my-new-friend',
  );
  expect(at('/reading/hsk-0/a-new-friend-in-shanghai/cards/2')).toBe(
    `${STORY}/cards/2`,
  );
  expect(at('/reading/hsk-1/no-such-story/cards')).toBe('/reading/hsk-1');
});
