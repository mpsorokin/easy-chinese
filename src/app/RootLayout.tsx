import { Outlet, ScrollRestoration } from 'react-router';
import SideNav from '@/app/SideNav.tsx';
import StorageNotice from '@/app/StorageNotice.tsx';
import TabBar from '@/app/TabBar.tsx';

// Root layout: the current page, the main menu (a panel on wide screens, a tab bar on phones),
// scroll restoration (top on new pages, the saved position on back/forward), and a notice while
// progress cannot be saved.
export default function RootLayout() {
  return (
    <>
      <SideNav />
      <Outlet />
      <TabBar />
      <StorageNotice />
      <ScrollRestoration />
    </>
  );
}
