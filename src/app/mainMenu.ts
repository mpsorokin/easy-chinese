// The main menu: the bottom bar of phones and tablets (TabBar) and the side panel of wide screens (SideNav).
import { matchPath } from 'react-router';
import {
  accountPath,
  classesPath,
  grammarPath,
  hskPath,
  radicalsPath,
  readingPath,
  statsPath,
  vocabularyPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import type { IconName } from '@/shared/ui/index.ts';

export type MenuItem = {
  to: string;
  label: string;
  icon: IconName;
};

export const home: MenuItem = { to: '/', label: t.homeLabel, icon: 'home' };
export const sections: readonly MenuItem[] = [
  { to: classesPath, label: t.tabBar.classes, icon: 'chalkboard' },
  { to: hskPath, label: t.hsk, icon: 'graduation-cap' },
  { to: readingPath, label: t.reading, icon: 'book' },
  { to: accountPath, label: t.account.title, icon: 'user' },
];
// Opened from Home where the menu is the bottom bar, one tap away on a wide screen.
export const practice: readonly MenuItem[] = [
  { to: vocabularyPath, label: t.homeVocabulary, icon: 'layers' },
  { to: grammarPath, label: t.grammar.title, icon: 'pencil' },
  { to: radicalsPath, label: t.radicals, icon: 'brush' },
  { to: statsPath, label: t.homeStats, icon: 'chart' },
];

// Pages to browse. Exercises, writing, the story player and sign-in keep the whole screen.
const pagesWithMenu = [
  '/',
  '/my-classes/:lesson?',
  '/hsk/:level?',
  '/hsk/:level/topics/:lesson',
  '/hsk/:level/lessons/:lesson',
  '/reading/:folder?/:story?',
  '/story-path/:chapter?',
  '/grammar/:unit?',
  '/grammar/:unit/reference',
  '/grammar/:unit/words',
  '/vocabulary',
  '/radicals/:radical?',
  '/stats',
  '/account',
];

export const hasMenu = (pathname: string) =>
  pagesWithMenu.some((path) => matchPath(path, pathname));

// aria-current of each item: 'page' on its own page, 'true' on a page inside it. A page that
// belongs to none of `items` is marked as Home's.
export function currentItem(items: readonly MenuItem[], pathname: string) {
  const active =
    items.find(({ to }) => matchPath({ path: to, end: false }, pathname)) ??
    home;
  return (item: MenuItem) =>
    item !== active
      ? undefined
      : matchPath(item.to, pathname)
        ? 'page'
        : 'true';
}
