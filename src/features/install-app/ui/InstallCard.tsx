import { useState, useSyncExternalStore } from 'react';
import { t } from '@/shared/i18n/index.ts';
import { usePersistentState } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import {
  getInstallOffer,
  installMode,
  installStore,
  isInstalled,
  isIos,
  normalizeDismissed,
  promptInstall,
  subscribeInstallOffer,
} from '@/features/install-app/model/installOffer.ts';
import '@/features/install-app/ui/installCard.css';

// Offers to install the app: the browser's dialog where there is one, the Share-menu
// steps on iPhone and iPad. Hidden in the installed app and once dismissed.
export default function InstallCard({
  className = '',
}: {
  className?: string;
}) {
  const offer = useSyncExternalStore(
    subscribeInstallOffer,
    getInstallOffer,
    () => undefined,
  );
  const [dismissed, setDismissed] = usePersistentState(
    installStore,
    'installCardDismissed',
    normalizeDismissed,
  );
  const [installed] = useState(() => isInstalled());
  const [ios] = useState(() => isIos());

  const mode = installMode({ hasOffer: !!offer, installed, ios, dismissed });
  if (!mode) return null;

  return (
    <section
      className={`install-card ${className}`.trim()}
      aria-labelledby="install-card-title"
    >
      <span className="install-card-icon">
        <WriteIcon name="download" strokeWidth={1.8} />
      </span>
      <div className="install-card-copy">
        <h2 id="install-card-title">{t.install.title}</h2>
        <p>
          {mode === 'prompt' ? (
            t.install.text
          ) : (
            <>
              {t.install.iosStart}{' '}
              <WriteIcon name="share" className="install-card-share" />{' '}
              {t.install.iosEnd}
            </>
          )}
        </p>
      </div>
      {mode === 'prompt' && (
        <button
          type="button"
          className="btn primary install-card-button"
          onClick={() => void promptInstall()}
        >
          {t.install.button}
        </button>
      )}
      <button
        type="button"
        className="install-card-close"
        aria-label={t.install.dismiss}
        title={t.install.dismiss}
        onClick={() => setDismissed(true)}
      >
        <WriteIcon name="close" />
      </button>
    </section>
  );
}
