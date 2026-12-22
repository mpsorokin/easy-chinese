import { Outlet, ScrollRestoration } from 'react-router';
import StorageNotice from '@/app/StorageNotice.tsx';
import TabBar from '@/app/TabBar.tsx';

// Root layout: the current page, the phone's tab bar, scroll restoration (top on new pages, the saved
// position on back/forward), and a notice while progress cannot be saved.
export default function RootLayout() {
  return (
    <>
      <Outlet />
      <TabBar />
      <StorageNotice />
      <ScrollRestoration />
    </>
  );
}
