import { useId, useState } from 'react';
import type { ComponentProps } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';

type FieldProps = Omit<ComponentProps<'input'>, 'id' | 'className'> & {
  label: string;
  icon: ComponentProps<typeof WriteIcon>['name'];
};

function AuthField({ label, icon, children, ...input }: FieldProps) {
  const id = useId();
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-input">
        <WriteIcon name={icon} />
        <input {...input} id={id} required />
        {children}
      </div>
    </div>
  );
}

export function EmailField() {
  return (
    <AuthField
      label={t.auth.email}
      icon="mail"
      name="email"
      type="email"
      autoComplete="email"
      placeholder="you@example.com"
    />
  );
}

export function PasswordField() {
  const [visible, setVisible] = useState(false);
  const toggle = visible ? t.auth.hidePassword : t.auth.showPassword;
  return (
    <AuthField
      label={t.auth.password}
      icon="lock"
      name="password"
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      autoCapitalize="none"
      spellCheck={false}
    >
      <button
        type="button"
        aria-label={toggle}
        title={toggle}
        onClick={() => setVisible(!visible)}
      >
        <WriteIcon name={visible ? 'eye-off' : 'eye'} />
      </button>
    </AuthField>
  );
}
