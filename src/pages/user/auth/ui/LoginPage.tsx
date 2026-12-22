import { registerPath } from '@/shared/config/index.ts';
import { EmailField, PasswordField } from '@/pages/user/auth/ui/AuthField.tsx';
import AuthPage from '@/pages/user/auth/ui/AuthPage.tsx';

export default function LoginPage() {
  return (
    <AuthPage
      kind="login"
      phrase="欢迎回来"
      pinyin="huānyíng huílái"
      switchTo={registerPath}
    >
      <EmailField />
      <PasswordField autoComplete="current-password" />
    </AuthPage>
  );
}
