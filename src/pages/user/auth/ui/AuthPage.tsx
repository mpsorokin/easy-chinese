import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { PageToolbar } from '@/features/toggle-theme/index.ts';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/pages/user/auth/ui/auth.css';

// The frame of the login and register pages: a painted scene with a Chinese phrase
// beside (on phones, above) the form. `kind` picks the texts and the scene.
export default function AuthPage({
  kind,
  phrase,
  pinyin,
  switchTo,
  children,
}: {
  kind: 'login' | 'register';
  phrase: string;
  pinyin: string;
  switchTo: string;
  children: ReactNode; // the form's fields
}) {
  const text = t.auth[kind];
  const titleId = useId();
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="app page-frame auth-page">
      <PageToolbar back={{ to: '/', children: t.homeLabel }} />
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
          <h1 id={titleId}>{text.title}</h1>
          <p className="auth-description">{text.description}</p>
          <form
            aria-labelledby={titleId}
            onSubmit={(event) => {
              // No accounts yet: say so instead of sending the form anywhere.
              event.preventDefault();
              setSubmitted(true);
            }}
          >
            {children}
            <button type="submit" className="accent-pill auth-submit">
              {text.submit}
              <WriteIcon name="arrow" />
            </button>
            <p className="auth-notice" role="status">
              {submitted && (
                <>
                  <WriteIcon name="info" />
                  {t.auth.notConnected}
                </>
              )}
            </p>
          </form>
          <p className="auth-switch">
            {text.switchText} <Link to={switchTo}>{text.switchLink}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
