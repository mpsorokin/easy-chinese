import { Navigate, Outlet, useLocation } from 'react-router';
import { hasAccounts, useAccount } from '@/features/account/index.ts';
import { loginPath } from '@/shared/config/index.ts';

// Every page but login and register: without an account it opens the login page, which comes
// back here afterwards. A build without accounts stays open to everybody.
// This only closes the interface: the site is static, so its files, the lesson texts
// included, can still be downloaded. Progress on the server is protected by the server.
export default function RequireAccount() {
  const account = useAccount();
  const { pathname, search, hash } = useLocation();
  if (hasAccounts && !account)
    return (
      <Navigate
        to={loginPath}
        replace
        state={{ from: pathname + search + hash }}
      />
    );
  return <Outlet />;
}
