import { Outlet, ScrollRestoration } from 'react-router';
import StorageNotice from '@/app/StorageNotice.tsx';

// Root layout: the current page plus scroll restoration (top on new pages, the saved
// position on back/forward), and a notice while progress cannot be saved.
export default function RootLayout() {
  return (
    <>
      <Outlet />
      <StorageNotice />
      <ScrollRestoration />
    </>
  );
}
