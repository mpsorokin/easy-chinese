import day from '@/shared/art/home/canal-day.webp';
import night from '@/shared/art/home/canal-night.webp';
import { t } from '@/shared/i18n/index.ts';
import { useTheme } from '@/shared/lib/index.ts';
import { ActionSheet } from '@/shared/ui/index.ts';
import './appearance.css';

export default function Appearance() {
  const { preference, resolved, setPreference } = useTheme();
  const follow = preference === 'system';
  return (
    <ActionSheet
      title={t.appearance.title}
      icon="settings"
      value={t.appearance[preference]}
      doneLabel={t.done}
    >
      <div className="appearance-choices">
        {(['light', 'dark'] as const).map((theme) => (
          <button
            type="button"
            key={theme}
            aria-pressed={resolved === theme}
            onClick={() => setPreference(theme)}
          >
            <img src={theme === 'light' ? day : night} alt="" />
            {t.appearance[theme]}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="appearance-follow"
        role="switch"
        aria-checked={follow}
        onClick={() => setPreference(follow ? resolved : 'system')}
      >
        {t.appearance.follow}
        <span aria-hidden="true" />
      </button>
    </ActionSheet>
  );
}
