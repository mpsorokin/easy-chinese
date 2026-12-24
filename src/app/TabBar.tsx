import { Link, matchPath, useLocation } from 'react-router';
import {
  accountPath,
  classesPath,
  hskPath,
  readingPath,
} from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon, type IconName } from '@/shared/ui/index.ts';
import '@/app/styles/tabBar.css';

type Tab = {
  to: string;
  label: string;
  icon: IconName;
};

const home: Tab = { to: '/', label: t.homeLabel, icon: 'home' };
const sections: Tab[] = [
  { to: classesPath, label: t.tabBar.classes, icon: 'chalkboard' },
  { to: hskPath, label: t.hsk, icon: 'graduation-cap' },
  { to: readingPath, label: t.reading, icon: 'book' },
  { to: accountPath, label: t.account.title, icon: 'user' },
];
const tabs = [home, ...sections];

// Pages to browse. Exercises, writing, the story player and sign-in keep the whole screen.
const pagesWithTabs = [
  '/',
  '/my-classes/:lesson?',
  '/hsk/:level?',
  '/hsk/:level/topics/:lesson',
  '/hsk/:level/lessons/:lesson',
  '/reading/:folder?/:story?',
  '/grammar/:unit?',
  '/grammar/:unit/reference',
  '/grammar/:unit/words',
  '/vocabulary',
  '/radicals/:radical?',
  '/stats',
  '/account',
];

// The phone's main menu, fixed to the bottom of the screen; hidden on wide screens (CSS).
export default function TabBar() {
  const { pathname } = useLocation();
  if (!pagesWithTabs.some((path) => matchPath(path, pathname))) return null;

  // Grammar, vocabulary, radicals and stats are opened from Home and belong to its tab.
  const active =
    sections.find(({ to }) => matchPath({ path: to, end: false }, pathname)) ??
    home;

  return (
    <nav className="tab-bar" aria-label={t.tabBar.label}>
      {tabs.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          aria-current={
            tab !== active
              ? undefined
              : matchPath(tab.to, pathname)
                ? 'page'
                : 'true'
          }
        >
          <span className="tab-bar-icon">
            <WriteIcon name={tab.icon} />
          </span>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
