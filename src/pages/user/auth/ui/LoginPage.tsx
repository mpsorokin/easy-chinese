import { useState } from 'react';
import { Navigate } from 'react-router';
import {
  hasAccounts,
  signIn,
  useAccount,
  type SignInResult,
} from '@/features/account/index.ts';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { EmailField, PasswordField } from '@/pages/user/auth/ui/AuthField.tsx';
import { accountPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/user/auth/ui/auth.css';

// A painted scene with a Chinese phrase beside (on phones, above) the form. The owner
// creates the accounts, so there is no page to register.
export default function LoginPage() {
  const account = useAccount();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  if (account) return <Navigate to={accountPath} replace />;

  const submit = async (form: FormData) => {
    if (!hasAccounts) return setNotice(t.auth.notConnected);
    const text = (name: string) => {
      const value = form.get(name);
      return typeof value === 'string' ? value : '';
    };
    setBusy(true);
    setNotice('');
    const result: SignInResult = await signIn(
      text('email').trim(),
      text('password'),
    );
    setBusy(false);
    if (result !== 'ok') setNotice(t.auth.errors[result]);
  };

  return (
    <main className="app page-frame auth-page">
      <PageToolbar back={{ to: '/', children: t.homeLabel }} />
      <div className="auth-card">
        <div className="auth-scene">
          <p className="auth-phrase" lang="zh-Hans">
            欢迎回来
          </p>
          <p className="auth-pinyin" lang="zh-Latn">
            huānyíng huílái
          </p>
          <p className="auth-meaning">{t.auth.phraseMeaning}</p>
        </div>
        <div className="auth-panel">
          <h1 id="login-title">{t.auth.title}</h1>
          <p className="auth-description">{t.auth.description}</p>
          <form
            aria-labelledby="login-title"
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) void submit(new FormData(event.currentTarget));
            }}
          >
            <EmailField />
            <PasswordField />
            <button
              type="submit"
              className="accent-pill auth-submit"
              aria-disabled={busy}
            >
              {busy ? t.auth.submitting : t.auth.submit}
              <WriteIcon name="arrow" />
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
        </div>
      </div>
    </main>
  );
}
