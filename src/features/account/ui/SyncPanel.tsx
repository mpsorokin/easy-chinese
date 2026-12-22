import { useState } from 'react';
import {
  syncNow,
  useLastSync,
  useSyncStatus,
} from '@/features/account/model/sync.ts';
import { t } from '@/shared/i18n/index.ts';
import { formatDateTime } from '@/shared/lib/index.ts';
import { WriteIcon } from '@/shared/ui/index.ts';
import '@/features/account/ui/syncPanel.css';

// Syncs by hand (autoSync.ts does it by itself), and says when `account` was last synced on this device (local time).
export default function SyncPanel({ account }: { account: string }) {
  const last = useLastSync(account);
  const { busy, result } = useSyncStatus();
  // A sync that ran by itself is mentioned only when something went wrong.
  const [asked, setAsked] = useState(false);

  return (
    <div className="sync-panel">
      <p>{t.sync.description}</p>
      <button
        type="button"
        className="accent-pill"
        aria-disabled={busy}
        onClick={() => {
          setAsked(true);
          if (!busy) void syncNow();
        }}
      >
        <WriteIcon name="restart" />
        {busy ? t.sync.running : t.sync.now}
      </button>
      <p className="sync-last">
        {last === undefined ? (
          t.sync.never
        ) : (
          <>
            {t.sync.last}{' '}
            <time dateTime={new Date(last).toISOString()}>
              {formatDateTime(last)}
            </time>
          </>
        )}
      </p>
      <p className="sync-result" role="status">
        {result && (asked || result !== 'ok') && t.sync.results[result]}
      </p>
    </div>
  );
}
