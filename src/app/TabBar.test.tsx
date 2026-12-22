// @vitest-environment jsdom
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import TabBar from '@/app/TabBar.tsx';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

afterEach(cleanup);

const open = (url: string) =>
  renderRoute([{ path: '*', element: <TabBar /> }], url);

describe('TabBar', () => {
  it('links to the main sections, the account last', () => {
    open('/');
    const links = within(
      screen.getByRole('navigation', { name: t.tabBar.label }),
    ).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/my-classes',
      '/hsk',
      '/reading',
      '/account',
    ]);
  });

  it.each([
    ['/', t.homeLabel, 'page'],
    ['/vocabulary', t.homeLabel, 'true'],
    ['/radicals/water', t.homeLabel, 'true'],
    ['/my-classes', t.tabBar.classes, 'page'],
    ['/my-classes/3', t.tabBar.classes, 'true'],
    ['/hsk/1/lessons/2', t.hsk, 'true'],
    ['/reading/hsk-1/story', t.reading, 'true'],
    ['/account', t.account.title, 'page'],
  ])('marks the section of %s', (url, name, current) => {
    open(url);
    const marked = screen
      .getAllByRole('link')
      .filter((link) => link.hasAttribute('aria-current'));
    expect(marked.map((link) => link.textContent)).toEqual([name]);
    expect(marked[0]?.getAttribute('aria-current')).toBe(current);
  });

  it.each([
    '/write/1',
    '/login',
    '/register',
    '/vocabulary/write/word',
    '/my-classes/3/practice/zh-en',
    '/my-classes/3/cards',
    '/hsk/1/topics/2/pinyin',
    '/hsk/1/lessons/2/exercise1',
    '/hsk/1/journey/review',
    '/reading/hsk-1/story/read',
    '/reading/hsk-1/story/cards',
    '/radicals/water/write',
  ])('stays away from %s', (url) => {
    open(url);
    expect(screen.queryByRole('navigation')).toBeNull();
  });
});
