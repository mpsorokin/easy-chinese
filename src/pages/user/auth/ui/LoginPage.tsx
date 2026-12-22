import { hasAccounts, signIn } from '@/features/account/index.ts';
import { ProgressBackup } from '@/features/progress-backup/index.ts';
import { EmailField, PasswordField } from '@/pages/user/auth/ui/AuthField.tsx';
import AuthPage from '@/pages/user/auth/ui/AuthPage.tsx';
import { registerPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';

async function logIn(form: FormData) {
  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === 'string' ? value : '';
  };
  const result = await signIn(text('email').trim(), text('password'));
  return result === 'ok' ? undefined : t.auth.errors[result];
}

export default function LoginPage() {
  return (
    <AuthPage
      kind="login"
      phrase="欢迎回来"
      pinyin="huānyíng huílái"
      switchTo={registerPath}
      onSubmit={logIn}
      // Logged out, the app is closed, but the progress on this device is still the learner's.
      footer={
        hasAccounts && (
          <div className="auth-backup">
            <ProgressBackup exportOnly />
          </div>
        )
      }
    >
      <EmailField />
      <PasswordField autoComplete="current-password" />
    </AuthPage>
  );
}
