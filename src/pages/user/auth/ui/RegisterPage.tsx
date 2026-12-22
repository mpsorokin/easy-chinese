import {
  AuthField,
  EmailField,
  PasswordField,
} from '@/pages/user/auth/ui/AuthField.tsx';
import AuthPage from '@/pages/user/auth/ui/AuthPage.tsx';
import { loginPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';

const MIN_PASSWORD = 8;
export const REGISTER_WAIT_MS = 30_000;

// Sign-ups are closed: the owner makes the accounts. The form is kept on purpose, but it
// sends and stores nothing; it only waits and reports an error.
async function register() {
  await new Promise((resolve) => setTimeout(resolve, REGISTER_WAIT_MS));
  return t.auth.errors.server;
}

export default function RegisterPage() {
  return (
    <AuthPage
      kind="register"
      phrase="千里之行，始于足下"
      pinyin="qiān lǐ zhī xíng, shǐ yú zú xià"
      switchTo={loginPath}
      onSubmit={register}
    >
      <AuthField
        label={t.auth.name}
        icon="user"
        name="name"
        autoComplete="name"
      />
      <EmailField />
      <PasswordField autoComplete="new-password" minLength={MIN_PASSWORD} />
    </AuthPage>
  );
}
