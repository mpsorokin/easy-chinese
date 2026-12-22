import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { hasAccounts, useAccount } from '@/features/account/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { isRecord } from '@/shared/lib/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/user/auth/ui/auth.css';

// The page that asked for the login (app/RequireAccount.tsx), or Home.
const returnTo = (state: unknown) =>
  isRecord(state) && typeof state.from === 'string' ? state.from : '/';

// The frame of the login and register pages: a painted scene with a Chinese phrase
// beside (on phones, above) the form. `kind` picks the texts and the scene.
export default function AuthPage({
  kind,
  phrase,
  pinyin,
  switchTo,
  onSubmit,
  children,
  footer,
}: {
  kind: 'login' | 'register';
  phrase: string;
  pinyin: string;
  switchTo: string;
  onSubmit: (form: FormData) => Promise<string | undefined>; // what went wrong, if anything
  children: ReactNode; // the form's fields
  footer?: ReactNode;
}) {
  const text = t.auth[kind];
  const account = useAccount();
  const state: unknown = useLocation().state;
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>();

  if (account) return <Navigate to={returnTo(state)} replace />;

  const submit = async (form: FormData) => {
    if (!hasAccounts) return setNotice(t.auth.notConnected);
    setBusy(true);
    setNotice(undefined);
    setNotice(await onSubmit(form));
    setBusy(false);
  };

  return (
    <main className="app page-frame auth-page">
      {/* With accounts, there is no page to go back to before the login. */}
      <PageToolbar
        back={hasAccounts ? undefined : { to: '/', children: t.homeLabel }}
      />
      <div className="auth-card">
        <div className="auth-scene" data-scene={kind}>
          <p className="auth-phrase" lang="zh-Hans">
            {phrase}
          </p>
          <p className="auth-pinyin" lang="zh-Latn">
            {pinyin}
          </p>
          <p className="auth-meaning">{text.phraseMeaning}</p>
        </div>
        <div className="auth-panel">
          <h1 id="auth-title">{text.title}</h1>
          <p className="auth-description">{text.description}</p>
          <form
            aria-labelledby="auth-title"
            aria-busy={busy}
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) void submit(new FormData(event.currentTarget));
            }}
          >
            {children}
            <button
              type="submit"
              className="accent-pill auth-submit"
              aria-disabled={busy}
            >
              {busy ? text.submitting : text.submit}
              {busy ? (
                <span className="auth-spinner" aria-hidden="true" />
              ) : (
                <WriteIcon name="arrow" />
              )}
            </button>
            <p className="auth-notice" role="status">
              {notice && (
                <>
                  <WriteIcon name="info" />
                  {notice}
                </>
              )}
            </p>
          </form>
          <p className="auth-switch">
            {text.switchText}{' '}
            <Link to={switchTo} state={state}>
              {text.switchLink}
            </Link>
          </p>
          {footer}
        </div>
      </div>
    </main>
  );
}
