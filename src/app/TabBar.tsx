import { Link, useLocation } from 'react-router';
import { currentItem, hasMenu, home, sections } from '@/app/mainMenu.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/app/styles/tabBar.css';

const tabs = [home, ...sections];

// The main menu of phones and tablets, fixed to the bottom of the screen; hidden on wide
// screens (CSS), which have the side panel.
export default function TabBar() {
  const { pathname } = useLocation();
  if (!hasMenu(pathname)) return null;

  // Grammar, vocabulary, radicals and stats are opened from Home and belong to its tab.
  const current = currentItem(sections, pathname);

  return (
    <nav className="tab-bar" aria-label={t.tabBar.label}>
      {tabs.map((tab) => (
        <Link key={tab.to} to={tab.to} aria-current={current(tab)}>
          <span className="tab-bar-icon">
            <WriteIcon name={tab.icon} />
          </span>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
