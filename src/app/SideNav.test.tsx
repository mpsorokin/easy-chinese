// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import SideNav from '@/app/SideNav.tsx';
import { t } from '@/shared/i18n/en.ts';
import { renderRoute } from '@/shared/lib/test/router.tsx';

afterEach(cleanup);

const open = (url: string) =>
  renderRoute([{ path: '*', element: <SideNav /> }], url);

describe('SideNav', () => {
  it('links to the sections, then to the practice', () => {
    open('/');
    expect(
      screen.getAllByRole('link').map((link) => link.getAttribute('href')),
    ).toEqual([
      '/',
      '/my-classes',
      '/hsk',
      '/reading',
      '/account',
      '/vocabulary',
      '/grammar',
      '/radicals',
      '/stats',
    ]);
    expect(screen.getByText(t.stats.streakValue(0))).toBeTruthy();
  });

  it.each([
    ['/', t.homeLabel, 'page'],
    ['/hsk/1/lessons/2', t.hsk, 'true'],
    ['/vocabulary', t.homeVocabulary, 'page'],
    ['/grammar/unit-1/words', t.grammar.title, 'true'],
    ['/radicals/water', t.radicals, 'true'],
    ['/stats', t.homeStats, 'page'],
  ])('marks the section of %s', (url, name, current) => {
    open(url);
    const marked = screen
      .getAllByRole('link')
      .filter((link) => link.hasAttribute('aria-current'));
    expect(marked.map((link) => link.textContent)).toEqual([name]);
    expect(marked[0]?.getAttribute('aria-current')).toBe(current);
  });

  it.each(['/login', '/my-classes/3/cards', '/reading/hsk-1/story/read'])(
    'stays away from %s',
    (url) => {
      open(url);
      expect(screen.queryByRole('navigation')).toBeNull();
    },
  );
});
