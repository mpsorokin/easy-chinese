import { loginPath } from '@/shared/config/index.ts';
import { t } from '@/shared/i18n/index.ts';
import {
  AuthField,
  EmailField,
  PasswordField,
} from '@/pages/user/auth/ui/AuthField.tsx';
import AuthPage from '@/pages/user/auth/ui/AuthPage.tsx';

const MIN_PASSWORD = 8;

export default function RegisterPage() {
  return (
    <AuthPage
      kind="register"
      phrase="千里之行，始于足下"
      pinyin="qiān lǐ zhī xíng, shǐ yú zú xià"
      switchTo={loginPath}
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
