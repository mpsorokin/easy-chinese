import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  currentItem,
  hasMenu,
  home,
  practice,
  sections,
  type MenuItem,
} from '@/app/mainMenu.ts';
import { currentStreak, useProgress } from '@/entities/practice/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/app/styles/sideNav.css';

const main = [home, ...sections];
const items = [...sections, ...practice];

function Streak() {
  const { progress } = useProgress();
  const [now] = useState(() => Date.now());
  return (
    <p className="side-nav-streak">
      <span className="side-nav-flame">
        <WriteIcon name="flame" />
      </span>
      <span>
        <b>{t.stats.streakValue(currentStreak(progress.daily, now))}</b>
        {t.tabBar.streak}
      </span>
    </p>
  );
}

// The main menu of wide screens, a panel on the left; hidden on the narrower ones (CSS).
export default function SideNav() {
  const { pathname } = useLocation();
  if (!hasMenu(pathname)) return null;

  const current = currentItem(items, pathname);
  const links = (list: readonly MenuItem[]) => (
    <ul role="list">
      {list.map((item) => (
        <li key={item.to}>
          <Link to={item.to} aria-current={current(item)}>
            <WriteIcon name={item.icon} />
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="side-nav">
      <p className="side-nav-brand">
        <span lang="zh-Hans" aria-hidden>
          字
        </span>
        {t.appTitle}
      </p>
      <nav aria-label={t.tabBar.label}>
        {links(main)}
        <h2>{t.homePractice}</h2>
        {links(practice)}
      </nav>
      {/* The menu outlives midnight: every page counts the days again. */}
      <Streak key={pathname} />
    </div>
  );
}
